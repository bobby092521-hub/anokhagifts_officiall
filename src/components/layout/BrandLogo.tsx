import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const SIZE = {
  sm: {
    box: "h-12 w-12",
    img: 48,
    title: "text-xl",
    subtitle: "text-[0.7rem] tracking-[0.18em]",
    gap: "gap-2.5",
  },
  md: {
    box: "h-14 w-14 sm:h-[4.25rem] sm:w-[4.25rem]",
    img: 68,
    title: "text-2xl sm:text-[1.75rem]",
    subtitle: "text-xs tracking-[0.2em] sm:text-[0.8rem]",
    gap: "gap-3",
  },
  lg: {
    box: "h-16 w-16 sm:h-20 sm:w-20",
    img: 80,
    title: "text-3xl sm:text-4xl",
    subtitle: "text-sm tracking-[0.18em]",
    gap: "gap-3.5",
  },
} as const;

type BrandLogoProps = {
  size?: keyof typeof SIZE;
  href?: string | null;
  showWordmark?: boolean;
  wordmarkAlwaysVisible?: boolean;
  onDark?: boolean;
  className?: string;
  priority?: boolean;
  onClick?: () => void;
};

export function BrandLogo({
  size = "md",
  href = "/",
  showWordmark = true,
  wordmarkAlwaysVisible = false,
  onDark = false,
  className,
  priority = false,
  onClick,
}: BrandLogoProps) {
  const s = SIZE[size];
  const content = (
    <>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-brand-sm ring-1 ring-black/5",
          s.box,
        )}
      >
        <Image
          src="/anokhagift-icon.png"
          alt=""
          width={s.img}
          height={s.img}
          className="h-[86%] w-[86%] object-contain"
          priority={priority}
        />
      </span>
      {showWordmark ? (
        <span
          className={cn(
            "min-w-0",
            !wordmarkAlwaysVisible && "hidden min-[380px]:block",
          )}
        >
          <span
            className={cn(
              "block font-heading leading-none",
              s.title,
              onDark ? "text-white" : "text-brand-blue",
            )}
          >
            Anokha
          </span>
          <span
            className={cn(
              "mt-1 block font-semibold uppercase text-brand-gold",
              s.subtitle,
            )}
          >
            Gifts
          </span>
        </span>
      ) : (
        <span className="sr-only">{BRAND.name}</span>
      )}
    </>
  );

  const classes = cn("inline-flex items-center", s.gap, className);

  if (!href) {
    return (
      <span className={classes} aria-label={BRAND.name}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={classes}
      aria-label={`${BRAND.name} home`}
      onClick={onClick}
    >
      {content}
    </Link>
  );
}
