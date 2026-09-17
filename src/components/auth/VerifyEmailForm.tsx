"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { verifyEmailAction, type AuthActionState } from "@/app/actions/auth";
import { Button, ButtonLink } from "@/components/ui/Button";
import { AuthFormFeedback } from "@/components/auth/AuthFormFeedback";

const initial: AuthActionState = {};

export function VerifyEmailForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(verifyEmailAction, initial);
  const submitted = useRef(false);

  useEffect(() => {
    if (!token || submitted.current) return;
    submitted.current = true;
    const fd = new FormData();
    fd.set("token", token);
    action(fd);
  }, [token, action]);

  if (!token) {
    return (
      <p className="text-sm text-error" role="alert">
        Missing verification token. Check your email or register again.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {pending && !state.ok && !state.error ? (
        <p className="text-sm text-muted" role="status">
          Verifying your email…
        </p>
      ) : null}
      {state.error ? (
        <p className="text-sm text-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <AuthFormFeedback state={state} />
      {!pending && !state.ok ? (
        <form action={action} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <Button type="submit" className="w-full">
            Verify email
          </Button>
        </form>
      ) : null}
      {state.ok ? (
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/shop">Continue shopping</ButtonLink>
          <Link href="/login" className="text-sm font-semibold text-brand-blue hover:underline">
            Sign in
          </Link>
        </div>
      ) : null}
    </div>
  );
}
