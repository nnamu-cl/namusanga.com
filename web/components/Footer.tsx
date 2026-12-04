import React from 'react'
import SiteLink from './SiteLink';

interface FooterLink { label: string; url: string; hint?: string }

// The template's Footer: copyright on the left, "Back to Top" on the right, with Ghost's
// secondary navigation (Settings > Navigation, secondary) and the gpuprops link beside it.
const Footer = ({ name, copyWriteText, links }: { name: string; copyWriteText: string; links: FooterLink[] }) => {
    const currentYear = new Date().getFullYear();
    const lineLink = "inline-block uppercase font-poppins font-medium tracking-wider text-sm relative lg:before:content-[''] lg:before:absolute lg:before:bottom-0 lg:before:left-0 lg:before:right-0 lg:before:h-px lg:before:bg-black lg:hover:before:w-full lg:before:animate-lineOut lg:hover:before:animate-lineIn";

    return (
        <footer className="md:flex justify-between gap-8 pb-7 pt-12">
            <div className="text-center md:text-left">
                <p className="text-black/60">&copy; {currentYear} {name}, {copyWriteText}</p>
            </div>
            <div className="text-center md:text-right pt-2 md:pt-0 space-x-5">
                {links.map((l) => (
                    <SiteLink key={l.url} className={lineLink} href={l.url} title={l.hint}>{l.label}</SiteLink>
                ))}
                <a className={`scrolltotop cursor-pointer ${lineLink}`} href="#">Back to Top</a>
            </div>
        </footer>
    )
}

export default Footer
