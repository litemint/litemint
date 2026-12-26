/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { asset } from '@/ui/asset.js';
import { store, storeStyles } from '@/ui/stores.js';
import { chips } from './chips.js';
import { games } from '@/data/products.js';
import { events, content, stats, posterUrl, cleanPosterUrl } from '@/data/api.js';

const cyberbrawl = games.find((game) => game.id === 'cyberbrawl');

class LmPlay extends LitElement {
    static properties = {
        event: { state: true },
        players: { state: true }
    };

    static styles = [reset, buttons, storeStyles, chips, css`
        .card {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            height: 100%;
            min-height: 340px;
            padding: 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            overflow: hidden;
            isolation: isolate;
            container-type: inline-size;
        }
        .card::after {
            content: '';
            position: absolute;
            inset: 0;
            box-shadow: inset 0 0 0 1px var(--lm-line);
            pointer-events: none;
        }
        .poster {
            position: absolute;
            inset: -8% 0 auto;
            z-index: -2;
            width: 100%;
            height: 92%;
            object-fit: cover;
        }
        .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background: linear-gradient(0deg, var(--lm-surface) 24%, color-mix(in srgb, var(--lm-surface) 60%, transparent) 46%, transparent 78%);
        }
        .event {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-shadow: 0 0 10px var(--lm-surface), 0 1px 3px var(--lm-surface);
            text-transform: uppercase;
        }
        h2 {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 6px;
            font-family: var(--lm-display);
            font-size: min(26px, 8.4cqw);
            font-weight: 700;
            line-height: 1.1;
            text-transform: uppercase;
        }
        h2 img {
            width: 32px;
            height: 32px;
        }
        .desc {
            margin-top: 6px;
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.45;
        }
        .btn {
            width: 100%;
            height: 46px;
            margin-top: 14px;
            background: var(--lm-play);
            box-shadow: none;
            color: #fff;
        }
        .btn:hover {
            background: color-mix(in srgb, var(--lm-play) 82%, #fff);
            box-shadow: none;
            color: #fff;
        }
        .stores {
            max-width: none;
            margin-top: 10px;
        }
        .store {
            flex: 1 1 0;
            height: 42px;
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        stats().then((data) => { this.players = data.players?.total; }).catch(() => {});
        // The event the app features first.
        Promise.allSettled([events(), content()]).then(([live, curated]) => {
            const list = (live.value?.list ?? []).filter((event) => event?.title && event.cover);
            const pinned = curated.value?.hero?.pinned ?? [];
            this.event = pinned.map((id) => list.find((event) => event.id === id)).find(Boolean) ?? list[0];
        });
    }

    #fallback(e) {
        const url = posterUrl(this.event.cover);
        if (e.target.src !== url) {
            e.target.src = url;
        }
    }

    render() {
        const { event } = this;
        return html`
            <article class="card">
                ${event ? html`<img class="poster" src=${cleanPosterUrl(event.cover)} alt="" @error=${this.#fallback}>` : ''}
                <div class="shade"></div>
                <div class="chips">
                    <span class="chip">${glyph('swords', 15)}PvP</span>
                    ${this.players ? html`<span class="chip">${icons.user(15)}${this.players.toLocaleString('en-US')} <small>players</small></span>` : ''}
                </div>
                ${event ? html`<p class="event" style="color:${event.titleColor ?? 'var(--lm-brand)'}">${event.title}</p>` : ''}
                <h2><img src=${asset('games/cyberbrawl-mark.png')} alt="">${cyberbrawl.name}</h2>
                <p class="desc">Enter the arena. Ranked seasons, world bosses, tournaments.</p>
                <a class="btn" href=${cyberbrawl.url} target="_blank" rel="noopener">${icons.play(16)} Play now</a>
                <div class="stores">${Object.entries(cyberbrawl.stores).map(([key, url]) => store(key, url))}</div>
            </article>`;
    }
}

customElements.define('lm-play', LmPlay);
