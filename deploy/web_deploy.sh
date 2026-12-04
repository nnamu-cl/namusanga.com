#!/usr/bin/env bash
# Build the Next.js site (web/) from Ghost's Content API and push the static export to the VPS,
# where Caddy serves it from /opt/namusanga/web (mounted at /srv/web). Run from anywhere:
#
#   deploy/web_deploy.sh            fetch from Ghost, build, check, rsync (Caddy serves the new
#                                   files at once; no restart needed for content changes)
#   deploy/web_deploy.sh --caddy    also push deploy/Caddyfile + docker-compose.prod.yml,
#                                   recreate the caddy container and reload its config
#   deploy/web_deploy.sh --if-changed   skip build and rsync when Ghost content is unchanged
#                                   since the last successful deploy (used by web_watch.py)
#
# The build runs HERE (the VPS has 1 GB and no Node). Any failure stops before rsync, so a broken
# or empty build never reaches the server. One deploy at a time (flock).
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=$(pwd)
export PATH=/root/.local/opt/node-lts/bin:$PATH
export NEXT_TELEMETRY_DISABLED=1
# One multiplexed SSH connection for the whole run: ufw `limit` on port 22 refuses a 6th new
# connection within 30 s, and a deploy with --caddy opens five.
SSH="ssh -F $REPO/.ssh/config -o ControlMaster=auto -o ControlPath=$REPO/.ssh/cm-%C -o ControlPersist=60"

exec 9>"$REPO/web/.deploy.lock"
if ! flock -n 9; then
  echo "web_deploy: another deploy is running; exiting" >&2
  exit 0
fi

CADDY=0
IF_CHANGED=0
for a in "$@"; do
  case "$a" in
    --caddy) CADDY=1 ;;
    --if-changed) IF_CHANGED=1 ;;
    *) echo "unknown option $a" >&2; exit 2 ;;
  esac
done

cd web
[ -d node_modules ] || npm ci --ignore-scripts --no-audit --no-fund
node scripts/ghost-fetch.mjs
FP=$(cat content/fingerprint.txt)-$(date -u +%Y)
if [[ $IF_CHANGED == 1 && -f .deployed-fingerprint && "$(cat .deployed-fingerprint)" == "$FP" ]]; then
  echo "web_deploy: Ghost content unchanged ($FP); nothing to do"
  exit 0
fi
npx next build
node scripts/check-export.mjs
rm -rf out/404   # the export also writes /404/index.html; only out/404.html is used (by Caddy)
cd "$REPO"

$SSH small-vps 'mkdir -p /opt/namusanga/web'
# --delay-updates + --delete-after: new files land together at the end of the transfer, and old
# hashed chunks go only after the new HTML is in place, so a visitor never gets half a deploy.
rsync -az --delete-after --delay-updates -e "$SSH" web/out/ small-vps:/opt/namusanga/web/

if [[ $CADDY == 1 ]]; then
  # Validate the new Caddyfile in a throwaway container BEFORE it replaces the live one. Then
  # write it in place (cat >): the Caddyfile is a single-file bind mount, a replaced inode is
  # invisible inside the container. up -d recreates caddy only if the compose file changed.
  rsync -az -e "$SSH" deploy/Caddyfile small-vps:/opt/namusanga/Caddyfile.new
  rsync -az -e "$SSH" deploy/docker-compose.prod.yml small-vps:/opt/namusanga/docker-compose.prod.yml.new
  $SSH small-vps 'set -e; cd /opt/namusanga
    docker run --rm -e SITE_HOST=namusanga.com -v /opt/namusanga/Caddyfile.new:/etc/caddy/Caddyfile:ro caddy:2-alpine caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
    cat Caddyfile.new > Caddyfile && cat docker-compose.prod.yml.new > docker-compose.prod.yml && rm -f Caddyfile.new docker-compose.prod.yml.new
    C="docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml"
    $C up -d caddy && sleep 3 && $C exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile'
fi

echo "$FP" > web/.deployed-fingerprint
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36'
for u in / /blog/ /gpus/; do
  curl -s -o /dev/null -A "$UA" -w "https://namusanga.com$u -> %{http_code} (%{size_download} bytes)\n" "https://namusanga.com$u"
  sleep 1
done
echo "web_deploy: done $(date -u +%FT%TZ) fingerprint $FP"
