import type { Metadata } from "next";
import Image from "next/image";
import { COLORS } from "@/lib/brand";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { STYLE_GUIDE_PRODUCTS, STYLE_GUIDE_TAXONOMY } from "@/lib/style-guide-mocks";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/States";
import {
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/FormControls";

export const metadata: Metadata = {
  title: "UI Style Guide",
  description: "Development-only Anokha Gift style guide for Phase 1.",
  robots: {
    index: false,
    follow: false,
  },
};

const palette = [
  { name: "Royal Blue", value: COLORS.brandBlue, token: "brand-blue" },
  { name: "Deep Emerald", value: COLORS.brandEmerald, token: "brand-emerald" },
  { name: "Golden Orange", value: COLORS.brandGold, token: "brand-gold" },
  { name: "Purple", value: COLORS.brandPurple, token: "brand-purple" },
  { name: "Warm Ivory", value: COLORS.warmIvory, token: "warm-ivory" },
  { name: "Charcoal", value: COLORS.charcoal, token: "charcoal" },
  { name: "Soft Border", value: COLORS.softBorder, token: "soft-border" },
  { name: "Success", value: COLORS.success, token: "success" },
  { name: "Warning", value: COLORS.warning, token: "warning" },
  { name: "Error", value: COLORS.error, token: "error" },
];

export default function StyleGuidePage() {
  return (
    <div className="container-brand space-y-16 py-12 md:py-16">
      <header className="rounded-brand-xl border border-soft-border bg-surface px-6 py-10 shadow-brand-sm md:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold">
          Development only
        </p>
        <h1 className="mt-3 font-heading text-hero text-brand-blue">
          Anokha Gift Style Guide
        </h1>
        <p className="mt-4 max-w-2xl text-muted">
          Internal reference for brand tokens, typography, controls and cards.
          This route is excluded from public navigation and robots indexing.
        </p>
      </header>

      <section aria-labelledby="logo-heading">
        <h2 id="logo-heading" className="font-heading text-section text-brand-blue">
          Logo
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-8 rounded-brand-lg border border-soft-border bg-warm-ivory p-8">
          <Image
            src="/anokhagift-logo.jpeg"
            alt="Anokha Gifts primary logo"
            width={180}
            height={180}
            className="rounded-brand-md"
          />
          <div>
            <p className="font-heading text-4xl text-brand-blue">Anokha Gifts</p>
            <p className="mt-2 text-brand-emerald">
              Thoughtful Gifts • Happy Moments
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="colour-heading">
        <h2 id="colour-heading" className="font-heading text-section text-brand-blue">
          Colour palette
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {palette.map((swatch) => (
            <article
              key={swatch.token}
              className="overflow-hidden rounded-brand-md border border-soft-border bg-surface"
            >
              <div
                className="h-24"
                style={{ backgroundColor: swatch.value }}
                aria-hidden
              />
              <div className="p-3 text-sm">
                <p className="font-semibold">{swatch.name}</p>
                <p className="text-muted">{swatch.value}</p>
                <p className="text-muted">{swatch.token}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="type-heading" className="space-y-6">
        <h2 id="type-heading" className="font-heading text-section text-brand-blue">
          Typography
        </h2>
        <div className="space-y-4 rounded-brand-lg border border-soft-border bg-surface p-6">
          <h1 className="text-hero">Hero heading · Playfair Display</h1>
          <h2 className="text-section">Section heading · 36–44px desktop</h2>
          <h3 className="text-product-title">Product title · 20–24px</h3>
          <p className="max-w-3xl text-base md:text-lg">
            Body copy uses Inter at 16–18px with comfortable line height for
            product storytelling, navigation and form guidance.
          </p>
          <p className="text-[0.9375rem] font-semibold">
            Button label · 15–16px · Inter semibold
          </p>
        </div>
      </section>

      <section aria-labelledby="button-heading">
        <h2 id="button-heading" className="font-heading text-section text-brand-blue">
          Buttons and states
        </h2>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button>Primary CTA</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="/">Link button</ButtonLink>
        </div>
      </section>

      <section aria-labelledby="form-heading">
        <h2 id="form-heading" className="font-heading text-section text-brand-blue">
          Form controls
        </h2>
        <div className="mt-6 grid gap-4 rounded-brand-lg border border-soft-border bg-surface p-6 md:grid-cols-2">
          <TextField label="Full name" placeholder="Your name" hint="Default state" />
          <TextField
            label="Email"
            placeholder="you@example.com"
            error="Please enter a valid email."
          />
          <SelectField
            label="Occasion"
            options={[
              { value: "birthday", label: "Birthday" },
              { value: "anniversary", label: "Anniversary" },
            ]}
          />
          <TextArea label="Message" placeholder="Write a short note" />
        </div>
      </section>

      <section aria-labelledby="badge-heading">
        <h2 id="badge-heading" className="font-heading text-section text-brand-blue">
          Badges and alerts
        </h2>
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge variant="gold">Gold</Badge>
          <Badge variant="blue">Blue</Badge>
          <Badge variant="emerald">Emerald</Badge>
          <Badge variant="purple">Purple accent</Badge>
          <Badge variant="discount">-30%</Badge>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Alert title="Info" variant="info">
            Secure payments and pan-India delivery foundations.
          </Alert>
          <Alert title="Success" variant="success">
            Personalization preview ready.
          </Alert>
          <Alert title="Warning" variant="warning">
            Mock inventory only in Phase 1.
          </Alert>
          <Alert title="Error" variant="error">
            Unable to load live catalogue yet.
          </Alert>
        </div>
      </section>

      <section aria-labelledby="card-heading">
        <SectionHeading
          align="left"
          eyebrow="Components"
          title="Cards"
          description="Product and category card examples used across the storefront prototype."
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STYLE_GUIDE_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {STYLE_GUIDE_TAXONOMY.map((item) => (
            <TaxonomyCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section aria-labelledby="state-heading" className="space-y-4">
        <h2 id="state-heading" className="font-heading text-section text-brand-blue">
          Empty, loading and error states
        </h2>
        <EmptyState />
        <LoadingState />
        <ErrorState />
      </section>

      <section aria-labelledby="spacing-heading">
        <h2 id="spacing-heading" className="font-heading text-section text-brand-blue">
          Spacing and responsive behaviour
        </h2>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {[4, 8, 12, 16].map((space) => (
            <div key={space} className="rounded-brand-md border border-soft-border bg-surface p-4">
              <div
                className="rounded-brand-sm bg-brand-blue/15"
                style={{ height: `${space * 4}px` }}
              />
              <p className="mt-3 text-sm text-muted">Spacing {space} · {space * 4}px</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          Verify layouts at 360, 390, 768, 1024 and 1440 widths. Mobile navigation uses a
          drawer; desktop navigation exposes mega-style dropdowns for Occasions and Recipients.
        </p>
      </section>
    </div>
  );
}
