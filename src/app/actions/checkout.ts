"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { resolveCartIdentity } from "@/lib/cart/context";
import { validateCheckoutEligibility } from "@/lib/checkout/eligibility";
import {
  validateAddressSnapshot,
  addressFieldErrors,
  loadOwnedAddressSnapshot,
  type AddressInput,
} from "@/lib/checkout/addresses";
import { calculateCheckoutTotals } from "@/lib/checkout/totals";
import {
  generateIdempotencyKey,
  getOrCreateCheckoutAttempt,
  markAttemptAwaitingPayment,
  type ContactSnapshot,
} from "@/lib/checkout/attempt";
import { createDraftOrderForOnlineCheckout } from "@/lib/checkout/order-service";
import { reserveInventoryForAttempt } from "@/lib/checkout/inventory";
import { roundMoney, serializeMoney, toDecimal } from "@/lib/checkout/money";
import {
  defaultCreateRazorpayOrder,
  getRazorpayPublicKeyId,
} from "@/lib/payments/razorpay-client";
import { verifyAndFinalizeBrowserCallback } from "@/lib/payments/verify";
import {
  setGuestOrderAccessCookie,
} from "@/lib/checkout/guest-access";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { prisma } from "@/lib/db/prisma";
import { validateEmail, validateIndianMobile } from "@/lib/checkout/india";
import { CHECKOUT_CURRENCY, COD_ADVANCE_INR } from "@/lib/checkout/config";

export type CheckoutActionState = {
  ok?: boolean;
  error?: string;
  code?: string;
  errors?: string[];
  breakdown?: unknown;
  attemptPublicId?: string;
  razorpay?: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    prefill: { name?: string; email?: string; contact?: string };
  };
  orderNumber?: string;
  paymentStatus?: string;
  orderStatus?: string;
  redirectTo?: string;
  fieldErrors?: Record<string, string>;
  focusField?: string;
};

function parseAddress(prefix: string, formData: FormData): AddressInput {
  return {
    fullName: String(formData.get(`${prefix}FullName`) ?? ""),
    mobile: String(formData.get(`${prefix}Mobile`) ?? ""),
    email: String(formData.get(`${prefix}Email`) ?? "") || null,
    line1: String(formData.get(`${prefix}Line1`) ?? ""),
    line2: String(formData.get(`${prefix}Line2`) ?? "") || null,
    landmark: String(formData.get(`${prefix}Landmark`) ?? "") || null,
    city: String(formData.get(`${prefix}City`) ?? ""),
    district: String(formData.get(`${prefix}District`) ?? "") || null,
    state: String(formData.get(`${prefix}State`) ?? ""),
    country: String(formData.get(`${prefix}Country`) ?? "IN"),
    pinCode: String(formData.get(`${prefix}PinCode`) ?? ""),
    gstin: String(formData.get(`${prefix}Gstin`) ?? "") || null,
  };
}

async function persistCheckoutSession(data: Record<string, unknown>) {
  const jar = await cookies();
  jar.set("ag_checkout_session", JSON.stringify(data), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 2,
  });
}

export async function readCheckoutSession(): Promise<Record<string, unknown> | null> {
  const jar = await cookies();
  const raw = jar.get("ag_checkout_session")?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function startCheckoutAction(): Promise<CheckoutActionState> {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) {
    await auditCheckoutEvent({
      actorId: identity.kind === "customer" ? identity.userId : null,
      entityType: "Checkout",
      event: "checkout_blocked",
      metadata: { codes: eligibility.errors.map((e) => e.code) },
    });
    return {
      ok: false,
      error: eligibility.errors.map((e) => e.message).join(" "),
      errors: eligibility.errors.map((e) => e.message),
    };
  }
  await auditCheckoutEvent({
    actorId: identity.kind === "customer" ? identity.userId : null,
    entityType: "Checkout",
    entityId: eligibility.cart.id,
    event: "checkout_initiated",
  });
  redirect("/checkout/address");
}

export async function saveCheckoutAddressAction(
  _prev: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) {
    return { ok: false, error: eligibility.errors[0]?.message ?? "Cart not eligible." };
  }

  const contactName = String(formData.get("contactName") ?? "").trim();
  const contactEmailRaw = String(formData.get("contactEmail") ?? "");
  const contactMobileRaw = String(formData.get("contactMobile") ?? "");
  const emailResult = validateEmail(contactEmailRaw);
  const mobileResult = validateIndianMobile(contactMobileRaw);
  const fieldErrors: Record<string, string> = {};
  if (!contactName || contactName.length < 2) {
    fieldErrors.contactName = "Enter your full name.";
  }
  if (!emailResult.ok) fieldErrors.contactEmail = emailResult.error;
  if (!mobileResult.ok) fieldErrors.contactMobile = mobileResult.error;
  if (Object.keys(fieldErrors).length > 0) {
    const focusField = ["contactName", "contactMobile", "contactEmail"].find(
      (name) => fieldErrors[name],
    );
    return {
      ok: false,
      error: focusField ? fieldErrors[focusField] : "Check the highlighted field.",
      fieldErrors,
      focusField,
    };
  }
  if (!emailResult.ok || !mobileResult.ok) {
    return { ok: false, error: "Check the highlighted field." };
  }

  const contact: ContactSnapshot = {
    fullName: contactName,
    email: emailResult.email,
    mobile: mobileResult.mobile,
  };

  const shippingAddressId = String(formData.get("shippingAddressId") ?? "");
  const billingSame = formData.get("billingSameAsShipping") === "on";

  let shipping;
  if (shippingAddressId && identity.kind === "customer") {
    const owned = await loadOwnedAddressSnapshot(shippingAddressId, identity.userId);
    if (!owned.ok) return { ok: false, error: owned.errors.join(" "), errors: owned.errors };
    shipping = owned.snapshot;
  } else {
    const shippingInput = parseAddress("shipping", formData);
    const shippingErrors = addressFieldErrors("shipping", shippingInput);
    if (Object.keys(shippingErrors).length > 0) {
      const order = [
        "shippingFullName",
        "shippingMobile",
        "shippingLine1",
        "shippingCity",
        "shippingState",
        "shippingPinCode",
      ];
      const focusField = order.find((name) => shippingErrors[name]) ?? Object.keys(shippingErrors)[0];
      return {
        ok: false,
        error: shippingErrors[focusField] ?? "Check the highlighted field.",
        fieldErrors: shippingErrors,
        focusField,
      };
    }
    const validated = validateAddressSnapshot(shippingInput);
    if (!validated.ok) {
      return { ok: false, error: validated.errors[0] ?? "Check the shipping address." };
    }
    shipping = validated.snapshot;
  }

  let billing = shipping;
  if (!billingSame) {
    const billingAddressId = String(formData.get("billingAddressId") ?? "");
    if (billingAddressId && identity.kind === "customer") {
      const owned = await loadOwnedAddressSnapshot(billingAddressId, identity.userId);
      if (!owned.ok) return { ok: false, error: owned.errors.join(" "), errors: owned.errors };
      billing = owned.snapshot;
    } else {
      const billingInput = parseAddress("billing", formData);
      const billingErrors = addressFieldErrors("billing", billingInput);
      if (Object.keys(billingErrors).length > 0) {
        const order = [
          "billingFullName",
          "billingMobile",
          "billingLine1",
          "billingCity",
          "billingState",
          "billingPinCode",
        ];
        const focusField = order.find((name) => billingErrors[name]) ?? Object.keys(billingErrors)[0];
        return {
          ok: false,
          error: billingErrors[focusField] ?? "Check the highlighted field.",
          fieldErrors: billingErrors,
          focusField,
        };
      }
      const validated = validateAddressSnapshot(billingInput);
      if (!validated.ok) {
        return { ok: false, error: validated.errors[0] ?? "Check the billing address." };
      }
      billing = validated.snapshot;
    }
  }

  const couponCode = String(formData.get("couponCode") ?? "").trim() || null;
  await persistCheckoutSession({
    contact,
    shipping,
    billing,
    couponCode,
    cartId: eligibility.cart.id,
    cartSnapshotHash: eligibility.cartSnapshotHash,
  });

  revalidatePath("/checkout/review");
  redirect("/checkout/review");
}

export async function previewCheckoutTotalsAction(
  paymentMethod: "RAZORPAY" | "COD" = "RAZORPAY",
): Promise<CheckoutActionState> {
  const identity = await resolveCartIdentity();
  const session = await readCheckoutSession();
  if (!session?.shipping || !session?.contact) {
    return { ok: false, error: "Complete address step first.", code: "STEP_REQUIRED" };
  }
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) {
    return { ok: false, error: eligibility.errors[0]?.message ?? "Cart not eligible." };
  }
  const shipping = session.shipping as { pinCode: string; stateCode: string; state: string };
  const totals = await calculateCheckoutTotals({
    cart: eligibility.cart,
    shippingPinCode: shipping.pinCode,
    shippingState: shipping.stateCode || shipping.state,
    paymentMethod,
    couponCode: (session.couponCode as string | null) ?? null,
    userId: identity.kind === "customer" ? identity.userId : null,
  });
  if (!totals.ok) return { ok: false, error: totals.error, code: totals.code };
  return { ok: true, breakdown: totals.breakdown };
}

export async function placeCodCheckoutAction(
  _prev: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  void _prev;
  void formData;
  return {
    ok: false,
    error: "Cash on Delivery is not available. Please pay online with Razorpay.",
  };
}

export async function createRazorpayCheckoutAction(
  _prev: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const identity = await resolveCartIdentity();
  const session = await readCheckoutSession();
  if (!session?.shipping || !session?.billing || !session?.contact) {
    return { ok: false, error: "Complete checkout address first." };
  }
  const ack = formData.get("previewAck") === "on";
  if (!ack) {
    return { ok: false, error: "Please acknowledge personalization previews before payment." };
  }

  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) {
    return { ok: false, error: eligibility.errors[0]?.message ?? "Cart not eligible." };
  }

  const shipping = session.shipping as { pinCode: string; stateCode: string; state: string };
  const totals = await calculateCheckoutTotals({
    cart: eligibility.cart,
    shippingPinCode: shipping.pinCode,
    shippingState: shipping.stateCode || shipping.state,
    paymentMethod: "RAZORPAY",
    couponCode: (session.couponCode as string | null) ?? null,
    userId: identity.kind === "customer" ? identity.userId : null,
  });
  if (!totals.ok) return { ok: false, error: totals.error, code: totals.code };

  const displayedHash = String(formData.get("pricingHash") ?? "");
  if (displayedHash && displayedHash !== totals.breakdown.pricingHash) {
    return {
      ok: false,
      code: "PRICE_CHANGED",
      error: "Order total changed. Please review the updated amounts.",
      breakdown: totals.breakdown,
    };
  }

  const isCod = String(formData.get("paymentMode") ?? "") === "COD";
  let breakdown = totals.breakdown;
  let chargeAmount = breakdown.grandTotal;
  if (isCod) {
    const prepaidTotal = toDecimal(breakdown.grandTotal);
    const advance = toDecimal(COD_ADVANCE_INR);
    const shippingWithAdvance = roundMoney(toDecimal(breakdown.shippingAmount).plus(advance));
    breakdown = {
      ...breakdown,
      shippingAmount: serializeMoney(shippingWithAdvance),
      grandTotal: serializeMoney(roundMoney(prepaidTotal.plus(advance))),
      shippingSnapshot: {
        ...breakdown.shippingSnapshot,
        appliedCodSurcharge: COD_ADVANCE_INR,
        totalShipping: serializeMoney(shippingWithAdvance),
        codAdvanceInr: COD_ADVANCE_INR,
        amountDueOnDelivery: serializeMoney(prepaidTotal),
        reason:
          "Extra ₹50 Cash on Delivery charge is paid online. The full prepaid order amount is collected in cash at delivery.",
      },
    };
    chargeAmount = serializeMoney(advance);
  }

  const keyId = getRazorpayPublicKeyId();
  if (!keyId) {
    return {
      ok: false,
      code: "RAZORPAY_CONFIG",
      error: "Online payment is not configured. Please contact support.",
    };
  }

  const baseKey =
    String(formData.get("idempotencyKey") ?? "").trim() || generateIdempotencyKey();
  const idempotencyKey = `${baseKey}:${isCod ? "COD" : "PRE"}`.slice(0, 80);

  const result = await prisma.$transaction(async (db) => {
    const attempt = await getOrCreateCheckoutAttempt({
      identity,
      cartId: eligibility.cart.id,
      idempotencyKey,
      cartSnapshotHash: eligibility.cartSnapshotHash,
      pricingHash: breakdown.pricingHash,
      amount: chargeAmount,
      paymentMethod: isCod ? "COD" : "RAZORPAY",
      contact: session.contact as ContactSnapshot,
      shipping: session.shipping as never,
      billing: session.billing as never,
      breakdown,
      couponCode: breakdown.couponCode,
      db,
    });
    if (!attempt.ok) return attempt;

    const draft = await createDraftOrderForOnlineCheckout({
      db,
      attemptId: attempt.attempt.id,
      identity,
      cart: eligibility.cart,
      contact: session.contact as ContactSnapshot,
      shipping: session.shipping as never,
      billing: session.billing as never,
      breakdown,
      paymentMethod: isCod ? "COD" : "RAZORPAY",
      chargeAmount,
    });

    const payment = await db.payment.findUniqueOrThrow({ where: { id: draft.paymentId } });
    let providerOrderId = payment.providerOrderId;
    if (!providerOrderId) {
      const reserved = await reserveInventoryForAttempt({
        checkoutAttemptId: attempt.attempt.id,
        userId: identity.kind === "customer" ? identity.userId : null,
        lines: eligibility.cart.items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          isMadeToOrder: item.product.isMadeToOrder,
          inventoryPolicy: item.variant.inventoryPolicy,
        })),
        db,
      });
      if (!reserved.ok) {
        return { ok: false as const, error: reserved.error, code: "INVENTORY" };
      }

      const providerOrder = await defaultCreateRazorpayOrder({
        amountInr: chargeAmount,
        currency: CHECKOUT_CURRENCY,
        receipt: payment.publicId,
        notes: {
          attempt: attempt.attempt.publicId,
          mode: isCod ? "COD_ADVANCE" : "PREPAID",
        },
      });
      providerOrderId = providerOrder.id;
      await db.payment.update({
        where: { id: payment.id },
        data: {
          providerOrderId,
          status: "PENDING",
        },
      });
      await markAttemptAwaitingPayment(attempt.attempt.id, db);
    }

    if (draft.guestAccessToken) {
      await setGuestOrderAccessCookie(draft.guestAccessToken);
    }

    await auditCheckoutEvent({
      actorId: identity.kind === "customer" ? identity.userId : null,
      entityType: "Payment",
      entityId: draft.paymentId,
      event: "razorpay_order_created",
      metadata: {
        attemptPublicId: attempt.attempt.publicId,
        mode: isCod ? "COD" : "PREPAID",
        chargeAmount,
      },
    });

    const contact = session.contact as ContactSnapshot;
    return {
      ok: true as const,
      attemptPublicId: attempt.attempt.publicId,
      orderNumber: draft.orderNumber,
      razorpay: {
        keyId,
        orderId: providerOrderId!,
        amount: Math.round(Number(toDecimal(chargeAmount).mul(100).toFixed(0))),
        currency: CHECKOUT_CURRENCY,
        name: "Anokha Gifts",
        description: isCod
          ? `COD delivery charge · ${draft.orderNumber}`
          : `Order ${draft.orderNumber}`,
        prefill: {
          name: contact.fullName,
          email: contact.email,
          contact: contact.mobile,
        },
      },
    };
  });

  if (!result.ok) return { ok: false, error: result.error, code: result.code };
  return result;
}

export async function verifyRazorpayCallbackAction(
  _prev: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const attemptPublicId = String(formData.get("attemptPublicId") ?? "");
  const razorpayOrderId = String(formData.get("razorpay_order_id") ?? "");
  const razorpayPaymentId = String(formData.get("razorpay_payment_id") ?? "");
  const razorpaySignature = String(formData.get("razorpay_signature") ?? "");

  const verified = await verifyAndFinalizeBrowserCallback({
    attemptPublicId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
  if (!verified.ok) {
    return { ok: false, error: verified.error };
  }
  revalidatePath("/cart");
  revalidatePath("/account/orders");
  const redirectTo = `/order-confirmation/${encodeURIComponent(verified.orderNumber)}`;
  return {
    ok: true,
    orderNumber: verified.orderNumber,
    redirectTo,
  };
}

export async function checkCheckoutPaymentStatusAction(
  attemptPublicId: string,
): Promise<CheckoutActionState> {
  const attempt = await prisma.checkoutAttempt.findUnique({
    where: { publicId: attemptPublicId },
    include: {
      payment: true,
      order: true,
    },
  });
  if (!attempt) return { ok: false, error: "Checkout attempt not found." };
  return {
    ok: true,
    attemptPublicId,
    orderNumber: attempt.order?.orderNumber,
    paymentStatus: attempt.payment?.status,
    orderStatus: attempt.order?.status,
  };
}
