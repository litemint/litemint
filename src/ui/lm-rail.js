/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout } from './styles.js';
import { icons } from './icons.js';

export class LmRail extends LitElement {
    static properties = {
        heading: { type: String },
        sub: { type: String },
        atStart: { state: true },
        atEnd: { state: true }
    };

    static styles = [reset, layout, css`
        .section-head {
            flex-wrap: wrap;
        }
        .head-side {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .arrows {
            display: flex;
            gap: 4px;
        }
        .arrow {
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            border-radius: 4px;
            border: 0;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            cursor: pointer;
            transition: color 0.25s, background 0.25s, box-shadow 0.25s, opacity 0.2s;
        }
        .arrow:hover:not(:disabled) {
            color: var(--lm-brand);
            background: var(--lm-ctl-hover);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .arrow:disabled {
            opacity: 0.3;
            cursor: default;
        }
        .track {
            display: flex;
            gap: var(--rail-gap, var(--lm-gap));
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            scroll-behavior: smooth;
            scrollbar-width: none;
            padding: 6px 0 24px;
            margin: -6px 0 -24px;
        }
        .track::-webkit-scrollbar {
            display: none;
        }
        slot:not([name])::slotted(*) {
            flex: 0 0 var(--rail-item, calc((100% - 3 * var(--rail-gap, var(--lm-gap))) / 4));
            scroll-snap-align: start;
            min-width: 0;
        }
        @media (max-width: 1100px) {
            slot:not([name])::slotted(*) {
                flex-basis: var(--rail-item-md, calc((100% - 2 * var(--rail-gap, var(--lm-gap))) / 3));
            }
        }
        @media (max-width: 760px) {
            slot:not([name])::slotted(*) {
                flex-basis: var(--rail-item-sm, 78%);
            }
        }
    `];

    constructor() {
        super();
        this.atStart = true;
        this.atEnd = false;
    }

    get track() {
        return this.renderRoot.querySelector('.track');
    }

    firstUpdated() {
        this.observe();
    }

    connectedCallback() {
        super.connectedCallback();
        if (this.hasUpdated) {
            this.observe();
        }
    }

    observe() {
        this.observer = new ResizeObserver(() => this.measure());
        this.observer.observe(this.track);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this.observer?.disconnect();
        this.observer = null;
    }

    measure() {
        const { scrollLeft, scrollWidth, clientWidth } = this.track;
        this.atStart = scrollLeft <= 2;
        this.atEnd = scrollLeft + clientWidth >= scrollWidth - 2;
    }

    scrollPage(direction) {
        this.track.scrollBy({ left: direction * this.track.clientWidth * 0.9 });
    }

    render() {
        return html`
            ${this.heading ? html`<div class="section-head">
                <div>
                    <h2 class="section-title">${this.heading}</h2>
                    ${this.sub ? html`<p class="section-sub">${this.sub}</p>` : html`<slot name="sub"></slot>`}
                </div>
                <div class="head-side">
                    <slot name="action"></slot>
                    <div class="arrows">
                        <button class="arrow" aria-label="Previous" ?disabled=${this.atStart} @click=${() => this.scrollPage(-1)}>${icons.left()}</button>
                        <button class="arrow" aria-label="Next" ?disabled=${this.atEnd} @click=${() => this.scrollPage(1)}>${icons.right()}</button>
                    </div>
                </div>
            </div>` : ''}
            <div class="track" @scroll=${this.measure}>
                <slot @slotchange=${this.measure}></slot>
            </div>
        `;
    }
}

customElements.define('lm-rail', LmRail);
