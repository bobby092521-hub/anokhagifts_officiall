import os
import sys
import paramiko

PASSWORD = os.environ.get("AG_SSH_PASSWORD", "")
if not PASSWORD:
    sys.exit("AG_SSH_PASSWORD missing")

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(
    "187.127.220.147",
    username="root",
    password=PASSWORD,
    timeout=45,
    allow_agent=False,
    look_for_keys=False,
)

cmds = [
    "systemctl cat aitechtools-web.service 2>/dev/null | sed -n '1,45p'",
    "ls -la /srv 2>/dev/null || true",
    "ls /etc/systemd/system/*web*.service 2>/dev/null || true",
    "sed -n '1,60p' /etc/nginx/sites-available/aitechtools",
    "which certbot || true",
    "id deploy || true",
    "ss -tlnp | grep -E ':3030|:3040' || echo 'port 3030/3040 free'",
]

for cmd in cmds:
    print("===", cmd)
    _, stdout, stderr = client.exec_command(cmd, timeout=60)
    print(stdout.read().decode("utf-8", "replace"))
    err = stderr.read().decode("utf-8", "replace")
    if err.strip():
        print("ERR:", err[:800])
    print()

client.close()
