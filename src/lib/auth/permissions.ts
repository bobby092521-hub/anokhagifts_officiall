import "server-only";

import { prisma } from "@/lib/db/prisma";
import { normalizeEmail, normalizeMobile } from "@/lib/auth/normalize";
import {
  hashPassword,
  validatePasswordPolicy,
  verifyPassword,
} from "@/lib/auth/password";
import {
  hasStaffRole,
  isAdminSession,
  isCustomerSession,
} from "@/lib/auth/rbac";
import type { AuthSession } from "@/lib/auth/types";
import { writeAuditLog } from "@/lib/auth/audit";

export { isAdminSession, isCustomerSession, hasStaffRole };

async function loadUserAuthBundle(where: {
  emailNormalized?: string;
  mobileNormalized?: string;
  id?: string;
}) {
  return prisma.user.findFirst({
    where: { ...where, deletedAt: null },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: { include: { permission: true } },
            },
          },
        },
      },
    },
  });
}

function extractRolesAndPermissions(
  user: NonNullable<Awaited<ReturnType<typeof loadUserAuthBundle>>>,
) {
  const roles = user.userRoles.map((ur) => ur.role.code);
  const permissions = Array.from(
    new Set(
      user.userRoles.flatMap((ur) =>
        ur.role.rolePermissions.map((rp) => rp.permission.key),
      ),
    ),
  );
  return { roles, permissions };
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<
  | { ok: true; session: Omit<AuthSession, "sessionJti"> }
  | { ok: false; error: string }
> {
  const emailNormalized = normalizeEmail(email);
  if (!emailNormalized || !password) {
    return { ok: false, error: "Invalid email or password." };
  }

  const user = await loadUserAuthBundle({ emailNormalized });
  if (!user || user.status !== "ACTIVE") {
    return { ok: false, error: "Invalid email or password." };
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    return { ok: false, error: "Invalid email or password." };
  }

  const { roles, permissions } = extractRolesAndPermissions(user);
  if (!hasStaffRole(roles)) {
    return { ok: false, error: "Invalid email or password." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "LOGIN",
    entityType: "User",
    entityId: user.id,
    metadata: { kind: "admin" },
  });

  return {
    ok: true,
    session: {
      userId: user.id,
      kind: "admin",
      roles,
      permissions,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      mobile: user.mobile,
    },
  };
}

export async function authenticateCustomer(
  identifier: string,
  password: string,
): Promise<
  | { ok: true; session: Omit<AuthSession, "sessionJti"> }
  | { ok: false; error: string }
> {
  const trimmed = identifier.trim();
  if (!trimmed || !password) {
    return { ok: false, error: "Invalid credentials." };
  }

  const looksLikeEmail = trimmed.includes("@");
  const user = looksLikeEmail
    ? await loadUserAuthBundle({ emailNormalized: normalizeEmail(trimmed) })
    : await loadUserAuthBundle({ mobileNormalized: normalizeMobile(trimmed) });

  if (
    !user ||
    user.status === "SUSPENDED" ||
    user.status === "INACTIVE" ||
    !(await verifyPassword(password, user.passwordHash))
  ) {
    return { ok: false, error: "Invalid credentials." };
  }

  if (user.status !== "ACTIVE" && user.status !== "PENDING_VERIFICATION") {
    return { ok: false, error: "Invalid credentials." };
  }

  const { roles, permissions } = extractRolesAndPermissions(user);
  if (hasStaffRole(roles) && !roles.includes("CUSTOMER")) {
    return { ok: false, error: "Invalid credentials." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    ok: true,
    session: {
      userId: user.id,
      kind: "customer",
      roles: roles.length ? roles : ["CUSTOMER"],
      permissions,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      mobile: user.mobile,
    },
  };
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  mobile?: string;
  password: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
};

export async function registerCustomer(
  input: RegisterInput,
): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const emailNormalized = normalizeEmail(input.email);
  const mobileNormalized = input.mobile ? normalizeMobile(input.mobile) : null;

  if (!firstName || !lastName) {
    return { ok: false, error: "Enter your first and last name." };
  }
  if (!emailNormalized || !emailNormalized.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (mobileNormalized && mobileNormalized.length !== 10) {
    return { ok: false, error: "Enter a valid 10-digit mobile number." };
  }
  const policyError = validatePasswordPolicy(input.password);
  if (policyError) return { ok: false, error: policyError };
  if (!input.acceptTerms || !input.acceptPrivacy) {
    return { ok: false, error: "You must accept the Terms and Privacy Policy." };
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { emailNormalized },
        ...(mobileNormalized ? [{ mobileNormalized }] : []),
      ],
      deletedAt: null,
    },
  });
  if (existing) {
    return { ok: false, error: "Unable to create account with those details." };
  }

  const customerRole = await prisma.role.findUnique({
    where: { code: "CUSTOMER" },
  });
  if (!customerRole) {
    return { ok: false, error: "Registration is temporarily unavailable." };
  }

  const passwordHash = await hashPassword(input.password);
  const now = new Date();
  const code = `AG-C-${Date.now().toString(36).toUpperCase()}`;

  try {
    const user = await prisma.user.create({
      data: {
        publicCustomerCode: code,
        firstName,
        lastName,
        email: input.email.trim(),
        emailNormalized,
        mobile: input.mobile?.trim() || null,
        mobileNormalized,
        passwordHash,
        status: "PENDING_VERIFICATION",
        termsAcceptedAt: now,
        privacyAcceptedAt: now,
        userRoles: { create: { roleId: customerRole.id } },
      },
    });
    return { ok: true, userId: user.id };
  } catch {
    return { ok: false, error: "Unable to create account with those details." };
  }
}

export { loadUserAuthBundle, extractRolesAndPermissions };
