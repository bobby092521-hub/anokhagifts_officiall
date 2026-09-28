import "server-only";

import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { ORDER_NUMBER_PREFIX } from "@/lib/checkout/config";
import type { CartIdentity } from "@/lib/cart/context";
import type { EligibleCart } from "@/lib/checkout/eligibility";
import type { AddressSnapshot } from "@/lib/checkout/addresses";
import type { ContactSnapshot } from "@/lib/checkout/attempt";
import type { CheckoutTotalsBreakdown } from "@/lib/checkout/totals";
import { toDecimal } from "@/lib/checkout/money";
import { transitionOrderStatus } from "@/lib/checkout/state-machines";
import {
  generateGuestOrderAccessToken,
  hashGuestOrderAccessToken,
} from "@/lib/checkout/guest-access";
import { ensureCustomerFromCheckoutContact } from "@/lib/checkout/customer-from-order";
import { deductInventoryForCod } from "@/lib/checkout/inventory";
import {
  finalizeCouponReservation,
  reserveCoupon,
  validateCouponForCart,
} from "@/lib/checkout/coupons";
import { fingerprintGuest, markAttemptCompleted } from "@/lib/checkout/attempt";
import { writeAuditLog } from "@/lib/auth/audit";

type Db = Prisma.TransactionClient;

async function resolveOrderUserId(input: {
  db: Db;
  identity: CartIdentity;
  contact: ContactSnapshot;
  shipping: AddressSnapshot;
}): Promise<string | null> {
  if (input.identity.kind === "customer") return input.identity.userId;
  return ensureCustomerFromCheckoutContact({
    db: input.db,
    contact: input.contact,
    shipping: input.shipping,
    guestTokenHash: input.identity.tokenHash,
  });
}

function generateOrderNumber(): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `${ORDER_NUMBER_PREFIX}${stamp}${suffix}`;
}

function generatePaymentPublicId(): string {
  return `pay_${randomBytes(12).toString("hex")}`;
}

function primaryImage(cartItem: EligibleCart["items"][number]): string | null {
  const primary = cartItem.product.media.find((m) => m.isPrimary);
  return primary?.url ?? cartItem.product.media[0]?.url ?? null;
}

export async function createDraftOrderForOnlineCheckout(input: {
  db: Db;
  attemptId: string;
  identity: CartIdentity;
  cart: EligibleCart;
  contact: ContactSnapshot;
  shipping: AddressSnapshot;
  billing: AddressSnapshot;
  breakdown: CheckoutTotalsBreakdown;
  paymentMethod?: "RAZORPAY" | "COD";
  /** Amount sent to Razorpay. Defaults to the order grand total. */
  chargeAmount?: string;
}): Promise<{
  orderId: string;
  orderNumber: string;
  paymentId: string;
  paymentPublicId: string;
  guestAccessToken: string | null;
}> {
  const existing = await input.db.order.findUnique({
    where: { checkoutAttemptId: input.attemptId },
    include: { payments: true },
  });
  if (existing) {
    const payment = existing.payments[0];
    return {
      orderId: existing.id,
      orderNumber: existing.orderNumber,
      paymentId: payment.id,
      paymentPublicId: payment.publicId,
      guestAccessToken: null,
    };
  }

  let guestAccessToken: string | null = null;
  let guestAccessTokenHash: string | null = null;
  if (input.identity.kind === "guest") {
    guestAccessToken = generateGuestOrderAccessToken();
    guestAccessTokenHash = hashGuestOrderAccessToken(guestAccessToken);
  }

  const userId = await resolveOrderUserId({
    db: input.db,
    identity: input.identity,
    contact: input.contact,
    shipping: input.shipping,
  });

  const order = await input.db.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      userId,
      cartId: input.cart.id,
      checkoutAttemptId: input.attemptId,
      customerNameSnapshot: input.contact.fullName,
      customerEmailSnapshot: input.contact.email,
      customerMobileSnapshot: input.contact.mobile,
      guestAccessTokenHash,
      status: "DRAFT",
      paymentMethodSnapshot: input.paymentMethod ?? "RAZORPAY",
      currency: input.breakdown.currency,
      subtotal: toDecimal(input.breakdown.subtotal),
      discountAmount: toDecimal(input.breakdown.discountAmount),
      shippingAmount: toDecimal(input.breakdown.shippingAmount),
      taxAmount: toDecimal(input.breakdown.tax.taxTotal),
      grandTotal: toDecimal(input.breakdown.grandTotal),
      pricingHash: input.breakdown.pricingHash,
      couponCodeSnapshot: input.breakdown.couponCode,
      taxBreakdown: {
        ...input.breakdown.tax,
      } as unknown as Prisma.InputJsonValue,
      shippingRuleSnapshot: input.breakdown.shippingSnapshot as unknown as Prisma.InputJsonValue,
      billingAddressSnapshot: input.billing as unknown as Prisma.InputJsonValue,
      shippingAddressSnapshot: input.shipping as unknown as Prisma.InputJsonValue,
      items: {
        create: input.cart.items.map((item) => {
          const line = input.breakdown.lines.find((l) => l.cartItemId === item.id)!;
          return {
            productIdSnapshot: item.productId,
            variantIdSnapshot: item.variantId,
            productName: item.product.name,
            productCodeSnapshot: item.product.publicCode,
            productSlugSnapshot: item.product.slug,
            sku: item.variant.sku,
            variantName: item.variant.name,
            productImage: primaryImage(item),
            quantity: item.quantity,
            unitPrice: toDecimal(line.unitPrice),
            personalizationCharge: toDecimal(line.personalizationCharge),
            giftWrapCharge: toDecimal(line.giftWrapCharge),
            discountAmount: toDecimal(line.discountAmount),
            taxableValue: toDecimal(line.taxableValue),
            taxRatePercentage: toDecimal(line.taxRatePercentage),
            cgstAmount: toDecimal(line.cgstAmount),
            sgstAmount: toDecimal(line.sgstAmount),
            igstAmount: toDecimal(line.igstAmount),
            taxAmount: toDecimal(line.taxAmount),
            lineTotal: toDecimal(line.lineTotal),
            hsnCodeSnapshot: item.product.hsnCode,
            giftWrapping: item.giftWrapping,
            giftMessage: item.giftMessage,
            personalizationData: item.personalizationData ?? undefined,
            personalizationTemplateId: item.templateId,
            personalizationTemplateCode: item.template?.code ?? null,
            personalizationTemplateVersion: item.template?.version ?? null,
            personalizationDataHash: item.personalizationDataHash,
            approvedPreviewRef: item.personalizationPreviewRef,
            previewApprovedAt: item.previewApprovedAt,
            productionStatus: item.product.isPersonalizable ? "PENDING" : "NOT_REQUIRED",
          };
        }),
      },
      statusHistory: {
        create: {
          previousStatus: "DRAFT",
          newStatus: "DRAFT",
          reason: "checkout_started",
          isCustomerVisible: false,
          changedByUserId: userId,
        },
      },
    },
  });

  await transitionOrderStatus(input.db, {
    orderId: order.id,
    to: "PENDING_PAYMENT",
    changedByUserId: userId,
    reason: "awaiting_razorpay",
    isCustomerVisible: true,
  });

  const payment = await input.db.payment.create({
    data: {
      publicId: generatePaymentPublicId(),
      orderId: order.id,
      provider: "razorpay",
      method: input.paymentMethod ?? "RAZORPAY",
      status: "CREATED",
      currency: input.breakdown.currency,
      amount: toDecimal(input.chargeAmount ?? input.breakdown.grandTotal),
    },
  });

  await input.db.checkoutAttempt.update({
    where: { id: input.attemptId },
    data: { paymentId: payment.id },
  });

  if (input.breakdown.couponCode) {
    const coupon = await validateCouponForCart({
      code: input.breakdown.couponCode,
      lines: input.breakdown.lines.map((l) => ({
        productId: l.productId,
        categoryIds: l.categoryIds,
        lineSubtotal: toDecimal(l.lineSubtotal),
      })),
      userId,
      excludeAttemptId: input.attemptId,
      db: input.db,
    });
    if (coupon.ok) {
      await reserveCoupon({
        couponId: coupon.coupon.id,
        checkoutAttemptId: input.attemptId,
        userId,
        guestFingerprint:
          input.identity.kind === "guest"
            ? fingerprintGuest(input.identity.tokenHash)
            : null,
        db: input.db,
      });
    }
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentId: payment.id,
    paymentPublicId: payment.publicId,
    guestAccessToken,
  };
}

export async function placeCodOrder(input: {
  identity: CartIdentity;
  cart: EligibleCart;
  attemptId: string;
  contact: ContactSnapshot;
  shipping: AddressSnapshot;
  billing: AddressSnapshot;
  breakdown: CheckoutTotalsBreakdown;
}): Promise<
  | {
      ok: true;
      orderNumber: string;
      orderId: string;
      guestAccessToken: string | null;
      amountPayableOnDelivery: string;
    }
  | { ok: false; error: string; code: string }
> {
  try {
    const result = await prisma.$transaction(async (db) => {
      const existing = await db.order.findUnique({
        where: { checkoutAttemptId: input.attemptId },
      });
      if (existing && existing.status === "CONFIRMED") {
        return {
          orderId: existing.id,
          orderNumber: existing.orderNumber,
          guestAccessToken: null as string | null,
          amountPayableOnDelivery: existing.grandTotal.toFixed(2),
          userId: existing.userId,
        };
      }

      const inventory = await deductInventoryForCod({
        checkoutAttemptId: input.attemptId,
        userId: input.identity.kind === "customer" ? input.identity.userId : null,
        lines: input.cart.items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          isMadeToOrder: item.product.isMadeToOrder,
          inventoryPolicy: item.variant.inventoryPolicy,
        })),
        db,
      });
      if (!inventory.ok) {
        throw Object.assign(new Error(inventory.error), { code: "INVENTORY" });
      }

      let guestAccessToken: string | null = null;
      let guestAccessTokenHash: string | null = null;
      if (input.identity.kind === "guest") {
        guestAccessToken = generateGuestOrderAccessToken();
        guestAccessTokenHash = hashGuestOrderAccessToken(guestAccessToken);
      }

      const userId = await resolveOrderUserId({
        db,
        identity: input.identity,
        contact: input.contact,
        shipping: input.shipping,
      });

      const order =
        existing ??
        (await db.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            userId,
            cartId: input.cart.id,
            checkoutAttemptId: input.attemptId,
            customerNameSnapshot: input.contact.fullName,
            customerEmailSnapshot: input.contact.email,
            customerMobileSnapshot: input.contact.mobile,
            guestAccessTokenHash,
            status: "DRAFT",
            paymentMethodSnapshot: "COD",
            currency: input.breakdown.currency,
            subtotal: toDecimal(input.breakdown.subtotal),
            discountAmount: toDecimal(input.breakdown.discountAmount),
            shippingAmount: toDecimal(input.breakdown.shippingAmount),
            taxAmount: toDecimal(input.breakdown.tax.taxTotal),
            grandTotal: toDecimal(input.breakdown.grandTotal),
            pricingHash: input.breakdown.pricingHash,
            couponCodeSnapshot: input.breakdown.couponCode,
            taxBreakdown: input.breakdown.tax as unknown as Prisma.InputJsonValue,
            shippingRuleSnapshot:
              input.breakdown.shippingSnapshot as unknown as Prisma.InputJsonValue,
            billingAddressSnapshot: input.billing as unknown as Prisma.InputJsonValue,
            shippingAddressSnapshot: input.shipping as unknown as Prisma.InputJsonValue,
            placedAt: new Date(),
            items: {
              create: input.cart.items.map((item) => {
                const line = input.breakdown.lines.find((l) => l.cartItemId === item.id)!;
                return {
                  productIdSnapshot: item.productId,
                  variantIdSnapshot: item.variantId,
                  productName: item.product.name,
                  productCodeSnapshot: item.product.publicCode,
                  productSlugSnapshot: item.product.slug,
                  sku: item.variant.sku,
                  variantName: item.variant.name,
                  productImage: primaryImage(item),
                  quantity: item.quantity,
                  unitPrice: toDecimal(line.unitPrice),
                  personalizationCharge: toDecimal(line.personalizationCharge),
                  giftWrapCharge: toDecimal(line.giftWrapCharge),
                  discountAmount: toDecimal(line.discountAmount),
                  taxableValue: toDecimal(line.taxableValue),
                  taxRatePercentage: toDecimal(line.taxRatePercentage),
                  cgstAmount: toDecimal(line.cgstAmount),
                  sgstAmount: toDecimal(line.sgstAmount),
                  igstAmount: toDecimal(line.igstAmount),
                  taxAmount: toDecimal(line.taxAmount),
                  lineTotal: toDecimal(line.lineTotal),
                  hsnCodeSnapshot: item.product.hsnCode,
                  giftWrapping: item.giftWrapping,
                  giftMessage: item.giftMessage,
                  personalizationData: item.personalizationData ?? undefined,
                  personalizationTemplateId: item.templateId,
                  personalizationTemplateCode: item.template?.code ?? null,
                  personalizationTemplateVersion: item.template?.version ?? null,
                  personalizationDataHash: item.personalizationDataHash,
                  approvedPreviewRef: item.personalizationPreviewRef,
                  previewApprovedAt: item.previewApprovedAt,
                  productionStatus: item.product.isPersonalizable ? "PENDING" : "NOT_REQUIRED",
                };
              }),
            },
          },
        }));

      if (!existing) {
        await transitionOrderStatus(db, {
          orderId: order.id,
          to: "CONFIRMED",
          changedByUserId: userId,
          reason: "cod_placed",
          isCustomerVisible: true,
        });
      }

      const paymentExisting = await db.payment.findFirst({
        where: { orderId: order.id, method: "COD" },
      });
      if (!paymentExisting) {
        const payment = await db.payment.create({
          data: {
            publicId: generatePaymentPublicId(),
            orderId: order.id,
            provider: "cod",
            method: "COD",
            status: "PENDING",
            currency: input.breakdown.currency,
            amount: toDecimal(input.breakdown.grandTotal),
          },
        });
        await db.checkoutAttempt.update({
          where: { id: input.attemptId },
          data: { paymentId: payment.id },
        });
      }

      if (input.breakdown.couponCode) {
        const coupon = await validateCouponForCart({
          code: input.breakdown.couponCode,
          lines: input.breakdown.lines.map((l) => ({
            productId: l.productId,
            categoryIds: l.categoryIds,
            lineSubtotal: toDecimal(l.lineSubtotal),
          })),
          userId,
          excludeAttemptId: input.attemptId,
          db,
        });
        if (coupon.ok) {
          await reserveCoupon({
            couponId: coupon.coupon.id,
            checkoutAttemptId: input.attemptId,
            userId,
            guestFingerprint:
              input.identity.kind === "guest"
                ? fingerprintGuest(input.identity.tokenHash)
                : null,
            db,
          });
          await finalizeCouponReservation({
            checkoutAttemptId: input.attemptId,
            orderId: order.id,
            userId,
            db,
          });
        }
      }

      await db.cart.update({
        where: { id: input.cart.id },
        data: { status: "CONVERTED", sessionToken: null },
      });
      await markAttemptCompleted(input.attemptId, db);

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        guestAccessToken,
        amountPayableOnDelivery: input.breakdown.grandTotal,
        userId,
      };
    });

    await writeAuditLog({
      actorId: result.userId,
      action: "CREATE",
      entityType: "Order",
      entityId: result.orderId,
      metadata: { method: "COD", orderNumber: result.orderNumber },
    });

    const { runPostOrderConfirmedHooks } = await import("@/lib/fulfilment/post-confirm");
    await runPostOrderConfirmedHooks(result.orderId, { cod: true });

    return {
      ok: true,
      orderId: result.orderId,
      orderNumber: result.orderNumber,
      guestAccessToken: result.guestAccessToken,
      amountPayableOnDelivery: result.amountPayableOnDelivery,
    };
  } catch (e) {
    const err = e as Error & { code?: string };
    return {
      ok: false,
      code: err.code ?? "COD_PLACE_FAILED",
      error: err.message || "Unable to place COD order.",
    };
  }
}
