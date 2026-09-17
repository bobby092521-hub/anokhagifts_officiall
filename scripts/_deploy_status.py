import os, sys, paramiko
c=paramiko.SSHClient();c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect('187.127.220.147',username='root',password=os.environ['AG_SSH_PASSWORD'],timeout=45,allow_agent=False,look_for_keys=False)
cmds=[
"ls -la /srv/anokhagift | head -25",
"test -d /srv/anokhagift/node_modules && echo has_nm || echo no_nm",
"test -d /srv/anokhagift/.next && echo has_next || echo no_next",
"test -f /srv/anokhagift/.env && echo has_env || echo no_env",
"mysql -N -e \"SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='anokhagift_db'\"",
"npx --yes prisma 2>/dev/null; cd /srv/anokhagift && sudo -u deploy -H bash -lc 'cd /srv/anokhagift && npx prisma migrate status' 2>&1 | tail -20",
"systemctl is-active anokhagift-web 2>&1 || true",
"ls /etc/nginx/sites-enabled/",
]
for cmd in cmds:
    print('===',cmd)
    _,o,e=c.exec_command(cmd,timeout=120)
    out=o.read().decode('utf-8','replace'); err=e.read().decode('utf-8','replace')
    sys.stdout.buffer.write((out+err).encode('utf-8','replace')); sys.stdout.buffer.flush()
    print()
c.close()
