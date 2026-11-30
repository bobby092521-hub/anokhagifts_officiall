import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "399.00";
const COMPARE_AT = "899.00";

const SHORT =
  "Welcome a new home with a personalized Housewarming Photo Frame — elegant designs for family photos, blessings and home memories.";

const DESCRIPTION = `
<p>Make a new house feel like home with a customised Housewarming Photo Frame from Anokha Gifts.</p>
<ul>
  <li>Personalise with family photos, home portraits and blessing designs</li>
  <li>Elegant frames for living rooms, entryways and pooja spaces</li>
  <li>Thoughtful gift for housewarmings and new beginnings</li>
  <li>Beautiful keepsake for homeowners and loved ones</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your photos or design preference to complete the frame.</p>
`.trim();

const NUMBER_WORDS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

async function main() {
  const mediaDir = path.join(process.cwd(), "public", "products", "housewarming");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp|avif)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No housewarming images found in ${mediaDir}`);
  }

  const category = await prisma.category.upsert({
    where: { slug: "personalized-photo-frames" },
    update: {
      name: "Customized Photo Frames",
      seoTitle: "Customized Photo Frames | Anokha Gifts",
      description:
        "Shop personalized and customized photo frames for birthdays, weddings, housewarmings, anniversaries and every special moment.",
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "personalized-photo-frames",
      name: "Customized Photo Frames",
      seoTitle: "Customized Photo Frames | Anokha Gifts",
      description:
        "Shop personalized and customized photo frames for birthdays, weddings, housewarmings, anniversaries and every special moment.",
      status: ProductStatus.ACTIVE,
      sortOrder: 1,
    },
  });

  let occasion = await prisma.occasion.findUnique({
    where: { slug: "housewarming" },
  });
  if (!occasion) {
    occasion = await prisma.occasion.create({
      data: {
        slug: "housewarming",
        name: "Housewarming",
        description: "Gifts for new homes and housewarming celebrations.",
        status: ProductStatus.ACTIVE,
        sortOrder: 10,
      },
    });
  }

  const bestSellers = await prisma.collection.findUnique({
    where: { slug: "best-sellers" },
  });

  const old = await prisma.product.findUnique({
    where: { slug: "housewarming-photo-frame" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `customized-housewarming-photo-frame-${word}`;
    const sku = `AG-HOME-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-HOME-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/housewarming/${file}`;
    const isFeatured = index < 6;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Housewarming Photo Frame",
        shortDescription: SHORT,
        description: DESCRIPTION,
        productType: ProductType.PERSONALIZED,
        status: ProductStatus.ACTIVE,
        basePrice: PRICE,
        compareAtPrice: COMPARE_AT,
        taxPercentage: "0.00",
        isPersonalizable: true,
        isMadeToOrder: true,
        isFeatured,
        seoTitle: "Housewarming Photo Frame | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Housewarming Photo Frame",
        shortDescription: SHORT,
        description: DESCRIPTION,
        productType: ProductType.PERSONALIZED,
        status: ProductStatus.ACTIVE,
        basePrice: PRICE,
        compareAtPrice: COMPARE_AT,
        taxPercentage: "0.00",
        isPersonalizable: true,
        isMadeToOrder: true,
        isFeatured,
        seoTitle: "Housewarming Photo Frame | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
      },
    });

    const variant = await prisma.productVariant.upsert({
      where: { sku },
      update: {
        productId: product.id,
        name: "Default",
        price: PRICE,
        compareAtPrice: COMPARE_AT,
        inventoryQuantity: 100,
        inventoryPolicy: "CONTINUE",
        isActive: true,
      },
      create: {
        productId: product.id,
        sku,
        name: "Default",
        price: PRICE,
        compareAtPrice: COMPARE_AT,
        inventoryQuantity: 100,
        inventoryPolicy: "CONTINUE",
        isActive: true,
      },
    });

    await prisma.productMedia.deleteMany({ where: { productId: product.id } });
    await prisma.productMedia.create({
      data: {
        productId: product.id,
        variantId: variant.id,
        url: imageUrl,
        altText: "Housewarming Photo Frame",
        sortOrder: 0,
        isPrimary: true,
      },
    });

    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: product.id,
          categoryId: category.id,
        },
      },
      update: {},
      create: { productId: product.id, categoryId: category.id },
    });

    await prisma.productOccasion.upsert({
      where: {
        productId_occasionId: {
          productId: product.id,
          occasionId: occasion.id,
        },
      },
      update: {},
      create: { productId: product.id, occasionId: occasion.id },
    });

    if (bestSellers && isFeatured) {
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: product.id,
            collectionId: bestSellers.id,
          },
        },
        update: {},
        create: { productId: product.id, collectionId: bestSellers.id },
      });
    }

    created.push({ slug, url: `/products/${slug}` });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        count: created.length,
        price: PRICE,
        category: "/category/personalized-photo-frames",
        occasion: "/occasions#housewarming",
        sample: created.slice(0, 3),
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
