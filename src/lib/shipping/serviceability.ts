import "server-only";

import { createHash } from "crypto";
import { prisma } from "@/lib/db/prisma";
import { getShiprocketEnv, getShippingProvider } from "@/lib/shipping/config";
import {
  calculatePackage,
  DEFAULT_PACKAGING,
  isValidIndianPincode,
  type PackageLineInput,
} from "@/lib/shipping/package";
import type { ServiceabilityResult } from "@/lib/shipping/provider";

const cache = new Map<string, { at: number; value: ServiceabilityResult }>();
const CACHE_TTL_MS = 5 * 60_000;

function cacheKey(parts: Record<string, string | number | boolean>): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

export async function checkServiceabilityForPins(input: {
  deliveryPostcode: string;
  weightKg: number;
  cod: boolean;
  orderValueInr?: number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
}): Promise<ServiceabilityResult> {
  if (!isValidIndianPincode(input.deliveryPostcode)) {
    return {
      serviceable: false,
      couriers: [],
      estimatedDeliveryMin: null,
      estimatedDeliveryMax: null,
      estimatedChargeInr: null,
      codAvailable: false,
      providerMessage: "Invalid Indian PIN code",
    };
  }

  const env = getShiprocketEnv();
  const pickup = env.pickupLocation.match(/\d{6}/)?.[0] ?? "110001";

  const key = cacheKey({
    pickup,
    delivery: input.deliveryPostcode,
    w: input.weightKg,
    cod: input.cod,
  });
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.value;
  }

  try {
    const provider = getShippingProvider();
    const result = await provider.checkServiceability({
      pickupPostcode: pickup,
      deliveryPostcode: input.deliveryPostcode.trim(),
      weightKg: input.weightKg,
      cod: input.cod,
      orderValueInr: input.orderValueInr,
      lengthCm: input.lengthCm,
      breadthCm: input.breadthCm,
      heightCm: input.heightCm,
    });
    cache.set(key, { at: Date.now(), value: result });
    return result;
  } catch {
    return {
      serviceable: false,
      couriers: [],
      estimatedDeliveryMin: null,
      estimatedDeliveryMax: null,
      estimatedChargeInr: null,
      codAvailable: false,
      providerMessage: "Shipping provider unavailable — try again later",
    };
  }
}

export async function calculateOrderPackage(
  orderId: string,
  adminOverride?: {
    weightGrams?: number;
    lengthCm?: number;
    widthCm?: number;
    heightCm?: number;
  },
) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true },
  });

  const variantIds = order.items
    .map((i) => i.variantIdSnapshot)
    .filter((id): id is string => Boolean(id));
  const variants = variantIds.length
    ? await prisma.productVariant.findMany({ where: { id: { in: variantIds } } })
    : [];
  const byId = new Map(variants.map((v) => [v.id, v]));

  const lines: PackageLineInput[] = order.items.map((item) => {
    const variant = item.variantIdSnapshot
      ? byId.get(item.variantIdSnapshot)
      : undefined;
    return {
      quantity: item.quantity,
      weightGrams: variant?.weightGrams ?? null,
      lengthCm: variant?.lengthCm != null ? Number(variant.lengthCm) : null,
      widthCm: variant?.widthCm != null ? Number(variant.widthCm) : null,
      heightCm: variant?.heightCm != null ? Number(variant.heightCm) : null,
    };
  });

  return calculatePackage(lines, DEFAULT_PACKAGING, adminOverride);
}
