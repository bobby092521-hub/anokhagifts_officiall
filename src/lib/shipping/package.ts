/**
 * Deterministic package calculation from trusted server data.
 * Rounding: grams ceil to integer; cm ceil to 1 decimal; volumetric divisor 5000 (cm³/kg → g).
 */

export type PackageLineInput = {
  quantity: number;
  weightGrams: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
};

export type PackagingDefaults = {
  packagingWeightGrams: number;
  packagingLengthCm: number;
  packagingWidthCm: number;
  packagingHeightCm: number;
  volumetricDivisor: number; // typically 5000
  maxWeightGrams: number;
  maxLengthCm: number;
};

export const DEFAULT_PACKAGING: PackagingDefaults = {
  packagingWeightGrams: 50,
  packagingLengthCm: 20,
  packagingWidthCm: 15,
  packagingHeightCm: 10,
  volumetricDivisor: 5000,
  maxWeightGrams: 20000,
  maxLengthCm: 100,
};

export type PackageCalculation =
  | {
      ok: true;
      actualWeightGrams: number;
      volumetricWeightGrams: number;
      billableWeightGrams: number;
      lengthCm: number;
      widthCm: number;
      heightCm: number;
      weightKg: number;
      snapshot: Record<string, unknown>;
    }
  | {
      ok: false;
      errors: string[];
    };

function roundCm(n: number): number {
  return Math.ceil(n * 10) / 10;
}

export function calculatePackage(
  lines: PackageLineInput[],
  defaults: PackagingDefaults = DEFAULT_PACKAGING,
  adminOverride?: {
    weightGrams?: number;
    lengthCm?: number;
    widthCm?: number;
    heightCm?: number;
  },
): PackageCalculation {
  const errors: string[] = [];
  if (!lines.length) {
    return { ok: false, errors: ["No package lines"] };
  }

  let itemWeight = 0;
  let maxL = 0;
  let maxW = 0;
  let sumH = 0;

  for (const [idx, line] of lines.entries()) {
    if (!line.quantity || line.quantity < 1) {
      errors.push(`Line ${idx + 1}: invalid quantity`);
      continue;
    }
    if (line.weightGrams == null || line.weightGrams <= 0) {
      errors.push(`Line ${idx + 1}: missing/invalid weight`);
    } else {
      itemWeight += line.weightGrams * line.quantity;
    }
    if (
      line.lengthCm == null ||
      line.widthCm == null ||
      line.heightCm == null ||
      line.lengthCm <= 0 ||
      line.widthCm <= 0 ||
      line.heightCm <= 0
    ) {
      errors.push(`Line ${idx + 1}: missing/invalid dimensions`);
    } else {
      maxL = Math.max(maxL, line.lengthCm);
      maxW = Math.max(maxW, line.widthCm);
      sumH += line.heightCm * line.quantity;
    }
  }

  if (adminOverride?.weightGrams != null && adminOverride.weightGrams > 0) {
    // Admin correction replaces computed weight
    itemWeight = adminOverride.weightGrams - defaults.packagingWeightGrams;
  }

  if (errors.length && !adminOverride) {
    return { ok: false, errors };
  }
  if (errors.length && adminOverride) {
    // Allow override to proceed only if override fills gaps
    if (
      adminOverride.weightGrams == null ||
      adminOverride.lengthCm == null ||
      adminOverride.widthCm == null ||
      adminOverride.heightCm == null
    ) {
      return { ok: false, errors: [...errors, "Admin override incomplete"] };
    }
  }

  const lengthCm = roundCm(
    adminOverride?.lengthCm ?? Math.max(maxL, defaults.packagingLengthCm),
  );
  const widthCm = roundCm(
    adminOverride?.widthCm ?? Math.max(maxW, defaults.packagingWidthCm),
  );
  const heightCm = roundCm(
    adminOverride?.heightCm ??
      Math.max(sumH + defaults.packagingHeightCm * 0.2, defaults.packagingHeightCm),
  );
  const actualWeightGrams = Math.ceil(
    Math.max(
      1,
      (adminOverride?.weightGrams ?? itemWeight + defaults.packagingWeightGrams),
    ),
  );
  const volumetricWeightGrams = Math.ceil(
    (lengthCm * widthCm * heightCm * 1000) / defaults.volumetricDivisor,
  );
  const billableWeightGrams = Math.max(actualWeightGrams, volumetricWeightGrams);

  if (billableWeightGrams > defaults.maxWeightGrams) {
    return {
      ok: false,
      errors: [
        `Package exceeds one-package weight limit (${defaults.maxWeightGrams}g). Multi-package deferred.`,
      ],
    };
  }
  if (lengthCm > defaults.maxLengthCm || widthCm > defaults.maxLengthCm || heightCm > defaults.maxLengthCm) {
    return {
      ok: false,
      errors: [`Package exceeds one-package dimension limit (${defaults.maxLengthCm}cm).`],
    };
  }

  return {
    ok: true,
    actualWeightGrams,
    volumetricWeightGrams,
    billableWeightGrams,
    lengthCm,
    widthCm,
    heightCm,
    weightKg: Math.max(0.1, Math.ceil(billableWeightGrams / 100) / 10),
    snapshot: {
      actualWeightGrams,
      volumetricWeightGrams,
      billableWeightGrams,
      lengthCm,
      widthCm,
      heightCm,
      packaging: defaults,
      lineCount: lines.length,
      rounding: { grams: "ceil", cm: "ceil-1dp", volumetricDivisor: defaults.volumetricDivisor },
    },
  };
}

export function isValidIndianPincode(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}
