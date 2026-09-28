"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createRazorpayCheckoutAction,
  verifyRazorpayCallbackAction,
} from "@/app/actions/checkout";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const COD_ADVANCE = 50;

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPaymentPanel({
  pricingHash,
  idempotencyKey,
  grandTotal,
}: {
  pricingHash: string;
  idempotencyKey: string;
  grandTotal: string;
  /** @deprecated COD is selected in this panel */
  codEligible?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"PREPAID" | "COD">("PREPAID");
  const [ack, setAck] = useState(true);
  const [onlineMessage, setOnlineMessage] = useState<string | null>(null);
  const [pendingOnline, startOnline] = useTransition();

  const prepaid = Number(grandTotal);
  const dueOnDelivery = prepaid;

  async function startRazorpay() {
    setOnlineMessage(null);
    if (!ack) {
      setOnlineMessage("Please confirm your order details before payment.");
      return;
    }
    const fd = new FormData();
    fd.set("previewAck", "on");
    fd.set("pricingHash", pricingHash);
    fd.set("idempotencyKey", idempotencyKey);
    fd.set("paymentMode", mode);
    startOnline(async () => {
      const result = await createRazorpayCheckoutAction({}, fd);
      if (!result.ok || !result.razorpay || !result.attemptPublicId) {
        setOnlineMessage(result.error ?? "Unable to start online payment.");
        return;
      }
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setOnlineMessage("Could not load Razorpay Checkout. Check your connection and try again.");
        return;
      }
      const attemptPublicId = result.attemptPublicId;
      const rzp = new window.Razorpay({
        key: result.razorpay.keyId,
        amount: result.razorpay.amount,
        currency: result.razorpay.currency,
        name: result.razorpay.name,
        description: result.razorpay.description,
        order_id: result.razorpay.orderId,
        prefill: result.razorpay.prefill,
        handler: (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          void (async () => {
            const verifyFd = new FormData();
            verifyFd.set("attemptPublicId", attemptPublicId);
            verifyFd.set("razorpay_order_id", response.razorpay_order_id);
            verifyFd.set("razorpay_payment_id", response.razorpay_payment_id);
            verifyFd.set("razorpay_signature", response.razorpay_signature);
            const verified = await verifyRazorpayCallbackAction({}, verifyFd);
            if (verified.ok && verified.redirectTo) {
              router.push(verified.redirectTo);
              return;
            }
            if (verified.ok && verified.orderNumber) {
              router.push(
                `/order-confirmation/${encodeURIComponent(verified.orderNumber)}`,
              );
              return;
            }
            setOnlineMessage(verified.error ?? "Payment verification failed. Please try again.");
            router.push(`/checkout/result?attempt=${encodeURIComponent(attemptPublicId)}`);
          })();
        },
        modal: {
          ondismiss: () => {
            setOnlineMessage(
              "Payment was not completed. You can try Pay now again — if money was deducted it will be verified automatically.",
            );
            router.push(`/checkout/result?attempt=${encodeURIComponent(attemptPublicId)}`);
          },
        },
      });
      rzp.open();
    });
  }

  return (
    <div className="space-y-6">
      {onlineMessage ? (
        <div
          role="alert"
          className="rounded-brand-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm"
        >
          {onlineMessage}
        </div>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="font-heading text-xl text-brand-blue">Payment method</legend>
        <p className="text-sm text-muted">
          Choose how you want to pay. Cash on Delivery adds an extra ₹50 now, then you pay the prepaid amount in cash on delivery.
        </p>

        <label
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-brand-lg border px-4 py-4 transition",
            mode === "PREPAID"
              ? "border-brand-blue bg-[#F4F7FF] shadow-brand-sm"
              : "border-soft-border bg-white hover:border-brand-blue/40",
          )}
        >
          <input
            type="radio"
            name="paymentMode"
            value="PREPAID"
            className="mt-1"
            checked={mode === "PREPAID"}
            onChange={() => setMode("PREPAID")}
          />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-charcoal">Prepaid</span>
            <span className="mt-1 block text-sm text-muted">
              Pay the full order amount now. No extra delivery charge.
            </span>
            <span className="mt-2 block text-sm font-semibold text-brand-blue">
              Pay now {formatINR(prepaid)}
            </span>
          </span>
        </label>

        <div>
          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-brand-lg border px-4 py-4 transition",
              mode === "COD"
                ? "border-brand-blue bg-[#F4F7FF] shadow-brand-sm"
                : "border-soft-border bg-white hover:border-brand-blue/40",
              mode === "COD" ? "rounded-b-2xl border-b-0" : "",
            )}
          >
            <input
              type="radio"
              name="paymentMode"
              value="COD"
              className="mt-1"
              checked={mode === "COD"}
              onChange={() => setMode("COD")}
            />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-charcoal">Cash on Delivery</span>
              <span className="mt-1 block text-sm text-muted">
                Pay ₹50 extra now. On delivery, pay the same amount as Prepaid, in cash.
              </span>
            </span>
          </label>

          {mode === "COD" ? (
            <div
              role="status"
              className="rounded-b-2xl border border-t-0 border-brand-blue bg-warm-ivory px-4 py-4 text-sm leading-relaxed text-charcoal"
            >
              <p className="font-semibold text-brand-blue">How Cash on Delivery works</p>
              <p className="mt-1">
                Pay <strong>{formatINR(COD_ADVANCE)} extra</strong> now. This delivery charge is
                added only for Cash on Delivery, and it cannot be changed.
              </p>
              <p className="mt-2">
                When your order is delivered, pay{" "}
                <strong>{formatINR(dueOnDelivery)}</strong> in cash. That is the same amount as
                Prepaid.
              </p>
            </div>
          ) : null}
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={ack}
          onChange={(e) => setAck(e.target.checked)}
        />
        <span>
          I confirm my photos/order details are correct and ready for production.
        </span>
      </label>

      <Button
        type="button"
        variant="secondary"
        disabled={pendingOnline || !ack}
        onClick={() => void startRazorpay()}
        className="w-full uppercase tracking-wide"
      >
        {pendingOnline
          ? "Starting Razorpay…"
          : mode === "COD"
            ? `Pay ${formatINR(COD_ADVANCE)} & continue`
            : `Pay now · ${formatINR(prepaid)}`}
      </Button>

      <p className="text-xs text-muted">
        Card, UPI and netbanking stay inside Razorpay. Anokha Gifts never collects card numbers,
        CVV or UPI PIN.
        {mode === "COD"
          ? ` The extra ₹50 is paid online. Keep ${formatINR(dueOnDelivery)} ready in cash when the order is delivered.`
          : " Prepaid pays the full order amount."}
      </p>
    </div>
  );
}
