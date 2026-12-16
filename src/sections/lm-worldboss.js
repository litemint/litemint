/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons, feature } from '@/ui/styles.js';
import { worldBoss, urls } from '@/data/api.js';

const REFRESH_MS = 60000;
const whole = (n) => new Intl.NumberFormat('en').format(Math.round(n));
const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export class LmWorldBoss extends LitElement {
    static properties = {
        boss: { state: true }
    };

    static styles = [reset, buttons, feature, css`
        :host {
            container-type: inline-size;
        }
        .kicker {
            color: var(--lm-live);
        }
        .hp {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 100%;
        }
        .hp-head {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            font-weight: 600;
        }
        .hp-head span:last-child {
            color: var(--lm-text-2);
            font-variant-numeric: tabular-nums;
        }
        .bar {
            height: 10px;
            border-radius: 5px;
            background: rgba(255, 255, 255, 0.08);
            overflow: hidden;
        }
        .bar span {
            display: block;
            height: 100%;
            border-radius: inherit;
            background: linear-gradient(90deg, #ff2d4a, #ff7a3d);
            box-shadow: 0 0 18px rgba(255, 59, 85, 0.6);
            transition: width 1s var(--lm-ease);
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
            width: 100%;
        }
        @container (max-width: 380px) {
            .stats {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .stats .pool {
                display: none;
            }
        }
        .stat {
            padding: 10px 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: 0 0 0 1px var(--lm-line) inset;
        }
        .stat b {
            display: block;
            font-size: 20px;
            font-variant-numeric: tabular-nums;
        }
        .stat span {
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 400;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .top {
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .top a {
            color: var(--lm-text);
            font-weight: 600;
        }
        .top a:hover {
            color: var(--lm-brand);
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        this.load();
        this.timer = setInterval(() => this.load(), REFRESH_MS);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearInterval(this.timer);
    }

    load() {
        worldBoss().then((boss) => { this.boss = boss; }).catch(() => {});
    }

    render() {
        const boss = this.boss;
        if (!boss?.id) {
            return html`<div class="box"></div>`;
        }
        const hp = Math.max(0, boss.hp);
        const defeated = hp <= 0;
        const top = (boss.board ?? []).slice(0, 3);
        return html`
            <div class="box">
                <img class="bg" src=${boss.banner} alt="" loading="lazy">
                <div class="info">
                    <p class="kicker"><span class="badge ${defeated ? '' : 'live'}">${defeated ? 'Defeated' : 'Live'}</span>${boss.subtitle}</p>
                    <h2 class="name">${boss.name}</h2>
                    <p class="lore">${boss.lore}</p>
                    <div class="hp">
                        <div class="hp-head"><span>Health</span><span>${whole(hp)} / ${whole(boss.maxHp)}</span></div>
                        <div class="bar"><span style="width:${boss.maxHp ? (hp / boss.maxHp) * 100 : 0}%"></span></div>
                    </div>
                    <div class="stats">
                        <div class="stat"><b>${whole(boss.brawlers)}</b><span>Brawlers</span></div>
                        <div class="stat"><b>${compact(boss.deaths)}</b><span>Deaths</span></div>
                        <div class="stat pool"><b>${compact(boss.pot)}</b><span>CREDIT pool</span></div>
                    </div>
                    ${top.length ? html`
                        <p class="top">Top damage:
                            ${top.map((p, i) => html`<a href="${urls.armory}/${p.id}" target="_blank" rel="noopener">${p.name}</a>${i < top.length - 1 ? ' · ' : ''}`)}
                        </p>` : ''}
                    <div class="actions">
                        <a class="btn" href=${urls.play} target="_blank" rel="noopener">Join the fight</a>
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('lm-worldboss', LmWorldBoss);
