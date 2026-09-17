# Phase 4 — RBAC Matrix

## Roles

| Role | Access |
| --- | --- |
| SUPER_ADMIN | All permissions |
| CATALOGUE_MANAGER | Dashboard + catalogue + inventory |
| CONTENT_MANAGER | Dashboard + banners/pages/blog + public settings |
| CUSTOMER | Storefront account only (no `/dashadmin`) |
| Other Phase 2 staff roles | Exist; grant permissions as needed later |

## Permission keys (enforced)

| Permission | Catalogue Mgr | Content Mgr | Super Admin |
| --- | --- | --- | --- |
| admin.dashboard.view | Y | Y | Y |
| catalogue.product.* / variant / media / taxonomy | Y | N | Y |
| inventory.view / inventory.adjust | Y | N | Y |
| content.banner/page/blog.manage | N | Y | Y |
| settings.public.manage | N | Y | Y |
| audit.view | N* | N | Y |
| user.admin.manage | N | N | Y |

\* Super Admin only by default seed; can be granted later.

Legacy coarse keys (`catalogue.write`, `content.write`, …) remain and alias to fine-grained checks via `PERMISSION_ALIASES` in `src/lib/auth/types.ts`.

## Enforcement layers

1. Middleware: session kind + staff role for `/dashadmin`
2. Layout: `isAdminSession` / `requireCustomerSession`
3. Page/action: `assertPermission` / `requirePermission`
4. Nav: permission-filtered (not sufficient alone)
