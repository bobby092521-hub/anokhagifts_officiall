/** Cart / personalization configuration (env overrides optional). */

export const CART_CURRENCY = "INR";

export const GUEST_CART_COOKIE = "ag_guest_cart";
export const GUEST_CART_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const CUSTOMER_CART_MAX_AGE_DAYS = 90;
export const GUEST_CART_MAX_AGE_DAYS = 30;
export const TEMP_UPLOAD_MAX_AGE_HOURS = 48;

export const MAX_CART_LINE_QUANTITY = 20;
export const MAX_GIFT_MESSAGE_LENGTH = 500;
export const GIFT_WRAP_SETTING_KEY = "gift_wrap_charge_inr";
export const DEFAULT_GIFT_WRAP_CHARGE = "49.00";

export const PREVIEW_APPROVAL_ACK_VERSION = "v1";
export const PREVIEW_APPROVAL_TEXT =
  "I have checked the spelling, image placement and personalization details shown in this preview.";

export const PRICE_FRESHNESS_MS = 1000 * 60 * 15; // 15 minutes

/** Mark ACTIVE carts ABANDONED after this many days without activity (lifecycle job). */
export const CART_ABANDON_AFTER_DAYS = Number(process.env.CART_ABANDON_AFTER_DAYS ?? "14");

export const CART_LIFECYCLE_BATCH_SIZE = Number(process.env.CART_LIFECYCLE_BATCH_SIZE ?? "100");
