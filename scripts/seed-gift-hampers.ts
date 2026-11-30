import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "999.00";
const COMPARE_AT = "1499.00";

const SHORT =
  "Curated gift hampers with chocolates, teddy, flowers and thoughtful extras — perfect for birthdays, anniversaries and celebrations.";

const DESCRIPTION = `
<p>Surprise someone special with a curated Gift Hamper from Anokha Gifts.</p>
<ul>
  <li>Assorted chocolates, teddy and festive treats</li>
  <li>Flower and keepsake arrangements for birthdays and anniversaries</li>
  <li>Personalised options with photo frames, mugs and custom messages</li>
  <li>Beautifully packed and ready to gift</li>
</ul>
<p>Add to cart, then order on WhatsApp — share any personalisation details (photos, names or message) to complete your hamper.</p>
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
  const mediaDir = path.join(process.cwd(), "public", "products", "hampers");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No hamper images found in ${mediaDir}`);
  }

  const primaryImage = `/products/hampers/${files[0]}`;

  const category = await prisma.category.upsert({
    where: { slug: "gift-hampers" },
    update: {
      name: "Gift Hampers",
      seoTitle: "Gift Hampers | Anokha Gifts",
      description:
        "Curated gift hampers with chocolates, flowers, teddy and personalised extras for every celebration.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
    },
    create: {
      slug: "gift-hampers",
      name: "Gift Hampers",
      seoTitle: "Gift Hampers | Anokha Gifts",
      description:
        "Curated gift hampers with chocolates, flowers, teddy and personalised extras for every celebration.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 6,
    },
  });

  let birthday = await prisma.occasion.findUnique({ where: { slug: "birthday" } });
  if (!birthday) {
    birthday = await prisma.occasion.create({
      data: {
        slug: "birthday",
        name: "Birthday",
        description: "Birthday gift ideas.",
        status: ProductStatus.ACTIVE,
        sortOrder: 1,
      },
    });
  }

  const anniversary = await prisma.occasion.findUnique({
    where: { slug: "anniversary" },
  });

  const bestSellers = await prisma.collection.findUnique({
    where: { slug: "best-sellers" },
  });
  const under999 = await prisma.collection.findUnique({
    where: { slug: "gifts-under-999" },
  });

  const old = await prisma.product.findUnique({
    where: { slug: "gift-hamper" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `curated-gift-hamper-${word}`;
    const sku = `AG-HAMP-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-HAMP-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/hampers/${file}`;
    const isFeatured = index < 4;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: "Gift Hamper",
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
        seoTitle: "Gift Hamper | Anokha Gifts",
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: "Gift Hamper",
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
        seoTitle: "Gift Hamper | Anokha Gifts",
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
        inventoryQuantity: 50,
        inventoryPolicy: "CONTINUE",
        isActive: true,
      },
      create: {
        productId: product.id,
        sku,
        name: "Default",
        price: PRICE,
        compareAtPrice: COMPARE_AT,
        inventoryQuantity: 50,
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
        altText: "Gift Hamper",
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
          occasionId: birthday.id,
        },
      },
      update: {},
      create: { productId: product.id, occasionId: birthday.id },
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
        category: "/category/gift-hampers",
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
