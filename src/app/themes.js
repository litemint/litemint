/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import './themes.css';

const KEY = 'lm-theme';

export const themes = [
    { id: 'litemint', name: 'Litemint', swatch: ['#080b11', '#141a25', '#79cff4'] },
    { id: 'aurora', name: 'Aurora', swatch: ['#0d0a17', '#17122a', '#a78bfa'] },
    { id: 'neon', name: 'Neon Arcade', swatch: ['#0e0812', '#1a1020', '#e879f9'] },
    { id: 'emerald', name: 'Emerald', swatch: ['#07100d', '#0f1a16', '#34d399'] },
    { id: 'sunset', name: 'Sunset', swatch: ['#110c09', '#1c140f', '#fb923c'] },
    { id: 'cyberpunk', name: 'Cyberpunk', swatch: ['#050c10', '#0c171d', '#00f0ff'] }
];

const valid = (id) => themes.some((t) => t.id === id);

export const currentTheme = () => {
    try {
        const id = localStorage.getItem(KEY);
        return valid(id) ? id : 'litemint';
    } catch {
        return 'litemint';
    }
};

const set = (id) => {
    const root = document.documentElement;
    if (id === 'litemint') {
        delete root.dataset.theme;
    } else {
        root.dataset.theme = id;
    }
    const bg = themes.find((t) => t.id === id).swatch[0];
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
};

export const applyTheme = (id) => {
    if (!valid(id) || id === currentTheme() && id === (document.documentElement.dataset.theme ?? 'litemint')) {
        return;
    }
    try {
        localStorage.setItem(KEY, id);
    } catch {
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !still) {
        document.startViewTransition(() => set(id));
    } else {
        set(id);
    }
};

set(currentTheme());
