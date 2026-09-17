"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  authenticateCustomer,
  registerCustomer,
} from "@/lib/auth/permissions";
import {
  clearSessionCookie,
  getSession,
  listActiveSessions,
  persistAndSetSession,
  revokeAllUserSessions,
  revokeSessionJti,
} from "@/lib/auth/session";
import { checkRateLimit, rateLimitKey } from "@/lib/auth/rate-limit";
import { safeAdminNext, safeCustomerNext } from "@/lib/auth/redirect";
import { issueAuthToken, consumeAuthToken, isProduction } from "@/lib/auth/tokens";
import { hashPassword, validatePasswordPolicy, verifyPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/db/prisma";
import { writeAuditLog } from "@/lib/auth/audit";
import { normalizeEmail } from "@/lib/auth/normalize";
import { mergeGuestCartIntoCustomer } from "@/lib/cart/merge";

export type AuthActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
  /** Development-only — never set in production */
  devLink?: string;
};

async function clientMeta() {
  const h = await headers();
  return {
    ipAddress: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

export async function adminLoginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = safeAdminNext(String(formData.get("next") ?? "/dashadmin"));
  const meta = await clientMeta();
  const rl = checkRateLimit(
    rateLimitKey("admin-login", meta.ipAddress ?? "unknown"),
    10,
    60_000,
  );
  if (!rl.ok) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  const result = await authenticateAdmin(email, password);
  if (!result.ok) return { error: result.error };

  await persistAndSetSession(result.session, meta);
  redirect(next);
}

export async function customerLoginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const identifier = String(
    formData.get("identifier") ?? formData.get("mobile") ?? formData.get("email") ?? "",
  );
  const password = String(formData.get("password") ?? "");
  const next = safeCustomerNext(String(formData.get("next") ?? "/account"));
  const meta = await clientMeta();
  const rl = checkRateLimit(
    rateLimitKey("customer-login", meta.ipAddress ?? "unknown"),
    15,
    60_000,
  );
  if (!rl.ok) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  const result = await authenticateCustomer(identifier, password);
  if (!result.ok) return { error: result.error };

  await persistAndSetSession(result.session, meta);
  await mergeGuestCartIntoCustomer(result.session.userId);
  redirect(next);
}

export async function registerAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const meta = await clientMeta();
  const rl = checkRateLimit(
    rateLimitKey("register", meta.ipAddress ?? "unknown"),
    8,
    60_000,
  );
  if (!rl.ok) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  // Ignore any client-supplied role fields
  const result = await registerCustomer({
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    mobile: String(formData.get("mobile") ?? "") || undefined,
    password: String(formData.get("password") ?? ""),
    acceptTerms: formData.get("acceptTerms") === "on" || formData.get("acceptTerms") === "true",
    acceptPrivacy:
      formData.get("acceptPrivacy") === "on" || formData.get("acceptPrivacy") === "true",
  });

  if (!result.ok) return { error: result.error };

  const { rawToken } = await issueAuthToken(result.userId, "EMAIL_VERIFICATION");
  const state: AuthActionState = {
    ok: true,
    message:
      "Account created. Please verify your email using the link sent to you (email delivery is not configured in development).",
  };
  if (!isProduction()) {
    state.devLink = `/verify-email?token=${encodeURIComponent(rawToken)}`;
  }
  return state;
}

export async function forgotPasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const meta = await clientMeta();
  const rl = checkRateLimit(
    rateLimitKey("forgot", meta.ipAddress ?? "unknown"),
    5,
    60_000,
  );
  if (!rl.ok) {
    return {
      ok: true,
      message: "If an account exists for that email, reset instructions will be available.",
    };
  }

  const emailNormalized = normalizeEmail(String(formData.get("email") ?? ""));
  const generic = {
    ok: true as const,
    message:
      "If an account exists for that email, reset instructions will be available.",
  };

  if (!emailNormalized) return generic;

  const user = await prisma.user.findFirst({
    where: { emailNormalized, deletedAt: null },
  });
  if (!user) return generic;

  const { rawToken } = await issueAuthToken(user.id, "PASSWORD_RESET");
  const state: AuthActionState = { ...generic };
  if (!isProduction()) {
    state.devLink = `/reset-password?token=${encodeURIComponent(rawToken)}`;
  }
  return state;
}

export async function resetPasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const meta = await clientMeta();
  const rl = checkRateLimit(
    rateLimitKey("reset", meta.ipAddress ?? "unknown"),
    8,
    60_000,
  );
  if (!rl.ok) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }
  const policyError = validatePasswordPolicy(password);
  if (policyError) return { error: policyError };

  const consumed = await consumeAuthToken(token, "PASSWORD_RESET");
  if (!consumed) {
    return { error: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.update({
    where: { id: consumed.userId },
    data: { passwordHash, status: "ACTIVE" },
  });
  await revokeAllUserSessions(consumed.userId);
  await writeAuditLog({
    actorId: consumed.userId,
    action: "UPDATE",
    entityType: "User",
    entityId: consumed.userId,
    metadata: { reason: "password_reset" },
    ...meta,
  });

  return { ok: true, message: "Password updated. You can sign in now." };
}

export async function verifyEmailAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const token = String(formData.get("token") ?? "");
  const consumed = await consumeAuthToken(token, "EMAIL_VERIFICATION");
  if (!consumed) {
    return { error: "This verification link is invalid or has expired." };
  }
  await prisma.user.update({
    where: { id: consumed.userId },
    data: { emailVerifiedAt: new Date(), status: "ACTIVE" },
  });
  return { ok: true, message: "Email verified. You can continue shopping." };
}

export async function changePasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const session = await getSession();
  if (!session) return { error: "Sign in required." };

  const current = String(formData.get("currentPassword") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  if (password !== confirm) return { error: "Passwords do not match." };
  const policyError = validatePasswordPolicy(password);
  if (policyError) return { error: policyError };

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    return { error: "Current password is incorrect." };
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });
  await revokeAllUserSessions(user.id, session.sessionJti);
  return { ok: true, message: "Password changed. Other sessions were signed out." };
}

export async function logoutAction(formData: FormData): Promise<void> {
  const next = String(formData.get("next") ?? "/");
  await clearSessionCookie();
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logoutOtherSessionsAction(): Promise<AuthActionState> {
  const session = await getSession();
  if (!session) return { error: "Sign in required." };
  await revokeAllUserSessions(session.userId, session.sessionJti);
  return { ok: true, message: "Other sessions signed out." };
}

export async function revokeSessionAction(formData: FormData): Promise<AuthActionState> {
  const session = await getSession();
  if (!session) return { error: "Sign in required." };
  const jti = String(formData.get("sessionJti") ?? "");
  if (!jti) return { error: "Missing session." };
  const rows = await listActiveSessions(session.userId);
  if (!rows.some((r) => r.sessionJti === jti)) {
    return { error: "Session not found." };
  }
  await revokeSessionJti(jti);
  if (jti === session.sessionJti) {
    await clearSessionCookie();
    redirect("/login");
  }
  return { ok: true, message: "Session revoked." };
}
