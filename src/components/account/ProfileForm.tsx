"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type AccountActionState,
} from "@/app/actions/account";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

const initial: AccountActionState = {};

type ProfileFormProps = {
  firstName: string;
  lastName: string;
  mobile: string;
};

export function ProfileForm({ firstName, lastName, mobile }: ProfileFormProps) {
  const [state, action, pending] = useActionState(updateProfileAction, initial);

  return (
    <form action={action} className="max-w-lg space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="First name"
          name="firstName"
          defaultValue={firstName}
          autoComplete="given-name"
          required
          error={state.fieldErrors?.firstName}
        />
        <TextField
          label="Last name"
          name="lastName"
          defaultValue={lastName}
          autoComplete="family-name"
          required
          error={state.fieldErrors?.lastName}
        />
      </div>
      <TextField
        label="Mobile"
        name="mobile"
        type="tel"
        inputMode="numeric"
        defaultValue={mobile}
        autoComplete="tel"
        hint="Optional. Used for delivery updates."
        error={state.fieldErrors?.mobile}
      />
      {state.error ? (
        <p className="text-sm text-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.message ? (
        <Alert title="Saved" variant="success">
          {state.message}
        </Alert>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
