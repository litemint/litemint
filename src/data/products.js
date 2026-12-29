/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { asset } from '@/ui/asset.js';

export const games = [
    {
        id: 'cyberbrawl',
        name: 'Cyberbrawl',
        genre: 'Instant card battles',
        tag: 'PvP',
        icon: asset('games/cyberbrawl-mark.png'),
        art: asset('games/cyberbrawl-key.webp'),
        url: 'https://cyberbrawl.io',
        platforms: ['web', 'android', 'windows'],
        stores: {
            android: 'https://play.google.com/store/apps/details?id=com.litemint.cyberbrawl',
            windows: 'https://apps.microsoft.com/detail/9N43TPHZ8G86'
        },
        tools: [
            { name: 'Armory', url: 'https://armory.cyberbrawl.io', glyph: 'shield', desc: 'Search players, season\'s Legends' },
            { name: 'Cards', url: 'https://cards.cyberbrawl.io', glyph: 'cards', desc: 'Card unlocks, rank by rank', menu: false },
            { name: 'Deck Builder', url: 'https://decks.cyberbrawl.io', glyph: 'layers', desc: 'Build, share and import decks' },
            { name: 'Battle Nexus', url: 'https://nexus.cyberbrawl.io', glyph: 'trophy', desc: 'Tournaments and champions' },
            { name: 'Meta', url: 'https://meta.cyberbrawl.io', glyph: 'chart', desc: 'All stats, archetypes, decks, matchups' },
            { name: 'Theorycraft', url: 'https://theorycraft.cyberbrawl.io', glyph: 'sigma', desc: 'The numbers behind the game' },
            { name: 'The Lab', url: 'https://lab.cyberbrawl.io', glyph: 'flask', desc: 'Card design, blueprint to prototype' }
        ]
    },
    {
        id: 'xray',
        name: 'xray.games',
        genre: 'Trustless Arcade',
        tag: 'ZK',
        icon: asset('games/xray-mark.svg'),
        url: 'https://xray.games',
        platforms: ['web'],
        desc: 'Trustless arcade, skill proven onchain with zero-knowledge proofs'
    },
    {
        id: 'reflx',
        name: 'reflx.ai',
        genre: 'Prediction tournaments',
        icon: asset('games/reflx-mark.svg'),
        url: 'https://reflx.ai',
        platforms: ['web'],
        desc: 'Prediction tournaments'
    },
    {
        id: 'games',
        name: 'Litemint Games',
        genre: 'Casual · Puzzles',
        icon: asset('games/litemint-games-mark.png'),
        url: 'https://games.litemint.com',
        platforms: ['web'],
        desc: 'Casual games, free to play'
    }
];

export const markets = [
    {
        id: 'undercity',
        name: 'The Undercity',
        genre: 'Cyberbrawl Trade Hub',
        icon: asset('icons/undercity-mark2.png'),
        glyph: 'store',
        url: 'https://undercity.cyberbrawl.io',
        platforms: ['web'],
        desc: 'Trade Cyberbrawl cards in game, on Stellar or on Sui.',
        links: [
            { name: 'In-game Market', url: 'https://undercity.cyberbrawl.io/market?network=game', glyph: 'gamepad', desc: 'Trade player to player' },
            { name: 'Stellar Market', url: 'https://undercity.cyberbrawl.io/market?network=stellar', mark: 'Stellar', desc: 'Trade Cards on Stellar' },
            { name: 'Sui Market', url: 'https://undercity.cyberbrawl.io/market?network=sui', mark: 'Sui', desc: 'Trade Cards on Sui' }
        ]
    },
    {
        id: 'market',
        name: 'Litemint Market',
        genre: 'Collectibles on Stellar',
        icon: asset('brand/litemint-orbit.svg'),
        glyph: 'gem',
        url: 'https://market.litemint.com',
        platforms: ['web'],
        desc: 'Buy, sell and collect on Stellar, Cyberbrawl items included',
        links: [
            { name: 'Collectibles', url: 'https://market.litemint.com/', glyph: 'house', desc: 'Buy, sell and collect on Stellar' },
            { name: 'Cyberbrawl Cards', url: 'https://market.litemint.com/search?q=cyberbrawl.io', glyph: 'cards', desc: 'Trade cards on Stellar' }
        ]
    }
];

export const blogs = [
    { name: 'blog.litemint.com', url: 'https://blog.litemint.com' },
    { name: 'kyungj.in', url: 'https://kyungj.in' }
];

export const community = [
    { name: 'Discord', url: 'https://litemint.gg' },
    { name: 'YouTube', url: 'https://www.youtube.com/litemint' },
    { name: 'X', url: 'https://x.com/LitemintHQ' },
    { name: 'GitHub', url: 'https://github.com/litemint' },
    { name: 'Instagram', url: 'https://www.instagram.com/litemint.store' },
    { name: 'Facebook', url: 'https://facebook.com/litemint' }
];
