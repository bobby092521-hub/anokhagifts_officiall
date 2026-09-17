import type { ProductCardData } from "@/features/catalogue/types";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export function BestSellers({ products }: { products: ProductCardData[] }) {
  if (!products.length) return null;

  return (
    <section
      className="container-brand py-16 md:py-20"
      aria-labelledby="bestsellers-heading"
    >
      <SectionHeading
        id="bestsellers-heading"
        eyebrow="Most loved"
        title="Best Sellers"
        description="Customer favourites from our personalized gifting collection."
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <ButtonLink href="/best-sellers" variant="secondary">
          View all best sellers
        </ButtonLink>
      </div>
    </section>
  );
}
