import { notFound } from "next/navigation";
import Script from "next/script";
import { getProductBySlug } from "@/features/catalogue/queries";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";
import { getPublishedTemplatesByVariant } from "@/lib/personalization/template";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { ProductDetailPanel } from "@/components/catalogue/ProductDetailPanel";
import { ProductGrid } from "@/components/catalogue/ProductListing";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buildPageMetadata, jsonLdScript } from "@/lib/seo";
import { BRAND } from "@/lib/brand";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return buildPageMetadata({
      title: "Product not found",
      description: "This product could not be found.",
      path: `/products/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: product.seoTitle ?? product.name,
    description:
      product.seoDescription ??
      product.shortDescription ??
      `Shop ${product.name} at ${BRAND.name}.`,
    path: `/products/${product.slug}`,
    image: product.media[0]?.url,
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await getSession();
  const isLoggedIn = isCustomerSession(session);
  const templatesByVariant = product.isPersonalizable
    ? await getPublishedTemplatesByVariant(
        product.id,
        product.variants.map((v) => v.id),
      )
    : {};

  const primaryImage = product.media.find((m) => m.isPrimary) ?? product.media[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? product.description ?? undefined,
    sku: product.publicCode,
    image: product.media.map((m) => m.url),
  };

  const specRows: Array<{ label: string; value: string }> = [];
  if (product.hsnCode) specRows.push({ label: "HSN", value: product.hsnCode });
  if (product.taxPercentage) specRows.push({ label: "Tax", value: `${product.taxPercentage}%` });
  if (product.isMadeToOrder) specRows.push({ label: "Fulfillment", value: "Made to order" });

  return (
    <div>
      <Script
        id="product-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(jsonLd)}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          ...(product.categories[0]
            ? [{ label: product.categories[0].name, href: product.categories[0].href }]
            : []),
          { label: product.name },
        ]}
      />
      <section className="container-brand pb-16 pt-4">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-brand-xl border border-soft-border bg-warm-ivory-deep">
              {primaryImage ? (
                <SafeImage
                  src={primaryImage.url}
                  alt={primaryImage.altText ?? product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            {product.media.length > 1 ? (
              <div className="grid grid-cols-4 gap-3">
                {product.media.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-square overflow-hidden rounded-brand-md border border-soft-border"
                  >
                    <SafeImage
                      src={item.url}
                      alt={item.altText ?? product.name}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <h1 className="font-heading text-hero text-brand-blue">{product.name}</h1>
            {product.shortDescription ? (
              <p className="mt-4 text-lg text-muted">{product.shortDescription}</p>
            ) : null}
            <div className="mt-8">
              <ProductDetailPanel
                product={product}
                isLoggedIn={isLoggedIn}
                templatesByVariant={templatesByVariant}
              />
            </div>
          </div>
        </div>

        {product.description ? (
          <div className="mt-16 max-w-3xl">
            <h2 className="font-heading text-section text-charcoal">About this gift</h2>
            <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-charcoal">
              {product.description}
            </p>
          </div>
        ) : null}

        {specRows.length ? (
          <div className="mt-12 max-w-xl">
            <h2 className="font-heading text-xl text-charcoal">Specifications</h2>
            <dl className="mt-4 divide-y divide-soft-border rounded-brand-lg border border-soft-border">
              {specRows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="font-medium text-muted">{row.label}</dt>
                  <dd className="text-charcoal">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {product.related.length ? (
          <div className="mt-20">
            <SectionHeading align="left" title="You may also like" />
            <div className="mt-8">
              <ProductGrid products={product.related} />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
