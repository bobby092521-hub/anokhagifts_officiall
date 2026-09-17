import type { AdminActionState } from "@/lib/admin/action-utils";

export function AdminFormFeedback({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <p className="rounded-brand-md border border-error/30 bg-error/5 px-4 py-3 text-sm text-error" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.ok && state.message) {
    return (
      <p className="rounded-brand-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950" role="status">
        {state.message}
      </p>
    );
  }
  return null;
}

export function AdminFieldError({
  state,
  name,
}: {
  state: AdminActionState;
  name: string;
}) {
  const msg = state.fieldErrors?.[name];
  if (!msg) return null;
  return (
    <p className="text-sm text-error" role="alert">
      {msg}
    </p>
  );
}
