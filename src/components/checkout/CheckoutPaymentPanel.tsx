"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createRazorpayCheckoutAction,
  verifyRazorpayCallbackAction,
} from "@/app/actions/checkout";
import { Button } from "@/components/ui/Button";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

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
  /** @deprecated COD is disabled — kept optional for compatibility */
  codEligible?: boolean;
}) {
  const router = useRouter();
  const [ack, setAck] = useState(true);
  const [onlineMessage, setOnlineMessage] = useState<string | null>(null);
  const [pendingOnline, startOnline] = useTransition();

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
        {pendingOnline ? "Starting Razorpay…" : `Pay now · ₹${grandTotal}`}
      </Button>

      <p className="text-xs text-muted">
        Pay securely with UPI, cards or netbanking via Razorpay. Cash on Delivery is not available.
        Anokha Gift never collects card numbers, CVV or UPI PIN.
      </p>
    </div>
  );
}
