import "server-only";

import { redirect } from "next/navigation";
import type { AuthSession, PermissionKey } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import {
  hasStaffRole,
  isAdminSession,
  isCustomerSession,
  sessionHasPermission,
} from "@/lib/auth/rbac";

export {
  hasStaffRole,
  isAdminSession,
  isCustomerSession,
  sessionHasPermission,
};

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export async function requireCustomerSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!isCustomerSession(session)) {
    redirect("/login?next=/account");
  }
  return session!;
}

export async function requireAdminSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!isAdminSession(session)) {
    redirect("/dashadmin/login");
  }
  return session!;
}

export async function requirePermission(
  permission: PermissionKey | string,
): Promise<AuthSession> {
  const session = await requireAdminSession();
  if (!sessionHasPermission(session, permission)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return session;
}

export async function assertPermission(
  permission: PermissionKey | string,
): Promise<AuthSession> {
  const session = await getSession();
  if (!isAdminSession(session)) {
    throw new AuthError("Authentication required.", 401);
  }
  if (!sessionHasPermission(session, permission)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return session!;
}
