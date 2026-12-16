/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { back } from '@/ui/back.js';
import { dismissable } from '@/ui/dismiss.js';
import { predictions, units, decimal, flex, txUrl, diamond, CREDIT } from './predict.js';

const STEPS = ['Reading contract', 'Calling contract', 'Confirming', 'Finalizing'];
const PACE_MS = [1100, 2600];
const FINAL_MS = 900;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class LmClaim extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        step: { state: true },
        failed: { state: true },
        paid: { state: true }
    };

    static styles = [reset, buttons, diamond, css`
        :host {
            display: contents;
        }
        .scrim {
            position: fixed;
            inset: 0;
            z-index: 60;
            display: grid;
            place-items: center;
            padding: 16px;
            background: rgba(3, 5, 9, 0.7);
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
            animation: fade 0.3s both;
        }
        @keyframes fade {
            from { opacity: 0; }
        }
        .modal {
            position: relative;
            width: min(460px, 100%);
            max-height: calc(100dvh - 32px);
            border-radius: var(--lm-radius-lg);
            background: var(--lm-bg);
            box-shadow: 0 0 0 1px var(--lm-line-strong), 0 40px 100px rgba(0, 0, 0, 0.7);
            overflow-y: auto;
            animation: modal 0.45s var(--lm-ease) both;
        }
        @keyframes modal {
            from { opacity: 0; transform: translateY(20px) scale(0.97); }
        }
        .top {
            position: relative;
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 22px;
            background: radial-gradient(100% 160% at 0% 0%, rgba(110, 232, 58, 0.2), transparent 60%);
            box-shadow: inset 0 -1px 0 var(--lm-line);
        }
        .top img {
            width: 64px;
            height: 64px;
            filter: drop-shadow(0 0 18px rgba(110, 232, 58, 0.5));
        }
        .top small {
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .top b {
            display: block;
            font-family: var(--lm-display);
            font-size: 24.5px;
            line-height: 1.05;
        }
        .x {
            position: absolute;
            top: 10px;
            right: 10px;
            display: grid;
            place-items: center;
            width: 36px;
            height: 36px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-2);
            cursor: pointer;
            transition: background 0.2s, color 0.2s;
        }
        .x:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-brand);
        }
        .body {
            padding: 20px 22px 24px;
        }
        .sum {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            font-family: var(--lm-display);
            font-size: clamp(26px, 7vw, 34px);
            font-weight: 700;
            line-height: 1.1;
            font-variant-numeric: tabular-nums;
            overflow-wrap: anywhere;
            text-align: center;
        }
        .sum img {
            flex: none;
            width: 30px;
            height: 30px;
        }
        .sum small {
            color: var(--lm-text-2);
            font-size: 0.5em;
            letter-spacing: 0.08em;
        }
        .label {
            margin-bottom: 6px;
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-align: center;
            text-transform: uppercase;
        }
        .line {
            margin: 10px 0 20px;
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.5;
            text-align: center;
        }
        .line b {
            color: var(--lm-text);
        }
        .btn {
            width: 100%;
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .btn + .btn {
            margin-top: 8px;
        }
        .steps {
            display: grid;
            gap: 4px;
            margin: 4px 0 0;
        }
        .steps li {
            display: grid;
            grid-template-columns: 22px minmax(0, 1fr);
            align-items: center;
            gap: 12px;
            min-height: 40px;
            color: var(--lm-text-3);
            font-size: 15px;
            font-weight: 600;
            transition: color 0.3s;
        }
        .steps li.on {
            color: var(--lm-text);
        }
        .steps li.done {
            color: var(--lm-text-2);
        }
        .steps li.failed {
            color: var(--lm-live);
        }
        .mark {
            display: grid;
            place-items: center;
            width: 22px;
            height: 22px;
        }
        .mark .ring {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            box-shadow: inset 0 0 0 2px var(--lm-line-strong);
        }
        .done .mark {
            color: var(--lm-new);
        }
        .spin {
            width: 18px;
            height: 18px;
            border: 2px solid var(--lm-line-strong);
            border-top-color: var(--lm-brand);
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .error {
            margin: 14px 0 18px;
            color: var(--lm-live);
            font-size: 14px;
            line-height: 1.45;
            animation: shake 0.4s;
        }
        @keyframes shake {
            20%, 60% { transform: translateX(-5px); }
            40%, 80% { transform: translateX(5px); }
        }
        .burst {
            position: relative;
            width: 120px;
            height: 120px;
            margin: 0 auto 10px;
        }
        .burst img {
            position: absolute;
            inset: 18px;
            width: 84px;
            filter: drop-shadow(0 0 28px rgba(110, 232, 58, 0.7));
            animation: pop-in 0.7s var(--lm-ease) both;
        }
        .burst i {
            position: absolute;
            left: 50%;
            top: 50%;
            width: 6px;
            height: 6px;
            margin: -3px;
            border-radius: 50%;
            background: var(--lm-new);
            box-shadow: 0 0 10px var(--lm-new);
            animation: spark 0.9s var(--lm-ease) both;
        }
        @keyframes spark {
            0% { opacity: 1; transform: rotate(calc(var(--a) * 1deg)) translateY(0); }
            100% { opacity: 0; transform: rotate(calc(var(--a) * 1deg)) translateY(-70px); }
        }
        @keyframes pop-in {
            from { transform: scale(0.3) rotate(-20deg); opacity: 0; }
            60% { transform: scale(1.1) rotate(4deg); }
        }
        @media (prefers-reduced-motion: reduce) {
            .burst img, .burst i {
                animation: none;
            }
            .burst i {
                opacity: 0;
            }
        }
    `];

    constructor() {
        super();
        this.open = false;
        this.step = -1;
        this.failed = '';
        this.paid = null;
        this.onChange = () => this.requestUpdate();
    }

    connectedCallback() {
        super.connectedCallback();
        predictions.addEventListener('change', this.onChange);
    }

    disconnectedCallback() {
        predictions.removeEventListener('change', this.onChange);
        this.unback?.();
        this.unback = null;
        super.disconnectedCallback();
    }

    get #busy() {
        return this.step >= 0 && !this.failed;
    }

    firstUpdated() {
        dismissable(this, {
            sheet: () => this.renderRoot.querySelector('.modal'),
            scrim: () => this.renderRoot.querySelector('.scrim'),
            enabled: () => this.open && !this.#busy,
            dismiss: () => this.#close()
        });
    }

    updated(changed) {
        if (!changed.has('open')) {
            return;
        }
        if (this.open && !this.unback) {
            this.step = -1;
            this.failed = '';
            this.paid = null;
            this.unback = back(() => {
                if (!this.open) {
                    this.unback = null;
                    return true;
                }
                if (this.#busy) {
                    return false;
                }
                this.unback = null;
                this.#close();
                return true;
            });
        } else if (!this.open && this.unback) {
            this.unback();
            this.unback = null;
        }
    }

    #close() {
        if (!this.#busy) {
            this.dispatchEvent(new CustomEvent('close'));
        }
    }

    #browse() {
        this.dispatchEvent(new CustomEvent('close'));
        this.dispatchEvent(new CustomEvent('browse'));
    }

    async #claim() {
        this.failed = '';
        this.step = 0;
        const timers = PACE_MS.map((ms, index) => setTimeout(() => { this.step = Math.max(this.step, index + 1); }, ms));
        try {
            const [paid] = await Promise.all([predictions.claim(), wait(PACE_MS.at(-1))]);
            this.step = STEPS.length - 1;
            await wait(FINAL_MS);
            this.paid = paid;
            this.step = -1;
        } catch (err) {
            timers.forEach(clearTimeout);
            this.failed = err.message;
        }
    }

    #sum(amount) {
        return html`<p class="sum"><span>${amount} <small>CREDIT</small></span></p>`;
    }

    #receipt(amount, hash) {
        const { network } = predictions.tournament;
        return html`
            <div class="burst">${this.paid ? Array.from({ length: 10 }, (_, k) => html`<i style="--a:${k * 36}"></i>`) : ''}<img src=${CREDIT} alt=""></div>
            ${this.#sum(decimal(amount))}
            <p class="line">${network === 'public' ? 'Claimed onchain. It lands on your Battle ID in Cyberbrawl.' : 'Claimed onchain on testnet.'}</p>
            <a class="btn primary" href=${txUrl(network, hash)} target="_blank" rel="noopener">View transaction ${icons.external(16)}</a>
            <button class="btn" @click=${this.#close}>Done</button>`;
    }

    #progress() {
        return html`
            <ul class="steps">
                ${STEPS.map((label, index) => {
                    const state = index < this.step ? 'done' : index > this.step ? '' : this.failed ? 'failed' : 'on';
                    return html`
                        <li class=${state}>
                            <span class="mark">${state === 'done' ? icons.check(18) : state === 'on' ? html`<i class="spin"></i>` : state === 'failed' ? icons.close(18) : html`<i class="ring"></i>`}</span>
                            <span>${state === 'failed' ? 'Did not go through' : label}</span>
                        </li>`;
                })}
            </ul>
            ${this.failed ? html`
                ${keyed(this.failed, html`<p class="error">${this.failed}</p>`)}
                <button class="btn primary" @click=${this.#claim}>Try again</button>
                <button class="btn" @click=${() => { this.step = -1; this.failed = ''; }}>Back</button>` : ''}`;
    }

    #body() {
        const { tournament, me, closed } = predictions;
        if (this.paid) {
            return this.#receipt(this.paid.amount, this.paid.hash);
        }
        if (this.step >= 0) {
            return this.#progress();
        }
        if (!me) {
            return html`<p class="line">${closed || 'Sign in to see what you have to claim.'}</p><button class="btn" @click=${this.#close}>Close</button>`;
        }
        if (me.claim && me.claim.status !== 'pending') {
            return this.#receipt(me.claim.amount, me.claim.hash);
        }
        if (me.claim) {
            return html`
                <p class="line">Your claim is on its way onchain.</p>
                <button class="btn primary" @click=${this.#claim}>Check again</button>`;
        }
        const prize = BigInt(me.prize);
        if (tournament.ended) {
            return prize > 0n ? html`
                ${this.#sum(units(me.prize))}
                <p class="line">Your prize for place <b>#${me.rank}</b> with <b><i class="fx"></i>+${flex(me.value)}</b>.</p>
                <button class="btn primary" @click=${this.#claim}>Claim ${units(me.prize)} CREDIT</button>` : html`
                <p class="line">The tournament is over. Nothing to claim on this one.</p>
                <button class="btn" @click=${this.#close}>Close</button>`;
        }
        return html`
            <p class="label">Est. prize${prize > 0n ? html` · place #${me.rank}` : ''}</p>
            ${this.#sum(units(me.prize))}
            <p class="line">Claimable when the tournament ends.</p>
            <button class="btn primary" @click=${this.#browse}>See predictions</button>`;
    }

    render() {
        if (!this.open || !predictions.tournament) {
            return nothing;
        }
        return html`
            <div class="scrim" @click=${(e) => { if (e.target === e.currentTarget) this.#close(); }}>
                <div class="modal" role="dialog" aria-label="Claim your prize">
                    <div class="top">
                        <img src=${CREDIT} alt="">
                        <div><small>${predictions.tournament.name}</small><b>Claim your prize</b></div>
                        <button class="x" aria-label="Close" ?disabled=${this.#busy} @click=${this.#close}>${icons.close(20)}</button>
                    </div>
                    <div class="body">${this.#body()}</div>
                </div>
            </div>`;
    }
}

customElements.define('lm-claim', LmClaim);
