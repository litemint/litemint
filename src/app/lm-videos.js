/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { social } from '@/ui/social.js';
import { content } from '@/data/api.js';
import { back } from '@/ui/back.js';
import { dismissable } from '@/ui/dismiss.js';
import '@/ui/lm-swiper.js';

const views = (n) => `${new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)} views`;

const CHANNEL = 'https://www.youtube.com/@litemint?sub_confirmation=1';

class LmVideos extends LitElement {
    static properties = {
        channel: { type: Boolean, reflect: true },
        latest: { attribute: false },
        videos: { state: true },
        playing: { state: true },
        index: { state: true },
        loaded: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
            container-type: inline-size;
            padding: var(--lm-section, 40px) 0 0;
            --gap: 12px;
            --cw: min(100cqw - 2 * var(--lm-gutter), var(--lm-max));
        }
        .rail {
            --vw: 78cqw;
        }
        .under {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            margin-top: var(--lm-space, 20px);
        }
        .dots {
            display: flex;
            gap: 6px;
        }
        .dots button {
            width: 22px;
            height: 4px;
            padding: 0;
            border: 0;
            border-radius: 2px;
            background: var(--lm-line-strong);
            cursor: pointer;
            transition: width 0.45s var(--lm-ease), background 0.3s;
        }
        .dots button[aria-selected='true'] {
            width: 46px;
            background: var(--lm-brand);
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
            transition: color 0.25s, box-shadow 0.25s, opacity 0.25s;
        }
        .arrow:hover:not(:disabled) {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .arrow:disabled {
            opacity: 0.35;
            cursor: default;
        }
        lm-swiper {
            --inset: max(var(--lm-gutter), calc((100% - var(--lm-max)) / 2));
            overflow: clip visible;
            cursor: grab;
        }
        .video {
            display: grid;
            gap: 10px;
            width: var(--vw);
            padding: 0;
            border: 0;
            background: none;
            color: var(--lm-text);
            font: inherit;
            text-align: left;
            cursor: inherit;
        }
        .thumb {
            position: relative;
            aspect-ratio: 16 / 9;
            border-radius: var(--lm-radius);
            background: var(--lm-bg-deep);
            overflow: hidden;
            isolation: isolate;
        }
        .thumb::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: inherit;
            box-shadow: inset 0 0 0 1px var(--lm-line);
            pointer-events: none;
            transition: box-shadow 0.3s var(--lm-ease);
        }
        .thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            -webkit-user-drag: none;
            transition: transform 0.6s var(--lm-ease);
        }
        .play {
            position: absolute;
            inset: 0;
            display: grid;
            place-items: center;
            background: rgba(0, 0, 0, 0.12);
            transition: background 0.25s;
        }
        .play span {
            display: grid;
            place-items: center;
            width: 58px;
            height: 40px;
            border-radius: 10px;
            background: var(--lm-youtube);
            color: #fff;
            transition: transform 0.25s var(--lm-ease);
        }
        .views {
            position: absolute;
            left: 10px;
            top: 10px;
            padding: 5px 10px;
            border-radius: 4px;
            background: var(--lm-youtube);
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
            color: #fff;
            font-size: 14px;
            font-weight: 800;
            letter-spacing: 0.02em;
        }
        @media (hover: hover) {
            .video:hover .thumb::after {
                box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            }
            .video:hover .thumb img {
                transform: scale(1.04);
            }
            .video:hover .play {
                background: rgba(0, 0, 0, 0.3);
            }
            .video:hover .play span {
                transform: scale(1.08);
            }
        }
        .title {
            font-size: 14px;
            font-weight: 400;
            line-height: 1.35;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .caption {
            margin-top: -6px;
            color: var(--lm-text-3);
            font-size: 13px;
        }
        @container (min-width: 720px) {
            .rail {
                --vw: calc((var(--cw) - var(--gap)) / 2);
            }
        }
        @container (min-width: 1040px) {
            .rail {
                --vw: calc((var(--cw) - 2 * var(--gap)) / 3);
            }
        }
        @media (max-width: 720px) {
            .arrow {
                display: none;
            }
        }
        :host([channel]) .under {
            flex-wrap: wrap;
            justify-content: space-between;
        }
        .pager {
            display: flex;
            align-items: center;
            gap: 14px;
        }
        .channel {
            display: flex;
            align-items: center;
            gap: 12px;
            font-family: var(--lm-display);
            font-size: 17px;
            font-weight: 600;
            white-space: nowrap;
            transition: color 0.25s;
        }
        .channel:hover {
            color: var(--lm-brand);
        }
        .channel svg {
            flex: none;
            color: var(--lm-youtube);
        }
        .channel span {
            display: flex;
            align-items: center;
            height: 34px;
            margin-left: 4px;
            padding: 0 16px;
            border-radius: 4px;
            background: var(--lm-youtube);
            color: #fff;
            font-family: var(--lm-font);
            font-size: 14px;
        }
        @container (min-width: 720px) {
            :host([channel]) .rail {
                --vw: calc((var(--cw) - 2 * var(--gap)) / 3);
            }
        }
        @container (max-width: 560px) {
            :host([channel]) .under {
                flex-direction: column-reverse;
            }
            .channel {
                justify-content: space-between;
                font-size: 15px;
                width: 100%;
            }
            .channel span {
                margin-left: auto;
            }
        }
        @container (max-width: 320px) {
            .channel {
                gap: 8px;
                font-size: 12px;
            }
            .channel span {
                margin-left: 0;
                padding: 0 10px;
            }
        }
        .ghosts {
            display: flex;
            gap: var(--gap);
            padding-left: max(var(--lm-gutter), calc((100% - var(--lm-max)) / 2));
            overflow: hidden;
        }
        .ghosts .video {
            flex: none;
            cursor: default;
        }
        .ghost {
            background: linear-gradient(90deg, var(--lm-surface) 25%, var(--lm-surface-2) 50%, var(--lm-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.4s infinite;
        }
        .title .ghost {
            display: inline-block;
            width: 70%;
            height: 10px;
            border-radius: 3px;
            vertical-align: middle;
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
        @container (min-width: 1040px) {
            .under.skel {
                display: none;
            }
        }
        @media (max-width: 720px) {
            .under.skel {
                height: 4px;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .ghost {
                animation: none;
            }
        }
        .lightbox {
            position: fixed;
            inset: 0;
            z-index: 100;
            display: grid;
            place-items: center;
            padding: var(--lm-gutter);
            isolation: isolate;
            animation: fade 0.2s;
        }
        .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background: rgba(0, 0, 0, 0.88);
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
        }
        @keyframes fade {
            from { opacity: 0; }
        }
        .lightbox iframe {
            width: min(1200px, 100%);
            aspect-ratio: 16 / 9;
            border: 0;
            border-radius: var(--lm-radius);
            box-shadow: var(--lm-shadow);
        }
        .close {
            position: absolute;
            top: calc(16px + var(--lm-safe-top));
            right: 16px;
            display: grid;
            place-items: center;
            width: 44px;
            height: 44px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            cursor: pointer;
        }
    `];

    constructor() {
        super();
        this.channel = false;
        this.latest = [];
        this.videos = [];
        this.playing = null;
        this.index = 0;
        this.loaded = false;
        this.onKey = (e) => { if (e.key === 'Escape') this.playing = null; };
    }

    connectedCallback() {
        super.connectedCallback();
        document.addEventListener('keydown', this.onKey);
        content().then((data) => { this.videos = [...data?.videos ?? [], ...(this.channel && (data?.latest ?? this.latest)) || []]; }).catch(() => {}).finally(() => { this.loaded = true; });
    }

    disconnectedCallback() {
        document.removeEventListener('keydown', this.onKey);
        super.disconnectedCallback();
    }

    firstUpdated() {
        dismissable(this, {
            area: () => this.renderRoot.querySelector('.lightbox'),
            sheet: () => this.renderRoot.querySelector('.lightbox iframe'),
            scrim: () => this.renderRoot.querySelector('.shade'),
            enabled: () => !!this.playing,
            dismiss: () => { this.playing = null; }
        });
    }

    updated(changed) {
        if (!changed.has('playing')) {
            return;
        }
        if (this.playing && !this.unback) {
            this.unback = back(() => { this.unback = null; this.playing = null; });
        } else if (!this.playing && this.unback) {
            this.unback();
            this.unback = null;
        }
    }

    #ghosts() {
        return html`
            <div class="rail">
                <div class="ghosts" aria-hidden="true">
                    ${[0, 1, 2].map(() => html`
                        <div class="video">
                            <div class="thumb ghost"></div>
                            <span class="title"><i class="ghost"></i></span>
                        </div>`)}
                </div>
            </div>
            ${this.channel ? html`<div class="under">${this.#channel()}</div>` : html`<div class="under skel" aria-hidden="true"><i></i></div>`}`;
    }

    #channel() {
        return html`<a class="channel" href=${CHANNEL} target="_blank" rel="noopener">${social('YouTube', 30)}youtube.com/litemint<span>Subscribe</span></a>`;
    }

    get #swiper() {
        return this.renderRoot.querySelector('lm-swiper');
    }

    #pages() {
        const stops = this.#swiper?.stops ?? [];
        return stops.filter((stop, i) => i === 0 || stop !== stops[i - 1]).length;
    }

    render() {
        if (!this.loaded) {
            return this.#ghosts();
        }
        if (!this.videos.length) {
            return this.channel ? html`<div class="under">${this.#channel()}</div>` : html``;
        }
        const current = this.videos.find((v) => v.id === this.playing);
        const pages = this.#pages();
        const page = Math.min(this.index, pages - 1);
        return html`
            <div class="rail">
            <lm-swiper tabindex="0" @layout=${() => this.requestUpdate()} @change=${(e) => { this.index = e.detail; }}>
                ${this.videos.map((v) => html`
                    <button class="video" @click=${() => { this.playing = v.id; }}>
                        <div class="thumb">
                            <img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt="" draggable="false" loading="lazy"
                                @error=${(e) => { e.target.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; }}>
                            <div class="play"><span>${icons.play(22)}</span></div>
                            ${v.views != null ? html`<span class="views">${views(v.views)}</span>` : ''}
                        </div>
                        <span class="title" title=${v.title ?? ''}>${v.title ?? ''}</span>
                        ${v.caption ? html`<span class="caption">${v.caption}</span>` : ''}
                    </button>`)}
            </lm-swiper>
            </div>
            ${pages > 1 || this.channel ? html`
                <div class="under">
                    ${this.channel ? this.#channel() : ''}
                    ${pages > 1 ? html`<div class="pager">
                    <button class="arrow" aria-label="Previous" ?disabled=${page === 0} @click=${() => this.#swiper.go(page - 1)}>${icons.left(18)}</button>
                    <div class="dots" role="tablist">
                        ${Array.from({ length: pages }, (_, i) => html`
                            <button role="tab" aria-label="Page ${i + 1}" aria-selected=${i === page ? 'true' : 'false'} @click=${() => this.#swiper.go(i)}></button>`)}
                    </div>
                    <button class="arrow" aria-label="Next" ?disabled=${page === pages - 1} @click=${() => this.#swiper.go(page + 1)}>${icons.right(18)}</button>
                    </div>` : ''}
                </div>` : ''}
            ${this.playing ? html`
                <div class="lightbox" @click=${() => { this.playing = null; }}>
                    <div class="shade"></div>
                    <button class="close" aria-label="Close">${icons.close(22)}</button>
                    <iframe src="https://www.youtube.com/embed/${this.playing}?autoplay=1&rel=0&playsinline=1" title=${current?.title ?? 'Video'}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
                </div>` : ''}
        `;
    }
}

customElements.define('lm-videos', LmVideos);
