# Production Deployment Report

**Date:** 2026-09-17  
**Server IP:** `187.127.220.147`  
**App path:** `/srv/anokhagift`  
**Status:** LIVE — STOREFRONT ONLY (HTTP until DNS/SSL)

## Done

- Isolated from `aitechtools.tech` (nginx site untouched)
- MySQL `anokhagift_db` created
- Prisma migrations deployed (58 tables)
- Production bootstrap (roles/permissions/templates/admin)
- Next.js build + `anokhagift-web` systemd active on `:3030`
- nginx vhost for `anokhagift.com` / `www` → port 3030
- Health: `/api/health` and `/api/health/database` OK
- Commerce flags off: personalization, Razorpay, COD, Shiprocket, email

## DNS (user action)

Point both records to:

```text
187.127.220.147
```

- `anokhagift.com` A
- `www.anokhagift.com` A (or CNAME to apex)

Then on the server:

```bash
certbot --nginx -d anokhagift.com -d www.anokhagift.com
```

## Credentials

One-time file on server (root only):

```text
/root/anokhagift-CREDENTIALS.txt
```

Change admin password after first login. Delete the file. **Rotate the VPS root password** (it was shared in chat).

## Not production-ready yet

- Razorpay Test/Live
- Shiprocket
- Transactional email
- Private object storage / personalized checkout
- GST invoice professional review
- HTTPS until DNS + certbot
