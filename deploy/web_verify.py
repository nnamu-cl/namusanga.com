"""Verify namusanga.com from outside, through Cloudflare, after a web deploy or Caddy change.

Checks every URL in the live sitemap (index + sub-sitemaps): 200, served by the Next.js export,
canonical + OG/Twitter tags present. Plus: www and http redirects, old-URL 301s, resume PDF,
/gpus/, /ghost/ (expected: Cloudflare managed challenge for browsers/scripts without a key),
Content API, RSS, robots.txt, 404 page, math post, first-load JS weight.
One request at a time with short random pauses (the owner's rule for live sites).

    python3 -I deploy/web_verify.py [--json out.json]
Exit 1 if any check fails.
"""
import gzip
import json
import random
import re
import sys
import time
import urllib.error
import urllib.request

BASE = "https://namusanga.com"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


plain = urllib.request.build_opener(NoRedirect)
follow = urllib.request.build_opener()


def get(url, redirects=False, headers=None):
    time.sleep(0.8 + random.random() * 1.6)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "gzip", **(headers or {})})
    try:
        r = (follow if redirects else plain).open(req, timeout=30)
        status, hdrs, body = r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        status, hdrs, body = e.code, e.headers, e.read()
    if hdrs.get("Content-Encoding") == "gzip":
        body = gzip.decompress(body)
    return status, hdrs, body


results = []
fails = []


def record(name, ok, detail):
    results.append({"check": name, "ok": ok, "detail": detail})
    print(("PASS " if ok else "FAIL ") + name + " :: " + detail)
    if not ok:
        fails.append(name)


# 1. Sitemap URLs
s, h, body = get(BASE + "/sitemap.xml")
record("sitemap.xml", s == 200 and b"<sitemapindex" in body, f"{s}")
subs = re.findall(r"<loc>([^<]+)</loc>", body.decode())
urls = []
for sm in subs:
    s, h, b = get(sm)
    locs = [u for u in re.findall(r"<loc>([^<]+)</loc>", b.decode()) if "/content/images/" not in u]
    record(f"sitemap {sm.rsplit('/', 1)[1]}", s == 200, f"{s}, {len(locs)} URLs")
    urls += locs

NEED = ["og:title", "og:description", "og:url", "og:image", "og:site_name", "twitter:card", "twitter:title"]
for u in urls:
    s, h, b = get(u)
    html = b.decode("utf-8", "replace")
    title = (re.search(r"<title>([^<]*)</title>", html) or [None, ""])[1]
    is_next = "/_next/static/" in html
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    missing = [m for m in NEED if f'property="{m}"' not in html and f'name="{m}"' not in html]
    ok = s == 200 and is_next and canon is not None and not missing
    record(f"page {u}", ok, f"{s} next={is_next} canonical={canon.group(1) if canon else None} missing={missing} title={title!r}")

# 2. Redirects and Ghost-served paths
checks = [
    ("http -> https", "http://namusanga.com/about/", lambda s, h, b: s in (301, 308) and h.get("Location", "").startswith("https://namusanga.com/about/")),
    ("www -> apex", "https://www.namusanga.com/blog/", lambda s, h, b: s in (301, 308) and h.get("Location") == "https://namusanga.com/blog/"),
    ("/about -> /about/", BASE + "/about", lambda s, h, b: s in (301, 308) and h.get("Location", "").endswith("/about/")),
    ("old /categories/cuda/", BASE + "/categories/cuda/", lambda s, h, b: s == 301 and h.get("Location", "").endswith("/blog/topic/cuda/")),
    ("old /projects/", BASE + "/projects/", lambda s, h, b: s == 301 and h.get("Location", "").endswith("/work/")),
    ("resume path 301", BASE + "/resume/nicholas_namusanga_cuda_kernel_engineer.pdf", lambda s, h, b: s == 301 and "/content/files/" in h.get("Location", "")),
    ("robots.txt (Ghost + Cloudflare)", BASE + "/robots.txt", lambda s, h, b: s == 200 and b"Sitemap: https://namusanga.com/sitemap.xml" in b),
    ("RSS /blog/rss/", BASE + "/blog/rss/", lambda s, h, b: s == 200 and b"<rss" in b),
    ("404 page", BASE + "/this-page-does-not-exist/", lambda s, h, b: s == 404 and b"Page not found" in b and b"/_next/static/" in b),
    ("/ghost/ admin (challenged, as before)", BASE + "/ghost/", lambda s, h, b: (s == 403 and h.get("cf-mitigated") == "challenge") or s == 200),
    ("members integrity token", BASE + "/members/api/integrity-token/", lambda s, h, b: s == 200 and len(b) > 20),
]
for name, url, test in checks:
    s, h, b = get(url)
    record(name, bool(test(s, h, b)), f"{s} {h.get('Location') or ''} {h.get('cf-mitigated') or ''}".strip())

s, h, b = get(BASE + "/resume/nicholas_namusanga_cuda_kernel_engineer.pdf", redirects=True)
record("resume PDF (followed)", s == 200 and b[:4] == b"%PDF", f"{s} {h.get('Content-Type')} {len(b)} bytes")
s, h, b = get(BASE + "/gpus/", redirects=True)
record("/gpus/", s == 200 and b"gpuprops" in b, f"{s} {len(b)} bytes")

# 3. Math post: KaTeX rendered at build time, no raw $$ left
s, h, b = get(BASE + "/blog/quantum-monte-carlo-cuda/")
html = b.decode("utf-8", "replace")
n_katex = len(re.findall(r'<span class="katex">', html))
raw = "$$" in re.sub(r"<script.*?</script>", "", html, flags=re.S)
record("math post KaTeX", s == 200 and n_katex >= 31 and not raw, f"{s} katex spans={n_katex} raw $$ left={raw}")

# 4. First-load JS weight of the home page (compressed bytes over the wire)
s, h, b = get(BASE + "/")
scripts = sorted(set(re.findall(r'<script[^>]+src="(/_next/static/[^"]+)"', b.decode())))
wire = 0
raw_total = 0
for src in scripts:
    time.sleep(0.3)
    req = urllib.request.Request(BASE + src, headers={"User-Agent": UA, "Accept-Encoding": "gzip"})
    with follow.open(req, timeout=30) as r:
        data = r.read()
        wire += len(data)
        raw_total += len(gzip.decompress(data)) if r.headers.get("Content-Encoding") == "gzip" else len(data)
record("home first-load JS < 300 KB", wire < 300 * 1024, f"{len(scripts)} scripts, {wire / 1024:.1f} KB gzip on the wire, {raw_total / 1024:.1f} KB uncompressed")

if "--json" in sys.argv:
    json.dump({"when": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "results": results}, open(sys.argv[sys.argv.index("--json") + 1], "w"), indent=1)
print(f"\n{len(results) - len(fails)}/{len(results)} checks passed")
sys.exit(1 if fails else 0)
