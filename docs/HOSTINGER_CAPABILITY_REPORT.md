# Hostinger Capability Report (KVM-4)

| Check | Result |
| --- | --- |
| Plan | Hostinger KVM-4 VPS |
| OS | Ubuntu 24.04.4 LTS |
| Node.js | v20.20.2 |
| npm | 10.8.2 |
| nginx | Active (reverse proxy) |
| MariaDB | Active (127.0.0.1:3306) |
| SSH | Available (root) |
| Certbot | Installed |
| Cron | Available via system crontab |
| Writable storage | Yes under `/srv` |
| Memory | ~15 GiB |
| Disk | ~193G (~14% used at audit) |
| Existing apps | aitechtools (+ others) on ports 3000–3020 |

**Decision:** Node.js application runtime supported. Proceed with isolated Anokha Gift deploy.
