"""Create a demo customer account on production (idempotent)."""
import os
import secrets
import string
import sys

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]

alphabet = string.ascii_letters + string.digits
cust_pass = "Cust@" + "".join(secrets.choice(alphabet) for _ in range(10))
mobile = "9876543210"
remote_js = "/srv/anokhagift/scripts/_tmp_create_customer.js"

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

node_script = f"""
const bcrypt = require('bcryptjs');
const {{ PrismaClient }} = require('@prisma/client');
const p = new PrismaClient();
(async () => {{
  const mobile = '{mobile}';
  const password = {cust_pass!r};
  const existing = await p.user.findFirst({{ where: {{ mobileNormalized: mobile }} }});
  const role = await p.role.findUnique({{ where: {{ code: 'CUSTOMER' }} }});
  if (!role) throw new Error('CUSTOMER role missing');
  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {{
    await p.user.update({{
      where: {{ id: existing.id }},
      data: {{ passwordHash, status: 'ACTIVE', mobileVerifiedAt: new Date() }},
    }});
    await p.userRole.upsert({{
      where: {{ userId_roleId: {{ userId: existing.id, roleId: role.id }} }},
      update: {{}},
      create: {{ userId: existing.id, roleId: role.id }},
    }});
    console.log(JSON.stringify({{ created: false, reset: true, mobile, password, email: existing.email }}));
    await p.$disconnect();
    return;
  }}
  const user = await p.user.create({{
    data: {{
      publicCustomerCode: 'AG-CUST-DEMO1',
      firstName: 'Demo',
      lastName: 'Customer',
      mobile,
      mobileNormalized: mobile,
      passwordHash,
      status: 'ACTIVE',
      mobileVerifiedAt: new Date(),
    }},
    select: {{ id: true, email: true, mobile: true }},
  }});
  await p.userRole.create({{ data: {{ userId: user.id, roleId: role.id }} }});
  console.log(JSON.stringify({{ created: true, mobile, password, email: user.email }}));
  await p.$disconnect();
}})().catch((e) => {{ console.error(e); process.exit(1); }});
"""

sftp = c.open_sftp()
with sftp.file(remote_js, "w") as f:
    f.write(node_script)
sftp.close()
c.exec_command(f"chown deploy:deploy {remote_js}")

_, o, e = c.exec_command(
    "sudo -u deploy -H bash -lc 'cd /srv/anokhagift && node scripts/_tmp_create_customer.js'",
    timeout=60,
)
out = o.read().decode()
err = e.read().decode()
print(out)
if err.strip():
    print("STDERR:", err)
code = o.channel.recv_exit_status()
c.exec_command(f"rm -f {remote_js}")
c.close()
sys.exit(code)
