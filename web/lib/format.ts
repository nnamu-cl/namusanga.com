// Dates in the site's Ghost timezone (Settings > General > Timezone), in the formats the Ghost
// theme used: "7 Sep 2026" in lists, "7 September 2026" on a post.
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parts(iso: string, timeZone: string) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric", day: "numeric" });
  const p = Object.fromEntries(f.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day) };
}

export function shortDate(iso: string, tz: string) {
  const { y, m, d } = parts(iso, tz);
  return `${d} ${SHORT[m - 1]} ${y}`;
}

export function longDate(iso: string, tz: string) {
  const { y, m, d } = parts(iso, tz);
  return `${d} ${LONG[m - 1]} ${y}`;
}

export function isoDate(iso: string, tz: string) {
  const { y, m, d } = parts(iso, tz);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function readingTime(min: number) {
  return min <= 1 ? "1 min read" : `${min} min read`;
}

// Ghost's {{excerpt words="40"}}: plain text, first N words.
export function words(text: string, n: number) {
  const w = text.replace(/\s+/g, " ").trim().split(" ");
  return w.length <= n ? w.join(" ") : w.slice(0, n).join(" ");
}
