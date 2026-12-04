import React from 'react'
import SiteLink from './SiteLink';
import { heroData, holds, locationLine, resumeUrl } from '@/lib/siteData';

// The template's About (hero): big greeting, italic grey statement, dashed pill button, three
// stats on the right. The identity statement is the page's h1 (SEO); the greeting keeps the
// template's look as a styled paragraph. Tagline, sub line and location line sit around them.
const About = () => {
    return (
        <section className="xl:flex py-12">
            <div className="w-full xl:w-3/4">
                <div data-hover-img={heroData.portrait}>
                    <p className="font-poppins font-medium text-sm tracking-wider uppercase text-black/60 mb-4">{heroData.tagline}</p>
                    <p className="font-medium text-5xl lg:text-6xl xl:text-7xl font-lora mb-3">{heroData.title}</p>
                    <h1 className="font-normal text-3xl lg:text-4xl xl:text-5xl font-lora leading-tight lg:leading-tight xl:leading-tight text-black/20 italic">{heroData.statement}</h1>
                </div>
                <p className="mt-6 text-lg text-black/60 leading-8 max-w-3xl">{holds.showAbmm ? heroData.abmmPrefix : ''}{heroData.sub}</p>
                <p className="mt-3 font-poppins text-sm tracking-wider text-black/60">{locationLine}</p>
                <div className="space-x-3">
                    <SiteLink className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" href={heroData.button.url}>{heroData.button.title}</SiteLink>
                    <a className="inline-block px-7 py-3 border-dashed border border-black rounded-full font-lora font-medium mt-6 transition linear duration-100 hover:bg-black hover:text-white" href={resumeUrl}>Resume (PDF)</a>
                </div>
            </div>
            <div className="w-full block space-y-5 md:flex md:space-y-0 xl:block xl:w-1/4 xl:space-y-6 xl:text-right pt-10 xl:pt-0">
                {heroData.stats.map((s) => (
                    <div key={s.label} className="w-full md:w-1/3 xl:w-full">
                        <h2 className="text-4xl font-lora font-medium">{s.value}</h2>
                        <span className="text-black/60">{s.label}</span>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default About
