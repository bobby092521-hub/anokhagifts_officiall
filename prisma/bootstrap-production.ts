/**
 * Production bootstrap — roles, permissions, templates, optional Super Admin.
 * Does NOT create development catalogue, test users, coupons, or mock commerce data.
 *
 * Usage:
 *   NODE_ENV=production npx tsx prisma/bootstrap-production.ts
 *
 * Optional Super Admin (never overwrites existing user):
 *   PRODUCTION_ADMIN_EMAIL=
 *   PRODUCTION_ADMIN_PASSWORD=
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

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

const PERMISSIONS: Array<[string, string, string]> = [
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
  ["admin.dashboard.view", "admin", "View admin dashboard"],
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
  ["personalization.template.view", "personalization", "View templates"],
  ["personalization.template.create", "personalization", "Create templates"],
  ["personalization.template.update", "personalization", "Update templates"],
  ["personalization.template.publish", "personalization", "Publish templates"],
  ["personalization.template.retire", "personalization", "Retire templates"],
  ["personalization.preview.view", "personalization", "View previews"],
  ["order.view", "orders", "View orders"],
  ["order.cancel", "orders", "Cancel orders"],
  ["payment.view", "payments", "View payments"],
  ["payment.reconcile", "payments", "Reconcile payments"],
  ["production.view", "production", "View production"],
  ["production.assign", "production", "Assign production"],
  ["production.update", "production", "Update production"],
  ["production.quality_check", "production", "Quality check"],
  ["production.complete", "production", "Complete production"],
  ["fulfilment.view", "fulfilment", "View fulfilment"],
  ["fulfilment.manage", "fulfilment", "Manage fulfilment"],
  ["shipment.create", "shipments", "Create shipments"],
  ["shipment.assign_awb", "shipments", "Assign AWB"],
  ["shipment.generate_label", "shipments", "Generate label"],
  ["shipment.generate_manifest", "shipments", "Generate manifesto"],
  ["shipment.schedule_pickup", "shipments", "Schedule pickup"],
  ["shipment.cancel", "shipments", "Cancel shipment"],
  ["shipment.reconcile", "shipments", "Reconcile shipment"],
  ["refund.view", "payments", "View refunds"],
  ["refund.manage", "payments", "Manage refunds"],
  ["refund.reconcile", "payments", "Reconcile refunds"],
  ["invoice.view", "invoices", "View invoices"],
  ["invoice.generate", "invoices", "Generate invoices"],
  ["notification.view", "notifications", "View notifications"],
  ["notification.retry", "notifications", "Retry notifications"],
];

const NOTIFICATION_TEMPLATES: Array<[string, string, string]> = [
  ["order_confirmation", "Order confirmed — {{orderNumber}}", "Thank you. Your order {{orderNumber}} is confirmed."],
  ["payment_confirmation", "Payment received — {{orderNumber}}", "Payment for order {{orderNumber}} was received."],
  ["payment_pending", "Payment pending — {{orderNumber}}", "Payment for order {{orderNumber}} is pending."],
  ["cod_confirmation", "COD order confirmed — {{orderNumber}}", "Your COD order {{orderNumber}} is confirmed."],
  ["production_started", "Production started — {{orderNumber}}", "Production has started for order {{orderNumber}}."],
  ["production_completed", "Production complete — {{orderNumber}}", "Production is complete for order {{orderNumber}}."],
  ["order_packed", "Order packed — {{orderNumber}}", "Order {{orderNumber}} has been packed."],
  ["shipment_dispatch", "Order shipped — {{orderNumber}}", "Order {{orderNumber}} has been shipped."],
  ["out_for_delivery", "Out for delivery — {{orderNumber}}", "Order {{orderNumber}} is out for delivery."],
  ["delivered", "Delivered — {{orderNumber}}", "Order {{orderNumber}} was delivered."],
  ["cancellation_update", "Cancellation update — {{orderNumber}}", "Cancellation update for order {{orderNumber}}."],
  ["refund_update", "Refund update — {{orderNumber}}", "Refund update for order {{orderNumber}}."],
  ["invoice_available", "Invoice available — {{orderNumber}}", "Invoice is available for order {{orderNumber}}."],
];

async function grantAllToSuperAdmin() {
  const role = await prisma.role.findUniqueOrThrow({ where: { code: "SUPER_ADMIN" } });
  const permissions = await prisma.permission.findMany();
  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: role.id, permissionId: permission.id },
      },
      update: {},
      create: { roleId: role.id, permissionId: permission.id },
    });
  }
}

async function bootstrapAdmin() {
  const email = process.env.PRODUCTION_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.PRODUCTION_ADMIN_PASSWORD?.trim();
  if (!email || !password) {
    console.log("[bootstrap] Skipping Super Admin (PRODUCTION_ADMIN_EMAIL/PASSWORD not set)");
    return;
  }
  if (password.length < 12) {
    throw new Error("PRODUCTION_ADMIN_PASSWORD must be at least 12 characters");
  }

  const existing = await prisma.user.findUnique({ where: { emailNormalized: email } });
  if (existing) {
    console.log("[bootstrap] Super Admin already exists — not overwritten");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const superAdmin = await prisma.role.findUniqueOrThrow({ where: { code: "SUPER_ADMIN" } });
  const user = await prisma.user.create({
    data: {
      publicCustomerCode: `AG-ADMIN-${Date.now().toString(36).toUpperCase()}`,
      firstName: "Site",
      lastName: "Administrator",
      email,
      emailNormalized: email,
      passwordHash,
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
    },
  });

  await prisma.userRole.create({
    data: { userId: user.id, roleId: superAdmin.id },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "CREATE",
      entityType: "User",
      entityId: user.id,
      metadata: { event: "production_bootstrap_admin" },
    },
  });
  console.log("[bootstrap] Super Admin created for", email);
}

async function main() {
  console.log("[bootstrap] Starting production bootstrap…");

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

  await grantAllToSuperAdmin();

  for (const [code, subject, bodyText] of NOTIFICATION_TEMPLATES) {
    await prisma.notificationTemplate.upsert({
      where: { code },
      update: { subject, bodyText, channel: "EMAIL", isActive: true },
      create: { code, subject, bodyText, channel: "EMAIL", isActive: true, version: 1 },
    });
  }

  await prisma.invoiceSequence.upsert({
    where: { series: "AG" },
    update: {},
    create: { series: "AG", nextValue: 1 },
  });

  await bootstrapAdmin();
  console.log("[bootstrap] Completed successfully.");
}

main()
  .catch((err) => {
    console.error("[bootstrap] FAILED", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
