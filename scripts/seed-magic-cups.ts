import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProductStatus, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const PRICE = "449.00";
const COMPARE_AT = "799.00";
const PRODUCT_NAME = "Customized Magic Photo Mug";

const SHORT =
  "A personalised Customized Magic Photo Mug that reveals your photo or message with hot water — a fun surprise gift for loved ones.";

const DESCRIPTION = `
<p>Surprise someone special with a Customized Magic Photo Mug from Anokha Gifts.</p>
<ul>
  <li>Colour-changing magic mug — design appears with hot drinks</li>
  <li>Personalise with your favourite photos, names or messages</li>
  <li>Great for birthdays, anniversaries, couples and friends</li>
  <li>A memorable everyday keepsake gift</li>
</ul>
<p>Add to cart, then order on WhatsApp and share your photos or text to complete the mug.</p>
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
  const mediaDir = path.join(process.cwd(), "public", "products", "magic-cup");
  const files = fs
    .readdirSync(mediaDir)
    .filter((name) => /\.(jpe?g|png|webp|avif)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No magic cup images found in ${mediaDir}`);
  }

  const primaryImage = `/products/magic-cup/${files[0]}`;

  const parentCategory = await prisma.category.upsert({
    where: { slug: "mugs" },
    update: {
      name: "Mugs",
      seoTitle: "Mugs | Anokha Gifts",
      description:
        "Shop personalised mugs and Customized Magic Photo Mugs for every celebration.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
      parentId: null,
    },
    create: {
      slug: "mugs",
      name: "Mugs",
      seoTitle: "Mugs | Anokha Gifts",
      description:
        "Shop personalised mugs and Customized Magic Photo Mugs for every celebration.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      sortOrder: 3,
    },
  });

  const subCategory = await prisma.category.upsert({
    where: { slug: "customized-magic-photo-mug" },
    update: {
      name: PRODUCT_NAME,
      seoTitle: `${PRODUCT_NAME} | Anokha Gifts`,
      description:
        "Heat-sensitive Customized Magic Photo Mugs that reveal your photos and messages with hot water.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      deletedAt: null,
      parentId: parentCategory.id,
      sortOrder: 1,
    },
    create: {
      slug: "customized-magic-photo-mug",
      name: PRODUCT_NAME,
      seoTitle: `${PRODUCT_NAME} | Anokha Gifts`,
      description:
        "Heat-sensitive Customized Magic Photo Mugs that reveal your photos and messages with hot water.",
      imageUrl: primaryImage,
      status: ProductStatus.ACTIVE,
      parentId: parentCategory.id,
      sortOrder: 1,
    },
  });

  let birthday = await prisma.occasion.findUnique({
    where: { slug: "birthday" },
  });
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
    where: { slug: "magic-cup" },
    select: { id: true },
  });
  if (old) {
    await prisma.product.delete({ where: { id: old.id } });
  }

  const created: Array<{ slug: string; url: string }> = [];

  for (const [index, file] of files.entries()) {
    const word = NUMBER_WORDS[index] ?? `design-${index + 1}`;
    const slug = `personalized-magic-cup-${word}`;
    const sku = `AG-CUP-${String(index + 1).padStart(3, "0")}`;
    const publicCode = `AG-CUP-${String(index + 1).padStart(3, "0")}`;
    const imageUrl = `/products/magic-cup/${file}`;
    const isFeatured = index < 6;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        publicCode,
        name: PRODUCT_NAME,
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
        seoTitle: `${PRODUCT_NAME} | Anokha Gifts`,
        seoDescription: SHORT,
        publishedAt: new Date(),
        deletedAt: null,
      },
      create: {
        publicCode,
        slug,
        name: PRODUCT_NAME,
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
        seoTitle: `${PRODUCT_NAME} | Anokha Gifts`,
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
        altText: PRODUCT_NAME,
        sortOrder: 0,
        isPrimary: true,
      },
    });

    // Parent category
    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: product.id,
          categoryId: parentCategory.id,
        },
      },
      update: {},
      create: { productId: product.id, categoryId: parentCategory.id },
    });

    // Subcategory
    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: product.id,
          categoryId: subCategory.id,
        },
      },
      update: {},
      create: { productId: product.id, categoryId: subCategory.id },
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
        name: PRODUCT_NAME,
        category: "/category/mugs",
        subcategory: "/category/customized-magic-photo-mug",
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
