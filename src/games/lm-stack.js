/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { chips } from './chips.js';
import { originals } from '@/data/originals.js';

const COUNT = originals.length;
const BEHIND = 2;           // Cards peeking out under the top one.
const STIFFNESS = 260;
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 1.04;
const AXIS_LOCK = 7;
const FLICK = 200;          // Release speed (px/s) that throws the card.

const mod = (n) => ((n % COUNT) + COUNT) % COUNT;

// The stack sits at `pos`: card n is on top at n, thrown off to the left past it, and the deck loops.
class LmStack extends LitElement {
    static properties = {
        top: { state: true }
    };

    static styles = [reset, buttons, chips, css`
        :host {
            position: relative;
            min-height: 340px;
        }
        .deck {
            position: absolute;
            inset: 0;
            isolation: isolate;
            outline: none;
            cursor: grab;
            touch-action: pan-y pinch-zoom;
            -webkit-user-select: none;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
        }
        .deck:focus-visible {
            outline: 2px solid var(--lm-brand);
            outline-offset: 4px;
        }
        .deck.dragging {
            cursor: grabbing;
        }
        .card {
            position: absolute;
            inset: 0;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            padding: 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            container-type: inline-size;
            transform-origin: 50% 0;
            will-change: transform;
        }
        .card::before {
            content: '';
            position: absolute;
            inset: 0;
            z-index: 1;
            background: linear-gradient(0deg, var(--lm-surface) 30%, color-mix(in srgb, var(--lm-surface) 82%, transparent) 45%, transparent 66%);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .card::after {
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
        .card img {
            position: absolute;
            inset: 0 0 auto;
            width: 100%;
            height: 74%;
            border-radius: var(--lm-radius) var(--lm-radius) 0 0;
            object-fit: cover;
            object-position: 50% 0;
            opacity: 0.7;
            pointer-events: none;
        }
        .card[data-id='idlebrainz'] img {
            object-position: 50% 45%;
        }
        @container (min-width: 520px) {
            .card img {
                height: 82%;
            }
            .card[data-id='ojello'] img {
                object-position: 50% 100%;
            }
        }
        .card > :not(img) {
            position: relative;
            z-index: 1;
        }
        .card > .chips {
            right: 14px;
            left: auto;
        }
        .kicker {
            display: flex;
            justify-content: space-between;
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            text-shadow: 0 0 10px var(--lm-surface), 0 1px 3px var(--lm-surface);
            font-variant-numeric: tabular-nums;
        }
        h3 {
            margin-top: 6px;
            font-family: var(--lm-display);
            font-size: min(22px, 6.6cqw);
            font-weight: 700;
            line-height: 1.2;
            text-transform: uppercase;
            white-space: nowrap;
        }
        .desc {
            display: -webkit-box;
            height: 2.9em;
            margin-top: 6px;
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.45;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
        }
        .btn {
            flex: none;
            width: 100%;
            height: 46px;
            margin-top: 14px;
        }
        .arrow {
            position: absolute;
            top: 32%;
            z-index: 1;
            display: grid;
            place-items: center;
            width: 40px;
            height: 48px;
            padding: 0;
            border: 0;
            border-radius: 4px;
            background: rgba(var(--lm-bg-rgb), 0.78);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            transform: translateY(-50%);
            cursor: pointer;
            transition: color 0.25s, box-shadow 0.25s;
        }
        .arrow:hover {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .prev {
            left: 10px;
        }
        .next {
            right: 10px;
        }
    `];

    constructor() {
        super();
        this.pos = 0;
        this.v = 0;
        this.target = 0;
        this.top = 0;
        this.still = window.matchMedia('(prefers-reduced-motion: reduce)');
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        cancelAnimationFrame(this.frame);
    }

    updated() {
        this.#paint();
    }

    get #deck() {
        return this.renderRoot.querySelector('.deck');
    }

    get #width() {
        return this.#deck.clientWidth || 1;
    }

    // How deep a card is: 0 on top, 1 and 2 under it, below 0 on its way out.
    #depth(i) {
        const d = mod(i - this.pos);
        return d > COUNT - 1 ? d - COUNT : d;
    }

    #paint() {
        this.renderRoot.querySelectorAll('.card').forEach((card) => {
            const d = this.#depth(Number(card.dataset.i));
            const shown = d > -0.98 && d < BEHIND + 1;
            card.style.visibility = shown ? 'visible' : 'hidden';
            card.inert = Math.round(d) !== 0;
            if (!shown) {
                return;
            }
            card.style.zIndex = d < 0 ? 10 : 9 - Math.ceil(d);
            card.style.opacity = d > BEHIND ? BEHIND + 1 - d : Math.min(1, (0.98 + d) / 0.6);
            card.style.transform = d < 0
                ? `translate3d(${d * 105}%, 0, 0) rotate(${d * 7}deg)`
                : `translate3d(0, ${d * -6}px, 0) scale(${1 - d * 0.04})`;
            card.style.filter = d > 0 ? `brightness(${1 - Math.min(d, BEHIND) * 0.28})` : '';
        });
    }

    #set(pos) {
        this.pos = pos;
        const top = Math.round(pos);
        if (mod(top) !== this.top) {
            this.top = mod(top);
        }
        this.#paint();
    }

    #go(target) {
        this.target = target;
        cancelAnimationFrame(this.frame);
        if (this.still.matches) {
            this.v = 0;
            this.#set(target);
            return;
        }
        let last = performance.now();
        const step = (now) => {
            const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
            last = now;
            this.v += (-STIFFNESS * (this.pos - this.target) - DAMPING * this.v) * dt;
            const pos = this.pos + this.v * dt;
            if (Math.abs(pos - this.target) < 0.001 && Math.abs(this.v) < 0.02) {
                this.v = 0;
                this.#set(this.target);
                return;
            }
            this.#set(pos);
            this.frame = requestAnimationFrame(step);
        };
        this.frame = requestAnimationFrame(step);
    }

    #step(by) {
        this.#go(Math.round(this.target) + by);
    }

    #down(e) {
        this.dragged = false;
        if (e.button !== 0 || this.drag) {
            return;
        }
        this.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, samples: [{ t: e.timeStamp, x: e.clientX }] };
    }

    #move(e) {
        const { drag } = this;
        if (!drag || e.pointerId !== drag.id) {
            return;
        }
        if (!drag.locked) {
            const dx = e.clientX - drag.x0;
            const dy = e.clientY - drag.y0;
            if (Math.hypot(dx, dy) < AXIS_LOCK) {
                return;
            }
            if (Math.abs(dy) >= Math.abs(dx)) {
                this.drag = null;
                return;
            }
            drag.locked = true;
            drag.x0 = e.clientX;
            cancelAnimationFrame(this.frame);
            drag.start = this.pos;
            drag.from = Math.round(this.target);
            this.#deck.setPointerCapture(e.pointerId);
            this.#deck.classList.add('dragging');
        }
        this.dragged = true;
        drag.samples.push({ t: e.timeStamp, x: e.clientX });
        if (drag.samples.length > 6) {
            drag.samples.shift();
        }
        this.v = 0;
        const pos = drag.start - (e.clientX - drag.x0) / (this.#width * 1.05);
        this.#set(Math.max(drag.from - 1, Math.min(drag.from + 1, pos)));
    }

    #up(e) {
        const { drag } = this;
        if (!drag || e.pointerId !== drag.id) {
            return;
        }
        this.drag = null;
        if (!drag.locked) {
            return;
        }
        this.#deck.classList.remove('dragging');
        const recent = drag.samples.filter(({ t }) => e.timeStamp - t < 100);
        const first = recent[0];
        const last = recent[recent.length - 1];
        const speed = recent.length > 1 && last.t > first.t ? (last.x - first.x) / (last.t - first.t) * 1000 : 0;
        const moved = this.pos - drag.from;
        let by = Math.abs(moved) > 0.4 ? Math.sign(moved) : 0;
        if (Math.abs(speed) > FLICK) {
            by = Math.sign(-speed) === Math.sign(moved) ? Math.sign(moved) : 0;
        }
        this.v = e.type === 'pointercancel' ? 0 : -speed / (this.#width * 1.05);
        this.#go(drag.from + (e.type === 'pointercancel' ? 0 : by));
    }

    #click(e) {
        if (this.dragged) {
            e.preventDefault();
            this.dragged = false;
            return;
        }
        if (!e.target.closest('.btn')) {
            this.#step(1);
        }
    }

    #key(e) {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (by) {
            e.preventDefault();
            this.#step(by);
        }
    }

    render() {
        const near = [-1, 0, 1, 2, 3].map((d) => mod(this.top + d));
        return html`
            <div class="deck" tabindex="0" role="group" aria-label="Original Games"
                @pointerdown=${this.#down} @pointermove=${this.#move} @pointerup=${this.#up} @pointercancel=${this.#up}
                @click=${this.#click} @keydown=${this.#key} @dragstart=${(e) => e.preventDefault()}>
                ${repeat(near, (i) => originals[i].id, (i) => {
                    const game = originals[i];
                    return html`
                        <article class="card" data-i=${i} data-id=${game.id}>
                            <img src=${game.art} alt="" draggable="false">
                            <div class="chips"><span class="chip">${glyph('gamepad', 15)}Casual</span></div>
                            <p class="kicker"><span>Original Games</span><span>${i + 1} / ${COUNT}</span></p>
                            <h3>${game.name}</h3>
                            <p class="desc">${game.desc}</p>
                            <a class="btn" href=${game.url} target="_blank" rel="noopener" draggable="false" aria-label="Play ${game.name}">${icons.play(16)} Play</a>
                        </article>`;
                })}
            </div>
            <button class="arrow prev" aria-label="Previous game" @click=${() => this.#step(-1)}>${icons.left(20)}</button>
            <button class="arrow next" aria-label="Next game" @click=${() => this.#step(1)}>${icons.right(20)}</button>`;
    }
}

customElements.define('lm-stack', LmStack);
