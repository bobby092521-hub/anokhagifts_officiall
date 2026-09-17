import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import type { AuthActionState } from "@/app/actions/auth";

export function AuthFormFeedback({ state }: { state: AuthActionState }) {
  if (state.error) {
    return (
      <Alert title="Something went wrong" variant="error">
        {state.error}
      </Alert>
    );
  }
  if (state.ok && state.message) {
    return (
      <div className="space-y-3">
        <Alert title="Success" variant="success">
          {state.message}
        </Alert>
        {state.devLink ? (
          <p className="rounded-brand-md border border-dashed border-soft-border bg-warm-ivory-deep px-3 py-2 text-sm text-muted">
            Development link:{" "}
            <Link href={state.devLink} className="font-semibold text-brand-blue hover:underline">
              {state.devLink}
            </Link>
          </p>
        ) : null}
      </div>
    );
  }
  return null;
}
