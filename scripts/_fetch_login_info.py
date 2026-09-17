import os, sys, paramiko
PASSWORD = os.environ["AG_SSH_PASSWORD"]
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)
for cmd in [
    "test -f /root/anokhagift-CREDENTIALS.txt && cat /root/anokhagift-CREDENTIALS.txt || echo NO_CREDENTIALS_FILE",
    "grep -E 'PRODUCTION_ADMIN|SEED_CUSTOMER|SEED_ADMIN' /srv/anokhagift/.env | sed 's/=.*/=***/' || true",
    "cd /srv/anokhagift && sudo -u deploy -H bash -lc 'cd /srv/anokhagift && node -e \"const {PrismaClient}=require(\\\"@prisma/client\\\"); const p=new PrismaClient(); (async()=>{ const admins=await p.user.findMany({where:{userRoles:{some:{role:{code:\\\"SUPER_ADMIN\\\"}}}}, select:{email:true,mobile:true,status:true}}); const customers=await p.user.findMany({where:{userRoles:{some:{role:{code:\\\"CUSTOMER\\\"}}}}, take:5, select:{email:true,mobile:true,publicCustomerCode:true,status:true}}); console.log(JSON.stringify({admins,customers},null,2)); await p.\\$disconnect(); })()\"'",
]:
    print("===", cmd[:100])
    _, o, e = c.exec_command(cmd, timeout=60)
    sys.stdout.buffer.write(o.read() + e.read())
    sys.stdout.buffer.flush()
c.close()
