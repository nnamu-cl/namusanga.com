import React from 'react';
import SiteLink from './SiteLink';
import { imageSize } from '@/lib/ghost';

export interface ProjectCard {
    title: string;
    url: string;
    image: string | null;
    category: string;
    excerpt: string | null;
}

// The template's portfolio item: image that zooms on hover, the cursor caption on desktop, the
// caption under the image on mobile. Images are Ghost's resized copies (960/1600 wide).
export function PortfolioItem({ item }: { item: ProjectCard }) {
    const img = item.image;
    return (
        <div className="portfolio-item" data-hover-caption={item.title}>
            <SiteLink href={item.url}>
                <div className="overflow-hidden aspect-[4/3] bg-black/5">
                    {img && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            srcSet={`${imageSize(img, 960)} 960w, ${imageSize(img, 1600)} 1600w`}
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            src={imageSize(img, 1600) || img}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover hover:scale-105 transition duration-500 ease-custom"
                        />
                    )}
                </div>
                {/* Mobile Caption */}
                <div className="flex justify-between gap-4 pt-3 lg:hidden">
                    <h4 className="text-xl font-lora font-semibold">{item.title}</h4>
                    <span className="text-black/60 shrink-0">{item.category}</span>
                </div>
                {item.excerpt && <p className="pt-3 text-black/60 leading-7">{item.excerpt}</p>}
            </SiteLink>
        </div>
    );
}

const Portfolio = ({ items, button }: { items: ProjectCard[]; button?: string }) => {
    return (
        <section>
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-14">
                {items.map((item) => (
                    <PortfolioItem key={item.url} item={item} />
                ))}
            </div>
            {button && (
                <div className="text-center mt-6">
                    <SiteLink className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" href="/work/">{button}</SiteLink>
                </div>
            )}
        </section>
    )
}

export default Portfolio
