/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';

const STIFFNESS = 260;      // Spring pull (1/s²).
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 1.04; // A touch over critical: lands with no wobble.
const AXIS_LOCK = 7;        // Pixels before a gesture belongs to one axis.
const PROJECTION = 0.16;    // Seconds of travel a throw is projected over to pick the item.
const RUBBER = 0.55;        // Resistance past the ends (iOS-like).
const FLICK = 200;          // Release speed (px/s) that counts as a flick.

const rubber = (over, size) => (1 - 1 / ((over * RUBBER) / size + 1)) * size;

export class LmSwiper extends LitElement {
    static properties = {
        index: { type: Number, reflect: true }
    };

    static styles = css`
        :host {
            display: block;
            overflow: hidden;
            touch-action: pan-y pinch-zoom;
            -webkit-user-select: none;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
        }
        :host([dragging]) {
            cursor: grabbing;
        }
        .track {
            display: flex;
            gap: var(--gap, 12px);
            padding-left: var(--inset, 0px);
            will-change: transform;
        }
        ::slotted(*) {
            flex: none;
        }
    `;

    constructor() {
        super();
        this.index = 0;
        this.x = 0;
        this.v = 0;
        this.target = 0;
        this.frame = 0;
    }

    connectedCallback() {
        super.connectedCallback();
        this.resize = new ResizeObserver(() => this.#layout(true));
        this.resize.observe(this);
        this.addEventListener('pointerdown', this.#down);
        this.addEventListener('click', this.#click, true);
        this.addEventListener('dragstart', (e) => e.preventDefault());
        this.addEventListener('wheel', this.#wheel, { passive: false });
        this.addEventListener('keydown', this.#key);
    }

    disconnectedCallback() {
        this.resize?.disconnect();
        cancelAnimationFrame(this.frame);
        super.disconnectedCallback();
    }

    render() {
        return html`<div class="track" part="track"><slot @slotchange=${() => this.#layout(true)}></slot></div>`;
    }

    get #track() {
        return this.renderRoot.querySelector('.track');
    }

    get #items() {
        return this.renderRoot.querySelector('slot')?.assignedElements() ?? [];
    }

    #stops() {
        const track = this.#track;
        const items = this.#items;
        if (!track || !items.length) {
            return [0];
        }
        const base = track.getBoundingClientRect().left;
        const inset = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        const last = items[items.length - 1].getBoundingClientRect();
        const end = Math.min(0, -(last.right - base + inset - this.clientWidth));
        return items.map((item) => Math.max(end, Math.min(0, -(item.getBoundingClientRect().left - base - inset))));
    }

    #layout(jump) {
        this.stops = this.#stops();
        this.index = Math.max(0, Math.min(this.index, this.stops.length - 1));
        if (jump && !this.drag) {
            this.#set(this.stops[this.index]);
            this.target = this.x;
        }
        this.dispatchEvent(new Event('layout'));
    }

    #set(x) {
        this.x = x;
        const track = this.#track;
        if (track) {
            track.style.transform = `translate3d(${x}px, 0, 0)`;
        }
    }

    #min() {
        return this.stops[this.stops.length - 1];
    }

    #bounded(x) {
        const min = this.#min();
        const width = this.clientWidth || 1;
        if (x > 0) {
            return rubber(x, width);
        }
        if (x < min) {
            return min - rubber(min - x, width);
        }
        return x;
    }

    #nearest(x) {
        let best = 0;
        this.stops.forEach((stop, i) => {
            if (Math.abs(stop - x) < Math.abs(this.stops[best] - x)) {
                best = i;
            }
        });
        return best;
    }

    go(i, animate = true) {
        this.stops = this.#stops();
        const next = Math.max(0, Math.min(i, this.stops.length - 1));
        if (next !== this.index) {
            this.index = next;
            this.dispatchEvent(new CustomEvent('change', { detail: next }));
        }
        this.target = this.stops[next];
        if (animate) {
            this.#animate();
        } else {
            cancelAnimationFrame(this.frame);
            this.v = 0;
            this.#set(this.target);
        }
    }

    #animate() {
        cancelAnimationFrame(this.frame);
        let last = performance.now();
        const step = (now) => {
            const dt = Math.min(0.032, (now - last) / 1000);
            last = now;
            const a = -STIFFNESS * (this.x - this.target) - DAMPING * this.v;
            this.v += a * dt;
            const x = this.x + this.v * dt;
            if (Math.abs(x - this.target) < 0.4 && Math.abs(this.v) < 8) {
                this.v = 0;
                this.#set(this.target);
                return;
            }
            this.#set(x);
            this.frame = requestAnimationFrame(step);
        };
        this.frame = requestAnimationFrame(step);
    }

    #down = (e) => {
        if (e.button !== 0 || this.stops?.length < 2) {
            return;
        }
        this.stops = this.#stops();
        cancelAnimationFrame(this.frame);
        this.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, start: this.x, axis: null, samples: [{ t: e.timeStamp, x: e.clientX }], moved: false };
        this.addEventListener('pointermove', this.#move);
        this.addEventListener('pointerup', this.#up);
        this.addEventListener('pointercancel', this.#up);
        this.dispatchEvent(new Event('grab'));
    };

    #move = (e) => {
        const drag = this.drag;
        if (!drag || e.pointerId !== drag.id) {
            return;
        }
        const dx = e.clientX - drag.x0;
        const dy = e.clientY - drag.y0;
        if (!drag.axis) {
            if (Math.hypot(dx, dy) < AXIS_LOCK) {
                return;
            }
            drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            if (drag.axis === 'y') {
                this.#release();
                this.#settle(0, drag.start);
                return;
            }
            this.setPointerCapture(e.pointerId);
            this.toggleAttribute('dragging', true);
            drag.x0 = e.clientX;
            drag.start = this.x;
        }
        drag.moved = true;
        drag.samples.push({ t: e.timeStamp, x: e.clientX });
        if (drag.samples.length > 6) {
            drag.samples.shift();
        }
        this.#set(this.#bounded(drag.start + (e.clientX - drag.x0)));
        this.v = 0;
    };

    #up = (e) => {
        const drag = this.drag;
        if (!drag || e.pointerId !== drag.id) {
            return;
        }
        this.#release();
        if (!drag.moved) {
            return;
        }
        const lastT = drag.samples[drag.samples.length - 1].t;
        const recent = drag.samples.filter((s) => lastT - s.t < 100);
        const first = recent[0] || drag.samples[0];
        const lastS = drag.samples[drag.samples.length - 1];
        const ms = Math.max(1, lastS.t - first.t);
        const v = e.timeStamp - lastS.t > 100 ? 0 : ((lastS.x - first.x) / ms) * 1000;
        this.suppress = true;
        setTimeout(() => { this.suppress = false; }, 0);
        this.#settle(v, drag.start);
    };

    #release() {
        this.removeEventListener('pointermove', this.#move);
        this.removeEventListener('pointerup', this.#up);
        this.removeEventListener('pointercancel', this.#up);
        this.toggleAttribute('dragging', false);
        this.drag = null;
    }

    #settle(v, start = this.x) {
        const projected = this.x + v * PROJECTION;
        let next = this.#nearest(projected);
        const from = this.#nearest(start);
        if (Math.abs(v) < 1600) {
            next = Math.max(from - 1, Math.min(from + 1, next));
        }
        if (next === from && Math.abs(v) > FLICK) {
            next = from + (v < 0 ? 1 : -1);
        }
        next = Math.max(0, Math.min(this.stops.length - 1, next));
        this.v = v;
        this.go(next);
    }

    #click = (e) => {
        if (this.suppress) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    #wheel = (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || this.stops?.length < 2) {
            return;
        }
        e.preventDefault();
        cancelAnimationFrame(this.frame);
        if (!this.wheeling) {
            this.wheeling = true;
            this.dispatchEvent(new Event('grab'));
        }
        this.#set(this.#bounded(Math.max(this.#min() - 80, Math.min(80, this.x - e.deltaX))));
        clearTimeout(this.wheelTimer);
        this.wheelTimer = setTimeout(() => {
            this.wheeling = false;
            this.v = 0;
            this.go(this.#nearest(this.x));
        }, 90);
    };

    #key = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            this.dispatchEvent(new Event('grab'));
            this.go(this.index + (e.key === 'ArrowRight' ? 1 : -1));
        }
    };
}

customElements.define('lm-swiper', LmSwiper);
