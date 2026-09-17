# Production Domain & SSL

**Canonical:** `https://anokhagift.com`  
**Server IP:** `187.127.220.147`

## DNS (at domain registrar)

| Host | Type | Value |
| --- | --- | --- |
| `@` / anokhagift.com | A | 187.127.220.147 |
| `www` | A or CNAME | 187.127.220.147 / anokhagift.com |

## After DNS propagates

```bash
certbot --nginx -d anokhagift.com -d www.anokhagift.com
```

HTTP vhost is already live. Certbot will add HTTPS and redirects.

Do not force HSTS until certificate is valid (app already sends HSTS in production Next config — ensure cert is ready before relying on browsers).
