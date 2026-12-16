/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { social } from '@/ui/social.js';
import { store, storeStyles } from '@/ui/stores.js';
import { asset } from '@/ui/asset.js';
import { games, markets } from '@/data/products.js';
import { events, content, cleanPosterUrl, marketStats, marketBook } from '@/data/api.js';
import { session } from './session.js';

const byId = Object.fromEntries([...games, ...markets].map((p) => [p.id, p]));

const total = (rows, key) => rows.reduce((sum, row) => sum + (Number(row[key]) || 0), 0);

const platform = [
    {
        ...byId.cyberbrawl,
        art: asset('games/cyberbrawl-art.webp'),
        blurb: 'Enter the arena. Ranked seasons, world bosses, tournaments.',
        cta: 'Play',
        play: true,
        links: byId.cyberbrawl.tools.map((t) => ({ name: t.name, desc: t.desc, url: t.url, glyph: t.glyph }))
    },
    {
        ...byId.undercity,
        art: asset('games/undercity-art.webp'),
        blurb: byId.undercity.desc,
        cta: 'Open',
        links: byId.undercity.links,
        figures: {
            load: () => marketBook().then(({ rows = [] }) => ({ sale: total(rows, 'asks'), wanted: total(rows, 'bids') })),
            items: [
                { svg: () => glyph('store'), label: 'For sale', key: 'sale' },
                { svg: () => icons.search(20), label: 'Wanted', key: 'wanted' }
            ]
        }
    },
    {
        ...byId.market,
        art: asset('games/market-art.webp'),
        blurb: byId.market.desc,
        cta: 'Open',
        links: byId.market.links,
        figures: {
            load: marketStats,
            items: [
                { svg: () => glyph('gem'), label: 'Collectibles', key: 'collectibles' },
                { svg: () => icons.user(20), label: 'Creators', key: 'creators' }
            ]
        }
    },
    {
        ...byId.xray,
        art: asset('games/xray-art.webp'),
        blurb: byId.xray.desc,
        cta: 'Play',
        links: [
            { name: 'Arcade', desc: 'The arcade evolved', url: 'https://xray.games', glyph: 'gamepad' },
            { name: 'Open Source', desc: 'GitHub repo', url: 'https://github.com/FredericRezeau/xray-games', mark: 'GitHub' }
        ]
    },
    {
        ...byId.games,
        art: asset('games/litemint-games-art.webp'),
        blurb: byId.games.desc,
        cta: 'Play',
        links: [{ name: 'All games', desc: 'Casual and puzzle games', url: 'https://games.litemint.com', glyph: 'gamepad' }]
    }
];

class LmHome extends LitElement {
    static properties = {
        open: { state: true },
        poster: { state: true },
        broken: { state: true },
        figures: { state: true }
    };

    static styles = [reset, buttons, storeStyles, css`
        :host {
            display: block;
            padding: var(--lm-section, 40px) var(--lm-gutter) calc(56px + var(--lm-safe-bottom));
        }
        .wrap {
            display: grid;
            gap: var(--lm-space, 20px);
            max-width: var(--lm-max);
            margin: 0 auto;
        }

        .pf {
            --accent: var(--lm-brand);
            position: relative;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
            overflow: hidden;
            isolation: isolate;
            transition: box-shadow 0.35s var(--lm-ease);
            animation: rise 0.6s var(--lm-ease) both;
            animation-delay: calc(var(--i) * 70ms);
        }
        .pf:hover {
            box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 45%, transparent);
        }
        .pf.open {
            box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 60%, transparent), 0 24px 60px rgba(0, 0, 0, 0.45);
        }
        @keyframes rise {
            from { opacity: 0; transform: translateY(14px); }
        }

        .art {
            position: absolute;
            inset: 0;
            z-index: -1;
            pointer-events: none;
        }
        .art img {
            position: absolute;
            top: 0;
            right: 0;
            width: min(64%, 820px);
            height: 100%;
            object-fit: cover;
            object-position: 50% 42%;
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 45%);
            mask-image: linear-gradient(90deg, transparent 0%, #000 45%);
            opacity: 0.85;
            transform: scale(1.02);
            transition: opacity 0.5s var(--lm-ease), transform 0.8s var(--lm-ease);
        }
        .pf:hover .art img {
            transform: scale(1.05);
        }
        .pf.open .art img {
            opacity: 0.4;
        }
        .art::after {
            content: '';
            position: absolute;
            inset: 0;
            background:
                linear-gradient(90deg, var(--lm-surface) 30%, color-mix(in srgb, var(--lm-surface) 55%, transparent) 60%, transparent 100%),
                radial-gradient(90% 140% at 100% 0%, color-mix(in srgb, var(--accent) 14%, transparent) 0%, transparent 60%);
        }
        .art img.mark-bg {
            top: 50%;
            right: 7%;
            width: auto;
            height: min(108px, 80%);
            object-fit: contain;
            -webkit-mask-image: none;
            mask-image: none;
            opacity: 0.22;
            transform: translateY(-50%);
            filter: drop-shadow(0 0 30px var(--accent));
        }
        .pf:hover .art img.mark-bg {
            transform: translateY(-50%) scale(1.04);
        }
        .pf.open .art img.mark-bg {
            opacity: 0.12;
        }
        .cta {
            position: relative;
            background: rgba(var(--lm-bg-rgb), 0.55);
            box-shadow: inset 0 0 0 2px var(--lm-brand);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }
        .cta:hover {
            box-shadow: inset 0 0 0 2px var(--lm-brand);
        }
        .fold {
            background: rgba(var(--lm-bg-rgb), 0.55);
        }

        .face {
            display: grid;
            grid-template-columns: auto 1fr auto auto;
            align-items: center;
            gap: 18px;
            min-height: 132px;
            padding: 22px 22px 22px 26px;
            cursor: pointer;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
        }
        .face::before {
            content: '';
            position: absolute;
            left: 0;
            top: 18px;
            bottom: 18px;
            width: 3px;
            border-radius: 0 3px 3px 0;
            background: var(--accent);
            box-shadow: 0 0 14px var(--accent);
            transform: scaleY(0.35);
            opacity: 0.5;
            transition: transform 0.45s var(--lm-ease), opacity 0.45s;
        }
        .pf.open .face::before,
        .pf:hover .face::before {
            transform: scaleY(1);
            opacity: 1;
        }
        .icon {
            width: 72px;
            height: 72px;
            object-fit: contain;
        }
        .pf[data-id='undercity'] .icon {
            scale: 1.02;
            translate: 0 -8%;
        }
        .title {
            display: grid;
            gap: 6px;
            min-width: 0;
        }
        .kicker {
            color: var(--accent);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .name {
            font-family: var(--lm-display);
            font-size: clamp(18px, 1.8vw, 22px);
            font-weight: 700;
            line-height: 1.1;
            letter-spacing: 0.018em;
            text-transform: uppercase;
        }
        .blurb {
            max-width: 640px;
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.45;
        }
        .cta {
            min-width: 120px;
        }
        .fold {
            display: grid;
            place-items: center;
            width: 44px;
            height: 44px;
            border-radius: 4px;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text-2);
            transition: transform 0.45s var(--lm-ease), color 0.25s, box-shadow 0.25s;
        }
        .face:hover .fold {
            color: var(--accent);
            box-shadow: inset 0 0 0 1px var(--accent);
        }
        .pf.open .fold {
            transform: rotate(180deg);
            color: var(--accent);
        }

        .drawer {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 0.5s var(--lm-ease);
        }
        .pf.open .drawer {
            grid-template-rows: 1fr;
        }
        .drawer > div {
            min-height: 0;
            overflow: hidden;
        }
        .inner {
            padding: 4px 22px 24px 26px;
        }
        .links {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr));
            gap: 10px;
        }
        .link,
        .link:hover {
            text-decoration: none;
        }
        .link {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 14px 16px;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-bg-rgb), 0.62);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            opacity: 0;
            transform: translateY(8px);
            transition: opacity 0.4s var(--lm-ease), transform 0.4s var(--lm-ease), box-shadow 0.25s, background 0.25s;
        }
        .pf.open .link {
            opacity: 1;
            transform: none;
            transition-delay: calc(120ms + var(--j) * 45ms), calc(120ms + var(--j) * 45ms), 0s, 0s;
        }
        .link:hover {
            background: rgba(var(--lm-bg-rgb), 0.8);
            box-shadow: inset 0 0 0 1px var(--accent);
        }
        .link .g {
            display: grid;
            place-items: center;
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 4px;
            background: color-mix(in srgb, var(--accent) 12%, transparent);
            color: var(--accent);
        }
        .link b {
            display: block;
            font-size: 15px;
        }
        .link small {
            display: block;
            color: var(--lm-text-3);
            font-size: 13px;
        }
        .link .go {
            margin-left: auto;
            color: var(--lm-text-3);
            transition: color 0.25s, transform 0.25s var(--lm-ease);
        }
        .link:hover .go {
            color: var(--accent);
            transform: translate(2px, -2px);
        }
        .below {
            padding: 0 22px 22px 26px;
        }
        .stores {
            display: flex;
            flex-wrap: nowrap;
            gap: 10px;
        }
        .stat,
        .stat:hover {
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
        }
        .stat svg,
        .stat b {
            color: var(--accent);
        }
        .stat small {
            font-weight: 400;
        }
        .stat b {
            font-size: 9.24cqw;
            font-weight: 500;
            line-height: 1.1;
            margin-top: 1.1cqw;
        }
        .drawer:has(+ .below) .inner {
            padding-bottom: 14px;
        }

        @media (max-width: 720px) {
            .face {
                grid-template-columns: auto 1fr auto;
                gap: 14px;
                min-height: 112px;
                padding: 18px 16px 18px 20px;
            }
            .icon {
                width: 56px;
                height: 56px;
            }
            .kicker {
                overflow: hidden;
                font-size: 11px;
                letter-spacing: 0.1em;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .title {
                gap: 4px;
            }
            .name {
                overflow: hidden;
                font-size: 17px;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .blurb {
                display: none;
            }
            .cta {
                grid-column: 1 / -1;
                grid-row: 2;
                width: 100%;
            }
            .face .fold {
                grid-column: 3;
                grid-row: 1;
            }
            .inner {
                padding: 0 16px 18px 20px;
            }
            .below {
                padding: 0 16px 18px 20px;
            }
        }
        .cta-row {
            display: none;
            margin-bottom: 12px;
        }
        .cta-row .btn {
            width: 100%;
            padding: 0 12px;
        }
        @media (prefers-reduced-motion: reduce) {
            .pf, .link, .drawer, .fold, .face::before {
                animation: none;
                transition: none;
            }
        }
    `];

    constructor() {
        super();
        this.open = null;
        this.broken = {};
        this.figures = {};
    }

    connectedCallback() {
        super.connectedCallback();
        Promise.all([events(), content()]).then(([live, curated]) => {
            const pinned = curated?.hero?.pinned?.[0];
            const event = (live?.list ?? []).find((e) => e.id === pinned && e.cover);
            if (event) {
                this.poster = cleanPosterUrl(event.cover);
            }
        }).catch(() => {});
        for (const p of platform.filter((p) => p.figures)) {
            p.figures.load().then((data) => {
                this.figures = { ...this.figures, [p.id]: data };
            }).catch(() => {
                this.figures = { ...this.figures, [p.id]: false };
            });
        }
    }

    #figures(p) {
        const data = this.figures[p.id];
        if (data === false) {
            return '';
        }
        const count = (n) => (data ? Number(n).toLocaleString('en-US') : '…');
        return html`
            <div class="below">
                <div class="stores">
                    ${p.figures.items.map((f) => html`<div class="store stat">${f.svg()}<span><small>${f.label}</small><b>${count(data?.[f.key])}</b></span></div>`)}
                </div>
            </div>`;
    }

    #art(p) {
        return p.id === 'cyberbrawl' && this.broken.cyberbrawl && this.poster ? this.poster : p.art;
    }

    card(id) {
        return this.renderRoot.querySelector(`[data-id="${id}"]`);
    }

    cards() {
        return platform.map((p) => ({ id: p.id, top: this.card(p.id)?.getBoundingClientRect().top ?? Infinity }));
    }

    async expand(id) {
        this.open = id;
        await this.updateComplete;
    }

    #toggle(id) {
        this.open = this.open === id ? null : id;
    }

    #key(event, id) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.#toggle(id);
        }
    }

    #launch(event, p) {
        event.stopPropagation();
        if (p.play && session.signedIn) {
            event.preventDefault();
            session.play().catch((err) => console.error('[Play]', err));
        }
    }

    #cta(p) {
        return html`<a class="btn cta" href=${p.url} target="_blank" rel="noopener" @click=${(e) => this.#launch(e, p)}>${p.play ? icons.play(16) : ''}${p.cta}</a>`;
    }

    #card(p, i) {
        const open = this.open === p.id;
        return html`
            <article class="pf ${open ? 'open' : ''}" data-id=${p.id} style="--i:${i}">
                <div class="art" aria-hidden="true">
                    ${this.#art(p) && (!this.broken[p.id] || (p.id === 'cyberbrawl' && this.poster))
                        ? html`<img src=${this.#art(p)} alt="" loading=${i ? 'lazy' : 'eager'} @error=${(e) => { if (!this.broken[p.id]) { this.broken = { ...this.broken, [p.id]: true }; } else if (e.target.src.includes(p.art)) { this.poster = null; } }}>`
                        : html`<img class="mark-bg" src=${p.icon} alt="">`}
                </div>
                <div class="face" role="button" tabindex="0" aria-expanded=${open ? 'true' : 'false'}
                    @click=${() => this.#toggle(p.id)} @keydown=${(e) => this.#key(e, p.id)}>
                    <img class="icon" src=${p.icon} alt="">
                    <div class="title">
                        <h2 class="name">${p.name}</h2>
                        <p class="kicker">${p.genre}</p>
                        <p class="blurb">${p.blurb}</p>
                    </div>
                    ${this.#cta(p)}
                    <span class="fold">${icons.down(20)}</span>
                </div>
                <div class="drawer">
                    <div>
                        <div class="inner">
                            <div class="cta-row">${this.#cta(p)}</div>
                            <div class="links">
                                ${p.links.map((l, j) => html`
                                    <a class="link" style="--j:${j}" href=${l.url} target="_blank" rel="noopener" tabindex=${open ? 0 : -1}>
                                        <span class="g">${l.mark ? social(l.mark, 20) : glyph(l.glyph || 'gamepad')}</span>
                                        <span><b>${l.name}</b><small>${l.desc}</small></span>
                                        <span class="go">${icons.external(16)}</span>
                                    </a>`)}
                            </div>
                        </div>
                    </div>
                </div>
                ${p.stores ? html`
                    <div class="below">
                        <div class="stores">
                            ${Object.entries(p.stores).map(([key, url]) => store(key, url))}
                        </div>
                    </div>` : ''}
                ${p.figures ? this.#figures(p) : ''}
            </article>`;
    }

    render() {
        return html`<div class="wrap">${platform.map((p, i) => this.#card(p, i))}</div>`;
    }
}

customElements.define('lm-home', LmHome);

export const JUMP_LABEL = 'Explore';

const titles = { cyberbrawl: 'Cyberbrawl', xray: 'xray.games', undercity: 'Undercity', market: 'Litemint Market', games: 'Litemint Games' };

class LmJump extends LitElement {
    static properties = {
        active: { type: String }
    };

    static styles = [reset, css`
        :host {
            display: block;
        }
        .strip {
            display: flex;
            align-items: center;
            max-width: var(--lm-max);
            height: 104px;
            margin: 0 auto;
            padding: 0 6px 0 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line), 0 12px 32px rgba(0, 0, 0, 0.4);
        }
        .label {
            flex: none;
            margin-right: 14px;
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 400;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .items {
            display: flex;
            flex: 1;
            gap: 4px;
            min-width: 0;
            height: 100%;
            overflow-x: auto;
            overscroll-behavior-x: contain;
            scrollbar-width: none;
        }
        .items::-webkit-scrollbar {
            display: none;
        }
        button {
            --accent: var(--lm-brand);
            position: relative;
            display: flex;
            flex: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 7px;
            height: 100%;
            padding: 0 12px;
            border: 0;
            background: none;
            color: var(--lm-text);
            font: inherit;
            text-align: center;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }
        button::after {
            content: '';
            position: absolute;
            left: 8px;
            right: 8px;
            bottom: 0;
            height: 2px;
            border-radius: 1px;
            background: var(--accent);
            box-shadow: 0 0 10px var(--accent);
            transform: scaleX(0);
            transition: transform 0.35s var(--lm-ease);
        }
        button[aria-current='true']::after {
            transform: scaleX(1);
        }
        @media (hover: hover) {
            button:hover img {
                transform: scale(1.08);
            }
        }
        img {
            flex: none;
            width: 48px;
            height: 48px;
            border-radius: 11px;
            object-fit: cover;
            -webkit-user-drag: none;
            transition: transform 0.25s var(--lm-ease);
        }
        button:active img {
            transform: scale(0.92);
        }
        button[data-id='xray'] img {
            scale: 1.1;
        }
        button[data-id='undercity'] img {
            scale: 1.02;
            translate: 0 -8%;
        }
        b {
            white-space: nowrap;
            font-size: 13px;
            font-weight: 400;
            line-height: 1.2;
        }
        @media (max-width: 720px) {
            .strip {
                height: 84px;
                padding-left: 6px;
            }
            .label {
                display: none;
            }
            button {
                flex: none;
                padding: 0 10px;
            }
            img {
                width: 44px;
                height: 44px;
                border-radius: 10px;
            }
            b {
                font-size: 12px;
            }
        }
    `];

    updated(changed) {
        if (changed.has('active') && this.active) {
            const items = this.renderRoot.querySelector('.items');
            const button = items?.querySelector('[aria-current="true"]');
            if (items && button && items.scrollWidth > items.clientWidth) {
                items.scrollTo({ left: button.offsetLeft - items.offsetLeft - (items.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
            }
        }
    }

    render() {
        return html`
            <nav class="strip" aria-label=${JUMP_LABEL}>
                <span class="label">${JUMP_LABEL}</span>
                <div class="items">
                    ${platform.map((p) => html`
                        <button data-id=${p.id} aria-current=${this.active === p.id ? 'true' : 'false'}
                            @click=${() => this.dispatchEvent(new CustomEvent('jump', { detail: p.id }))}>
                            <img src=${p.icon} alt="" draggable="false">
                            <b>${titles[p.id]}</b>
                        </button>`)}
                </div>
            </nav>`;
    }
}

customElements.define('lm-jump', LmJump);
