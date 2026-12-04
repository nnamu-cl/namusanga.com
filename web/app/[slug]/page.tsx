import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import GhostContent from '@/components/GhostContent';
import { getPage, getPages, imageSize } from '@/lib/ghost';
import { postMetadata } from '@/lib/seo';

export const dynamicParams = false;

// Every published Ghost page at /<slug>/ (about, experience, certifications, and any page the
// owner adds later). Slugs that belong to other routes or to Ghost/Caddy paths are skipped.
const RESERVED = new Set(['contact', 'work', 'blog', 'author', 'gpus', 'ghost', 'content', 'members', 'resume', 'p', 'assets', 'public', 'ghost-cards', 'img', '_next']);

export function generateStaticParams() {
    return getPages().filter((p) => !RESERVED.has(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const page = getPage((await params).slug);
    return page ? postMetadata(page, 'page') : {};
}

// Ghost page in the template's page frame: centred title (when the page's "Show title and
// feature image" is on), then the editor content.
export default async function GhostPage({ params }: { params: Promise<{ slug: string }> }) {
    const page = getPage((await params).slug);
    if (!page || RESERVED.has(page.slug)) notFound();
    const showTitle = page.show_title_and_feature_image !== false;
    return (
        <article>
            {showTitle && (
                <>
                    <header className="pt-16 pb-12 text-center">
                        <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">{page.title}</h1>
                        {page.custom_excerpt && <p className="mt-6 text-xl text-black/60 font-lora italic max-w-3xl mx-auto">{page.custom_excerpt}</p>}
                    </header>
                    {page.feature_image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imageSize(page.feature_image, 1600) || page.feature_image} alt={page.feature_image_alt || page.title} className="w-full mb-12" />
                    )}
                </>
            )}
            <GhostContent html={page.html} hasCards={page.hasCards} />
        </article>
    );
}
