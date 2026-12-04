import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import PostItem, { PageTitle } from '@/components/PostItem';
import { getAuthor, getAuthors, getPostsByAuthor, getSettings } from '@/lib/ghost';
import { authorMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
    return getAuthors().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const author = getAuthor((await params).slug);
    return author ? authorMetadata(author) : {};
}

// Ghost author archive (/author/<slug>/, listed in Ghost's sitemap), in the template's blog list layout.
export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
    const author = getAuthor((await params).slug);
    if (!author) notFound();
    const tz = getSettings().timezone;
    return (
        <>
            <PageTitle kicker="Author" title={author.name} intro={author.bio} />
            <div className="post-feed">
                {getPostsByAuthor(author.slug).map((post, i) => (
                    <PostItem key={post.id} post={post} index={i} tz={tz} />
                ))}
            </div>
        </>
    );
}
