"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  logoutOtherSessionsAction,
  revokeSessionAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

const initial: AuthActionState = {};

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);

  return (
    <form action={action} className="max-w-lg space-y-4">
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
      />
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
      {state.ok && state.message ? (
        <Alert title="Password updated" variant="success">
          {state.message}
        </Alert>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </Button>
    </form>
  );
}

async function logoutOthersAction(
  _prev: AuthActionState,
  _formData: FormData,
): Promise<AuthActionState> {
  void _prev;
  void _formData;
  return logoutOtherSessionsAction();
}

async function revokeSessionFormAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  void _prev;
  return revokeSessionAction(formData);
}

export type SessionRow = {
  sessionJti: string;
  ipAddress: string | null;
  userAgent: string | null;
  lastSeenAt: Date;
  createdAt: Date;
  isCurrent: boolean;
};

export function SessionsPanel({ sessions }: { sessions: SessionRow[] }) {
  const [othersState, logoutOthers, othersPending] = useActionState(logoutOthersAction, initial);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Devices where you are signed in.</p>
        <form action={logoutOthers}>
          <Button type="submit" variant="outline" disabled={othersPending || sessions.length <= 1}>
            {othersPending ? "Signing out…" : "Sign out other sessions"}
          </Button>
        </form>
      </div>
      {othersState.ok && othersState.message ? (
        <Alert title="Sessions" variant="success">
          {othersState.message}
        </Alert>
      ) : null}
      {othersState.error ? (
        <p className="text-sm text-error" role="alert">
          {othersState.error}
        </p>
      ) : null}
      <ul className="divide-y divide-soft-border rounded-brand-lg border border-soft-border bg-surface">
        {sessions.map((row) => (
          <SessionRowItem key={row.sessionJti} row={row} />
        ))}
      </ul>
    </div>
  );
}

function SessionRowItem({ row }: { row: SessionRow }) {
  const [state, action, pending] = useActionState(revokeSessionFormAction, initial);

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-charcoal">
          {row.isCurrent ? "This device" : "Other session"}
          {row.isCurrent ? (
            <span className="ml-2 text-xs font-semibold text-brand-blue">Current</span>
          ) : null}
        </p>
        <p className="text-sm text-muted">
          Last active {row.lastSeenAt.toLocaleString("en-IN")}
          {row.ipAddress ? ` · ${row.ipAddress}` : ""}
        </p>
        {row.userAgent ? (
          <p className="mt-1 line-clamp-2 text-xs text-muted">{row.userAgent}</p>
        ) : null}
        {state.error ? (
          <p className="mt-2 text-sm text-error" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.ok && state.message ? (
          <p className="mt-2 text-sm text-success" role="status">
            {state.message}
          </p>
        ) : null}
      </div>
      {!row.isCurrent ? (
        <form action={action}>
          <input type="hidden" name="sessionJti" value={row.sessionJti} />
          <Button type="submit" variant="outline" disabled={pending}>
            {pending ? "Revoking…" : "Revoke"}
          </Button>
        </form>
      ) : null}
    </li>
  );
}
