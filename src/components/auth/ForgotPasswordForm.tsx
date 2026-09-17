"use client";

import { useActionState } from "react";
import { forgotPasswordAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";
import { AuthFormFeedback } from "@/components/auth/AuthFormFeedback";

const initial: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initial);
  const submitted = Boolean(state.ok && state.message);

  return (
    <form action={action} className="space-y-4">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
        hint="We will send reset instructions if an account exists for this email."
      />
      <AuthFormFeedback state={state} />
      <Button type="submit" className="w-full" disabled={pending || submitted}>
        {pending ? "Sending…" : submitted ? "Check your email" : "Send reset link"}
      </Button>
    </form>
  );
}
