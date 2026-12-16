/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { urls } from '@/data/api.js';

const API = 'https://api2.litemint.com';
const CDN = 'https://cdn.litemint.com';
export const MARKET = 'https://market.litemint.com';

const CYBERBRAWL_ISSUER = 'GBAKUWF2HTJ325PH6VATZQ3UNTK2AGTATR43U52WQCYJ25JNSCF5OFUN';
export const isCyberbrawlCard = (code, issuer) => issuer === CYBERBRAWL_ISSUER && /^CARD\d{5}$/.test(code || '');

export const toCount = (value) => Math.round(Number(value) * 1e7);
export const toAmount = (count) => {
    const s = String(Math.max(0, Math.floor(count))).padStart(8, '0');
    return `${s.slice(0, -7)}.${s.slice(-7)}`.replace(/^0+(?=\d)/, '');
};

const full = (path) => (!path ? null : path.startsWith('http') ? path : `${CDN}/${path}`);

const items = new Map();

export const marketItem = (code, issuer) => {
    const key = `${code}:${issuer}`;
    if (!items.has(key)) {
        items.set(key, fetch(`${API}/item?${new URLSearchParams({ code, issuer })}`, { signal: AbortSignal.timeout(8000) })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                const item = json?.item;
                if (!item) {
                    return null;
                }
                return {
                    name: item.name || code,
                    description: item.description || '',
                    domain: item.domain || '',
                    supply: item.supply || '',
                    image: full(item.image),
                    thumbnail: full(item.preview) || full(item.image),
                    video: full(item.video),
                    audio: full(item.audio),
                    model: full(item.model)
                };
            })
            .catch(() => {
                items.delete(key);
                return null;
            }));
    }
    return items.get(key);
};

export const marketLink = (code, issuer) => `${MARKET}/item/${issuer}/${code}`;

export const artistOf = (domain) => (domain || '').replace(/-[^.]*(?=\.litemint\.store$)/, '').replace(/\.litemint\.store$/, '');

let cardLib = null;
export const loadCardElement = () => (cardLib ||= import(/* @vite-ignore */ `${urls.static}/lib/cyberbrawl-card.js`).catch((err) => {
    cardLib = null;
    throw err;
}));

let modelViewer = null;
export const loadModelViewer = () => (modelViewer ||= import('@google/model-viewer').catch((err) => {
    modelViewer = null;
    throw err;
}));
