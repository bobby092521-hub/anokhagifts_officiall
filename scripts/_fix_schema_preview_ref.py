from pathlib import Path

p = Path("prisma/schema.prisma")
t = p.read_text(encoding="utf-8")
o = 'personalization_preview_ref") @db.VarChar(64)'
n = 'personalization_preview_ref") @db.VarChar(500)'
print("found", o in t)
p.write_text(t.replace(o, n), encoding="utf-8")
