export const BRAND = {
  name: "Anokha Gifts",
  tagline: "Thoughtful Gifts • Happy Moments",
  siteUrl: "https://anokhagifts.netlify.app",
  supportEmail: "anokhagifts1@gmail.com",
  supportMobile: "+918750416130",
  /** Digits only, used for wa.me links. */
  whatsappNumber: "918750416130",
} as const;

/** Public support settings used as site-wide defaults / overrides. */
export const DEFAULT_SUPPORT_SETTINGS = {
  support_email: BRAND.supportEmail,
  support_mobile: BRAND.supportMobile,
  "support.whatsapp": `+${BRAND.whatsappNumber}`,
} as const;

export const COLORS = {
  brandBlue: "#0736A4",
  brandEmerald: "#006C5C",
  brandGold: "#D78A08",
  brandPurple: "#6823A3",
  warmIvory: "#FFF9ED",
  charcoal: "#20242C",
  softBorder: "#E8DEC8",
  success: "#0F7B4B",
  warning: "#C47A00",
  error: "#C0352B",
  muted: "#5C6470",
  surface: "#FFFFFF",
  surfaceSoft: "#FFF6E8",
  surfaceDeep: "#071F4D",
} as const;
