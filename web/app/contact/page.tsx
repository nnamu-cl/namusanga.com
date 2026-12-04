import React from 'react'
import type { Metadata } from 'next';
import Contact from '@/components/Contact';
import GhostContent from '@/components/GhostContent';
import Icon from '@/components/Icon';
import { PageTitle } from '@/components/PostItem';
import { getPage } from '@/lib/ghost';
import { listingMetadata, postMetadata } from '@/lib/seo';
import { contactData, contactEmail, locationLine, resumeUrl, socialLinks } from '@/lib/siteData';

export function generateMetadata(): Metadata {
    const page = getPage('contact');
    return page ? postMetadata(page, 'page') : listingMetadata(contactData.title, '/contact/');
}

function Info({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="flex items-center space-x-4 mb-3">
                <div className="text-3xl lg:text-4xl text-black/20">
                    <Icon name={icon} className="w-8 h-8 lg:w-9 lg:h-9" />
                </div>
                <h3 className="text-2xl lg:text-3xl text-black/20 font-lora font-medium italic">{label}</h3>
            </div>
            <div className="text-black/60">{children}</div>
        </div>
    );
}

// The template's contact page: title, the four icon columns, then a two-column row. The template
// puts a Google Map in the left column; here it holds the Ghost "contact" page text (edited in
// Ghost), and the right column keeps the template's form, composing an email (no backend).
export default function ContactPage() {
    const page = getPage('contact');
    return (
        <>
            <PageTitle title={contactData.title} />

            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                <Info icon="envelope" label="Email"><a className="line-link" href={`mailto:${contactEmail}`}>{contactEmail}</a></Info>
                <Info icon="geo-alt" label="Based in"><p>{locationLine}</p></Info>
                <Info icon="linkedin" label="Elsewhere">
                    <p className="space-x-3">
                        {socialLinks.map((l) => (<a key={l.url} className="line-link" href={l.url} rel="noopener">{l.label}</a>))}
                    </p>
                </Info>
                <Info icon="file-earmark-text" label="Resume"><a className="line-link" href={resumeUrl}>Resume (PDF)</a></Info>
            </div>

            {/* Text & Contact Form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 pt-14">
                <div>
                    {page && <GhostContent html={page.html} hasCards={page.hasCards} className="!max-w-none !mx-0" />}
                </div>
                <div>
                    <Contact email={contactEmail} />
                </div>
            </div>
        </>
    )
}
