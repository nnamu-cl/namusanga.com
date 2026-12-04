# namusanga.com rebuilt as the Naru Next.js app, Ghost kept headless (2026-12-04)

Brief: deploy/NEXTJS-REBUILD-BRIEF.md. Branch: `nextjs-naru-2026-12-04` (from
`reposition-ml-2026-12-01`), pushed to GitHub, not merged to main.

## Result

https://namusanga.com has served the Next.js static export since **2026-12-04 14:24:46 UTC**.
Ghost 6.79 still runs on the VPS as the CMS: admin, Content API, images, members, editor previews,
sitemaps, RSS and robots.txt. Every URL in the live sitemap returns 200 from the new build, and so
do the resume PDF, /gpus/ and the 404 page; /ghost/ is challenged by Cloudflare as before. The
external check (`deploy/web_verify.py`, through Cloudflare, 14:26 UTC) passed 35 of 35. The rebuild
trigger runs on the build box and has already done one real deploy (14:29 UTC, 28 s).

## What was built

- `web/`: the template's Next.js app (Naru Tailwind Next.js, from the licensed zip), cut down to
  the pages the site uses. App router, `output: 'export'`, `trailingSlash: true`, Tailwind 3 with
  the template's own config (colour #EBE5DC, Lora / Poppins / Open Sans, line-in/line-out
  underline animations). Next 15.5.29 (the patched line of the template's Next 15.0.3, which has
  public CVEs), React 19.3.1, TypeScript.
- The template's components carry the live content: Header (Ghost primary navigation plus the
  GPUs link), Footer (Ghost secondary navigation plus GPU props, "Back to Top"), Cursor (hover
  caption or image, rewritten with event delegation because the template's pages-router hook
  never fires under the app router), About (hero and stats), Portfolio (work grid), Services,
  Clients, Resume (the template's two columns of boxes with alternating rules), ContactInfo (the
  big email line) and Contact (the template's form). Blog list, post page (four-box info grid,
  Prev/Next pills) and contact page (icon columns, then text and form) follow the template's
  markup.
- Data: `web/scripts/ghost-fetch.mjs` reads the Ghost Content API once per build (settings,
  posts, pages, tags, authors, with a 1 to 2 s pause between calls) into `web/content/ghost.json`.
  It renders KaTeX (31 of 31 expressions in the QMC post, 0 errors) and Prism highlighting (17
  code blocks) at build time, so posts need no math or highlighting JS in the browser. If Ghost
  is unreachable or returns no posts, it exits non-zero and nothing is deployed.
  `web/scripts/check-export.mjs` fails the build if any Ghost post, page, tag or author lacks its
  page, or if any page ships more than 300 KB of gzip JS.
- Copy that is not Ghost content lives in `web/lib/siteData.ts`, in the template's siteData
  pattern. Its wording comes from the reposition branch: hero statement as h1, tagline, sub line,
  location line, resume summaries, Calculus 1A, MITx DL in progress, the 15-item stack, and the
  First principles card between the Ghost project posts and psiEngine (psiEngine last). The HOLD
  switches `showAbmm` and `showHorneScientific` are **false**.
- SEO is kept the way Ghost did it: the same titles, meta descriptions, canonical URLs, OG and
  Twitter tags (article times and tags on posts) and JSON-LD, with Ghost's fallbacks, so the
  fields stay editable in Ghost.
- Ghost cards: Ghost's `cards.min.css` is copied into each build under a content-hashed name.
  The toggle and gallery behaviour is reimplemented (`components/GhostCards.tsx`) so it survives
  client-side navigation. Verified: all 9 toggles open and close, including after navigating in
  from the blog list. The brand colour comes from Ghost (the gold button on /contact/).
- Newsletter signup: Ghost members API, the same two calls Portal makes (integrity token, then
  send-magic-link). The Portal and search scripts are no longer loaded; the theme never used them.
- Deploy pieces: `deploy/web_deploy.sh`, `deploy/web_watch.py`,
  `deploy/namusanga-web-watch.service`, `deploy/web_verify.py`, `deploy/ghost_content_key.py`,
  plus the new `deploy/Caddyfile` and `deploy/docker-compose.prod.yml` (adds `./web:/srv/web:ro`).
- Toolchain on the build box: Node 26.14.0 LTS from the official tarball (sha256 checked against
  SHASUMS256.txt) in `/root/.local/opt/node-v26.14.0-linux-x64`, symlinked as
  `/root/.local/opt/node-lts`. No system package manager was used. The template zip was unpacked
  into its own empty directory; `npm ci --ignore-scripts --legacy-peer-deps` ran in a copy, and
  the untouched template built clean there before any work on `web/`.

### Deliberate differences from the template or the old site

- The template's Clients Swiper slider is a static row. Three teams would leave a 5-slot slider
  half empty and ship about 40 KB of JS for nothing.
- The template's Google Map on the contact page is replaced by the Ghost "contact" page text
  (needs no API key and stays editable in Ghost). The template's form composes an email in the
  visitor's mail app, as the Ghost theme's did. A static export has no server route, so the
  template's nodemailer API was dropped.
- No category filter on /work/ (three cards) and no pagination: /blog/ lists every post, as the
  template does. Ghost's sitemap never listed /page/N/ URLs.
- Titles of /blog/ and /work/ changed from Ghost's "Nicholas Namusanga (Page 1)" to
  "Writing - Nicholas Namusanga" and "Selected work - Nicholas Namusanga". All other titles are
  unchanged.
- A missing trailing slash (/about) now redirects with 308 from Caddy; Ghost used 301. Search
  engines treat both as permanent.
- Dark/light: the template ships light only, so the site is light only.
- Internal links use next/link with prefetch off. Viewport prefetching would fire one request per
  visible link, and the Cloudflare rate limit counts those (40 per 10 s per IP).

## Ghost content found (differs from the brief)

The brief says 6 published posts. Ghost has **2 published posts** (Optimizing Quantum Monte
Carlo Sampling in CUDA; psiEngine), **5 drafts** (the First Principles series, created
2026-11-29), 4 published pages (about, experience, certifications, contact) and 5 tags with posts.
The site renders exactly what Ghost publishes. When the drafts are published, they appear on the
site within 10 minutes.

## URLs verified after the switch (through Cloudflare, from outside, 2026-12-04 14:26 UTC)

Every URL listed in https://namusanga.com/sitemap.xml (its four sub-sitemaps), all served by the
Next.js export, each with a canonical link and og:title/description/url/image/site_name plus
twitter:card/title:

| URL | Status |
|---|---|
| / | 200 |
| /work/ | 200 |
| /blog/ | 200 |
| /about/ | 200 |
| /contact/ | 200 |
| /experience/ | 200 |
| /certifications/ | 200 |
| /blog/quantum-monte-carlo-cuda/ | 200 (31 KaTeX spans, no raw $$) |
| /blog/psiengine/ | 200 |
| /author/nicholas/ | 200 |
| /blog/topic/projects/ | 200 |
| /blog/topic/gpu-series/ | 200 |
| /blog/topic/cuda/ | 200 |
| /blog/topic/profiling/ | 200 |
| /blog/topic/vulkan/ | 200 |

Other checks:

| Check | Result |
|---|---|
| /sitemap.xml + 4 sub-sitemaps (Ghost) | 200 each, same 15 URLs as before the switch |
| http://namusanga.com/about/ | 301 to https |
| https://www.namusanga.com/blog/ | 301 to https://namusanga.com/blog/ |
| /about (no slash) | 308 to /about/ |
| /categories/cuda/, /projects/ (old URLs) | 301 to /blog/topic/cuda/, /work/ |
| /resume/nicholas_namusanga_cuda_kernel_engineer.pdf | 301, then 200 application/pdf (78,693 bytes) |
| /gpus/ | 200 (gpuprops) |
| /ghost/ | 403 with cf-mitigated: challenge (same as before; a browser gets the managed challenge, then Ghost admin) |
| Admin API with the integration key (theme_deploy.py path) | OK (GET /site/: Ghost 6.79) |
| Content API (build) | OK |
| /blog/rss/, /robots.txt, /blog/psiengine.md | 200 (Ghost) |
| /members/api/integrity-token/ | 200 |
| Draft preview /p/<uuid>/ | 200, rendered by the Ghost theme |
| /this-page-does-not-exist/ | 404 with the Next.js "Page not found" page |
| Home first-load JS | 8 scripts, 154.0 KB gzip on the wire (474.8 KB uncompressed); budget 300 KB |
| Real browser (headless Chromium) on 12 live pages + 3 mobile | 0 broken images, 0 horizontal overflow, 0 JS errors |

Re-run at any time: `python3 -I deploy/web_verify.py`.

## Screenshots (this box)

Directory: `/root/namusanga.com/deploy/nextjs-rebuild-screenshots/`. The `compare-*.jpg` files
are committed; the rest are gitignored.

- Side by side, BEFORE (Ghost theme) | AFTER (Next.js, live) | Naru demo where it has the page:
  `compare-home.jpg`, `compare-work.jpg`, `compare-blog.jpg`, `compare-post-qmc.jpg`,
  `compare-contact.jpg`, `compare-about.jpg`, `compare-tag-projects.jpg`, `compare-404.jpg`.
- Full pages: `*-before-desktop.jpg` (live Ghost theme, 14:14 to 14:15 UTC), `*-after-desktop.jpg` and
  `*-after-mobile.jpg` (live Next.js, 14:30 to 14:32 UTC), `*-new-*.jpg` (the localhost preview before the
  switch), `*-naru-desktop.jpg` (https://naru.flatheme.net). That demo is the template's HTML
  edition; its pages are portfolio-list.html, blog-list.html, blog-single.html and contact.html.
  `post-qmc-before-desktop.jpg` is the first screen only.

## How he publishes now

Nothing changes for him: write in Ghost (https://namusanga.com/ghost/) and press Publish (or
Update). Within 10 minutes the build box notices, rebuilds and deploys; a build takes about 30 s.
Editor preview works as before. Pages, tags, navigation (Settings > Navigation), site title and
meta descriptions, social cards, images and members all stay in Ghost. The home page hero, stats,
services, logos and resume are not Ghost content: they live in `web/lib/siteData.ts`.

## How to deploy by hand

```
cd /root/namusanga.com
deploy/web_deploy.sh              # fetch Ghost, build, check, rsync (about 30 s)
deploy/web_deploy.sh --caddy      # also validate + apply deploy/Caddyfile and docker-compose.prod.yml
python3 -I deploy/web_verify.py   # check from outside
```

Watcher: `systemctl --user status namusanga-web-watch`, log `web/.deploy.log`, state
`web/.watch-state.json`. It is a systemd **user** service of root, which lingers, so it runs at
boot without a login. It runs under a 2 GB memory cap (MemoryMax) with CPUQuota 200%. Writing into
/etc/systemd/system was refused in this unattended run. To move it to a system unit later, copy
`deploy/namusanga-web-watch.service` to /etc/systemd/system/ (change WantedBy to
multi-user.target), then disable the user unit.

## Roll back (exact commands, about 10 s of downtime)

The pre-switch Caddyfile and compose files are in `deploy/rollback-2026-12-04/` and on the VPS
in `/opt/namusanga/rollback-2026-12-04/` (md5 of the Caddyfile: ae85d4b907d916b02c5844cb7751df3e).
Ghost and its active theme were never changed, so restoring Caddy brings back the old site exactly.

```
cd /root/namusanga.com
systemctl --user disable --now namusanga-web-watch
ssh -F .ssh/config small-vps 'cd /opt/namusanga \
  && cat rollback-2026-12-04/Caddyfile > Caddyfile \
  && cat rollback-2026-12-04/docker-compose.prod.yml > docker-compose.prod.yml \
  && docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml up -d caddy \
  && sleep 3 && docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile'
curl -s -o /dev/null -w '%{http_code}\n' -A Mozilla/5.0 https://namusanga.com/   # 200, Ghost theme again
```

The old site shows the pre-reposition copy, because that theme is still the active one in Ghost.
These commands were not run: running them would flip the live site. The files are byte-identical
to what ran for the 4 days before the switch.

## Resources this took

| | Build box (this machine, 7.6 GB RAM) | VPS (954 MB RAM, 23 GB disk) |
|---|---|---|
| RAM, idle | watcher about 40 MB | none added. Caddy 18 MiB (was 20.7), Ghost 134 MiB (was 141), MySQL 80 MiB (was 75); available 363 MB (was 384) |
| RAM, during a build | largest process 537 MB; whole deploy peak 606 to 636 MB (cgroup MemoryPeak) | none (receives files only) |
| Disk | Node 26 LTS 232 MB, web/node_modules 380 MB, web/.next 79 MB, web/out 4.9 MB, screenshots 8.8 MB; scratch (template copy with node_modules 687 MB, screenshot tool 14 MB) is pruned automatically | /opt/namusanga/web 4.9 MB (164 files); rollback snapshot 16 KB; root fs 44% used (unchanged) |
| Time | build about 27 s, full deploy 28 s | Caddy container recreated once (a few seconds) |

## What stays in Ghost, and what Ghost no longer controls

- Stays: all posts, pages, tags, authors, navigation, site and meta settings, images and files,
  members and newsletter, editor previews, sitemaps, RSS, robots.txt (plus Cloudflare's managed
  part), the Admin and Content APIs.
- Ghost's `redirects.yaml` no longer sees the old paths; its five rules now live in
  `deploy/Caddyfile`. A redirect added in Ghost Labs from now on also needs a line in the
  Caddyfile.
- New Ghost routes or collections (`routes.yaml`) need a matching route in `web/app/`.
- Ghost Code Injection (site header/footer) is not rendered by the Next build. It is empty today.
- The Ghost theme in `theme/` must stay active. It renders previews, and its package.json makes
  Ghost generate the 480/960/1600/2400 px image sizes the site uses.
- A Content API key is the only new thing in Ghost: custom integration "Next.js site (static
  build)", id 6b12c50f4106e2000145ae4e. The key is in `web/.env.local` only.

## Needs him

1. **AGENTS.md**: rewriting it was refused here (protected agent-instruction file, no one present
   to approve). The new text is in `deploy/AGENTS-proposed-2026-12-04.md`. To apply it:
   `cp deploy/AGENTS-proposed-2026-12-04.md AGENTS.md`. AGENTS.md is untracked on this branch.
2. **Ghost admin change sheet** (`deploy/ghost-admin-reposition-ml-2026-12-01.md`, steps 1 to 6)
   is still unapplied. The live site now pairs the reposition hero and resume (from
   siteData.ts) with Ghost's older site description, About, Experience and Contact page text and
   the QMC excerpt. Applying the sheet in Ghost admin closes the gap; the site picks it up within
   10 minutes.
3. **OG image and favicon**: pages without a cover share Ghost's stock "publication cover" photo
   (static.ghost.org), and the favicon is Ghost's default. Both are the same as before the switch.
   Fix in Ghost: Settings > Design > Brand (icon) and Settings > General > Meta data/social cards.
4. **Newsletter**: the signup form posts to Ghost correctly, but Ghost has no SMTP (mail transport
   Direct), so confirmation emails probably do not arrive. This is unchanged from before and was
   not tested end to end, because a test would create a member. Zoho SMTP credentials in
   deploy/.env on the VPS would fix it (HERMES.md plan item 3).
5. HOLD items: CONFIRM 1 (may Horne Scientific be named?) and CONFIRM 2 (is abmm public, and does
   its write-up exist?). When answered, set `holds` in `web/lib/siteData.ts` and run
   `deploy/web_deploy.sh`.
6. Merge: the branch is pushed, not merged (as briefed). `main` still holds the old Jekyll site,
   which nothing serves.

## Known limits and notes

- `npm audit`: one high advisory remains, in the copy of PostCSS bundled inside Next. It is
  build-time only, applies to the site's own CSS, and nothing reaches it at runtime: the export is
  static files.
- The 10-minute polling interval is the only delay between Publish and live. Run
  `deploy/web_deploy.sh` for an immediate update.
- During the work, one rsync briefly overwrote the VPS rollback copy of the Caddyfile with the new
  one, before the switch. It was restored from the local snapshot and verified by md5 (above). The
  live Caddyfile was never affected.
- The origin still answers on 45.77.53.204 directly (open finding from the Cloudflare report,
  outside this brief).
