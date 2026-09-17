import { describe, expect, it } from "vitest";
import { discountPercent, toMoney } from "@/features/catalogue/mappers";
import {
  parsePage,
  parseSort,
  buildPaginationMeta,
  PRODUCT_SORT_OPTIONS,
} from "@/lib/pagination";

describe("catalogue mappers", () => {
  it("maps decimal money for display", () => {
    const money = toMoney("799.00");
    expect(money.amount).toBe("799.00");
    expect(money.formatted).toContain("799");
  });

  it("calculates discount only when compare-at is higher", () => {
    expect(discountPercent("799", "1199")).toBe(33);
    expect(discountPercent("799", "700")).toBeNull();
    expect(discountPercent("799", null)).toBeNull();
  });
});

describe("pagination and sort allowlist", () => {
  it("falls back invalid page numbers", () => {
    expect(parsePage("0")).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("3")).toBe(3);
  });

  it("only allows known sort values", () => {
    expect(parseSort("price-asc")).toBe("price-asc");
    expect(parseSort("drop-table")).toBe("featured");
    expect(PRODUCT_SORT_OPTIONS.map((o) => o.value)).toContain("newest");
  });

  it("builds pagination meta safely", () => {
    const meta = buildPaginationMeta(25, 2, 12);
    expect(meta.totalPages).toBe(3);
    expect(meta.hasPrev).toBe(true);
    expect(meta.hasNext).toBe(true);
  });
});
