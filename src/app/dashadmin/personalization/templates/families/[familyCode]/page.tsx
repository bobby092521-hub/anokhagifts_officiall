import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminListTemplateFamilyVersions } from "@/features/personalization/queries/admin";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { editLink } from "@/components/admin/AdminListPage";

export default async function TemplateFamilyVersionsPage({
  params,
}: {
  params: Promise<{ familyCode: string }>;
}) {
  await requirePermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_VIEW);
  const { familyCode } = await params;
  const decoded = decodeURIComponent(familyCode);
  const versions = await adminListTemplateFamilyVersions(decoded);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashadmin/personalization/templates"
          className="text-sm font-semibold text-brand-blue hover:underline"
        >
          ← All templates
        </Link>
        <h1 className="mt-2 font-heading text-3xl text-brand-blue">Family {decoded}</h1>
        <p className="mt-2 text-muted">Version history for this template family.</p>
      </div>
      <AdminDataTable
        caption="Versions"
        columns={["Version", "Code", "Name", "Status", "Published", ""]}
        rows={versions.map((v) => [
          v.version,
          v.code,
          v.name,
          v.status,
          v.publishedAt ? v.publishedAt.toISOString().slice(0, 10) : "—",
          editLink(`/dashadmin/personalization/templates/${v.id}/edit`),
        ])}
      />
    </div>
  );
}
