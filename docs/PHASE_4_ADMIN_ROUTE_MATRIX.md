# Phase 4 — Admin Route Matrix

| Route | Anon | Customer | Catalogue Mgr | Content Mgr | Super Admin |
| --- | --- | --- | --- | --- | --- |
| `/login` `/register` `/forgot-password` | Y | redirect | Y* | Y* | Y* |
| `/account/*` | redirect | Y | N† | N† | N† |
| `/dashadmin/login` | Y | Y | redirect if staff | redirect | redirect |
| `/dashadmin` | redirect | redirect | Y | Y | Y |
| `/dashadmin/catalogue/products*` | redirect | redirect | Y | 403 | Y |
| `/dashadmin/catalogue/{categories,collections,occasions,recipients}*` | redirect | redirect | Y | 403 | Y |
| `/dashadmin/content/{banners,pages,blog}*` | redirect | redirect | 403 | Y | Y |
| `/dashadmin/settings` | redirect | redirect | 403 | Y | Y |
| `/dashadmin/audit` | redirect | redirect | 403 | 403 | Y |

\* Staff may use customer auth routes but admin work uses `/dashadmin/login`.  
† Staff without CUSTOMER role cannot use customer login; customers never get admin `kind`.

Middleware + layout + `assertPermission` on mutations.
