"""Deploy CMS legal pages + footer wiring to VPS and upsert DB content."""
import os
import sys
from pathlib import Path

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
ROOT = Path(r"G:\anokhagift")
REMOTE_APP = "/srv/anokhagift"

FILES = [
    "content/cms-pages/privacy-policy.html",
    "content/cms-pages/terms.html",
    "content/cms-pages/replacement-policy.html",
    "content/cms-pages/shipping-policy.html",
    "content/cms-pages/book-an-appointment.html",
    "src/content/legalCmsPages.ts",
    "scripts/upsert-legal-cms-pages.ts",
    "prisma/seed.ts",
    "src/components/content/PublishedCmsPage.tsx",
    "src/components/admin/ContentEditorForm.tsx",
    "src/lib/navigation.ts",
    "src/app/sitemap.ts",
    "src/app/globals.css",
    "src/app/(storefront)/book-an-appointment/page.tsx",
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
    print("$$", cmd[:200])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    code = o.channel.recv_exit_status()
    sys.stdout.buffer.write(
        (
            out[-2500:]
            + (("\n" + err[-1500:]) if err.strip() else "")
            + f"\n[exit {code}]\n"
        ).encode("utf-8", "replace")
    )
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(code)


run(
    "chown -R deploy:deploy "
    f"{REMOTE_APP}/content "
    f"{REMOTE_APP}/src/content "
    f"{REMOTE_APP}/scripts/upsert-legal-cms-pages.ts "
    f"{REMOTE_APP}/prisma/seed.ts "
    f"{REMOTE_APP}/src/components/content/PublishedCmsPage.tsx "
    f"{REMOTE_APP}/src/components/admin/ContentEditorForm.tsx "
    f"{REMOTE_APP}/src/lib/navigation.ts "
    f"{REMOTE_APP}/src/app/sitemap.ts "
    f"{REMOTE_APP}/src/app/globals.css "
    f"'{REMOTE_APP}/src/app/(storefront)/book-an-appointment'"
)

run(
    "sudo -u deploy -H bash -lc "
    f"'cd {REMOTE_APP} && npx tsx scripts/upsert-legal-cms-pages.ts'",
    180,
)

run(
    "sudo -u deploy -H bash -lc "
    f"'cd {REMOTE_APP} && npm run build'",
    900,
)

run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
print("LEGAL CMS DEPLOY DONE")
c.close()
