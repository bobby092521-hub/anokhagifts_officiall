import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE, STAFF_ROLE_CODES } from "@/lib/auth/types";

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

async function readKind(request: NextRequest): Promise<{
  kind: "admin" | "customer" | null;
  roles: string[];
}> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const key = getSecret();
  if (!token || !key) return { kind: null, roles: [] };
  try {
    const { payload } = await jwtVerify(token, key);
    const kind =
      payload.kind === "admin" || payload.kind === "customer"
        ? payload.kind
        : null;
    const roles = Array.isArray(payload.roles)
      ? payload.roles.filter((r): r is string => typeof r === "string")
      : [];
    return { kind, roles };
  } catch {
    return { kind: null, roles: [] };
  }
}

function isStaff(roles: string[]) {
  return roles.some((code) =>
    (STAFF_ROLE_CODES as readonly string[]).includes(code),
  );
}

const PUBLIC_AUTH_PATHS = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/account/login",
]);

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { kind, roles } = await readKind(request);

  const isDashadminLogin = pathname === "/dashadmin/login";
  const isDashadmin =
    pathname === "/dashadmin" || pathname.startsWith("/dashadmin/");
  const isCustomerLogin =
    pathname === "/account/login" || pathname === "/login";
  const isPublicAuth = PUBLIC_AUTH_PATHS.has(pathname);
  const isCustomerProtected =
    (((pathname === "/account" || pathname.startsWith("/account/")) &&
      !isPublicAuth) ||
      pathname === "/track-order" ||
      pathname.startsWith("/track-order/"));

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-ag-pathname", pathname);

  if (isDashadmin && !isDashadminLogin) {
    if (kind !== "admin" || !isStaff(roles)) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashadmin/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
  }

  if (isDashadminLogin && kind === "admin" && isStaff(roles)) {
    return NextResponse.redirect(new URL("/dashadmin", request.url));
  }

  if (isCustomerProtected) {
    if (kind !== "customer") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
  }

  if (isCustomerLogin && kind === "customer") {
    return NextResponse.redirect(new URL("/account", request.url));
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/dashadmin",
    "/dashadmin/:path*",
    "/account",
    "/account/:path*",
    "/track-order",
    "/track-order/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
  ],
};
