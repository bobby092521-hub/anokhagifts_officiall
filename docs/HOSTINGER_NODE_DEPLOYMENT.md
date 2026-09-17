# Hostinger KVM Node Deployment — Anokha Gift

## Isolation

- App: `/srv/anokhagift`
- Port: `127.0.0.1:3030`
- systemd: `anokhagift-web.service`
- nginx: `/etc/nginx/sites-available/anokhagift`
- **Does not modify** `/etc/nginx/sites-enabled/aitechtools`

## Commands

```bash
systemctl status anokhagift-web
systemctl restart anokhagift-web
journalctl -u anokhagift-web -f
nginx -t && systemctl reload nginx
```

## After DNS

```bash
certbot --nginx -d anokhagift.com -d www.anokhagift.com
```

## Deploy updates

Use `scripts/deploy_hostinger_kvm.py` from a secure machine with `AG_SSH_PASSWORD` set, or rsync source and:

```bash
cd /srv/anokhagift
sudo -u deploy npm ci --legacy-peer-deps
sudo -u deploy npx prisma migrate deploy
sudo -u deploy npm run build
systemctl restart anokhagift-web
```

Never run `prisma db seed` or `migrate reset` on production.
