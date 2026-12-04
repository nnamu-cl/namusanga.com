import { getPostsByTag, relativeUrl, type GhostPost } from "./ghost";
import { firstPrinciplesCard, workData } from "./siteData";
import type { ProjectCard } from "@/components/Portfolio";

function card(p: GhostPost): ProjectCard {
  return {
    title: p.title,
    url: relativeUrl(p.url),
    image: p.feature_image,
    category: p.primary_tag?.name || "",
    excerpt: p.custom_excerpt,
  };
}

// Work grid order (owner's call, 2026-12-01): Ghost posts tagged Projects, newest first, then the
// external First principles card, then psiEngine last. `limit` caps the Ghost project posts
// before the two fixed cards (the home page shows 2, /work/ shows all).
export function workCards(limit?: number): ProjectCard[] {
  const projects = getPostsByTag(workData.projectsTag);
  const main = projects.filter((p) => p.slug !== workData.lastSlug);
  const last = projects.filter((p) => p.slug === workData.lastSlug);
  return [...(limit ? main.slice(0, limit) : main).map(card), firstPrinciplesCard, ...last.map(card)];
}
