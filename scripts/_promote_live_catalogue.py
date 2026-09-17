"""Promote live catalogue on VPS and redeploy UI fixes."""
import os, sys, paramiko
from pathlib import Path

PASSWORD = os.environ["AG_SSH_PASSWORD"]
ROOT = Path(r"G:\anokhagift")
FILES = [
    ("prisma/promote-production-catalogue.ts", "/srv/anokhagift/prisma/promote-production-catalogue.ts"),
    ("package.json", "/srv/anokhagift/package.json"),
    ("src/components/catalogue/ProductDetailPanel.tsx", "/srv/anokhagift/src/components/catalogue/ProductDetailPanel.tsx"),
    ("src/components/catalogue/ProductCard.tsx", "/srv/anokhagift/src/components/catalogue/ProductCard.tsx"),
]

c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)

sftp = c.open_sftp()
for local, remote in FILES:
    sftp.put(str(ROOT / local), remote)
    print("uploaded", local)
sftp.close()

def run(cmd, timeout=900):
    print("$", cmd[:180])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    code = o.channel.recv_exit_status()
    sys.stdout.buffer.write((out[-5000:] + ("\nSTDERR:\n" + err[-2000:] if err.strip() else "") + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    if code != 0:
        raise SystemExit(f"fail {code}")
    return out

run("chown -R deploy:deploy /srv/anokhagift/prisma/promote-production-catalogue.ts /srv/anokhagift/package.json /srv/anokhagift/src/components/catalogue")
run("sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npx tsx prisma/promote-production-catalogue.ts'")
# Enable COD in env for checkout without Razorpay
run(
    "python3 - <<'PY'\n"
    "from pathlib import Path\n"
    "p=Path('/srv/anokhagift/.env')\n"
    "t=p.read_text()\n"
    "repl={'COD_ENABLED=false':'COD_ENABLED=true','PERSONALIZED_CHECKOUT_ENABLED=false':'PERSONALIZED_CHECKOUT_ENABLED=true'}\n"
    "for a,b in repl.items():\n"
    "    t=t.replace(a,b)\n"
    "if 'COD_ENABLED=' not in t: t+='\\nCOD_ENABLED=true\\n'\n"
    "if 'PERSONALIZED_CHECKOUT_ENABLED=' not in t: t+='\\nPERSONALIZED_CHECKOUT_ENABLED=true\\n'\n"
    "p.write_text(t)\n"
    "print('flags_ok')\n"
    "PY"
)
run("sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npm run build'", timeout=900)
run("systemctl restart anokhagift-web; sleep 3; systemctl is-active anokhagift-web")
run("curl -sS https://anokhagift.com/api/health/database; echo")
run("curl -sS https://anokhagift.com/products/dev-photo-cushion | tr '\\n' ' ' | grep -oE '\\[DEV\\]|Photo Print Cushion|Approve preview|Add to cart|Not offered' | head -20")
run("curl -sS https://anokhagift.com/products/dev-celebration-hamper | tr '\\n' ' ' | grep -oE '\\[DEV\\]|Celebration Gift Hamper|Add to cart|Approve preview|Not offered' | head -20")
print("LIVE CATALOGUE DONE")
c.close()
