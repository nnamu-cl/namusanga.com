# namusanga.com

Portfolio site of Nicholas Namusanga (GPU kernel engineer), live at https://namusanga.com.
Since 2026-12-04 the site is the Naru Next.js template (Envato Elements licence) built as a static
export in `web/`, with Ghost 6 kept as the headless CMS: the owner writes in the Ghost editor, the
site rebuilds from Ghost's Content API. Remote: `github.com/nnamu-cl/namusanga.com`. Resume file
for agents: `HERMES.md` (newest first). Switch report: `deploy/NEXTJS-REBUILD-REPORT.md`.

## Dev environment

- Build box = this machine (`/root/namusanga.com`). The VPS (1 GB) never runs Node.
- Node 26.14.0 LTS from the official tarball at `/root/.local/opt/node-lts` (pinned in
  `web/.node-version`): `export PATH=/root/.local/opt/node-lts/bin:$PATH`. No system Node packages.
- `web/.env.local` (0600, gitignored) holds `GHOST_URL` and the read-only `GHOST_CONTENT_API_KEY`;
  recreate it with `python3 -I deploy/ghost_content_key.py` (reuses the Ghost integration
  "Next.js site (static build)", never duplicates it).
- Install: `cd web && npm ci --ignore-scripts`.
- Build: `npm run build` = `scripts/ghost-fetch.mjs` (one pass over the Content API, writes
  `content/ghost.json`, renders KaTeX and Prism at build time, exits non-zero if Ghost returns
  nothing) + `next build` (static export to `out/`) + `scripts/check-export.mjs` (every Ghost
  post/page/tag/author has its page, first-load JS under 300 KB gzip).
- Preview: `npm run preview` serves `out/` on http://127.0.0.1:3100 only. Nothing public from here.
- Type check: `npx tsc --noEmit -p .` (no ESLint installed; the build skips linting).

## Deploy

- `deploy/web_deploy.sh` builds and rsyncs `web/out/` to `small-vps:/opt/namusanga/web` (Caddy
  serves it at the apex from `/srv/web`; no restart needed). `--caddy` also validates and
  applies `deploy/Caddyfile` + `deploy/docker-compose.prod.yml`. `--if-changed` skips when the
  Ghost content fingerprint equals the last deploy's.
- Automatic: `deploy/web_watch.py` runs as the systemd user service `namusanga-web-watch` on this
  box (2 GB memory cap). It polls Ghost every 10 min and deploys on any change. Status:
  `systemctl --user status namusanga-web-watch`; log `web/.deploy.log`.
- Verify from outside: `python3 -I deploy/web_verify.py` (every sitemap URL 200 + OG tags,
  redirects, PDF, /gpus/, /ghost/ challenge, 404, math post, JS weight).
- Rollback to the Ghost theme: `deploy/NEXTJS-REBUILD-REPORT.md`, section "Roll back".
- gpuprops (`gpus/`, served at /gpus/) deploys separately with `gpus/deploy.sh`.
- SSH: `ssh -F .ssh/config small-vps`. ufw `limit` refuses a 6th new SSH connection within 30 s;
  web_deploy.sh multiplexes one connection.

## Layout

- `web/app/` routes: `/` home, `/work/`, `/blog/`, `/blog/[slug]/` posts, `/blog/topic/[slug]/`
  tags, `/author/[slug]/`, `/[slug]/` any Ghost page (about, experience, certifications),
  `/contact/`, `not-found.tsx` (exported as 404.html). URLs match the Ghost era exactly.
- `web/components/` = the template's components (Header, Footer, Cursor, About, Portfolio,
  Services, Clients, Resume, ContactInfo, Contact) fed by Ghost data, plus GhostContent (editor
  HTML), GhostCards (toggle/gallery behaviour), Subscribe (Ghost members), SiteLink, Icon.
- `web/lib/siteData.ts`: copy that is not Ghost content (hero, stats, services, logos, resume,
  First principles card, HOLD switches). `web/lib/ghost.ts`: snapshot reader. `web/lib/seo.ts`:
  titles, descriptions, canonical, OG/Twitter, JSON-LD with Ghost's fallbacks.
- Ghost owns: posts, pages, tags, authors, navigation (primary and secondary), site title, meta
  descriptions, social cards, images (`/content/`), members, sitemaps, RSS, robots.txt.
- `theme/`: the Handlebars Ghost theme. Still the active Ghost theme: it renders editor previews
  (`/p/`) and declares the image sizes Ghost generates (480/960/1600/2400). Do not delete it.
- `deploy/Caddyfile`: apex = `/srv/web`; Ghost paths (`/ghost/`, `/content/`, `/members/`, `/p/`,
  `/public/`, `/assets/`, sitemaps, robots.txt, RSS, `*.md`) proxy to `ghost:2368`; old URLs 301.
- Legacy Jekyll files (`_posts/`, `_layouts/`, `_data/`, `index.html`, ...) are the GitHub Pages
  era on `main`; nothing builds them now.

## Conventions

- No em or en dashes anywhere (files, copy, commit messages); use commas, colons or `--`.
- Copy changes outside Ghost go in `web/lib/siteData.ts`, then `deploy/web_deploy.sh`.
- HOLD switches in `siteData.ts` (`showAbmm`, `showHorneScientific`) stay false until the owner
  confirms.
- `location_line` must match LinkedIn and the CV; change them together.
- Commit messages: short imperative subject, often `Area: what changed`.
- Never commit `web/.env.local`, `.env`, `deploy/.env`, `deploy/.admin-key`, `.ssh/`, `*.zip`.
- Live site rule: one session at a time, short random pauses, no request bursts (Cloudflare blocks
  more than 40 page requests per 10 s per IP).
