// Page metadata with the same fallbacks Ghost's {{ghost_head}} used, so titles, descriptions,
// canonical URLs and OG/Twitter cards stay what they were (and stay editable in Ghost: post and
// page settings > Meta data / X card / Facebook card, Settings > General > Meta data).
import type { Metadata } from "next";
import { getSettings, imageSize, SITE_URL, type GhostAuthor, type GhostPost, type GhostTag } from "./ghost";

function twitterHandle() {
  const t = getSettings().twitter;
  return t ? (t.startsWith("@") ? t : "@" + t) : undefined;
}

function publisher() {
  const f = getSettings().facebook;
  return f ? `https://www.facebook.com/${f}` : undefined;
}

function siteImage() {
  const s = getSettings();
  return s.og_image || s.cover_image || undefined;
}

interface Base {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string | null;
  type?: "website" | "article";
  extra?: Record<string, unknown>;
  other?: Record<string, string>;
}

function build(b: Base): Metadata {
  const url = SITE_URL + b.path;
  const image = b.image || siteImage();
  const tImage = b.twitterImage || image;
  const other: Record<string, string> = { ...(b.other || {}) };
  const pub = publisher();
  if (pub) other["article:publisher"] = pub;
  return {
    title: { absolute: b.title },
    description: b.description,
    alternates: { canonical: url, types: { "application/rss+xml": [{ url: "/blog/rss/", title: getSettings().title }] } },
    robots: { "max-image-preview": "large" },
    referrer: "no-referrer-when-downgrade",
    openGraph: {
      siteName: getSettings().title,
      type: b.type || "website",
      title: b.ogTitle || b.title,
      description: b.ogDescription || b.description,
      url,
      images: image ? [{ url: image }] : undefined,
      ...(b.extra || {}),
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      title: b.twitterTitle || b.ogTitle || b.title,
      description: b.twitterDescription || b.ogDescription || b.description,
      images: tImage ? [tImage] : undefined,
      site: twitterHandle(),
    },
    other,
  };
}

export function homeMetadata(): Metadata {
  const s = getSettings();
  return build({
    title: s.meta_title || s.title,
    description: s.meta_description || s.description,
    path: "/",
    ogTitle: s.og_title || s.title,
    ogDescription: s.og_description || s.meta_description || s.description,
    twitterTitle: s.twitter_title || s.title,
    twitterDescription: s.twitter_description || s.meta_description || s.description,
    twitterImage: s.twitter_image,
  });
}

export function listingMetadata(heading: string, path: string, description?: string): Metadata {
  const s = getSettings();
  return build({ title: `${heading} - ${s.title}`, description: description || s.meta_description || s.description, path });
}

export function postMetadata(p: GhostPost, kind: "post" | "page"): Metadata {
  const s = getSettings();
  const description = p.meta_description || p.custom_excerpt || p.excerpt || s.description;
  const path = new URL(p.url).pathname;
  const tags = p.tags.filter((t) => t.visibility === "public").map((t) => t.name);
  const other: Record<string, string> = {};
  if (p.primary_author) {
    other["twitter:label1"] = "Written by";
    other["twitter:data1"] = p.primary_author.name;
  }
  if (kind === "post" && tags.length) {
    other["twitter:label2"] = "Filed under";
    other["twitter:data2"] = tags.join(", ");
  }
  return {
    ...build({
      title: p.meta_title || p.title,
      description,
      path,
      image: p.og_image || imageSize(p.feature_image, 1200),
      ogTitle: p.og_title || p.meta_title || p.title,
      ogDescription: p.og_description || p.custom_excerpt || description,
      twitterTitle: p.twitter_title || p.meta_title || p.title,
      twitterDescription: p.twitter_description || p.custom_excerpt || description,
      twitterImage: p.twitter_image || p.og_image || imageSize(p.feature_image, 1200),
      type: kind === "post" ? "article" : "website",
      extra: kind === "post" ? { publishedTime: p.published_at, modifiedTime: p.updated_at, tags } : undefined,
      other,
    }),
    ...(p.canonical_url ? { alternates: { canonical: p.canonical_url } } : {}),
  };
}

export function tagMetadata(t: GhostTag): Metadata {
  const s = getSettings();
  return build({
    title: t.meta_title || `${t.name} - ${s.title}`,
    description: t.meta_description || t.description || s.meta_description || s.description,
    path: `/blog/topic/${t.slug}/`,
    image: t.og_image || t.feature_image,
  });
}

export function authorMetadata(a: GhostAuthor): Metadata {
  const s = getSettings();
  return build({
    title: a.meta_title || `${a.name} - ${s.title}`,
    description: a.meta_description || a.bio || s.meta_description || s.description,
    path: `/author/${a.slug}/`,
    image: a.profile_image,
  });
}

// JSON-LD, the same shapes Ghost emitted (Article for posts, WebSite for the home page).
export function articleJsonLd(p: GhostPost) {
  const s = getSettings();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    publisher: { "@type": "Organization", name: s.title, url: SITE_URL + "/" },
    author: p.primary_author ? { "@type": "Person", name: p.primary_author.name, url: p.primary_author.url } : undefined,
    headline: p.title,
    url: p.url,
    datePublished: p.published_at,
    dateModified: p.updated_at,
    image: p.feature_image || undefined,
    keywords: p.tags.map((t) => t.name).join(", ") || undefined,
    description: p.meta_description || p.custom_excerpt || p.excerpt,
    mainEntityOfPage: p.url,
  };
}

export function websiteJsonLd() {
  const s = getSettings();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    publisher: { "@type": "Organization", name: s.title, url: SITE_URL + "/" },
    url: SITE_URL + "/",
    name: s.title,
    image: siteImage(),
    mainEntityOfPage: SITE_URL + "/",
    description: s.meta_description || s.description,
  };
}
