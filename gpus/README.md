# gpuprops (namusanga.com/gpus/)

Static GPU property lookup: any property of any GPU, or which GPUs have a given property, in
seconds. 16 GPUs x 37 sourced properties (SM resources, memory, dense tensor rates, board, PTX
feature flags, derived ridge points), searchable, filterable ("which GPUs have tcgen05 / wgmma /
TMA / FP8 / >= 200 KB smem per SM"), sortable, with compare and per-GPU views. No framework,
no build toolchain beyond python3.

- `data/gpus.csv` + `data/SOURCES.md`: the single source of truth (edit these only).
- `src/template.html`, `src/app.css`, `src/app.js`: the app. `build.py` inlines them.
- `src/og.png`: the 1200x630 Open Graph card, rendered by `og.py` (Pillow; fetches Lora,
  Poppins and Open Sans from the google/fonts repo on first run). Re-run only if the wording changes.
- `dist/`: generated output, served by Caddy from `/opt/namusanga/gpus` at `/gpus/`. Besides
  index.html and the data files it holds `og.png`, `sitemap.xml` and `robots.txt`.
- `build.py`: `python3 -I gpus/build.py` (stdlib only). Also emits the JSON-LD (WebSite +
  Dataset + Person), the static no-JS table of every GPU, the sitemap and robots.txt.
- `deploy.sh`: build + rsync to the VPS; `--caddy` also syncs the Caddyfile in place and reloads caddy.
- `PLAN.md`: name, URL structure, data model, hosting decision, update path, v2.

## Published 30 Nov 2026

Public and indexable since 30 Nov 2026: no `X-Robots-Tag` in `deploy/Caddyfile`, no robots meta,
linked from the site header ("GPUs") and footer ("GPU props") in `theme/partials/`. SEO on the one
real URL (hash routes are views of it): title, description, canonical, Open Graph + Twitter card
with `/gpus/og.png`, JSON-LD, `rel="author"` to namusanga.com, a static HTML table of all GPUs for
crawlers without JS, `/gpus/sitemap.xml` (+ `/gpus/robots.txt`). The site's own `/robots.txt` is
Ghost's and untouched, so the sitemap is not auto-discovered: submit
`https://namusanga.com/gpus/sitemap.xml` (and request indexing of `/gpus/`) in Google Search
Console and Bing Webmaster Tools. Cache: HTML and sitemap 5 min, data files and og.png 1 day
(Cloudflare caches the static files; purge `/gpus/og.png` etc. after changing them).

Routes (all hash routes on one static file): `#gpu/<slug>` one GPU, `#has/<key>,<key>` the GPUs
that have those properties (feature keys `tma`, `wgmma`, `tcgen05`, `fp8tc`, `cluster`, `cp_async`,
`mbarrier`; threshold keys `smem200`, `l2_50`, `bw2000`, `hbm`, `nvlink`), `#compare/<slug>,<slug>`
2 to 4 GPUs side by side, `#about`.

Local preview: `python3 -I gpus/build.py && (cd gpus/dist && python3 -m http.server 8765)` then
open http://127.0.0.1:8765/.
