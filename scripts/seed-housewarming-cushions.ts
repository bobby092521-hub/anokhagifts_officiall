import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "899.00";
const COMPARE_AT = "1299.00";

const SHORT =
  "Personalised Housewarming cushions to welcome a new home — soft, custom photo and message designs for family and guests.";

const DESCRIPTION = `
<p>Celebrate a new beginning with a customised Housewarming cushion from Anokha Gifts.</p>
<ul>
  <li>Personalise with family photos, names or a welcome message</li>
  <li>Soft cushion keepsakes for living rooms and new homes</li>
  <li>Thoughtful housewarming gift for homeowners and loved ones</li>
  <li>Made to order with your chosen design</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your photos or text to complete the cushion.</p>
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

  const primaryImage = `/products/housewarming/${files[0]}`;

  const category = await prisma.category.upsert({
    where: { slug: "cushions" },
    update: {
      name: "Cushions",
      seoTitle: "Cushions | Anokha Gifts",
      description:
        "Personalised cushions for housewarmings, birthdays and every special moment at home.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "cushions",
      name: "Cushions",
      seoTitle: "Cushions | Anokha Gifts",
      description:
        "Personalised cushions for housewarmings, birthdays and every special moment at home.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 4,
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
  const under999 = await prisma.collection.findUnique({
    where: { slug: "gifts-under-999" },
  });

  // Archive placeholder DEV cushions so only real media shows in the category
  await prisma.product.updateMany({
    where: {
      slug: { in: ["dev-photo-cushion", "dev-quote-cushion"] },
      status: ProductStatus.ACTIVE,
    },
    data: {
      status: ProductStatus.ARCHIVED,
      deletedAt: new Date(),
    },
  });

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `housewarming-cushion-${word}`;
    const sku = `AG-CUSH-HW-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-CUSH-HW-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/housewarming/${file}`;
    const isFeatured = index < 6;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Housewarming",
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
        seoTitle: "Housewarming Cushion | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Housewarming",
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
        seoTitle: "Housewarming Cushion | Anokha Gifts",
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
        altText: "Housewarming cushion",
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

    if (under999) {
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: product.id,
            collectionId: under999.id,
          },
        },
        update: {},
        create: { productId: product.id, collectionId: under999.id },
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
        category: "/category/cushions",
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
