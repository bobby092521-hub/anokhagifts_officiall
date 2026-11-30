import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const prefer: Record<string, string> = {
  birthday: "Birthday Photo Frame",
  anniversary: "Anniversary Photo Frame",
  wedding: "Wedding Photo Frame",
  baby: "Baby Photo Frame",
  housewarming: "Housewarming Photo Frame",
  festivals: "Festival Photo Frame",
  couples: "Chit-Chat Book",
};

async function main() {
  for (const [slug, name] of Object.entries(prefer)) {
    const sample = await prisma.product.findFirst({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        name,
        occasions: { some: { occasion: { slug } } },
        media: {
          some: {
            mediaType: "IMAGE",
            NOT: [{ url: { contains: "/placeholders/" } }],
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
    if (!imageUrl) {
      console.log(`skip ${slug}`);
      continue;
    }

    await prisma.occasion.update({
      where: { slug },
      data: { imageUrl },
    });
    console.log(`${slug} -> ${imageUrl}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
