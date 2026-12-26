/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, unsafeCSS } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { reset } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { replays, earned, urls } from '@/data/api.js';

const SHOWN = 10;
const EARNED = 50;
const EARNED_POLL_MS = 60000;
const NARROW = '(max-width: 1199px)';

const kinds = {
    achievement: { label: 'Achievement', color: '#ffb644' },
    boss: { label: 'Boss kill', color: 'rgb(255, 70, 90)' },
    first: { label: 'World first', color: 'rgb(255, 70, 90)' },
    worldboss: { label: 'World Boss down', color: 'rgb(255, 70, 90)' },
    legend: { label: 'New Legend', color: '#ff9a1f' }
};
const earnedKey = (e) => `${e.type}|${e.id || ''}|${e.title || ''}|${e.at}`;
const POLL_MS = 20000;
const LAG_MS = 30000;
const GAP_MS = 900;
const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_MS = 2 * 60000;

export const RANKS = ['Recruit', 'Adept I', 'Adept II', 'Adept III', 'Soldier I', 'Soldier II', 'Soldier III', 'Veteran I', 'Veteran II',
    'Veteran III', 'Elite I', 'Elite II', 'Elite III', 'Champion I', 'Champion II', 'Champion III', 'Commander I', 'Commander II',
    'Commander III', 'Warlord', 'High Warlord', 'Master', 'Grandmaster', 'Hero', 'Legend'];
const STARS_PER_RANK = 5;
export const INSIGNIA = `${urls.static}/assets/900/aae6cb-sprites36.png`;

const replayUrl = (id) => `${urls.play}/?replay=${id}`;
const endedAt = (battle) => battle.expire - DAY_MS;

const ago = (time) => {
    const seconds = (Date.now() - time) / 1000;
    if (seconds < 60) {
        return 'just now';
    }
    const minutes = Math.round(seconds / 60);
    return minutes < 60 ? `${minutes}m ago` : `${Math.round(minutes / 60)}h ago`;
};

const insignia = (stars) => {
    const i = Math.min(RANKS.length - 1, Math.floor(stars / STARS_PER_RANK));
    return { name: RANKS[i], style: `background-position: ${(i % 5) * 20}% ${Math.floor(i / 5) * 20}%` };
};

export class LmFeed extends LitElement {
    static properties = {
        short: { type: Boolean, reflect: true },
        rows: { state: true },
        earned: { state: true },
        tab: { state: true }
    };

    static styles = [reset, css`
        :host {
            --hot: 220, 122, 228;
            display: block;
        }
        :host([short]) {
            --hot: var(--lm-brand-rgb);
        }
        .panel {
            display: flex;
            flex-direction: column;
            max-height: 100%;
            overflow: hidden;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line), 0 12px 32px rgba(0, 0, 0, 0.4);
        }
        .head {
            display: flex;
            flex: none;
            align-items: center;
            gap: 10px;
            height: 52px;
            padding: 0 18px;
            border-bottom: 1px solid var(--lm-line);
        }
        .tabs {
            display: flex;
            align-self: stretch;
            gap: 18px;
        }
        .tab {
            position: relative;
            padding: 0;
            border: 0;
            background: none;
            color: var(--lm-text-2);
            font: inherit;
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            cursor: pointer;
            transition: color 0.25s;
        }
        .tab:hover {
            color: var(--lm-text);
        }
        .tab[aria-selected='true'] {
            color: rgb(var(--hot));
        }
        .tab::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: -1px;
            height: 2px;
            background: rgb(var(--hot));
            transform: scaleX(0);
            transition: transform 0.35s var(--lm-ease);
        }
        .tab[aria-selected='true']::after {
            transform: scaleX(1);
        }
        .dot {
            position: relative;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #3ddc84;
        }
        .dot::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: #3ddc84;
            animation: breathe 1.8s ease-out infinite;
        }
        @keyframes breathe {
            from { transform: scale(1); opacity: 0.7; }
            to { transform: scale(2.8); opacity: 0; }
        }
        ul {
            flex: 0 1 auto;
            min-height: 0;
            overflow: hidden;
        }
        ul.earned {
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            scrollbar-color: var(--lm-stroke) transparent;
        }
        li {
            display: grid;
            grid-template-rows: 1fr;
        }
        li.new {
            animation: open 0.55s var(--lm-ease) both;
        }
        @keyframes open {
            from { grid-template-rows: 0fr; }
        }
        .row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
            align-items: center;
            gap: 8px;
            min-height: 0;
            overflow: hidden;
            padding: 0 12px 0 18px;
            box-shadow: inset 0 -1px 0 var(--lm-line);
        }
        .cell {
            padding: 11px 0;
        }
        li.new .row {
            animation: lit 2.6s ease-out both;
        }
        li.new .cell,
        li.new .replay {
            animation: slide 0.6s var(--lm-ease) 0.2s both;
        }
        @keyframes slide {
            from { transform: translateX(28px); opacity: 0; }
        }
        @keyframes lit {
            0%, 20% {
                background: rgba(var(--hot), 0.16);
                box-shadow: inset 3px 0 0 rgb(var(--hot)), inset 0 -1px 0 var(--lm-line);
            }
            100% {
                background: transparent;
                box-shadow: inset 3px 0 0 transparent, inset 0 -1px 0 var(--lm-line);
            }
        }
        .player {
            display: flex;
            align-items: center;
            gap: 7px;
            min-width: 0;
            color: inherit;
        }
        .player.right {
            flex-direction: row-reverse;
            text-align: right;
        }
        .ins {
            flex: none;
            width: 22px;
            height: 22px;
            background-image: url(${unsafeCSS(INSIGNIA)});
            background-size: 600% 600%;
            background-repeat: no-repeat;
        }
        .text {
            flex: 1;
            min-width: 0;
        }
        .name {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 14px;
            font-weight: 400;
            color: var(--lm-text);
        }
        .player:hover .name {
            color: var(--lm-brand);
        }
        .id {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--lm-brand);
            font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
            font-size: 11px;
        }
        .win {
            display: inline-block;
            margin: 0 4px;
            padding: 0 4px;
            border-radius: 3px;
            background: rgba(var(--lm-brand-rgb), 0.16);
            color: var(--lm-brand);
            font-family: inherit;
            font-size: 9px;
            font-weight: 500;
            line-height: 14px;
            vertical-align: 1px;
        }
        .vs {
            display: grid;
            justify-items: center;
            gap: 2px;
        }
        .vs b {
            color: rgb(var(--hot));
            font-size: 11px;
            font-weight: 500;
            text-transform: uppercase;
        }
        .vs time {
            color: var(--lm-text-2);
            font-size: 10px;
            white-space: nowrap;
        }
        .replay {
            display: grid;
            place-items: center;
            width: 30px;
            height: 30px;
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
        .row.won {
            grid-template-columns: minmax(0, 1fr);
        }
        .what {
            display: grid;
            gap: 3px;
            min-width: 0;
        }
        .line {
            display: flex;
            align-items: baseline;
            gap: 8px;
            min-width: 0;
        }
        .kind {
            flex: none;
            font-size: 10px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .title {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--lm-text);
            font-size: 14px;
            font-weight: 400;
        }
        .title small {
            color: var(--lm-text-2);
            font-size: 12px;
        }
        .by {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--lm-text-2);
            font-size: 12px;
        }
        .by a {
            color: var(--lm-text);
        }
        .by a:hover {
            color: var(--lm-brand);
        }
        .by .id {
            display: inline;
            margin-left: 5px;
        }
        .empty {
            padding: 18px;
            color: var(--lm-text-2);
            font-size: 13px;
        }
        .heading {
            font-family: var(--lm-display);
            color: rgb(var(--hot));
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .go {
            display: flex;
            align-items: center;
            height: 30px;
            margin: 0 -6px 0 auto;
            padding: 0 14px;
            border-radius: 4px;
            background: var(--lm-play);
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            transition: background 0.25s;
        }
        .go:hover {
            background: color-mix(in srgb, var(--lm-play) 82%, #fff);
        }
        :host([short]) ul.brawled:not(.moving) li:nth-child(n + 4),
        :host([short]) ul.brawled li:nth-child(n + 5) {
            display: none;
        }
        @media (max-width: 1199px) {
            ul.brawled:not(.moving) li:nth-child(n + 4),
            ul.brawled li:nth-child(n + 5) {
                display: none;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            li.new,
            li.new .row,
            li.new .cell,
            li.new .replay {
                animation: none;
            }
        }
    `];

    constructor() {
        super();
        this.short = false;
        this.rows = null;
        this.earned = null;
        this.tab = 'brawled';
        this.seenEarned = new Set();
        this.seen = new Set();
        this.queue = [];
        this.last = 0;
        this.lastIn = 0;
    }

    connectedCallback() {
        super.connectedCallback();
        this.onVisible = () => {
            if (document.hidden) {
                this.#stop();
            } else {
                this.#poll();
                this.#pollEarned();
            }
        };
        document.addEventListener('visibilitychange', this.onVisible);
        this.clock = setInterval(() => this.requestUpdate(), 5000);
        this.sizer = new ResizeObserver(() => this.#fit());
        if (this.parentElement) {
            this.sizer.observe(this.parentElement);
            [...this.parentElement.children].filter((box) => box !== this).forEach((box) => this.sizer.observe(box));
        }
        this.#poll();
        this.#pollEarned();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        document.removeEventListener('visibilitychange', this.onVisible);
        clearInterval(this.clock);
        this.sizer.disconnect();
        this.#stop();
    }

    updated() {
        this.#fit();
    }

    get #narrow() {
        return this.short || matchMedia(NARROW).matches;
    }

    #fit() {
        const ul = this.renderRoot.querySelector('ul');
        const head = this.renderRoot.querySelector('.head');
        const row = this.renderRoot.querySelector('li:not(.new)');
        if (!ul || !head) {
            return;
        }
        if (!row) {
            ul.style.maxHeight = '';
            return;
        }
        if (this.#narrow) {
            ul.style.maxHeight = this.tab === 'earned' ? `${3 * row.offsetHeight}px` : '';
            return;
        }
        const rail = this.parentElement;
        const others = [...rail.children].filter((box) => box !== this);
        const gaps = others.length * (parseFloat(getComputedStyle(rail).rowGap) || 0);
        const left = rail.clientHeight - gaps - others.reduce((sum, box) => sum + box.scrollHeight, 0) - head.offsetHeight;
        const fits = Math.max(3, Math.floor(left / row.offsetHeight));
        ul.style.maxHeight = `${fits * row.offsetHeight}px`;
    }

    #stop() {
        clearTimeout(this.pollTimer);
        clearTimeout(this.nextTimer);
        clearTimeout(this.earnedTimer);
        this.nextTimer = null;
    }

    async #pollEarned() {
        if (this.short) {
            return;
        }
        clearTimeout(this.earnedTimer);
        this.earnedTimer = setTimeout(() => this.#pollEarned(), EARNED_POLL_MS + Math.random() * 10000);
        let list;
        try {
            ({ result: list = [] } = await earned());
        } catch {
            this.earned ??= [];
            return;
        }
        const fresh = list.filter((entry) => !this.seenEarned.has(earnedKey(entry)));
        fresh.forEach((entry) => this.seenEarned.add(earnedKey(entry)));
        if (!this.earned?.length) {
            this.earned = list.slice(0, EARNED).map((entry) => ({ entry }));
            return;
        }
        [...fresh].reverse().forEach((entry, i) => {
            setTimeout(() => {
                this.earned = [{ entry, isNew: true }, ...this.earned].slice(0, EARNED);
                setTimeout(() => {
                    this.earned = this.earned.map((row) => (row.entry === entry ? { entry } : row));
                }, 2700);
            }, i * (GAP_MS + Math.random() * 2000));
        });
    }

    #show(tab) {
        this.tab = tab;
    }

    async #poll() {
        clearTimeout(this.pollTimer);
        this.pollTimer = setTimeout(() => this.#poll(), POLL_MS + Math.random() * 5000);
        let battles;
        try {
            ({ result: battles = [] } = await replays());
        } catch {
            this.rows ??= [];
            return;
        }
        const now = Date.now();
        const fresh = battles.filter((b) => !this.seen.has(b.id)).sort((a, b) => endedAt(a) - endedAt(b));
        fresh.forEach((b) => this.seen.add(b.id));
        if (!this.rows || now - this.last > STALE_MS) {
            const due = fresh.filter((b) => endedAt(b) + LAG_MS <= now);
            this.rows = due.slice(-SHOWN).reverse().map((battle) => ({ battle }));
            this.queue = fresh.filter((b) => endedAt(b) + LAG_MS > now);
        } else {
            this.queue = [...this.queue, ...fresh].slice(-SHOWN);
        }
        this.last = now;
        this.#next();
    }

    #next() {
        clearTimeout(this.nextTimer);
        this.nextTimer = null;
        if (!this.queue.length) {
            return;
        }
        const due = Math.max(endedAt(this.queue[0]) + LAG_MS, this.lastIn + GAP_MS + Math.random() * GAP_MS);
        this.nextTimer = setTimeout(() => {
            this.lastIn = Date.now();
            this.#add(this.queue.shift());
            this.#next();
        }, Math.max(0, due - Date.now()));
    }

    #add(battle) {
        if (this.tab !== 'brawled') {
            this.rows = [{ battle }, ...this.rows].slice(0, SHOWN);
            return;
        }
        const ul = this.renderRoot.querySelector('ul');
        const full = this.rows.length >= (this.#narrow ? 3 : SHOWN);
        if (ul && full) {
            ul.style.height = `${ul.offsetHeight}px`;
            ul.classList.add('moving');
            setTimeout(() => {
                ul.style.height = '';
                ul.classList.remove('moving');
                this.rows = this.rows.slice(0, SHOWN);
            }, 650);
        }
        this.rows = [{ battle, isNew: true }, ...this.rows].slice(0, SHOWN + 1);
        setTimeout(() => {
            this.rows = this.rows.map((row) => (row.battle === battle ? { ...row, isNew: false } : row));
        }, 2700);
    }

    #player({ id, name, winner, stars }, right) {
        const win = winner ? html`<span class="win">WIN</span>` : '';
        const rank = stars == null ? null : insignia(stars);
        return html`
            <a class="cell player ${right ? 'right' : ''}" href=${urls.armory} target="_blank" rel="noopener">
                ${rank ? html`<i class="ins" style=${rank.style} title=${rank.name} aria-label=${rank.name}></i>` : ''}
                <span class="text">
                    <span class="name">${name || ' '}</span>
                    <span class="id">${right ? win : ''}${id}${right ? '' : win}</span>
                </span>
            </a>`;
    }

    #won({ entry, isNew }) {
        const kind = kinds[entry.type === 'boss' && entry.first ? 'first' : entry.type] || kinds.achievement;
        const who = (p) => html`<a href="${urls.armory}/${p.id}" target="_blank" rel="noopener">${p.name || ' '}<span class="id">${p.id}</span></a>`;
        const by = entry.type === 'worldboss'
            ? (entry.top || []).map((p, i) => html`${i ? ', ' : ''}${who(p)}`)
            : who(entry);
        return html`
            <li class=${isNew ? 'new' : ''}>
                <div class="row won">
                    <span class="cell what">
                        <span class="line">
                            <span class="kind" style="color:${kind.color}">${kind.label}</span>
                            <span class="title">${entry.title || 'Legend'}${entry.type === 'boss' && entry.turns ? html` <small>· ${entry.turns} turns</small>` : ''}</span>
                        </span>
                        <span class="by">${by}</span>
                    </span>
                </div>
            </li>`;
    }

    render() {
        const brawled = this.tab === 'brawled';
        const empty = brawled ? this.rows && !this.rows.length : this.earned && !this.earned.length;
        return html`
            <section class="panel" aria-live="polite">
                <header class="head">
                    <i class="dot" aria-hidden="true"></i>
                    ${this.short ? html`<h2 class="heading">Just Brawled</h2><a class="go" href=${urls.play} target="_blank" rel="noopener">Play</a>` : html`
                    <div class="tabs" role="tablist">
                        <button class="tab" role="tab" aria-selected=${brawled ? 'true' : 'false'} @click=${() => this.#show('brawled')}>Just Brawled</button>
                        <button class="tab" role="tab" aria-selected=${brawled ? 'false' : 'true'} @click=${() => this.#show('earned')}>Just Earned</button>
                    </div>`}
                </header>
                ${empty ? html`<p class="empty">${brawled ? 'The arena is quiet.' : 'Nothing earned yet.'}</p>` : ''}
                ${brawled ? '' : html`
                    <ul class="earned">
                        ${repeat(this.earned ?? [], (row) => earnedKey(row.entry), (row) => this.#won(row))}
                    </ul>`}
                <ul class="brawled" ?hidden=${!brawled}>
                    ${repeat(this.rows ?? [], (row) => row.battle.id, ({ battle, isNew }) => {
                        const [a, b] = battle.players;
                        return html`
                            <li class=${isNew ? 'new' : ''}>
                                <div class="row">
                                    ${this.#player(a, false)}
                                    <span class="cell vs"><b>vs</b><time>${ago(endedAt(battle))}</time></span>
                                    ${this.#player(b, true)}
                                    <a class="replay" href=${replayUrl(battle.id)} target="_blank" rel="noopener"
                                        aria-label="Watch ${a.name} vs ${b.name}" title="Watch replay">${icons.play(13)}</a>
                                </div>
                            </li>`;
                    })}
                </ul>
                <slot></slot>
            </section>`;
    }
}

customElements.define('lm-feed', LmFeed);
