# Phase 3 Route Matrix

| Route | Data source | Notes |
| --- | --- | --- |
| `/` | banners, categories, occasions, recipients, collections products, blog | revalidate 300 |
| `/shop` | products | pagination + sort |
| `/category/[slug]` | category + products | canonical category |
| `/collections/[slug]` | collection + products | |
| `/occasions` | occasions list | |
| `/occasions/[slug]` | occasion + products | |
| `/recipients` | recipients list | |
| `/recipients/[slug]` | recipient + products | |
| `/products/[slug]` | product detail | no purchase |
| `/search?q=` | product search | validated query |
| `/new-arrivals` | collection `new-arrivals` | |
| `/best-sellers` | collection `best-sellers` | |
| `/personalized-gifts` | `isPersonalizable` products | |
| `/photo-frames` | redirect → `/category/personalized-photo-frames` | |
| `/corporate-gifts` | empty/deferred messaging | |
| `/about` … `/terms` | `Page` by slug | published only |
| `/blog`, `/blog/[slug]` | `BlogPost` | published only |
| `/dashadmin/*` | read-only public catalogue/content | noindex; no auth |

Deferred placeholders remain for account/cart/wishlist/track-order.
