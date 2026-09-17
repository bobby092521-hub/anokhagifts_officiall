export class ShippingProviderError extends Error {
  readonly code: string;
  readonly retryable: boolean;
  readonly statusCode?: number;

  constructor(
    message: string,
    opts?: { code?: string; retryable?: boolean; statusCode?: number },
  ) {
    super(message);
    this.name = "ShippingProviderError";
    this.code = opts?.code ?? "PROVIDER_ERROR";
    this.retryable = opts?.retryable ?? false;
    this.statusCode = opts?.statusCode;
  }
}

export function maskContact(value: string | null | undefined): string {
  if (!value) return "";
  const v = value.trim();
  if (v.includes("@")) {
    const [user, domain] = v.split("@");
    if (!domain) return "***";
    return `${user.slice(0, 2)}***@${domain}`;
  }
  if (/^\d{10}$/.test(v)) return `${v.slice(0, 2)}******${v.slice(-2)}`;
  if (v.length <= 4) return "****";
  return `${v.slice(0, 2)}***${v.slice(-2)}`;
}
