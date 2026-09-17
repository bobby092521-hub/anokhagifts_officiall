import "server-only";

import { createHash, randomBytes } from "node:crypto";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  CHECKOUT_ATTEMPT_TTL_MINUTES,
  CHECKOUT_CURRENCY,
  CHECKOUT_IDEMPOTENCY_KEY_MAX_LENGTH,
  CHECKOUT_IDEMPOTENCY_KEY_MIN_LENGTH,
} from "@/lib/checkout/config";
import type { CartIdentity } from "@/lib/cart/context";
import { toDecimal } from "@/lib/checkout/money";
import type { CheckoutTotalsBreakdown } from "@/lib/checkout/totals";
import type { AddressSnapshot } from "@/lib/checkout/addresses";

type Db = Prisma.TransactionClient | typeof prisma;

export function generateCheckoutPublicId(): string {
  return `ca_${randomBytes(12).toString("hex")}`;
}

export function generateIdempotencyKey(): string {
  return randomBytes(24).toString("base64url");
}

export function assertIdempotencyKey(key: string): string {
  const trimmed = key.trim();
  if (
    trimmed.length < CHECKOUT_IDEMPOTENCY_KEY_MIN_LENGTH ||
    trimmed.length > CHECKOUT_IDEMPOTENCY_KEY_MAX_LENGTH
  ) {
    throw new Error("Invalid idempotency key length.");
  }
  return trimmed;
}

export type ContactSnapshot = {
  fullName: string;
  email: string;
  mobile: string;
};

export async function getOrCreateCheckoutAttempt(input: {
  identity: CartIdentity;
  cartId: string;
  idempotencyKey: string;
  cartSnapshotHash: string;
  pricingHash: string;
  amount: string;
  paymentMethod: PaymentMethod;
  contact: ContactSnapshot;
  shipping: AddressSnapshot;
  billing: AddressSnapshot;
  breakdown: CheckoutTotalsBreakdown;
  couponCode?: string | null;
  db?: Db;
}): Promise<
  | {
      ok: true;
      attempt: {
        id: string;
        publicId: string;
        status: string;
        amount: Prisma.Decimal;
        pricingHash: string;
        paymentMethod: PaymentMethod | null;
      };
      reused: boolean;
    }
  | { ok: false; error: string; code: string }
> {
  const db = input.db ?? prisma;
  const key = assertIdempotencyKey(input.idempotencyKey);
  const amount = toDecimal(input.amount);
  const expiresAt = new Date(Date.now() + CHECKOUT_ATTEMPT_TTL_MINUTES * 60 * 1000);

  const existing =
    input.identity.kind === "customer"
      ? await db.checkoutAttempt.findFirst({
          where: { userId: input.identity.userId, idempotencyKey: key },
        })
      : await db.checkoutAttempt.findFirst({
          where: {
            guestTokenHash: input.identity.tokenHash,
            idempotencyKey: key,
          },
        });

  if (existing) {
    if (
      existing.cartId !== input.cartId ||
      existing.pricingHash !== input.pricingHash ||
      existing.cartSnapshotHash !== input.cartSnapshotHash ||
      !existing.amount.equals(amount) ||
      existing.paymentMethod !== input.paymentMethod
    ) {
      return {
        ok: false,
        code: "IDEMPOTENCY_PAYLOAD_MISMATCH",
        error:
          "This checkout request does not match the previous attempt. Start checkout again.",
      };
    }
    return {
      ok: true,
      reused: true,
      attempt: {
        id: existing.id,
        publicId: existing.publicId,
        status: existing.status,
        amount: existing.amount,
        pricingHash: existing.pricingHash,
        paymentMethod: existing.paymentMethod,
      },
    };
  }

  const created = await db.checkoutAttempt.create({
    data: {
      publicId: generateCheckoutPublicId(),
      idempotencyKey: key,
      cartId: input.cartId,
      userId: input.identity.kind === "customer" ? input.identity.userId : null,
      guestTokenHash:
        input.identity.kind === "guest" ? input.identity.tokenHash : null,
      status: "OPEN",
      paymentMethod: input.paymentMethod,
      currency: CHECKOUT_CURRENCY,
      amount,
      pricingHash: input.pricingHash,
      cartSnapshotHash: input.cartSnapshotHash,
      contactSnapshot: input.contact as unknown as Prisma.InputJsonValue,
      shippingSnapshot: input.shipping as unknown as Prisma.InputJsonValue,
      billingSnapshot: input.billing as unknown as Prisma.InputJsonValue,
      pricingBreakdown: input.breakdown as unknown as Prisma.InputJsonValue,
      couponCode: input.couponCode ?? null,
      expiresAt,
    },
  });

  return {
    ok: true,
    reused: false,
    attempt: {
      id: created.id,
      publicId: created.publicId,
      status: created.status,
      amount: created.amount,
      pricingHash: created.pricingHash,
      paymentMethod: created.paymentMethod,
    },
  };
}

export async function markAttemptAwaitingPayment(
  attemptId: string,
  db: Db = prisma,
): Promise<void> {
  await db.checkoutAttempt.update({
    where: { id: attemptId },
    data: { status: "AWAITING_PAYMENT" },
  });
}

export async function markAttemptCompleted(
  attemptId: string,
  db: Db = prisma,
): Promise<void> {
  await db.checkoutAttempt.update({
    where: { id: attemptId },
    data: { status: "COMPLETED" },
  });
}

export async function markAttemptFailed(
  attemptId: string,
  db: Db = prisma,
): Promise<void> {
  await db.checkoutAttempt.updateMany({
    where: {
      id: attemptId,
      status: { in: ["OPEN", "AWAITING_PAYMENT"] },
    },
    data: { status: "FAILED" },
  });
}

export function fingerprintGuest(guestTokenHash: string): string {
  return createHash("sha256").update(`guest:${guestTokenHash}`).digest("hex");
}
