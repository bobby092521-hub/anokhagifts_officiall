/**
 * Promote seeded [DEV] catalogue/content to live storefront branding.
 * Idempotent. Does not create fake orders/payments.
 *
 *   npx tsx prisma/promote-production-catalogue.ts
 */
import { PrismaClient, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

type PromoteProduct = {
  slug: string;
  publicCode: string;
  name: string;
  shortDescription: string;
  description: string;
  sku: string;
  isPersonalizable: boolean;
  productType: ProductType;
  weightGrams: number;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
};

const PRODUCTS: PromoteProduct[] = [
  {
    slug: "dev-classic-photo-frame",
    publicCode: "AG-FRAME-001",
    name: "Classic Personalized Photo Frame",
    shortDescription: "A timeless wooden photo frame personalized with your favourite memory.",
    description:
      "Crafted for everyday display, this classic photo frame can be personalized with your photo and optional message. Ideal for birthdays, anniversaries, and home décor.",
    sku: "DEV-FRAME-001-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 450,
    lengthCm: "25",
    widthCm: "20",
    heightCm: "3",
  },
  {
    slug: "dev-message-mug",
    publicCode: "AG-MUG-001",
    name: "Heartfelt Message Mug",
    shortDescription: "Premium ceramic mug with your personal message printed to last.",
    description:
      "Start every morning with a smile. This microwave-safe ceramic mug is personalized with your chosen message and makes a thoughtful everyday gift.",
    sku: "DEV-MUG-001-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 350,
    lengthCm: "12",
    widthCm: "9",
    heightCm: "10",
  },
  {
    slug: "dev-led-memory-frame",
    publicCode: "AG-LED-001",
    name: "LED Memory Photo Frame",
    shortDescription: "Illuminated memory frame that turns your photo into a night-time keepsake.",
    description:
      "A glowing LED frame for special memories. Upload your photo, add a short caption, and create a warm display piece for bedrooms and living rooms.",
    sku: "DEV-LED-001-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 800,
    lengthCm: "30",
    widthCm: "22",
    heightCm: "4",
  },
  {
    slug: "dev-photo-cushion",
    publicCode: "AG-CUSH-001",
    name: "Photo Print Cushion",
    shortDescription: "Soft cushion cover printed with your photo — perfect for sofas and gifting.",
    description:
      "A cozy personalized cushion with vivid photo print. Soft, gift-ready, and designed for birthdays, housewarmings, and family surprises.",
    sku: "DEV-CUSH-001-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 400,
    lengthCm: "40",
    widthCm: "40",
    heightCm: "8",
  },
  {
    slug: "dev-wooden-nameplate",
    publicCode: "AG-NAME-001",
    name: "Wooden Personalized Nameplate",
    shortDescription: "Elegant wooden nameplate customized with the name you choose.",
    description:
      "Handsome wooden nameplate for desks and doors. Enter the name text, approve the preview, and we craft it to order.",
    sku: "DEV-NAME-001-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 300,
    lengthCm: "25",
    widthCm: "10",
    heightCm: "2",
  },
  {
    slug: "dev-celebration-hamper",
    publicCode: "AG-HAMP-001",
    name: "Celebration Gift Hamper",
    shortDescription: "Ready-to-gift celebration hamper packed with festive treats.",
    description:
      "A curated celebration hamper for weddings, festivals, and congratulations. No personalization required — add to cart and checkout.",
    sku: "DEV-HAMP-001-STD",
    isPersonalizable: false,
    productType: ProductType.STANDARD,
    weightGrams: 1200,
    lengthCm: "35",
    widthCm: "25",
    heightCm: "20",
  },
  {
    slug: "dev-collage-photo-frame",
    publicCode: "AG-FRAME-002",
    name: "Collage Photo Frame",
    shortDescription: "Multi-photo collage frame for family and couple memories.",
    description:
      "Display several memories in one elegant collage frame. Personalize with your photos for a gift that feels truly one-of-a-kind.",
    sku: "DEV-FRAME-002-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 700,
    lengthCm: "40",
    widthCm: "30",
    heightCm: "3",
  },
  {
    slug: "dev-couple-mug-set",
    publicCode: "AG-MUG-002",
    name: "Couple Mug Set",
    shortDescription: "Matching mug pair for couples — personalize with names or a short note.",
    description:
      "A charming his-and-hers mug set. Personalize each mug and celebrate anniversaries or Valentine’s Day in style.",
    sku: "DEV-MUG-002-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 700,
    lengthCm: "20",
    widthCm: "15",
    heightCm: "12",
  },
  {
    slug: "dev-rgb-led-desk-frame",
    publicCode: "AG-LED-002",
    name: "RGB LED Desk Frame",
    shortDescription: "Colour-changing LED desk frame for modern spaces.",
    description:
      "A vibrant RGB LED desk frame that lights up your favourite photo. Great for kids’ rooms, desks, and festive décor.",
    sku: "DEV-LED-002-STD",
    isPersonalizable: true,
    productType: ProductType.PERSONALIZED,
    weightGrams: 650,
    lengthCm: "28",
    widthCm: "20",
    heightCm: "4",
  },
  {
    slug: "dev-quote-cushion",
    publicCode: "AG-CUSH-002",
    name: "Inspirational Quote Cushion",
    shortDescription: "Soft cushion with a ready inspirational quote design — ships fast.",
    description:
      "A stylish quote cushion ready to gift. No personalization needed — simply add to cart for birthdays, hostel rooms, and cozy corners.",
    sku: "DEV-CUSH-002-STD",
    isPersonalizable: false,
    productType: ProductType.STANDARD,
    weightGrams: 380,
    lengthCm: "40",
    widthCm: "40",
    heightCm: "8",
  },
  {
    slug: "dev-brass-nameplate",
    publicCode: "AG-NAME-002",
    name: "Brass Finish Nameplate",
    shortDescription: "Premium brass-look nameplate ready for office and home doors.",
    description:
      "A polished brass-finish nameplate presented gift-ready. Standard product — add to cart without personalization steps.",
    sku: "DEV-NAME-002-STD",
    isPersonalizable: false,
    productType: ProductType.STANDARD,
    weightGrams: 350,
    lengthCm: "28",
    widthCm: "10",
    heightCm: "2",
  },
  {
    slug: "dev-festive-snack-hamper",
    publicCode: "AG-HAMP-002",
    name: "Festive Snack Hamper",
    shortDescription: "Festive snack assortment packed for celebrations and corporate gifting.",
    description:
      "A cheerful festive snack hamper for Diwali, Christmas, and office gifting. Ready to ship — no personalization required.",
    sku: "DEV-HAMP-002-STD",
    isPersonalizable: false,
    productType: ProductType.STANDARD,
    weightGrams: 1500,
    lengthCm: "38",
    widthCm: "28",
    heightCm: "22",
  },
];

async function main() {
  console.log("[promote] Converting [DEV] catalogue to live storefront…");

  for (const item of PRODUCTS) {
    const product = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (!product) {
      console.log("[promote] skip missing product", item.slug);
      continue;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: {
        publicCode: item.publicCode,
        name: item.name,
        shortDescription: item.shortDescription,
        description: item.description,
        productType: item.productType,
        isPersonalizable: item.isPersonalizable,
        seoTitle: `${item.name} | Anokha Gift`,
        seoDescription: item.shortDescription.slice(0, 160),
        status: "ACTIVE",
        publishedAt: product.publishedAt ?? new Date(),
      },
    });

    await prisma.productVariant.updateMany({
      where: { sku: item.sku },
      data: {
        isActive: true,
        inventoryQuantity: 50,
        weightGrams: item.weightGrams,
        lengthCm: item.lengthCm,
        widthCm: item.widthCm,
        heightCm: item.heightCm,
      },
    });

    console.log("[promote] product", item.name);
  }

  // Categories / collections / occasions — strip [DEV] if any
  for (const model of ["category", "collection", "occasion", "recipient"] as const) {
    // handled via raw updates on name fields containing [DEV]
  }

  const cats = await prisma.category.findMany();
  for (const c of cats) {
    if (c.name.includes("[DEV]")) {
      await prisma.category.update({
        where: { id: c.id },
        data: { name: c.name.replace("[DEV]", "").trim(), description: c.description?.replace(/Development sample.*/i, "").trim() || c.description },
      });
    }
  }

  const banners = await prisma.banner.findMany();
  for (const b of banners) {
    const title = b.title.replace(/^\[DEV\]\s*/i, "").replace(/^Hero —\s*/i, "");
    const subtitle = (b.subtitle ?? "")
      .replace(/Development sample record.*/i, "Thoughtful gifts crafted with care")
      .replace(/^\[DEV\]\s*/i, "");
    await prisma.banner.update({
      where: { id: b.id },
      data: {
        title: title || "Anokha Gift",
        subtitle: subtitle || "Personalized gifts & photo frames",
        status: "PUBLISHED",
      },
    });
  }

  const posts = await prisma.blogPost.findMany();
  for (const p of posts) {
    await prisma.blogPost.update({
      where: { id: p.id },
      data: {
        title: p.title.replace(/^\[DEV\]\s*/i, ""),
        seoTitle: (p.seoTitle ?? p.title).replace(/^\[DEV\]\s*/i, ""),
        status: "PUBLISHED",
        publishedAt: p.publishedAt ?? new Date(),
      },
    });
  }

  // Disable development coupons on production
  await prisma.coupon.updateMany({
    where: { code: { startsWith: "[DEV]" } },
    data: { status: "DISABLED" },
  });

  // Ensure COD available via site setting for live checkout without Razorpay
  await prisma.siteSetting.upsert({
    where: { key: "cod.enabled" },
    update: { value: "true", valueType: "BOOLEAN", groupName: "checkout" },
    create: {
      key: "cod.enabled",
      value: "true",
      valueType: "BOOLEAN",
      isPublic: false,
      groupName: "checkout",
    },
  });

  console.log("[promote] Completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
