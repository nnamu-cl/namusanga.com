#!/usr/bin/env bash
# Rebuild gpuprops from the CSV and push dist/ to the VPS. Run from the repo root:
#   gpus/deploy.sh            (build + rsync; Caddy serves files straight from disk, no restart)
#   gpus/deploy.sh --caddy    (also sync Caddyfile + compose and recreate the caddy container;
#                              needed only when deploy/Caddyfile or the volume list changed)
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -I gpus/build.py
ssh -F .ssh/config small-vps 'mkdir -p /opt/namusanga/gpus'
rsync -az --delete -e 'ssh -F .ssh/config' gpus/dist/ small-vps:/opt/namusanga/gpus/
if [[ "${1:-}" == "--caddy" ]]; then
  # --inplace: the Caddyfile is a single-file bind mount, so a replaced inode is invisible inside
  # the container; writing in place keeps the mount valid, then a reload applies it (no downtime).
  rsync -az --inplace -e 'ssh -F .ssh/config' deploy/Caddyfile deploy/docker-compose.prod.yml small-vps:/opt/namusanga/
  ssh -F .ssh/config small-vps 'cd /opt/namusanga && docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml up -d caddy && docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml exec caddy caddy reload --config /etc/caddy/Caddyfile'
fi
curl -s -o /dev/null -w 'https://namusanga.com/gpus/ -> %{http_code} (%{size_download} bytes)\n' -A 'Mozilla/5.0' https://namusanga.com/gpus/
