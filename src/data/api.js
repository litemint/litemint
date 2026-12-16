/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

export const urls = {
    connect: 'https://connect.cyberbrawl.io',
    nexus: 'https://nexus.cyberbrawl.io',
    armory: 'https://armory.cyberbrawl.io',
    market: 'https://api2.litemint.com',
    static: 'https://static.cyberbrawl.io',
    play: 'https://cyberbrawl.io',
    site: 'https://litemint.com',
    app: 'https://app.litemint.com',
    store: 'https://play.google.com/store/apps/details?id=com.litemint.app',
    discord: 'https://litemint.gg',
    hub: import.meta.env.PROD ? 'https://connect.litemint.com' : (import.meta.env.VITE_HUB_URL ?? '')
};

const cache = new Map();

export const getJson = (url, { fresh = false } = {}) => {
    if (!fresh && cache.has(url)) {
        return cache.get(url);
    }
    const request = fetch(url).then((res) => {
        if (!res.ok) {
            throw new Error(`${res.status} ${url}`);
        }
        return res.json();
    });
    cache.set(url, request);
    request.catch(() => cache.delete(url));
    return request;
};

export const posterUrl = (cover) => `${urls.static}/assets/1440/${cover.split('/').pop()}`;
export const cleanPosterUrl = (cover) => posterUrl(cover).replace(/\.png$/, '-clean.png');

export const content = () => getJson(`${urls.hub}/api/content`);
export const events = () => getJson(`${urls.connect}/events`);
export const bosses = () => getJson(`${urls.connect}/bosses`);
export const worldBoss = () => getJson(`${urls.connect}/worldboss`, { fresh: true });
export const stats = () => getJson(`${urls.connect}/server/stats`);
export const meta = () => getJson(`${urls.connect}/server/meta`);
export const replays = () => getJson(`${urls.connect}/battles/replay`, { fresh: true });
export const earned = () => getJson(`${urls.connect}/battles/earned`, { fresh: true });
export const predictions = () => getJson(`${urls.connect}/predictions`, { fresh: true });
export const predictionHistory = (question) => getJson(`${urls.connect}/predictions/history?question=${question}`, { fresh: true });
export const tournaments = () => getJson(`${urls.nexus}/data`);
export const hallOfLegends = () => getJson(`${urls.nexus}/data/legends`, { fresh: true });
export const marketStats = () => getJson(`${urls.market}/stats`);
export const marketBook = () => getJson(`${urls.connect}/market/book`);
export const legends = (count) => getJson(`${urls.armory}/legends?count=${count}`);
export const discord = () => getJson('https://discord.com/api/v10/invites/7trDXU8esf?with_counts=true');
export const searchPlayers = (query) => getJson(`${urls.armory}/search?q=${encodeURIComponent(query)}`);


export const latestBattles = async (count = 3) => {
    const { result = [] } = await replays();
    const seen = new Set();
    return [...result]
        .sort((a, b) => b.expire - a.expire)
        .filter(({ players }) => {
            const repeat = players.some(({ id }) => seen.has(id));
            players.forEach(({ id }) => seen.add(id));
            return !repeat;
        })
        .slice(0, count);
};
