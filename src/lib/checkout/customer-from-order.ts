import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { normalizeEmail, normalizeMobile } from "@/lib/auth/normalize";
import type { AddressSnapshot } from "@/lib/checkout/addresses";
import type { ContactSnapshot } from "@/lib/checkout/attempt";

type Db = Prisma.TransactionClient | typeof prisma;

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Customer", lastName: "Guest" };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: "Guest" };
  return { firstName: parts[0]!, lastName: parts.slice(1).join(" ") };
}

/**
 * Find or create a customer account from checkout contact details.
 * Used when a guest places an order so we can track customer records.
 * Password is left unset — customer can set one later via account recovery.
 */
export async function ensureCustomerFromCheckoutContact(input: {
  db?: Db;
  contact: ContactSnapshot;
  shipping?: AddressSnapshot;
  guestTokenHash?: string | null;
}): Promise<string> {
  const db = input.db ?? prisma;
  const emailNormalized = normalizeEmail(input.contact.email);
  const mobileNormalized = normalizeMobile(input.contact.mobile);
  const { firstName, lastName } = splitFullName(input.contact.fullName);

  if (!emailNormalized.includes("@")) {
    throw new Error("A valid email is required to create your customer record.");
  }

  const existing = await db.user.findFirst({
    where: {
      deletedAt: null,
      OR: [
        { emailNormalized },
        ...(mobileNormalized.length === 10 ? [{ mobileNormalized }] : []),
      ],
    },
    select: { id: true },
  });

  let userId = existing?.id ?? null;

  if (!userId) {
    const customerRole = await db.role.findUnique({ where: { code: "CUSTOMER" } });
    if (!customerRole) {
      throw new Error("Customer registration is temporarily unavailable.");
    }

    const now = new Date();
    const code = `AG-C-${Date.now().toString(36).toUpperCase()}`;
    const user = await db.user.create({
      data: {
        publicCustomerCode: code,
        firstName,
        lastName,
        email: input.contact.email.trim(),
        emailNormalized,
        mobile: input.contact.mobile.trim() || null,
        mobileNormalized: mobileNormalized.length === 10 ? mobileNormalized : null,
        passwordHash: null,
        status: "PENDING_VERIFICATION",
        termsAcceptedAt: now,
        privacyAcceptedAt: now,
        userRoles: { create: { roleId: customerRole.id } },
      },
      select: { id: true },
    });
    userId = user.id;

    if (input.shipping) {
      await db.address.create({
        data: {
          userId,
          type: "SHIPPING",
          fullName: input.shipping.fullName,
          mobile: input.shipping.mobile,
          line1: input.shipping.line1,
          line2: input.shipping.line2 || null,
          landmark: input.shipping.landmark || null,
          city: input.shipping.city,
          district: input.shipping.district || null,
          state: input.shipping.state,
          country: input.shipping.country || "IN",
          pinCode: input.shipping.pinCode,
          gstin: input.shipping.gstin || null,
          isDefaultShipping: true,
          isDefaultBilling: true,
        },
      });
    }
  }

  if (input.guestTokenHash) {
    await db.personalizationUpload.updateMany({
      where: { guestTokenHash: input.guestTokenHash, userId: null },
      data: { userId, guestTokenHash: null },
    });
    await db.personalizationPreview.updateMany({
      where: { guestTokenHash: input.guestTokenHash, userId: null },
      data: { userId, guestTokenHash: null },
    });
  }

  return userId;
}
