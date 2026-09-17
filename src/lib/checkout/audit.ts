import "server-only";

import type { AuditAction } from "@prisma/client";
import { writeAuditLog } from "@/lib/auth/audit";

const EXTRA_SENSITIVE = [
  "guestAccessToken",
  "guestToken",
  "rawToken",
  "signature",
  "razorpay_signature",
  "webhookSecret",
  "key_secret",
  "keySecret",
  "providerSignature",
  "providerSignatureRef",
];

function scrubCheckoutMetadata(
  metadata: Record<string, unknown> | null | undefined,
): Record<string, unknown> | null {
  if (!metadata) return null;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (EXTRA_SENSITIVE.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      out[key] = "[redacted]";
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = scrubCheckoutMetadata(value as Record<string, unknown>);
    } else {
      out[key] = value;
    }
  }
  return out;
}

/** Safe checkout/payment audit wrapper — never logs tokens or secrets. */
export async function auditCheckoutEvent(input: {
  actorId?: string | null;
  action?: AuditAction;
  entityType: string;
  entityId?: string | null;
  event: string;
  metadata?: Record<string, unknown> | null;
}): Promise<void> {
  try {
    await writeAuditLog({
      actorId: input.actorId,
      action: input.action ?? "OTHER",
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: scrubCheckoutMetadata({
        event: input.event,
        ...(input.metadata ?? {}),
      }),
    });
  } catch {
    // Audit failures must not break checkout/payment flows.
  }
}
