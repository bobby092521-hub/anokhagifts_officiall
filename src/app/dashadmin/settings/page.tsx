import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { PublicSettingsForm } from "@/components/admin/PublicSettingsForm";
import { PUBLIC_SETTING_KEYS } from "@/lib/validation/content";
import { prisma } from "@/lib/db/prisma";

export default async function AdminSettingsPage() {
  await requirePermission(PERMISSIONS.SETTINGS_PUBLIC_MANAGE);

  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: [...PUBLIC_SETTING_KEYS] } },
    select: { key: true, value: true },
  });
  const values = Object.fromEntries(PUBLIC_SETTING_KEYS.map((k) => [k, ""]));
  for (const row of rows) values[row.key] = row.value;

  return <PublicSettingsForm values={values} />;
}
