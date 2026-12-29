/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout, buttons, tiles } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { content } from '@/data/api.js';
import { blogs } from '@/data/products.js';
import '@/ui/lm-rail.js';

const views = (n) => `${new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)} views`;
const date = (value) => new Date(`${value}T00:00:00`).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' });

export class LmMedia extends LitElement {
    static properties = {
        show: { type: String },
        articles: { state: true },
        videos: { state: true },
        playing: { state: true }
    };

    static styles = [reset, layout, buttons, tiles, css`
        :host([show='videos']) .section {
            padding-top: var(--lm-gap);
        }
        .blog {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: var(--lm-brand);
        }
        .blog:hover {
            color: var(--lm-text);
        }
        button.tile {
            width: 100%;
            padding: 0;
            border: 0;
            text-align: left;
            cursor: pointer;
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
            width: 68px;
            height: 48px;
            border-radius: 12px;
            background: var(--lm-youtube);
            color: #fff;
        }
        .play span {
            transition: transform 0.25s var(--lm-ease), background 0.25s;
        }
        .tile:hover .play {
            background: rgba(0, 0, 0, 0.3);
        }
        .tile:hover .play span {
            transform: scale(1.08);
        }
        .badge.views {
            background: var(--lm-youtube);
            color: #fff;
            box-shadow: none;
        }
        .lightbox {
            position: fixed;
            inset: 0;
            z-index: 100;
            display: grid;
            place-items: center;
            padding: var(--lm-gutter);
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(6px);
            animation: fade 0.2s;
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
            top: 16px;
            right: 16px;
            display: grid;
            place-items: center;
            width: 48px;
            height: 48px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            cursor: pointer;
            transition: color 0.25s, background 0.25s, box-shadow 0.25s;
        }
        .close:hover {
            color: var(--lm-brand);
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
    `];

    constructor() {
        super();
        this.articles = [];
        this.videos = [];
        this.playing = null;
        this.onKey = (e) => { if (e.key === 'Escape') this.playing = null; };
    }

    connectedCallback() {
        super.connectedCallback();
        document.addEventListener('keydown', this.onKey);
        content().then((data) => {
            this.articles = data.articles ?? [];
            this.videos = data.videos ?? [];
        }).catch(() => {});
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        document.removeEventListener('keydown', this.onKey);
    }

    newsRail() {
        return html`
            <lm-rail heading="News & Blog">
                <p slot="sub" class="section-sub"><a class="blog" href=${blogs[0].url} target="_blank" rel="noopener">${blogs[0].name} ${icons.external(14)}</a></p>
                ${this.articles.map((a) => html`
                    <a class="tile" href=${a.url} target="_blank" rel="noopener">
                        <div class="tile-media"><img src=${a.image} alt="" loading="lazy"></div>
                        <div class="tile-body">
                            <p class="tile-kicker">${a.source}</p>
                            <h3 class="tile-title">${a.title}</h3>
                            ${a.date ? html`<p class="tile-sub">${date(a.date)}</p>` : ''}
                        </div>
                    </a>`)}
            </lm-rail>`;
    }

    videoRail() {
        return html`
            <lm-rail style="--rail-item: calc((100% - 2 * var(--lm-gap)) / 3)">
                ${this.videos.map((v) => html`
                    <button class="tile" @click=${() => { this.playing = v.id; }}>
                        <div class="tile-media">
                            <img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt="" loading="lazy"
                                @error=${(e) => { e.target.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; }}>
                            <div class="play"><span>${icons.play(26)}</span></div>
                            ${v.views != null ? html`<div class="chips"><span class="badge views">${views(v.views)}</span></div>` : ''}
                        </div>
                        <div class="tile-body">
                            <h3 class="tile-title">${v.title ?? ''}</h3>
                            ${v.caption ? html`<p class="tile-sub">${v.caption}</p>` : ''}
                        </div>
                    </button>`)}
            </lm-rail>`;
    }

    render() {
        const current = this.videos.find((v) => v.id === this.playing);
        return html`
            <section class="section wrap" id=${this.show}>
                ${this.show === 'videos' ? this.videoRail() : this.newsRail()}
            </section>
            ${this.playing ? html`
                <div class="lightbox" @click=${() => { this.playing = null; }}>
                    <button class="close" aria-label="Close">${icons.close(24)}</button>
                    <iframe src="https://www.youtube.com/embed/${this.playing}?autoplay=1&rel=0" title=${current?.title ?? 'Video'}
                        allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
                </div>` : ''}
        `;
    }
}

customElements.define('lm-media', LmMedia);
