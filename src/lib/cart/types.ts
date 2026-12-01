export type CartActionResult =
  | { ok: true; cartId: string; message?: string; priceChanged?: boolean }
  | { ok: false; error: string };

export type AddToCartInput = {
  productId: string;
  variantId: string;
  quantity?: number;
  giftWrapping?: boolean;
  giftMessage?: string | null;
  templateId?: string | null;
  personalizationData?: Record<string, unknown> | null;
  previewPublicId?: string | null;
  previewApproved?: boolean;
};
