import { cn } from "@/lib/utils";

type BadgeVariant =
  | "gold"
  | "blue"
  | "emerald"
  | "purple"
  | "neutral"
  | "discount";

const styles: Record<BadgeVariant, string> = {
  gold: "bg-brand-gold text-white",
  blue: "bg-brand-blue text-white",
  emerald: "bg-brand-emerald text-white",
  purple: "bg-brand-purple/15 text-brand-purple",
  neutral: "bg-warm-ivory-deep text-charcoal",
  discount: "bg-error text-white",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide",
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
