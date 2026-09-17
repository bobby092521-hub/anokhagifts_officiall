"""Strip any remaining [DEV] labels from production DB content."""
import os, paramiko, sys

PASSWORD = os.environ["AG_SSH_PASSWORD"]
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("187.127.220.147", username="root", password=PASSWORD, timeout=45, allow_agent=False, look_for_keys=False)

sql = r"""
UPDATE ag_products
SET name = TRIM(REPLACE(name, '[DEV]', '')),
    short_description = REPLACE(REPLACE(short_description, 'Development sample record for local storefront testing. Not offered for sale.', 'Thoughtful gift from Anokha Gift.'), '[DEV]', ''),
    description = REPLACE(REPLACE(description, 'Development sample record for local storefront testing. Not offered for sale.', 'A carefully crafted Anokha Gift product ready to order.'), '[DEV]', ''),
    seo_title = TRIM(REPLACE(IFNULL(seo_title,''), '[DEV]', '')),
    seo_description = TRIM(REPLACE(IFNULL(seo_description,''), '[DEV]', ''));

UPDATE ag_product_media
SET alt_text = TRIM(REPLACE(IFNULL(alt_text,''), '[DEV]', ''));

UPDATE ag_banners
SET title = TRIM(REPLACE(title, '[DEV]', '')),
    subtitle = TRIM(REPLACE(IFNULL(subtitle,''), '[DEV]', ''));

UPDATE ag_blog_posts
SET title = TRIM(REPLACE(title, '[DEV]', '')),
    seo_title = TRIM(REPLACE(IFNULL(seo_title,''), '[DEV]', ''));

UPDATE ag_pages
SET title = TRIM(REPLACE(title, '[DEV]', '')),
    seo_title = TRIM(REPLACE(IFNULL(seo_title,''), '[DEV]', ''));

SELECT 'products_with_dev' AS k, COUNT(*) AS c FROM ag_products WHERE name LIKE '%[DEV]%' OR short_description LIKE '%Development sample%';
SELECT name FROM ag_products ORDER BY name LIMIT 20;
"""

sftp = c.open_sftp()
with sftp.file("/tmp/strip_dev.sql", "w") as f:
    f.write(sql)
sftp.close()

_, o, e = c.exec_command("mysql anokhagift_db < /tmp/strip_dev.sql", timeout=60)
sys.stdout.buffer.write(o.read() + e.read())
_, o, e = c.exec_command("systemctl restart anokhagift-web; sleep 2; systemctl is-active anokhagift-web", timeout=30)
sys.stdout.buffer.write(o.read() + e.read())
# bust any fetch cache
_, o, e = c.exec_command("curl -sS 'https://anokhagift.com/products/dev-photo-cushion' | grep -o '\\[DEV\\]' | wc -l; curl -sS 'https://anokhagift.com/products/dev-celebration-hamper' | grep -o 'Add to cart' | head -1; curl -sS 'https://anokhagift.com/products/dev-celebration-hamper' | grep -o 'Celebration Gift Hamper' | head -1", timeout=30)
sys.stdout.buffer.write(o.read() + e.read())
sys.stdout.buffer.flush()
c.close()
print("STRIP DONE")
