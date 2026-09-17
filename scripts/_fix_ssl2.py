import os, sys, paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)

def run(cmd, timeout=120):
    print("\n$", cmd[:160])
    _, o, e = c.exec_command(cmd, timeout=timeout)
    out = o.read().decode("utf-8", "replace")
    err = e.read().decode("utf-8", "replace")
    sys.stdout.buffer.write((out[-5000:] + ("\n" + err[-1500:] if err.strip() else "") + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    return out, err

run("cat /etc/nginx/sites-available/anokhagift")
run("ls -la /etc/letsencrypt/live 2>/dev/null || echo no_le")
run("getent hosts anokhagift.com; getent hosts www.anokhagift.com; curl -sI https://anokhagift.com 2>&1 | head -20")
run("journalctl -u anokhagift-web -n 80 --no-pager")
run("cd /srv/anokhagift && sudo -u deploy bash -lc 'cd /srv/anokhagift && npx tsx -e \"import {PrismaClient} from \\\"@prisma/client\\\"; const p=new PrismaClient(); const r={products:await p.product.count(),categories:await p.category.count(),banners:await p.banner.count()}; console.log(r); await p.\\$disconnect();\"'")
c.close()
