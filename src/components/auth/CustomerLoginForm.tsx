"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  customerLoginAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

const initial: AuthActionState = {};

export function CustomerLoginForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(customerLoginAction, initial);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <TextField
        label="Email or mobile"
        name="identifier"
        type="text"
        autoComplete="username"
        required
        placeholder="you@example.com or 10-digit mobile"
        hint="Sign in with the email or mobile number on your account."
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        placeholder="••••••••"
      />
      {state.error ? (
        <p className="text-sm text-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted">
        <Link href="/forgot-password" className="font-semibold text-brand-blue hover:underline">
          Forgot password?
        </Link>
      </p>
    </form>
  );
}
