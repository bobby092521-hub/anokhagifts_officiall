import { ButtonLink } from "@/components/ui/Button";

export function EmptyState({
  title = "Nothing here yet",
  description = "This section will populate when catalogue data is connected in a later phase.",
  actionHref = "/shop",
  actionLabel = "Browse shop placeholder",
}: {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-brand-lg border border-dashed border-soft-border bg-surface/70 px-6 py-16 text-center">
      <h3 className="font-heading text-2xl text-brand-blue">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-muted">{description}</p>
      <div className="mt-6">
        <ButtonLink href={actionHref} variant="outline">
          {actionLabel}
        </ButtonLink>
      </div>
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-brand-lg border border-soft-border bg-surface px-6 py-16 text-center"
    >
      <div className="mx-auto h-10 w-10 animate-pulse rounded-full border-4 border-brand-blue/20 border-t-brand-blue" />
      <p className="mt-4 font-medium text-muted">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again. Live data connections arrive in later phases.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-brand-lg border border-error/30 bg-error/5 px-6 py-16 text-center"
    >
      <h3 className="font-heading text-2xl text-error">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-muted">{description}</p>
    </div>
  );
}
