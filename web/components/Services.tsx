import { servicesData } from '@/lib/siteData'
import React from 'react'
import Icon from './Icon'

const Services = () => {
    return (
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14">
            {servicesData.map((item, index) => (
                <div key={index}>
                    <h6 className="mb-4 font-poppins font-medium text-sm tracking-wider">{item.number}.</h6>
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="text-4xl text-black/20">
                            <Icon name={item.icon} className="w-9 h-9" />
                        </div>
                        <h3 className="text-3xl xl:text-4xl text-black/20 font-lora font-medium italic">{item.title}</h3>
                    </div>
                    <p className="text-black/60 leading-7">{item.description}</p>
                </div>
            ))}
        </div>
    )
}

export default Services
