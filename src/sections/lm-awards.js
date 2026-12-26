/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout } from '@/ui/styles.js';
import { asset } from '@/ui/asset.js';
import { content } from '@/data/api.js';

const local = (path) => (path?.startsWith('/') ? asset(path) : path);

export class LmAwards extends LitElement {
    static properties = {
        slim: { type: Boolean, reflect: true },
        awards: { state: true }
    };

    static styles = [reset, layout, css`
        .board {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 1px;
            border: 1px solid var(--lm-line);
            border-radius: var(--lm-radius-lg);
            background: var(--lm-line);
            overflow: hidden;
        }
        .award {
            position: relative;
            display: flex;
            flex-direction: column;
            gap: 6px;
            min-height: 180px;
            padding: clamp(16px, 2vw, 28px);
            background: var(--lm-bg);
            container-type: inline-size;
            transition: background 0.2s;
        }
        .award::after {
            content: '';
            position: absolute;
            inset: 0;
            box-shadow: inset 0 0 0 1px transparent;
            pointer-events: none;
            transition: box-shadow 0.25s;
        }
        .award:first-child::after {
            border-radius: var(--lm-radius-lg) 0 0 var(--lm-radius-lg);
        }
        .award:last-child::after {
            border-radius: 0 var(--lm-radius-lg) var(--lm-radius-lg) 0;
        }
        .award:hover {
            background: #0b131b;
        }
        .award:hover::after {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .kicker {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .title {
            font-family: var(--lm-display);
            font-size: clamp(12px, 15cqw, 26px);
            font-weight: 700;
            line-height: 1.05;
            white-space: nowrap;
            text-transform: uppercase;
        }
        .award:hover .title {
            color: var(--lm-brand);
        }
        .detail {
            color: var(--lm-text-2);
            font-size: 14px;
            font-weight: 300;
        }
        .logos {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px 18px;
            min-height: 44px;
            margin-top: auto;
            padding-top: 20px;
            box-sizing: content-box;
        }
        .logo {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #fff;
            font-size: 14px;
            font-weight: 600;
            white-space: nowrap;
        }
        .logo img {
            height: var(--h);
            width: auto;
            filter: brightness(0) invert(1);
        }
        @media (max-width: 560px) {
            .logos {
                gap: 8px 12px;
            }
            .logo img {
                height: calc(var(--h) * 0.75);
            }
            .logo span {
                display: none;
            }
        }
        @media (max-width: 1020px) {
            .board {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .award:nth-child(1)::after {
                border-radius: var(--lm-radius-lg) 0 0 0;
            }
            .award:nth-child(2)::after {
                border-radius: 0 var(--lm-radius-lg) 0 0;
            }
            .award:nth-child(3)::after {
                border-radius: 0 0 0 var(--lm-radius-lg);
            }
            .award:nth-child(4)::after {
                border-radius: 0 0 var(--lm-radius-lg) 0;
            }
        }
        :host([slim]) .section-head {
            display: none;
        }
        :host([slim]) .board {
            border-radius: var(--lm-radius);
        }
        :host([slim]) .award {
            gap: 4px;
            min-height: 0;
            padding: 16px 18px;
        }
        :host([slim]) .award::after {
            border-radius: 0;
        }
        :host([slim]) .kicker {
            font-size: 11px;
        }
        :host([slim]) .title {
            font-size: min(18px, 13cqw);
        }
        :host([slim]) .detail {
            font-size: 13px;
        }
        :host([slim]) .logos {
            order: -1;
            min-height: 28px;
            margin: 0 0 8px;
            padding: 0;
        }
        :host([slim]) .logo img {
            height: calc(var(--h) * 0.72);
        }
    `];

    constructor() {
        super();
        this.slim = false;
        this.awards = [];
    }

    connectedCallback() {
        super.connectedCallback();
        content().then((data) => { this.awards = data.awards ?? []; }).catch(() => {});
    }

    render() {
        if (!this.awards.length) {
            return '';
        }
        return html`
            <section class="section wrap" id="awards">
                <div class="section-head"><h2 class="section-title">Awards & Recognition</h2></div>
                <div class="board">
                    ${this.awards.map((a) => html`
                        <a class="award" href=${a.url} target="_blank" rel="noopener">
                            <p class="kicker">${a.kicker}</p>
                            <p class="title">${a.title}</p>
                            ${a.detail ? html`<p class="detail">${a.detail}</p>` : ''}
                            ${a.logos?.length ? html`
                                <div class="logos">
                                    ${a.logos.map((l) => html`
                                        <span class="logo"><img src=${local(l.src)} alt=${l.alt ?? l.name} style="--h:${l.h}px" loading="lazy">${l.name ? html`<span>${l.name}</span>` : ''}</span>`)}
                                </div>` : ''}
                        </a>`)}
                </div>
            </section>
        `;
    }
}

customElements.define('lm-awards', LmAwards);
