import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import PostItem, { PageTitle } from '@/components/PostItem';
import { getPostsByTag, getSettings, getTag, getTags } from '@/lib/ghost';
import { tagMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
    return getTags().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const tag = getTag((await params).slug);
    return tag ? tagMetadata(tag) : {};
}

// Ghost tag archive at its existing URL (/blog/topic/<slug>/), in the template's blog list layout.
export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
    const tag = getTag((await params).slug);
    if (!tag) notFound();
    const tz = getSettings().timezone;
    return (
        <>
            <PageTitle kicker="Topic" title={tag.name} intro={tag.description} />
            <div className="post-feed">
                {getPostsByTag(tag.slug).map((post, i) => (
                    <PostItem key={post.id} post={post} index={i} tz={tz} />
                ))}
            </div>
        </>
    );
}
