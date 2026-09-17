import "server-only";

import Razorpay from "razorpay";
import { amountToPaise } from "@/lib/checkout/money";
import { Prisma } from "@prisma/client";

export type RazorpayEnv = {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  mode: "test" | "live";
};

export function getRazorpayEnv(
  source: NodeJS.ProcessEnv = process.env,
): RazorpayEnv | { ok: false; error: string } {
  const keyId = source.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = source.RAZORPAY_KEY_SECRET?.trim() ?? "";
  const webhookSecret = source.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";
  const mode = (source.RAZORPAY_MODE?.trim().toLowerCase() || "test") as "test" | "live";

  if (!keyId || !keySecret) {
    return { ok: false, error: "Razorpay is not configured (missing key id/secret)." };
  }
  if (mode === "live" && source.NODE_ENV === "development") {
    return {
      ok: false,
      error: "Refusing Razorpay live mode while NODE_ENV=development.",
    };
  }
  if (mode !== "test" && mode !== "live") {
    return { ok: false, error: "RAZORPAY_MODE must be test or live." };
  }
  return { keyId, keySecret, webhookSecret, mode };
}

export type CreateRazorpayOrderInput = {
  amountInr: Prisma.Decimal | string | number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
};

export type CreateRazorpayOrderResult = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
};

export type RazorpayOrderCreator = (
  input: CreateRazorpayOrderInput,
) => Promise<CreateRazorpayOrderResult>;

export function createRazorpaySdk(env: RazorpayEnv): Razorpay {
  return new Razorpay({
    key_id: env.keyId,
    key_secret: env.keySecret,
  });
}

export const defaultCreateRazorpayOrder: RazorpayOrderCreator = async (input) => {
  const env = getRazorpayEnv();
  if ("ok" in env && env.ok === false) {
    throw new Error(env.error);
  }
  const cfg = env as RazorpayEnv;
  const client = createRazorpaySdk(cfg);
  const amount = amountToPaise(input.amountInr);
  const order = await client.orders.create({
    amount,
    currency: input.currency ?? "INR",
    receipt: input.receipt.slice(0, 40),
    notes: input.notes,
  });
  return {
    id: String(order.id),
    amount: Number(order.amount),
    currency: String(order.currency),
    receipt: String(order.receipt ?? input.receipt),
    status: String(order.status ?? "created"),
  };
};

/** Public Key ID only — safe for browser checkout bootstrap. */
export function getRazorpayPublicKeyId(): string | null {
  const env = getRazorpayEnv();
  if ("ok" in env && env.ok === false) return null;
  return (env as RazorpayEnv).keyId;
}
