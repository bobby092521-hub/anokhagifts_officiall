import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 md:mb-12",
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="mb-3 font-sans text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold">
          {eyebrow}
        </p>
      ) : null}
      <h2 id={id} className="text-section text-brand-blue">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base text-muted md:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
