/** Money helpers — safe for client and server imports. */

export function decimalToString(
  value:
    | { toFixed?: (d: number) => string }
    | string
    | number
    | null
    | undefined,
): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return value;
  if (typeof value === "number") return value.toFixed(2);
  if (typeof value.toFixed === "function") return value.toFixed(2);
  return String(value);
}
