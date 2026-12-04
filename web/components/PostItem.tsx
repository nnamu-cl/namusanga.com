import React from 'react';
import SiteLink from './SiteLink';
import { imageSize, relativeUrl, type GhostPost } from '@/lib/ghost';
import { isoDate, readingTime, shortDate, words } from '@/lib/format';

// The template's blog list entry: alternating side rule, date and category line, big title,
// description, "Read More" pill, and the cover image following the cursor on desktop.
export default function PostItem({ post, index, tz }: { post: GhostPost; index: number; tz: string }) {
    const url = relativeUrl(post.url);
    return (
        <article className={`p-8 md:p-10 lg:p-14 ${index % 2 !== 0 ? 'border-r' : 'border-l'} border-b border-black`} data-hover-img={imageSize(post.feature_image, 480) || undefined}>
            <div>
                <ul className="text-sm font-poppins font-medium uppercase tracking-wider text-black/80 space-x-3 mb-3">
                    <li className="list-none inline-block"><time dateTime={isoDate(post.published_at, tz)}>{shortDate(post.published_at, tz)}</time></li>
                    {post.primary_tag && <li className="list-none inline-block">{post.primary_tag.name}</li>}
                    <li className="list-none inline-block">{readingTime(post.reading_time)}</li>
                </ul>
                <h2 className="font-medium text-3xl lg:text-5xl font-lora mb-3">
                    <SiteLink href={url}>{post.title}</SiteLink>
                </h2>
                <p className="text-black/60 leading-8 text-lg mb-1">{words(post.excerpt || '', 40)}</p>
            </div>
            <SiteLink className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" href={url}>Read More</SiteLink>
        </article>
    );
}

export function PageTitle({ title, kicker, intro }: { title: string; kicker?: string; intro?: string | null }) {
    return (
        <div className="pt-16 pb-10 text-center">
            {kicker && <h6 className="font-poppins font-medium text-sm tracking-wider uppercase text-black/60 mb-3">{kicker}</h6>}
            <h1 className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora">{title}</h1>
            {intro && <p className="mt-4 text-black/60 text-lg max-w-2xl mx-auto">{intro}</p>}
        </div>
    );
}
