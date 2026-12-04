# HERMES.md: rebuild progress (sparse; newest first; read this to resume)

Goal: rebuild namusanga.com as a Ghost 6 site (easy long-term publishing) with a custom theme
ported from the Envato Elements "Naru" personal portfolio template (Nich's pick; licensed zip
naru-tailwind-nextjs-personal-portfolio-template-*.zip in repo root, gitignored).
Original live demo for side-by-side comparison: https://naru.flatheme.net/
Audience: CTOs, ML infra leads, hiring managers. Work on branch `ghost-rebuild`; `main` untouched.

## Next.js switch (2026-12-04 14:24 UTC): LIVE. namusanga.com = Naru Next.js static export, Ghost headless
- Branch nextjs-naru-2026-12-04 (from reposition-ml-2026-12-01, pushed, not merged). Full detail, URL
  checks, screenshots, rollback: deploy/NEXTJS-REBUILD-REPORT.md. web/ = the app; deploy/web_deploy.sh
  = build here + rsync to /opt/namusanga/web (Caddy /srv/web); `--caddy` applies Caddyfile/compose.
- Auto rebuild: systemd USER service namusanga-web-watch on this box (deploy/web_watch.py, polls the
  Content API every 10 min, 2 GB cap; /etc/systemd was blocked in unattended mode). Log web/.deploy.log.
- Content API key: Ghost integration "Next.js site (static build)", key in web/.env.local
  (deploy/ghost_content_key.py logs in to the origin directly; Cloudflare challenges /session).
- Ghost still serves /ghost/, /content/, /members/, /p/ (previews, via theme/), /public/, /assets/,
  sitemaps, RSS, robots.txt; old-URL 301s moved from redirects.yaml into the Caddyfile.
- Reposition copy is LIVE with it (hero, resume, First principles card, psiEngine last); HOLD
  switches off (web/lib/siteData.ts `holds`). Ghost-side admin sheet still unapplied.
- Verify: python3 -I deploy/web_verify.py (35/35 at switch). Rollback snapshot: deploy/rollback-2026-12-04/.
- AGENTS.md rewrite blocked (protected file): proposal in deploy/AGENTS-proposed-2026-12-04.md.

## ML/DL repositioning (2026-12-01): branch reposition-ml-2026-12-01, theme NOT deployed (copy went live via Next.js 12-04)
- Copy from JobHunt worktree CHANGELOG (SITE COPY), identity line = hero h1. Theme: hero (tagline,
  statement h1, sub, location), resume.hbs (summaries, Calc 1A, MITx DL in progress, 15-skill stack),
  First principles external card (partials/project-first-principles.hbs, GitHub until the series is
  published), psiEngine last on home and /work/. Settings renamed hero_line -> hero_statement and
  location -> location_line so new defaults apply on activation (tested). HOLD switches show_abmm,
  show_horne_scientific default OFF. Admin-side text (about, experience, certifications, contact,
  site + meta description, QMC excerpt): deploy/ghost-admin-reposition-ml-2026-12-01.md.
- Preview without touching dev/prod: throwaway ghost:6-alpine on 127.0.0.1:2399 (sqlite,
  security__staffDeviceVerification=false), script in the site profile scratch dir.

## Cloudflare bot policy (2026-11-30): policy, ids, before/after and verification in deploy/CLOUDFLARE-BOT-POLICY.md
Bot Fight Mode and Browser Integrity Check are OFF; plain clients and collectors get 200 outside Africa; verified
crawlers skip all rules. One rate-limit rule (40 page/API hits per 10 s per IP, block 10 s, HTTP 429/1015; assets
not counted) and 5 custom rules (verified-bot skip, exploit-path block, /ghost/ managed challenge with the Admin
API key exempt so theme_deploy.py works, bad-UA-on-writes block, Africa managed challenge). Free plan: 5 custom
rules (all used), 1 rate-limit rule with block only (no challenge actions), period/timeout 10 s, no regex
`matches`, cf.threat_score is always 0. Permanent IP block = IP Access Rule via the API (no slot needed):
POST zones/{zone}/firewall/access_rules/rules {"mode":"block","configuration":{"target":"ip","value":"IP"}}.
ghost_config.py's staff login is now challenged: use Ghost Admin in a browser, or /etc/hosts to the origin.
Open: origin 45.77.53.204 answers directly (rules bypassable); managed robots.txt disallows AI crawlers.

## gpuprops (2026-11-30): GPU property lookup at https://namusanga.com/gpus/ (PUBLIC since 30 Nov, linked, indexable)
- Static app in gpus/ (see gpus/PLAN.md, gpus/README.md "Published"). Caddy `handle_path /gpus/*` serves
  /opt/namusanga/gpus (volume `./gpus:/srv/gpus:ro` in docker-compose.prod.yml). Ghost untouched.
- Update: edit gpus/data/*, then `gpus/deploy.sh` (build + rsync). `--caddy` only if Caddyfile changed
  (it rsyncs `--inplace` and runs `caddy reload`: the Caddyfile is a single-file bind mount, so a
  replaced inode is invisible inside the container; `up -d` alone does not reload).
- Linked from theme/partials/header.hbs ("GPUs", hardcoded after the Ghost nav loop, not a Navigation
  setting) and footer.hbs ("GPU props"). SEO: canonical, OG/Twitter with /gpus/og.png, JSON-LD, static
  no-JS table, /gpus/sitemap.xml. Not in Ghost's sitemap or /robots.txt: Nich submits the sitemap in
  Search Console. Cloudflare caches /gpus/*.png,csv,json,md: purge after changing them (token in .env).
- Theme nav fix (same deploy): `{{url absolute="true"}}` on `@site.navigation` items rendered the site
  root for every link on Ghost 6 (also on dev); `{{./url}}` reads the item's url. Footer likewise.
- ufw `limit` on 22 refuses SSH after ~6 connections in 30 s; wait a minute and retry.
- Admin API calls need a browser User-Agent (Cloudflare); deploy/ghost_admin.py sets one.

## State (2026-11-28 ~08:15 UTC)
- PRODUCTION LIVE: https://namusanga.com on VPS "small-vps" (Vultr 45.77.53.204, Ubuntu 24.04,
  1 vCPU / 954 MB / 23 GB, 2.3 GB swap). SSH: `ssh -F .ssh/config small-vps` (key in repo
  .ssh/, gitignored). Stack in /opt/namusanga: docker-compose.yml + docker-compose.prod.yml +
  Caddyfile + .env (secrets live only there, 0600). Ghost 6.79 + MySQL 8.4 (tuned for 1 GB) +
  Caddy (Let's Encrypt, auto-renew). Content = copy of dev DB + content volume (11-28 08:04).
  Ops: `cd /opt/namusanga && docker compose -p namusanga -f docker-compose.yml -f docker-compose.prod.yml <cmd>`.
  Backups: /etc/cron.d/namusanga-backup 03:30 UTC -> /opt/namusanga/backups (DB gz + content
  tgz, 14 d). Hardening (deploy/server_harden.sh): key-only SSH, ufw 22(limit)/80/443, fail2ban,
  unattended-upgrades + 04:00 UTC auto-reboot, sysctl, Docker log rotation.
  Cloudflare (token in repo .env, zone bc2f67d3...): A apex + www -> 45.77.53.204 PROXIED,
  SSL Full (strict), min TLS 1.2, Always-HTTPS on. MX/SPF/DKIM/DMARC (Zoho mail) untouched.
  Theme deploy to prod (since 12-04 the theme only renders editor previews at /p/; the public
  site is web/, deployed with deploy/web_deploy.sh): `GHOST_API=https://namusanga.com python3 -I deploy/theme_deploy.py`
  (deploy/.admin-key is valid on prod: same DB). Owner login = same as dev secrets file.
  Staff device verification OFF (no SMTP yet); admin protected by password only.
- Dev stack (below) still runs on this box; stop it once Nich no longer needs the tunnel preview.
- Ghost 6 + MySQL 8.4 run in Docker on this dev box, tunnel only: http://site.tun:2368
  (admin /ghost; owner login in /root/.hermes/secrets/ghost-dev-owner.txt).
  Start: `cd deploy && docker compose -p namusanga -f docker-compose.yml -f docker-compose.dev.yml up -d`
  This host does not resolve site.tun itself; test locally via 172.29.172.1:2368 or
  Playwright `--host-resolver-rules=MAP site.tun 127.0.0.1`.
- Content migrated from Jekyll: 2 posts (QMC, psiEngine), pages about/contact/experience/
  certifications, 5 tags, resume PDF. Old URLs kept (routes.yaml + redirects.yaml).
- THEME = Naru port, LIVE on dev, gscan 0 errors/0 warnings. Awaiting Nich's review.
  Templates: home, index (/blog/), post, page, page-contact, work (/work/), tag, error.
  Home sections: hero + 3 stats (Design settings), work grid (tag:projects), services,
  logos, experience/certs (partials/resume.hbs, hardcoded), latest writing, email + subscribe.
  Verified in browser: KaTeX 31/31 rendered, Prism highlighting, 9 toggles, no broken
  images, no 4xx, no mobile overflow, mobile menu works at 390/768.

## Theme build (theme/)
- CSS: edit assets/css/src.css or templates, then from theme/:
  `npx tailwindcss@3.4.17 -c tailwind.config.js -i assets/css/src.css -o assets/css/screen.css --minify`
  (node via `eval "$(fnm env)"`). screen.css is generated but shipped; never hand-edit it.
- Deploy: `python3 -I deploy/theme_deploy.py` (zips theme/, uploads, activates).
- Vendored: assets/vendor/katex 0.16.22, assets/js/prism.js (Prism 1.30 core+c/cpp/python/
  bash/cmake/glsl/json/yaml/diff), Bootstrap Icons inlined in partials/services.hbs.
- Contact form has no backend: composes a mailto (assets/js/site.js).

## Scripts (deploy/)
- theme_deploy.py, ghost_config.py (routes/redirects/settings, staff session),
  bootstrap_dev.py (done), ghost_admin.py (JWT client; import needs sys.path since -I).
- Firewall: port 2368 in /usr/local/sbin/caddy-tunnel-only.sh; dnsmasq name site.tun.
- SELinux host: docker bind mounts need `:Z`; theme is uploaded, not mounted.

## Plan
1. Nich reviews the LIVE site; iterate on his notes (deploy theme straight to prod).
2. Delete Jekyll files on the branch; rewrite AGENTS.md/README for Ghost; commit deploy/ +
   theme/ + HERMES.md; merge ghost-rebuild -> main (GitHub Pages CNAME no longer serves).
3. SMTP (Zoho, already the mail host) so staff device verification can go back ON; newsletter
   only if Nich wants one. Stop the dev stack on the big box.

## Open questions for Nich
- Can HorneSci be named as a current client on the site?
- Zoho SMTP app password for Ghost transactional mail? (optional)
- NitroSpark AI has no logo asset (text only on home); supply one if wanted.

## Log
- 11-28 ~07:55-08:15 UTC: PRODUCTION. Nich chose self-host on a separate small VPS (no
  Ghost(Pro): custom theme needs the USD 29/mo tier). server_harden.sh run; stack up; dev DB
  dump + content tar restored; Caddy `email {$ACME_EMAIL}` with empty var crash-looped ->
  block removed. Cloudflare via API: apex A 31.43.160.6 (Framer) -> 45.77.53.204, www CNAME
  sites.framer.app -> A 45.77.53.204; grey-cloud first (LE http-01 fails behind the proxy with
  Always-HTTPS on and no cert), certs issued 08:10, then proxied + Full (strict) + TLS 1.2.
  Verified via Cloudflare: /, /blog/, /work/, /about/, /ghost/, both posts, sitemap, css 200;
  www -> apex 301, http -> https 308; redirects.yaml 301s work. Nightly backup ran once.
- 11-26 ~04:10 UTC: Naru theme built and deployed to dev; fixes after browser audit: About
  page image (relative path -> uploaded /content/images/2026/11/contact.png), inline-code
  wrap on mobile, mobile menu toggle moved right (overlapped long name).
- 11-26 ~04:00 UTC: DESIGN = NARU (Nich's own pick). Light beige #EBE5DC, Lora + Poppins/
  Open Sans, Tailwind 3. Alaia (dark) REJECTED: "looks generated, not welcoming".
  Process rule: Nich picks the design from real screenshots before theme code is written.
- 11-26 ~03:00-04:00 UTC: platform chosen (Ghost), Ghost stack up, content migrated.
