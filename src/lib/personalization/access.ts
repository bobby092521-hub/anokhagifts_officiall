import "server-only";

import type { CartIdentity } from "@/lib/cart/context";

export function identityOwnsPersonalizationResource(
  identity: CartIdentity,
  resource: { userId: string | null; guestTokenHash: string | null },
): boolean {
  if (identity.kind === "customer") {
    return resource.userId === identity.userId;
  }
  return resource.guestTokenHash === identity.tokenHash;
}
