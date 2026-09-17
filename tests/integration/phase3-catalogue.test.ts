import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertTestDatabaseUrl } from "@/lib/env/server";

const testUrl = assertTestDatabaseUrl(process.env.DATABASE_URL_TEST);
const prisma = new PrismaClient({ datasources: { db: { url: testUrl } } });

describe("phase 3 catalogue query rules (test db)", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("excludes unpublished products from public-style filters", async () => {
    const suffix = Date.now();
    const draft = await prisma.product.create({
      data: {
        publicCode: `DR-${suffix}`,
        slug: `draft-${suffix}`,
        name: "Draft",
        status: "DRAFT",
        basePrice: "100.00",
      },
    });
    const active = await prisma.product.create({
      data: {
        publicCode: `AC-${suffix}`,
        slug: `active-${suffix}`,
        name: "Active",
        status: "ACTIVE",
        publishedAt: new Date(),
        basePrice: "100.00",
      },
    });
    const published = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        publishedAt: { not: null, lte: new Date() },
        slug: { in: [draft.slug, active.slug] },
      },
    });
    expect(published.map((p) => p.slug)).toEqual([active.slug]);
    await prisma.product.deleteMany({
      where: { id: { in: [draft.id, active.id] } },
    });
  });

  it("looks up category by slug", async () => {
    const suffix = Date.now();
    const category = await prisma.category.create({
      data: {
        name: "Test Cat",
        slug: `cat-${suffix}`,
        status: "ACTIVE",
      },
    });
    const found = await prisma.category.findFirst({
      where: { slug: category.slug, status: "ACTIVE", deletedAt: null },
    });
    expect(found?.id).toBe(category.id);
    await prisma.category.delete({ where: { id: category.id } });
  });

  it("looks up published page by slug", async () => {
    const suffix = Date.now();
    const page = await prisma.page.create({
      data: {
        title: "About",
        slug: `about-${suffix}`,
        content: "Hello",
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
    const found = await prisma.page.findFirst({
      where: {
        slug: page.slug,
        status: "PUBLISHED",
        publishedAt: { not: null, lte: new Date() },
      },
    });
    expect(found?.title).toBe("About");
    await prisma.page.delete({ where: { id: page.id } });
  });
});

describe("phase 3 seed sanity on development database", () => {
  it("has expected development catalogue counts", async () => {
    const url = process.env.DATABASE_URL;
    if (!url) return;
    const dev = new PrismaClient({ datasources: { db: { url } } });
    const products = await dev.product.count({
      where: { slug: { startsWith: "dev-" }, status: "ACTIVE" },
    });
    const pages = await dev.page.count({ where: { status: "PUBLISHED" } });
    const blogs = await dev.blogPost.count({ where: { status: "PUBLISHED" } });
    expect(products).toBeGreaterThanOrEqual(12);
    expect(pages).toBeGreaterThanOrEqual(7);
    expect(blogs).toBeGreaterThanOrEqual(3);
    await dev.$disconnect();
  });
});
