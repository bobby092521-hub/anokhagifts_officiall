import Link from "next/link";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { ButtonLink } from "@/components/ui/Button";

export function AdminListPage({
  title,
  newHref,
  canCreate,
  caption,
  columns,
  rows,
}: {
  title: string;
  newHref: string;
  canCreate: boolean;
  caption: string;
  columns: string[];
  rows: Array<Array<string | number | null | undefined | React.ReactNode>>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl text-brand-blue">{title}</h1>
        {canCreate ? (
          <ButtonLink href={newHref} size="sm">
            New
          </ButtonLink>
        ) : null}
      </div>
      <AdminDataTable caption={caption} columns={columns} rows={rows} />
    </div>
  );
}

export function editLink(href: string) {
  return (
    <Link href={href} className="font-semibold text-brand-blue hover:underline">
      Edit
    </Link>
  );
}
