import { z } from "zod";
import type { AddressType } from "@prisma/client";
import { normalizeMobile } from "@/lib/auth/normalize";

const pinCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code.");

const optionalTrimmed = (max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined))
    .refine((v) => v === undefined || v.length <= max, `Must be at most ${max} characters.`);

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  mobile: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : ""))
    .superRefine((value, ctx) => {
      if (!value) return;
      const normalized = normalizeMobile(value);
      if (normalized.length !== 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid 10-digit mobile number.",
        });
      }
    }),
});

export const addressTypeSchema = z.enum(["SHIPPING", "BILLING", "BOTH"]);

export const addressFormSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(150),
  mobile: z
    .string()
    .trim()
    .min(1, "Mobile is required.")
    .superRefine((value, ctx) => {
      const normalized = normalizeMobile(value);
      if (normalized.length !== 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid 10-digit mobile number.",
        });
      }
    }),
  line1: z.string().trim().min(1, "Address line 1 is required.").max(255),
  line2: optionalTrimmed(255),
  landmark: optionalTrimmed(255),
  city: z.string().trim().min(1, "City is required.").max(100),
  district: optionalTrimmed(100),
  state: z.string().trim().min(1, "State is required.").max(100),
  pinCode: pinCodeSchema,
  type: addressTypeSchema,
  isDefaultShipping: z.boolean(),
  isDefaultBilling: z.boolean(),
});

export const addressIdSchema = z.object({
  addressId: z.string().trim().min(1, "Address is required."),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddressFormInput = z.infer<typeof addressFormSchema>;

export function parseUpdateProfile(formData: FormData) {
  return updateProfileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    mobile: formData.get("mobile") ?? "",
  });
}

export function parseAddressForm(formData: FormData) {
  return addressFormSchema.safeParse({
    fullName: formData.get("fullName"),
    mobile: formData.get("mobile"),
    line1: formData.get("line1"),
    line2: formData.get("line2") ?? "",
    landmark: formData.get("landmark") ?? "",
    city: formData.get("city"),
    district: formData.get("district") ?? "",
    state: formData.get("state"),
    pinCode: formData.get("pinCode"),
    type: formData.get("type") ?? "SHIPPING",
    isDefaultShipping:
      formData.get("isDefaultShipping") === "on" ||
      formData.get("isDefaultShipping") === "true",
    isDefaultBilling:
      formData.get("isDefaultBilling") === "on" ||
      formData.get("isDefaultBilling") === "true",
  });
}

export function parseAddressId(formData: FormData) {
  return addressIdSchema.safeParse({
    addressId: formData.get("addressId"),
  });
}

export function toAddressType(value: string): AddressType {
  if (value === "BILLING" || value === "BOTH") return value;
  return "SHIPPING";
}
