"use client"

import React, { useState } from 'react';

// The template's contact form, with its fields and black "Send" pill. A static export has no
// /api/contact route (the template's nodemailer handler), so submitting composes the email in
// the visitor's own mail app: nothing to host, nothing to spam, and the reply goes straight back.
export default function Contact({ email }: { email: string }) {
    const [formData, setFormData] = useState({ name: '', company: '', message: '' });
    const [status, setStatus] = useState<'idle' | 'success'>('idle');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const { name, company, message } = formData;
        const subject = 'GPU work' + (company ? ' for ' + company : '') + (name ? ' (' + name + ')' : '');
        const body = message + '\n\n' + name + (company ? '\n' + company : '');
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setStatus('success');
    };

    const field = "bg-transparent w-full border border-black/40 border-dashed rounded-3xl px-6 py-3 text-black/60 placeholder:text-black/50 transition ease-out duration-[120] focus:outline-none focus:border-black";

    return (
        <div className="text-xl-end">
            <form id="contactform" className="space-y-4" onSubmit={handleSubmit}>
                <div className="flex w-full space-x-4">
                    <div className="w-1/2">
                        <input type="text" id="name" name="name" placeholder="Name" aria-label="Name" required value={formData.name} onChange={handleChange} className={field} />
                    </div>
                    <div className="w-1/2">
                        <input type="text" id="company" name="company" placeholder="Company (optional)" aria-label="Company" value={formData.company} onChange={handleChange} className={field} />
                    </div>
                </div>
                <textarea
                    name="message"
                    id="message"
                    required
                    aria-label="The workload"
                    placeholder="The workload: what runs, on what GPU, and what number would make it a win."
                    value={formData.message}
                    onChange={handleChange}
                    className={`${field} h-[200px]`}
                ></textarea>
                <div className="lg:text-right">
                    <button className="inline-block bg-black text-white px-7 py-3 rounded-full font-lora font-medium transition linear duration-100" type="submit">
                        Write the email
                    </button>
                </div>
            </form>
            <div className="submit-result lg:text-right">
                <span className="show-result text-black/60 text-sm">
                    {status === 'success' ? 'Your mail app should be open with the brief filled in.' : `Opens your mail app with the brief filled in, addressed to ${email}.`}
                </span>
            </div>
        </div>
    );
}
