import os
import sys
import paramiko

HOST = "187.127.220.147"
USER = "root"
# Password from env only — never hardcode in repo docs
PASSWORD = os.environ.get("AG_SSH_PASSWORD", "")

if not PASSWORD:
    print("AG_SSH_PASSWORD not set", file=sys.stderr)
    sys.exit(1)

cmds = [
    "uname -a; . /etc/os-release; echo $PRETTY_NAME",
    "node -v 2>/dev/null || true; npm -v 2>/dev/null || true; which node npm nginx mysql mariadb 2>/dev/null || true",
    "systemctl is-active nginx 2>/dev/null || true; systemctl is-active mysql 2>/dev/null || true; systemctl is-active mariadb 2>/dev/null || true",
    "ss -tlnp | head -50",
    "ls -la /var/www 2>/dev/null || true; ls -la /home 2>/dev/null || true",
    "ls -la /etc/nginx/sites-enabled 2>/dev/null || true; ls -la /etc/nginx/conf.d 2>/dev/null || true",
    "grep -RHn 'server_name\\|aitechtools\\|root \\|proxy_pass' /etc/nginx/sites-enabled /etc/nginx/conf.d /etc/nginx/nginx.conf 2>/dev/null | head -120 || true",
    "pm2 list 2>/dev/null || true; docker ps 2>/dev/null | head -20 || true",
    "systemctl list-units --type=service --state=running 2>/dev/null | grep -Ei 'node|next|aitech|pm2|nginx|mysql|maria|caddy|apache' || true",
    "df -h / | tail -1; free -h | head -2; nproc",
    "mysql -e 'SHOW DATABASES;' 2>/dev/null || mariadb -e 'SHOW DATABASES;' 2>/dev/null || true",
]

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(
    HOST,
    username=USER,
    password=PASSWORD,
    timeout=45,
    allow_agent=False,
    look_for_keys=False,
)

for cmd in cmds:
    print("===", cmd[:120])
    stdin, stdout, stderr = client.exec_command(cmd, timeout=120)
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    sys.stdout.write(out)
    if err.strip():
        sys.stdout.write("ERR: " + err[:1500] + "\n")
    print("exit", code)
    print()

client.close()
