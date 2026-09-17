import { NextResponse } from "next/server";
import { processShiprocketWebhook } from "@/lib/shipping/shipments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKeyHeader = request.headers.get("x-api-key");
  const rawBody = Buffer.from(await request.arrayBuffer()).toString("utf8");

  const result = await processShiprocketWebhook({ rawBody, apiKeyHeader });

  if (!result.ok) {
    const status = result.error?.includes("authentication") ? 401 : 400;
    return NextResponse.json({ ok: false, error: result.error ?? "Failed" }, { status });
  }

  return NextResponse.json({ ok: true, duplicate: result.duplicate ?? false });
}
