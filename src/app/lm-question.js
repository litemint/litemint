/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, svg, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { session } from './session.js';
import { predictions, flex, clock, txUrl, category, diamond } from './predict.js';
import { shares, worth, received } from './market.js';

const COLORS = ['#f5b83d', '#2dd4bf', '#f472b6', '#ff7a59', '#818cf8', '#c6e04a', '#d9c7a3', '#9aa7b8'];
const ADD_AMOUNTS = [10, 50, 100];
const TAKE_PERCENTS = [25, 50];
const START_AMOUNT = 25;
const CHART_WIDTH = 600;
const CHART_HEIGHT = 160;
const CHART_POINTS = 96;

// The chances averaged over a trailing window, at evenly spaced times: a spike counts for as long as it lasted.
function averaged(history, end, window) {
    const start = history[0].time;
    const sums = [history[0].odds.map(() => 0)];
    for (let i = 1; i < history.length; i++) {
        sums.push(sums[i - 1].map((sum, outcome) => sum + history[i - 1].odds[outcome] * (history[i].time - history[i - 1].time)));
    }
    const until = (time) => {
        let [low, high] = [0, history.length - 1];
        while (low < high) {
            const middle = (low + high + 1) >> 1;
            [low, high] = history[middle].time <= time ? [middle, high] : [low, middle - 1];
        }
        return sums[low].map((sum, outcome) => sum + history[low].odds[outcome] * (time - history[low].time));
    };
    return Array.from({ length: CHART_POINTS + 1 }, (_, index) => {
        const time = start + ((end - start) * index) / CHART_POINTS;
        const from = Math.max(start, time - window);
        if (time <= from) {
            return history[0].odds;
        }
        const [before, now] = [until(from), until(time)];
        return now.map((sum, outcome) => (sum - before[outcome]) / (time - from));
    });
}

const percent = (bps) => `${(bps / 100).toFixed(bps < 1000 ? 1 : 0)}%`;

class LmQuestion extends LitElement {
    static properties = {
        qid: { type: Number },
        featured: { type: Boolean, reflect: true },
        picked: { state: true },
        mode: { state: true },
        amount: { state: true },
        busy: { state: true },
        error: { state: true },
        shared: { state: true }
    };

    static styles = [reset, buttons, diamond, css`
        :host {
            --flex: #aa15f7;
            display: grid;
            min-width: 0;
            container-type: inline-size;
        }
        .amt {
            color: var(--lm-text);
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        .card {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            overflow: hidden;
        }
        .card:has(.ticket) {
            outline: 1px solid var(--lm-brand);
            outline-offset: -1px;
        }
        :host([featured]:not([current])) .card {
            outline: none;
        }
        .info {
            display: flex;
            flex-direction: column;
            gap: 12px;
            min-width: 0;
            padding: 18px;
        }
        :host([featured]) .info {
            padding: clamp(18px, 3cqw, 26px);
        }
        .head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 10px;
            color: var(--lm-text-3);
            font-size: 13px;
            font-variant-numeric: tabular-nums;
        }
        .badge.locked {
            color: var(--lm-gold);
            box-shadow: 0 0 0 1px rgba(244, 197, 66, 0.45) inset;
        }
        .badge.resolved {
            color: #ff8a3d;
            box-shadow: 0 0 0 1px rgba(255, 138, 61, 0.45) inset;
        }
        .timer {
            color: var(--lm-brand);
            font-weight: 600;
        }
        .head .in {
            margin-left: auto;
        }
        .card {
            --pad: 18px;
            position: relative;
        }
        :host([featured]) .card {
            --pad: clamp(18px, 3cqw, 26px);
        }
        .head {
            padding-right: 34px;
        }
        .share {
            position: absolute;
            top: calc(var(--pad) - 4px);
            right: calc(var(--pad) - 7px);
            display: grid;
            place-items: center;
            width: 32px;
            height: 32px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-3);
            cursor: pointer;
            transition: color 0.2s, background 0.2s;
        }
        .share:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-brand);
        }
        .share.done {
            color: var(--lm-brand);
        }
        h3 {
            font-family: var(--lm-display);
            font-size: 17px;
            font-weight: 700;
            line-height: 1.25;
        }
        :host([featured]) h3 {
            font-size: clamp(19px, 3.4cqw, 25px);
        }
        .chart {
            position: relative;
            flex: none;
            height: 48px;
        }
        :host([featured]) .chart {
            flex: 1;
            height: auto;
            min-height: 96px;
        }
        .chart svg {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            overflow: visible;
        }
        .chart path {
            fill: none;
            stroke-width: 1.5;
            stroke-linejoin: round;
            opacity: 0.4;
            vector-effect: non-scaling-stroke;
            transition: opacity 0.3s;
        }
        .chart path.on {
            stroke-width: 2.5;
            opacity: 1;
        }
        .chart line {
            stroke: var(--lm-line);
            vector-effect: non-scaling-stroke;
        }
        .chart .tip {
            position: absolute;
            right: 0;
            width: 9px;
            height: 9px;
            margin: -4.5px -4.5px 0 0;
            border-radius: 50%;
            background: var(--c);
            box-shadow: 0 0 0 0 var(--c);
            animation: ping 1.8s infinite;
        }
        @keyframes ping {
            70%, 100% { box-shadow: 0 0 0 9px transparent; }
        }
        .outs {
            display: grid;
            gap: 6px;
        }
        :host([featured]) .outs {
            grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        }
        :host([featured]) .out {
            font-size: 13px;
        }
        :host([featured]) .out .label {
            white-space: nowrap;
        }
        .out {
            position: relative;
            display: flex;
            align-items: center;
            gap: 9px;
            min-height: 40px;
            padding: 0 12px;
            border: 0;
            border-radius: 4px;
            overflow: hidden;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            font-size: 14px;
            font-weight: 600;
            text-align: left;
            cursor: pointer;
            transition: box-shadow 0.25s;
        }
        .out:hover {
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
        }
        .out[aria-pressed='true'], .out.win {
            box-shadow: inset 0 0 0 2px var(--lm-brand);
        }
        .out.still {
            cursor: default;
        }
        .out .fill {
            position: absolute;
            inset: 0 auto 0 0;
            width: var(--p);
            background: var(--c);
            opacity: 0.14;
            transition: width 0.7s var(--lm-ease);
        }
        .dot {
            position: relative;
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--c);
        }
        .out .label {
            position: relative;
            flex: 1;
            min-width: 0;
            overflow-wrap: break-word;
        }
        .out .pct {
            position: relative;
            font-variant-numeric: tabular-nums;
            animation: tick 0.6s var(--lm-ease);
        }
        .out .won {
            position: relative;
            display: flex;
            color: var(--lm-brand);
        }
        @keyframes tick {
            from { color: var(--lm-brand); transform: scale(1.18); }
        }
        .foot {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            justify-content: space-between;
            gap: 6px 16px;
            color: var(--lm-text-2);
            font-size: 13px;
        }
        .holds {
            display: grid;
            gap: 2px;
        }
        .holds b {
            font-variant-numeric: tabular-nums;
        }
        .result.up {
            color: var(--lm-text);
        }
        .result.down {
            color: var(--lm-live);
        }
        .link {
            font-size: 13px;
            font-weight: 400;
            white-space: nowrap;
        }

        .ticket {
            display: flex;
            flex-direction: column;
            gap: 12px;
            min-width: 0;
            padding: 18px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 1px 0 var(--lm-line);
            animation: rise 0.3s var(--lm-ease);
        }
        @keyframes rise {
            from { opacity: 0; transform: translateY(6px); }
        }
        .pick {
            display: flex;
            align-items: center;
            gap: 9px;
            font-family: var(--lm-display);
            font-size: 17px;
            font-weight: 700;
        }
        .pick span:last-child {
            margin-left: auto;
            font-variant-numeric: tabular-nums;
        }
        .seg {
            position: relative;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            padding: 3px;
            border-radius: 4px;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
        }
        .seg button {
            position: relative;
            z-index: 1;
            height: 30px;
            border: 0;
            background: none;
            color: var(--lm-text-3);
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: color 0.3s;
        }
        .seg button[aria-pressed='true'] {
            color: var(--lm-brand);
        }
        .seg .knob {
            position: absolute;
            top: 3px;
            bottom: 3px;
            left: 3px;
            width: calc((100% - 6px) / 2);
            border-radius: 3px;
            background: rgba(var(--lm-brand-rgb), 0.12);
            transform: translateX(calc(var(--n) * 100%));
            transition: transform 0.35s var(--lm-ease);
        }
        .cap {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 6px;
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .cap > :first-child {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .cap b {
            font-variant-numeric: tabular-nums;
        }
        .entry {
            display: flex;
            align-items: center;
            height: 52px;
            padding: 0 14px;
            border-radius: 4px;
            background: var(--lm-bg);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            transition: box-shadow 0.25s;
        }
        .entry:focus-within {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .entry input {
            flex: 1;
            min-width: 0;
            height: 100%;
            padding: 0;
            border: 0;
            outline: none;
            background: none;
            color: var(--lm-text);
            font-family: var(--lm-display);
            font-size: 24px;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            -webkit-user-select: text;
            user-select: text;
            -moz-appearance: textfield;
        }
        .entry input::-webkit-inner-spin-button {
            appearance: none;
        }
        .entry .fx {
            font-size: 22px;
            margin-right: 10px;
        }
        .entry em {
            color: var(--lm-text-3);
            font-size: 12px;
            font-style: normal;
            font-weight: 700;
            letter-spacing: 0.12em;
        }
        .chips {
            display: flex;
            gap: 6px;
        }
        .chips button {
            flex: 1;
            height: 30px;
            border: 0;
            border-radius: 15px;
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text-2);
            font-size: 12px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
            cursor: pointer;
            transition: color 0.25s, box-shadow 0.25s;
        }
        .chips button:hover {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .chips button[disabled] {
            opacity: 0.35;
            pointer-events: none;
        }
        .sum {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            align-items: baseline;
            gap: 6px 12px;
            margin: 0;
            font-size: 13px;
        }
        .sum dt {
            color: var(--lm-text-2);
        }
        .sum .gain {
            color: var(--lm-new);
        }
        .sum .fee {
            color: #ff6b81;
        }
        .sum dd {
            margin: 0;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            text-align: right;
        }
        .sum .big {
            font-family: var(--lm-display);
            font-size: 18px;
        }
        .ticket .btn {
            width: 100%;
            margin-top: auto;
            white-space: normal;
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .btn[disabled] {
            opacity: 0.45;
            pointer-events: none;
        }
        .btn.primary.short {
            color: #ff6b81;
            box-shadow: inset 0 0 0 1px #ff6b81;
        }
        .note {
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.45;
        }
        .error {
            color: var(--lm-live);
            font-size: 13px;
            animation: shake 0.4s;
        }
        @keyframes shake {
            20%, 60% { transform: translateX(-5px); }
            40%, 80% { transform: translateX(5px); }
        }
        @container (max-width: 480px) {
            :host([featured]) .outs {
                grid-template-columns: minmax(0, 1fr);
            }
        }
        @container (min-width: 700px) {
            :host([featured]) .card.open {
                grid-template-columns: minmax(0, 1fr) 300px;
            }
            :host([featured]) .card.open:has(.ticket) .head {
                padding-right: 0;
            }
            :host([featured]) .card.open .ticket .pick {
                padding-right: 34px;
            }
            :host([featured]) .card.open:has(.ticket) .share {
                right: 13px;
            }
            :host([featured]) .ticket {
                padding: clamp(18px, 3cqw, 26px) 20px;
                box-shadow: inset 1px 0 0 var(--lm-line);
                animation: none;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .chart .tip, .out .pct, .ticket {
                animation: none;
            }
        }
    `];

    constructor() {
        super();
        this.picked = null;
        this.mode = 'put';
        this.amount = null;
        this.busy = false;
        this.error = '';
        this.onChange = () => this.requestUpdate();
    }

    connectedCallback() {
        super.connectedCallback();
        predictions.addEventListener('change', this.onChange);
        this.clock = setInterval(() => this.requestUpdate(), 1000);
    }

    disconnectedCallback() {
        predictions.removeEventListener('change', this.onChange);
        clearInterval(this.clock);
        super.disconnectedCallback();
    }

    get #question() {
        return predictions.question(this.qid);
    }

    get #outcome() {
        if (this.picked !== null || !this.featured) {
            return this.picked;
        }
        const { odds } = this.#question;
        return odds.indexOf(Math.max(...odds));
    }

    get #most() {
        const q = this.#question;
        if (this.mode === 'put') {
            return Math.max(predictions.me?.balance ?? 0, 0);
        }
        return worth(q.pool, this.#outcome, predictions.position(q.id)?.shares[this.#outcome] ?? 0);
    }

    get #value() {
        return this.amount ?? START_AMOUNT;
    }

    #pick(outcome) {
        this.picked = this.picked === outcome && !this.featured ? null : outcome;
        this.error = '';
    }

    #turn(mode) {
        this.mode = mode;
        this.amount = null;
        this.error = '';
    }

    #set(amount) {
        this.amount = Math.max(0, Math.floor(Number(amount) || 0));
        this.error = '';
    }


    async #act() {
        const q = this.#question;
        const amount = this.#value;
        this.busy = true;
        this.error = '';
        try {
            await (this.mode === 'put' ? predictions.buy(q.id, this.#outcome, amount) : predictions.take(q.id, this.#outcome, amount));
            this.amount = null;
        } catch (err) {
            this.error = err.message;
        }
        this.busy = false;
    }

    #chart(q) {
        const history = predictions.histories.get(q.id) ?? [];
        const even = q.outcomes.map(() => Math.round(10000 / q.outcomes.length));
        // A tournament with `smooth` draws the average over that percent of the question's life, ending on the chances now.
        const { smooth } = predictions.tournament;
        const end = history.length ? Math.max(history.at(-1).time, Math.min(Date.now() / 1000, q.deadline)) : 0;
        const flat = smooth > 0 && history.length > 1 && end > history[0].time;
        const points = flat
            ? [...averaged(history, end, ((q.deadline - history[0].time) * smooth) / 100).slice(0, -1), q.odds]
            : [even, ...history.map(({ odds }) => odds), q.odds];
        const top = Math.min(10000, Math.max(...points.flat()) + 800);
        const x = (index) => (index / (points.length - 1)) * CHART_WIDTH;
        const y = (bps) => CHART_HEIGHT - (bps / top) * CHART_HEIGHT;
        const line = (outcome) => points.map((odds, index) => (
            index ? `${flat ? 'L' : 'H'}${x(index).toFixed(1)}${flat ? ' ' : 'V'}${y(odds[outcome]).toFixed(1)}` : `M0 ${y(odds[outcome]).toFixed(1)}`
        )).join('');
        const on = this.#outcome ?? q.odds.indexOf(Math.max(...q.odds));
        const live = q.status === 'posted' && Date.now() / 1000 < q.deadline;
        return html`
            <div class="chart" aria-hidden="true">
                <svg viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}" preserveAspectRatio="none">
                    ${[0.25, 0.5, 0.75].map((part) => svg`<line x1="0" x2=${CHART_WIDTH} y1=${CHART_HEIGHT * part} y2=${CHART_HEIGHT * part}/>`)}
                    ${q.outcomes.map((_, outcome) => svg`<path class=${outcome === on ? 'on' : ''} stroke=${COLORS[outcome]} d=${line(outcome)}/>`)}
                </svg>
                ${live ? html`<i class="tip" style="--c:${COLORS[on]}; top:${(y(q.odds[on]) / CHART_HEIGHT) * 100}%"></i>` : ''}
            </div>`;
    }

    #form(q, outcome) {
        const label = q.outcomes[outcome];
        const most = this.#most;
        const amount = this.#value;
        const put = this.mode === 'put';
        const { fee } = predictions.tournament;
        const back = put ? shares(q.pool, outcome, amount) : received(amount, fee);
        return html`
            <label>
                <span class="cap">
                    <span>${put ? 'Flex to use' : 'Flex to take back'}</span>
                    <span>${put ? 'You have' : 'Up to'} <span class="amt"><i class="fx"></i>${flex(most)}</span></span>
                </span>
                <span class="entry">
                    <i class="fx"></i>
                    <input type="number" min="1" step="1" inputmode="numeric" placeholder="0" .value=${amount ? String(amount) : ''} aria-label="Flex amount"
                        @input=${(e) => this.#set(e.target.value)} @focus=${(e) => e.target.select()}>
                    <em>FLEX</em>
                </span>
            </label>
            <div class="chips">
                ${put ? ADD_AMOUNTS.map((add) => html`<button ?disabled=${amount + add > most} @click=${() => this.#set(amount + add)}>+${add}</button>`)
                    : TAKE_PERCENTS.map((part) => html`<button ?disabled=${!most} @click=${() => this.#set(Math.max(1, Math.floor((most * part) / 100)))}>${part}%</button>`)}
                <button ?disabled=${!most || amount === most} @click=${() => this.#set(most)}>Max</button>
            </div>
            <dl class="sum">
                ${put ? html`
                    <dt>If ${label} wins you get</dt><dd class="big"><i class="fx"></i>${flex(back)}</dd>
                    <dt>Gain</dt><dd class="gain">+${flex(back - amount)}</dd>` : html`
                    <dt>Fee ${fee / 100}%</dt><dd class="fee">-${flex(amount - back)}</dd>
                    <dt>You receive</dt><dd class="big"><i class="fx"></i>${flex(back)}</dd>`}
            </dl>
            <button class="btn btn-sm primary ${!most || amount > most ? 'short' : ''}" ?disabled=${this.busy || !amount || amount > most} @click=${this.#act}>${put ? `Predict ${label}` : `Take back from ${label}`}</button>`;
    }

    #ticket(q) {
        const outcome = this.#outcome;
        if (outcome === null) {
            return nothing;
        }
        const put = this.mode === 'put';
        let body;
        if (!session.auth) {
            body = html`
                <p class="note">Use Flex to predict the outcome. The better your result, the bigger your share of the prize.</p>
                <button class="btn btn-sm primary" @click=${() => this.dispatchEvent(new CustomEvent('signin', { bubbles: true, composed: true }))}>Sign in to predict</button>`;
        } else if (!predictions.me) {
            body = html`<p class="note">${predictions.closed}</p>`;
        } else {
            body = html`
                <div class="seg" style="--n:${put ? 0 : 1}">
                    <i class="knob"></i>
                    <button aria-pressed=${put ? 'true' : 'false'} @click=${() => this.#turn('put')}>Predict</button>
                    <button aria-pressed=${put ? 'false' : 'true'} @click=${() => this.#turn('take')}>Take back</button>
                </div>
                ${this.#form(q, outcome)}
                ${this.error ? keyed(this.error, html`<p class="error">${this.error}</p>`) : ''}`;
        }
        return html`
            <div class="ticket" style="--c:${COLORS[outcome]}" @pointerdown=${(e) => e.stopPropagation()} @keydown=${(e) => e.stopPropagation()}>
                <div class="pick"><i class="dot"></i><span>${q.outcomes[outcome]}</span><span>${percent(q.odds[outcome])}</span></div>
                ${body}
            </div>`;
    }

    #holds(q, open) {
        const position = predictions.position(q.id);
        if (!position) {
            return html`<span></span>`;
        }
        if (q.status === 'void') {
            return html`<span>Canceled for all.</span>`;
        }
        if (q.status === 'resolved') {
            const result = position.got - position.put + position.shares[q.outcome];
            return html`<span class="result ${result > 0 ? 'up' : result < 0 ? 'down' : ''}">Your result <b><i class="fx"></i>${result >= 0 ? '+' : '−'}${flex(Math.abs(result))}</b></span>`;
        }
        const { fee } = predictions.tournament;
        return html`
            <span class="holds">${position.shares.map((held, outcome) => (held ? html`
                <span>Your prediction: ${q.outcomes[outcome]} · <span class="amt"><i class="fx"></i>${flex(held)}</span> if it wins${open
                    ? html` · worth <span class="amt"><i class="fx"></i>${flex(received(worth(q.pool, outcome, held), fee))}</span> now` : ''}</span>` : ''))}
            </span>`;
    }

    // The share link: the native sheet where there is one, else the clipboard.
    async #share(q) {
        const url = `${window.location.origin}/q/${q.id}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: q.text, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            this.shared = true;
            setTimeout(() => { this.shared = false; }, 2000);
        } catch {
        }
    }

    render() {
        const q = this.#question;
        if (!q) {
            return nothing;
        }
        const now = Math.floor(Date.now() / 1000);
        const open = q.status === 'posted' && now < q.deadline;
        const settled = q.status === 'resolved' || q.status === 'void';
        const [, hash] = Object.entries(q.transactions ?? {}).pop() ?? [];
        return html`
            <article class="card ${open ? 'open' : ''}">
                <button class="share ${this.shared ? 'done' : ''}" title="Share" aria-label="Share" @pointerdown=${(e) => e.stopPropagation()} @click=${(e) => { e.stopPropagation(); this.#share(q); }}>${this.shared ? icons.check(18) : icons.share(18)}</button>
                <div class="info">
                    <div class="head">
                        ${open ? html`<span class="badge green">Open</span><span>locks in <span class="timer">${clock(q.deadline - now)}</span></span>`
                            : settled ? html`<span class="badge ${q.status === 'void' ? '' : 'resolved'}">${q.status === 'void' ? 'Canceled' : 'Resolved'}</span>`
                            : html`<span class="badge locked">Locked</span><span>waiting for the outcome</span>`}
                        <span class="badge">${category(q)}</span>
                        <span class="in"><span class="amt"><i class="fx"></i>${flex(q.volume)}</span> in · <span class="timer">${flex(q.players)} ${q.players === 1 ? 'player' : 'players'}</span></span>
                    </div>
                    <h3>${q.text}</h3>
                    ${this.#chart(q)}
                    <div class="outs">
                        ${q.outcomes.map((label, outcome) => html`
                            <button class="out ${open ? '' : 'still'} ${q.status === 'resolved' && q.outcome === outcome ? 'win' : ''}" style="--c:${COLORS[outcome]}; --p:${q.odds[outcome] / 100}%"
                                aria-pressed=${open && outcome === this.#outcome ? 'true' : 'false'} @click=${() => open && this.#pick(outcome)}>
                                <i class="fill"></i><i class="dot"></i>
                                <span class="label">${label}</span>
                                ${q.status === 'resolved' && q.outcome === outcome ? html`<span class="won">${icons.check(18)}</span>` : ''}
                                ${keyed(q.odds[outcome], html`<span class="pct">${percent(q.odds[outcome])}</span>`)}
                            </button>`)}
                    </div>
                    <div class="foot">
                        ${this.#holds(q, open)}
                        ${hash ? html`<a class="link" href=${txUrl(predictions.tournament.network, hash)} target="_blank" rel="noopener">View on stellar.expert ${icons.external(14)}</a>` : ''}
                    </div>
                </div>
                ${open ? this.#ticket(q) : ''}
            </article>`;
    }
}

customElements.define('lm-question', LmQuestion);
