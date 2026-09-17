"""
Fix Anokha Gift production: DB auth, storefront seed, Let's Encrypt SSL.
Does not touch aitechtools nginx site file contents beyond certbot if needed.
"""
from __future__ import annotations

import os
import secrets
import string
import sys
import time
from urllib.parse import quote_plus

import paramiko

PASSWORD = os.environ["AG_SSH_PASSWORD"]
APP_DIR = "/srv/anokhagift"
DB_NAME = "anokhagift_db"
DB_USER = "anokhagift_app"


def gen_password(n: int = 28) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(n))


def run(client, cmd, timeout=600, check=True):
    print("\n$", cmd[:200])
    _, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode("utf-8", "replace")
    err = stderr.read().decode("utf-8", "replace")
    code = stdout.channel.recv_exit_status()
    sys.stdout.buffer.write((out[-6000:] + ("\nSTDERR:\n" + err[-2500:] if err.strip() else "") + "\n").encode("utf-8", "replace"))
    sys.stdout.buffer.flush()
    if check and code != 0:
        raise SystemExit(f"failed ({code}): {cmd}")
    return code, out, err


def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        "187.127.220.147",
        username="root",
        password=PASSWORD,
        timeout=60,
        allow_agent=False,
        look_for_keys=False,
    )

    db_pass = gen_password()
    # Reset MySQL user password
    sql = f"""
ALTER USER '{DB_USER}'@'localhost' IDENTIFIED BY '{db_pass}';
GRANT ALL PRIVILEGES ON `{DB_NAME}`.* TO '{DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SELECT 'ok' AS status;
"""
    sftp = client.open_sftp()
    with sftp.file("/tmp/ag_fix_db.sql", "w") as f:
        f.write(sql)
    sftp.close()
    run(client, "mysql < /tmp/ag_fix_db.sql")

    db_url = (
        f"mysql://{DB_USER}:{quote_plus(db_pass)}@127.0.0.1:3306/{DB_NAME}"
        f"?connection_limit=5&pool_timeout=20"
    )

    # Update DATABASE_URL in .env while preserving other keys
    run(
        client,
        f"python3 - <<'PY'\n"
        f"from pathlib import Path\n"
        f"p = Path('{APP_DIR}/.env')\n"
        f"lines = p.read_text().splitlines()\n"
        f"out = []\n"
        f"found = False\n"
        f"for line in lines:\n"
        f"    if line.startswith('DATABASE_URL='):\n"
        f"        out.append('DATABASE_URL=\"{db_url}\"')\n"
        f"        found = True\n"
        f"    else:\n"
        f"        out.append(line)\n"
        f"if not found:\n"
        f"    out.append('DATABASE_URL=\"{db_url}\"')\n"
        f"p.write_text('\\n'.join(out) + '\\n')\n"
        f"print('env_updated')\n"
        f"PY",
    )
    run(client, f"chown deploy:deploy {APP_DIR}/.env && chmod 600 {APP_DIR}/.env")

    note = (
        f"DB user reset {time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}\n"
        f"DB_USER={DB_USER}\n"
        f"DB_PASS={db_pass}\n"
    )
    sftp = client.open_sftp()
    with sftp.file("/root/anokhagift-CREDENTIALS.txt", "a") as f:
        f.write(note)
    sftp.close()
    run(client, "chmod 600 /root/anokhagift-CREDENTIALS.txt")

    # Verify DB login
    run(
        client,
        f"mysql -u{DB_USER} -p'{db_pass}' -e 'SELECT COUNT(*) AS tables FROM information_schema.tables WHERE table_schema=\"{DB_NAME}\";'",
    )

    # Seed storefront catalogue/content (idempotent). No fake payments/orders.
    run(
        client,
        f"sudo -u deploy -H bash -lc 'cd {APP_DIR} && NODE_ENV=production npm run db:seed'",
        timeout=900,
    )

    run(client, "systemctl restart anokhagift-web")
    run(client, "sleep 3; systemctl is-active anokhagift-web")
    run(
        client,
        "curl -sS -H 'Host: anokhagift.com' http://127.0.0.1/api/health/database; echo; "
        "curl -sS -o /dev/null -w '%{http_code}' -H 'Host: anokhagift.com' http://127.0.0.1/; echo",
    )

    # Install Let's Encrypt for apex (www may still point at CDN)
    run(
        client,
        "certbot --nginx -d anokhagift.com --non-interactive --agree-tos "
        "--register-unsafely-without-email --redirect",
        timeout=300,
        check=False,
    )

    # Try www if it resolves to this server
    code, out, _ = run(
        client,
        "getent ahostsv4 www.anokhagift.com | awk '{print $1; exit}'",
        check=False,
    )
    www_ip = out.strip().splitlines()[0] if out.strip() else ""
    print("www_ip=", www_ip)
    if www_ip == "187.127.220.147":
        run(
            client,
            "certbot --nginx -d anokhagift.com -d www.anokhagift.com --non-interactive "
            "--agree-tos --register-unsafely-without-email --redirect --expand",
            timeout=300,
            check=False,
        )
    else:
        print("SKIP www cert — www does not point at this VPS yet:", www_ip)

    run(client, "nginx -t && systemctl reload nginx", check=False)
    run(client, "cat /etc/nginx/sites-available/anokhagift")
    run(
        client,
        "echo | openssl s_client -connect 127.0.0.1:443 -servername anokhagift.com 2>/dev/null | "
        "openssl x509 -noout -subject -issuer -dates 2>/dev/null || echo no_cert_yet",
    )
    run(
        client,
        "curl -sIk --resolve anokhagift.com:443:127.0.0.1 https://anokhagift.com/ | head -15",
        check=False,
    )
    run(client, "test -f /etc/nginx/sites-enabled/aitechtools && echo aitechtools_ok")

    print("\nFIX COMPLETE")
    client.close()


if __name__ == "__main__":
    main()
