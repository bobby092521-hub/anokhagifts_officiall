import Link from "next/link";

const STEPS = [
  { id: "cart", label: "Cart", href: "/cart" },
  { id: "address", label: "Address", href: "/checkout/address" },
  { id: "review", label: "Review", href: "/checkout/review" },
  { id: "payment", label: "Payment", href: "/checkout/payment" },
] as const;

export function CheckoutProgress({
  step,
}: {
  step: (typeof STEPS)[number]["id"] | "result";
}) {
  const currentIndex =
    step === "result" ? STEPS.length : STEPS.findIndex((s) => s.id === step);

  return (
    <nav aria-label="Checkout progress" className="mb-8">
      <ol className="flex flex-wrap gap-2 text-sm">
        {STEPS.map((item, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          return (
            <li key={item.id} className="flex items-center gap-2">
              {done ? (
                <Link
                  href={item.href}
                  className="font-semibold text-brand-blue underline-offset-2 hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={current ? "font-semibold text-brand-blue" : "text-muted"}
                  aria-current={current ? "step" : undefined}
                >
                  {item.label}
                </span>
              )}
              {index < STEPS.length - 1 ? (
                <span aria-hidden className="text-muted">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
