"""Upload taxonomy card readability fix and rebuild on VPS."""
import os
import sys
from pathlib import Path

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
ROOT = Path(r"G:\anokhagift")
REMOTE_APP = "/srv/anokhagift"

UPLOADS = [
    ROOT / "src" / "components" / "catalogue" / "TaxonomyCard.tsx",
    ROOT / "src" / "app" / "globals.css",
] + list((ROOT / "public" / "placeholders").glob("occasion-*.svg")) + list(
    (ROOT / "public" / "placeholders").glob("category-*.svg")
) + list((ROOT / "public" / "placeholders").glob("recipient-*.svg"))


def remote_path(local: Path) -> str:
    rel = local.relative_to(ROOT).as_posix()
    return f"{REMOTE_APP}/{rel}"


c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect(
    "187.127.220.147",
    username="root",
    password=PASSWORD,
    timeout=45,
    allow_agent=False,
    look_for_keys=False,
)

sftp = c.open_sftp()
for local in UPLOADS:
    remote = remote_path(local)
    print("put", local.name, "->", remote)
    sftp.put(str(local), remote)
sftp.close()


def run(cmd: str, timeout: int = 900) -> str:
    print("$", cmd[:180])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    code = o.channel.recv_exit_status()
    sys.stdout.buffer.write(
        (out[-5000:] + ("\n" + err[-2000:] if err.strip() else "") + "\n").encode(
            "utf-8", "replace"
        )
    )
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(code)
    return out


paths = " ".join(remote_path(p) for p in UPLOADS)
run(f"chown deploy:deploy {paths}")
run("sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npm run build'", timeout=900)
run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
run("curl -sS -o /dev/null -w '%{http_code}' https://anokhagift.com/; echo")
run(
    "curl -sS https://anokhagift.com/ | tr '\\n' ' ' | grep -oE 'Shop by Occasion|Shop now|Birthday|Wedding|text-brand-blue' | head -20"
)
print("TAXONOMY CARD DEPLOY DONE")
c.close()
