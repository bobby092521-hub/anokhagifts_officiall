import os, sys, paramiko
pw = os.environ.get("AG_SSH_PASSWORD")
if not pw:
    print("NO_PASS")
    sys.exit(0)
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=pw, timeout=30, allow_agent=False, look_for_keys=False)
for cmd in [
    "systemctl is-active anokhagift-web",
    "curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:3030/api/health; echo",
    "curl -sS -o /dev/null -w '%{http_code}' -H 'Host: anokhagift.com' http://127.0.0.1/; echo",
    "nginx -t 2>&1 | tail -2",
]:
    _, o, e = c.exec_command(cmd, timeout=30)
    print(cmd, "=>", o.read().decode().strip(), e.read().decode().strip()[:200])
c.close()
