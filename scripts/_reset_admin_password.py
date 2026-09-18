"""Reset production Super Admin password."""
import os
import sys

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
NEW_PASS = "LemonFish@123"
EMAIL = "admin@anokhagift.com"
REMOTE_JS = "/srv/anokhagift/scripts/_tmp_reset_admin.js"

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
  const email = '{EMAIL}';
  const password = {NEW_PASS!r};
  const emailNormalized = email.toLowerCase();
  let user = await p.user.findFirst({{
    where: {{ emailNormalized }},
    include: {{ userRoles: {{ include: {{ role: true }} }} }},
  }});
  const passwordHash = await bcrypt.hash(password, 12);
  const superAdmin = await p.role.findUniqueOrThrow({{ where: {{ code: 'SUPER_ADMIN' }} }});

  if (!user) {{
    user = await p.user.create({{
      data: {{
        publicCustomerCode: 'AG-ADMIN-001',
        email,
        emailNormalized,
        firstName: 'Super',
        lastName: 'Admin',
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        userRoles: {{ create: {{ roleId: superAdmin.id }} }},
      }},
      include: {{ userRoles: {{ include: {{ role: true }} }} }},
    }});
    console.log(JSON.stringify({{ action: 'created', email: user.email, roles: user.userRoles.map(r => r.role.code) }}));
  }} else {{
    user = await p.user.update({{
      where: {{ id: user.id }},
      data: {{
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
        deletedAt: null,
      }},
      include: {{ userRoles: {{ include: {{ role: true }} }} }},
    }});
    const hasRole = user.userRoles.some(r => r.role.code === 'SUPER_ADMIN');
    if (!hasRole) {{
      await p.userRole.create({{ data: {{ userId: user.id, roleId: superAdmin.id }} }});
    }}
    const check = await bcrypt.compare(password, user.passwordHash);
    console.log(JSON.stringify({{
      action: 'updated',
      email: user.email,
      status: user.status,
      roles: user.userRoles.map(r => r.role.code),
      passwordMatches: check,
    }}));
  }}
  await p.$disconnect();
}})().catch((e) => {{ console.error(e); process.exit(1); }});
"""

sftp = c.open_sftp()
with sftp.file(REMOTE_JS, "w") as f:
    f.write(node_script)
sftp.close()
c.exec_command(f"chown deploy:deploy {REMOTE_JS}")

_, o, e = c.exec_command(
    "sudo -u deploy -H bash -lc 'cd /srv/anokhagift && node scripts/_tmp_reset_admin.js'",
    timeout=60,
)
out = o.read().decode()
err = e.read().decode()
print(out)
if err.strip():
    print("STDERR:", err)
code = o.channel.recv_exit_status()
c.exec_command(f"rm -f {REMOTE_JS}")

# Append note to credentials file
append = f"""

Admin password reset 2026-09-18:
URL: https://anokhagift.com/dashadmin/login
Email: {EMAIL}
Password: {NEW_PASS}
"""
_, o2, _ = c.exec_command(
    f"printf %s {repr(append)} >> /root/anokhagift-CREDENTIALS.txt"
)
o2.channel.recv_exit_status()
c.close()
sys.exit(code)
