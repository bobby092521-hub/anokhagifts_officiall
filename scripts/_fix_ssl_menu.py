import os, sys, paramiko

PASSWORD = os.environ.get("AG_SSH_PASSWORD", "")
if not PASSWORD:
    sys.exit("AG_SSH_PASSWORD missing")

c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)

cmds = [
    "set -e; echo '=== nginx anokhagift ==='; cat /etc/nginx/sites-available/anokhagift",
    "echo '=== certs ==='; ls -la /etc/letsencrypt/live/ 2>/dev/null || echo no_letsencrypt; ls /etc/nginx/sites-enabled/",
    "echo '=== dns ==='; getent hosts anokhagift.com www.anokhagift.com || true",
    "echo '=== ssl peek ==='; echo | openssl s_client -connect 127.0.0.1:443 -servername anokhagift.com 2>/dev/null | openssl x509 -noout -subject -issuer -dates 2>/dev/null || echo no_local_443_cert",
    "echo | openssl s_client -connect anokhagift.com:443 -servername anokhagift.com 2>/dev/null | openssl x509 -noout -subject -issuer -dates 2>/dev/null || echo openssl_failed",
    "systemctl is-active anokhagift-web; curl -sS -H 'Host: anokhagift.com' http://127.0.0.1/api/health; echo",
    "cd /srv/anokhagift && sudo -u deploy -H bash -lc 'cd /srv/anokhagift && node -e \"const {PrismaClient}=require(\\\"@prisma/client\\"); const p=new PrismaClient(); (async()=>{ console.log(JSON.stringify({products:await p.product.count(), cats:await p.category.count(), banners:await p.banner.count(), pages:await p.page.count()})); await p.\\$disconnect(); })()\"'",
]
for cmd in cmds:
    print("\n$", cmd[:100])
    _, o, e = c.exec_command(cmd, timeout=60)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    sys.stdout.buffer.write((out + (err[:500] if err.strip() else "")).encode("utf-8", "replace"))
    sys.stdout.buffer.flush()

c.close()
