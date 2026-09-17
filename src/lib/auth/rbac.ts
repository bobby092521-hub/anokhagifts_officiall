import {
  PERMISSION_ALIASES,
  STAFF_ROLE_CODES,
  type AuthSession,
  type PermissionKey,
} from "@/lib/auth/types";

export function hasStaffRole(roles: string[]): boolean {
  return roles.some((code) =>
    (STAFF_ROLE_CODES as readonly string[]).includes(code),
  );
}

export function sessionHasPermission(
  session: AuthSession | null | undefined,
  permission: PermissionKey | string,
): boolean {
  if (!session) return false;
  if (session.roles.includes("SUPER_ADMIN")) return true;
  const allowed = PERMISSION_ALIASES[permission] ?? [permission];
  return allowed.some((key) => session.permissions.includes(key));
}

export function isAdminSession(session: AuthSession | null): boolean {
  return Boolean(
    session && session.kind === "admin" && hasStaffRole(session.roles),
  );
}

export function isCustomerSession(session: AuthSession | null): boolean {
  return Boolean(session && session.kind === "customer");
}
