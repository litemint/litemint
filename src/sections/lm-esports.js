/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout, buttons, tiles, feature } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { urls } from '@/data/api.js';
import { stateLabel, prizeChip, list } from '@/ui/tournament.js';
import '@/ui/lm-rail.js';

export class LmTournament extends LitElement {
    static properties = {
        next: { state: true },
        last: { state: true }
    };

    static styles = [reset, buttons, feature, css`
        .kicker {
            color: var(--lm-violet);
        }
        .facts {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
            width: 100%;
        }
        .fact {
            padding: 10px 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: 0 0 0 1px var(--lm-line) inset;
        }
        .fact b {
            display: block;
            font-size: 18px;
        }
        .fact span {
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 400;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .champion {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .champion svg {
            color: var(--lm-gold);
        }
        .champion a {
            color: var(--lm-text);
            font-weight: 600;
        }
        .champion a:hover {
            color: var(--lm-brand);
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        list().then((all) => {
            this.next = all.filter((t) => t.state !== 'closed').sort((a, b) => a.time - b.time)[0] ?? null;
            this.last = all.filter((t) => t.state === 'closed').sort((a, b) => b.time - a.time)[0] ?? null;
        }).catch(() => {});
    }

    render() {
        const t = this.next ?? this.last;
        if (!t) {
            return html`<div class="box"></div>`;
        }
        const open = t.state !== 'closed';
        const champion = this.last?.winner;
        return html`
            <div class="box">
                <img class="bg" src=${t.cover} alt="" loading="lazy">
                <div class="info">
                    <p class="kicker"><span class="badge ${open ? 'live' : ''}">${stateLabel[t.state] ?? 'Completed'}</span>${prizeChip(t)}Battle Nexus</p>
                    <h2 class="name">${t.title}</h2>
                    ${t.notes ? html`<p class="lore">${t.notes}</p>` : ''}
                    ${t.prizes?.[0]?.text ? html`<p class="lore">${t.prizes[0].text}</p>` : ''}
                    <div class="facts">
                        <div class="fact"><b>${t.players || 'Open'}</b><span>${t.players ? 'Players' : 'Seats'}</span></div>
                    </div>
                    ${champion ? html`
                        <p class="champion">${icons.trophy(16)} Reigning champion:
                            <a href="${urls.armory}/${champion.id}" target="_blank" rel="noopener">${champion.name}</a></p>` : ''}
                    <div class="actions">
                        ${t.state === 'registering' ? html`<a class="btn" href=${urls.discord} target="_blank" rel="noopener">Enroll on Discord</a>` : ''}
                        <a class="btn" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">Battle Nexus</a>
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('lm-tournament', LmTournament);

export class LmNexus extends LitElement {
    static properties = {
        past: { state: true }
    };

    static styles = [reset, layout, buttons, tiles, css`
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
        .tile-media {
            aspect-ratio: 4 / 1.15;
        }
        .tile-media img {
            object-position: center top;
        }
    `];

    constructor() {
        super();
        this.past = [];
    }

    connectedCallback() {
        super.connectedCallback();
        list().then((all) => {
            const open = all.filter((t) => t.state !== 'closed').sort((a, b) => a.time - b.time);
            const closed = all.filter((t) => t.state === 'closed').sort((a, b) => b.time - a.time);
            this.past = [...open, ...closed];
        }).catch(() => {});
    }

    render() {
        return html`
            <section class="section wrap" id="esports">
                <lm-rail heading="Battle Nexus" sub="Every Cyberbrawl tournament, its bracket and its champions.">
                    <a slot="action" class="more" href=${urls.nexus} target="_blank" rel="noopener">See all ${icons.right(16)}</a>
                    ${this.past.map((t) => html`
                        <a class="tile" href="${urls.nexus}/${t.id}" target="_blank" rel="noopener">
                            <div class="tile-media">
                                <img src=${t.cover} alt="" loading="lazy">
                                <div class="chips">
                                    <span class="badge ${t.state === 'closed' ? '' : 'live'}">${stateLabel[t.state] ?? 'Completed'}</span>
                                    ${prizeChip(t)}
                                </div>
                            </div>
                            <div class="tile-body">
                                <p class="tile-kicker">${t.state === 'closed' ? `Season ${t.season} · ${t.players} players` : t.subtitle}</p>
                                <h3 class="tile-title">${t.title}</h3>
                                ${t.winner ? html`<p class="winner">${icons.trophy(16)}<span>${t.winner.name}</span></p>` : ''}
                            </div>
                        </a>`)}
                </lm-rail>
            </section>
        `;
    }
}

customElements.define('lm-nexus', LmNexus);
