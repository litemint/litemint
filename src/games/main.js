/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, unsafeCSS } from 'lit';
import '@/ui/tokens.css';
import './arena.css';
import { reset, buttons } from '@/ui/styles.js';
import { asset } from '@/ui/asset.js';
import { store, storeStyles } from '@/ui/stores.js';
import { games } from '@/data/products.js';
import { urls } from '@/data/api.js';
import '@/app/lm-videos.js';
import '@/app/lm-feed.js';
import '@/app/lm-boss.js';
import '@/site/lm-footer.js';
import './lm-discord.js';
import './lm-play.js';
import './lm-stack.js';
import './lm-product.js';
import '@/sections/lm-media.js';
import '@/sections/lm-awards.js';

const cyberbrawl = games.find((game) => game.id === 'cyberbrawl');

// Shown until the hub sends the channel's latest upload.
const latest = [{ id: 'GTw9rpHwpCY', title: 'Reflx — Prediction Tournaments. Built on Stellar' }];

class LmGames extends LitElement {
    static styles = [reset, buttons, storeStyles, css`
        :host {
            position: relative;
            isolation: isolate;
            min-height: 100vh;
            --lm-space: 20px;
            --lm-section: clamp(28px, 4vw, 40px);
        }
        lm-feed, lm-discord, lm-boss, lm-play, lm-product, lm-awards {
            position: relative;
        }
        lm-feed::after, lm-discord::after, lm-boss::after, lm-play::after, lm-product::after, lm-awards::after {
            --tick: linear-gradient(var(--lm-brand), var(--lm-brand));
            content: '';
            position: absolute;
            inset: -1px;
            background:
                var(--tick) 0 0 / 16px 2px, var(--tick) 0 0 / 2px 16px,
                var(--tick) 100% 0 / 16px 2px, var(--tick) 100% 0 / 2px 16px,
                var(--tick) 0 100% / 16px 2px, var(--tick) 0 100% / 2px 16px,
                var(--tick) 100% 100% / 16px 2px, var(--tick) 100% 100% / 2px 16px;
            background-repeat: no-repeat;
            pointer-events: none;
        }
        lm-boss[hidden] {
            display: none;
        }
        .backdrop {
            position: fixed;
            inset: 0;
            z-index: -1;
            background: url(${unsafeCSS(asset('games/stim-trials.webp'))}) 50% 0 / cover no-repeat;
            opacity: 0.1;
            pointer-events: none;
        }
        .top {
            position: sticky;
            top: 0;
            z-index: 30;
            padding: 0 var(--lm-gutter);
            background: rgba(var(--lm-bg-rgb), 0.55);
            backdrop-filter: blur(24px) saturate(1.8);
            -webkit-backdrop-filter: blur(24px) saturate(1.8);
            box-shadow: 0 1px 0 var(--lm-line);
        }
        .bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            max-width: calc(var(--lm-max) - 2 * var(--lm-gutter));
            height: 64px;
            margin: 0 auto;
        }
        .brand {
            display: grid;
            gap: 6px;
        }
        .brand img {
            width: 140px;
            height: auto;
        }
        .brand span {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--lm-brand);
            font-family: var(--lm-display);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.4em;
            line-height: 1;
        }
        .brand span::before, .brand span::after {
            content: '';
            flex: 1;
            height: 2px;
            background: currentColor;
        }
        .brand span::after {
            margin-left: -0.4em;
        }
        .top .btn {
            padding: 0 16px;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: var(--lm-section);
            max-width: var(--lm-max);
            margin: 0 auto;
            padding: var(--lm-section) var(--lm-gutter) 0;
        }
        .lead {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: 1fr auto;
            gap: var(--lm-space);
            min-width: 0;
        }
        .pair {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: var(--lm-space);
        }
        .wide, lm-media, lm-awards {
            grid-column: 1 / -1;
            min-width: 0;
        }
        lm-media, lm-awards {
            --lm-gutter: 0px;
            --lm-section-top: 0px;
        }
        lm-media {
            margin-top: var(--lm-space);
        }
        lm-videos {
            --lm-gutter: 0px;
            --lm-section: 0px;
        }
        .rail {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            align-content: start;
            gap: var(--lm-space);
        }
        .stores {
            max-width: none;
            padding: 10px 12px;
        }
        .store {
            height: 40px;
        }
        @media (max-width: 640px) {
            main {
                gap: var(--lm-space);
            }
            .lead, .pair {
                display: contents;
            }
        }
        @media (max-width: 480px) {
            .brand img {
                width: 124px;
            }
            .top .btn {
                padding: 0 12px;
                font-size: 12px;
                letter-spacing: 0.03em;
            }
        }
        @media (max-width: 350px) {
            .top .btn {
                padding: 0 8px;
                font-size: 11px;
                letter-spacing: 0;
            }
        }
        @media (min-width: 1200px) {
            main {
                grid-template-columns: minmax(0, 1fr) 340px;
                gap: var(--lm-space);
            }
        }
    `];

    render() {
        return html`
            <div class="backdrop"></div>
            <header class="top">
                <div class="bar">
                    <a class="brand" href="/" aria-label="Litemint Games"><img src=${asset('brand/litemint-games.svg')} alt="" width="140" height="20"><span>GAMES</span></a>
                    <a class="btn btn-sm" href="${urls.site}/#get-app">Get Litemint App</a>
                </div>
            </header>
            <main>
                <div class="lead">
                    <div class="pair">
                        <lm-play></lm-play>
                        <lm-product product="reflx"></lm-product>
                    </div>
                    <lm-videos channel .latest=${latest}></lm-videos>
                </div>
                <aside class="rail">
                    <lm-discord></lm-discord>
                    <lm-feed short>
                        <div class="stores">${Object.entries(cyberbrawl.stores).map(([key, url]) => store(key, url))}</div>
                    </lm-feed>
                    <lm-boss></lm-boss>
                </aside>
                <div class="pair wide">
                    <lm-product product="xray"></lm-product>
                    <lm-stack></lm-stack>
                </div>
                <lm-media show="news"></lm-media>
                <lm-awards slim></lm-awards>
            </main>
            <lm-footer base=${urls.site} logo="brand/litemint-games.svg"></lm-footer>
        `;
    }
}

customElements.define('lm-games', LmGames);
