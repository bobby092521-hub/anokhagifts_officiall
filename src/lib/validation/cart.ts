import { z } from "zod";
import { MAX_CART_LINE_QUANTITY, MAX_GIFT_MESSAGE_LENGTH } from "@/lib/cart/config";

const cuidLike = z.string().min(1).max(64);

export const addToCartSchema = z.object({
  productId: cuidLike,
  variantId: cuidLike,
  quantity: z.coerce.number().int().min(1).max(MAX_CART_LINE_QUANTITY).optional(),
  giftWrapping: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.literal("")])
    .optional()
    .transform((v) => v === "on" || v === "true" || v === "1"),
  giftMessage: z
    .string()
    .max(MAX_GIFT_MESSAGE_LENGTH)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  templateId: cuidLike.optional(),
  previewPublicId: z.string().max(64).optional(),
  previewApproved: z
    .union([z.literal("on"), z.literal("true"), z.literal("1")])
    .optional()
    .transform((v) => v === "on" || v === "true" || v === "1"),
  personalizationJson: z.string().optional(),
});

export const cartItemIdSchema = z.object({
  itemId: cuidLike,
});

export const updateQuantitySchema = cartItemIdSchema.extend({
  quantity: z.coerce.number().int().min(1).max(MAX_CART_LINE_QUANTITY),
});

export const updateGiftSchema = cartItemIdSchema.extend({
  giftWrapping: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.literal("")])
    .transform((v) => v === "on" || v === "true" || v === "1"),
  giftMessage: z
    .string()
    .max(MAX_GIFT_MESSAGE_LENGTH)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
});

export const wishlistAddSchema = z.object({
  productId: cuidLike,
  variantId: cuidLike.optional(),
});

export const wishlistItemIdSchema = z.object({
  itemId: cuidLike,
});

export const generatePreviewSchema = z.object({
  productId: cuidLike,
  variantId: cuidLike,
  templateId: cuidLike,
  personalizationJson: z.string().min(2, "Personalization data is required."),
});

export function parsePersonalizationJson(raw: string | undefined): Record<string, unknown> {
  if (!raw?.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid personalization payload.");
    }
    return parsed as Record<string, unknown>;
  } catch {
    throw new Error("Invalid personalization payload.");
  }
}
