"use client"

import React, { useEffect } from 'react';

// The template's hover cursor: a caption box for [data-hover-caption] and an image for
// [data-hover-img], following the pointer (desktop only, via CSS). The template bound listeners
// with the pages-router `routeChangeComplete` event, which the app router does not fire; event
// delegation on the document covers every page and every client-side navigation instead.
const Cursor: React.FC = () => {
    useEffect(() => {
        const cursor = document.querySelector(".cursors") as HTMLElement | null;
        const cursorInner = document.querySelector(".cursor-inner") as HTMLElement | null;
        if (!cursor || !cursorInner) return;
        let current: Element | null = null;

        const handleMouseMove = (event: MouseEvent): void => {
            cursor.style.left = `${event.pageX}px`;
            cursor.style.top = `${event.pageY}px`;
        };

        const show = (target: Element) => {
            const caption = target.getAttribute('data-hover-caption');
            const img = target.getAttribute('data-hover-img');
            if (caption) {
                const box = document.createElement('div');
                box.className = 'mouse-caption';
                const h = document.createElement('h2');
                h.className = 'text-3xl font-lora font-semibold';
                h.textContent = caption;
                box.appendChild(h);
                cursorInner.replaceChildren(box);
            } else if (img) {
                const el = document.createElement('img');
                el.src = img;
                el.alt = '';
                cursorInner.replaceChildren(el);
            }
            cursorInner.classList.add('visible');
        };

        const handleOver = (event: MouseEvent): void => {
            const target = (event.target as Element).closest?.('[data-hover-caption], [data-hover-img]') ?? null;
            if (target === current) return;
            current = target;
            if (target) show(target);
            else {
                cursorInner.replaceChildren();
                cursorInner.classList.remove('visible');
            }
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseover", handleOver);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseover", handleOver);
        };
    }, []);

    return (
        <div className="cursors">
            <div className="cursor-inner"></div>
        </div>
    );
}

export default Cursor;
