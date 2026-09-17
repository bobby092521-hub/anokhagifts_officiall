import { describe, expect, it } from "vitest";
import {
  parseProductForm,
  parseInventoryAdjust,
} from "@/lib/validation/catalogue";
import { parseBannerForm, PUBLIC_SETTING_KEYS } from "@/lib/validation/content";
import { LocalDiskStorage } from "@/lib/media/storage";
import path from "node:path";
import os from "node:os";

function fd(entries: Record<string, string>): FormData {
  const form = new FormData();
  for (const [k, v] of Object.entries(entries)) form.set(k, v);
  return form;
}

describe("catalogue validation", () => {
  it("rejects negative prices via product form", () => {
    const result = parseProductForm(
      fd({
        name: "Frame",
        slug: "frame",
        status: "DRAFT",
        productType: "STANDARD",
        basePrice: "-1",
      }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects zero inventory adjustment", () => {
    const result = parseInventoryAdjust(
      fd({
        variantId: "v1",
        adjustmentQuantity: "0",
        reason: "noop",
      }),
    );
    expect(result.success).toBe(false);
  });
});

describe("content validation", () => {
  it("rejects javascript: CTA URLs", () => {
    const result = parseBannerForm(
      fd({
        title: "Sale",
        status: "DRAFT",
        sortOrder: "0",
        ctaUrl: "javascript:alert(1)",
      }),
    );
    expect(result.success).toBe(false);
  });

  it("exposes public settings allowlist", () => {
    expect(PUBLIC_SETTING_KEYS.includes("support_email")).toBe(true);
    expect((PUBLIC_SETTING_KEYS as readonly string[]).includes("DATABASE_URL")).toBe(
      false,
    );
  });
});

describe("media storage", () => {
  it("rejects path traversal keys", () => {
    const storage = new LocalDiskStorage(path.join(os.tmpdir(), "ag-media-test"));
    expect(() => storage.resolveAbsolutePath("../etc/passwd")).toThrow();
  });

  it("rejects disallowed mime types", async () => {
    const storage = new LocalDiskStorage(path.join(os.tmpdir(), "ag-media-test"));
    await expect(
      storage.save({
        buffer: Buffer.from("MZ"),
        mimeType: "application/x-msdownload",
      }),
    ).rejects.toThrow();
  });
});
