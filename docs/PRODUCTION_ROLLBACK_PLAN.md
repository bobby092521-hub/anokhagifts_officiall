# Production Rollback Plan

1. **App only:** `systemctl stop anokhagift-web` then redeploy previous `/srv/anokhagift` release.
2. **nginx:** `rm /etc/nginx/sites-enabled/anokhagift && nginx -t && systemctl reload nginx` (leave aitechtools alone).
3. **Failed migration:** restore `/root/backups/anokhagift/pre_migrate_*.sql` only with explicit approval; prefer forward-fix.
4. **Feature kill switches:** set `RAZORPAY_ENABLED=false`, `SHIPROCKET_ENABLED=false`, `PERSONALIZED_CHECKOUT_ENABLED=false` and restart service.
5. Never `git reset --hard` against unknown changes; never drop `anokhagift_db` casually.
