import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "399.00";
const COMPARE_AT = "899.00";

const SHORT =
  "Turn your favourite WhatsApp chats into a spiral-bound Chit-Chat Book. A heartfelt personalized gift for couples, friends and loved ones.";

const DESCRIPTION = `
<p>Preserve your special conversations with a customised Chit-Chat Book from Anokha Gifts.</p>
<ul>
  <li>Printed pages that look like real WhatsApp chat screens</li>
  <li>Personalise with your own chat screenshots, names and photos</li>
  <li>Spiral-bound keepsake for couples, friends and family</li>
  <li>Perfect gift for anniversaries, birthdays and love milestones</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your chat screenshots to complete the book.</p>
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
  const mediaDir = path.join(process.cwd(), "public", "products", "chit-chat");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No chit-chat images found in ${mediaDir}`);
  }

  const primaryImage = `/products/chit-chat/${files[0]}`;

  const category = await prisma.category.upsert({
    where: { slug: "chit-chat-book" },
    update: {
      name: "Chit-Chat Book",
      seoTitle: "Chit-Chat Book | Anokha Gifts",
      description:
        "Personalized WhatsApp-style chit-chat books made from your favourite conversations and memories.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "chit-chat-book",
      name: "Chit-Chat Book",
      seoTitle: "Chit-Chat Book | Anokha Gifts",
      description:
        "Personalized WhatsApp-style chit-chat books made from your favourite conversations and memories.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 7,
    },
  });

  let couples = await prisma.occasion.findUnique({
    where: { slug: "couples" },
  });
  if (!couples) {
    couples = await prisma.occasion.create({
      data: {
        slug: "couples",
        name: "Couples",
        description: "Gifts for couples and romantic occasions.",
        status: ProductStatus.ACTIVE,
        sortOrder: 20,
      },
    });
  }

  const anniversary = await prisma.occasion.findUnique({
    where: { slug: "anniversary" },
  });
  const bestSellers = await prisma.collection.findUnique({
    where: { slug: "best-sellers" },
  });

  const old = await prisma.product.findUnique({
    where: { slug: "chit-chat-book" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `personalized-chit-chat-book-${word}`;
    const sku = `AG-CHAT-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-CHAT-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/chit-chat/${file}`;
    const isFeatured = index < 4;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Chit-Chat Book",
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
        seoTitle: "Chit-Chat Book | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Chit-Chat Book",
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
        seoTitle: "Chit-Chat Book | Anokha Gifts",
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
        altText: "Chit-Chat Book",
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
          occasionId: couples.id,
        },
      },
      update: {},
      create: { productId: product.id, occasionId: couples.id },
    });

    if (anniversary) {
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

    created.push({ slug, url: `/products/${slug}` });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        count: created.length,
        price: PRICE,
        category: "/category/chit-chat-book",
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
