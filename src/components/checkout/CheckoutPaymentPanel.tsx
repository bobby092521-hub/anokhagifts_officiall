"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createRazorpayCheckoutAction,
  placeCodCheckoutAction,
  verifyRazorpayCallbackAction,
  type CheckoutActionState,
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
  codEligible,
}: {
  pricingHash: string;
  idempotencyKey: string;
  grandTotal: string;
  codEligible: boolean;
}) {
  const router = useRouter();
  const [ack, setAck] = useState(false);
  const [onlineMessage, setOnlineMessage] = useState<string | null>(null);
  const [pendingOnline, startOnline] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const [codState, codAction, codPending] = useActionState<CheckoutActionState, FormData>(
    placeCodCheckoutAction,
    {},
  );
  const [, verifyAction] = useActionState<CheckoutActionState, FormData>(
    verifyRazorpayCallbackAction,
    {},
  );

  const message = onlineMessage ?? codState.error ?? null;

  async function startRazorpay() {
    setOnlineMessage(null);
    if (!ack) {
      setOnlineMessage("Please acknowledge personalization previews before payment.");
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
          const verifyFd = new FormData();
          verifyFd.set("attemptPublicId", attemptPublicId);
          verifyFd.set("razorpay_order_id", response.razorpay_order_id);
          verifyFd.set("razorpay_payment_id", response.razorpay_payment_id);
          verifyFd.set("razorpay_signature", response.razorpay_signature);
          void verifyAction(verifyFd);
        },
        modal: {
          ondismiss: () => {
            setOnlineMessage(
              "Payment was not completed. If money was deducted, it will be verified automatically — check status shortly.",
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
      {message ? (
        <div role="alert" className="rounded-brand-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          {message}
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
          I confirm that personalization previews (where applicable) are approved and match what I
          want produced.
        </span>
      </label>

      <div className="space-y-3">
        <Button
          type="button"
          variant="secondary"
          disabled={pendingOnline || !ack}
          onClick={() => void startRazorpay()}
          className="w-full"
        >
          {pendingOnline ? "Starting Razorpay…" : `Pay ₹${grandTotal} online`}
        </Button>

        <form ref={formRef} action={codAction} className="space-y-3">
          <input type="hidden" name="pricingHash" value={pricingHash} />
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
          {ack ? <input type="hidden" name="previewAck" value="on" /> : null}
          <Button
            type="submit"
            variant="outline"
            disabled={!codEligible || codPending || !ack}
            className="w-full"
          >
            {codPending ? "Placing COD order…" : "Place Cash on Delivery order"}
          </Button>
        </form>
      </div>
      <p className="text-xs text-muted">
        Anokha Gift never collects card numbers, CVV or UPI PIN. Sensitive payment data stays in
        Razorpay-hosted Checkout.
      </p>
    </div>
  );
}
