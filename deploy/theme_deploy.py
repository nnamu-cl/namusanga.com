"""Zip ../theme and upload + activate it on Ghost through the Admin API.

Usage: python3 -I deploy/theme_deploy.py            (dev: http://127.0.0.1:2368)
       GHOST_API=https://namusanga.com GHOST_ADMIN_KEY=id:secret python3 -I deploy/theme_deploy.py
"""
import io
import os
import sys
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ghost_admin as g  # noqa: E402

THEME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "theme")
SKIP = {"node_modules", ".DS_Store", "src"}

buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk(THEME):
        dirs[:] = [d for d in dirs if d not in SKIP]
        for f in files:
            if f in SKIP:
                continue
            full = os.path.join(root, f)
            z.write(full, os.path.join("namusanga", os.path.relpath(full, THEME)))
res = g.multipart("/themes/upload/", "file", "namusanga.zip", buf.getvalue(), "application/zip")
theme = res["themes"][0]
errors = theme.get("errors") or []
warnings = theme.get("warnings") or []
for w in warnings:
    print("WARN", w.get("rule", "")[:160])
for e in errors:
    print("ERROR", e.get("rule", "")[:160])
g.request("PUT", "/themes/namusanga/activate/")
print("uploaded", len(buf.getvalue()), "bytes; active; errors", len(errors), "warnings", len(warnings))
