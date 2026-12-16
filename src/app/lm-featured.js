/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { asset } from '@/ui/asset.js';
import { events, content, posterUrl, cleanPosterUrl, urls } from '@/data/api.js';
import { session } from './session.js';
import '@/ui/lm-swiper.js';

const SLIDE_MS = 7000;
const EVENTS = 3;
const local = (path) => (path?.startsWith('/') ? asset(path) : path);

const fallbackPoster = (event) => (e) => {
    const fallback = posterUrl(event.cover);
    if (e.target.src !== fallback) {
        e.target.src = fallback;
    }
};

class LmFeatured extends LitElement {
    static properties = {
        slides: { state: true },
        index: { state: true },
        loaded: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
            padding: var(--lm-section, 40px) 0 0;
        }
        lm-swiper {
            overflow: clip visible;
            --inset: max(var(--lm-gutter), calc((100% - var(--lm-max)) / 2));
            --gap: 14px;
            cursor: grab;
        }
        .card {
            position: relative;
            flex: none;
            width: min(88%, 1040px);
            height: clamp(270px, 34vw, 360px);
            border-radius: var(--lm-radius);
            background: var(--lm-bg-deep);
            box-shadow: 0 0 0 1px var(--lm-line);
            overflow: hidden;
            isolation: isolate;
            transition: box-shadow 0.35s var(--lm-ease), opacity 0.5s var(--lm-ease);
            opacity: 0.55;
        }
        .card.current {
            opacity: 1;
            box-shadow: 0 0 0 1px var(--lm-line-strong), 0 24px 60px rgba(0, 0, 0, 0.45);
        }
        .poster {
            position: absolute;
            top: 0;
            right: 0;
            z-index: -2;
            height: 100%;
            width: auto;
            max-width: none;
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 26%);
            mask-image: linear-gradient(90deg, transparent, #000 26%);
            pointer-events: none;
            -webkit-user-drag: none;
        }
        .poster.soft {
            filter: blur(3px) brightness(0.8);
        }
        .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
                linear-gradient(90deg, rgba(var(--lm-deep-rgb), 0.95) 0%, rgba(var(--lm-deep-rgb), 0.7) 34%, rgba(var(--lm-deep-rgb), 0) 64%),
                linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.7) 0%, rgba(var(--lm-deep-rgb), 0) 40%);
        }
        .content {
            position: absolute;
            left: 0;
            bottom: 0;
            display: grid;
            gap: 8px;
            max-width: min(520px, 100%);
            padding: clamp(20px, 3vw, 36px);
        }
        .game {
            display: flex;
            align-items: center;
            gap: 10px;
            font-family: var(--lm-display);
            font-size: 12.5px;
            font-weight: 700;
            letter-spacing: 0.084em;
            text-transform: uppercase;
        }
        .game img {
            width: 30px;
            height: 30px;
            border-radius: 8px;
        }
        .kicker {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
        }
        h2 {
            font-family: var(--lm-display);
            font-size: clamp(26px, 4.6vw, 44.5px);
            font-weight: 700;
            line-height: 0.95;
            text-transform: uppercase;
        }
        .desc {
            display: -webkit-box;
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.5;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
        }
        .actions {
            display: flex;
            gap: 10px;
            margin-top: 6px;
        }
        .actions .btn {
            background: rgba(var(--lm-bg-rgb), 0.55);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }
        .under {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            max-width: var(--lm-max);
            margin: var(--lm-space, 20px) auto 0;
            padding: 0 var(--lm-gutter);
        }
        .dots {
            display: flex;
            gap: 6px;
        }
        .dots button {
            position: relative;
            width: 22px;
            height: 4px;
            padding: 0;
            border: 0;
            border-radius: 2px;
            background: var(--lm-line-strong);
            cursor: pointer;
            overflow: hidden;
            transition: width 0.45s var(--lm-ease), background 0.3s;
        }
        .dots button[aria-selected='true'] {
            width: 46px;
        }
        .dots .fill {
            position: absolute;
            inset: 0;
            background: var(--lm-brand);
            transform-origin: left;
            animation: fill linear both;
        }
        .dots .fill.still {
            animation: none;
        }
        @keyframes fill {
            from { transform: scaleX(0); }
        }
        .arrow {
            display: grid;
            place-items: center;
            width: 34px;
            height: 34px;
            border: 0;
            border-radius: 4px;
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text-2);
            cursor: pointer;
            transition: color 0.25s, box-shadow 0.25s;
        }
        .arrow:hover {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .ghosts {
            display: flex;
            gap: 14px;
            padding-left: max(var(--lm-gutter), calc((100% - var(--lm-max)) / 2));
            overflow: hidden;
        }
        .card.ghost {
            background: linear-gradient(90deg, var(--lm-surface) 25%, var(--lm-surface-2) 50%, var(--lm-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.4s infinite;
        }
        @keyframes shimmer {
            to { background-position: -200% 0; }
        }
        .under.skel {
            height: 34px;
        }
        .under.skel i {
            width: 46px;
            height: 4px;
            border-radius: 2px;
            background: var(--lm-line-strong);
        }
        @media (max-width: 720px) {
            .card {
                width: 88%;
                height: 288px;
            }
            .under.skel {
                height: 4px;
            }
            .poster {
                left: 50%;
                right: auto;
                transform: translateX(-50%);
                -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
                mask-image: linear-gradient(180deg, #000 55%, transparent);
            }
            .shade {
                background: linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.98) 0%, rgba(var(--lm-deep-rgb), 0.85) 38%, rgba(var(--lm-deep-rgb), 0) 70%);
            }
            .arrow {
                display: none;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .card, .dots button {
                transition: none;
            }
            .card.ghost {
                animation: none;
            }
        }
    `];

    constructor() {
        super();
        this.slides = [];
        this.index = 0;
        this.touched = false;
        this.loaded = false;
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
        }).catch((err) => console.error('[Featured]', err)).finally(() => { this.loaded = true; });
    }

    disconnectedCallback() {
        clearTimeout(this.timer);
        super.disconnectedCallback();
    }

    updated() {
        this.#schedule();
    }

    get #swiper() {
        return this.renderRoot.querySelector('lm-swiper');
    }

    go(i) {
        const count = this.slides.length;
        if (count) {
            this.#swiper?.go(((i % count) + count) % count);
        }
    }

    #schedule() {
        clearTimeout(this.timer);
        if (this.touched || this.slides.length < 2) {
            return;
        }
        this.timer = setTimeout(() => this.go(this.index + 1), SLIDE_MS);
    }

    #stop() {
        if (!this.touched) {
            this.touched = true;
            clearTimeout(this.timer);
            this.requestUpdate();
        }
    }

    #actions(event) {
        if (event.kind === 'image') {
            return html`<a class="btn" href=${event.url} target="_blank" rel="noopener">${event.button}</a>`;
        }
        return html`<a class="btn" href=${urls.play} target="_blank" rel="noopener" @click=${(e) => this.#play(e)}>${icons.play(16)} Play now</a>`;
    }

    #play(e) {
        if (session.signedIn) {
            e.preventDefault();
            session.play().catch((err) => console.error('[Play]', err));
        }
    }

    #card(event, i) {
        const color = event.titleColor ?? 'var(--lm-brand)';
        return html`
            <article class="card ${i === this.index ? 'current' : ''}" @click=${(e) => { if (i !== this.index) { e.preventDefault(); this.#stop(); this.go(i); } }}>
                ${event.cover ? html`<img class="poster" src=${cleanPosterUrl(event.cover)} alt="" draggable="false" @error=${fallbackPoster(event)} loading=${i ? 'lazy' : 'eager'}>` : ''}
                ${event.art ? html`<img class="poster" src=${local(event.art)} alt="" draggable="false" loading="lazy">` : ''}
                ${event.kind === 'image' ? html`<img class="poster soft" src=${event.image} alt="" draggable="false" loading="lazy">` : ''}
                <div class="shade"></div>
                <div class="content">
                    ${event.brand === 'litemint'
                        ? html`<div class="game"><img src=${asset('brand/icon-192.png')} alt="">Litemint</div>`
                        : html`<div class="game"><img src=${asset('games/cyberbrawl-icon.png')} alt="">Cyberbrawl</div>`}
                    ${event.subtitle ? html`<p class="kicker" style="color:${color}">${event.subtitle}</p>` : ''}
                    <h2>${event.title}</h2>
                    ${event.desc ? html`<p class="desc">${event.desc}</p>` : ''}
                    <div class="actions">${this.#actions(event)}</div>
                </div>
            </article>`;
    }

    render() {
        if (!this.loaded) {
            return html`
                <div class="ghosts" aria-hidden="true"><div class="card ghost current"></div><div class="card ghost"></div></div>
                <div class="under skel" aria-hidden="true"><i></i></div>`;
        }
        if (!this.slides.length) {
            return html``;
        }
        return html`
            <lm-swiper tabindex="0" aria-roledescription="carousel" @grab=${() => this.#stop()} @change=${(e) => { this.index = e.detail; }}>
                ${this.slides.map((event, i) => this.#card(event, i))}
            </lm-swiper>
            <div class="under">
                <button class="arrow" aria-label="Previous" @click=${() => { this.#stop(); this.go(this.index - 1); }}>${icons.left(18)}</button>
                <div class="dots" role="tablist">
                    ${this.slides.map((event, i) => html`
                        <button role="tab" aria-label=${event.title} aria-selected=${i === this.index ? 'true' : 'false'} @click=${() => { this.#stop(); this.go(i); }}>
                            ${i === this.index ? html`<span class="fill ${this.touched ? 'still' : ''}" style="animation-duration:${SLIDE_MS}ms"></span>` : ''}
                        </button>`)}
                </div>
                <button class="arrow" aria-label="Next" @click=${() => { this.#stop(); this.go(this.index + 1); }}>${icons.right(18)}</button>
            </div>`;
    }
}

customElements.define('lm-featured', LmFeatured);
