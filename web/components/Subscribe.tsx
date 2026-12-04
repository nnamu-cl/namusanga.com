"use client"

import React, { useState } from 'react';
import { subscribeData } from '@/lib/siteData';

// Ghost members signup without Portal: the same two calls Portal makes. GET an integrity token,
// then POST send-magic-link; Ghost emails the confirmation link and creates the member when it
// is clicked. Same origin: Caddy proxies /members/* to Ghost.
export default function Subscribe() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('loading');
        try {
            const tokenRes = await fetch('/members/api/integrity-token/', { credentials: 'same-origin' });
            const integrityToken = tokenRes.ok ? await tokenRes.text() : undefined;
            const res = await fetch('/members/api/send-magic-link/', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, emailType: 'signup', labels: [], name: '', integrityToken, urlHistory: [] }),
            });
            setStatus(res.ok ? 'success' : 'error');
            if (res.ok) setEmail('');
        } catch {
            setStatus('error');
        }
    };

    return (
        <form className="mx-auto max-w-xl mt-10 text-center" onSubmit={handleSubmit}>
            <p className="text-black/60 mb-4">{subscribeData.text}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    aria-label="Email address"
                    className="flex-1 bg-transparent border border-dashed border-black/40 rounded-full px-6 py-3 text-black/60 placeholder:text-black/50 transition ease-out focus:outline-none focus:border-black"
                />
                <button type="submit" disabled={status === 'loading'} className={`inline-block bg-black text-white px-7 py-3 rounded-full font-lora font-medium transition linear duration-100 ${status === 'loading' ? 'opacity-60' : ''}`}>Subscribe</button>
            </div>
            <div className="submit-result" aria-live="polite">
                {status === 'success' && <span className="show-result subscribe-msg text-green-700">{subscribeData.success}</span>}
                {status === 'error' && <span className="show-result subscribe-msg text-red-600">{subscribeData.error}</span>}
            </div>
        </form>
    );
}
