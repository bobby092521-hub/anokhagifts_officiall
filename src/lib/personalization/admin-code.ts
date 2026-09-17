/** Stable template codes: `{familyCode}_V{version}` (e.g. DEV_FRAME_V2). */

export function buildTemplateCode(familyCode: string, version: number): string {
  const family = familyCode.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  return `${family}_V${version}`;
}

export function parseFamilyFromCode(code: string): string {
  const match = /^(.+)_V\d+$/i.exec(code.trim());
  return match ? match[1].toUpperCase() : code.trim().toUpperCase();
}

export async function nextVersionForFamily(
  familyCode: string,
  findMax: (family: string) => Promise<number | null>,
): Promise<number> {
  const current = await findMax(familyCode);
  return (current ?? 0) + 1;
}
