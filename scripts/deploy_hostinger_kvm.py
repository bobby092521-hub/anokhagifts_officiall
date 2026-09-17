#!/usr/bin/env python3
"""
Deploy Anokha Gift to Hostinger KVM without touching aitechtools.tech.

Requires: AG_SSH_PASSWORD in environment.
Never commits secrets. Creates DB/user/app under /srv/anokhagift on port 3030.
"""
from __future__ import annotations

import io
import os
import secrets
import string
import sys
import tarfile
import time
from pathlib import Path
from urllib.parse import quote_plus

import paramiko

HOST = "187.127.220.147"
USER = "root"
APP_DIR = "/srv/anokhagift"
APP_PORT = "3030"
DB_NAME = "anokhagift_db"
DB_USER = "anokhagift_app"
DOMAIN = "anokhagift.com"
LOCAL_ROOT = Path(__file__).resolve().parents[1]

EXCLUDE_DIRS = {
    "node_modules",
    ".next",
    ".git",
    "coverage",
    ".turbo",
    "tests",
    "agent-transcripts",
    ".data",
    "storage",
    ".npm-cache",
    "reference",
    "webapp",
    "docs",
}
EXCLUDE_FILES = {
    ".env",
    ".env.local",
    ".env.production",
    ".env.development",
}
EXCLUDE_PREFIXES = ("scripts/_deploy", "scripts\\_deploy")


def should_exclude(path: Path) -> bool:
    rel = path.relative_to(LOCAL_ROOT).as_posix()
    parts = rel.split("/")
    if any(p in EXCLUDE_DIRS for p in parts):
        return True
    if path.name in EXCLUDE_FILES:
        return True
    if any(rel.startswith(p.replace("\\", "/")) for p in EXCLUDE_PREFIXES):
        return True
    if path.suffix in {".log", ".sql"} and "migrations" not in parts:
        return True
    return False


def build_tarball() -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tar:
        for root, dirs, files in os.walk(LOCAL_ROOT):
            # Prune excluded directories in-place for speed
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith(".git")]
            for name in files:
                path = Path(root) / name
                if should_exclude(path):
                    continue
                arcname = path.relative_to(LOCAL_ROOT).as_posix()
                tar.add(path, arcname=arcname, recursive=False)
    return buf.getvalue()


def gen_password(n: int = 24) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(n))


def run(client: paramiko.SSHClient, cmd: str, timeout: int = 600) -> tuple[int, str, str]:
    print(f"\n$ {cmd[:200]}{'…' if len(cmd) > 200 else ''}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        sys.stdout.buffer.write((out[-4000:] + "\n").encode("utf-8", "replace"))
        sys.stdout.buffer.flush()
    if err.strip():
        sys.stdout.buffer.write(("STDERR: " + err[-2000:] + "\n").encode("utf-8", "replace"))
        sys.stdout.buffer.flush()
    if code != 0:
        raise RuntimeError(f"Command failed ({code}): {cmd}\n{err}")
    return code, out, err


def main() -> None:
    password = os.environ.get("AG_SSH_PASSWORD")
    if not password:
        sys.exit("Set AG_SSH_PASSWORD")

    print("Building source tarball (no node_modules/.env)…")
    tarball = build_tarball()
    print(f"Tarball size: {len(tarball) / 1024 / 1024:.1f} MB")

    db_pass = gen_password(28)
    auth_secret = secrets.token_urlsafe(48)
    admin_pass = gen_password(20)
    admin_email = "admin@anokhagift.com"
    cron_secret = secrets.token_urlsafe(32)

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        HOST,
        username=USER,
        password=password,
        timeout=60,
        allow_agent=False,
        look_for_keys=False,
    )

    # Safety: confirm aitechtools nginx site untouched baseline exists
    run(client, "test -f /etc/nginx/sites-enabled/aitechtools && echo aitechtools_ok")

    run(client, f"mkdir -p {APP_DIR} /tmp/anokhagift-upload && chown -R deploy:deploy {APP_DIR}")

    print("Uploading tarball…")
    sftp = client.open_sftp()
    remote_tar = "/tmp/anokhagift-upload/app.tar.gz"
    try:
        sftp.remove(remote_tar)
    except OSError:
        pass
    with sftp.file(remote_tar, "wb") as rf:
        rf.write(tarball)
        rf.flush()
    # Ensure size matches (detect leftover truncation issues)
    st = sftp.stat(remote_tar)
    if st.st_size != len(tarball):
        raise RuntimeError(f"Upload size mismatch: remote={st.st_size} local={len(tarball)}")
    sftp.close()
    print(f"Uploaded {st.st_size} bytes")

    run(
        client,
        f"find {APP_DIR} -mindepth 1 -maxdepth 1 -exec rm -rf {{}} +; "
        f"mkdir -p {APP_DIR} && "
        f"tar -xzf {remote_tar} -C {APP_DIR} && chown -R deploy:deploy {APP_DIR} && "
        f"ls -la {APP_DIR} | head -30",
    )

    # MySQL database + user (do not drop if exists with data — only create)
    db_sql = f"""
CREATE DATABASE IF NOT EXISTS `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '{DB_USER}'@'localhost' IDENTIFIED BY '{db_pass}';
ALTER USER '{DB_USER}'@'localhost' IDENTIFIED BY '{db_pass}';
GRANT ALL PRIVILEGES ON `{DB_NAME}`.* TO '{DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SELECT COUNT(*) AS table_count FROM information_schema.tables WHERE table_schema='{DB_NAME}';
"""
    # Write SQL via sftp to avoid shell escaping issues
    sftp = client.open_sftp()
    with sftp.file("/tmp/anokhagift-upload/init_db.sql", "w") as f:
        f.write(db_sql)
    sftp.close()
    run(client, "mysql < /tmp/anokhagift-upload/init_db.sql")

    # Backup empty/new DB before migrate
    run(
        client,
        "mkdir -p /root/backups/anokhagift && "
        f"mysqldump --single-transaction --routines --triggers {DB_NAME} "
        "> /root/backups/anokhagift/pre_migrate_$(date +%Y%m%d_%H%M%S).sql && "
        "ls -lh /root/backups/anokhagift | tail -5",
    )

    db_url = (
        f"mysql://{DB_USER}:{quote_plus(db_pass)}@127.0.0.1:3306/{DB_NAME}"
        f"?connection_limit=5&pool_timeout=20"
    )

    env_body = f"""NODE_ENV=production
APP_URL=https://{DOMAIN}
NEXT_PUBLIC_APP_URL=https://{DOMAIN}
DATABASE_URL="{db_url}"
AUTH_SECRET="{auth_secret}"
PORT={APP_PORT}
HOST=127.0.0.1

PUBLIC_STOREFRONT_ENABLED=true
CUSTOMER_REGISTRATION_ENABLED=true
PERSONALIZED_CHECKOUT_ENABLED=false
RAZORPAY_ENABLED=false
COD_ENABLED=false
SHIPROCKET_ENABLED=false
TRANSACTIONAL_EMAIL_ENABLED=false
NOTIFICATION_PROVIDER=log

RAZORPAY_MODE=test
SHIPROCKET_MODE=test

CRON_SECRET="{cron_secret}"

PRODUCTION_ADMIN_EMAIL={admin_email}
PRODUCTION_ADMIN_PASSWORD="{admin_pass}"
"""

    sftp = client.open_sftp()
    with sftp.file(f"{APP_DIR}/.env", "w") as f:
        f.write(env_body)
    sftp.close()
    run(client, f"chown deploy:deploy {APP_DIR}/.env && chmod 600 {APP_DIR}/.env")

    # Save one-time credentials for operator (not web-accessible)
    creds = f"""Anokha Gift production bootstrap credentials
Created: {time.strftime('%Y-%m-%d %H:%M:%S UTC', time.gmtime())}
App dir: {APP_DIR}
URL (after DNS): https://{DOMAIN}
IP: {HOST}
Port (internal): {APP_PORT}

Admin login: {admin_email}
Admin password: {admin_pass}

DB name: {DB_NAME}
DB user: {DB_USER}
DB password: {db_pass}

Delete this file after storing credentials securely.
Rotate the server root password (it was shared in chat).
"""
    sftp = client.open_sftp()
    with sftp.file("/root/anokhagift-CREDENTIALS.txt", "w") as f:
        f.write(creds)
    sftp.close()
    run(client, "chmod 600 /root/anokhagift-CREDENTIALS.txt")

    # Install + migrate + bootstrap + build as deploy user
    remote_script = f"""set -euo pipefail
cd {APP_DIR}
export NVM_DIR=""
# Use system node 20
node -v
npm -v
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npm ci --legacy-peer-deps'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma generate'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate status' || true
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate deploy'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate status'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && NODE_ENV=production npm run db:bootstrap:production'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && NODE_ENV=production npm run db:bootstrap:production'
sudo -u deploy -H bash -lc 'cd {APP_DIR} && npm run build'
mysql -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='{DB_NAME}'"
"""
    sftp = client.open_sftp()
    with sftp.file("/tmp/anokhagift-upload/install.sh", "w") as f:
        f.write(remote_script)
    sftp.close()
    run(client, "bash /tmp/anokhagift-upload/install.sh", timeout=1800)

    # systemd unit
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
    sftp = client.open_sftp()
    with sftp.file("/etc/systemd/system/anokhagift-web.service", "w") as f:
        f.write(unit)
    sftp.close()

    # nginx site — HTTP only until DNS + certbot
    nginx = f"""# Anokha Gift — separate from aitechtools.tech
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
    with sftp.file("/etc/nginx/sites-available/anokhagift", "w") as f:
        f.write(nginx)
    sftp.close()

    run(
        client,
        "ln -sfn /etc/nginx/sites-available/anokhagift /etc/nginx/sites-enabled/anokhagift && "
        "nginx -t && systemctl reload nginx && "
        "systemctl daemon-reload && "
        "systemctl enable anokhagift-web && "
        "systemctl restart anokhagift-web && "
        "sleep 3 && systemctl is-active anokhagift-web && "
        f"curl -sS -o /dev/null -w '%{{http_code}}' http://127.0.0.1:{APP_PORT}/api/health && echo && "
        f"curl -sS http://127.0.0.1:{APP_PORT}/api/health && echo && "
        f"curl -sS http://127.0.0.1:{APP_PORT}/api/health/database && echo && "
        "test -f /etc/nginx/sites-enabled/aitechtools && echo aitechtools_still_enabled && "
        "ls -la /etc/nginx/sites-enabled/",
    )

    # Clear production admin password from .env after bootstrap (keep file note)
    run(
        client,
        f"sed -i '/^PRODUCTION_ADMIN_PASSWORD=/d' {APP_DIR}/.env && "
        f"sed -i '/^PRODUCTION_ADMIN_EMAIL=/d' {APP_DIR}/.env && "
        "systemctl restart anokhagift-web",
    )

    print("\n=== DEPLOY COMPLETE ===")
    print(f"Server IP: {HOST}")
    print(f"Point DNS A records for {DOMAIN} and www.{DOMAIN} to {HOST}")
    print("After DNS propagates, run on server:")
    print(f"  certbot --nginx -d {DOMAIN} -d www.{DOMAIN}")
    print("Credentials saved on server: /root/anokhagift-CREDENTIALS.txt (chmod 600)")
    print("aitechtools.tech nginx site was not modified.")
    client.close()


if __name__ == "__main__":
    main()
