"""Resume Anokha Gift install on VPS after partial deploy (env + DB already created)."""
from __future__ import annotations

import os
import sys
import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
APP_DIR = "/srv/anokhagift"
APP_PORT = "3030"
DOMAIN = "anokhagift.com"
DB_NAME = "anokhagift_db"


def run(client, cmd, timeout=1800):
    print("$", cmd[:180])
    _, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    sys.stdout.buffer.write((out[-5000:] + "\n").encode("utf-8", "replace"))
    if err.strip():
        sys.stdout.buffer.write(("STDERR:\n" + err[-3000:] + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(f"failed {code}: {cmd}")
    return out


client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(
    "187.127.220.147",
    username="root",
    password=PASSWORD,
    timeout=60,
    allow_agent=False,
    look_for_keys=False,
)

# Ensure .env still present
run(client, f"test -f {APP_DIR}/.env && echo env_ok && ls -la {APP_DIR}/.env")

install = f"""set -euo pipefail
cd {APP_DIR}
node -v
npm -v
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npm ci --legacy-peer-deps'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma generate'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate deploy'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate status'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && NODE_ENV=production npm run db:bootstrap:production'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && NODE_ENV=production npm run db:bootstrap:production'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npm run build'
mysql -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='{DB_NAME}'"
"""
sftp = client.open_sftp()
with sftp.file("/tmp/anokhagift-upload/install2.sh", "w") as f:
    f.write(install)
sftp.close()
run(client, "bash /tmp/anokhagift-upload/install2.sh", timeout=1800)

unit = f"""[Unit]
Description=Anokha Gift Next.js storefront
After=network.target mariadb.service
Wants=mariadb.service

[Service]
User=deploy
Group=deploy
WorkingDirectory={APP_DIR}
Environment=NODE_ENV=production
Environment=PORT={APP_PORT}
EnvironmentFile={APP_DIR}/.env
ExecStart=/usr/bin/npm run start -- -H 127.0.0.1 -p {APP_PORT}
Restart=always
RestartSec=3
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
"""

nginx = f"""# Anokha Gift — isolated from aitechtools.tech
server {{
    listen 80;
    listen [::]:80;
    server_name {DOMAIN} www.{DOMAIN};

    client_max_body_size 25m;

    location / {{
        proxy_pass http://127.0.0.1:{APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
    }}
}}
"""

sftp = client.open_sftp()
with sftp.file("/etc/systemd/system/anokhagift-web.service", "w") as f:
    f.write(unit)
with sftp.file("/etc/nginx/sites-available/anokhagift", "w") as f:
    f.write(nginx)
sftp.close()

run(
    client,
    "ln -sfn /etc/nginx/sites-available/anokhagift /etc/nginx/sites-enabled/anokhagift && "
    "nginx -t && systemctl reload nginx && "
    "systemctl daemon-reload && systemctl enable anokhagift-web && "
    "systemctl restart anokhagift-web && sleep 4 && "
    "systemctl is-active anokhagift-web && "
    f"curl -sS http://127.0.0.1:{APP_PORT}/api/health && echo && "
    f"curl -sS http://127.0.0.1:{APP_PORT}/api/health/database && echo && "
    "test -f /etc/nginx/sites-enabled/aitechtools && echo aitechtools_untouched && "
    "ls /etc/nginx/sites-enabled/",
)

# Remove bootstrap secrets from live env
run(
    client,
    f"sed -i '/^PRODUCTION_ADMIN_PASSWORD=/d' {APP_DIR}/.env; "
    f"sed -i '/^PRODUCTION_ADMIN_EMAIL=/d' {APP_DIR}/.env; "
    "systemctl restart anokhagift-web; sleep 2; systemctl is-active anokhagift-web",
)

print("RESUME DEPLOY COMPLETE")
print("IP: 187.127.220.147")
print("Point DNS A for anokhagift.com and www to 187.127.220.147")
print("Then: certbot --nginx -d anokhagift.com -d www.anokhagift.com")
print("Credentials: /root/anokhagift-CREDENTIALS.txt")
client.close()
