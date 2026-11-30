import { PrismaClient, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

/** Map product names/slugs to recipient taxonomy. */
const RECIPIENT_RULES: Array<{
  recipientSlug: string;
  nameIncludes?: string[];
  slugIncludes?: string[];
}> = [
  {
    recipientSlug: "for-her",
    nameIncludes: [
      "Birthday Photo Frame",
      "Anniversary Photo Frame",
      "Customized Magic Photo Mug",
      "Gift Hamper",
      "Chit-Chat Book",
      "Nameplate",
      "LED Photo Frame",
      "Housewarming",
    ],
    slugIncludes: ["magic-cup", "gift-hamper", "chit-chat", "nameplate"],
  },
  {
    recipientSlug: "for-him",
    nameIncludes: [
      "Birthday Photo Frame",
      "Anniversary Photo Frame",
      "Customized Magic Photo Mug",
      "Gift Hamper",
      "LED Photo Frame",
      "Nameplate",
      "Wedding Photo Frame",
    ],
    slugIncludes: ["magic-cup", "gift-hamper", "led-photo-frame", "nameplate"],
  },
  {
    recipientSlug: "couples",
    nameIncludes: [
      "Anniversary Photo Frame",
      "Wedding Photo Frame",
      "Chit-Chat Book",
      "LED Photo Frame",
      "Gift Hamper",
      "Customized Magic Photo Mug",
    ],
    slugIncludes: [
      "anniversary-photo-frame",
      "wedding-photo-frame",
      "chit-chat",
      "led-photo-frame",
      "gift-hamper",
    ],
  },
  {
    recipientSlug: "parents",
    nameIncludes: [
      "Anniversary Photo Frame",
      "Festival Photo Frame",
      "Nameplate",
      "Housewarming",
      "Gift Hamper",
      "Customized Magic Photo Mug",
      "LED Photo Frame",
    ],
    slugIncludes: ["festival-photo-frame", "nameplate", "housewarming", "gift-hamper"],
  },
  {
    recipientSlug: "kids",
    nameIncludes: ["Baby Photo Frame", "Birthday Photo Frame"],
    slugIncludes: ["baby-photo-frame", "birthday-photo-frame"],
  },
  {
    recipientSlug: "friends",
    nameIncludes: [
      "Birthday Photo Frame",
      "Customized Magic Photo Mug",
      "Gift Hamper",
      "Chit-Chat Book",
      "LED Photo Frame",
    ],
    slugIncludes: ["birthday-photo-frame", "magic-cup", "gift-hamper", "chit-chat"],
  },
];

const IMAGE_PREFER: Record<string, string> = {
  "for-her": "Anniversary Photo Frame",
  "for-him": "LED Photo Frame",
  couples: "Wedding Photo Frame",
  parents: "Nameplate",
  kids: "Baby Photo Frame",
  friends: "Customized Magic Photo Mug",
};

function matchesRule(
  product: { name: string; slug: string },
  rule: (typeof RECIPIENT_RULES)[number],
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
  const recipients = await prisma.recipient.findMany({
    where: { status: "ACTIVE" },
  });
  const bySlug = Object.fromEntries(recipients.map((r) => [r.slug, r]));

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
    const targetIds = new Set<string>();
    for (const rule of RECIPIENT_RULES) {
      const recipient = bySlug[rule.recipientSlug];
      if (!recipient) continue;
      if (matchesRule(product, rule)) targetIds.add(recipient.id);
    }

    await prisma.productRecipient.deleteMany({ where: { productId: product.id } });
    if (targetIds.size) {
      await prisma.productRecipient.createMany({
        data: [...targetIds].map((recipientId) => ({
          productId: product.id,
          recipientId,
        })),
      });
      linked += 1;
    }
  }

  const imageUpdates = [];
  for (const recipient of recipients) {
    const preferredName = IMAGE_PREFER[recipient.slug];
    const sample =
      (preferredName
        ? await prisma.product.findFirst({
            where: {
              status: ProductStatus.ACTIVE,
              deletedAt: null,
              name: preferredName,
              recipients: { some: { recipientId: recipient.id } },
              media: {
                some: {
                  mediaType: "IMAGE",
                  NOT: [
                    { url: { contains: "/placeholders/" } },
                    { url: { endsWith: ".svg" } },
                  ],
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
          })
        : null) ??
      (await prisma.product.findFirst({
        where: {
          status: ProductStatus.ACTIVE,
          deletedAt: null,
          recipients: { some: { recipientId: recipient.id } },
          media: {
            some: {
              mediaType: "IMAGE",
              NOT: [
                { url: { contains: "/placeholders/" } },
                { url: { endsWith: ".svg" } },
              ],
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
      }));

    const imageUrl = sample?.media[0]?.url;
    if (imageUrl && isRealImageUrl(imageUrl)) {
      await prisma.recipient.update({
        where: { id: recipient.id },
        data: { imageUrl },
      });
      imageUpdates.push({ slug: recipient.slug, imageUrl });
    }
  }

  const summary = [];
  for (const recipient of recipients) {
    const count = await prisma.product.count({
      where: {
        status: ProductStatus.ACTIVE,
        deletedAt: null,
        recipients: { some: { recipientId: recipient.id } },
        media: {
          some: {
            mediaType: "IMAGE",
            NOT: [
              { url: { contains: "/placeholders/" } },
              { url: { endsWith: ".svg" } },
            ],
          },
        },
      },
    });
    summary.push({ slug: recipient.slug, productsWithImages: count });
  }

  console.log(
    JSON.stringify(
      { ok: true, linkedProducts: linked, imageUpdates, summary },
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
