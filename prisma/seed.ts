import bcrypt from "bcryptjs";
import {
  PrismaClient,
  ProductStatus,
  ProductType,
  PersonalizationFieldType,
  PersonalizationTemplateStatus,
  SettingValueType,
  ContentStatus,
  CouponStatus,
  DiscountType,
} from "@prisma/client";

const prisma = new PrismaClient();

const SYSTEM_ROLES = [
  ["SUPER_ADMIN", "Super Admin", "Full platform access"],
  ["CATALOGUE_MANAGER", "Catalogue Manager", "Manage products and collections"],
  ["CONTENT_MANAGER", "Content Manager", "Manage CMS, banners and blog"],
  ["ORDER_MANAGER", "Order Manager", "Manage orders and fulfilment"],
  ["DESIGNER", "Designer", "Review personalization artwork"],
  ["PRODUCTION", "Production", "Manage production jobs"],
  ["ACCOUNTS", "Accounts", "Payments and refunds"],
  ["DISPATCH", "Dispatch", "Shipments and logistics"],
  ["CUSTOMER_SUPPORT", "Customer Support", "Customer service"],
  ["CUSTOMER", "Customer", "Storefront customer role"],
] as const;

const PERMISSIONS = [
  // Legacy coarse keys
  ["catalogue.read", "catalogue", "View catalogue"],
  ["catalogue.write", "catalogue", "Create and update catalogue"],
  ["orders.read", "orders", "View orders"],
  ["orders.write", "orders", "Update orders"],
  ["payments.read", "payments", "View payments"],
  ["payments.refund", "payments", "Process refunds"],
  ["shipments.read", "shipments", "View shipments"],
  ["shipments.write", "shipments", "Manage shipments"],
  ["content.read", "content", "View CMS content"],
  ["content.write", "content", "Manage CMS content"],
  ["users.read", "users", "View users"],
  ["users.write", "users", "Manage users"],
  ["settings.read", "settings", "View settings"],
  ["settings.write", "settings", "Manage settings"],
  // Phase 4 fine-grained
  ["admin.dashboard.view", "admin", "View admin dashboard statistics"],
  ["catalogue.product.view", "catalogue", "View products"],
  ["catalogue.product.create", "catalogue", "Create products"],
  ["catalogue.product.update", "catalogue", "Update products"],
  ["catalogue.product.publish", "catalogue", "Publish products"],
  ["catalogue.variant.manage", "catalogue", "Manage variants"],
  ["catalogue.media.manage", "catalogue", "Manage product media"],
  ["catalogue.category.manage", "catalogue", "Manage categories"],
  ["catalogue.collection.manage", "catalogue", "Manage collections"],
  ["catalogue.occasion.manage", "catalogue", "Manage occasions"],
  ["catalogue.recipient.manage", "catalogue", "Manage recipients"],
  ["inventory.view", "inventory", "View inventory"],
  ["inventory.adjust", "inventory", "Adjust inventory"],
  ["content.banner.manage", "content", "Manage banners"],
  ["content.page.manage", "content", "Manage CMS pages"],
  ["content.blog.manage", "content", "Manage blog posts"],
  ["settings.public.manage", "settings", "Manage public site settings"],
  ["audit.view", "audit", "View audit logs"],
  ["user.admin.manage", "users", "Manage administrator users"],
  ["personalization.template.view", "personalization", "View personalization templates"],
  ["personalization.template.create", "personalization", "Create personalization templates"],
  ["personalization.template.update", "personalization", "Update draft personalization templates"],
  ["personalization.template.publish", "personalization", "Publish personalization templates"],
  ["personalization.template.retire", "personalization", "Retire published personalization templates"],
  ["personalization.preview.view", "personalization", "View personalization previews"],
  ["order.view", "orders", "View orders (Phase 6 read-only admin)"],
  ["payment.view", "payments", "View payments (Phase 6 read-only admin)"],
  ["payment.reconcile", "payments", "Reconcile payments (Phase 6)"],
  // Phase 7 fulfilment / production / notifications
  ["production.view", "production", "View production queue"],
  ["production.assign", "production", "Assign production jobs"],
  ["production.update", "production", "Update production job status"],
  ["production.quality_check", "production", "Perform quality checks"],
  ["production.complete", "production", "Complete production jobs"],
  ["fulfilment.view", "fulfilment", "View fulfilment and shipments"],
  ["fulfilment.manage", "fulfilment", "Manage fulfilment operations"],
  ["shipment.create", "shipments", "Create shipments"],
  ["shipment.assign_awb", "shipments", "Assign AWB to shipments"],
  ["shipment.generate_label", "shipments", "Generate shipping labels"],
  ["shipment.generate_manifest", "shipments", "Generate shipping manifests"],
  ["shipment.schedule_pickup", "shipments", "Schedule courier pickups"],
  ["shipment.cancel", "shipments", "Cancel shipments"],
  ["shipment.reconcile", "shipments", "Reconcile shipment tracking"],
  ["order.cancel", "orders", "Cancel customer orders"],
  ["refund.view", "payments", "View refunds"],
  ["refund.manage", "payments", "Initiate and manage refunds"],
  ["refund.reconcile", "payments", "Reconcile refund status"],
  ["invoice.view", "invoices", "View tax invoices"],
  ["invoice.generate", "invoices", "Generate tax invoices"],
  ["notification.view", "notifications", "View notification outbox"],
  ["notification.retry", "notifications", "Retry failed notifications"],
] as const;

const PRODUCTION_ROLE_PERMISSIONS = [
  "admin.dashboard.view",
  "order.view",
  "production.view",
  "production.assign",
  "production.update",
  "production.quality_check",
  "production.complete",
] as const;

const DISPATCH_ROLE_PERMISSIONS = [
  "admin.dashboard.view",
  "order.view",
  "invoice.view",
  "fulfilment.view",
  "fulfilment.manage",
  "shipment.create",
  "shipment.assign_awb",
  "shipment.generate_label",
  "shipment.generate_manifest",
  "shipment.schedule_pickup",
  "shipment.cancel",
  "shipment.reconcile",
] as const;

const CUSTOMER_SUPPORT_PERMISSIONS = [
  "order.view",
  "notification.view",
] as const;

const CATALOGUE_MANAGER_PERMISSIONS = [
  "admin.dashboard.view",
  "catalogue.read",
  "catalogue.write",
  "catalogue.product.view",
  "catalogue.product.create",
  "catalogue.product.update",
  "catalogue.product.publish",
  "catalogue.variant.manage",
  "catalogue.media.manage",
  "catalogue.category.manage",
  "catalogue.collection.manage",
  "catalogue.occasion.manage",
  "catalogue.recipient.manage",
  "inventory.view",
  "inventory.adjust",
  "personalization.template.view",
  "personalization.template.create",
  "personalization.template.update",
  "personalization.template.publish",
  "personalization.template.retire",
  "personalization.preview.view",
] as const;

const CONTENT_MANAGER_PERMISSIONS = [
  "admin.dashboard.view",
  "content.read",
  "content.write",
  "content.banner.manage",
  "content.page.manage",
  "content.blog.manage",
  "settings.public.manage",
] as const;

const ORDER_MANAGER_PERMISSIONS = [
  "admin.dashboard.view",
  "orders.read",
  "order.view",
  "order.cancel",
  "payments.read",
  "payment.view",
  "payment.reconcile",
  "fulfilment.view",
  "production.view",
  "notification.view",
] as const;

const ACCOUNTS_PERMISSIONS = [
  "admin.dashboard.view",
  "payments.read",
  "payment.view",
  "payment.reconcile",
  "orders.read",
  "order.view",
  "refund.view",
  "refund.manage",
  "refund.reconcile",
  "invoice.view",
  "invoice.generate",
] as const;

const DEV_NOTE =
  "Development sample record for local storefront testing. Not offered for sale.";

async function seedRolesAndPermissions() {
  for (const [code, name, description] of SYSTEM_ROLES) {
    await prisma.role.upsert({
      where: { code },
      update: { name, description, isSystem: true },
      create: { code, name, description, isSystem: true },
    });
  }

  for (const [key, module, description] of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: { module, description },
      create: { key, module, description },
    });
  }

  const superAdmin = await prisma.role.findUniqueOrThrow({
    where: { code: "SUPER_ADMIN" },
  });
  const permissions = await prisma.permission.findMany();
  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdmin.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: superAdmin.id,
        permissionId: permission.id,
      },
    });
  }

  async function grantKeys(roleCode: string, keys: readonly string[]) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
    for (const key of keys) {
      const permission = await prisma.permission.findUnique({ where: { key } });
      if (!permission) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  await grantKeys("CATALOGUE_MANAGER", CATALOGUE_MANAGER_PERMISSIONS);
  await grantKeys("CONTENT_MANAGER", CONTENT_MANAGER_PERMISSIONS);
  await grantKeys("ORDER_MANAGER", ORDER_MANAGER_PERMISSIONS);
  await grantKeys("ACCOUNTS", ACCOUNTS_PERMISSIONS);
  await grantKeys("PRODUCTION", PRODUCTION_ROLE_PERMISSIONS);
  await grantKeys("DISPATCH", DISPATCH_ROLE_PERMISSIONS);
  await grantKeys("CUSTOMER_SUPPORT", CUSTOMER_SUPPORT_PERMISSIONS);
}

async function seedPhase7NotificationTemplates() {
  const templates: Array<{
    code: string;
    subject: string;
    body: string;
  }> = [
    {
      code: "order_confirmation",
      subject: "Order {{orderNumber}} confirmed",
      body: "Thank you! Your order {{orderNumber}} is confirmed.",
    },
    {
      code: "payment_confirmation",
      subject: "Payment received for {{orderNumber}}",
      body: "We received payment for order {{orderNumber}}.",
    },
    {
      code: "payment_pending",
      subject: "Payment pending for {{orderNumber}}",
      body: "Payment for order {{orderNumber}} is still pending.",
    },
    {
      code: "cod_confirmation",
      subject: "COD order {{orderNumber}} placed",
      body: "Your Cash on Delivery order {{orderNumber}} is confirmed. Pay on delivery.",
    },
    {
      code: "production_started",
      subject: "Production started — {{orderNumber}}",
      body: "We started production for order {{orderNumber}}.",
    },
    {
      code: "production_completed",
      subject: "Production complete — {{orderNumber}}",
      body: "Production is complete for order {{orderNumber}}.",
    },
    {
      code: "order_packed",
      subject: "Order packed — {{orderNumber}}",
      body: "Your order {{orderNumber}} has been packed.",
    },
    {
      code: "shipment_dispatch",
      subject: "Shipped — {{orderNumber}}",
      body: "Order {{orderNumber}} has been dispatched.",
    },
    {
      code: "out_for_delivery",
      subject: "Out for delivery — {{orderNumber}}",
      body: "Order {{orderNumber}} is out for delivery.",
    },
    {
      code: "delivered",
      subject: "Delivered — {{orderNumber}}",
      body: "Order {{orderNumber}} was delivered.",
    },
    {
      code: "cancellation_update",
      subject: "Cancellation update — {{orderNumber}}",
      body: "There is an update on cancellation for order {{orderNumber}}.",
    },
    {
      code: "refund_update",
      subject: "Refund update — {{orderNumber}}",
      body: "Refund status updated for order {{orderNumber}}.",
    },
    {
      code: "invoice_available",
      subject: "Invoice ready — {{orderNumber}}",
      body: "Your tax invoice for order {{orderNumber}} is available.",
    },
  ];

  for (const t of templates) {
    await prisma.notificationTemplate.upsert({
      where: { code: t.code },
      update: {
        subject: t.subject,
        bodyText: t.body,
        channel: "EMAIL",
        isActive: true,
      },
      create: {
        code: t.code,
        subject: t.subject,
        bodyText: t.body,
        channel: "EMAIL",
        isActive: true,
      },
    });
  }
}

async function seedInvoiceSequence() {
  await prisma.invoiceSequence.upsert({
    where: { series: "AG" },
    update: {},
    create: { series: "AG", nextValue: 1 },
  });
}

async function seedPhase7SiteSettings() {
  const extra = [
    [
      "fulfilment.packaging_defaults",
      JSON.stringify({
        packagingWeightGrams: 50,
        packagingLengthCm: 20,
        packagingWidthCm: 15,
        packagingHeightCm: 10,
        volumetricDivisor: 5000,
      }),
      SettingValueType.JSON,
      "fulfilment",
      false,
    ],
    [
      "fulfilment.cancellation_policy",
      JSON.stringify({
        allowCustomerCancelBeforeProduction: true,
        allowCustomerCancelBeforeShip: true,
        personalizedRequiresReviewAfterProductionStart: true,
      }),
      SettingValueType.JSON,
      "fulfilment",
      false,
    ],
  ] as const;

  for (const [key, value, valueType, groupName, isPublic] of extra) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value, valueType, groupName, isPublic },
      create: { key, value, valueType, groupName, isPublic },
    });
  }
}

async function seedOptionalAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (!email || !password) {
    console.log("[seed] Skipping admin user (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set)");
    return;
  }

  const emailNormalized = email.toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { code: "SUPER_ADMIN" },
  });

  const existing = await prisma.user.findUnique({ where: { emailNormalized } });
  const user = existing
    ? await prisma.user.update({
        where: { emailNormalized },
        data: {
          firstName: existing.firstName || "Seed",
          lastName: existing.lastName || "Admin",
          status: "ACTIVE",
          emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
          // Never overwrite an existing administrator password on re-seed
        },
      })
    : await prisma.user.create({
        data: {
          publicCustomerCode: "AG-ADMIN-001",
          firstName: "Seed",
          lastName: "Admin",
          email,
          emailNormalized,
          passwordHash,
          status: "ACTIVE",
          emailVerifiedAt: new Date(),
        },
      });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: user.id, roleId: superAdminRole.id },
    },
    update: {},
    create: { userId: user.id, roleId: superAdminRole.id },
  });
  console.log(`[seed] Development admin ready (${emailNormalized})`);
}

async function seedOptionalCustomer() {
  const mobile = process.env.SEED_CUSTOMER_MOBILE?.trim();
  const password = process.env.SEED_CUSTOMER_PASSWORD?.trim();
  if (!mobile || !password) {
    console.log(
      "[seed] Skipping customer user (SEED_CUSTOMER_MOBILE / SEED_CUSTOMER_PASSWORD not set)",
    );
    return;
  }

  const mobileNormalized = mobile.replace(/\D/g, "").slice(-10);
  const passwordHash = await bcrypt.hash(password, 12);
  const customerRole = await prisma.role.findUniqueOrThrow({
    where: { code: "CUSTOMER" },
  });

  const existing = await prisma.user.findUnique({ where: { mobileNormalized } });
  const user = existing
    ? await prisma.user.update({
        where: { mobileNormalized },
        data: {
          mobile,
          mobileNormalized,
          status: "ACTIVE",
          mobileVerifiedAt: existing.mobileVerifiedAt ?? new Date(),
          // Never overwrite existing customer password on re-seed
        },
      })
    : await prisma.user.create({
        data: {
          publicCustomerCode: "AG-CUST-001",
          firstName: "Dev",
          lastName: "Customer",
          mobile,
          mobileNormalized,
          passwordHash,
          status: "ACTIVE",
          mobileVerifiedAt: new Date(),
        },
      });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: user.id, roleId: customerRole.id },
    },
    update: {},
    create: { userId: user.id, roleId: customerRole.id },
  });

  console.log(`[seed] Development customer ready (mobile ending …${mobileNormalized.slice(-4)})`);
}

async function seedCategories() {
  const categories = [
    {
      slug: "personalized-photo-frames",
      name: "Personalized Photo Frames",
      description: "Custom photo frames for memories and milestones.",
      imageUrl: "/placeholders/category-frames.svg",
      sortOrder: 1,
    },
    {
      slug: "led-frames",
      name: "LED Frames",
      description: "Illuminated frames that highlight your favourite photos.",
      imageUrl: "/placeholders/category-led.svg",
      sortOrder: 2,
    },
    {
      slug: "mugs",
      name: "Mugs",
      description: "Everyday mugs with optional personalization.",
      imageUrl: "/placeholders/category-mugs.svg",
      sortOrder: 3,
    },
    {
      slug: "cushions",
      name: "Cushions",
      description: "Soft cushions with photo or text customization.",
      imageUrl: "/placeholders/category-cushions.svg",
      sortOrder: 4,
    },
    {
      slug: "nameplates",
      name: "Nameplates",
      description: "Door and desk nameplates for home and office.",
      imageUrl: "/placeholders/category-nameplates.svg",
      sortOrder: 5,
    },
    {
      slug: "gift-hampers",
      name: "Gift Hampers",
      description: "Curated hamper-style gift sets for special days.",
      imageUrl: "/placeholders/category-hampers.svg",
      sortOrder: 6,
    },
  ] as const;

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        status: ProductStatus.ACTIVE,
        sortOrder: category.sortOrder,
        seoTitle: `${category.name} | Anokha Gift`,
        seoDescription: category.description,
      },
      create: {
        ...category,
        status: ProductStatus.ACTIVE,
        seoTitle: `${category.name} | Anokha Gift`,
        seoDescription: category.description,
      },
    });
  }
}

async function seedCollections() {
  const collections = [
    {
      slug: "new-arrivals",
      name: "New Arrivals",
      description: "Recently added gifts in the development catalogue.",
      sortOrder: 1,
    },
    {
      slug: "best-sellers",
      name: "Best Sellers",
      description: "Popular picks from the sample storefront data.",
      sortOrder: 2,
    },
    {
      slug: "wedding-gifts",
      name: "Wedding Gifts",
      description: "Thoughtful wedding and engagement gift ideas.",
      sortOrder: 3,
    },
    {
      slug: "gifts-under-999",
      name: "Gifts Under ₹999",
      description: "Budget-friendly gifts under nine hundred ninety-nine rupees.",
      sortOrder: 4,
    },
    {
      slug: "anniversary-gifts",
      name: "Anniversary Gifts",
      description: "Gifts suited for anniversaries and milestones.",
      sortOrder: 5,
    },
  ] as const;

  for (const collection of collections) {
    await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: {
        name: collection.name,
        description: collection.description,
        status: ProductStatus.ACTIVE,
        sortOrder: collection.sortOrder,
      },
      create: {
        ...collection,
        status: ProductStatus.ACTIVE,
      },
    });
  }
}

async function seedOccasions() {
  const occasions = [
    {
      slug: "birthday",
      name: "Birthday",
      description: "Celebrate birthdays with personalized keepsakes.",
      imageUrl: "/placeholders/occasion-birthday.svg",
    },
    {
      slug: "anniversary",
      name: "Anniversary",
      description: "Mark anniversaries with memorable gifts.",
      imageUrl: "/placeholders/occasion-anniversary.svg",
    },
    {
      slug: "wedding",
      name: "Wedding",
      description: "Wedding and engagement gift inspiration.",
      imageUrl: "/placeholders/occasion-wedding.svg",
    },
    {
      slug: "baby",
      name: "Baby",
      description: "Welcome new arrivals with gentle, thoughtful gifts.",
      imageUrl: "/placeholders/occasion-baby.svg",
    },
    {
      slug: "housewarming",
      name: "Housewarming",
      description: "Gifts for new homes and fresh beginnings.",
      imageUrl: "/placeholders/occasion-housewarming.svg",
    },
    {
      slug: "festivals",
      name: "Festivals",
      description: "Seasonal and festival gifting ideas.",
      imageUrl: "/placeholders/occasion-festivals.svg",
    },
  ] as const;

  for (const [index, occasion] of occasions.entries()) {
    await prisma.occasion.upsert({
      where: { slug: occasion.slug },
      update: {
        name: occasion.name,
        description: occasion.description,
        imageUrl: occasion.imageUrl,
        status: ProductStatus.ACTIVE,
        sortOrder: index + 1,
      },
      create: {
        ...occasion,
        status: ProductStatus.ACTIVE,
        sortOrder: index + 1,
      },
    });
  }
}

async function seedRecipients() {
  const recipients = [
    {
      slug: "for-her",
      name: "For Her",
      description: "Gift ideas curated for her.",
      imageUrl: "/placeholders/recipient-her.svg",
    },
    {
      slug: "for-him",
      name: "For Him",
      description: "Gift ideas curated for him.",
      imageUrl: "/placeholders/recipient-him.svg",
    },
    {
      slug: "couples",
      name: "Couples",
      description: "Gifts for couples and partners.",
      imageUrl: "/placeholders/recipient-couples.svg",
    },
    {
      slug: "parents",
      name: "Parents",
      description: "Thoughtful gifts for parents and elders.",
      imageUrl: "/placeholders/recipient-parents.svg",
    },
    {
      slug: "kids",
      name: "Kids",
      description: "Age-appropriate gifts for children.",
      imageUrl: "/placeholders/recipient-kids.svg",
    },
    {
      slug: "friends",
      name: "Friends",
      description: "Casual and fun gifts for friends.",
      imageUrl: "/placeholders/recipient-friends.svg",
    },
  ] as const;

  for (const [index, recipient] of recipients.entries()) {
    await prisma.recipient.upsert({
      where: { slug: recipient.slug },
      update: {
        name: recipient.name,
        description: recipient.description,
        imageUrl: recipient.imageUrl,
        status: ProductStatus.ACTIVE,
        sortOrder: index + 1,
      },
      create: {
        ...recipient,
        status: ProductStatus.ACTIVE,
        sortOrder: index + 1,
      },
    });
  }
}

const DEV_FRAME_CANVAS = {
  background: "#FFF9ED",
  safeArea: { x: 80, y: 80, w: 1040, h: 740 },
} as const;

async function upsertTemplateByCode(input: {
  code: string;
  familyCode: string;
  version: number;
  status: PersonalizationTemplateStatus;
  name: string;
  description: string;
  previewWidth: number;
  previewHeight: number;
  canvasConfig: object;
  personalizationCharge: string;
  publishedAt?: Date | null;
  preserveCanvasOnUpdate?: boolean;
}) {
  const existing = await prisma.personalizationTemplate.findUnique({
    where: { code: input.code },
    select: { canvasConfig: true },
  });

  const canvasConfig =
    input.preserveCanvasOnUpdate && existing?.canvasConfig
      ? existing.canvasConfig
      : input.canvasConfig;

  return prisma.personalizationTemplate.upsert({
    where: { code: input.code },
    update: {
      familyCode: input.familyCode,
      status: input.status,
      name: input.name,
      description: input.description,
      previewWidth: input.previewWidth,
      previewHeight: input.previewHeight,
      canvasConfig,
      isActive: input.status !== "RETIRED",
      version: input.version,
      personalizationCharge: input.personalizationCharge,
      publishedAt: input.publishedAt ?? null,
    },
    create: {
      code: input.code,
      familyCode: input.familyCode,
      status: input.status,
      name: input.name,
      description: input.description,
      previewWidth: input.previewWidth,
      previewHeight: input.previewHeight,
      canvasConfig,
      isActive: input.status !== "RETIRED",
      version: input.version,
      personalizationCharge: input.personalizationCharge,
      publishedAt: input.publishedAt ?? null,
    },
  });
}

async function seedPersonalizationTemplate() {
  const publishedAt = new Date("2026-01-01T00:00:00.000Z");

  const template = await upsertTemplateByCode({
    code: "DEV_FRAME_V1",
    familyCode: "DEV_FRAME",
    version: 1,
    status: PersonalizationTemplateStatus.PUBLISHED,
    name: "Development Frame Template",
    description: "Sample personalization template for development products.",
    previewWidth: 1200,
    previewHeight: 900,
    canvasConfig: DEV_FRAME_CANVAS,
    personalizationCharge: "99.00",
    publishedAt,
    preserveCanvasOnUpdate: true,
  });

  await upsertTemplateByCode({
    code: "DEV_MUG_TEXT_V1",
    familyCode: "DEV_MUG_TEXT",
    version: 1,
    status: PersonalizationTemplateStatus.PUBLISHED,
    name: "Development Mug Text Template",
    description: "Text-only personalization for mug development samples.",
    previewWidth: 800,
    previewHeight: 800,
    canvasConfig: { background: "#FFFFFF", safeArea: { x: 60, y: 200, w: 680, h: 400 } },
    personalizationCharge: "49.00",
    publishedAt,
    preserveCanvasOnUpdate: true,
  });

  await upsertTemplateByCode({
    code: "DEV_FRAME_V2",
    familyCode: "DEV_FRAME",
    version: 2,
    status: PersonalizationTemplateStatus.DRAFT,
    name: "Development Frame Template (draft v2)",
    description: "Draft next version of the frame template family.",
    previewWidth: 1200,
    previewHeight: 900,
    canvasConfig: DEV_FRAME_CANVAS,
    personalizationCharge: "99.00",
    preserveCanvasOnUpdate: true,
  });

  await prisma.personalizationField.upsert({
    where: {
      templateId_fieldCode: { templateId: template.id, fieldCode: "photo" },
    },
    update: {
      label: "Upload Photo",
      fieldType: PersonalizationFieldType.IMAGE,
      isRequired: true,
      minImageWidth: 800,
      minImageHeight: 800,
      allowedFileTypes: "image/jpeg,image/png",
      sortOrder: 1,
    },
    create: {
      templateId: template.id,
      fieldCode: "photo",
      label: "Upload Photo",
      fieldType: PersonalizationFieldType.IMAGE,
      isRequired: true,
      minImageWidth: 800,
      minImageHeight: 800,
      allowedFileTypes: "image/jpeg,image/png",
      sortOrder: 1,
    },
  });

  const mugTemplate = await prisma.personalizationTemplate.findUniqueOrThrow({
    where: { code: "DEV_MUG_TEXT_V1" },
  });

  await prisma.personalizationField.upsert({
    where: {
      templateId_fieldCode: { templateId: mugTemplate.id, fieldCode: "inscription" },
    },
    update: {
      label: "Mug inscription",
      fieldType: PersonalizationFieldType.TEXT,
      isRequired: true,
      maxCharacters: 40,
      sortOrder: 1,
    },
    create: {
      templateId: mugTemplate.id,
      fieldCode: "inscription",
      label: "Mug inscription",
      fieldType: PersonalizationFieldType.TEXT,
      isRequired: true,
      maxCharacters: 40,
      sortOrder: 1,
    },
  });

  await prisma.personalizationField.upsert({
    where: {
      templateId_fieldCode: { templateId: template.id, fieldCode: "message" },
    },
    update: {
      label: "Personal Message",
      fieldType: PersonalizationFieldType.TEXT,
      isRequired: false,
      maxCharacters: 80,
      sortOrder: 2,
    },
    create: {
      templateId: template.id,
      fieldCode: "message",
      label: "Personal Message",
      fieldType: PersonalizationFieldType.TEXT,
      isRequired: false,
      maxCharacters: 80,
      sortOrder: 2,
    },
  });

  return template;
}

type ProductSeed = {
  publicCode: string;
  slug: string;
  name: string;
  basePrice: string;
  compareAtPrice: string;
  sku: string;
  variantName: string;
  categorySlug: string;
  collectionSlugs: string[];
  occasionSlugs: string[];
  recipientSlugs: string[];
  mediaUrl: string;
  productType: ProductType;
  isPersonalizable: boolean;
  isMadeToOrder: boolean;
  isFeatured: boolean;
  attachPersonalization?: boolean;
};

const PRODUCT_SEEDS: ProductSeed[] = [
  {
    publicCode: "DEV-FRAME-001",
    slug: "dev-classic-photo-frame",
    name: "[DEV] Classic Photo Frame",
    basePrice: "799.00",
    compareAtPrice: "1199.00",
    sku: "DEV-FRAME-001-STD",
    variantName: "Standard",
    categorySlug: "personalized-photo-frames",
    collectionSlugs: ["best-sellers", "new-arrivals"],
    occasionSlugs: ["birthday", "anniversary"],
    recipientSlugs: ["for-her", "friends"],
    mediaUrl: "/placeholders/product-1.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: false,
    isFeatured: true,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-MUG-001",
    slug: "dev-message-mug",
    name: "[DEV] Heartfelt Message Mug",
    basePrice: "449.00",
    compareAtPrice: "699.00",
    sku: "DEV-MUG-001-STD",
    variantName: "Standard",
    categorySlug: "mugs",
    collectionSlugs: ["gifts-under-999", "best-sellers"],
    occasionSlugs: ["birthday"],
    recipientSlugs: ["for-her", "for-him"],
    mediaUrl: "/placeholders/product-2.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: false,
    isFeatured: true,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-LED-001",
    slug: "dev-led-memory-frame",
    name: "[DEV] LED Memory Frame",
    basePrice: "1499.00",
    compareAtPrice: "1999.00",
    sku: "DEV-LED-001-STD",
    variantName: "Standard",
    categorySlug: "led-frames",
    collectionSlugs: ["new-arrivals", "anniversary-gifts"],
    occasionSlugs: ["anniversary", "wedding"],
    recipientSlugs: ["couples"],
    mediaUrl: "/placeholders/product-3.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: true,
    isFeatured: true,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-CUSH-001",
    slug: "dev-photo-cushion",
    name: "[DEV] Photo Print Cushion",
    basePrice: "899.00",
    compareAtPrice: "1299.00",
    sku: "DEV-CUSH-001-STD",
    variantName: "16 inch",
    categorySlug: "cushions",
    collectionSlugs: ["new-arrivals"],
    occasionSlugs: ["housewarming", "birthday"],
    recipientSlugs: ["parents", "friends"],
    mediaUrl: "/placeholders/product-4.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: false,
    isFeatured: false,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-NAME-001",
    slug: "dev-wooden-nameplate",
    name: "[DEV] Wooden Nameplate",
    basePrice: "649.00",
    compareAtPrice: "899.00",
    sku: "DEV-NAME-001-STD",
    variantName: "Standard",
    categorySlug: "nameplates",
    collectionSlugs: ["gifts-under-999"],
    occasionSlugs: ["housewarming"],
    recipientSlugs: ["parents"],
    mediaUrl: "/placeholders/product-5.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: true,
    isFeatured: false,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-HAMP-001",
    slug: "dev-celebration-hamper",
    name: "[DEV] Celebration Hamper",
    basePrice: "1299.00",
    compareAtPrice: "1599.00",
    sku: "DEV-HAMP-001-STD",
    variantName: "Standard",
    categorySlug: "gift-hampers",
    collectionSlugs: ["wedding-gifts", "anniversary-gifts"],
    occasionSlugs: ["wedding", "festivals"],
    recipientSlugs: ["couples", "friends"],
    mediaUrl: "/placeholders/product-6.svg",
    productType: ProductType.STANDARD,
    isPersonalizable: false,
    isMadeToOrder: false,
    isFeatured: true,
  },
  {
    publicCode: "DEV-FRAME-002",
    slug: "dev-collage-frame",
    name: "[DEV] Collage Photo Frame",
    basePrice: "999.00",
    compareAtPrice: "1399.00",
    sku: "DEV-FRAME-002-STD",
    variantName: "Triple slot",
    categorySlug: "personalized-photo-frames",
    collectionSlugs: ["anniversary-gifts"],
    occasionSlugs: ["anniversary"],
    recipientSlugs: ["couples"],
    mediaUrl: "/placeholders/product-7.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: true,
    isFeatured: false,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-MUG-002",
    slug: "dev-couple-mug-set",
    name: "[DEV] Couple Mug Set",
    basePrice: "799.00",
    compareAtPrice: "999.00",
    sku: "DEV-MUG-002-STD",
    variantName: "Set of 2",
    categorySlug: "mugs",
    collectionSlugs: ["wedding-gifts"],
    occasionSlugs: ["wedding"],
    recipientSlugs: ["couples"],
    mediaUrl: "/placeholders/product-8.svg",
    productType: ProductType.STANDARD,
    isPersonalizable: false,
    isMadeToOrder: false,
    isFeatured: false,
  },
  {
    publicCode: "DEV-LED-002",
    slug: "dev-rgb-led-frame",
    name: "[DEV] RGB LED Desk Frame",
    basePrice: "1799.00",
    compareAtPrice: "2299.00",
    sku: "DEV-LED-002-STD",
    variantName: "Desk size",
    categorySlug: "led-frames",
    collectionSlugs: ["best-sellers"],
    occasionSlugs: ["birthday", "festivals"],
    recipientSlugs: ["for-him", "kids"],
    mediaUrl: "/placeholders/product-1.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: true,
    isFeatured: true,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-CUSH-002",
    slug: "dev-quote-cushion",
    name: "[DEV] Quote Cushion",
    basePrice: "549.00",
    compareAtPrice: "799.00",
    sku: "DEV-CUSH-002-STD",
    variantName: "Standard",
    categorySlug: "cushions",
    collectionSlugs: ["gifts-under-999"],
    occasionSlugs: ["festivals"],
    recipientSlugs: ["for-her"],
    mediaUrl: "/placeholders/product-2.svg",
    productType: ProductType.STANDARD,
    isPersonalizable: false,
    isMadeToOrder: false,
    isFeatured: false,
  },
  {
    publicCode: "DEV-NAME-002",
    slug: "dev-brass-nameplate",
    name: "[DEV] Brass Nameplate",
    basePrice: "899.00",
    compareAtPrice: "1199.00",
    sku: "DEV-NAME-002-STD",
    variantName: "Brass finish",
    categorySlug: "nameplates",
    collectionSlugs: ["new-arrivals"],
    occasionSlugs: ["housewarming"],
    recipientSlugs: ["for-him", "parents"],
    mediaUrl: "/placeholders/product-3.svg",
    productType: ProductType.PERSONALIZED,
    isPersonalizable: true,
    isMadeToOrder: true,
    isFeatured: false,
    attachPersonalization: true,
  },
  {
    publicCode: "DEV-HAMP-002",
    slug: "dev-festive-snack-hamper",
    name: "[DEV] Festive Snack Hamper",
    basePrice: "949.00",
    compareAtPrice: "1199.00",
    sku: "DEV-HAMP-002-STD",
    variantName: "Standard",
    categorySlug: "gift-hampers",
    collectionSlugs: ["gifts-under-999", "best-sellers"],
    occasionSlugs: ["festivals", "baby"],
    recipientSlugs: ["friends", "kids"],
    mediaUrl: "/placeholders/product-4.svg",
    productType: ProductType.STANDARD,
    isPersonalizable: false,
    isMadeToOrder: false,
    isFeatured: true,
  },
];

async function upsertProductMedia(productId: string, variantId: string, url: string, altText: string) {
  const existing = await prisma.productMedia.findFirst({
    where: { productId, url, isPrimary: true },
  });
  if (existing) {
    await prisma.productMedia.update({
      where: { id: existing.id },
      data: { variantId, altText, sortOrder: 0 },
    });
    return;
  }
  await prisma.productMedia.create({
    data: {
      productId,
      variantId,
      url,
      altText,
      isPrimary: true,
      sortOrder: 0,
    },
  });
}

async function seedProducts(templateId: string) {
  for (const product of PRODUCT_SEEDS) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: product.categorySlug },
    });

    const savedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        publicCode: product.publicCode,
        name: product.name,
        shortDescription: DEV_NOTE,
        description: DEV_NOTE,
        productType: product.productType,
        status: ProductStatus.ACTIVE,
        basePrice: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        taxPercentage: "18.00",
        isPersonalizable: product.isPersonalizable,
        isMadeToOrder: product.isMadeToOrder,
        isFeatured: product.isFeatured,
        seoTitle: `${product.name} | Anokha Gift`,
        seoDescription: `Development storefront sample: ${product.name}.`,
        publishedAt: new Date(),
      },
      create: {
        publicCode: product.publicCode,
        slug: product.slug,
        name: product.name,
        shortDescription: DEV_NOTE,
        description: DEV_NOTE,
        productType: product.productType,
        status: ProductStatus.ACTIVE,
        basePrice: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        taxPercentage: "18.00",
        isPersonalizable: product.isPersonalizable,
        isMadeToOrder: product.isMadeToOrder,
        isFeatured: product.isFeatured,
        seoTitle: `${product.name} | Anokha Gift`,
        seoDescription: `Development storefront sample: ${product.name}.`,
        publishedAt: new Date(),
      },
    });

    const variant = await prisma.productVariant.upsert({
      where: { sku: product.sku },
      update: {
        productId: savedProduct.id,
        name: product.variantName,
        price: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        inventoryQuantity: 25,
        isActive: true,
      },
      create: {
        productId: savedProduct.id,
        sku: product.sku,
        name: product.variantName,
        price: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        inventoryQuantity: 25,
        isActive: true,
      },
    });

    await upsertProductMedia(
      savedProduct.id,
      variant.id,
      product.mediaUrl,
      product.name,
    );

    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: savedProduct.id,
          categoryId: category.id,
        },
      },
      update: {},
      create: { productId: savedProduct.id, categoryId: category.id },
    });

    for (const collectionSlug of product.collectionSlugs) {
      const collection = await prisma.collection.findUniqueOrThrow({
        where: { slug: collectionSlug },
      });
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: savedProduct.id,
            collectionId: collection.id,
          },
        },
        update: {},
        create: { productId: savedProduct.id, collectionId: collection.id },
      });
    }

    for (const occasionSlug of product.occasionSlugs) {
      const occasion = await prisma.occasion.findUniqueOrThrow({
        where: { slug: occasionSlug },
      });
      await prisma.productOccasion.upsert({
        where: {
          productId_occasionId: {
            productId: savedProduct.id,
            occasionId: occasion.id,
          },
        },
        update: {},
        create: { productId: savedProduct.id, occasionId: occasion.id },
      });
    }

    for (const recipientSlug of product.recipientSlugs) {
      const recipient = await prisma.recipient.findUniqueOrThrow({
        where: { slug: recipientSlug },
      });
      await prisma.productRecipient.upsert({
        where: {
          productId_recipientId: {
            productId: savedProduct.id,
            recipientId: recipient.id,
          },
        },
        update: {},
        create: { productId: savedProduct.id, recipientId: recipient.id },
      });
    }

    if (product.attachPersonalization) {
      await prisma.productPersonalizationTemplate.upsert({
        where: {
          productId_variantId_templateId: {
            productId: savedProduct.id,
            variantId: variant.id,
            templateId,
          },
        },
        update: { isDefault: true },
        create: {
          productId: savedProduct.id,
          variantId: variant.id,
          templateId,
          isDefault: true,
        },
      });
    }
  }
}

async function upsertBannerByTitle(data: {
  title: string;
  subtitle: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  sortOrder: number;
}) {
  const existing = await prisma.banner.findFirst({ where: { title: data.title } });
  if (existing) {
    await prisma.banner.update({
      where: { id: existing.id },
      data: {
        subtitle: data.subtitle,
        desktopImageUrl: data.desktopImageUrl,
        mobileImageUrl: data.mobileImageUrl,
        ctaLabel: data.ctaLabel,
        ctaUrl: data.ctaUrl,
        status: ContentStatus.PUBLISHED,
        sortOrder: data.sortOrder,
      },
    });
    return;
  }
  await prisma.banner.create({
    data: {
      ...data,
      status: ContentStatus.PUBLISHED,
    },
  });
}

async function seedBanners() {
  await upsertBannerByTitle({
    title: "[DEV] Hero — Thoughtful Gifts",
    subtitle: "Explore personalized frames, mugs, and more in this development storefront.",
    desktopImageUrl: "/placeholders/hero.svg",
    mobileImageUrl: "/placeholders/hero.svg",
    ctaLabel: "Shop categories",
    ctaUrl: "/categories",
    sortOrder: 1,
  });
  await upsertBannerByTitle({
    title: "[DEV] Photo Frame Promo",
    subtitle: "Sample banner for personalized photo frames.",
    desktopImageUrl: "/placeholders/featured-banner.svg",
    mobileImageUrl: "/placeholders/featured-banner.svg",
    ctaLabel: "View frames",
    ctaUrl: "/categories/personalized-photo-frames",
    sortOrder: 2,
  });
  await upsertBannerByTitle({
    title: "[DEV] Shop by Occasion",
    subtitle: "Find gifts for birthdays, weddings, and festivals.",
    desktopImageUrl: "/placeholders/occasion-birthday.svg",
    mobileImageUrl: "/placeholders/occasion-birthday.svg",
    ctaLabel: "Browse occasions",
    ctaUrl: "/occasions",
    sortOrder: 3,
  });
}

async function seedPages() {
  const publishedAt = new Date();
  const pages = [
    {
      slug: "about",
      title: "About Us",
      content:
        "Anokha Gift is a development storefront used to preview catalogue and content features. " +
        "This page describes the project purpose only and does not represent a live commercial offer.",
      seoTitle: "About | Anokha Gift",
      seoDescription: "About the Anokha Gift development storefront.",
    },
    {
      slug: "contact",
      title: "Contact",
      content:
        "For development enquiries, use the contact form on this site when enabled. " +
        "This sample page does not list a verified business address or phone number.",
      seoTitle: "Contact | Anokha Gift",
      seoDescription: "Contact information placeholder for development.",
    },
    {
      slug: "faq",
      title: "FAQ",
      content:
        "Q: Is this a live store?\nA: No. Data is seeded for local development.\n\n" +
        "Q: Can I place a real order?\nA: Only when checkout is configured in your environment.",
      seoTitle: "FAQ | Anokha Gift",
      seoDescription: "Frequently asked questions for the dev storefront.",
    },
    {
      slug: "shipping-policy",
      title: "Shipping Policy",
      content:
        "Shipping timelines and carriers shown in development are placeholders. " +
        "Final shipping terms will be published before any production launch.",
      seoTitle: "Shipping Policy | Anokha Gift",
      seoDescription: "Development shipping policy placeholder.",
    },
    {
      slug: "replacement-policy",
      title: "Replacement Policy",
      content:
        "Replacement and return rules for production are not finalized on this development site. " +
        "Contact support through official channels once the store is live.",
      seoTitle: "Replacement Policy | Anokha Gift",
      seoDescription: "Development replacement policy placeholder.",
    },
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      content:
        "This development environment may store sample account and order data locally. " +
        "Do not enter sensitive personal information you are not comfortable storing in dev databases.",
      seoTitle: "Privacy Policy | Anokha Gift",
      seoDescription: "Development privacy policy placeholder.",
    },
    {
      slug: "terms",
      title: "Terms of Use",
      content:
        "By using this development storefront you agree that content is provided as-is for testing. " +
        "Features, pricing, and policies may change without notice during development.",
      seoTitle: "Terms of Use | Anokha Gift",
      seoDescription: "Development terms of use placeholder.",
    },
  ] as const;

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        content: page.content,
        status: ContentStatus.PUBLISHED,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        publishedAt,
      },
      create: {
        ...page,
        status: ContentStatus.PUBLISHED,
        publishedAt,
      },
    });
  }
}

async function seedBlogPosts() {
  const publishedAt = new Date();
  const posts = [
    {
      slug: "dev-gift-ideas-photo-frames",
      title: "[DEV] Gift Ideas with Photo Frames",
      excerpt: "Sample blog post about choosing photo frames in development.",
      content:
        "Photo frames remain a simple way to share memories. " +
        "This article is seeded content for layout and SEO testing only.",
      featuredImage: "/placeholders/gallery-1.svg",
      seoTitle: "[DEV] Gift Ideas with Photo Frames",
      seoDescription: "Development blog sample about photo frame gifts.",
    },
    {
      slug: "dev-personalization-tips",
      title: "[DEV] Personalization Tips for Mugs and Cushions",
      excerpt: "How personalization fields appear on sample products.",
      content:
        "When products are marked personalizable, customers may upload photos or short text. " +
        "This post documents expected behaviour in the dev catalogue.",
      featuredImage: "/placeholders/gallery-2.svg",
      seoTitle: "[DEV] Personalization Tips",
      seoDescription: "Development blog sample about personalization.",
    },
    {
      slug: "dev-shop-by-occasion",
      title: "[DEV] Shop Gifts by Occasion",
      excerpt: "Using occasion filters on the development storefront.",
      content:
        "Occasion tags group products for birthdays, weddings, and festivals. " +
        "Use this seeded content to verify listing pages and navigation.",
      featuredImage: "/placeholders/gallery-3.svg",
      seoTitle: "[DEV] Shop by Occasion",
      seoDescription: "Development blog sample about occasion browsing.",
    },
  ] as const;

  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        featuredImage: post.featuredImage,
        status: ContentStatus.PUBLISHED,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        publishedAt,
      },
      create: {
        ...post,
        status: ContentStatus.PUBLISHED,
        publishedAt,
      },
    });
  }
}

async function seedSiteSettings() {
  const settings = [
    ["brand.name", "Anokha Gift", SettingValueType.STRING, "brand", true],
    ["brand.tagline", "Thoughtful Gifts • Happy Moments", SettingValueType.STRING, "brand", true],
    ["shipping.free_threshold_inr", "999", SettingValueType.NUMBER, "shipping", true],
    ["shipping.flat_charge_inr", "79", SettingValueType.NUMBER, "shipping", false],
    [
      "shipping.pin_deny_list",
      JSON.stringify(["000000"]),
      SettingValueType.JSON,
      "shipping",
      false,
    ],
    ["shipping.taxable", "false", SettingValueType.BOOLEAN, "shipping", false],
    ["cod.enabled", "true", SettingValueType.BOOLEAN, "checkout", false],
    ["cod.min_order_inr", "1", SettingValueType.NUMBER, "checkout", false],
    ["cod.max_order_inr", "25000", SettingValueType.NUMBER, "checkout", false],
    ["cod.surcharge_inr", "40", SettingValueType.NUMBER, "checkout", false],
    ["cod.pin_deny_list", JSON.stringify([]), SettingValueType.JSON, "checkout", false],
    ["cod.allow_personalized", "true", SettingValueType.BOOLEAN, "checkout", false],
    ["seller.gst_state", "MH", SettingValueType.STRING, "tax", false],
    ["tax.pricing_policy", "TAX_EXCLUSIVE", SettingValueType.STRING, "tax", false],
    ["support.whatsapp", "+910000000000", SettingValueType.STRING, "support", true],
    ["catalogue.show_dev_samples", "true", SettingValueType.BOOLEAN, "catalogue", false],
    ["gift_wrap_charge_inr", "49.00", SettingValueType.NUMBER, "cart", true],
  ] as const;

  for (const [key, value, valueType, groupName, isPublic] of settings) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value, valueType, groupName, isPublic },
      create: { key, value, valueType, groupName, isPublic },
    });
  }
}

async function seedDevCoupons() {
  const now = new Date();
  const past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const future = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const soonPastEnd = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const coupons: Array<{
    code: string;
    status: CouponStatus;
    discountType: DiscountType;
    discountValue: string;
    minimumOrderAmount?: string;
    maximumDiscountAmount?: string;
    usageLimit?: number;
    perUserUsageLimit?: number;
    startsAt?: Date;
    endsAt?: Date;
  }> = [
    {
      code: "[DEV]-FIXED100",
      status: CouponStatus.ACTIVE,
      discountType: DiscountType.FIXED_AMOUNT,
      discountValue: "100",
      minimumOrderAmount: "500",
      startsAt: past,
      endsAt: future,
    },
    {
      code: "[DEV]-PCT10",
      status: CouponStatus.ACTIVE,
      discountType: DiscountType.PERCENTAGE,
      discountValue: "10",
      maximumDiscountAmount: "200",
      minimumOrderAmount: "300",
      startsAt: past,
      endsAt: future,
    },
    {
      code: "[DEV]-EXPIRED",
      status: CouponStatus.ACTIVE,
      discountType: DiscountType.FIXED_AMOUNT,
      discountValue: "50",
      startsAt: past,
      endsAt: soonPastEnd,
    },
    {
      code: "[DEV]-ONCE",
      status: CouponStatus.ACTIVE,
      discountType: DiscountType.FIXED_AMOUNT,
      discountValue: "25",
      usageLimit: 1,
      perUserUsageLimit: 1,
      startsAt: past,
      endsAt: future,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {
        status: coupon.status,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minimumOrderAmount: coupon.minimumOrderAmount ?? null,
        maximumDiscountAmount: coupon.maximumDiscountAmount ?? null,
        usageLimit: coupon.usageLimit ?? null,
        perUserUsageLimit: coupon.perUserUsageLimit ?? null,
        startsAt: coupon.startsAt ?? null,
        endsAt: coupon.endsAt ?? null,
      },
      create: {
        code: coupon.code,
        status: coupon.status,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minimumOrderAmount: coupon.minimumOrderAmount ?? null,
        maximumDiscountAmount: coupon.maximumDiscountAmount ?? null,
        usageLimit: coupon.usageLimit ?? null,
        perUserUsageLimit: coupon.perUserUsageLimit ?? null,
        startsAt: coupon.startsAt ?? null,
        endsAt: coupon.endsAt ?? null,
      },
    });
  }
}

async function seedStorefrontContent() {
  await seedCategories();
  await seedCollections();
  await seedOccasions();
  await seedRecipients();
  const template = await seedPersonalizationTemplate();
  await seedProducts(template.id);
  await seedBanners();
  await seedPages();
  await seedBlogPosts();
}

async function main() {
  console.log("[seed] Starting idempotent Phase 7 development seed…");
  await seedRolesAndPermissions();
  await seedPhase7NotificationTemplates();
  await seedInvoiceSequence();
  await seedOptionalAdmin();
  await seedOptionalCustomer();
  await seedStorefrontContent();
  await seedSiteSettings();
  await seedPhase7SiteSettings();
  await seedDevCoupons();
  console.log("[seed] Completed successfully.");
}

main()
  .catch((error) => {
    console.error("[seed] Failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
