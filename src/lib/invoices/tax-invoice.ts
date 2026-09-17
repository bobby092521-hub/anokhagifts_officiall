import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { hashPricing, roundMoney, serializeMoney, toDecimal } from "@/lib/checkout/money";
import { BRAND } from "@/lib/brand";

const INVOICE_SERIES_PREFIX = "AG-FY";

/** COD tax invoice policy: issue when order reached CONFIRMED (unpaid collection). */
export const COD_INVOICE_ELIGIBLE_ORDER_STATUSES = ["CONFIRMED", "PAID", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "SHIPPED", "DELIVERED"] as const;

function indianFinancialYearLabel(date = new Date()): string {
  const month = date.getUTCMonth();
  const year = date.getUTCFullYear();
  const fyStart = month >= 3 ? year : year - 1;
  const fyEnd = fyStart + 1;
  const short = (y: number) => String(y).slice(-2);
  return `${short(fyStart)}${short(fyEnd)}`;
}

export async function allocateInvoiceNumber(db: typeof prisma = prisma): Promise<string> {
  const series = `${INVOICE_SERIES_PREFIX}${indianFinancialYearLabel()}`;

  const seq = await db.$transaction(async (tx) => {
    return tx.invoiceSequence.upsert({
      where: { series },
      create: { series, nextValue: 1 },
      update: { nextValue: { increment: 1 } },
    });
  });

  const seqNum = seq.nextValue;
  return `${series}/${String(seqNum).padStart(6, "0")}`;
}

function buildInvoiceSnapshot(order: {
  orderNumber: string;
  currency: string;
  subtotal: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  shippingAmount: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  grandTotal: Prisma.Decimal;
  taxBreakdown: Prisma.JsonValue;
  billingAddressSnapshot: Prisma.JsonValue;
  shippingAddressSnapshot: Prisma.JsonValue;
  customerNameSnapshot: string | null;
  customerEmailSnapshot: string | null;
  placedAt: Date | null;
  items: Array<{
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
    lineTotal: Prisma.Decimal;
    taxAmount: Prisma.Decimal;
    hsnCodeSnapshot: string | null;
  }>;
}) {
  return {
    seller: { name: BRAND.name, siteUrl: BRAND.siteUrl },
    orderNumber: order.orderNumber,
    issuedFor: order.customerNameSnapshot,
    email: order.customerEmailSnapshot,
    placedAt: order.placedAt?.toISOString() ?? null,
    currency: order.currency,
    totals: {
      subtotal: serializeMoney(order.subtotal),
      discount: serializeMoney(order.discountAmount),
      shipping: serializeMoney(order.shippingAmount),
      tax: serializeMoney(order.taxAmount),
      grandTotal: serializeMoney(order.grandTotal),
    },
    taxBreakdown: order.taxBreakdown,
    billingAddress: order.billingAddressSnapshot,
    shippingAddress: order.shippingAddressSnapshot,
    lines: order.items.map((i) => ({
      description: i.productName,
      sku: i.sku,
      hsn: i.hsnCodeSnapshot,
      qty: i.quantity,
      unitPrice: serializeMoney(i.unitPrice),
      tax: serializeMoney(i.taxAmount),
      lineTotal: serializeMoney(i.lineTotal),
    })),
  };
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildMinimalPdf(lines: string[]): Buffer {
  const content = lines.map((l) => `(${escapePdfText(l)}) Tj T* `).join("\n");
  const stream = `BT /F1 10 Tf 14 TL 50 750 Td ${content} ET`;
  const streamLen = Buffer.byteLength(stream, "utf8");

  const objects = [
    "1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj",
    "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj",
    "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj",
    `4 0 obj<< /Length ${streamLen} >>stream\n${stream}\nendstream\nendobj`,
    "5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${obj}\n`;
  }

  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

async function persistInvoicePdf(invoiceNumber: string, pdf: Buffer): Promise<string> {
  const dir = path.join(process.cwd(), ".data", "invoices");
  await mkdir(dir, { recursive: true });
  const fileName = `${invoiceNumber.replace(/\//g, "_")}.pdf`;
  const fullPath = path.join(dir, fileName);
  await writeFile(fullPath, pdf);
  return `.data/invoices/${fileName}`;
}

export async function generateTaxInvoice(
  orderId: string,
  actorId?: string | null,
): Promise<{ invoiceId: string; invoiceNumber: string; storageKey: string | null }> {
  const existing = await prisma.taxInvoice.findFirst({
    where: { orderId, status: "ISSUED" },
  });
  if (existing) {
    return {
      invoiceId: existing.id,
      invoiceNumber: existing.invoiceNumber,
      storageKey: existing.storageKey,
    };
  }

  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  const payment = order.payments[0];
  const isCod = payment?.method === "COD";
  const onlinePaid = payment?.status === "CAPTURED";
  const codOk =
    isCod &&
    (COD_INVOICE_ELIGIBLE_ORDER_STATUSES as readonly string[]).includes(order.status);

  if (!onlinePaid && !codOk) {
    throw new Error("Order is not eligible for tax invoice (payment/status gate).");
  }

  const snapshot = buildInvoiceSnapshot(order);
  const snapshotHash = hashPricing(snapshot);

  const invoiceNumber = await allocateInvoiceNumber();
  const pdfLines = [
    `${BRAND.name} — Tax Invoice`,
    `Invoice: ${invoiceNumber}`,
    `Order: ${order.orderNumber}`,
    `Total: ${roundMoney(toDecimal(order.grandTotal)).toFixed(2)} ${order.currency}`,
    ...order.items.map(
      (i) =>
        `${i.productName} x${i.quantity} @ ${roundMoney(toDecimal(i.unitPrice)).toFixed(2)} = ${roundMoney(toDecimal(i.lineTotal)).toFixed(2)}`,
    ),
  ];
  const pdfBytes = buildMinimalPdf(pdfLines);
  const storageKey = await persistInvoicePdf(invoiceNumber, pdfBytes);

  const row = await prisma.taxInvoice.create({
    data: {
      invoiceNumber,
      orderId: order.id,
      status: "ISSUED",
      currency: order.currency,
      grandTotal: order.grandTotal,
      snapshot: snapshot as Prisma.InputJsonValue,
      snapshotHash,
      storageKey,
      generatedById: actorId ?? null,
    },
  });

  await auditCheckoutEvent({
    actorId,
    entityType: "TaxInvoice",
    entityId: row.id,
    event: "tax_invoice_issued",
    metadata: { invoiceNumber, orderId },
  });

  return { invoiceId: row.id, invoiceNumber, storageKey };
}
