import Link from "next/link";

export type ListingFilterOption = {
  slug: string;
  name: string;
};

export type ListingFilterValues = {
  category?: string;
  collection?: string;
  personalizable?: boolean;
};

export function CatalogueFilterBar({
  basePath,
  sort,
  categories,
  collections,
  values,
}: {
  basePath: string;
  sort: string;
  categories: ListingFilterOption[];
  collections: ListingFilterOption[];
  values: ListingFilterValues;
}) {
  const hasFilters = Boolean(
    values.category || values.collection || values.personalizable,
  );

  return (
    <form
      method="get"
      className="mt-6 flex flex-wrap items-end gap-3 rounded-brand-lg border border-soft-border bg-white/90 p-4"
    >
      <input type="hidden" name="sort" value={sort} />
      <label className="block text-sm">
        <span className="font-semibold text-charcoal">Category</span>
        <select
          name="category"
          defaultValue={values.category ?? ""}
          className="mt-1 block min-w-44 rounded-full border border-soft-border bg-white px-3 py-2 text-sm text-charcoal"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-semibold text-charcoal">Collection</span>
        <select
          name="collection"
          defaultValue={values.collection ?? ""}
          className="mt-1 block min-w-44 rounded-full border border-soft-border bg-white px-3 py-2 text-sm text-charcoal"
        >
          <option value="">All collections</option>
          {collections.map((collection) => (
            <option key={collection.slug} value={collection.slug}>
              {collection.name}
            </option>
          ))}
        </select>
      </label>
      <label className="mb-2 inline-flex items-center gap-2 text-sm text-charcoal">
        <input
          type="checkbox"
          name="personalizable"
          value="1"
          defaultChecked={Boolean(values.personalizable)}
          className="h-4 w-4 rounded border-soft-border"
        />
        Personalizable only
      </label>
      <button
        type="submit"
        className="btn-tap rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white"
      >
        Apply filters
      </button>
      {hasFilters ? (
        <Link
          href={`${basePath}?sort=${encodeURIComponent(sort)}`}
          className="btn-tap rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold text-charcoal"
        >
          Clear
        </Link>
      ) : null}
    </form>
  );
}

export function listingFilterQuery(values: ListingFilterValues): Record<string, string> {
  const query: Record<string, string> = {};
  if (values.category) query.category = values.category;
  if (values.collection) query.collection = values.collection;
  if (values.personalizable) query.personalizable = "1";
  return query;
}
