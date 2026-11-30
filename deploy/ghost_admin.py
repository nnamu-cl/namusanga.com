"""Small Ghost Admin API client used by the deploy and migration scripts.

Reads the Admin API key from deploy/.admin-key ("id:secret", gitignored) and GHOST_URL from
deploy/.env. Stdlib only, so it runs with any python3.
"""
import hashlib
import hmac
import base64
import json
import os
import time
import urllib.error
import urllib.request
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))


def _env():
    env = {}
    path = os.path.join(HERE, ".env")
    if os.path.exists(path):
        for line in open(path):
            line = line.strip()
            if "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                env[k] = v.strip().strip('"')
    return env


def api_base():
    return os.environ.get("GHOST_API", "http://127.0.0.1:2368").rstrip("/") + "/ghost/api/admin"


def _b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def token():
    key = os.environ.get("GHOST_ADMIN_KEY") or open(os.path.join(HERE, ".admin-key")).read().strip()
    kid, secret = key.split(":")
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT", "kid": kid}
    payload = {"iat": now, "exp": now + 300, "aud": "/admin/"}
    signing = _b64(json.dumps(header).encode()) + "." + _b64(json.dumps(payload).encode())
    sig = hmac.new(bytes.fromhex(secret), signing.encode(), hashlib.sha256).digest()
    return signing + "." + _b64(sig)


def request(method, path, body=None, raw=None, content_type="application/json", query=""):
    url = api_base() + path + (("?" + query) if query else "")
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", "Ghost " + token())
    req.add_header("Accept-Version", "v6.0")
    # Cloudflare in front of prod challenges the default urllib UA; a browser UA passes.
    req.add_header("User-Agent", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
    if data is not None:
        req.add_header("Content-Type", content_type)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            txt = r.read().decode()
            return json.loads(txt) if txt else {}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {path} -> {e.code}: {e.read().decode()[:800]}")


def multipart(path, field, filename, blob, mime, extra=None):
    boundary = uuid.uuid4().hex
    parts = []
    for k, v in (extra or {}).items():
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    parts.append(
        f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="{filename}"\r\n'
        f"Content-Type: {mime}\r\n\r\n".encode() + blob + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode())
    return request("POST", path, raw=b"".join(parts), content_type=f"multipart/form-data; boundary={boundary}")
