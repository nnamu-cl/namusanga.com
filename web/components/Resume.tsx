import { holds, resumeData, type ResumeEntry } from '@/lib/siteData'
import React from 'react'

function Box({ item, side }: { item: ResumeEntry; side: 'border-l' | 'border-r' }) {
    return (
        <div className={`border-b border-black p-7 ${side}`}>
            <h6 className="font-poppins font-medium text-sm tracking-wider mb-2">{item.date}</h6>
            <h3 className="text-2xl font-lora font-semibold mb-2">
                {item.link ? <a className="line-link" href={item.link} rel="noopener">{item.title}</a> : item.title}
            </h3>
            <p className="text-black/60 leading-7">{item.description}</p>
        </div>
    )
}

// The template's Resume: two columns of boxes with alternating side rules. Left column is the
// experience (the template's "Education" slot), right column the certifications and the stack.
// Entries carrying a `hold` stay hidden until the matching switch in lib/siteData.ts is on.
const Resume = () => {
    const experiences = resumeData.experiences.filter((e) => !e.hold || holds[e.hold]);
    const certs = resumeData.certifications.filter((e) => !e.hold || holds[e.hold]);
    return (
        <section className="grid xl:grid-cols-2 gap-10 lg:gap-14">
            <div>
                <h2 className="text-5xl font-lora font-medium text-center mb-6">{resumeData.title}</h2>
                {experiences.map((item, index) => (
                    <Box key={item.title} item={item} side={index % 2 !== 0 ? 'border-l' : 'border-r'} />
                ))}
            </div>
            <div>
                <h2 className="text-5xl font-lora font-medium text-center mb-6">{resumeData.title2}</h2>
                {certs.map((item, index) => (
                    <Box key={item.title} item={item} side={index % 2 === 0 ? 'border-l' : 'border-r'} />
                ))}
                <p className={`border-b border-black p-7 text-black/60 leading-7 italic ${certs.length % 2 === 0 ? 'border-l' : 'border-r'}`}>{resumeData.inProgress}</p>
                <Box item={resumeData.stack} side={(certs.length + 1) % 2 === 0 ? 'border-l' : 'border-r'} />
            </div>
        </section>
    )
}

export default Resume
