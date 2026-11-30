import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "399.00";
const COMPARE_AT = "899.00";

const SHORT =
  "Create a personalized baby photo frame with birth details and precious newborn memories. A special gift for new parents and little milestones.";

const DESCRIPTION = `
<p>Celebrate your little one with a customised Baby Photo Frame from Anokha Gifts.</p>
<ul>
  <li>Personalise with newborn and milestone baby photos</li>
  <li>Add baby name, birth date, time, weight and height</li>
  <li>Beautiful birth announcement and first-year collage designs</li>
  <li>Perfect gift for new parents, baby showers and nurseries</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your photos and birth details to complete the frame.</p>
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
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
  "twentyone",
  "twentytwo",
  "twentythree",
  "twentyfour",
  "twentyfive",
  "twentysix",
  "twentyseven",
  "twentyeight",
  "twentynine",
  "thirty",
  "thirtyone",
  "thirtytwo",
  "thirtythree",
  "thirtyfour",
  "thirtyfive",
  "thirtysix",
  "thirtyseven",
  "thirtyeight",
  "thirtynine",
  "fourty",
  "fourtyone",
  "fourtytwo",
  "fourtythree",
  "fourtyfour",
  "fourtyfive",
];

async function main() {
  const mediaDir = path.join(process.cwd(), "public", "products", "baby");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No baby images found in ${mediaDir}`);
  }

  await prisma.category.update({
    where: { slug: "personalized-photo-frames" },
    data: {
      name: "Customized Photo Frames",
      seoTitle: "Customized Photo Frames | Anokha Gifts",
      description:
        "Shop personalized and customized photo frames for birthdays, anniversaries, babies and every special moment.",
    },
  });

  const category = await prisma.category.findUniqueOrThrow({
    where: { slug: "personalized-photo-frames" },
  });
  const occasion = await prisma.occasion.findUniqueOrThrow({
    where: { slug: "baby" },
  });
  const bestSellers = await prisma.collection.findUnique({
    where: { slug: "best-sellers" },
  });

  const old = await prisma.product.findUnique({
    where: { slug: "baby-photo-frame" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `customized-baby-photo-frame-${word}`;
    const sku = `AG-BABY-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-BABY-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/baby/${file}`;
    const isFeatured = index < 8;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Baby Photo Frame",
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
        seoTitle: "Baby Photo Frame | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Baby Photo Frame",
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
        seoTitle: "Baby Photo Frame | Anokha Gifts",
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
        altText: "Baby Photo Frame",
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
        occasion: "/occasions#baby",
        photoFrames: "/photo-frames",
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
