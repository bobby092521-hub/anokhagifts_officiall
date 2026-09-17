import os, sys, paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
APP_DIR = "/srv/anokhagift"
APP_PORT = "3030"
DOMAIN = "anokhagift.com"

def run(client, cmd, timeout=120):
    print("$", cmd[:200])
    _, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    sys.stdout.buffer.write((out + ("\nSTDERR:\n" + err if err.strip() else "") + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(f"failed {code}")
    return out

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect("187.127.220.147", username="root", password=PASSWORD, timeout=60, allow_agent=False, look_for_keys=False)

# Confirm migrate status quickly
run(client, f"sudo -u deploy -H bash -lc 'cd {APP_DIR} && npx prisma migrate status'")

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

run(client, "ln -sfn /etc/nginx/sites-available/anokhagift /etc/nginx/sites-enabled/anokhagift")
run(client, "nginx -t")
run(client, "systemctl reload nginx")
run(client, "systemctl daemon-reload")
run(client, "systemctl enable anokhagift-web")
run(client, "systemctl restart anokhagift-web")
run(client, "sleep 4; systemctl is-active anokhagift-web; systemctl --no-pager -l status anokhagift-web | head -25")
run(client, f"curl -sS http://127.0.0.1:{APP_PORT}/api/health; echo; curl -sS http://127.0.0.1:{APP_PORT}/api/health/database; echo")
run(client, "curl -sS -o /dev/null -w '%{http_code}' -H 'Host: anokhagift.com' http://127.0.0.1/; echo")
run(client, "test -f /etc/nginx/sites-enabled/aitechtools && echo aitechtools_untouched; ls -la /etc/nginx/sites-enabled/")

# strip bootstrap secrets from env if present
run(client, f"sed -i '/^PRODUCTION_ADMIN_PASSWORD=/d' {APP_DIR}/.env; sed -i '/^PRODUCTION_ADMIN_EMAIL=/d' {APP_DIR}/.env; systemctl restart anokhagift-web; sleep 2; systemctl is-active anokhagift-web")

# bootstrap twice already done; ensure admin exists note
run(client, "test -f /root/anokhagift-CREDENTIALS.txt && echo credentials_file_ok || echo credentials_missing")

print("SERVICE UP")
print("DNS A RECORD TARGET: 187.127.220.147")
client.close()
