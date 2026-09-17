import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
};

const base =
  "btn-tap inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold tracking-wide transition duration-200 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-gold text-white shadow-brand-sm hover:bg-brand-gold-dark focus-visible:outline-brand-gold",
  secondary:
    "bg-brand-blue text-white shadow-brand-sm hover:bg-brand-blue-dark",
  outline:
    "border-2 border-brand-blue bg-transparent text-brand-blue hover:bg-brand-blue hover:text-white",
  ghost: "bg-transparent text-charcoal hover:bg-warm-ivory-deep",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-4 text-[0.9375rem]",
  md: "px-6 text-base",
  lg: "px-8 text-base md:text-lg",
};

type ButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkButtonProps = CommonProps & {
  href: string;
  ariaLabel?: string;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ariaLabel,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {children}
    </Link>
  );
}
