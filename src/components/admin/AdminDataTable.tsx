import type { ReactNode } from "react";

export function AdminDataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: Array<Array<string | number | null | undefined | ReactNode>>;
}) {
  return (
    <div className="overflow-x-auto rounded-brand-lg border border-soft-border bg-white shadow-brand-sm">
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-soft-border bg-warm-ivory/80 text-xs uppercase tracking-wider text-muted">
          <tr>
            {columns.map((col) => (
              <th key={col} scope="col" className="px-4 py-3 font-semibold">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-soft-border">
          {rows.length ? (
            rows.map((row, index) => (
              <tr key={index} className="hover:bg-warm-ivory/40">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3 text-charcoal">
                    {cell ?? "—"}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-muted">
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
