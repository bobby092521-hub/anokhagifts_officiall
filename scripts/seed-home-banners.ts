import { ContentStatus, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const BANNERS = [
  {
    title: "Anokha Gifts Hero Banner 1",
    subtitle: "Personalized gifts for every special moment",
    desktopImageUrl: "/banners/hero-1-desktop.png",
    mobileImageUrl: "/banners/hero-1-mobile.png",
    ctaLabel: "Shop now",
    ctaUrl: "/photo-frames",
    sortOrder: 1,
  },
  {
    title: "Anokha Gifts Hero Banner 2",
    subtitle: "Custom frames, mugs and thoughtful keepsakes",
    desktopImageUrl: "/banners/hero-2-desktop.png",
    mobileImageUrl: "/banners/hero-2-mobile.png",
    ctaLabel: "Explore gifts",
    ctaUrl: "/shop",
    sortOrder: 2,
  },
] as const;

async function upsertBanner(data: (typeof BANNERS)[number]) {
  const existing = await prisma.banner.findFirst({
    where: { title: data.title },
  });

  if (existing) {
    return prisma.banner.update({
      where: { id: existing.id },
      data: {
        subtitle: data.subtitle,
        desktopImageUrl: data.desktopImageUrl,
        mobileImageUrl: data.mobileImageUrl,
        ctaLabel: data.ctaLabel,
        ctaUrl: data.ctaUrl,
        status: ContentStatus.PUBLISHED,
        sortOrder: data.sortOrder,
        startsAt: null,
        endsAt: null,
      },
    });
  }

  return prisma.banner.create({
    data: {
      ...data,
      status: ContentStatus.PUBLISHED,
    },
  });
}

async function main() {
  const created = [];
  for (const banner of BANNERS) {
    created.push(await upsertBanner(banner));
  }

  // Keep only these two on the homepage slider
  await prisma.banner.updateMany({
    where: {
      title: { notIn: BANNERS.map((b) => b.title) },
      status: ContentStatus.PUBLISHED,
    },
    data: { status: ContentStatus.DRAFT },
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        count: created.length,
        banners: created.map((b) => ({
          title: b.title,
          desktop: b.desktopImageUrl,
          mobile: b.mobileImageUrl,
          sortOrder: b.sortOrder,
        })),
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
