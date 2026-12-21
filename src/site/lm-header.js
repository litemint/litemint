/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { asset } from '@/ui/asset.js';
import { LitElement, html, css } from 'lit';
import { reset, buttons, tiles } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { games, markets, community } from '@/data/products.js';
import { urls, posterUrl, predictions } from '@/data/api.js';
import { group, units } from '@/ui/amount.js';
import { social } from '@/ui/social.js';
import { prizeChip, list } from '@/ui/tournament.js';

const esports = [
    { name: 'Tournaments', url: '/#esports', glyph: 'trophy' },
    { name: 'Battle Nexus', url: urls.nexus, glyph: 'swords' },
    { name: 'Hall of Legends', url: `${urls.nexus}/legends`, glyph: 'crown' }
];

const predict = [
    { name: 'Litemint App', url: `${urls.app}/predictions`, icon: asset('brand/litemint-mark.svg') },
    { name: 'reflx.ai', url: 'https://reflx.ai', icon: asset('games/reflx-mark.svg') }
];

const about = [
    { name: 'About Litemint', url: '/#about', glyph: 'info' },
    { name: 'Awards & Recognition', url: '/#awards', glyph: 'award' },
    { name: 'News & Blog', url: '/#news', glyph: 'newspaper' },
    { name: 'Roadmap', url: '/#roadmap', glyph: 'map' }
];

const picture = (item, size) => {
    if (item.glyph || item.mark) {
        const mark = item.glyph ? glyph(item.glyph, Math.round(size * 0.7)) : social(item.mark, Math.round(size * 0.64));
        return html`<span class="glyph" style=${`width: ${size}px; height: ${size}px`}>${mark}</span>`;
    }
    return html`<img src=${item.icon} alt="" width=${size} height=${size}>`;
};

const navLink = (item, close) => (item.url.startsWith('/#')
    ? html`<a href=${item.url} @click=${close}>${picture(item, 30)}${item.name}</a>`
    : html`<a href=${item.url} target="_blank" rel="noopener" @click=${close}>${picture(item, 30)}${item.name}</a>`);

const row = (item) => html`
    <li>
        <a class="row" href=${item.url} target="_blank" rel="noopener">
            ${picture(item, 40)}
            <span>
                <span class="row-name">${item.name}</span>
                <span class="row-meta">${item.genre ?? item.desc}${item.tag ? html` <span class="tag">${item.tag}</span>` : ''}</span>
            </span>
        </a>
    </li>`;

const tool = (item) => html`
    <li>
        <a class="tool" href=${item.url} target="_blank" rel="noopener">
            ${picture(item, 32)}
            <span>
                <span class="row-name">${item.name}</span>
                <span class="row-meta">${item.desc}</span>
            </span>
        </a>
    </li>`;

export class LmHeader extends LitElement {
    static properties = {
        open: { state: true },
        champion: { state: true },
        flex: { state: true },
        drawer: { state: true },
        scrolled: { state: true }
    };

    static styles = [reset, buttons, tiles, css`
        :host {
            position: sticky;
            top: 0;
            z-index: 50;
            padding: 16px var(--lm-gutter) 0;
            margin-bottom: calc(-1 * (var(--lm-header-h) + 16px));
        }
        .bar {
            position: relative;
            display: flex;
            align-items: center;
            gap: 8px;
            max-width: calc(var(--lm-max) - 2 * var(--lm-gutter));
            height: var(--lm-header-h);
            margin: 0 auto;
            padding: 0 12px 0 22px;
            border-radius: var(--lm-radius-lg);
            background: var(--lm-glass);
            backdrop-filter: blur(18px) saturate(1.4);
            -webkit-backdrop-filter: blur(18px) saturate(1.4);
            box-shadow: 0 0 0 1px var(--lm-line) inset;
            transition: box-shadow 0.3s, background 0.3s;
        }
        .scrolled .bar {
            background: rgba(10, 13, 20, 0.94);
            box-shadow: 0 0 0 1px var(--lm-line) inset, var(--lm-shadow);
        }
        .logo img {
            height: 22px;
            width: auto;
        }
        .logo {
            margin-right: 18px;
            flex: none;
        }
        nav {
            display: flex;
            align-items: center;
            gap: 2px;
            flex: 1;
        }
        .nav-item {
            position: relative;
        }
        .nav-link {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            height: 44px;
            padding: 0 14px;
            border: 0;
            border-radius: 8px;
            background: none;
            font-size: 17px;
            font-weight: 600;
            color: var(--lm-text);
            white-space: nowrap;
            cursor: pointer;
            transition: background 0.2s;
        }
        .nav-link svg {
            opacity: 0.6;
            transition: transform 0.2s;
        }
        .nav-link:hover, .nav-link[aria-expanded='true'] {
            background: var(--lm-menu-hover);
        }
        .nav-link[aria-expanded='true'] svg {
            transform: rotate(180deg);
        }
        .side {
            display: flex;
            align-items: center;
            gap: 4px;
            margin-left: auto;
        }
        .side .nav-link {
            font-size: 15px;
        }
        .get-app {
            display: inline-flex;
            flex: none;
            align-items: center;
            gap: 10px;
            height: 52px;
            margin-left: 8px;
            padding: 0 20px;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            font-size: 15px;
            font-weight: 600;
            white-space: nowrap;
            transition: color 0.25s, background 0.25s, box-shadow 0.25s;
        }
        .get-app:hover {
            color: var(--lm-brand);
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .get-app img {
            flex: none;
            width: 22px;
            height: 22px;
            object-fit: contain;
            border-radius: 5px;
        }
        .panel {
            position: absolute;
            top: calc(100% + 10px);
            left: 0;
            display: flex;
            gap: 8px;
            padding: 12px;
            border-radius: var(--lm-radius-lg);
            background: #12161f;
            box-shadow: 0 0 0 1px var(--lm-line) inset, 0 30px 60px rgba(0, 0, 0, 0.6);
            animation: drop 0.18s var(--lm-ease);
        }
        .side .panel {
            left: auto;
            right: 0;
        }
        .panel::before {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: 100%;
            height: 14px;
        }
        @keyframes drop {
            from { opacity: 0; transform: translateY(-6px); }
        }
        .col {
            min-width: 300px;
        }
        .col-title + ul + .col-title {
            margin-top: 8px;
        }
        .col + .col {
            padding-left: 8px;
            border-left: 1px solid var(--lm-line);
        }
        .col-title {
            padding: 8px 12px;
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .row, .tool {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 10px 12px;
            border-radius: 10px;
            transition: background 0.15s;
        }
        .tool {
            gap: 12px;
            padding: 8px 12px;
        }
        .row:hover, .tool:hover {
            background: var(--lm-menu-hover);
        }
        .row img, .tool img {
            flex: none;
            border-radius: 8px;
            object-fit: cover;
            box-shadow: 0 0 0 1px var(--lm-line-strong);
        }
        .glyph {
            display: grid;
            place-items: center;
            flex: none;
            color: var(--lm-brand);
        }
        .row-name {
            display: block;
            font-weight: 600;
            font-size: 16px;
        }
        .tool .row-name {
            font-size: 15px;
        }
        .row-meta {
            display: block;
            color: var(--lm-text-3);
            font-size: 13px;
            max-width: 280px;
        }
        .tag {
            display: inline-block;
            margin-left: 6px;
            padding: 0 6px;
            border-radius: 3px;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-brand);
            font-size: 11px;
            font-weight: 600;
            line-height: 17px;
        }
        .links {
            min-width: 200px;
        }
        .links a {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 14px;
            border-radius: 8px;
            font-weight: 600;
        }
        .links a:hover {
            background: var(--lm-menu-hover);
        }
        .links a.app-link {
            display: none;
        }
        .featured {
            width: 300px;
        }
        .featured .tile {
            margin: 0 4px 4px;
        }
        .featured .tile-media {
            aspect-ratio: 4 / 1.15;
        }
        .featured .tile-media img {
            object-position: center top;
        }
        .winner {
            display: flex;
            align-items: center;
            gap: 6px;
            color: var(--lm-gold);
            font-size: 14px;
            font-weight: 600;
        }
        .winner span {
            color: var(--lm-text);
        }
        .winner small {
            color: var(--lm-gold);
            font-size: 13px;
            font-weight: 400;
        }
        .burger {
            display: none;
        }
        .drawer {
            display: none;
        }
        @media (max-width: 1320px) {
            .nav-link {
                padding: 0 10px;
            }
        }
        @media (max-width: 1180px) {
            nav, .side .nav-link {
                display: none;
            }
            .burger {
                display: grid;
                place-items: center;
                width: 44px;
                height: 44px;
                border: 0;
                border-radius: 4px;
                background: var(--lm-ctl-bg);
                box-shadow: inset 0 0 0 1px var(--lm-stroke);
                color: var(--lm-text);
                cursor: pointer;
            }
            .burger:hover {
                color: var(--lm-brand);
                background: var(--lm-ctl-hover);
                box-shadow: inset 0 0 0 1px var(--lm-brand);
            }
            .side {
                gap: 8px;
            }
            .get-app {
                height: 44px;
            }
            .bar {
                padding: 0 10px 0 18px;
            }
            .drawer {
                display: block;
                position: fixed;
                inset: calc(var(--lm-header-h) + 26px) var(--lm-gutter) auto;
                max-height: calc(100dvh - var(--lm-header-h) - 42px);
                overflow-y: auto;
                padding: 12px;
                border-radius: var(--lm-radius-lg);
                background: #12161f;
                box-shadow: 0 0 0 1px var(--lm-line) inset, 0 30px 60px rgba(0, 0, 0, 0.6);
                animation: drop 0.18s var(--lm-ease);
            }
            .drawer .col {
                min-width: 0;
                padding: 0;
                border: 0;
            }
        }
        @media (max-width: 560px) {
            :host {
                padding-top: 10px;
            }
            .get-app {
                display: none;
            }
            .links a.app-link {
                display: flex;
            }
            .logo {
                flex: 0 1 125px;
                min-width: 0;
                margin-right: 8px;
            }
            .logo img {
                display: block;
                width: 100%;
                height: auto;
            }
        }
    `];

    constructor() {
        super();
        this.open = null;
        this.drawer = false;
        this.scrolled = false;
        this.onScroll = () => { this.scrolled = window.scrollY > 24; };
        this.onPointer = (event) => {
            if (!event.composedPath().includes(this)) {
                this.open = null;
                this.drawer = false;
            }
        };
        this.onKey = (event) => {
            if (event.key === 'Escape') {
                this.open = null;
                this.drawer = false;
            }
        };
    }

    connectedCallback() {
        super.connectedCallback();
        window.addEventListener('scroll', this.onScroll, { passive: true });
        document.addEventListener('pointerdown', this.onPointer);
        document.addEventListener('keydown', this.onKey);
        this.onScroll();
        list().then((all) => {
            this.champion = all.filter((t) => t.state === 'closed').sort((a, b) => b.time - a.time)[0] ?? null;
        }).catch(() => {});
        predictions().then((flex) => { this.flex = flex; }).catch(() => {});
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener('scroll', this.onScroll);
        document.removeEventListener('pointerdown', this.onPointer);
        document.removeEventListener('keydown', this.onKey);
    }

    toggle(name) {
        this.open = this.open === name ? null : name;
    }

    menu(name, label, panel) {
        const expanded = this.open === name;
        return html`
            <div class="nav-item" @mouseleave=${() => { if (expanded) this.open = null; }}>
                <button class="nav-link" aria-expanded=${expanded} @click=${() => this.toggle(name)}
                    @mouseenter=${() => { this.open = name; }}>
                    ${label} ${icons.down(16)}
                </button>
                ${expanded ? html`<div class="panel">${panel}</div>` : ''}
            </div>`;
    }

    gamesPanel() {
        const [cyberbrawl] = games;
        return html`
            <div class="col">
                <p class="col-title">Games</p>
                <ul>${games.map(row)}</ul>
            </div>
            <div class="col">
                <p class="col-title">Cyberbrawl</p>
                <ul>${cyberbrawl.tools.filter((item) => item.menu !== false).map(tool)}</ul>
            </div>`;
    }

    marketsPanel() {
        return html`
            <div class="col">
                ${markets.map((market) => html`
                    <p class="col-title">${market.name.replace(/^The /, '')}</p>
                    <ul>${market.links.map(tool)}</ul>`)}
            </div>`;
    }

    aboutPanel() {
        return html`
            <div class="col links">
                ${about.map((item) => navLink(item, () => { this.open = null; }))}
            </div>`;
    }

    esportsPanel() {
        const t = this.champion;
        const won = t?.prizes?.find((p) => p.place === 'winner')?.text;
        const f = this.flex?.tournament;
        const players = (this.flex?.questions ?? []).reduce((sum, question) => sum + question.players, 0);
        return html`
            <div class="col links">
                <p class="col-title">Compete</p>
                ${esports.map((item) => navLink(item, () => { this.open = null; }))}
                <p class="col-title">Predictions</p>
                ${predict.map((item) => navLink(item, () => { this.open = null; }))}
            </div>
            ${t || f ? html`
                <div class="col featured">
                    ${t ? html`
                    <p class="col-title">Last tournament</p>
                    <a class="tile" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">
                        <div class="tile-media">
                            <img src=${t.cover} alt="">
                            <div class="chips"><span class="badge">Completed</span>${prizeChip(t)}</div>
                        </div>
                        <div class="tile-body">
                            <p class="tile-kicker">Season ${t.season} · ${t.players} players</p>
                            <h3 class="tile-title">${t.title}</h3>
                            ${t.winner ? html`<p class="winner">${icons.trophy(16)}<span>${t.winner.name}</span>${won ? html`<small>${won}</small>` : ''}</p>` : ''}
                        </div>
                    </a>` : ''}
                    ${f ? html`
                    <p class="col-title">Predictions</p>
                    <a class="tile" href="${urls.app}/predictions" target="_blank" rel="noopener">
                        <div class="tile-media">
                            ${f.poster ? html`<img src=${posterUrl(f.poster)} alt="">` : ''}
                            <div class="chips"><span class="badge">${f.ended ? 'Completed' : 'Live'}</span><span class="badge prize">${units(f.prize)} CREDIT</span></div>
                        </div>
                        <div class="tile-body">
                            <p class="tile-kicker">${group(String(players))} ${players === 1 ? 'player' : 'players'}</p>
                            <h3 class="tile-title">${f.name}</h3>
                        </div>
                    </a>` : ''}
                </div>` : ''}`;
    }

    communityPanel() {
        return html`
            <div class="col links">
                ${community.map((item) => html`<a href=${item.url} target="_blank" rel="noopener">${picture({ mark: item.name }, 30)}${item.name}</a>`)}
            </div>`;
    }

    render() {
        return html`
            <div class=${this.scrolled ? 'scrolled' : ''}>
                <div class="bar">
                    <a class="logo" href="/" aria-label="Litemint"><img src=${asset('brand/litemint.svg')} alt="Litemint" width="153" height="22"></a>
                    <nav aria-label="Main">
                        ${this.menu('games', 'Play', this.gamesPanel())}
                        ${this.menu('esports', 'Compete', this.esportsPanel())}
                        ${this.menu('markets', 'Trade', this.marketsPanel())}
                        ${this.menu('community', 'Community', this.communityPanel())}
                    </nav>
                    <div class="side">
                        ${this.menu('about', 'About', this.aboutPanel())}
                        <a class="nav-link" href="${urls.app}/shop" target="_blank" rel="noopener">Shop</a>
                        <a class="get-app" href="/#get-app">
                            <img src=${asset('brand/icon-192.png')} alt="">
                            <span class="get-text">Get Litemint App</span>
                        </a>
                        <button class="burger" aria-label="Menu" aria-expanded=${this.drawer}
                            @click=${() => { this.drawer = !this.drawer; }}>${this.drawer ? icons.close() : icons.menu()}</button>
                    </div>
                </div>
                ${this.drawer ? html`
                    <div class="drawer">
                        <div class="col"><p class="col-title">Games</p><ul>${games.map(row)}</ul></div>
                        <div class="col"><p class="col-title">Markets</p><ul>${markets.map(row)}</ul></div>
                        <div class="col links">
                            <p class="col-title">Litemint</p>
                            ${esports.map((item) => navLink(item, () => { this.drawer = false; }))}
                            ${about.map((item) => navLink(item, () => { this.drawer = false; }))}
                            <a href="${urls.app}/shop" target="_blank" rel="noopener">Shop</a>
                            <a class="app-link" href="/#get-app" @click=${() => { this.drawer = false; }}>Get Litemint App</a>
                        </div>
                        <div class="col links">
                            <p class="col-title">Predictions</p>
                            ${predict.map((item) => navLink(item, () => { this.drawer = false; }))}
                        </div>
                        <div class="col links">
                            <p class="col-title">Community</p>
                            ${community.map((item) => html`<a href=${item.url} target="_blank" rel="noopener">${picture({ mark: item.name }, 30)}${item.name}</a>`)}
                        </div>
                    </div>` : ''}
            </div>
        `;
    }
}

customElements.define('lm-header', LmHeader);
