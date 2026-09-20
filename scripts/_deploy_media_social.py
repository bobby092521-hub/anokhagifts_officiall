"""Deploy media folders + social settings wiring to VPS."""
import os
import sys
from pathlib import Path

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
ROOT = Path(r"G:\anokhagift")
REMOTE_APP = "/srv/anokhagift"

FILES = [
    "src/lib/media/storage.ts",
    "src/app/actions/admin/media.ts",
    "src/app/actions/admin/catalogue.ts",
    "src/components/admin/ImageUploadField.tsx",
    "src/components/admin/TaxonomyForm.tsx",
    "src/components/admin/ContentEditorForm.tsx",
    "src/components/admin/ProductManagePanels.tsx",
    "src/components/layout/AnnouncementBar.tsx",
    "src/components/layout/Footer.tsx",
    "src/components/layout/SiteShell.tsx",
    "src/components/layout/WhatsAppButton.tsx",
    "src/app/(storefront)/layout.tsx",
    "src/lib/admin/revalidate.ts",
    "src/app/dashadmin/catalogue/categories/new/page.tsx",
    "src/app/dashadmin/catalogue/categories/[id]/edit/page.tsx",
    "src/app/dashadmin/catalogue/collections/new/page.tsx",
    "src/app/dashadmin/catalogue/collections/[id]/edit/page.tsx",
    "src/app/dashadmin/catalogue/occasions/new/page.tsx",
    "src/app/dashadmin/catalogue/occasions/[id]/edit/page.tsx",
    "src/app/dashadmin/catalogue/recipients/new/page.tsx",
    "src/app/dashadmin/catalogue/recipients/[id]/edit/page.tsx",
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
    remote = f"{REMOTE_APP}/{rel.replace(chr(92), '/')}"
    print("put", rel)
    ensure_remote_dir(remote)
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


run(
    "mkdir -p /srv/anokhagift/storage/uploads/{banner,products,category,collections,occasions,recipients,blog} "
    "&& chown -R deploy:deploy /srv/anokhagift/storage /srv/anokhagift/src/app/actions/admin "
    "/srv/anokhagift/src/components/admin /srv/anokhagift/src/components/layout "
    "/srv/anokhagift/src/lib/media /srv/anokhagift/src/lib/admin "
    "/srv/anokhagift/src/app/dashadmin /srv/anokhagift/src/app/\\(storefront\\)"
)
run("sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npm run build'", timeout=900)
run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
run("curl -sS -o /dev/null -w '%{http_code}' https://anokhagift.com/; echo")
print("MEDIA+SOCIAL DEPLOY DONE")
c.close()
