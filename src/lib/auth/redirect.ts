/** Prevent open redirects — only same-origin relative paths. */
export function safeInternalPath(
  candidate: string | null | undefined,
  fallback: string,
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("://") || trimmed.includes("\\")) return fallback;
  return trimmed;
}

export function safeAdminNext(candidate: string | null | undefined): string {
  const path = safeInternalPath(candidate, "/dashadmin");
  return path.startsWith("/dashadmin") ? path : "/dashadmin";
}

export function safeCustomerNext(candidate: string | null | undefined): string {
  const path = safeInternalPath(candidate, "/account");
  if (
    path.startsWith("/account") ||
    path.startsWith("/track-order") ||
    path.startsWith("/products/") ||
    path.startsWith("/cart") ||
    path.startsWith("/checkout") ||
    path.startsWith("/wishlist") ||
    path === "/"
  ) {
    return path;
  }
  return "/account";
}
