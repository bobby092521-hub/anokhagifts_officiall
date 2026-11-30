import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "1499.00";
const COMPARE_AT = "1999.00";

const SHORT =
  "Illuminate your favourite memories with a personalised LED Photo Frame — glowing light, custom photos and a standout gift.";

const DESCRIPTION = `
<p>Light up special moments with a customised LED Photo Frame from Anokha Gifts.</p>
<ul>
  <li>Soft LED glow that highlights your photos beautifully</li>
  <li>Personalise with your favourite couple, family or celebration photos</li>
  <li>Ideal for desks, bedside tables and wall display</li>
  <li>Perfect gift for birthdays, anniversaries and loved ones</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your photos to complete the LED frame.</p>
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
];

async function main() {
  const mediaDir = path.join(process.cwd(), "public", "products", "led");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No LED frame images found in ${mediaDir}`);
  }

  const primaryImage = `/products/led/${files[0]}`;

  const category = await prisma.category.upsert({
    where: { slug: "led-frames" },
    update: {
      name: "LED Photo Frames",
      seoTitle: "LED Photo Frames | Anokha Gifts",
      description:
        "Illuminated LED photo frames that highlight your favourite memories with a soft glowing light.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "led-frames",
      name: "LED Photo Frames",
      seoTitle: "LED Photo Frames | Anokha Gifts",
      description:
        "Illuminated LED photo frames that highlight your favourite memories with a soft glowing light.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 2,
    },
  });

  let anniversary = await prisma.occasion.findUnique({
    where: { slug: "anniversary" },
  });
  if (!anniversary) {
    anniversary = await prisma.occasion.create({
      data: {
        slug: "anniversary",
        name: "Anniversary",
        description: "Anniversary gift ideas.",
        status: ProductStatus.ACTIVE,
        sortOrder: 2,
      },
    });
  }

  const birthday = await prisma.occasion.findUnique({
    where: { slug: "birthday" },
  });

  const bestSellers = await prisma.collection.findUnique({
    where: { slug: "best-sellers" },
  });
  const newArrivals = await prisma.collection.findUnique({
    where: { slug: "new-arrivals" },
  });

  const old = await prisma.product.findUnique({
    where: { slug: "led-photo-frame" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `personalized-led-photo-frame-${word}`;
    const sku = `AG-LED-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-LED-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/led/${file}`;
    const isFeatured = index < 4;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "LED Photo Frame",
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
        seoTitle: "LED Photo Frame | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "LED Photo Frame",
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
        seoTitle: "LED Photo Frame | Anokha Gifts",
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
        altText: "LED Photo Frame",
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
          occasionId: anniversary.id,
        },
      },
      update: {},
      create: { productId: product.id, occasionId: anniversary.id },
    });

    if (birthday) {
      await prisma.productOccasion.upsert({
        where: {
          productId_occasionId: {
            productId: product.id,
            occasionId: birthday.id,
          },
        },
        update: {},
        create: { productId: product.id, occasionId: birthday.id },
      });
    }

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

    if (newArrivals) {
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: product.id,
            collectionId: newArrivals.id,
          },
        },
        update: {},
        create: { productId: product.id, collectionId: newArrivals.id },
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
        category: "/category/led-frames",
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
