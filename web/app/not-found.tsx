import type { Metadata } from 'next';
import SiteLink from '@/components/SiteLink';
import { getSettings } from '@/lib/ghost';

export function generateMetadata(): Metadata {
    return { title: { absolute: `Page not found - ${getSettings().title}` }, robots: { index: false } };
}

// Exported as out/404.html; Caddy serves it with status 404 for any path that is not a file.
export default function NotFound() {
    return (
        <div className="py-24 text-center">
            <h1 className="font-medium text-7xl lg:text-8xl font-lora">404</h1>
            <p className="mt-4 font-lora italic text-3xl text-black/20">Page not found</p>
            <SiteLink className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-10 transition linear duration-100 hover:bg-black hover:text-white" href="/">Back home</SiteLink>
        </div>
    );
}
