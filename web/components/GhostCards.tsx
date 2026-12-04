"use client"

import { useEffect } from 'react';

// Behaviour of Ghost's cards.min.js for the cards that need JS, rewritten so it survives
// client-side navigation (cards.min.js binds once per full page load):
//   toggle cards: click the heading to open/close (delegated, so new pages work too)
//   gallery cards: each image's flex grows with its aspect ratio, as Ghost does
export default function GhostCards() {
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const heading = (e.target as Element).closest?.('.kg-toggle-heading');
            const card = heading?.closest('.kg-toggle-card');
            if (!card) return;
            const open = card.getAttribute('data-kg-toggle-state') === 'open';
            card.setAttribute('data-kg-toggle-state', open ? 'close' : 'open');
        };
        document.addEventListener('click', onClick);
        document.querySelectorAll<HTMLImageElement>('.kg-gallery-image img').forEach((img) => {
            const w = Number(img.getAttribute('width'));
            const h = Number(img.getAttribute('height'));
            if (w && h && img.closest('.kg-gallery-image')) {
                (img.closest('.kg-gallery-image') as HTMLElement).style.flex = `${w / h} 1 0%`;
            }
        });
        return () => document.removeEventListener('click', onClick);
    }, []);
    return null;
}
