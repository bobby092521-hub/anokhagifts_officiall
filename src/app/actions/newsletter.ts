"use server";

import { prisma } from "@/lib/db/prisma";
import { validateEmail } from "@/lib/checkout/india";

export type NewsletterState = {
  ok?: boolean;
  error?: string;
  message?: string;
};

export async function subscribeNewsletterAction(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const result = validateEmail(String(formData.get("email") ?? ""));
  if (!result.ok) return { ok: false, error: result.error };

  const now = new Date();
  await prisma.newsletterSubscriber.upsert({
    where: { email: result.email },
    create: {
      email: result.email,
      status: "ACTIVE",
      consentedAt: now,
    },
    update: {
      status: "ACTIVE",
      consentedAt: now,
      unsubscribedAt: null,
    },
  });

  return {
    ok: true,
    message: "Thanks. You're on the Anokha Gifts list.",
  };
}
