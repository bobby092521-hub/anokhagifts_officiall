import { describe, expect, it } from "vitest";
import { hashPassword, validatePasswordPolicy, verifyPassword } from "@/lib/auth/password";
import { hashToken, generateRawToken } from "@/lib/auth/crypto-utils";
import { safeAdminNext, safeCustomerNext, safeInternalPath } from "@/lib/auth/redirect";
import { sessionHasPermission } from "@/lib/auth/rbac";
import { PERMISSIONS, type AuthSession } from "@/lib/auth/types";
import { checkRateLimit } from "@/lib/auth/rate-limit";

describe("password policy", () => {
  it("rejects short passwords", () => {
    expect(validatePasswordPolicy("short")).toBeTruthy();
  });

  it("allows long passwords without truncation", () => {
    const long = "a".repeat(100);
    expect(validatePasswordPolicy(long)).toBeNull();
  });

  it("hashes and verifies with bcrypt", async () => {
    const hash = await hashPassword("CorrectHorseBattery1");
    expect(hash).not.toContain("CorrectHorse");
    expect(await verifyPassword("CorrectHorseBattery1", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
});

describe("tokens", () => {
  it("hashes tokens (never stores raw)", () => {
    const raw = generateRawToken();
    const hashed = hashToken(raw);
    expect(hashed).not.toEqual(raw);
    expect(hashed).toHaveLength(64);
  });
});

describe("redirect safety", () => {
  it("blocks open redirects", () => {
    expect(safeInternalPath("https://evil.com", "/account")).toBe("/account");
    expect(safeInternalPath("//evil.com", "/account")).toBe("/account");
    expect(safeAdminNext("/shop")).toBe("/dashadmin");
    expect(safeAdminNext("/dashadmin/products")).toBe("/dashadmin/products");
    expect(safeCustomerNext("/account/profile")).toBe("/account/profile");
  });
});

describe("RBAC helper", () => {
  const base = (over: Partial<AuthSession>): AuthSession => ({
    userId: "u1",
    kind: "admin",
    roles: [],
    permissions: [],
    name: "T",
    sessionJti: "j",
    ...over,
  });

  const cataloguePerms = [
    "catalogue.write",
    "catalogue.product.update",
    "inventory.adjust",
  ];

  it("super admin bypasses", () => {
    expect(
      sessionHasPermission(
        base({ roles: ["SUPER_ADMIN"] }),
        PERMISSIONS.USER_ADMIN_MANAGE,
      ),
    ).toBe(true);
  });

  it("catalogue manager cannot manage admin users", () => {
    expect(
      sessionHasPermission(
        base({
          roles: ["CATALOGUE_MANAGER"],
          permissions: cataloguePerms,
        }),
        PERMISSIONS.USER_ADMIN_MANAGE,
      ),
    ).toBe(false);
  });

  it("legacy catalogue.write grants product update", () => {
    expect(
      sessionHasPermission(
        base({ permissions: ["catalogue.write"] }),
        PERMISSIONS.CATALOGUE_PRODUCT_UPDATE,
      ),
    ).toBe(true);
  });

  it("content manager cannot adjust inventory", () => {
    expect(
      sessionHasPermission(
        base({
          roles: ["CONTENT_MANAGER"],
          permissions: ["content.write", "content.page.manage"],
        }),
        PERMISSIONS.INVENTORY_ADJUST,
      ),
    ).toBe(false);
  });
});

describe("rate limit foundation", () => {
  it("blocks after limit", () => {
    const key = `test-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).ok).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).ok).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).ok).toBe(false);
  });
});
