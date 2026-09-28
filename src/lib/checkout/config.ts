/** Checkout / order / payment configuration (env overrides optional). */

export const CHECKOUT_CURRENCY = "INR";

/** Catalogue prices are tax-exclusive; GST is calculated on top. */
export const TAX_POLICY = "TAX_EXCLUSIVE" as const;

export const SETTING_SELLER_GST_STATE = "seller.gst_state";
export const SETTING_SHIPPING_FLAT_INR = "shipping.flat_charge_inr";
export const SETTING_SHIPPING_FREE_THRESHOLD_INR = "shipping.free_threshold_inr";
export const SETTING_SHIPPING_PIN_DENY_LIST = "shipping.pin_deny_list";
export const SETTING_SHIPPING_TAXABLE = "shipping.taxable";

export const SETTING_COD_ENABLED = "cod.enabled";
export const SETTING_COD_MIN_ORDER_INR = "cod.min_order_inr";
export const SETTING_COD_MAX_ORDER_INR = "cod.max_order_inr";
export const SETTING_COD_SURCHARGE_INR = "cod.surcharge_inr";
export const SETTING_COD_PIN_DENY_LIST = "cod.pin_deny_list";
export const SETTING_COD_ALLOW_PERSONALIZED = "cod.allow_personalized";

export const DEFAULT_SHIPPING_FLAT_INR = "79.00";
export const DEFAULT_COD_SURCHARGE_INR = "40.00";

/** Fixed amount collected online for Cash on Delivery. Customer cannot change this. */
export const COD_ADVANCE_INR = "50.00";

/** Soft hold while Razorpay checkout is in progress. */
export const INVENTORY_RESERVATION_TTL_MINUTES = Number(
  process.env.INVENTORY_RESERVATION_TTL_MINUTES ?? "15",
);

export const COUPON_RESERVATION_TTL_MINUTES = Number(
  process.env.COUPON_RESERVATION_TTL_MINUTES ?? "15",
);

export const CHECKOUT_ATTEMPT_TTL_MINUTES = Number(
  process.env.CHECKOUT_ATTEMPT_TTL_MINUTES ?? "30",
);

export const GUEST_ORDER_ACCESS_COOKIE = "ag_guest_order";
export const GUEST_ORDER_ACCESS_MAX_AGE_SECONDS = 60 * 60 * 24 * 90; // 90 days

export const CHECKOUT_IDEMPOTENCY_KEY_MIN_LENGTH = 16;
export const CHECKOUT_IDEMPOTENCY_KEY_MAX_LENGTH = 80;

export const ORDER_NUMBER_PREFIX = "AG";
