# Phase 4 — Cache Invalidation

| Change | Tags | Paths |
| --- | --- | --- |
| Product | ag:products, shop, home | /shop, PDP, bestsellers, new-arrivals |
| Category | ag:categories, shop, home | /shop, /category/[slug] |
| Collection | ag:collections, shop, home | /collections/[slug] |
| Occasion / Recipient | matching tags | listing + detail |
| Banner / settings | ag:banners/settings, home | `/` |
| Page | ag:pages | `/`, `/{slug}` |
| Blog | ag:blog | `/blog`, `/blog/[slug]` |

Uses Next.js 16 `revalidateTag(tag, "max")` plus `revalidatePath`. Admin routes remain dynamic / uncached for private data.
