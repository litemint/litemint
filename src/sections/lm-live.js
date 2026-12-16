/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { store, storeStyles } from '@/ui/stores.js';
import { stats, meta, latestBattles, searchPlayers, tournaments, discord, urls } from '@/data/api.js';

const REFRESH_MS = 30000;
const DAY_MS = 24 * 60 * 60 * 1000;
const replayUrl = (id) => `${urls.play}/?replay=${id}`;
const posters = { search: 'trailblazer' };

const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const whole = (n) => new Intl.NumberFormat('en').format(Math.round(n));
const playerUrl = (id) => `${urls.armory}/${id}`;

const ago = (time) => {
    const minutes = Math.max(1, Math.round((Date.now() - time) / 60000));
    if (minutes < 60) {
        return `${minutes}m ago`;
    }
    const hours = Math.round(minutes / 60);
    return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
};

export class LmLive extends LitElement {
    static properties = {
        stats: { state: true },
        meta: { state: true },
        art: { state: true },
        community: { state: true },
        battles: { state: true },
        query: { state: true },
        results: { state: true }
    };

    static styles = [reset, layout, buttons, storeStyles, css`
        .section {
            padding-top: var(--lm-gap);
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: var(--lm-gap);
        }
        .panel {
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 24px;
            border-radius: var(--lm-radius-lg);
            overflow: hidden;
            isolation: isolate;
            background: var(--lm-surface);
        }
        .panel::after {
            content: '';
            position: absolute;
            inset: 0;
            z-index: 1;
            border-radius: inherit;
            box-shadow: 0 0 0 1px var(--lm-line) inset;
            pointer-events: none;
        }
        .panel.live::after {
            animation: live-stroke 1.6s infinite;
        }
        @keyframes live-stroke {
            0%, 100% { box-shadow: 0 0 0 1px rgba(255, 59, 85, 0.75) inset; }
            50% { box-shadow: 0 0 0 1px rgba(255, 59, 85, 0.25) inset; }
        }
        .panel::before {
            content: '';
            position: absolute;
            inset: 0;
            z-index: -1;
            background: linear-gradient(180deg, rgba(var(--lm-shade-rgb), 0.45) 0%, rgba(var(--lm-shade-rgb), 0.7) 55%, rgba(var(--lm-shade-rgb), 0.88) 100%);
        }
        .bg {
            position: absolute;
            inset: 0;
            z-index: -2;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: right top;
        }
        .panel-title {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 18px;
            color: var(--lm-brand);
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
        }
        .tiles {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
        }
        .tile {
            display: flex;
            flex-direction: column;
            gap: 2px;
            padding: 16px 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: 0 0 0 1px var(--lm-line) inset;
        }
        .tile b {
            font-size: clamp(24px, 2.4vw, 32px);
            font-weight: 600;
            line-height: 1.1;
            white-space: nowrap;
            font-variant-numeric: tabular-nums;
        }
        .tile span {
            color: var(--lm-text-2);
            font-size: 12px;
            font-weight: 400;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .tile .link {
            margin-top: 6px;
        }
        .play {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 14px;
            margin-top: auto;
            padding-top: 24px;
        }
        .play {
            --store-w: min(184px, calc((100% - 10px) / 2));
        }
        .play .stores {
            width: 100%;
            max-width: none;
            flex-wrap: nowrap;
            justify-content: center;
        }
        .play .btn {
            width: var(--store-w);
            min-width: max-content;
            padding: 0 16px;
        }
        .battles li {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
            align-items: center;
            gap: 10px;
            padding: 10px 2px;
            border-bottom: 1px solid var(--lm-line);
        }
        .battles li:last-child {
            border-bottom: 0;
        }
        .player {
            min-width: 0;
        }
        .player:nth-child(3) {
            text-align: right;
        }
        .name {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 400;
            color: var(--lm-text);
        }
        .player:hover .name {
            color: var(--lm-brand);
        }
        .win {
            display: inline-block;
            margin: 0 6px;
            padding: 1px 5px;
            border-radius: 3px;
            background: rgba(var(--lm-brand-rgb), 0.16);
            color: var(--lm-brand);
            font-size: 10px;
            font-weight: 500;
            vertical-align: 2px;
        }
        .id {
            display: block;
            color: var(--lm-brand);
            font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
            font-size: 12px;
        }
        .replay {
            display: grid;
            place-items: center;
            width: 34px;
            height: 34px;
            margin-left: 4px;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-brand);
            transition: box-shadow 0.25s, background 0.25s;
        }
        .replay:hover {
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .replay:active {
            transform: scale(0.94);
        }
        .watch {
            display: grid;
            justify-items: start;
            gap: 10px;
            margin-top: auto;
            padding-top: 16px;
            border-top: 1px solid var(--lm-line);
            color: var(--lm-text-2);
            font-size: 14px;
            transition: color 0.25s;
        }
        .watch .line {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .watch svg {
            flex: none;
            color: var(--lm-brand);
        }
        .watch .new {
            padding: 2px 7px;
            border-radius: 3px;
            background: rgba(220, 122, 228, 0.16);
            box-shadow: inset 0 0 0 1px rgba(220, 122, 228, 0.45);
            color: rgb(220, 122, 228);
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            white-space: nowrap;
        }
        .watch:hover {
            color: var(--lm-text);
        }
        .vs {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
            white-space: nowrap;
        }
        .vs .time {
            color: var(--lm-brand);
            font-size: 13px;
            font-weight: 400;
            letter-spacing: 0;
            text-transform: none;
        }
        .vs small {
            color: var(--lm-text);
            font-size: 11px;
            font-weight: 500;
        }
        .search {
            position: relative;
        }
        .search label {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 48px;
            padding: 0 16px;
            border-radius: 4px;
            background: rgba(0, 0, 0, 0.45);
            box-shadow: 0 0 0 1px var(--lm-stroke) inset;
            color: var(--lm-text-2);
        }
        .search label:focus-within {
            box-shadow: 0 0 0 1px var(--lm-brand) inset;
        }
        input {
            flex: 1;
            min-width: 0;
            border: 0;
            outline: none;
            background: none;
            color: var(--lm-text);
            font: inherit;
        }
        input::placeholder {
            color: var(--lm-placeholder);
        }
        .results {
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            right: 0;
            z-index: 5;
            padding: 6px;
            border-radius: var(--lm-radius);
            background: #12161f;
            box-shadow: 0 0 0 1px var(--lm-line) inset, var(--lm-shadow);
        }
        .results a {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 12px;
            border-radius: 8px;
        }
        .results a:hover {
            background: var(--lm-menu-hover);
        }
        .results span {
            color: var(--lm-text-2);
            font-size: 13px;
        }
        .hint {
            margin: 14px 0 16px;
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .community {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            margin-top: auto;
            padding-top: 20px;
        }
        .community .panel-title {
            margin: 0;
            color: #a3a9ff;
            font-size: 20px;
            font-weight: 800;
            letter-spacing: 0.06em;
        }
        .counts {
            display: flex;
            gap: 24px;
        }
        .counts b {
            display: block;
            font-size: 24px;
            font-weight: 600;
            line-height: 1.1;
            font-variant-numeric: tabular-nums;
        }
        .counts span {
            color: var(--lm-text-2);
            font-size: 12px;
            font-weight: 400;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .online span::before {
            content: '';
            display: inline-block;
            width: 8px;
            height: 8px;
            margin-right: 6px;
            border-radius: 50%;
            background: var(--lm-new);
            box-shadow: 0 0 8px var(--lm-new);
            vertical-align: 1px;
        }
        @media (max-width: 1100px) {
            .grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .panel:first-child {
                grid-column: 1 / -1;
            }
        }
        @media (max-width: 700px) {
            .grid {
                grid-template-columns: minmax(0, 1fr);
            }
        }
    `];

    constructor() {
        super();
        this.art = {};
        this.battles = [];
        this.query = '';
        this.results = null;
    }

    connectedCallback() {
        super.connectedCallback();
        stats().then((value) => { this.stats = value; }).catch(() => {});
        meta().then((value) => { this.meta = value; }).catch(() => {});
        discord().then((value) => { this.community = value; }).catch(() => {});
        tournaments().then(({ list = [] }) => {
            const cover = (id) => list.find((t) => t.id === id)?.cover;
            this.art = Object.fromEntries(Object.entries(posters).map(([panel, id]) => [panel, cover(id)]));
        }).catch(() => {});
        this.loadBattles();
        this.timer = setInterval(() => this.loadBattles(), REFRESH_MS);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearInterval(this.timer);
        clearTimeout(this.searchTimer);
    }

    loadBattles() {
        latestBattles(3).then((list) => { this.battles = list; }).catch(() => {});
    }

    input(e) {
        this.query = e.target.value;
        clearTimeout(this.searchTimer);
        const query = this.query.trim();
        if (query.length < 2) {
            this.results = null;
            return;
        }
        this.searchTimer = setTimeout(() => {
            searchPlayers(query)
                .then((list) => { if (this.query.trim() === query) this.results = list.slice(0, 6); })
                .catch(() => { this.results = []; });
        }, 250);
    }

    bg(panel) {
        return this.art[panel] ? html`<img class="bg" src=${this.art[panel]} alt="" loading="lazy">` : '';
    }

    player({ id, name, winner }, right = false) {
        const win = winner ? html`<span class="win">WIN</span>` : '';
        return html`
            <a class="player ${winner ? 'winner' : ''}" href=${urls.armory} target="_blank" rel="noopener">
                <span class="name">${right ? win : ''}${name || ' '}${right ? '' : win}</span>
                <span class="id">${id}</span>
            </a>`;
    }

    render() {
        const { stats: s, meta: m, community: d } = this;
        return html`
            <section class="section wrap" id="live">
                <div class="grid">
                    <div class="panel live">
                        <p class="panel-title"><span class="badge live">Live</span>The arena</p>
                        <div class="tiles">
                            <div class="tile"><b>${s?.players?.total != null ? compact(s.players.total) : '…'}</b><span>Players</span></div>
                            <div class="tile"><b>${s?.battles?.total != null ? compact(s.battles.total) : '…'}</b><span>Battles</span></div>
                            <div class="tile">
                                <b>${s?.cards?.earned != null ? compact(s.cards.earned) : '…'}</b><span>Card unlocks</span>
                                <a class="link" href="https://cards.cyberbrawl.io" target="_blank" rel="noopener">All cards</a>
                            </div>
                            <div class="tile">
                                <b>${m?.summary?.turns ?? '…'}</b><span>Avg turns</span>
                                <a class="link" href="https://meta.cyberbrawl.io" target="_blank" rel="noopener">All stats</a>
                            </div>
                        </div>
                        <div class="play">
                            <a class="btn" href=${urls.play} target="_blank" rel="noopener">Play now</a>
                            <div class="stores">
                                ${store('android', 'https://play.google.com/store/apps/details?id=com.litemint.cyberbrawl')}
                                ${store('windows', 'https://apps.microsoft.com/detail/9N43TPHZ8G86')}
                            </div>
                        </div>
                    </div>
                    <div class="panel">
                        <p class="panel-title">Just brawled</p>
                        <ul class="battles">
                            ${this.battles.map(({ id, players: [a, b], turns, expire }) => html`
                                <li>${this.player(a)}<span class="vs"><span class="badge time">${ago(expire - DAY_MS)}</span><small>VS · ${turns} turns</small></span>${this.player(b, true)}
                                    <a class="replay" href=${replayUrl(id)} target="_blank" rel="noopener" aria-label="Watch ${a.name} vs ${b.name}" title="Watch replay">${icons.play(14)}</a></li>`)}
                        </ul>
                        ${this.battles.length ? html`
                            <a class="watch" href=${replayUrl(this.battles[0].id)} target="_blank" rel="noopener"><b class="new">New feature</b><span class="line">${icons.play(16)}Watch and share your replays in game</span></a>` : ''}
                    </div>
                    <div class="panel">
                        ${this.bg('search')}
                        <p class="panel-title">Find a player</p>
                        <div class="search">
                            <label>${icons.search(18)}<input type="search" placeholder="Name or battle id" aria-label="Find a player"
                                .value=${this.query} @input=${this.input} @blur=${() => setTimeout(() => { this.results = null; }, 200)}></label>
                            ${this.results ? html`
                                <div class="results">
                                    ${this.results.length
                                        ? this.results.map((r) => html`<a href=${playerUrl(r.id)} target="_blank" rel="noopener">${r.name} · ${r.id}<span>${r.rank}</span></a>`)
                                        : html`<a><span>No player found</span></a>`}
                                </div>` : ''}
                        </div>
                        <p class="hint">Every brawler, rank and rating, the season's Legends.</p>
                        <a class="btn btn-sm" href=${urls.armory} target="_blank" rel="noopener">Open the Armory</a>
                        <div class="community">
                            <p class="panel-title">Discord</p>
                            <div class="counts">
                                <div class="online"><b>${d?.approximate_presence_count != null ? whole(d.approximate_presence_count) : '…'}</b><span>Online</span></div>
                                <div><b>${d?.approximate_member_count != null ? whole(d.approximate_member_count) : '…'}</b><span>Members</span></div>
                            </div>
                            <a class="btn btn-sm" href=${urls.discord} target="_blank" rel="noopener">Join Discord</a>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }
}

customElements.define('lm-live', LmLive);
