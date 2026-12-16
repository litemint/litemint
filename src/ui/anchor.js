/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const find = (id, root = document) => {
    const hit = root.getElementById?.(id) ?? root.querySelector?.(`#${CSS.escape(id)}`);
    if (hit) {
        return hit;
    }
    for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) {
            const inner = find(id, el.shadowRoot);
            if (inner) {
                return inner;
            }
        }
    }
    return null;
};

const offset = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lm-header-h')) + 40;

export const scrollToId = (id, behavior = 'smooth') => {
    const el = find(id);
    if (!el) {
        return false;
    }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset(), behavior });
    return true;
};

export const routeAnchors = () => {
    document.addEventListener('click', (event) => {
        const link = event.composedPath().find((node) => node.tagName === 'A');
        if (!link?.hash || event.defaultPrevented) {
            return;
        }
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname) {
            return;
        }
        if (scrollToId(url.hash.slice(1))) {
            event.preventDefault();
            history.pushState(null, '', url.hash);
        }
    });

    const initial = location.hash.slice(1);
    if (initial) {
        let tries = 0;
        const attempt = () => {
            if (!scrollToId(initial, 'auto') && ++tries < 20) {
                setTimeout(attempt, 150);
            }
        };
        window.addEventListener('load', attempt, { once: true });
    }
};
