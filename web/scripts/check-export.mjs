// After `next build`: prove the export is complete before anything is deployed.
//   1. every Ghost post, page, tag and author in the snapshot has its index.html, plus /, /work/,
//      /blog/, /contact/ and 404.html
//   2. no page ships more than 300 KB of JavaScript on first load (gzip, what the browser downloads)
// Exit non-zero on any failure; deploy/web_deploy.sh stops there.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");
const data = JSON.parse(readFileSync(join(ROOT, "content", "ghost.json"), "utf8"));
const LIMIT = 300 * 1024;

const paths = ["/", "/work/", "/blog/", "/contact/"];
for (const p of data.posts) paths.push(new URL(p.url).pathname);
for (const p of data.pages) if (p.slug !== "contact") paths.push(new URL(p.url).pathname);
for (const t of data.tags) if ((t.count?.posts ?? 0) > 0) paths.push(`/blog/topic/${t.slug}/`);
for (const a of data.authors) if ((a.count?.posts ?? 0) > 0) paths.push(`/author/${a.slug}/`);

const problems = [];
const sizes = [];
for (const p of paths) {
  const file = join(OUT, p, "index.html");
  if (!existsSync(file)) {
    problems.push(`missing ${p} (${file})`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  let raw = 0;
  let gz = 0;
  for (const src of new Set(scripts)) {
    const f = join(OUT, decodeURIComponent(src.split("?")[0]));
    if (!existsSync(f)) {
      problems.push(`${p}: script ${src} not in export`);
      continue;
    }
    const buf = readFileSync(f);
    raw += buf.length;
    gz += gzipSync(buf, { level: 9 }).length;
  }
  sizes.push({ p, raw, gz });
  if (gz > LIMIT) problems.push(`${p}: first-load JS ${(gz / 1024).toFixed(1)} KB gzip > 300 KB`);
}
if (!existsSync(join(OUT, "404.html"))) problems.push("missing 404.html");

for (const s of sizes) console.log(`check-export: ${s.p.padEnd(40)} JS ${(s.gz / 1024).toFixed(1)} KB gzip (${(s.raw / 1024).toFixed(1)} KB raw)`);
if (problems.length) {
  console.error("check-export: FAILED\n  " + problems.join("\n  "));
  process.exit(5);
}
console.log(`check-export: OK, ${paths.length} pages + 404.html`);
