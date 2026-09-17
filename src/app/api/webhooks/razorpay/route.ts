import { NextResponse } from "next/server";
import { processRazorpayWebhook } from "@/lib/payments/webhook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  const rawBody = Buffer.from(await request.arrayBuffer());
  const result = await processRazorpayWebhook({ rawBody, signature });
  return NextResponse.json(result.body, { status: result.status });
}
