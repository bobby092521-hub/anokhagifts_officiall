import { z } from "zod";

const moneyString = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount (e.g. 99.00)");

export const personalizationTemplateDraftSchema = z.object({
  id: z.string().cuid().optional(),
  familyCode: z
    .string()
    .trim()
    .min(2, "Family code is required")
    .max(80)
    .regex(/^[A-Za-z0-9_]+$/, "Use letters, numbers, and underscores only"),
  name: z.string().trim().min(2, "Name is required").max(150),
  description: z.string().trim().max(5000).optional().nullable(),
  previewWidth: z.coerce.number().int().min(100).max(4000),
  previewHeight: z.coerce.number().int().min(100).max(4000),
  personalizationCharge: moneyString,
  canvasConfigJson: z
    .string()
    .trim()
    .min(2, "Canvas JSON is required")
    .refine((raw) => {
      try {
        JSON.parse(raw);
        return true;
      } catch {
        return false;
      }
    }, "Canvas config must be valid JSON"),
});

export function parsePersonalizationTemplateDraft(formData: FormData) {
  return personalizationTemplateDraftSchema.safeParse({
    id: String(formData.get("id") ?? "").trim() || undefined,
    familyCode: formData.get("familyCode"),
    name: formData.get("name"),
    description: formData.get("description"),
    previewWidth: formData.get("previewWidth"),
    previewHeight: formData.get("previewHeight"),
    personalizationCharge: formData.get("personalizationCharge"),
    canvasConfigJson: formData.get("canvasConfigJson"),
  });
}

export const templateIdSchema = z.object({
  id: z.string().cuid(),
});
