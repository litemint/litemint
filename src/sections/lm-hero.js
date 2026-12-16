/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { asset } from '@/ui/asset.js';
import { store, storeStyles } from '@/ui/stores.js';
import { events, content, posterUrl, cleanPosterUrl, urls } from '@/data/api.js';
import { games } from '@/data/products.js';

const SLIDE_MS = 8000;
const EVENTS = 3;

const local = (path) => (path?.startsWith('/') ? asset(path) : path);

const fallbackPoster = (event) => (e) => {
    const fallback = posterUrl(event.cover);
    if (e.target.src !== fallback) {
        e.target.src = fallback;
    }
};

export class LmHero extends LitElement {
    static properties = {
        slides: { state: true },
        index: { state: true },
        paused: { state: true },
        cycle: { state: true }
    };

    static styles = [reset, buttons, storeStyles, css`
        :host {
            position: relative;
            display: block;
            --slide-h: var(--hero-h, clamp(460px, 69vh, 700px));
            overflow: hidden;
            background: var(--lm-bg-deep);
        }
        .viewport {
            position: relative;
            outline: none;
            touch-action: pan-y;
        }
        .track {
            display: flex;
            transition: transform 0.8s var(--lm-ease);
        }
        .slide {
            position: relative;
            display: flex;
            flex: 0 0 100%;
            min-height: var(--slide-h);
            overflow: hidden;
        }
        .poster {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: 72% center;
        }
        .poster.fit {
            left: auto;
            right: max(var(--lm-gutter), calc((100vw - var(--lm-max)) / 2 + var(--lm-gutter)));
            width: auto;
            max-width: none;
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 22%);
            mask-image: linear-gradient(90deg, transparent, #000 22%);
        }
        .poster.soft {
            filter: blur(3px) brightness(0.8);
        }
        .shade {
            position: absolute;
            inset: 0;
            background:
                linear-gradient(180deg, rgba(var(--lm-deep-rgb), 0.75) 0%, rgba(var(--lm-deep-rgb), 0) 22%),
                linear-gradient(90deg, rgba(var(--lm-deep-rgb), 0.94) 0%, rgba(var(--lm-deep-rgb), 0.72) 30%, rgba(var(--lm-deep-rgb), 0) 62%),
                linear-gradient(0deg, var(--lm-bg) 0%, rgba(var(--lm-bg-rgb), 0) 30%);
        }
        .frame {
            position: relative;
            z-index: 2;
            display: flex;
            flex: 1;
            flex-direction: column;
            justify-content: flex-end;
            max-width: var(--lm-max);
            margin: 0 auto;
            padding: calc(var(--lm-header-h) + 40px) 0 clamp(96px, 11vh, 150px);
        }
        .content {
            position: relative;
            margin-left: calc(var(--lm-gutter) + 88px);
            width: min(600px, 70%);
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
        }
        .active .content > * {
            animation: rise 0.8s var(--lm-ease) both;
        }
        .active .content > *:nth-child(2) { animation-delay: 0.06s; }
        .active .content > *:nth-child(3) { animation-delay: 0.12s; }
        .active .content > *:nth-child(4) { animation-delay: 0.18s; }
        .active .content > *:nth-child(5) { animation-delay: 0.24s; }
        .active .content > *:nth-child(6) { animation-delay: 0.3s; }
        @keyframes rise {
            from { opacity: 0; transform: translateY(18px); }
        }
        .game {
            display: flex;
            align-items: center;
            gap: 12px;
            font-family: var(--lm-display);
            font-weight: 700;
            font-size: 16.5px;
            letter-spacing: 0.084em;
            text-transform: uppercase;
        }
        .game img {
            width: 52px;
            height: 52px;
            border-radius: 12px;
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14);
        }
        .kicker {
            font-size: 14px;
            font-weight: 600;
            letter-spacing: 0.16em;
            text-transform: uppercase;
        }
        h2 {
            font-size: clamp(30px, 3.8vw, 52px);
            font-weight: 600;
            line-height: 1;
            letter-spacing: -0.02em;
            text-wrap: balance;
            text-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
        }
        .desc {
            color: var(--lm-text-2);
            font-size: clamp(15px, 1.3vw, 18px);
            font-weight: 300;
            max-width: 520px;
        }
        .actions {
            display: flex;
            align-items: center;
            gap: 14px;
            flex-wrap: wrap;
            margin-top: 10px;
        }
        .stores.mini {
            gap: 8px;
            max-width: calc(2 * 136px + 8px);
        }
        .mini .store {
            flex-basis: 136px;
            height: 36px;
        }
        .nav {
            position: absolute;
            top: 50%;
            display: grid;
            place-items: center;
            width: 56px;
            height: 56px;
            border-radius: 4px;
            border: 0;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            cursor: pointer;
            translate: 0 -50%;
            transition: color 0.25s, background 0.25s, box-shadow 0.25s;
            z-index: 2;
        }
        .nav:hover {
            color: var(--lm-brand);
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .prev {
            left: max(var(--lm-gutter), calc((100vw - var(--lm-max)) / 2 + var(--lm-gutter)));
        }
        .next {
            right: max(var(--lm-gutter), calc((100vw - var(--lm-max)) / 2 + var(--lm-gutter)));
        }
        .foot {
            position: absolute;
            left: 0;
            right: 0;
            bottom: clamp(28px, 5%, 48px);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            z-index: 2;
        }
        .dashes {
            display: flex;
            gap: 8px;
        }
        .dash {
            position: relative;
            width: 48px;
            height: 4px;
            padding: 0;
            border: 0;
            border-radius: 2px;
            overflow: hidden;
            background: rgba(255, 255, 255, 0.22);
            cursor: pointer;
        }
        .dash::before {
            content: '';
            position: absolute;
            inset: -10px 0;
        }
        .fill {
            position: absolute;
            inset: 0;
            background: var(--lm-brand);
            transform-origin: left;
            transform: scaleX(0);
        }
        .dash.done .fill {
            transform: none;
        }
        .dash.current .fill {
            animation: fill linear forwards;
        }
        @keyframes fill {
            to { transform: none; }
        }
        .pause {
            display: grid;
            place-items: center;
            width: 28px;
            height: 28px;
            padding: 0;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            cursor: pointer;
            transition: color 0.25s, background 0.25s, box-shadow 0.25s;
        }
        .pause:hover {
            color: var(--lm-brand);
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        @media (max-width: 760px) {
            :host {
                --slide-h: var(--hero-h-sm, clamp(460px, 72vh, 560px));
            }
            .poster.fit {
                right: 0;
                width: 100%;
                object-position: 62% center;
                -webkit-mask-image: none;
                mask-image: none;
            }
            .shade {
                background:
                    linear-gradient(180deg, rgba(var(--lm-deep-rgb), 0.75) 0%, rgba(var(--lm-deep-rgb), 0) 22%),
                    linear-gradient(0deg, var(--lm-bg) 6%, rgba(var(--lm-deep-rgb), 0.85) 40%, rgba(var(--lm-deep-rgb), 0) 72%);
            }
            .frame {
                padding-bottom: 84px;
            }
            .content {
                margin: 0 var(--lm-gutter);
                width: auto;
            }
            .nav {
                display: none;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .track {
                transition: none;
            }
            .active .content > * {
                animation: none;
            }
        }
    `];

    constructor() {
        super();
        this.slides = [];
        this.index = 0;
        this.paused = false;
        this.cycle = 0;
    }

    connectedCallback() {
        super.connectedCallback();
        Promise.allSettled([events(), content()]).then(([live, curated]) => {
            const list = (live.value?.list ?? []).filter((event) => event?.title && event.cover);
            const hero = curated.value?.hero;
            const pinned = hero?.pinned ?? [];
            const rank = (event) => (pinned.includes(event.id) ? pinned.indexOf(event.id) : pinned.length);
            const slides = [...list].sort((a, b) => rank(a) - rank(b)).slice(0, hero?.events ?? EVENTS);
            const inserts = hero?.inserts ?? [];
            inserts.filter((insert) => insert.at !== 'last').sort((a, b) => a.at - b.at).forEach((insert) => slides.splice(insert.at, 0, insert));
            slides.push(...inserts.filter((insert) => insert.at === 'last'));
            this.slides = slides;
            this.index = 0;
        });
    }

    go(next, manual = true) {
        const count = this.slides.length;
        this.index = ((next % count) + count) % count;
        if (manual) {
            this.cycle++;
        }
    }

    progress() {
        const running = !this.paused;
        return keyed(`${this.index}:${this.cycle}`, html`<span class="fill" @animationend=${() => this.go(this.index + 1, false)}
            style="animation-duration:${SLIDE_MS}ms;animation-play-state:${running ? 'running' : 'paused'}"></span>`);
    }

    pointerDown(e) {
        this.drag = { x: e.clientX, y: e.clientY };
    }

    pointerUp(e) {
        const start = this.drag;
        this.drag = null;
        if (!start) {
            return;
        }
        const dx = e.clientX - start.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
            this.go(this.index + (dx < 0 ? 1 : -1));
        }
    }

    key(e) {
        if (e.key === 'ArrowRight') {
            this.go(this.index + 1);
        }
        if (e.key === 'ArrowLeft') {
            this.go(this.index - 1);
        }
    }

    actions(event, tab) {
        if (event.kind === 'image') {
            return html`<a class="btn" href=${event.url} target="_blank" rel="noopener" tabindex=${tab}>${event.button}</a>`;
        }
        return html`<a class="btn" href=${urls.play} target="_blank" rel="noopener" tabindex=${tab}>Play now</a>`;
    }

    slide(event, i) {
        const active = i === this.index;
        const color = event.titleColor ?? 'var(--lm-brand)';
        return html`
            <article class=${classMap({ slide: true, active, image: event.kind === 'image' })} aria-hidden=${!active}>
                ${event.cover
                    ? html`<img class="poster fit" src=${cleanPosterUrl(event.cover)} alt="" @error=${fallbackPoster(event)}
                        loading=${i ? 'lazy' : 'eager'}>`
                    : ''}
                ${event.art ? html`<img class="poster fit" src=${local(event.art)} alt="" loading="lazy">` : ''}
                ${event.kind === 'image' ? html`
                    <img class="poster fit soft" src=${event.image} alt="" loading="lazy">` : ''}
                <div class="shade"></div>
                <div class="frame">
                    <div class="content">
                        ${event.brand === 'litemint'
                            ? html`<div class="game"><img src=${asset('brand/icon-192.png')} alt="">Litemint</div>`
                            : html`<div class="game"><img src=${asset('games/cyberbrawl-icon.png')} alt="">Cyberbrawl</div>`}
                        ${event.subtitle ? html`<p class="kicker" style="color:${color}">${event.subtitle}</p>` : ''}
                        <h2>${event.title}</h2>
                        ${event.desc ? html`<p class="desc">${event.desc}</p>` : ''}
                        <div class="actions">${this.actions(event, active ? 0 : -1)}</div>
                        ${event.kind ? '' : html`
                            <div class="stores mini">
                                ${store('android', games[0].stores.android, active ? 0 : -1)}
                                ${store('windows', games[0].stores.windows, active ? 0 : -1)}
                            </div>`}
                    </div>
                </div>
            </article>`;
    }

    render() {
        if (!this.slides.length) {
            return html``;
        }
        return html`
            <div class="viewport" tabindex="0" aria-roledescription="carousel" aria-label="Featured"
                @pointerdown=${this.pointerDown} @pointerup=${this.pointerUp} @keydown=${this.key}>
                <div class="track" style="transform:translateX(${-this.index * 100}%)">
                    ${this.slides.map((event, i) => this.slide(event, i))}
                </div>
                <button class="nav prev" aria-label="Previous" @click=${() => this.go(this.index - 1)}>${icons.left(24)}</button>
                <button class="nav next" aria-label="Next" @click=${() => this.go(this.index + 1)}>${icons.right(24)}</button>
            </div>
            <div class="foot">
                <button class="pause" aria-label=${this.paused ? 'Play' : 'Pause'}
                    @click=${() => { this.paused = !this.paused; }}>${this.paused ? icons.play(14) : icons.pause(14)}</button>
                <div class="dashes" role="tablist">
                    ${this.slides.map((event, i) => html`
                        <button role="tab" aria-label=${event.title} aria-selected=${i === this.index}
                            class=${classMap({ dash: true, done: i < this.index, current: i === this.index })}
                            @click=${() => this.go(i)}>
                            ${i === this.index ? this.progress() : html`<span class="fill"></span>`}
                        </button>`)}
                </div>
            </div>
        `;
    }
}

customElements.define('lm-hero', LmHero);
