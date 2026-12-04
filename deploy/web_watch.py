"""Rebuild trigger for the Next.js site: poll Ghost, deploy when content changed.

Ghost runs on the VPS and cannot reach this build box (no webhook path), so this loop polls the
Content API every INTERVAL seconds with four small requests: id + updated_at of every published
post and page, the settings, and the public tags. Any difference from the last successful
deploy (new post, edit, unpublish, delete, navigation or tag change), or a new calendar year
(footer copyright), runs deploy/web_deploy.sh --if-changed, which fetches everything, builds,
checks and rsyncs. A failed deploy is retried on the next cycle; the live site keeps the last
good build in the meantime.

Runs as the systemd service namusanga-web-watch (deploy/namusanga-web-watch.service).
State: web/.watch-state.json. Log: journalctl -u namusanga-web-watch, and web/.deploy.log.

    python3 -I deploy/web_watch.py           loop forever
    python3 -I deploy/web_watch.py --once    one check (and deploy if needed), then exit
"""
import hashlib
import json
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
WEB = os.path.join(REPO, "web")
STATE = os.path.join(WEB, ".watch-state.json")
LOG = os.path.join(WEB, ".deploy.log")
INTERVAL = int(os.environ.get("WATCH_INTERVAL", "600"))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36 namusanga-web-watch"


def env():
    out = {}
    for line in open(os.path.join(WEB, ".env.local")):
        line = line.strip()
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            out[k] = v
    return out


def api(base, key, resource, **params):
    q = urllib.parse.urlencode({"key": key, **params})
    req = urllib.request.Request(f"{base}/ghost/api/content/{resource}/?{q}", headers={"User-Agent": UA, "Accept-Version": "v6.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def signature():
    e = env()
    base, key = e.get("GHOST_URL", "https://namusanga.com").rstrip("/"), e["GHOST_CONTENT_API_KEY"]
    parts = {}
    parts["posts"] = sorted((p["id"], p["updated_at"]) for p in api(base, key, "posts", limit="all", fields="id,updated_at")["posts"])
    time.sleep(1)
    parts["pages"] = sorted((p["id"], p["updated_at"]) for p in api(base, key, "pages", limit="all", fields="id,updated_at")["pages"])
    time.sleep(1)
    parts["settings"] = api(base, key, "settings")["settings"]
    time.sleep(1)
    parts["tags"] = api(base, key, "tags", limit="all", include="count.posts")["tags"]
    parts["year"] = time.strftime("%Y", time.gmtime())
    return hashlib.sha256(json.dumps(parts, sort_keys=True).encode()).hexdigest()


def load_state():
    try:
        return json.load(open(STATE))
    except (OSError, ValueError):
        return {}


def save_state(s):
    tmp = STATE + ".tmp"
    json.dump(s, open(tmp, "w"), indent=1)
    os.replace(tmp, STATE)


def log(msg):
    line = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()) + " " + msg
    print(line, flush=True)
    with open(LOG, "a") as f:
        f.write(line + "\n")


def check_once():
    state = load_state()
    state["last_check"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    try:
        sig = signature()
    except Exception as e:  # network, Cloudflare, Ghost down: try again next cycle
        state["last_error"] = f"poll failed: {e}"
        save_state(state)
        log(f"poll failed: {e}")
        return
    if sig == state.get("deployed_signature"):
        save_state(state)
        return
    log(f"change detected (signature {sig[:12]}, was {str(state.get('deployed_signature'))[:12]}); deploying")
    started = time.time()
    with open(LOG, "a") as f:
        rc = subprocess.call([os.path.join(HERE, "web_deploy.sh"), "--if-changed"], stdout=f, stderr=subprocess.STDOUT, cwd=REPO)
    took = time.time() - started
    if rc == 0:
        state.update(deployed_signature=sig, last_deploy=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), last_error=None)
        log(f"deploy ok in {took:.0f} s")
    else:
        state["last_error"] = f"web_deploy.sh exit {rc}"
        log(f"deploy FAILED (exit {rc}) after {took:.0f} s; live site keeps the previous build; retry next cycle")
    save_state(state)


if __name__ == "__main__":
    if "--once" in sys.argv:
        check_once()
        sys.exit(0)
    log(f"web_watch started, interval {INTERVAL} s")
    while True:
        check_once()
        time.sleep(INTERVAL)
