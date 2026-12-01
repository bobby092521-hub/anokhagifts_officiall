import { BRAND } from "@/lib/brand";

const WHATSAPP_NUMBER = BRAND.whatsappNumber;

function waMe(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppBuyUrl(input: {
  productName: string;
  variantName?: string | null;
  quantity: number;
  priceLabel?: string | null;
  productUrl?: string | null;
  needsPhotos?: boolean;
}): string {
  const lines = [
    "Hello Anokha Gifts,",
    "I want to buy this product:",
    "",
    `Product: ${input.productName}`,
  ];

  if (input.variantName?.trim()) {
    lines.push(`Option: ${input.variantName.trim()}`);
  }
  lines.push(`Quantity: ${input.quantity}`);
  if (input.priceLabel?.trim()) {
    lines.push(`Price: ${input.priceLabel.trim()}`);
  }
  if (input.productUrl?.trim()) {
    lines.push(`Link: ${input.productUrl.trim()}`);
  }
  if (input.needsPhotos) {
    lines.push("", "I will share my photos here on WhatsApp.");
  }
  lines.push("", "Please help me place the order.");

  return waMe(lines.join("\n"));
}

export function buildWhatsAppCartOrderUrl(input: {
  subtotalLabel: string;
  lines: Array<{
    name: string;
    variantName?: string | null;
    quantity: number;
    lineSubtotalLabel: string;
  }>;
}): string {
  const lines = [
    "Hello Anokha Gifts,",
    "I want to order these items from my cart:",
    "",
  ];

  input.lines.forEach((line, index) => {
    const option = line.variantName?.trim() ? ` (${line.variantName.trim()})` : "";
    lines.push(
      `${index + 1}. ${line.name}${option} × ${line.quantity} — ${line.lineSubtotalLabel}`,
    );
  });

  lines.push("", `Cart subtotal: ${input.subtotalLabel}`, "", "Please help me place the order.");
  return waMe(lines.join("\n"));
}
