import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const occasions = await prisma.occasion.findMany({
    select: { slug: true, name: true, imageUrl: true, status: true },
    orderBy: { sortOrder: "asc" },
  });

  const counts = [];
  for (const o of occasions) {
    const products = await prisma.product.count({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        occasions: { some: { occasion: { slug: o.slug } } },
      },
    });
    const withImage = await prisma.product.count({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        occasions: { some: { occasion: { slug: o.slug } } },
        media: { some: { mediaType: "IMAGE" } },
      },
    });
    const sample = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        occasions: { some: { occasion: { slug: o.slug } } },
      },
      select: { name: true, slug: true },
      take: 3,
    });
    counts.push({
      slug: o.slug,
      name: o.name,
      imageUrl: o.imageUrl,
      products,
      withImage,
      sample,
    });
  }

  const byName = await prisma.product.groupBy({
    by: ["name"],
    where: { status: "ACTIVE", deletedAt: null },
    _count: true,
  });

  console.log(JSON.stringify({ counts, byName }, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
