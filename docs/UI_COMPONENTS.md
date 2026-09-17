# UI Components — Anokha Gift (Phase 1)

## Layout

| Component | Path | Notes |
| --- | --- | --- |
| `AnnouncementBar` | `src/components/layout/AnnouncementBar.tsx` | Free shipping / secure / personalized messages |
| `Header` | `src/components/layout/Header.tsx` | Desktop nav, utility triggers, sticky bar |
| Mobile navigation drawer | inside `Header` | Keyboard dismissible (`Escape`), focusable controls |
| `Footer` | `src/components/layout/Footer.tsx` | Shop, occasions, help, policy links |
| `Newsletter` | `src/components/layout/Newsletter.tsx` | UI-only subscribe prototype |
| `WhatsAppButton` | `src/components/layout/WhatsAppButton.tsx` | Floating help placeholder |
| `Breadcrumbs` | `src/components/layout/Breadcrumbs.tsx` | Used on placeholders |
| `SiteShell` | `src/components/layout/SiteShell.tsx` | Composes global chrome + skip link |

## UI primitives

| Component | Path |
| --- | --- |
| `Button` / `ButtonLink` | `src/components/ui/Button.tsx` |
| `Badge` | `src/components/ui/Badge.tsx` |
| `Alert` | `src/components/ui/Alert.tsx` |
| `SectionHeading` | `src/components/ui/SectionHeading.tsx` |
| `ProductCard` | `src/components/ui/ProductCard.tsx` |
| `CategoryCard` | `src/components/ui/CategoryCard.tsx` |
| `OccasionCard` | `src/components/ui/OccasionCard.tsx` |
| `RecipientCard` | `src/components/ui/RecipientCard.tsx` |
| `TrustBenefitCard` | `src/components/ui/TrustBenefitCard.tsx` |
| `TestimonialCard` | `src/components/ui/TestimonialCard.tsx` |
| `EmptyState` / `LoadingState` / `ErrorState` | `src/components/ui/States.tsx` |
| Form controls | `src/components/ui/FormControls.tsx` |

## Homepage sections

| Component | Path |
| --- | --- |
| `HeroSection` | `src/components/home/HeroSection.tsx` |
| `ShopByCategory` | `src/components/home/ShopByCategory.tsx` |
| `ShopByOccasion` | `src/components/home/ShopByOccasion.tsx` |
| `BestSellers` | `src/components/home/BestSellers.tsx` |
| `CreateYourGift` | `src/components/home/CreateYourGift.tsx` |
| `FeaturedFrameBanner` | `src/components/home/FeaturedFrameBanner.tsx` |
| `GiftsByRecipient` | `src/components/home/GiftsByRecipient.tsx` |
| `WhyLoveAnokha` | `src/components/home/WhyLoveAnokha.tsx` |
| `Testimonials` | `src/components/home/Testimonials.tsx` |
| `InstagramGallery` | `src/components/home/InstagramGallery.tsx` |

## Shared

| Component | Path | Notes |
| --- | --- | --- |
| `ComingSoon` | `src/components/shared/ComingSoon.tsx` | Reusable later-phase placeholder |

## Auth & account (Phase 4)

| Component | Path |
| --- | --- |
| Auth forms (login/register/forgot/reset) | `src/components/auth/*` |
| Account subnav / profile / addresses / security | `src/components/account/*` |
| Admin shell (permission-aware nav) | `src/components/admin/AdminShell.tsx` |
| Personalization template admin form | `src/components/admin/PersonalizationTemplateForm.tsx` |

## Cart & personalization (Phase 5)

Core logic lives in `src/lib/cart/*` and `src/lib/personalization/*`.

## Checkout (Phase 6)

| Component | Path |
| --- | --- |
| Checkout progress | `src/components/checkout/CheckoutProgress.tsx` |
| Address form | `src/components/checkout/CheckoutAddressForm.tsx` |
| Payment panel (Razorpay + COD) | `src/components/checkout/CheckoutPaymentPanel.tsx` |

Domain logic: `src/lib/checkout/*`, `src/lib/payments/*`, actions in `src/app/actions/checkout.ts`.

## Design tokens

Brand tokens live in:

- `src/app/globals.css` (`:root` + `@theme inline`)
- `src/lib/brand.ts`

Mock content lives in `src/lib/mock-data.ts` (legacy Phase 1; storefront uses DB).
