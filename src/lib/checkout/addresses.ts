import "server-only";

import { prisma } from "@/lib/db/prisma";
import {
  normalizeEmail,
  normalizeMobile,
  validateEmail,
  validateIndianMobile,
  validateIndianPin,
  resolveIndianState,
} from "@/lib/checkout/india";

export type AddressSnapshot = {
  fullName: string;
  mobile: string;
  email?: string | null;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  district?: string | null;
  state: string;
  stateCode: string;
  country: string;
  pinCode: string;
  gstin?: string | null;
};

export type AddressInput = {
  fullName: string;
  mobile: string;
  email?: string | null;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  district?: string | null;
  state: string;
  country?: string;
  pinCode: string;
  gstin?: string | null;
};

export type AddressValidationResult =
  | { ok: true; snapshot: AddressSnapshot }
  | { ok: false; errors: string[] };

function cleanText(value: string | null | undefined, max: number): string | null {
  if (value == null) return null;
  const cleaned = value
    .normalize("NFC")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
  if (!cleaned) return null;
  return cleaned.slice(0, max);
}

export function addressFieldErrors(
  prefix: "shipping" | "billing",
  input: AddressInput,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const key = (suffix: string) => `${prefix}${suffix}`;

  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) {
    errors[key("FullName")] = "Enter a full name.";
  }

  const mobileResult = validateIndianMobile(input.mobile ?? "");
  if (!mobileResult.ok) errors[key("Mobile")] = mobileResult.error;

  const line1 = cleanText(input.line1, 255);
  if (!line1) errors[key("Line1")] = "Enter address line 1.";

  const city = cleanText(input.city, 100);
  if (!city) errors[key("City")] = "Enter a city.";

  const stateResult = resolveIndianState(input.state ?? "");
  if (!stateResult.ok) errors[key("State")] = stateResult.error;

  const pinResult = validateIndianPin(input.pinCode ?? "");
  if (!pinResult.ok) errors[key("PinCode")] = pinResult.error;

  return errors;
}

export function validateAddressSnapshot(input: AddressInput): AddressValidationResult {
  const errors: string[] = [];
  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) errors.push("Full name is required.");

  const mobileResult = validateIndianMobile(input.mobile ?? "");
  if (!mobileResult.ok) errors.push(mobileResult.error);

  let email: string | null = null;
  if (input.email?.trim()) {
    const emailResult = validateEmail(input.email);
    if (!emailResult.ok) errors.push(emailResult.error);
    else email = emailResult.email;
  }

  const line1 = cleanText(input.line1, 255);
  if (!line1) errors.push("Address line 1 is required.");

  const city = cleanText(input.city, 100);
  if (!city) errors.push("City is required.");

  const stateResult = resolveIndianState(input.state ?? "");
  if (!stateResult.ok) errors.push(stateResult.error);

  const pinResult = validateIndianPin(input.pinCode ?? "");
  if (!pinResult.ok) errors.push(pinResult.error);

  const country = (cleanText(input.country, 2) ?? "IN").toUpperCase();
  if (country !== "IN") errors.push("Only India (IN) shipping is supported.");

  const gstin = cleanText(input.gstin, 20);
  if (gstin && !/^[0-9A-Z]{15}$/i.test(gstin)) {
    errors.push("GSTIN must be 15 alphanumeric characters when provided.");
  }

  if (errors.length > 0 || !fullName || !mobileResult.ok || !line1 || !city || !stateResult.ok || !pinResult.ok) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    snapshot: {
      fullName,
      mobile: mobileResult.mobile,
      email,
      line1,
      line2: cleanText(input.line2, 255),
      landmark: cleanText(input.landmark, 255),
      city,
      district: cleanText(input.district, 100),
      state: stateResult.state.name,
      stateCode: stateResult.state.code,
      country: "IN",
      pinCode: pinResult.pin,
      gstin: gstin ? gstin.toUpperCase() : null,
    },
  };
}

export function billingSameAsShipping(shipping: AddressSnapshot): AddressSnapshot {
  return { ...shipping };
}

/** Load a saved Address only if it belongs to the given user. */
export async function loadOwnedAddressSnapshot(
  addressId: string,
  userId: string,
): Promise<AddressValidationResult> {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) {
    return { ok: false, errors: ["Saved address not found for this account."] };
  }
  return validateAddressSnapshot({
    fullName: address.fullName,
    mobile: address.mobile,
    line1: address.line1,
    line2: address.line2,
    landmark: address.landmark,
    city: address.city,
    district: address.district,
    state: address.state,
    country: address.country,
    pinCode: address.pinCode,
    gstin: address.gstin,
  });
}

export function normalizeContact(input: {
  name: string;
  email?: string | null;
  mobile: string;
}): { ok: true; name: string; email: string | null; mobile: string } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const name = cleanText(input.name, 200);
  if (!name || name.length < 2) errors.push("Customer name is required.");

  const mobileResult = validateIndianMobile(input.mobile ?? "");
  if (!mobileResult.ok) errors.push(mobileResult.error);

  let email: string | null = null;
  if (input.email?.trim()) {
    const emailResult = validateEmail(input.email);
    if (!emailResult.ok) errors.push(emailResult.error);
    else email = emailResult.email;
  } else {
    errors.push("Email is required for order confirmation.");
  }

  if (errors.length || !name || !mobileResult.ok || !email) {
    return { ok: false, errors };
  }
  return { ok: true, name, email, mobile: mobileResult.mobile };
}

export { normalizeEmail, normalizeMobile };
