// Build-time transforms of Ghost post HTML, so posts need no client JS for math or code:
//   renderMath: $$...$$, \[...\] (display) and \(...\) (inline) become KaTeX HTML. Same rules as
//               KaTeX auto-render used by the old Ghost theme: per text segment, never inside
//               pre, code, script, style or textarea.
//   highlightCode: <pre><code class="language-x"> gets Prism token spans (aliases mapped like the
//               old theme's article.js: cu/cuda -> cpp, sh/shell/console -> bash).
import { createRequire } from "node:module";
import katex from "katex";

const require = createRequire(import.meta.url);
const Prism = require("prismjs");
const loadLanguages = require("prismjs/components/index.js");
loadLanguages.silent = true;
loadLanguages(["c", "cpp", "python", "bash", "cmake", "glsl", "json", "yaml", "diff", "lua", "makefile", "ini", "toml", "rust", "typescript", "markdown"]);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", "#39": "'" };

export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const DELIMS = [
  { left: "$$", right: "$$", display: true },
  { left: "\\[", right: "\\]", display: true },
  { left: "\\(", right: "\\)", display: false },
];

// Index of the closing delimiter, skipping escaped characters and braces (as auto-render does).
function findEnd(text, start, right) {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (depth <= 0 && text.startsWith(right, i)) return i;
    if (c === "\\") i++;
    else if (c === "{") depth++;
    else if (c === "}") depth--;
  }
  return -1;
}

function mathInText(raw, stats) {
  let out = "";
  let i = 0;
  while (i < raw.length) {
    let best = null;
    for (const d of DELIMS) {
      const at = raw.indexOf(d.left, i);
      if (at !== -1 && (!best || at < best.at)) best = { at, d };
    }
    if (!best) break;
    const { at, d } = best;
    const end = findEnd(raw, at + d.left.length, d.right);
    if (end === -1) break;
    const tex = decodeEntities(raw.slice(at + d.left.length, end));
    out += raw.slice(i, at);
    try {
      out += katex.renderToString(tex, { displayMode: d.display, throwOnError: false, trust: false, strict: "ignore" });
      stats.math++;
    } catch {
      out += raw.slice(at, end + d.right.length);
      stats.mathErrors++;
    }
    i = end + d.right.length;
  }
  return out + raw.slice(i);
}

const SKIP = new Set(["pre", "code", "script", "style", "textarea", "noscript", "option"]);

export function renderMath(html, stats) {
  const parts = html.split(/(<[^>]*>)/);
  const stack = [];
  for (let p = 0; p < parts.length; p++) {
    const part = parts[p];
    if (part.startsWith("<")) {
      const m = /^<\/?\s*([a-zA-Z0-9-]+)/.exec(part);
      if (!m) continue;
      const tag = m[1].toLowerCase();
      if (part.startsWith("</")) {
        if (SKIP.has(tag) && stack.length && stack[stack.length - 1] === tag) stack.pop();
      } else if (SKIP.has(tag) && !part.endsWith("/>")) {
        stack.push(tag);
      }
      continue;
    }
    if (!part || stack.length) continue;
    if (part.includes("$$") || part.includes("\\[") || part.includes("\\(")) parts[p] = mathInText(part, stats);
  }
  return parts.join("");
}

const ALIAS = { cu: "cpp", cuda: "cpp", "c++": "cpp", sh: "bash", shell: "bash", console: "bash", zsh: "bash", py: "python", yml: "yaml", glslang: "glsl", hlsl: "c", slang: "c", md: "markdown", ts: "typescript" };

export function highlightCode(html, stats) {
  return html.replace(/<pre([^>]*)>\s*<code([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/g, (whole, preAttrs, codeAttrs, body) => {
    if (body.includes("<")) return whole; // already marked up
    const cls = /class="([^"]*)"/.exec(codeAttrs);
    const m = cls && /language-([\w+#-]+)/.exec(cls[1]);
    let lang = m ? m[1].toLowerCase() : "none";
    lang = ALIAS[lang] ?? lang;
    const grammar = Prism.languages[lang];
    const code = decodeEntities(body);
    const inner = grammar ? Prism.highlight(code, grammar, lang) : escapeHtml(code);
    if (grammar) stats.code++;
    const langClass = grammar ? `language-${lang}` : "language-none";
    return `<pre class="${langClass}"${preAttrs.replace(/\sclass="[^"]*"/, "")}><code class="${langClass}">${inner}</code></pre>`;
  });
}

export function transformHtml(html) {
  const stats = { math: 0, mathErrors: 0, code: 0 };
  let out = highlightCode(html || "", stats);
  out = renderMath(out, stats);
  return { html: out, stats };
}
