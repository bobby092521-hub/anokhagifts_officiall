"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";
import { AuthFormFeedback } from "@/components/auth/AuthFormFeedback";

const initial: AuthActionState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initial);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  return (
    <form
      action={action}
      className="space-y-4"
      onSubmit={(event) => {
        const form = event.currentTarget;
        const password = String(new FormData(form).get("password") ?? "");
        const confirm = String(new FormData(form).get("confirmPassword") ?? "");
        if (password !== confirm) {
          event.preventDefault();
          setConfirmError("Passwords do not match.");
          return;
        }
        setConfirmError(null);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" name="firstName" autoComplete="given-name" required />
        <TextField label="Last name" name="lastName" autoComplete="family-name" required />
      </div>
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
      />
      <TextField
        label="Mobile (optional)"
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="10-digit mobile number"
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
      />
      <TextField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={confirmError ?? undefined}
      />
      <fieldset className="space-y-3">
        <legend className="sr-only">Legal agreements</legend>
        <label className="flex items-start gap-3 text-sm text-charcoal">
          <input
            type="checkbox"
            name="acceptTerms"
            required
            className="mt-1 h-4 w-4 rounded border-soft-border"
          />
          <span>
            I accept the{" "}
            <Link href="/terms" className="font-semibold text-brand-blue hover:underline">
              Terms of Service
            </Link>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm text-charcoal">
          <input
            type="checkbox"
            name="acceptPrivacy"
            required
            className="mt-1 h-4 w-4 rounded border-soft-border"
          />
          <span>
            I accept the{" "}
            <Link href="/privacy-policy" className="font-semibold text-brand-blue hover:underline">
              Privacy Policy
            </Link>
          </span>
        </label>
      </fieldset>
      {state.error ? (
        <p className="text-sm text-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok ? <AuthFormFeedback state={state} /> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
