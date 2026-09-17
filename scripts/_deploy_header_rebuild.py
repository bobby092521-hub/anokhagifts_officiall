"""Upload Header.tsx menu fix and rebuild Anokha Gift on VPS."""
import os, sys, paramiko
from pathlib import Path

PASSWORD = os.environ["AG_SSH_PASSWORD"]
LOCAL = Path(r"G:\anokhagift\src\components\layout\Header.tsx")
REMOTE = "/srv/anokhagift/src/components/layout/Header.tsx"

c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)

sftp = c.open_sftp()
sftp.put(str(LOCAL), REMOTE)
sftp.close()

def run(cmd, timeout=900):
    print("$", cmd[:160])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    code = o.channel.recv_exit_status()
    sys.stdout.buffer.write((out[-4000:] + ("\n" + err[-2000:] if err.strip() else "") + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(code)
    return out

run("chown deploy:deploy /srv/anokhagift/src/components/layout/Header.tsx")
run("sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npm run build'", timeout=900)
run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
run("curl -sS https://anokhagift.com/api/health; echo")
run("curl -sS https://anokhagift.com/api/health/database; echo")
run("curl -sS -o /dev/null -w '%{http_code}' https://anokhagift.com/; echo")
run("echo | openssl s_client -connect anokhagift.com:443 -servername anokhagift.com 2>/dev/null | openssl x509 -noout -subject -issuer -dates")
print("HEADER+SSL VERIFY DONE")
c.close()
