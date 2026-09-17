import { describe, expect, it } from "vitest";
import { renderNotificationTemplate } from "@/lib/notifications/template-render";

describe("Phase 7 notification template escape", () => {
  it("substitutes variables", () => {
    const out = renderNotificationTemplate("Hello {{orderNumber}}", {
      orderNumber: "AG-1001",
    });
    expect(out).toBe("Hello AG-1001");
  });

  it("escapes HTML in substituted values", () => {
    const out = renderNotificationTemplate("Note: {{msg}}", {
      msg: '<script>alert("x")</script>',
    });
    expect(out).not.toContain("<script>");
    expect(out).toContain("&lt;script&gt;");
  });

  it("leaves unknown placeholders empty", () => {
    expect(renderNotificationTemplate("{{missing}}", {})).toBe("");
  });
});
