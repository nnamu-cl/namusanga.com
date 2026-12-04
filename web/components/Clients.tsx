import React from 'react';
import { clientsData } from '@/lib/siteData';

// The template's Clients band. The template slides 5 to 6 logos with Swiper; with three teams a
// slider would sit half empty and ship ~40 KB of JS for nothing, so the logos stand in one row,
// with the template's fade-in-on-hover.
const Clients = () => {
    return (
        <section className="pb-16 my-4">
            <h6 className="text-center mb-8 font-poppins font-medium text-sm tracking-wider uppercase text-black/60">{clientsData.heading}</h6>
            <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-8">
                {clientsData.clients.map((item) => (
                    <div key={item.name} className="flex items-center gap-3 font-lora font-medium text-xl text-black/70 opacity-80 hover:opacity-100 transition ease-out duration-100">
                        {item.logo ? (
                            <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.logo} alt={item.name} className="h-16 w-16 rounded-full" loading="lazy" />
                                <span>{item.name}</span>
                            </>
                        ) : (
                            <span className="font-lora italic text-2xl text-black/50">{item.name}</span>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Clients;
