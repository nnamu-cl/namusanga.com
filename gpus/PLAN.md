# gpuprops: plan (v1 shipped 2026-11-30; renamed from canitensor the same day on Nich's review)

A public GPU property lookup for CUDA performance work, hosted next to namusanga.com. Purpose,
in one line: look up any property of any GPU, or which GPUs have a given property, in seconds.
Nich's brief (voice, 30 Nov 2026): "this information can be difficult to retrieve ... a page
people can quickly search up ... a name that is common for these sorts of things (caniuse,
bundlephobia, regex101, explainshell) ... ideally something people start going to whenever they
want GPU information ... really cool, really easy to highlight."

## 1. Name

v1 shipped as "canitensor" (after caniuse.com). Nich's review: the site is not about tensoring,
it is about finding a specific property of a GPU, or which GPUs have a property, as fast as
possible; the name and wording must say that. Candidates on his pattern, with DNS A-record
checks (1.1.1.1, 30 Nov; registrar WHOIS not checked):

| name | .com | .dev | verdict |
|---|---|---|---|
| **gpuprops** | free | free | chosen |
| gpu_props | not a valid hostname | | Nich's first suggestion; underscore cannot be a domain, so the written form is `gpuprops` |
| gpu-props | free | free | hyphen form; keep as a redirect candidate only |
| gpuref | taken | free | .com taken; "ref" is also what the CUDA docs are, so it undersells the lookup angle |
| gpu-ref | free | free | hyphenated, hard to say |
| gpuprop | free | free | singular reads like one property |
| gpuspec(s) | taken | free | generic, both .coms taken |
| gpulookup | taken | free | says the verb, .com taken, long |
| gpufacts | free | free | fine fallback; sounds like trivia, not engineering |

Why gpuprops: "props" is the word CUDA programmers already use for these numbers
(`cudaDeviceProp`, `cudaGetDeviceProperties`), so the name says "the device properties sheet,
for every GPU, with sources" to exactly the audience that searches for it. It is one short word,
both .com and .dev were free, and it reads the same in a URL, a repo name and out loud. Logo
mark: `gp`. Tagline on the page: "Any property of any GPU, or which GPUs have it, in seconds."
Brand line: "by Nicholas Namusanga" linking to namusanga.com.

Domain: optional. v1 lives at namusanga.com/gpus/ so the site's domain authority carries it.
If Nich wants the brand domain later, register gpuprops.com (and .dev) and 301 it to
namusanga.com/gpus/ (or move the app there and 301 the other way; both are one Caddy block).

## 2. URL structure

- `/gpus/` table (search, chips, sort, column groups). Hash routes keep it one static file:
  - `/gpus/#gpu/<slug>` one GPU, every attribute, every source, copy-link button
  - `/gpus/#compare/<slug>,<slug>[,<slug>,<slug>]` 2 to 4 GPUs side by side, best-of highlighted
  - `/gpus/#has/<key>,<key>` the table filtered to GPUs that have every listed property
    (feature flags `tma`, `wgmma`, `tcgen05`, `fp8tc`, `cluster`, `cp_async`, `mbarrier`;
    thresholds `smem200` (>= 200 KB smem/SM), `l2_50` (>= 50 MB L2), `bw2000` (>= 2 TB/s),
    `hbm`, `nvlink`). Toggling a chip rewrites the hash, so every "which GPUs have X" query
    is a shareable link; the count line reads "N of 16 GPUs have X + Y".
  - `/gpus/#about` rules of the sheet and the full source list
- `/gpus/gpus.json`, `/gpus/gpus.csv`, `/gpus/SOURCES.md` raw data downloads
- Slugs are derived from the GPU name (`h100-sxm`, `rtx-pro-6000-blackwell-ws`, `amd-mi300x`).
- v2: emit real per-GPU HTML files (`/gpus/h100-sxm/`) for SEO; hash routes stay as aliases.

## 3. Data model

Single source of truth: `gpus/data/gpus.csv` (one row per GPU, 40 columns) plus
`gpus/data/SOURCES.md` (source table S1..S42 with URL and role; per-cell provenance lines
`- <column>: <value> [S..] (derived: how) (note: caveat)`). Both are copied verbatim from the
verified chart build; nothing is edited by hand downstream.

`gpus/build.py` (stdlib only, `python3 -I gpus/build.py`):
1. reads the CSV; maps columns to stable keys (`sms`, `smem_sm`, `bf16`, `tma`, ...) with a
   label, a group (Identity, SM resources, Memory, Tensor rates, Board, Features, Derived,
   Notes) and a kind (num, text, flag);
2. parses SOURCES.md for the source list and per-cell `[ids]`, `derived:` and `note:`;
3. emits `dist/gpus.json`:
   `{columns, groups, sources:{S1:{title,url,role}}, gpus:[{name, slug, notes, cells:{key:{v, s:[ids], d:"how", n:"note", np|na}}}]}`
4. inlines JSON + CSS + JS into `dist/index.html` (72 KB, one request, no framework, no build
   toolchain), copies the CSV and SOURCES.md next to it, and fails if an em dash slips in.

Build asserts: every non-blank cell is either sourced or derived (currently 592 cells: 483
sourced, 109 derived, 0 unsourced). UI rules: amber italic = derived (hover/tap shows how),
grey n/p = not published, dim n/a = absent, superscript S-ids link to the document.

## 4. How it fits the Ghost site (options evaluated)

(a) **Static app served by Caddy at `/gpus/`, next to Ghost.** CHOSEN.
  + Zero coupling to Ghost: theme deploys, Ghost upgrades and the Ghost page editor can never
    break it. Updates are `gpus/deploy.sh` (build + rsync, no container restart).
  + SEO: same domain as the blog, clean path, real HTML, can be linked from the nav and posts.
  + Caddy routing is a six-line `handle_path` block; Ghost returned 404 for /gpus/ so no clash.
  + Mobile-first CSS is ours; no fight with the theme's Tailwind.
  - Needs SSH to the VPS (we have it) and one caddy container recreate when the volume is added
    (done once; brief, Ghost and MySQL untouched).
  A subdomain (gpus.namusanga.com) was rejected for v1: it needs a Cloudflare record plus a
  second Caddy site and a new certificate, and splits domain authority for no gain.

(b) Ghost page with an HTML card embedding the app.
  + Editable in Ghost admin, shows up in Ghost's sitemap automatically.
  - Ghost's HTML card is sanitised and inlined into the post body; a 70 KB app with its own
    sticky headers and hash routing inside the theme's container, Tailwind reset and KaTeX/Prism
    scripts is fragile, and every data refresh is an Admin API write instead of a file copy.
  Possible as a thin wrapper later (a Ghost page that iframes `/gpus/`), not as the host.

(c) Static page inside the theme's assets.
  - Theme uploads replace assets; the app would redeploy with every theme change and Ghost
    serves assets with cache-busting hashes meant for CSS/JS, not for a page people bookmark.

## 5. Update path

1. Edit `gpus/data/gpus.csv` and the matching `gpus/data/SOURCES.md` lines (or regenerate both
   with the chart `build.py` in the scratch dir, which is their origin).
2. `python3 -I gpus/build.py` locally; open `gpus/dist/index.html` or `python3 -m http.server`.
3. `gpus/deploy.sh` (rsync dist/ to /opt/namusanga/gpus; Caddy serves from disk, 5 min cache).
4. Commit `gpus/` (data + src + dist) so the repo always holds what is live.

Going public (after Nich's review): delete the `header X-Robots-Tag "noindex"` line in
`deploy/Caddyfile` and the `<meta name="robots" content="noindex">` line in
`gpus/src/template.html`, run `gpus/deploy.sh --caddy`, add a "GPUs" link to the theme nav
(`theme/partials/header.hbs`) and a post announcing it, submit `/gpus/` in Google Search Console.

## 6. v1 scope (shipped)

- 16 GPUs: V100, T4, A100 80GB, A10, L4, L40S, RTX 4090, RTX 2070 Super Max-Q, RTX 3070,
  H100 SXM, H100 PCIe, H200, B200, GB200, RTX PRO 6000 Blackwell, AMD MI300X (contrast row).
- Table: text search across every cell (look up one GPU), architecture chips, a "which GPUs
  have" chip row (7 PTX feature flags + 5 threshold chips, AND-combined, URL-synced via
  `#has/`), sort by any column, column-group toggles (persisted), sticky GPU column and header.
- Phone: card list (key stats + feature flags) instead of the table; compare and detail views
  are attribute-rows so 2 to 4 GPUs fit a 390 px screen with horizontal scroll only.
- Compare: pick up to 4 from any view, shareable URL, best value per row highlighted.
- Detail: all 37 attributes grouped, derived reasoning and notes inline, sources used on page.
- Preview mode: X-Robots-Tag noindex + meta noindex; not linked from the site.

## 7. Stubbed or deferred

- Per-GPU pages are hash routes, not separate HTML files (SEO for individual GPUs is v2).
- No JSON schema or CI check beyond build.py's own assertions.
- Clock/TDP/TFLOPS blank for the laptop 2070 Super Max-Q; boost clock blank for T4, H200,
  B200, GB200; L2 blank for A10 and L4 (NVIDIA does not publish them; TechPowerUp blocked).
- No analytics. No dark mode. No Open Graph image.
- Domain not registered; gpuprops is a page title and a heading, not yet a domain.
- Threshold chips are a fixed list in app.js (PROPS); an arbitrary "column >= value" query
  builder is v2.

## 8. v2 ideas

- More GPUs: A100 40GB, A30, A40, L40, RTX 5090 / 5080 (sm_120), RTX 6000 Ada, B300 / GB300
  (sm_103), Jetson Thor (sm_110), DGX Spark, MI325X / MI355X. Prioritise what readers search.
- Per-GPU static pages with structured data (schema.org Product/TechArticle) and an OG image.
- Column tooltips linking to the CUDA guide definition of each field; glossary for TMA, wgmma,
  tcgen05, DSMEM, ridge point.
- Property query builder: any column, any comparison (`smem_sm >= 228`, `cc >= 9.0`), encoded
  in `#has/`; PTX instruction aliases (`wgmma.mma_async` -> wgmma) as search synonyms.
- Occupancy helper: threads/regs/smem per SM -> blocks per SM for a given kernel config.
- Roofline sketch per GPU (SVG, from bw + bf16) and a "same SM, different board" grouping.
- Arithmetic intensity calculator for GEMM shapes against each GPU's ridge point.
- Change log and "last verified" date per row; a GitHub issue link per cell for corrections.
- Optional brand domain gpuprops.com with a redirect.
