// Read-only access to the Ghost snapshot that scripts/ghost-fetch.mjs writes before every build.
// Server-side only (fs); client components receive plain props, never this module.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface GhostTag {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  feature_image: string | null;
  visibility: string;
  meta_title: string | null;
  meta_description: string | null;
  og_image?: string | null;
  url: string;
  count?: { posts: number };
}

export interface GhostAuthor {
  id: string;
  name: string;
  slug: string;
  profile_image: string | null;
  bio: string | null;
  meta_title: string | null;
  meta_description: string | null;
  url: string;
  count?: { posts: number };
}

export interface GhostPost {
  id: string;
  uuid: string;
  title: string;
  slug: string;
  html: string;
  feature_image: string | null;
  feature_image_alt: string | null;
  feature_image_caption: string | null;
  featured: boolean;
  published_at: string;
  updated_at: string;
  custom_excerpt: string | null;
  excerpt: string;
  reading_time: number;
  url: string;
  canonical_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  og_image: string | null;
  og_title: string | null;
  og_description: string | null;
  twitter_image: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  codeinjection_head: string | null;
  codeinjection_foot: string | null;
  tags: GhostTag[];
  authors: GhostAuthor[];
  primary_tag: GhostTag | null;
  primary_author: GhostAuthor | null;
  show_title_and_feature_image?: boolean;
  hasMath: boolean;
  hasCards: boolean;
}

export interface NavItem {
  label: string;
  url: string;
}

export interface GhostSettings {
  title: string;
  description: string;
  icon: string | null;
  accent_color: string | null;
  cover_image: string | null;
  facebook: string | null;
  twitter: string | null;
  timezone: string;
  locale: string;
  codeinjection_head: string | null;
  codeinjection_foot: string | null;
  navigation: NavItem[];
  secondary_navigation: NavItem[];
  meta_title: string | null;
  meta_description: string | null;
  og_image: string | null;
  og_title: string | null;
  og_description: string | null;
  twitter_image: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  members_enabled: boolean;
  allow_self_signup: boolean;
  url: string;
}

interface Snapshot {
  fetchedAt: string;
  ghostUrl: string;
  settings: GhostSettings;
  posts: GhostPost[];
  pages: GhostPost[];
  tags: GhostTag[];
  authors: GhostAuthor[];
  cards: { css: string };
  fingerprint: string;
}

let cache: Snapshot | null = null;

function snapshot(): Snapshot {
  if (!cache) {
    const file = join(process.cwd(), "content", "ghost.json");
    cache = JSON.parse(readFileSync(file, "utf8")) as Snapshot;
  }
  return cache;
}

export const SITE_URL = "https://namusanga.com";

export const getSettings = () => snapshot().settings;
export const getCards = () => snapshot().cards;
export const getFetchedAt = () => snapshot().fetchedAt;

// Newest first, like Ghost's default order.
export const getPosts = () =>
  [...snapshot().posts].sort((a, b) => +new Date(b.published_at) - +new Date(a.published_at));
export const getPost = (slug: string) => snapshot().posts.find((p) => p.slug === slug);
export const getPages = () => snapshot().pages;
export const getPage = (slug: string) => snapshot().pages.find((p) => p.slug === slug);
// Tags that have at least one published post (the same set Ghost puts in sitemap-tags.xml).
export const getTags = () => snapshot().tags.filter((t) => (t.count?.posts ?? 0) > 0);
export const getTag = (slug: string) => snapshot().tags.find((t) => t.slug === slug);
export const getAuthors = () => snapshot().authors.filter((a) => (a.count?.posts ?? 0) > 0);
export const getAuthor = (slug: string) => snapshot().authors.find((a) => a.slug === slug);
export const getPostsByTag = (slug: string) => getPosts().filter((p) => p.tags.some((t) => t.slug === slug));
export const getPostsByAuthor = (slug: string) => getPosts().filter((p) => p.authors.some((a) => a.slug === slug));

// Ghost URLs are absolute (https://namusanga.com/blog/x/); links inside the site are root-relative.
export function relativeUrl(url: string): string {
  return url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || "/" : url;
}

// Ghost serves resized copies of uploaded images at /content/images/size/w<N>/...; the widths
// exist because the Ghost theme's package.json declares them (480, 960, 1600, 2400).
export function imageSize(url: string | null, width: 480 | 960 | 1200 | 1600 | 2400): string | null {
  if (!url) return null;
  const marker = "/content/images/";
  const i = url.indexOf(marker);
  if (i === -1 || url.includes("/content/images/size/")) return url;
  return url.slice(0, i) + marker + `size/w${width}/` + url.slice(i + marker.length);
}

// Previous/next by publication date, Ghost's prev_post/next_post semantics: prev = older.
export function neighbours(slug: string) {
  const posts = getPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  return { prev: i >= 0 && i < posts.length - 1 ? posts[i + 1] : null, next: i > 0 ? posts[i - 1] : null };
}
