# Production Deployment Impact Report

**Date:** 2026-09-17  
**Target:** Hostinger KVM-4 VPS `187.127.220.147`  
**Domain:** `https://anokhagift.com`  
**Isolation:** Separate from `aitechtools.tech` (do not modify that nginx site)

## Architecture

- Next.js 16.3.5 App Router + Prisma 6.19 + MariaDB
- SSR, auth, cart, checkout, Razorpay/Shiprocket adapters, webhooks, invoices, notification outbox

## Hosting decision

```text
DEPLOYMENT MODE: HOSTINGER KVM VPS (systemd + nginx reverse proxy)
```

Not shared hPanel Node Apps — full VPS with existing nginx/MariaDB/Node 20.

## Runtime plan

| Item | Value |
| --- | --- |
| App path | `/srv/anokhagift` |
| Process user | `deploy` |
| Internal port | `3030` (unused by aitechtools) |
| systemd | `anokhagift-web.service` |
| nginx site | `/etc/nginx/sites-available/anokhagift` |
| Database | `anokhagift_db` (utf8mb4) |
| Node | v20.x (engines `>=20 <23`) |

## Feature flags (initial launch)

- Storefront on
- Personalized checkout **off** (no private object storage yet)
- Razorpay **off**
- COD **off**
- Shiprocket **off**
- Email = log mode

## Security risks

- Root password was shared in chat → **rotate immediately** after deploy
- Local disk personalization storage not production-ready
- Commerce providers unverified

## Rollback

- Disable `anokhagift-web` systemd unit
- Remove nginx site symlink (leave aitechtools untouched)
- Restore MySQL from `/root/backups/anokhagift/`

## External user actions

1. Point DNS A/AAAA for `anokhagift.com` + `www` to VPS IP
2. Run certbot after DNS
3. Rotate root SSH password
4. Read once and delete `/root/anokhagift-CREDENTIALS.txt`
5. Configure object storage before personalized checkout
6. Verify Razorpay/Shiprocket/email before enabling flags
