"""Deploy admin product filters + occasion listing filters."""
import os
import sys
from pathlib import Path

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
ROOT = Path(r"G:\anokhagift")
REMOTE_APP = "/srv/anokhagift"

FILES = [
    "src/features/content/queries/index.ts",
    "src/app/dashadmin/catalogue/page.tsx",
    "src/app/dashadmin/catalogue/products/page.tsx",
    "src/features/catalogue/queries/index.ts",
    "src/components/catalogue/CatalogueFilterBar.tsx",
    "src/components/catalogue/CatalogueListingPage.tsx",
    "src/app/(storefront)/occasions/[slug]/page.tsx",
]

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


def ensure_remote_dir(remote_file: str) -> None:
    parts = remote_file.strip("/").split("/")[:-1]
    cur = ""
    for p in parts:
        cur += "/" + p
        try:
            sftp.stat(cur)
        except OSError:
            sftp.mkdir(cur)


for rel in FILES:
    local = ROOT / rel
    remote = f"{REMOTE_APP}/{rel}"
    if not local.exists():
        raise SystemExit(f"missing {local}")
    ensure_remote_dir(remote)
    sftp.put(str(local), remote)
    print("uploaded", rel)

sftp.close()


def run(cmd: str, timeout: int = 900) -> None:
    print("$$", cmd[:180])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    code = o.channel.recv_exit_status()
    sys.stdout.buffer.write(
        (
            out[-2000:]
            + (("\n" + err[-1200:]) if err.strip() else "")
            + f"\n[exit {code}]\n"
        ).encode("utf-8", "replace")
    )
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(code)


run(
    "chown -R deploy:deploy "
    f"{REMOTE_APP}/src/features/content/queries/index.ts "
    f"{REMOTE_APP}/src/app/dashadmin/catalogue/page.tsx "
    f"{REMOTE_APP}/src/app/dashadmin/catalogue/products/page.tsx "
    f"{REMOTE_APP}/src/features/catalogue/queries/index.ts "
    f"{REMOTE_APP}/src/components/catalogue/CatalogueFilterBar.tsx "
    f"{REMOTE_APP}/src/components/catalogue/CatalogueListingPage.tsx "
    f"'{REMOTE_APP}/src/app/(storefront)/occasions'"
)

run(
    "sudo -u deploy -H bash -lc "
    f"'cd {REMOTE_APP} && npm run build'",
    900,
)
run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
print("FILTERS DEPLOY DONE")
c.close()
