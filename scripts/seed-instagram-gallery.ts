import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const CACHE_KEY = "instagram_feed_cache";
const USERNAME = "anokhagifts";
const PROFILE_URL = "https://www.instagram.com/anokhagifts/";

const PREFERRED_NAMES = [
  "Birthday Photo Frame",
  "Anniversary Photo Frame",
  "Wedding Photo Frame",
  "Baby Photo Frame",
  "Chit-Chat Book",
  "Customized Magic Photo Mug",
  "LED Photo Frame",
  "Gift Hamper",
  "Nameplate",
  "Festival Photo Frame",
];

async function main() {
  await prisma.siteSetting.upsert({
    where: { key: "social_instagram" },
    create: {
      key: "social_instagram",
      value: PROFILE_URL,
      valueType: "STRING",
      groupName: "social",
      isPublic: true,
      description: "Instagram profile URL",
    },
    update: {
      value: PROFILE_URL,
      isPublic: true,
      groupName: "social",
    },
  });

  const imageWhere = {
    mediaType: "IMAGE" as const,
    NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
  };

  const items: Array<{
    id: string;
    permalink: string;
    imageUrl: string;
    caption: string;
    mediaType: string;
  }> = [];

  for (const name of PREFERRED_NAMES) {
    if (items.length >= 6) break;
    const product = await prisma.product.findFirst({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        name,
        media: { some: imageWhere },
      },
      include: {
        media: {
          where: imageWhere,
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });
    const imageUrl = product?.media[0]?.url;
    if (!product || !imageUrl) continue;
    items.push({
      id: `catalogue-${product.id}`,
      permalink: PROFILE_URL,
      imageUrl,
      caption: product.name,
      mediaType: "IMAGE",
    });
  }

  if (items.length < 6) {
    const more = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        media: { some: imageWhere },
        id: { notIn: items.map((i) => i.id.replace("catalogue-", "")) },
      },
      include: {
        media: {
          where: imageWhere,
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 6 - items.length,
    });
    for (const product of more) {
      const imageUrl = product.media[0]?.url;
      if (!imageUrl) continue;
      items.push({
        id: `catalogue-${product.id}`,
        permalink: PROFILE_URL,
        imageUrl,
        caption: product.name,
        mediaType: "IMAGE",
      });
    }
  }

  const value = JSON.stringify({
    username: USERNAME,
    profileUrl: PROFILE_URL,
    updatedAt: new Date().toISOString(),
    items: items.slice(0, 6),
  });

  await prisma.siteSetting.upsert({
    where: { key: CACHE_KEY },
    create: {
      key: CACHE_KEY,
      value,
      valueType: "JSON",
      groupName: "social",
      isPublic: false,
      description: "Cached Instagram gallery posts for the homepage.",
    },
    update: {
      value,
      valueType: "JSON",
      groupName: "social",
      isPublic: false,
    },
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        count: items.length,
        profileUrl: PROFILE_URL,
        items: items.map((i) => ({ caption: i.caption, imageUrl: i.imageUrl })),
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
