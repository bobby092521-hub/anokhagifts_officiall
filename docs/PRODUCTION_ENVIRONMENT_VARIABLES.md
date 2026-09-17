# Production Environment Variables

Do not store real secrets in git. Enter values only in `/srv/anokhagift/.env` on the server (chmod 600).

| Variable | Class | Notes |
| --- | --- | --- |
| `NODE_ENV` | Required | `production` |
| `APP_URL` | Required | `https://anokhagift.com` |
| `NEXT_PUBLIC_APP_URL` | Public | Same as APP_URL |
| `DATABASE_URL` | Secret | mysql URL + `connection_limit=5&pool_timeout=20` |
| `AUTH_SECRET` | Secret | ≥32 chars, unique to production |
| `PORT` | Runtime | `3030` |
| `PUBLIC_STOREFRONT_ENABLED` | Flag | `true` |
| `CUSTOMER_REGISTRATION_ENABLED` | Flag | `true` |
| `PERSONALIZED_CHECKOUT_ENABLED` | Flag | `false` until object storage |
| `RAZORPAY_ENABLED` | Flag | `false` until Test Mode verified |
| `COD_ENABLED` | Flag | `false` initially |
| `SHIPROCKET_ENABLED` | Flag | `false` |
| `TRANSACTIONAL_EMAIL_ENABLED` | Flag | `false` until SMTP |
| `NOTIFICATION_PROVIDER` | Optional | `log` until real provider |
| `RAZORPAY_*` | Feature secret | Test mode only initially |
| `SHIPROCKET_*` | Feature secret | Writes disabled |
| `CRON_SECRET` | Secret | For future protected cron HTTP |
| `PRODUCTION_ADMIN_*` | Bootstrap only | Removed from `.env` after bootstrap |

Generate secrets with a password manager or `openssl rand -base64 48`.
