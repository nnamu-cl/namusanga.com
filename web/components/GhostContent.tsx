import React from 'react';
import { getCards } from '@/lib/ghost';
import GhostCards from './GhostCards';
import 'katex/dist/katex.min.css';

// Ghost editor HTML. Math and code were rendered at build time (scripts/transform.mjs). Pages
// with Ghost cards (toggles, callouts, galleries) get Ghost's own card stylesheet, vendored at
// build time, and the small card behaviour component.
export default function GhostContent({ html, hasCards, className = '' }: { html: string; hasCards: boolean; className?: string }) {
    const cards = getCards();
    return (
        <>
            {hasCards && (
                <>
                    <link rel="stylesheet" href={cards.css} precedence="default" />
                    <GhostCards />
                </>
            )}
            <div className={`gh-content prose-naru ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
        </>
    );
}
