import Link from "next/link";
import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { getSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminListPersonalizationTemplates } from "@/features/personalization/queries/admin";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";
import { ButtonLink } from "@/components/ui/Button";
import type { PersonalizationTemplateStatus } from "@prisma/client";

const STATUSES = ["ALL", "DRAFT", "PUBLISHED", "RETIRED"] as const;

export default async function PersonalizationTemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requirePermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_VIEW);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.PERSONALIZATION_TEMPLATE_CREATE);
  const params = await searchParams;
  const q = params.q?.trim();
  const statusParam = params.status?.toUpperCase();
  const status = STATUSES.includes(statusParam as (typeof STATUSES)[number])
    ? (statusParam as PersonalizationTemplateStatus | "ALL")
    : "ALL";
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const { items, totalPages, page: currentPage } = await adminListPersonalizationTemplates({
    q,
    status,
    page,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl text-brand-blue">Personalization templates</h1>
        {canCreate ? (
          <ButtonLink href="/dashadmin/personalization/templates/new" size="sm">
            New draft
          </ButtonLink>
        ) : null}
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-brand-lg border border-soft-border bg-white p-4">
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Search</span>
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Name, code, family…"
            className="mt-1 block w-56 rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Status</span>
          <select
            name="status"
            defaultValue={status}
            className="mt-1 block rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-brand-sm bg-brand-blue px-4 py-2 text-sm font-semibold text-white"
        >
          Filter
        </button>
      </form>

      <AdminListPage
        title=""
        newHref="/dashadmin/personalization/templates/new"
        canCreate={false}
        caption={`${items.length} templates on this page`}
        columns={["Code", "Family", "Name", "Status", "Ver", "Charge", ""]}
        rows={items.map((t) => [
          t.code,
          <Link
            key={`fam-${t.id}`}
            href={`/dashadmin/personalization/templates/families/${encodeURIComponent(t.familyCode)}`}
            className="font-semibold text-brand-blue hover:underline"
          >
            {t.familyCode}
          </Link>,
          t.name,
          t.status,
          t.version,
          t.personalizationCharge.toFixed(2),
          editLink(`/dashadmin/personalization/templates/${t.id}/edit`),
        ])}
      />

      {totalPages > 1 ? (
        <nav className="flex gap-2 text-sm" aria-label="Pagination">
          {currentPage > 1 ? (
            <Link
              href={`?${new URLSearchParams({
                ...(q ? { q } : {}),
                status,
                page: String(currentPage - 1),
              }).toString()}`}
              className="text-brand-blue hover:underline"
            >
              ← Previous
            </Link>
          ) : null}
          <span className="text-muted">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages ? (
            <Link
              href={`?${new URLSearchParams({
                ...(q ? { q } : {}),
                status,
                page: String(currentPage + 1),
              }).toString()}`}
              className="text-brand-blue hover:underline"
            >
              Next →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
