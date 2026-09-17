import { cn } from "@/lib/utils";

type AlertVariant = "info" | "success" | "warning" | "error";

const styles: Record<AlertVariant, string> = {
  info: "border-brand-blue/30 bg-brand-blue/8 text-brand-blue",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  error: "border-error/30 bg-error/10 text-error",
};

export function Alert({
  title,
  children,
  variant = "info",
  className,
}: {
  title: string;
  children: React.ReactNode;
  variant?: AlertVariant;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-brand-md border px-4 py-3",
        styles[variant],
        className,
      )}
    >
      <p className="font-semibold">{title}</p>
      <div className="mt-1 text-sm opacity-90">{children}</div>
    </div>
  );
}
