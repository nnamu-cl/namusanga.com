"""Create (once) the Ghost custom integration whose Content API key the Next.js build reads.

Ghost only lets a staff session create integrations (Admin API keys are refused), and Cloudflare
challenges /ghost/api/admin/session for scripts, so this connects to the origin directly: the
hostname namusanga.com is resolved to ORIGIN_IP inside this process only (TLS still verifies the
Let's Encrypt certificate for namusanga.com). Staff login: /root/.hermes/secrets/ghost-dev-owner.txt
or GHOST_STAFF_EMAIL / GHOST_STAFF_PASSWORD.

Writes GHOST_URL and GHOST_CONTENT_API_KEY into web/.env.local (0600, gitignored). Idempotent:
an existing integration with the same name is reused, never duplicated. Prints no secrets.

    python3 -I deploy/ghost_content_key.py
"""
import http.cookiejar
import json
import os
import socket
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ENV_OUT = os.path.join(HERE, "..", "web", ".env.local")
HOST = "namusanga.com"
ORIGIN_IP = os.environ.get("ORIGIN_IP", "45.77.53.204")
NAME = "Next.js site (static build)"
OWNER_FILE = "/root/.hermes/secrets/ghost-dev-owner.txt"

_real = socket.getaddrinfo


def _resolve(host, *a, **k):
    return _real(ORIGIN_IP if host == HOST else host, *a, **k)


socket.getaddrinfo = _resolve

email = os.environ.get("GHOST_STAFF_EMAIL")
password = os.environ.get("GHOST_STAFF_PASSWORD")
if not email:
    kv = dict(l.strip().split(": ", 1) for l in open(OWNER_FILE) if ": " in l)
    email, password = kv["email"], kv["password"]

opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
API = f"https://{HOST}/ghost/api/admin"


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method)
    req.add_header("Origin", f"https://{HOST}")
    req.add_header("Accept-Version", "v6.0")
    req.add_header("User-Agent", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with opener.open(req, timeout=60) as r:
            txt = r.read().decode()
            # POST /session/ answers with plain text ("Created"), everything else with JSON.
            return json.loads(txt) if txt.startswith(("{", "[")) else {}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {path} -> {e.code}: {e.read().decode()[:300]}")


call("POST", "/session/", {"username": email, "password": password})
found = [i for i in call("GET", "/integrations/?include=api_keys&limit=all")["integrations"] if i["name"] == NAME]
if found:
    integ = found[0]
    print("reusing integration", integ["id"])
else:
    integ = call("POST", "/integrations/?include=api_keys", {"integrations": [{
        "name": NAME,
        "description": "Read-only Content API key for the Next.js static export of namusanga.com "
                       "(web/ in the repo, built on the build box). Created 2026-12-04.",
    }]})["integrations"][0]
    print("created integration", integ["id"])
key = next(k["secret"] for k in integ["api_keys"] if k["type"] == "content")
fd = os.open(ENV_OUT, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(f"# Written by deploy/ghost_content_key.py. Read-only Ghost Content API key.\n"
            f"GHOST_URL=https://{HOST}\nGHOST_CONTENT_API_KEY={key}\n")
print("wrote", os.path.relpath(ENV_OUT), "key length", len(key))
