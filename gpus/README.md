# canitensor (namusanga.com/gpus/)

Static GPU reference app: sourced spec sheet + CUDA feature matrix, searchable, sortable,
with compare and per-GPU views. No framework, no build toolchain beyond python3.

- `data/gpus.csv` + `data/SOURCES.md`: the single source of truth (edit these only).
- `src/template.html`, `src/app.css`, `src/app.js`: the app. `build.py` inlines them.
- `dist/`: generated output, served by Caddy from `/opt/namusanga/gpus` at `/gpus/`.
- `build.py`: `python3 -I gpus/build.py` (stdlib only).
- `deploy.sh`: build + rsync to the VPS; `--caddy` also syncs Caddyfile/compose and recreates caddy.
- `PLAN.md`: name, URL structure, data model, hosting decision, update path, v2.

Local preview: `python3 -I gpus/build.py && (cd gpus/dist && python3 -m http.server 8765)` then
open http://127.0.0.1:8765/.
