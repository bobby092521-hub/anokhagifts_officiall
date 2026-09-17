"use server";

import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { requireCustomerSession } from "@/lib/auth/authorize";
import { normalizeMobile } from "@/lib/auth/normalize";
import { writeAuditLog } from "@/lib/auth/audit";
import { prisma } from "@/lib/db/prisma";
import {
  parseAddressForm,
  parseAddressId,
  parseUpdateProfile,
  toAddressType,
} from "@/lib/validation/account";

export type AccountActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

function fieldErrorsFromZod(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

async function syncDefaultFlags(
  userId: string,
  addressId: string,
  flags: { isDefaultShipping: boolean; isDefaultBilling: boolean },
) {
  await prisma.$transaction(async (tx) => {
    if (flags.isDefaultShipping) {
      await tx.address.updateMany({
        where: { userId, isDefaultShipping: true, id: { not: addressId } },
        data: { isDefaultShipping: false },
      });
    }
    if (flags.isDefaultBilling) {
      await tx.address.updateMany({
        where: { userId, isDefaultBilling: true, id: { not: addressId } },
        data: { isDefaultBilling: false },
      });
    }
  });
}

export async function updateProfileAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const session = await requireCustomerSession();
  const parsed = parseUpdateProfile(formData);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const { firstName, lastName, mobile } = parsed.data;
  const mobileNormalized = mobile ? normalizeMobile(mobile) : null;
  if (mobileNormalized && mobileNormalized.length !== 10) {
    return { fieldErrors: { mobile: "Enter a valid 10-digit mobile number." } };
  }

  if (mobileNormalized) {
    const clash = await prisma.user.findFirst({
      where: {
        mobileNormalized,
        deletedAt: null,
        id: { not: session.userId },
      },
      select: { id: true },
    });
    if (clash) {
      return { fieldErrors: { mobile: "This mobile number is already in use." } };
    }
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: {
      firstName,
      lastName,
      mobile: mobile || null,
      mobileNormalized,
    },
  });

  await writeAuditLog({
    actorId: session.userId,
    action: "UPDATE",
    entityType: "User",
    entityId: session.userId,
    metadata: { scope: "profile" },
  });

  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { ok: true, message: "Profile updated." };
}

export async function createAddressAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const session = await requireCustomerSession();
  const parsed = parseAddressForm(formData);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const data = parsed.data;
  const mobileNormalized = normalizeMobile(data.mobile);

  const created = await prisma.address.create({
    data: {
      userId: session.userId,
      type: toAddressType(data.type),
      fullName: data.fullName,
      mobile: mobileNormalized,
      line1: data.line1,
      line2: data.line2 ?? null,
      landmark: data.landmark ?? null,
      city: data.city,
      district: data.district ?? null,
      state: data.state,
      country: "IN",
      pinCode: data.pinCode,
      isDefaultShipping: data.isDefaultShipping,
      isDefaultBilling: data.isDefaultBilling,
    },
  });

  if (data.isDefaultShipping || data.isDefaultBilling) {
    await syncDefaultFlags(session.userId, created.id, {
      isDefaultShipping: data.isDefaultShipping,
      isDefaultBilling: data.isDefaultBilling,
    });
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address saved." };
}

export async function updateAddressAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const session = await requireCustomerSession();
  const idParsed = parseAddressId(formData);
  if (!idParsed.success) {
    return { error: "Address not found." };
  }

  const parsed = parseAddressForm(formData);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const addressId = idParsed.data.addressId;
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId: session.userId },
  });
  if (!existing) {
    return { error: "Address not found." };
  }

  const data = parsed.data;
  const mobileNormalized = normalizeMobile(data.mobile);

  await prisma.address.update({
    where: { id: addressId },
    data: {
      type: toAddressType(data.type),
      fullName: data.fullName,
      mobile: mobileNormalized,
      line1: data.line1,
      line2: data.line2 ?? null,
      landmark: data.landmark ?? null,
      city: data.city,
      district: data.district ?? null,
      state: data.state,
      pinCode: data.pinCode,
      isDefaultShipping: data.isDefaultShipping,
      isDefaultBilling: data.isDefaultBilling,
    },
  });

  if (data.isDefaultShipping || data.isDefaultBilling) {
    await syncDefaultFlags(session.userId, addressId, {
      isDefaultShipping: data.isDefaultShipping,
      isDefaultBilling: data.isDefaultBilling,
    });
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address updated." };
}

export async function deleteAddressAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const session = await requireCustomerSession();
  const idParsed = parseAddressId(formData);
  if (!idParsed.success) {
    return { error: "Address not found." };
  }

  const confirm = String(formData.get("confirmDelete") ?? "");
  if (confirm !== "yes") {
    return { error: "Confirm deletion to remove this address." };
  }

  const addressId = idParsed.data.addressId;
  const result = await prisma.address.deleteMany({
    where: { id: addressId, userId: session.userId },
  });
  if (result.count === 0) {
    return { error: "Address not found." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address removed." };
}
