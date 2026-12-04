// Fetch everything the site renders from Ghost's Content API (read-only key) and write
// content/ghost.json, the only data source for `next build`. One pass, a short pause between
// calls (Cloudflare rate limit and the owner's no-burst rule), and hard checks: if Ghost is
// unreachable or returns nothing, this exits non-zero and the deploy stops before rsync.
//
// Env (web/.env.local, written by deploy/ghost_content_key.py): GHOST_URL, GHOST_CONTENT_API_KEY.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transformHtml } from "./transform.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36 namusanga-web-build";

function loadEnv() {
  for (const f of [".env.local", ".env"]) {
    const p = join(ROOT, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
    }
  }
}
loadEnv();
const GHOST_URL = (process.env.GHOST_URL || "https://namusanga.com").replace(/\/$/, "");
const KEY = process.env.GHOST_CONTENT_API_KEY;
if (!KEY) {
  console.error("ghost-fetch: GHOST_CONTENT_API_KEY missing (run python3 -I deploy/ghost_content_key.py)");
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(resource, params = {}) {
  const qs = new URLSearchParams({ key: KEY, limit: "all", ...params });
  const url = `${GHOST_URL}/ghost/api/content/${resource}/?${qs}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "Accept-Version": "v6.0", "User-Agent": UA } });
      if (res.ok) return await res.json();
      console.error(`ghost-fetch: ${resource} -> HTTP ${res.status} (attempt ${attempt})`);
    } catch (e) {
      console.error(`ghost-fetch: ${resource} -> ${e.message} (attempt ${attempt})`);
    }
    await sleep(3000 * attempt);
  }
  console.error(`ghost-fetch: giving up on ${resource}`);
  process.exit(3);
}

async function fetchText(path) {
  const res = await fetch(GHOST_URL + path, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return await res.text();
}

const pause = () => sleep(800 + Math.floor(Math.random() * 1200));

const { settings } = await get("settings", { limit: "1" });
await pause();
const { posts } = await get("posts", { include: "tags,authors", formats: "html" });
await pause();
const { pages } = await get("pages", { include: "tags,authors", formats: "html" });
await pause();
const { tags } = await get("tags", { include: "count.posts", filter: "visibility:public" });
await pause();
const { authors } = await get("authors", { include: "count.posts" });

// Ghost's card stylesheet (toggle, callout, gallery, bookmark cards). Vendored per build with a
// content hash in the name, so a Ghost upgrade never leaves a stale copy in Cloudflare's cache.
// The card behaviour (cards.min.js) is reimplemented in components/GhostCards.tsx.
await pause();
const cardsDir = join(ROOT, "public", "ghost-cards");
rmSync(cardsDir, { recursive: true, force: true });
mkdirSync(cardsDir, { recursive: true });
const cards = {};
for (const ext of ["css"]) {
  const body = await fetchText(`/public/cards.min.${ext}`);
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 10);
  const name = `cards.${hash}.${ext}`;
  writeFileSync(join(cardsDir, name), body);
  cards[ext] = `/ghost-cards/${name}`;
}

// Checks before anything is written: an empty or broken snapshot must never reach the server.
const problems = [];
if (!settings || !settings.title) problems.push("settings.title missing");
if (!Array.isArray(posts) || posts.length === 0) problems.push("no published posts");
if (!Array.isArray(pages) || pages.length === 0) problems.push("no pages");
for (const p of [...(posts || []), ...(pages || [])]) {
  if (!p.slug || typeof p.html !== "string") problems.push(`${p.slug || p.id}: no html`);
}
if (problems.length) {
  console.error("ghost-fetch: refusing to write snapshot:\n  " + problems.join("\n  "));
  process.exit(4);
}

const totals = { math: 0, mathErrors: 0, code: 0 };
function prepare(item) {
  const { html, stats } = transformHtml(item.html);
  for (const k of Object.keys(totals)) totals[k] += stats[k];
  return { ...item, html, hasMath: stats.math > 0, hasCards: /class="[^"]*\bkg-(toggle|callout|gallery|bookmark|product|header|audio|video|file|button|signup)-card/.test(item.html) };
}

const data = {
  fetchedAt: new Date().toISOString(),
  ghostUrl: GHOST_URL,
  settings,
  posts: posts.map(prepare),
  pages: pages.map(prepare),
  tags,
  authors,
  cards,
};

// Fingerprint of the content itself (not of fetchedAt): web_watch.py and web_deploy.sh skip
// a deploy when nothing changed. Keys are sorted first: Ghost returns the same objects with a
// different key order from time to time (cached vs fresh responses), which must not count.
function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]));
  return v;
}
const fingerprint = createHash("sha256")
  .update(JSON.stringify(canonical({ settings, posts, pages, tags, authors })))
  .digest("hex");
data.fingerprint = fingerprint;

mkdirSync(join(ROOT, "content"), { recursive: true });
writeFileSync(join(ROOT, "content", "ghost.json"), JSON.stringify(data));
writeFileSync(join(ROOT, "content", "fingerprint.txt"), fingerprint + "\n");
console.log(
  `ghost-fetch: ${posts.length} posts, ${pages.length} pages, ${tags.length} tags, ${authors.length} authors; ` +
    `KaTeX ${totals.math} rendered (${totals.mathErrors} errors), ${totals.code} code blocks highlighted; ` +
    `cards ${readdirSync(cardsDir).join(", ")}; fingerprint ${fingerprint.slice(0, 12)}`
);
