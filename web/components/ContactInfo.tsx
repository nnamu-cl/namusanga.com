import { contactEmail } from '@/lib/siteData'
import React from 'react'
import Subscribe from './Subscribe'

// The template's ContactInfo: the address in huge grey italics, here as a mailto link, with the
// Ghost newsletter signup under it when members are enabled in Ghost.
const ContactInfo = ({ membersEnabled }: { membersEnabled: boolean }) => {
    return (
        <section className="py-16 text-center">
            <a href={`mailto:${contactEmail}`} className="font-lora text-black/20 italic text-4xl md:text-5xl lg:text-6xl xl:text-7xl hover:text-black/60 transition [overflow-wrap:anywhere]">{contactEmail}</a>
            {membersEnabled && <Subscribe />}
        </section>
    )
}

export default ContactInfo
