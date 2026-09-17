"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction, type AuthActionState } from "@/app/actions/auth";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";
import { AuthFormFeedback } from "@/components/auth/AuthFormFeedback";

const initial: AuthActionState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);

  if (!token) {
    return (
      <p className="text-sm text-error" role="alert">
        Missing reset token. Request a new link from{" "}
        <Link href="/forgot-password" className="font-semibold text-brand-blue hover:underline">
          forgot password
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <TextField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
        <TextField
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
        {state.error ? (
          <p className="text-sm text-error" role="alert">
            {state.error}
          </p>
        ) : null}
        <AuthFormFeedback state={state} />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </Button>
      </form>
      {state.ok ? (
        <ButtonLink href="/login" className="w-full">
          Sign in
        </ButtonLink>
      ) : null}
    </div>
  );
}
