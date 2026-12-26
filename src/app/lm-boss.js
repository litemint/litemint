/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { worldBoss, urls } from '@/data/api.js';

const POLL_MS = 20000;
const TWEEN_MS = 1400;

const whole = (n) => new Intl.NumberFormat('en').format(Math.round(n));

export class LmBoss extends LitElement {
    static properties = {
        boss: { state: true },
        shown: { state: true },
        bumped: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
        }
        .panel {
            position: relative;
            overflow: hidden;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line), 0 12px 32px rgba(0, 0, 0, 0.4);
        }
        .inner {
            position: relative;
            display: grid;
            gap: 14px;
            padding: 16px 18px 18px;
        }
        .head {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .icon {
            flex: none;
            width: 48px;
            height: 48px;
            object-fit: contain;
        }
        .kicker {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .status {
            color: var(--lm-brand);
        }
        .title {
            color: rgb(255, 70, 90);
        }
        .dot {
            position: relative;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--lm-brand);
        }
        .dot::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: var(--lm-brand);
            animation: breathe 1.8s ease-out infinite;
        }
        @keyframes breathe {
            from { transform: scale(1); opacity: 0.7; }
            to { transform: scale(2.8); opacity: 0; }
        }
        .name {
            margin-top: 4px;
            font-family: var(--lm-display);
            font-size: 20px;
            font-weight: 700;
            letter-spacing: 0.02em;
            line-height: 1.1;
            text-transform: uppercase;
        }
        .hp {
            display: grid;
            gap: 7px;
        }
        .hp-head {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            color: var(--lm-text-2);
            font-size: 12px;
            font-variant-numeric: tabular-nums;
        }
        .hp-head b {
            color: var(--lm-text);
            font-weight: 500;
        }
        .bar {
            height: 8px;
            overflow: hidden;
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.08);
        }
        .bar span {
            display: block;
            height: 100%;
            border-radius: inherit;
            background: var(--lm-live);
            box-shadow: 0 0 14px rgba(255, 59, 85, 0.6);
            transition: width 1.4s var(--lm-ease);
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
        }
        .stat {
            display: grid;
            gap: 2px;
            min-width: 0;
            padding: 8px 10px;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .stat b {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--lm-text);
            font-size: 15px;
            font-weight: 500;
            font-variant-numeric: tabular-nums;
            transition: color 0.6s;
        }
        .stat b.up {
            color: var(--lm-live);
            transition: none;
        }
        .stat small {
            color: var(--lm-text-2);
            font-size: 10px;
            letter-spacing: 0.06em;
            text-transform: uppercase;
        }
        .final {
            color: var(--lm-text-2);
            font-size: 13px;
        }
        .final b {
            color: var(--lm-text);
            font-weight: 500;
        }
        .btn {
            width: 100%;
        }
    `];

    constructor() {
        super();
        this.boss = null;
        this.shown = null;
        this.bumped = {};
    }

    connectedCallback() {
        super.connectedCallback();
        this.onVisible = () => {
            if (!document.hidden) {
                this.#poll();
            }
        };
        document.addEventListener('visibilitychange', this.onVisible);
        this.#poll();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        document.removeEventListener('visibilitychange', this.onVisible);
        clearTimeout(this.pollTimer);
        cancelAnimationFrame(this.frame);
    }

    async #poll() {
        clearTimeout(this.pollTimer);
        this.pollTimer = setTimeout(() => {
            if (!document.hidden) {
                this.#poll();
            }
        }, POLL_MS + Math.random() * 5000);
        let boss;
        try {
            boss = await worldBoss();
        } catch {
            return;
        }
        if (!boss?.id) {
            this.boss = null;
            return;
        }
        const next = { hp: Math.max(0, boss.hp), brawlers: boss.brawlers || 0, deaths: boss.deaths || 0 };
        if (!this.shown || this.boss?.id !== boss.id) {
            this.shown = next;
        } else {
            this.#tween(this.shown, next);
        }
        this.boss = boss;
    }

    #tween(from, to) {
        cancelAnimationFrame(this.frame);
        const start = performance.now();
        const bumped = {};
        for (const key of ['brawlers', 'deaths']) {
            bumped[key] = to[key] > from[key];
        }
        this.bumped = bumped;
        setTimeout(() => { this.bumped = {}; }, 300);
        const step = (now) => {
            const t = Math.min(1, (now - start) / TWEEN_MS);
            const ease = 1 - (1 - t) ** 3;
            this.shown = Object.fromEntries(Object.keys(to).map((key) => [key, from[key] + (to[key] - from[key]) * ease]));
            if (t < 1) {
                this.frame = requestAnimationFrame(step);
            }
        };
        this.frame = requestAnimationFrame(step);
    }

    willUpdate() {
        this.hidden = !this.boss;
    }

    render() {
        const boss = this.boss;
        if (!boss) {
            return '';
        }
        const { hp, brawlers, deaths } = this.shown;
        const down = boss.hp <= 0;
        return html`
            <section class="panel">
                <div class="inner">
                    <div class="head">
                        <img class="icon" src=${boss.icon} alt="">
                        <div>
                            <p class="kicker">${down ? '' : html`<i class="dot" aria-hidden="true"></i>`}<span class="status">${down ? 'Defeated' : 'Live'}</span><span class="title">${boss.subtitle}</span></p>
                            <h2 class="name">${boss.name}</h2>
                        </div>
                    </div>
                    <div class="hp">
                        <div class="hp-head"><span>Health</span><span><b>${whole(hp)}</b> / ${whole(boss.maxHp)}</span></div>
                        <div class="bar"><span style="width:${boss.maxHp ? (hp / boss.maxHp) * 100 : 0}%"></span></div>
                    </div>
                    <div class="stats">
                        <div class="stat"><b class=${this.bumped.brawlers ? 'up' : ''}>${whole(brawlers)}</b><small>Brawlers</small></div>
                        <div class="stat"><b class=${this.bumped.deaths ? 'up' : ''}>${whole(deaths)}</b><small>Deaths</small></div>
                        <div class="stat"><b>${whole(boss.pot)}</b><small>CREDIT pool</small></div>
                    </div>
                    ${down && boss.end?.name ? html`<p class="final">Final blow: <b>${boss.end.name}</b></p>` : ''}
                    ${down ? '' : html`<a class="btn btn-sm" href=${urls.play} target="_blank" rel="noopener">Join the fight</a>`}
                </div>
            </section>`;
    }
}

customElements.define('lm-boss', LmBoss);
