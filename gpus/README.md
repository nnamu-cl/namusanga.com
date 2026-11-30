# gpuprops (namusanga.com/gpus/)

Static GPU property lookup: any property of any GPU, or which GPUs have a given property, in
seconds. 16 GPUs x 37 sourced properties (SM resources, memory, dense tensor rates, board, PTX
feature flags, derived ridge points), searchable, filterable ("which GPUs have tcgen05 / wgmma /
TMA / FP8 / >= 200 KB smem per SM"), sortable, with compare and per-GPU views. No framework,
no build toolchain beyond python3.

- `data/gpus.csv` + `data/SOURCES.md`: the single source of truth (edit these only).
- `src/template.html`, `src/app.css`, `src/app.js`: the app. `build.py` inlines them.
- `dist/`: generated output, served by Caddy from `/opt/namusanga/gpus` at `/gpus/`.
- `build.py`: `python3 -I gpus/build.py` (stdlib only).
- `deploy.sh`: build + rsync to the VPS; `--caddy` also syncs Caddyfile/compose and recreates caddy.
- `PLAN.md`: name, URL structure, data model, hosting decision, update path, v2.

Routes (all hash routes on one static file): `#gpu/<slug>` one GPU, `#has/<key>,<key>` the GPUs
that have those properties (feature keys `tma`, `wgmma`, `tcgen05`, `fp8tc`, `cluster`, `cp_async`,
`mbarrier`; threshold keys `smem200`, `l2_50`, `bw2000`, `hbm`, `nvlink`), `#compare/<slug>,<slug>`
2 to 4 GPUs side by side, `#about`.

Local preview: `python3 -I gpus/build.py && (cd gpus/dist && python3 -m http.server 8765)` then
open http://127.0.0.1:8765/.
