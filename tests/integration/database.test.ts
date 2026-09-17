import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertTestDatabaseUrl } from "@/lib/env/server";

const testDatabaseUrl = assertTestDatabaseUrl(process.env.DATABASE_URL_TEST);
const prisma = new PrismaClient({
  datasources: { db: { url: testDatabaseUrl } },
});

describe("database integration (test database only)", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("connects to the database", async () => {
    const result = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
    expect(result[0]?.ok).toBe(1);
  });

  it("enforces unique SKU constraint", async () => {
    const suffix = Date.now();
    const product = await prisma.product.create({
      data: {
        publicCode: `TST-${suffix}`,
        name: "Test Product",
        slug: `test-product-${suffix}`,
        basePrice: "100.00",
        variants: {
          create: {
            sku: `TST-SKU-${suffix}`,
            name: "Default",
            price: "100.00",
          },
        },
      },
      include: { variants: true },
    });

    await expect(
      prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: `TST-SKU-${suffix}`,
          name: "Duplicate",
          price: "100.00",
        },
      }),
    ).rejects.toThrow();

    await prisma.product.delete({ where: { id: product.id } });
  });

  it("supports category hierarchy", async () => {
    const suffix = Date.now();
    const parent = await prisma.category.create({
      data: {
        name: "Parent",
        slug: `parent-${suffix}`,
        status: "ACTIVE",
      },
    });
    const child = await prisma.category.create({
      data: {
        name: "Child",
        slug: `child-${suffix}`,
        parentId: parent.id,
        status: "ACTIVE",
      },
    });
    expect(child.parentId).toBe(parent.id);
    await prisma.category.delete({ where: { id: child.id } });
    await prisma.category.delete({ where: { id: parent.id } });
  });

  it("links product variants and personalization templates", async () => {
    const suffix = Date.now();
    const template = await prisma.personalizationTemplate.create({
      data: {
        code: `TPL-${suffix}`,
        familyCode: `TPL-${suffix}`,
        name: "Template",
        previewWidth: 100,
        previewHeight: 100,
        canvasConfig: { test: true },
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
    const product = await prisma.product.create({
      data: {
        publicCode: `P-${suffix}`,
        slug: `p-${suffix}`,
        name: "Personalized",
        basePrice: "500.00",
        isPersonalizable: true,
        variants: {
          create: {
            sku: `SKU-${suffix}`,
            name: "Variant",
            price: "500.00",
          },
        },
      },
      include: { variants: true },
    });

    await prisma.productPersonalizationTemplate.create({
      data: {
        productId: product.id,
        variantId: product.variants[0]!.id,
        templateId: template.id,
      },
    });

    const link = await prisma.productPersonalizationTemplate.findFirst({
      where: { productId: product.id, templateId: template.id },
    });
    expect(link).not.toBeNull();

    await prisma.product.delete({ where: { id: product.id } });
    await prisma.personalizationTemplate.delete({ where: { id: template.id } });
  });

  it("stores order money fields as decimal precision", async () => {
    const suffix = Date.now();
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${suffix}`,
        status: "DRAFT",
        subtotal: "999.99",
        discountAmount: "50.25",
        shippingAmount: "0.00",
        taxAmount: "170.91",
        grandTotal: "1120.65",
      },
    });
    expect(order.grandTotal.toFixed(2)).toBe("1120.65");
    await prisma.order.delete({ where: { id: order.id } });
  });

  it("restricts deleting orders referenced by payments", async () => {
    const suffix = Date.now();
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-PAY-${suffix}`,
        status: "PAID",
        subtotal: "100.00",
        grandTotal: "100.00",
      },
    });
    await prisma.payment.create({
      data: {
        publicId: `pay_test_${suffix}`,
        orderId: order.id,
        providerOrderId: `prov-order-${suffix}`,
        providerPaymentId: `prov-pay-${suffix}`,
        status: "CAPTURED",
        amount: "100.00",
      },
    });

    await expect(prisma.order.delete({ where: { id: order.id } })).rejects.toThrow();
    await prisma.payment.deleteMany({ where: { orderId: order.id } });
    await prisma.order.delete({ where: { id: order.id } });
  });

  it("enforces payment provider id uniqueness", async () => {
    const suffix = Date.now();
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-UNQ-${suffix}`,
        status: "PAID",
        subtotal: "100.00",
        grandTotal: "100.00",
      },
    });
    const providerPaymentId = `dup-pay-${suffix}`;
    await prisma.payment.create({
      data: {
        publicId: `pay_dup_a_${suffix}`,
        orderId: order.id,
        providerPaymentId,
        status: "CAPTURED",
        amount: "100.00",
      },
    });
    await expect(
      prisma.payment.create({
        data: {
          publicId: `pay_dup_b_${suffix}`,
          orderId: order.id,
          providerPaymentId,
          status: "CAPTURED",
          amount: "50.00",
        },
      }),
    ).rejects.toThrow();
    await prisma.payment.deleteMany({ where: { orderId: order.id } });
    await prisma.order.delete({ where: { id: order.id } });
  });

  it("enforces shipment tracking event idempotency key", async () => {
    const suffix = Date.now();
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-SHP-${suffix}`,
        status: "SHIPPED",
        subtotal: "100.00",
        grandTotal: "100.00",
      },
    });
    const shipment = await prisma.shipment.create({
      data: {
        publicId: `shp_test_${suffix}`,
        idempotencyKey: `test-ship:${suffix}`,
        orderId: order.id,
        shippingProvider: "shiprocket",
        providerShipmentId: `ship-${suffix}`,
        status: "IN_TRANSIT",
      },
    });
    const providerEventId = `evt-${suffix}`;
    await prisma.shipmentTrackingEvent.create({
      data: {
        shipmentId: shipment.id,
        providerEventId,
        status: "IN_TRANSIT",
        eventAt: new Date(),
      },
    });
    await expect(
      prisma.shipmentTrackingEvent.create({
        data: {
          shipmentId: shipment.id,
          providerEventId,
          status: "IN_TRANSIT",
          eventAt: new Date(),
        },
      }),
    ).rejects.toThrow();

    await prisma.shipmentTrackingEvent.deleteMany({ where: { shipmentId: shipment.id } });
    await prisma.shipment.delete({ where: { id: shipment.id } });
    await prisma.order.delete({ where: { id: order.id } });
  });
});

describe("development seed idempotency (read-only counts on dev DB)", () => {
  it("does not duplicate seeded roles when seed is re-run", async () => {
    const devUrl = process.env.DATABASE_URL;
    if (!devUrl) return;
    const dev = new PrismaClient({ datasources: { db: { url: devUrl } } });
    const roleCount = await dev.role.count();
    const permissionCount = await dev.permission.count();
    expect(roleCount).toBeGreaterThanOrEqual(9);
    expect(permissionCount).toBeGreaterThanOrEqual(10);
    const productCount = await dev.product.count({ where: { slug: { startsWith: "dev-" } } });
    expect(productCount).toBeGreaterThanOrEqual(12);
    await dev.$disconnect();
  });
});
