import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "649.00";
const COMPARE_AT = "999.00";

const SHORT =
  "Personalised nameplates for your home — door plates, home sweet home frames and elegant housewarming designs.";

const DESCRIPTION = `
<p>Welcome guests with a customised Nameplate from Anokha Gifts.</p>
<ul>
  <li>Personalise with family names, house number and address</li>
  <li>Door nameplates, home portrait frames and LED acrylic designs</li>
  <li>Available in Hindi and English lettering styles</li>
  <li>Perfect housewarming gift for new homes</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your names, house number and design preference to complete the nameplate.</p>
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
];

async function main() {
  const mediaDir = path.join(process.cwd(), "public", "products", "nameplates");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No nameplate images found in ${mediaDir}`);
  }

  const primaryImage = `/products/nameplates/${files[0]}`;

  const category = await prisma.category.upsert({
    where: { slug: "nameplates" },
    update: {
      name: "Nameplates",
      seoTitle: "Nameplates | Anokha Gifts",
      description:
        "Personalised door and home nameplates for housewarmings and everyday home decor.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "nameplates",
      name: "Nameplates",
      seoTitle: "Nameplates | Anokha Gifts",
      description:
        "Personalised door and home nameplates for housewarmings and everyday home decor.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 5,
    },
  });

  let housewarming = await prisma.occasion.findUnique({
    where: { slug: "housewarming" },
  });
  if (!housewarming) {
    housewarming = await prisma.occasion.create({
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

  const old = await prisma.product.findUnique({
    where: { slug: "nameplate" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `personalized-nameplate-${word}`;
    const sku = `AG-NAME-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-NAME-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/nameplates/${file}`;
    const isFeatured = index < 6;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Nameplate",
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
        seoTitle: "Nameplate | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Nameplate",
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
        seoTitle: "Nameplate | Anokha Gifts",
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
        altText: "Nameplate",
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
          occasionId: housewarming.id,
        },
      },
      update: {},
      create: { productId: product.id, occasionId: housewarming.id },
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
        category: "/category/nameplates",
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
