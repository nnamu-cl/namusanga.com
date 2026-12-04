import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import GhostContent from '@/components/GhostContent';
import SiteLink from '@/components/SiteLink';
import Subscribe from '@/components/Subscribe';
import { getPost, getPosts, getSettings, imageSize, neighbours, relativeUrl } from '@/lib/ghost';
import { isoDate, longDate, readingTime } from '@/lib/format';
import { articleJsonLd, postMetadata } from '@/lib/seo';
import { postCta } from '@/lib/siteData';

export const dynamicParams = false;

export function generateStaticParams() {
    return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const post = getPost((await params).slug);
    return post ? postMetadata(post, 'post') : {};
}

const pill = "inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white";
const pillOff = "opacity-50 pointer-events-none inline-block px-7 py-3 border-dashed border border-black/30 rounded-full font-lora font-medium mt-6";

// The template's blog post page: centred title, the four-box info grid, then the body, and the
// Prev/Next pills. Body = Ghost editor HTML; cover image from Ghost; a contact call to action and
// the newsletter signup before the pills.
export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
    const post = getPost((await params).slug);
    if (!post) notFound();
    const s = getSettings();
    const tz = s.timezone;
    const { prev, next } = neighbours(post.slug);
    const tags = post.tags.filter((t) => t.visibility === 'public');

    return (
        <article>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(post)) }} />

            {/* Blog Title */}
            <header className="pt-16 pb-12 text-center">
                <h1 className="font-medium text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-lora max-w-5xl mx-auto leading-tight">{post.title}</h1>
                {post.custom_excerpt && <p className="mt-6 text-xl lg:text-2xl text-black/60 font-lora italic max-w-3xl mx-auto">{post.custom_excerpt}</p>}
            </header>

            {/* Blog Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-0 md:gap-10 xl:gap-12">
                <div className="p-8 border-r border-b border-black">
                    <h5 className="font-lora font-semibold text-xl mb-1">Category:</h5>
                    <p className="text-black/60">{post.primary_tag ? <SiteLink className="line-link" href={`/blog/topic/${post.primary_tag.slug}/`}>{post.primary_tag.name}</SiteLink> : 'Notes'}</p>
                </div>
                <div className="p-8 border-l border-b md:border-l-0 md:border-r border-black">
                    <h5 className="font-lora font-semibold text-xl mb-1">Posted by:</h5>
                    <p className="text-black/60">{post.primary_author ? <SiteLink className="line-link" href={relativeUrl(post.primary_author.url)}>{post.primary_author.name}</SiteLink> : s.title}</p>
                </div>
                <div className="p-8 border-r border-b md:border-r-0 md:border-l border-black">
                    <h5 className="font-lora font-semibold text-xl mb-1">Tags</h5>
                    <ul className="space-x-2">
                        {tags.map((tag) => (
                            <li key={tag.id} className="list-none inline-block"><SiteLink className="text-black/60 hover:text-black" href={`/blog/topic/${tag.slug}/`}>#{tag.name}</SiteLink></li>
                        ))}
                    </ul>
                </div>
                <div className="p-8 border-l border-b border-black">
                    <h5 className="font-lora font-semibold text-xl mb-1">Posted on:</h5>
                    <p className="text-black/60"><time dateTime={isoDate(post.published_at, tz)}>{longDate(post.published_at, tz)}</time> · {readingTime(post.reading_time)}</p>
                </div>
            </div>
            {/* end Blog Info  */}

            {post.feature_image && (
                <figure className="pt-12">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        srcSet={`${imageSize(post.feature_image, 960)} 960w, ${imageSize(post.feature_image, 1600)} 1600w, ${imageSize(post.feature_image, 2400)} 2400w`}
                        sizes="100vw"
                        src={imageSize(post.feature_image, 1600) || post.feature_image}
                        alt={post.feature_image_alt || post.title}
                        className="w-full"
                    />
                    {post.feature_image_caption && <figcaption className="mt-3 text-center text-sm text-black/60" dangerouslySetInnerHTML={{ __html: post.feature_image_caption }} />}
                </figure>
            )}

            {/* Blog Description */}
            <GhostContent html={post.html} hasCards={post.hasCards} className="pt-12" />

            <div className="pt-16">
                <div className="border-t border-black pt-10 text-center">
                    <p className="font-lora text-3xl lg:text-4xl font-medium">{postCta.title}</p>
                    <p className="mt-3 text-black/60 text-lg">{postCta.text}</p>
                    <SiteLink className={pill} href="/contact/">{postCta.button}</SiteLink>
                    {s.members_enabled && s.allow_self_signup && <Subscribe />}
                </div>
            </div>

            {/* Prev/Next Posts */}
            <nav className="pt-2 lg:pt-6 flex justify-between gap-4" aria-label="More posts">
                <div>
                    {prev ? <SiteLink href={relativeUrl(prev.url)} className={pill}>Prev Post</SiteLink> : <div className={pillOff}>No Previous Post</div>}
                </div>
                <div>
                    {next ? <SiteLink href={relativeUrl(next.url)} className={pill}>Next Post</SiteLink> : <div className={pillOff}>No Next Post</div>}
                </div>
            </nav>
        </article>
    );
}
