/**
 * Dump published catalogue from local MySQL into data/catalogue.json
 * so Netlify (and other hosts without DB access) can serve products.
 *
 * Usage: npx tsx scripts/export-catalogue-json.ts
 */
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { mapProductCard, mapTaxonomyItem, toMoney, discountPercent } from "../src/features/catalogue/mappers";

const prisma = new PrismaClient();

const hasRealImage = {
  media: {
    some: {
      mediaType: "IMAGE" as const,
      NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
    },
  },
};

async function main() {
  const now = new Date();
  const publishedWhere = {
    status: "ACTIVE" as const,
    deletedAt: null,
    publishedAt: { not: null, lte: now },
    AND: [hasRealImage],
  };

  const productCardInclude = {
    media: {
      where: { mediaType: "IMAGE" as const },
      orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
      take: 2,
      select: { url: true, altText: true, isPrimary: true },
    },
    categories: {
      take: 1,
      include: { category: { select: { name: true } } },
    },
    collections: {
      include: { collection: { select: { slug: true } } },
    },
    variants: {
      where: { isActive: true },
      select: { id: true },
    },
  };

  const [
    products,
    categories,
    occasions,
    recipients,
    collections,
    banners,
    settings,
  ] = await Promise.all([
    prisma.product.findMany({
      where: publishedWhere,
      include: {
        media: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        },
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        categories: { include: { category: true } },
        occasions: { include: { occasion: { select: { slug: true } } } },
        recipients: { include: { recipient: { select: { slug: true } } } },
        collections: {
          include: { collection: { select: { slug: true, status: true, deletedAt: true } } },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { name: "asc" }],
    }),
    prisma.category.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: {
          where: { status: "ACTIVE", deletedAt: null },
          orderBy: { sortOrder: "asc" },
          select: { id: true, slug: true, name: true, sortOrder: true },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.occasion.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.recipient.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.collection.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.banner.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.siteSetting.findMany({
      where: { isPublic: true },
      select: { key: true, value: true },
    }),
  ]);

  const productDetails = products.map((product) => {
    const cardIncludeShape = {
      ...product,
      media: product.media
        .filter((m) => m.mediaType === "IMAGE")
        .slice(0, 2)
        .map((m) => ({
          url: m.url,
          altText: m.altText,
          isPrimary: m.isPrimary,
        })),
      categories: product.categories.slice(0, 1).map((c) => ({
        category: { name: c.category.name },
      })),
      collections: product.collections.map((c) => ({
        collection: { slug: c.collection.slug },
      })),
      variants: product.variants.map((v) => ({ id: v.id })),
    };

    return {
      card: mapProductCard(cardIncludeShape as never),
      detail: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        publicCode: product.publicCode,
        shortDescription: product.shortDescription,
        description: product.description,
        price: toMoney(product.basePrice),
        compareAtPrice: product.compareAtPrice
          ? toMoney(product.compareAtPrice)
          : null,
        discountPercent: discountPercent(product.basePrice, product.compareAtPrice),
        isPersonalizable: product.isPersonalizable,
        isMadeToOrder: product.isMadeToOrder,
        isFeatured: product.isFeatured,
        taxPercentage: toMoney(product.taxPercentage).amount,
        hsnCode: product.hsnCode,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
        media: product.media.map((m) => ({
          id: m.id,
          url: m.url,
          altText: m.altText,
          isPrimary: m.isPrimary,
        })),
        variants: product.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: v.name,
          size: v.size,
          colour: v.colour,
          material: v.material,
          orientation: v.orientation,
          finish: v.finish,
          price: toMoney(v.price),
          compareAtPrice: v.compareAtPrice ? toMoney(v.compareAtPrice) : null,
          isActive: v.isActive,
        })),
        categories: product.categories.map((c) =>
          mapTaxonomyItem(c.category, "/category", "/placeholders/category-frames.svg"),
        ),
      },
      categorySlugs: product.categories.map((c) => c.category.slug),
      categoryIds: product.categories.map((c) => c.categoryId),
      occasionSlugs: product.occasions.map((o) => o.occasion.slug),
      recipientSlugs: product.recipients.map((r) => r.recipient.slug),
      collectionSlugs: product.collections
        .filter((c) => c.collection.status === "ACTIVE" && !c.collection.deletedAt)
        .map((c) => c.collection.slug),
      publishedAt: product.publishedAt?.toISOString() ?? null,
      createdAt: product.createdAt.toISOString(),
      basePrice: Number(product.basePrice),
      name: product.name,
      isFeatured: product.isFeatured,
      isPersonalizable: product.isPersonalizable,
    };
  });

  const payload = {
    exportedAt: now.toISOString(),
    productCount: productDetails.length,
    products: productDetails,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.imageUrl,
      seoTitle: c.seoTitle,
      seoDescription: c.seoDescription,
      parentId: c.parentId,
      parent: c.parent,
      children: c.children,
      sortOrder: c.sortOrder,
      taxonomy: mapTaxonomyItem(c, "/category", "/placeholders/category-frames.svg"),
    })),
    occasions: occasions.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.slug,
      description: o.description,
      imageUrl: o.imageUrl,
      sortOrder: o.sortOrder,
      taxonomy: mapTaxonomyItem(o, "/occasions", "/placeholders/occasion-birthday.svg"),
    })),
    recipients: recipients.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      imageUrl: r.imageUrl,
      sortOrder: r.sortOrder,
      taxonomy: mapTaxonomyItem(r, "/recipients", "/placeholders/recipient-her.svg"),
    })),
    collections: collections.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.imageUrl,
      seoTitle: c.seoTitle,
      seoDescription: c.seoDescription,
      sortOrder: c.sortOrder,
    })),
    banners: banners.map((b) => ({
      id: b.id,
      title: b.title,
      subtitle: b.subtitle,
      desktopImageUrl: b.desktopImageUrl,
      mobileImageUrl: b.mobileImageUrl,
      ctaLabel: b.ctaLabel,
      ctaUrl: b.ctaUrl,
      sortOrder: b.sortOrder,
    })),
    settings: Object.fromEntries(settings.map((s) => [s.key, s.value])),
  };

  // Silence unused include helper type check in older TS
  void productCardInclude;

  const outDir = path.join(process.cwd(), "data");
  await mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, "catalogue.json");
  await writeFile(outFile, JSON.stringify(payload), "utf8");
  console.log(`Wrote ${payload.productCount} products → ${outFile}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
