import Link from "next/link";
import type { ReactNode } from "react";

// Routes this Next build renders get next/link (client-side navigation). Paths served by Ghost or
// by other static apps behind the same Caddy (/content/, /resume/, /gpus/, /ghost/, files) and
// external URLs get a plain <a>. prefetch={false}: viewport prefetching would fire one RSC request
// per visible link, and Cloudflare's rate limit counts those (40 per 10 s per IP).
const NOT_NEXT = /^\/(content|resume|gpus|ghost|members|public|assets|p)\/|\.[a-z0-9]{2,5}$/i;

export function isNextRoute(href: string) {
  return href.startsWith("/") && !href.startsWith("//") && !NOT_NEXT.test(href.split(/[?#]/)[0]);
}

export default function SiteLink({ href, className, children, title, ariaLabel }: { href: string; className?: string; children: ReactNode; title?: string; ariaLabel?: string }) {
  if (isNextRoute(href)) {
    return (
      <Link href={href} prefetch={false} className={className} title={title} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} className={className} title={title} aria-label={ariaLabel} rel={external ? "noopener" : undefined}>
      {children}
    </a>
  );
}
