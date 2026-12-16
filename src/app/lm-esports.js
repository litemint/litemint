/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, unsafeCSS } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { social } from '@/ui/social.js';
import { urls, discord, hallOfLegends } from '@/data/api.js';
import { list, stateLabel, prizeChip } from '@/ui/tournament.js';
import { RANKS, INSIGNIA } from './lm-feed.js';

const FAME = 10;
const whole = new Intl.NumberFormat('en');
const DAY_MS = 24 * 60 * 60 * 1000;
const places = { winner: 'Champion', finalists: 'Finalist', third: 'Third place', participants: 'Participants' };

let cardbacks;
const loadCardbacks = () => (cardbacks ??= import(/* @vite-ignore */ `${urls.static}/lib/cyberbrawl-cardback.js`).catch(() => null));

let data = {};
let loading = null;
export const preloadEsports = () => (loading ??= Promise.all([
    list(),
    hallOfLegends(),
    discord().catch(() => null),
    loadCardbacks()
]).then(([all, { board = [], players: named = {} }, community, lib]) => {
    const fame = board.slice(0, FAME).map((row) => ({ ...row, ...named[row.id], rank: row.rank, legend: true }));
    const players = [...all.flatMap((t) => [t.winner, t.finalist, t.third]), ...fame].filter((p) => p?.back != null);
    const backs = lib ? Object.fromEntries(players.map((p) => [p.back, lib.spriteStyle(lib.backIcon(p.back), 3)])) : {};
    all.forEach((t) => {
        const poster = new Image();
        poster.src = t.cover;
        poster.decode?.().catch(() => {});
    });
    data = { all, fame, community: community ?? data.community, backs };
    return data;
}).catch(() => {
    loading = null;
    return { all: data.all ?? [] };
}));

const countdown = (seconds) => {
    const left = seconds * 1000 - Date.now();
    if (left <= 0) {
        return '';
    }
    const days = Math.floor(left / DAY_MS);
    const hours = Math.floor((left % DAY_MS) / 3600000);
    return days ? `Starts in ${days}d ${hours}h` : `Starts in ${hours}h`;
};

class LmEsports extends LitElement {
    static properties = {
        all: { state: true },
        fame: { state: true },
        community: { state: true },
        backs: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
            padding: var(--lm-section, 40px) var(--lm-gutter) calc(64px + var(--lm-safe-bottom));
        }
        .wrap {
            max-width: var(--lm-max);
            margin: 0 auto;
        }
        h2 {
            margin: var(--lm-section, 40px) 0 var(--lm-space, 20px);
            font-family: var(--lm-display);
            font-size: 19.5px;
            font-weight: 700;
            letter-spacing: 0.048em;
            text-transform: uppercase;
        }
        .box {
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
        }
        .kicker {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px 10px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
        }
        .kicker .state {
            color: var(--lm-brand);
        }
        .kicker .title {
            color: rgb(255, 70, 90);
        }
        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--lm-brand);
            animation: blink 1.6s infinite;
        }
        @keyframes blink {
            50% { opacity: 0.35; }
        }
        a.name {
            color: var(--lm-text);
            font-weight: 600;
        }
        a.name:hover {
            color: var(--lm-brand);
        }
        .ins {
            flex: none;
            width: 22px;
            height: 22px;
            background-image: url(${unsafeCSS(INSIGNIA)});
            background-size: 600% 600%;
            background-repeat: no-repeat;
        }
        .back {
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 8px;
            background-color: rgba(0, 0, 0, 0.45);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            overflow: hidden;
        }
        .back span {
            display: block;
            width: 100%;
            height: 100%;
            transform: scale(1.4);
        }

        .top {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(280px, 30%);
            gap: var(--lm-space, 20px);
        }
        .next {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            min-height: clamp(300px, 34vw, 380px);
            border-radius: var(--lm-radius);
            background: var(--lm-bg-deep);
            box-shadow: 0 0 0 1px var(--lm-line-strong);
            overflow: hidden;
            isolation: isolate;
        }
        .next .poster {
            position: absolute;
            top: 0;
            right: 0;
            z-index: -2;
            height: 100%;
            width: auto;
            max-width: none;
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 26%);
            mask-image: linear-gradient(90deg, transparent, #000 26%);
        }
        .next .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
                linear-gradient(90deg, rgba(var(--lm-deep-rgb), 0.95) 0%, rgba(var(--lm-deep-rgb), 0.7) 34%, rgba(var(--lm-deep-rgb), 0) 64%),
                linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.7) 0%, rgba(var(--lm-deep-rgb), 0) 40%);
        }
        .next .content {
            display: grid;
            gap: 8px;
            max-width: min(520px, 100%);
            padding: clamp(20px, 3vw, 36px);
        }
        .next h1 {
            font-family: var(--lm-display);
            font-size: clamp(30px, 4.6vw, 50px);
            font-weight: 700;
            line-height: 0.95;
            text-transform: uppercase;
        }
        .when {
            display: flex;
            flex-wrap: wrap;
            gap: 4px 14px;
            color: var(--lm-text-2);
            font-size: 15px;
        }
        .when b {
            color: var(--lm-text);
            font-weight: 600;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 6px;
        }
        .actions .btn {
            background: rgba(var(--lm-bg-rgb), 0.55);
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .community {
            display: flex;
            flex-direction: column;
            gap: var(--lm-space, 20px);
            padding: 24px;
        }
        .community .head {
            display: flex;
            align-items: center;
            gap: 12px;
            font-family: var(--lm-display);
            font-size: 18px;
            font-weight: 700;
            letter-spacing: 0.04em;
            text-transform: uppercase;
        }
        .community .head svg {
            color: #5865f2;
        }
        .community p {
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.5;
        }
        .counts {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .count {
            padding: 10px 12px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .count b {
            display: flex;
            align-items: center;
            gap: 8px;
            font-family: var(--lm-display);
            font-size: 22px;
            font-variant-numeric: tabular-nums;
        }
        .count.online b::before {
            content: '';
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--lm-new);
        }
        .count span {
            color: var(--lm-text-3);
            font-size: 11px;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .community .btn {
            margin-top: auto;
        }

        .last {
            display: grid;
            grid-template-columns: minmax(0, 40%) minmax(0, 1fr);
            overflow: hidden;
        }
        .last .art {
            display: block;
            width: 100%;
            height: 100%;
            min-height: 260px;
            object-fit: cover;
            object-position: center top;
        }
        .last .body {
            display: grid;
            align-content: start;
            gap: 16px;
            padding: 24px;
        }
        .last .heading {
            display: grid;
            gap: 8px;
        }
        .last h3 {
            font-family: var(--lm-display);
            font-size: 30px;
            font-weight: 700;
            line-height: 1;
            text-transform: uppercase;
        }
        .meta {
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .podium {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
        }
        .place {
            display: grid;
            gap: 10px;
            padding: 12px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .place.first {
            box-shadow: inset 0 0 0 1px rgba(244, 197, 66, 0.5);
        }
        .place small {
            display: flex;
            align-items: center;
            gap: 6px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .place.first small {
            color: var(--lm-gold);
        }
        .who {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }
        .who .text {
            display: grid;
            min-width: 0;
        }
        .who .text a, .who .text span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .who .rank {
            display: flex;
            align-items: center;
            gap: 4px;
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .who .rank .ins {
            width: 18px;
            height: 18px;
        }
        .prizes {
            display: grid;
            gap: 6px;
        }
        .prizes li {
            display: grid;
            grid-template-columns: 110px minmax(0, 1fr);
            gap: 12px;
            font-size: 14px;
        }
        .prizes li span {
            color: var(--lm-text-3);
        }
        .prizes li b {
            font-weight: 500;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }
        th {
            padding: 12px 16px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-align: right;
            text-transform: uppercase;
        }
        th:nth-child(-n+2) {
            text-align: left;
        }
        td {
            padding: 10px 16px;
            box-shadow: inset 0 1px 0 var(--lm-line);
            text-align: right;
            font-variant-numeric: tabular-nums;
        }
        td.pos {
            width: 44px;
            color: var(--lm-text-3);
            text-align: left;
        }
        td.player {
            width: 100%;
            max-width: 0;
            text-align: left;
        }
        td.titles {
            color: var(--lm-gold);
            font-weight: 700;
        }
        td.rating {
            font-weight: 600;
        }
        .up {
            color: var(--lm-new);
        }
        .down {
            color: rgb(255, 70, 90);
        }
        .level {
            color: var(--lm-text-3);
        }

        .tiles {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 12px;
        }
        .tile {
            display: flex;
            flex-direction: column;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
            color: inherit;
            overflow: hidden;
            transition: transform 0.35s var(--lm-ease), box-shadow 0.35s var(--lm-ease);
        }
        .tile:hover {
            transform: translateY(-3px);
            box-shadow: 0 0 0 1px var(--lm-brand);
        }
        .tile img {
            width: 100%;
            aspect-ratio: 16 / 9;
            object-fit: cover;
            object-position: center top;
        }
        .tile .tbody {
            display: grid;
            gap: 4px;
            padding: 12px 14px 14px;
        }
        .tile small {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .tile b {
            font-family: var(--lm-display);
            font-size: 17px;
            text-transform: uppercase;
        }
        .tile .champ {
            display: flex;
            align-items: center;
            gap: 6px;
            color: var(--lm-gold);
            font-size: 14px;
            font-weight: 600;
        }
        .tile .champ span {
            color: var(--lm-text);
        }
        .tile .badge {
            justify-self: start;
        }

        @media (max-width: 900px) {
            .top, .last {
                grid-template-columns: minmax(0, 1fr);
            }
            .last .art {
                min-height: 0;
                aspect-ratio: 16 / 9;
            }
        }
        @media (max-width: 720px) {
            .next .poster {
                left: 50%;
                right: auto;
                transform: translateX(-50%);
                -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
                mask-image: linear-gradient(180deg, #000 55%, transparent);
            }
            .next .shade {
                background: linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.98) 0%, rgba(var(--lm-deep-rgb), 0.85) 38%, rgba(var(--lm-deep-rgb), 0) 70%);
            }
            .podium {
                grid-template-columns: minmax(0, 1fr);
            }
            thead {
                display: none;
            }
            tr {
                display: grid;
                grid-template-columns: 30px repeat(4, minmax(0, 1fr));
                padding: 12px 14px 12px 6px;
                box-shadow: inset 0 1px 0 var(--lm-line);
            }
            tbody tr:first-child {
                box-shadow: none;
            }
            td {
                padding: 0;
                box-shadow: none;
                text-align: left;
            }
            td.pos {
                grid-row: span 2;
                width: auto;
                padding: 10px 0 0 8px;
            }
            td.player {
                grid-column: 2 / -1;
                width: auto;
                max-width: none;
                margin-bottom: 8px;
            }
            td[data-label]::before {
                content: attr(data-label);
                display: block;
                color: var(--lm-text-3);
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.1em;
                text-transform: uppercase;
            }
            td.pos {
                width: 28px;
            }
            .last .body, .community {
                padding: 18px;
            }
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        Object.assign(this, data);
        loading = null;
        preloadEsports().then((value) => Object.assign(this, value));
        this.clock = setInterval(() => this.requestUpdate(), 60000);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearInterval(this.clock);
    }

    #back(id) {
        const style = this.backs?.[id];
        return html`<span class="back">${style ? html`<span style=${style}></span>` : ''}</span>`;
    }

    #who(p) {
        const rank = p.legend ? 'Legend' : p.rank;
        const i = RANKS.indexOf(rank);
        return html`
            <div class="who">
                ${this.#back(p.back)}
                <div class="text">
                    <a class="name" href="${urls.armory}/${p.id}" target="_blank" rel="noopener">${p.name}</a>
                    ${rank ? html`<span class="rank">${i >= 0 ? html`<i class="ins" style="background-position: ${(i % 5) * 20}% ${Math.floor(i / 5) * 20}%"></i>` : ''}${rank}</span>` : ''}
                </div>
            </div>`;
    }

    #next(t) {
        const soon = countdown(t.time);
        return html`
            <div class="next">
                <img class="poster" src=${t.cover} alt="">
                <div class="shade"></div>
                <div class="content">
                    <p class="kicker">
                        ${t.state !== 'closed' ? html`<i class="dot"></i>` : ''}
                        <span class="state">${stateLabel[t.state] ?? 'Completed'}</span>
                        <span class="title">Season ${t.season} ${t.subtitle}</span>
                        ${prizeChip(t)}
                    </p>
                    <h1>${t.title}</h1>
                    ${soon ? html`<p class="when"><b>${soon}</b></p>` : ''}
                    <div class="actions">
                        ${t.state === 'registering' ? html`<a class="btn primary" href=${urls.discord} target="_blank" rel="noopener">${social('Discord')} Register on Discord</a>` : ''}
                        <a class="btn" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">Battle Nexus</a>
                    </div>
                </div>
            </div>`;
    }

    #community() {
        const d = this.community;
        const n = (value) => (value != null ? whole.format(value) : '…');
        return html`
            <div class="box community">
                <div class="head">${social('Discord', 26)} Discord</div>
                <p>Register for tournaments on our Discord and meet the Cyberbrawl community.</p>
                <div class="counts">
                    <div class="count online"><b>${n(d?.approximate_presence_count)}</b><span>Online</span></div>
                    <div class="count"><b>${n(d?.approximate_member_count)}</b><span>Members</span></div>
                </div>
                <a class="btn" href=${urls.discord} target="_blank" rel="noopener">Join the Discord</a>
            </div>`;
    }

    #last(t) {
        const podium = [['first', 'Champion', t.winner], ['', 'Finalist', t.finalist], ['', 'Third', t.third]].filter(([, , p]) => p);
        const prizes = (t.prizes ?? []).filter((p) => p.text);
        return html`
            <h2>Last tournament</h2>
            <div class="box last">
                <img class="art" src=${t.cover} alt="" loading="lazy">
                <div class="body">
                    <div class="heading">
                        <p class="kicker"><span class="title">Season ${t.season} ${t.subtitle}</span></p>
                        <h3>${t.title}</h3>
                        <p class="meta">${t.players} players · ${t.rounds} rounds</p>
                    </div>
                    <div class="podium">
                        ${podium.map(([cls, label, p]) => html`
                            <div class="place ${cls}">
                                <small>${cls ? icons.trophy(14) : ''}${label}</small>
                                ${this.#who(p)}
                            </div>`)}
                    </div>
                    ${prizes.length ? html`
                        <ul class="prizes">
                            ${prizes.map((p) => html`<li><span>${places[p.place] ?? p.place}</span><b>${p.text}</b></li>`)}
                        </ul>` : ''}
                    <div class="actions">
                        ${t.video ? html`<a class="btn primary" href=${t.video} target="_blank" rel="noopener">${icons.play(14)} Watch the final</a>` : ''}
                        <a class="btn" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">Bracket</a>
                    </div>
                </div>
            </div>`;
    }

    #move(move) {
        if (move == null) {
            return html`<span class="up">New</span>`;
        }
        return move > 0 ? html`<span class="up">▲ ${move}</span>` : move < 0 ? html`<span class="down">▼ ${-move}</span>` : html`<span class="level">–</span>`;
    }

    #fame() {
        if (!this.fame?.length) {
            return '';
        }
        return html`
            <h2>Hall of Legends</h2>
            <div class="box">
                <table>
                    <thead><tr><th>#</th><th>Player</th><th>Rating</th><th>Crowns</th><th>Best</th><th>Move</th></tr></thead>
                    <tbody>
                        ${this.fame.map((p) => html`
                            <tr>
                                <td class="pos">${p.rank}</td>
                                <td class="player">${this.#who(p)}</td>
                                <td class="rating" data-label="Rating">${p.rating}</td>
                                <td class="titles" data-label="Crowns">${p.crowns}</td>
                                <td data-label="Best">#${p.best}</td>
                                <td data-label="Move">${this.#move(p.move)}</td>
                            </tr>`)}
                    </tbody>
                </table>
            </div>`;
    }

    #past(closed) {
        return html`
            <h2>All tournaments</h2>
            <div class="tiles">
                ${closed.map((t) => html`
                    <a class="tile" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">
                        <img src=${t.cover} alt="" loading="lazy">
                        <div class="tbody">
                            <small>Season ${t.season} · ${t.players} players</small>
                            <b>${t.title}</b>
                            ${t.winner ? html`<p class="champ">${icons.trophy(14)}<span>${t.winner.name}</span></p>` : ''}
                        </div>
                    </a>`)}
            </div>`;
    }

    render() {
        const all = this.all ?? [];
        const open = all.filter((t) => t.state !== 'closed').sort((a, b) => a.time - b.time);
        const closed = all.filter((t) => t.state === 'closed').sort((a, b) => b.time - a.time);
        const next = open[0];
        return html`
            <div class="wrap">
                <div class="top">
                    ${next ? this.#next(next) : closed[0] ? this.#next(closed[0]) : html`<div class="next"></div>`}
                    ${this.#community()}
                </div>
                ${next && closed[0] ? this.#last(closed[0]) : ''}
                ${this.#fame()}
                ${closed.length ? this.#past(closed) : ''}
            </div>`;
    }
}

customElements.define('lm-esports', LmEsports);
