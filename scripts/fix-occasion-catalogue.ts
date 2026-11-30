import { PrismaClient, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

const OCCASION_RULES: Array<{
  occasionSlug: string;
  nameIncludes?: string[];
  slugIncludes?: string[];
}> = [
  {
    occasionSlug: "birthday",
    nameIncludes: ["Birthday Photo Frame", "Customized Magic Photo Mug", "Gift Hamper"],
    slugIncludes: ["birthday-photo-frame", "magic-cup", "gift-hamper"],
  },
  {
    occasionSlug: "anniversary",
    nameIncludes: ["Anniversary Photo Frame", "Chit-Chat Book", "LED Photo Frame", "Gift Hamper"],
    slugIncludes: ["anniversary-photo-frame", "chit-chat", "led-photo-frame", "gift-hamper"],
  },
  {
    occasionSlug: "wedding",
    nameIncludes: ["Wedding Photo Frame"],
    slugIncludes: ["wedding-photo-frame"],
  },
  {
    occasionSlug: "baby",
    nameIncludes: ["Baby Photo Frame"],
    slugIncludes: ["baby-photo-frame"],
  },
  {
    occasionSlug: "housewarming",
    nameIncludes: ["Housewarming", "Nameplate"],
    slugIncludes: ["housewarming", "nameplate"],
  },
  {
    occasionSlug: "festivals",
    nameIncludes: ["Festival Photo Frame"],
    slugIncludes: ["festival-photo-frame"],
  },
  {
    occasionSlug: "couples",
    nameIncludes: ["Chit-Chat Book", "LED Photo Frame"],
    slugIncludes: ["chit-chat", "led-photo-frame"],
  },
];

function matchesRule(
  product: { name: string; slug: string },
  rule: (typeof OCCASION_RULES)[number],
) {
  if (rule.nameIncludes?.some((part) => product.name.includes(part))) return true;
  if (rule.slugIncludes?.some((part) => product.slug.includes(part))) return true;
  return false;
}

function isRealImageUrl(url: string | undefined | null) {
  if (!url) return false;
  return !url.includes("/placeholders/") && !url.endsWith(".svg");
}

async function main() {
  const archivedDev = await prisma.product.updateMany({
    where: {
      OR: [{ name: { startsWith: "[DEV]" } }, { slug: { startsWith: "dev-" } }],
      deletedAt: null,
    },
    data: {
      status: ProductStatus.ARCHIVED,
      deletedAt: new Date(),
    },
  });

  const occasions = await prisma.occasion.findMany({
    where: { status: "ACTIVE" },
  });
  const bySlug = Object.fromEntries(occasions.map((o) => [o.slug, o]));

  const products = await prisma.product.findMany({
    where: {
      status: ProductStatus.ACTIVE,
      deletedAt: null,
      publishedAt: { not: null },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      media: {
        where: { mediaType: "IMAGE" },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 1,
        select: { url: true },
      },
    },
  });

  const realProducts = products.filter((p) => isRealImageUrl(p.media[0]?.url));

  let linked = 0;

  for (const product of realProducts) {
    const targetOccasionIds = new Set<string>();
    for (const rule of OCCASION_RULES) {
      const occasion = bySlug[rule.occasionSlug];
      if (!occasion) continue;
      if (matchesRule(product, rule)) {
        targetOccasionIds.add(occasion.id);
      }
    }

    await prisma.productOccasion.deleteMany({ where: { productId: product.id } });
    if (targetOccasionIds.size) {
      await prisma.productOccasion.createMany({
        data: [...targetOccasionIds].map((occasionId) => ({
          productId: product.id,
          occasionId,
        })),
      });
      linked += 1;
    }
  }

  const imageUpdates = [];
  for (const occasion of occasions) {
    const sample = await prisma.product.findFirst({
      where: {
        status: ProductStatus.ACTIVE,
        deletedAt: null,
        occasions: { some: { occasionId: occasion.id } },
        media: {
          some: {
            mediaType: "IMAGE",
            NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
          },
        },
      },
      include: {
        media: {
          where: { mediaType: "IMAGE" },
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });

    const imageUrl = sample?.media[0]?.url;
    if (imageUrl && isRealImageUrl(imageUrl)) {
      await prisma.occasion.update({
        where: { id: occasion.id },
        data: { imageUrl },
      });
      imageUpdates.push({ slug: occasion.slug, imageUrl });
    }
  }

  const summary = [];
  for (const occasion of occasions) {
    const count = await prisma.product.count({
      where: {
        status: ProductStatus.ACTIVE,
        deletedAt: null,
        occasions: { some: { occasionId: occasion.id } },
        media: {
          some: {
            mediaType: "IMAGE",
            NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
          },
        },
      },
    });
    summary.push({ slug: occasion.slug, productsWithImages: count });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        archivedDev: archivedDev.count,
        linkedProducts: linked,
        imageUpdates,
        summary,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
