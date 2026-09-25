import { z } from "zod";

const contentStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED", "SCHEDULED"]);

const safeHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => {
      if (!v) return true;
      const lower = v.toLowerCase();
      if (lower.startsWith("javascript:") || lower.startsWith("data:")) return false;
      return v.startsWith("/") || /^https?:\/\//i.test(v);
    },
    { message: "URL must be http(s) or a site path — javascript: links are not allowed." },
  );

const optionalSafeUrl = z
  .string()
  .optional()
  .transform((v) => (v?.trim() ? v.trim() : ""))
  .pipe(
    z
      .string()
      .refine((v) => v === "" || safeHttpUrl.safeParse(v).success, {
        message: "Invalid URL.",
      })
      .transform((v) => (v || null)),
  );

export const PUBLIC_SETTING_KEYS = [
  "announcement_text",
  "support_email",
  "support_mobile",
  "business_hours",
  "social_instagram",
  "social_facebook",
  "social_youtube",
  "social_pinterest",
  "footer_text",
  "public_address",
  "default_seo_title",
  "default_seo_description",
  "homepage_show_bestsellers",
] as const;

export type PublicSettingKey = (typeof PUBLIC_SETTING_KEYS)[number];

export const bannerFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(180),
  subtitle: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 255, "Max 255 characters."),
  desktopImageUrl: optionalSafeUrl,
  mobileImageUrl: optionalSafeUrl,
  ctaLabel: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 80, "Max 80 characters."),
  ctaUrl: optionalSafeUrl,
  status: contentStatusSchema.default("DRAFT"),
  sortOrder: z.coerce.number().int().default(0),
  startsAt: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? new Date(v) : null))
    .refine((d) => d === null || !Number.isNaN(d.getTime()), "Invalid start date."),
  endsAt: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? new Date(v) : null))
    .refine((d) => d === null || !Number.isNaN(d.getTime()), "Invalid end date."),
});

export const pageFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  slug: z
    .string()
    .trim()
    .max(220)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  content: z.string().trim().min(1, "Content is required."),
  status: contentStatusSchema.default("DRAFT"),
  seoTitle: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 180, "Max 180 characters."),
  seoDescription: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 320, "Max 320 characters."),
});

export const blogFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(220),
  slug: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  excerpt: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 500, "Max 500 characters."),
  content: z.string().trim().min(1, "Content is required."),
  featuredImage: optionalSafeUrl,
  status: contentStatusSchema.default("DRAFT"),
  seoTitle: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 180, "Max 180 characters."),
  seoDescription: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 320, "Max 320 characters."),
});

export const publicSettingsSchema = z.object(
  Object.fromEntries(
    PUBLIC_SETTING_KEYS.map((key) => [key, z.string().max(10_000).default("")]),
  ) as Record<PublicSettingKey, z.ZodDefault<z.ZodString>>,
);

export function parseBannerForm(formData: FormData) {
  return bannerFormSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle") ?? "",
    desktopImageUrl: formData.get("desktopImageUrl") ?? "",
    mobileImageUrl: formData.get("mobileImageUrl") ?? "",
    ctaLabel: formData.get("ctaLabel") ?? "",
    ctaUrl: formData.get("ctaUrl") ?? "",
    status: formData.get("status") ?? "DRAFT",
    sortOrder: formData.get("sortOrder") ?? "0",
    startsAt: formData.get("startsAt") ?? "",
    endsAt: formData.get("endsAt") ?? "",
  });
}

export function parsePageForm(formData: FormData) {
  return pageFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? "",
    content: formData.get("content"),
    status: formData.get("status") ?? "DRAFT",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
  });
}

export function parseBlogForm(formData: FormData) {
  return blogFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? "",
    excerpt: formData.get("excerpt") ?? "",
    content: formData.get("content"),
    featuredImage: formData.get("featuredImage") ?? "",
    status: formData.get("status") ?? "DRAFT",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
  });
}

export function parsePublicSettingsForm(formData: FormData) {
  const data = Object.fromEntries(
    PUBLIC_SETTING_KEYS.map((key) => [key, formData.get(key) ?? ""]),
  );
  return publicSettingsSchema.safeParse(data);
}

export function publishedTimestampForStatus(
  status: z.infer<typeof contentStatusSchema>,
  existing: Date | null,
): Date | null {
  if (status === "PUBLISHED") {
    return existing ?? new Date();
  }
  return status === "DRAFT" || status === "ARCHIVED" ? null : existing;
}
