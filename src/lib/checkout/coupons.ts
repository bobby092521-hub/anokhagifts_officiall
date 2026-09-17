import "server-only";

import { Prisma, type Coupon } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { COUPON_RESERVATION_TTL_MINUTES } from "@/lib/checkout/config";
import { roundMoney, zeroMoney } from "@/lib/checkout/money";
import { computeCouponDiscount } from "@/lib/checkout/coupon-math";

export { computeCouponDiscount };

type Db = Prisma.TransactionClient | typeof prisma;

export type CouponApplicableRules = {
  productIds?: string[];
  categoryIds?: string[];
};

export type CouponLineInput = {
  productId: string;
  categoryIds: string[];
  lineSubtotal: Prisma.Decimal;
};

export type CouponValidationOk = {
  ok: true;
  coupon: Coupon;
  discountAmount: Prisma.Decimal;
  eligibleSubtotal: Prisma.Decimal;
};

export type CouponValidationFail = {
  ok: false;
  error: string;
  code: string;
};

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

function parseRules(raw: Prisma.JsonValue | null | undefined): CouponApplicableRules {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  return {
    productIds: Array.isArray(obj.productIds)
      ? obj.productIds.map(String)
      : Array.isArray(obj.products)
        ? (obj.products as unknown[]).map(String)
        : undefined,
    categoryIds: Array.isArray(obj.categoryIds)
      ? obj.categoryIds.map(String)
      : Array.isArray(obj.categories)
        ? (obj.categories as unknown[]).map(String)
        : undefined,
  };
}

function lineIsEligible(line: CouponLineInput, rules: CouponApplicableRules): boolean {
  const hasProductFilter = Boolean(rules.productIds?.length);
  const hasCategoryFilter = Boolean(rules.categoryIds?.length);
  if (!hasProductFilter && !hasCategoryFilter) return true;
  if (hasProductFilter && rules.productIds!.includes(line.productId)) return true;
  if (hasCategoryFilter && line.categoryIds.some((id) => rules.categoryIds!.includes(id))) {
    return true;
  }
  return false;
}

async function countCouponConsumption(
  db: Db,
  couponId: string,
  opts: { userId?: string | null; excludeAttemptId?: string | null },
): Promise<{ total: number; perUser: number }> {
  const now = new Date();
  const [usages, reservations, userUsages, userReservations] = await Promise.all([
    db.couponUsage.count({ where: { couponId } }),
    db.couponReservation.count({
      where: {
        couponId,
        status: "RESERVED",
        expiresAt: { gt: now },
        ...(opts.excludeAttemptId
          ? { checkoutAttemptId: { not: opts.excludeAttemptId } }
          : {}),
      },
    }),
    opts.userId
      ? db.couponUsage.count({ where: { couponId, userId: opts.userId } })
      : Promise.resolve(0),
    opts.userId
      ? db.couponReservation.count({
          where: {
            couponId,
            userId: opts.userId,
            status: "RESERVED",
            expiresAt: { gt: now },
            ...(opts.excludeAttemptId
              ? { checkoutAttemptId: { not: opts.excludeAttemptId } }
              : {}),
          },
        })
      : Promise.resolve(0),
  ]);

  return {
    total: usages + reservations,
    perUser: userUsages + userReservations,
  };
}

/**
 * Validate coupon against cart lines. Never trusts browser discount amounts.
 * Discount applies to merchandise subtotal only (not tax/shipping).
 */
export async function validateCouponForCart(input: {
  code: string;
  lines: CouponLineInput[];
  userId?: string | null;
  excludeAttemptId?: string | null;
  now?: Date;
  db?: Db;
}): Promise<CouponValidationOk | CouponValidationFail> {
  const db = input.db ?? prisma;
  const now = input.now ?? new Date();
  const code = normalizeCouponCode(input.code);
  if (!code) return { ok: false, code: "COUPON_EMPTY", error: "Enter a coupon code." };

  const coupon = await db.coupon.findFirst({
    where: { code: { equals: code } },
  });
  // Case-insensitive fallback for MySQL collation differences
  const resolved =
    coupon ??
    (await db.coupon.findMany({ take: 50 })).find(
      (c) => normalizeCouponCode(c.code) === code,
    );

  if (!resolved) return { ok: false, code: "COUPON_NOT_FOUND", error: "Coupon code is not valid." };
  if (resolved.status !== "ACTIVE") {
    return { ok: false, code: "COUPON_INACTIVE", error: "This coupon is not active." };
  }
  if (resolved.startsAt && resolved.startsAt > now) {
    return { ok: false, code: "COUPON_NOT_STARTED", error: "This coupon is not active yet." };
  }
  if (resolved.endsAt && resolved.endsAt < now) {
    return { ok: false, code: "COUPON_EXPIRED", error: "This coupon has expired." };
  }

  const rules = parseRules(resolved.applicableRules);
  const eligibleLines = input.lines.filter((l) => lineIsEligible(l, rules));
  const eligibleSubtotal = roundMoney(
    eligibleLines.reduce((s, l) => s.plus(l.lineSubtotal), zeroMoney()),
  );

  if (eligibleSubtotal.lte(0)) {
    return {
      ok: false,
      code: "COUPON_NOT_APPLICABLE",
      error: "This coupon does not apply to items in your cart.",
    };
  }

  if (resolved.minimumOrderAmount && eligibleSubtotal.lt(resolved.minimumOrderAmount)) {
    return {
      ok: false,
      code: "COUPON_MINIMUM",
      error: `Minimum eligible order amount is ₹${resolved.minimumOrderAmount.toFixed(2)}.`,
    };
  }

  const consumption = await countCouponConsumption(db, resolved.id, {
    userId: input.userId,
    excludeAttemptId: input.excludeAttemptId,
  });

  if (resolved.usageLimit != null && consumption.total >= resolved.usageLimit) {
    return { ok: false, code: "COUPON_USAGE_LIMIT", error: "This coupon has reached its usage limit." };
  }
  if (
    input.userId &&
    resolved.perUserUsageLimit != null &&
    consumption.perUser >= resolved.perUserUsageLimit
  ) {
    return {
      ok: false,
      code: "COUPON_USER_LIMIT",
      error: "You have already used this coupon the maximum number of times.",
    };
  }

  const discountAmount = computeCouponDiscount({
    discountType: resolved.discountType,
    discountValue: resolved.discountValue,
    maximumDiscountAmount: resolved.maximumDiscountAmount,
    eligibleSubtotal,
  });

  if (resolved.discountType !== "FREE_SHIPPING" && discountAmount.lte(0)) {
    return { ok: false, code: "COUPON_ZERO", error: "This coupon produces no discount for your cart." };
  }

  return { ok: true, coupon: resolved, discountAmount, eligibleSubtotal };
}

export async function reserveCoupon(input: {
  couponId: string;
  checkoutAttemptId: string;
  userId?: string | null;
  guestFingerprint?: string | null;
  db?: Db;
}): Promise<void> {
  const db = input.db ?? prisma;
  const expiresAt = new Date(Date.now() + COUPON_RESERVATION_TTL_MINUTES * 60 * 1000);
  await db.couponReservation.upsert({
    where: { checkoutAttemptId: input.checkoutAttemptId },
    create: {
      couponId: input.couponId,
      checkoutAttemptId: input.checkoutAttemptId,
      userId: input.userId ?? null,
      guestFingerprint: input.guestFingerprint ?? null,
      status: "RESERVED",
      expiresAt,
    },
    update: {
      couponId: input.couponId,
      userId: input.userId ?? null,
      guestFingerprint: input.guestFingerprint ?? null,
      status: "RESERVED",
      expiresAt,
    },
  });
}

export async function releaseCouponReservation(
  checkoutAttemptId: string,
  db: Db = prisma,
): Promise<void> {
  await db.couponReservation.updateMany({
    where: { checkoutAttemptId, status: "RESERVED" },
    data: { status: "RELEASED" },
  });
}

/** Finalize only on COD success or payment capture — creates CouponUsage. */
export async function finalizeCouponReservation(input: {
  checkoutAttemptId: string;
  orderId: string;
  userId?: string | null;
  db?: Db;
}): Promise<void> {
  const db = input.db ?? prisma;
  const reservation = await db.couponReservation.findUnique({
    where: { checkoutAttemptId: input.checkoutAttemptId },
  });
  if (!reservation) return;
  if (reservation.status === "FINALIZED") return;
  if (reservation.status !== "RESERVED") {
    return;
  }

  await db.couponUsage.upsert({
    where: {
      couponId_orderId: {
        couponId: reservation.couponId,
        orderId: input.orderId,
      },
    },
    create: {
      couponId: reservation.couponId,
      orderId: input.orderId,
      userId: input.userId ?? reservation.userId ?? null,
    },
    update: {},
  });

  await db.couponReservation.update({
    where: { id: reservation.id },
    data: { status: "FINALIZED" },
  });
}

export async function expireStaleCouponReservations(db: Db = prisma): Promise<number> {
  const result = await db.couponReservation.updateMany({
    where: { status: "RESERVED", expiresAt: { lte: new Date() } },
    data: { status: "EXPIRED" },
  });
  return result.count;
}
