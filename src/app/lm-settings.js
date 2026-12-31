/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html, css } from 'lit';
import { reset } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { DrawerElement, drawerStyles } from '@/ui/drawer.js';
import { dismissable } from '@/ui/dismiss.js';
import { themes, currentTheme, applyTheme } from './themes.js';
import { feeLevels, feeChoice, setFeeChoice, toXlm, fromXlm, MIN_FEE, MAX_FEE } from './wallet/fee.js';
import { quoteCurrencies, quoteCurrency, setQuoteCurrency } from './wallet/quote.js';
import { lockChoices, lockMinutes, setLockMinutes, askForTransactions, setAskForTransactions } from './wallet/security.js';

class LmSettings extends DrawerElement {
    static properties = {
        theme: { state: true },
        quote: { state: true },
        picking: { state: true },
        fee: { state: true },
        feeText: { state: true },
        lockAfter: { state: true },
        askTx: { state: true }
    };

    static styles = [reset, drawerStyles, css`
        .content {
            container-type: inline-size;
            padding: 22px 20px calc(32px + var(--lm-safe-bottom));
        }
        .label {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 14px;
        }
        .label b {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .label small {
            color: var(--lm-text-3);
            font-size: 13px;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
        }
        .tile {
            position: relative;
            display: grid;
            gap: 10px;
            padding: 8px 8px 12px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text-2);
            font: inherit;
            font-size: 14px;
            font-weight: 500;
            text-align: center;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
            transition: box-shadow 0.25s, background 0.25s, color 0.25s, transform 0.15s;
        }
        .tile:hover {
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
        }
        .tile:active {
            transform: scale(0.97);
        }
        .tile[aria-checked='true'] {
            background: var(--lm-menu-hover);
            box-shadow: inset 0 0 0 2px var(--lm-brand), 0 0 18px rgba(var(--lm-brand-rgb), 0.25);
            color: var(--lm-text);
        }
        .pick,
        .option {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-3);
            font: inherit;
            text-align: left;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }
        .pick {
            min-height: 58px;
            padding: 8px 14px 8px 12px;
            border-radius: var(--lm-radius);
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            transition: box-shadow 0.25s;
        }
        .pick:hover {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .option {
            flex: none;
            padding: 9px 8px;
        }
        .option:hover {
            background: var(--lm-menu-hover);
        }
        .option[aria-checked='true'] {
            background: rgba(var(--lm-brand-rgb), 0.08);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.4);
            color: var(--lm-brand);
        }
        .symbol {
            display: grid;
            place-items: center;
            flex: none;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background: var(--lm-surface-3);
            box-shadow: 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-brand);
            font-size: 17px;
            font-weight: 600;
        }
        .what {
            flex: 1;
            min-width: 0;
        }
        .what b {
            display: block;
            color: var(--lm-text);
            font-size: 15px;
        }
        .what small {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .sheet-scrim {
            position: absolute;
            inset: 0;
            z-index: 10;
            background: rgba(3, 5, 9, 0.6);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s;
        }
        .sheet-scrim.on {
            opacity: 1;
            pointer-events: auto;
        }
        .sheet {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 11;
            display: flex;
            flex-direction: column;
            max-height: 78%;
            padding: 22px 20px calc(20px + var(--lm-safe-bottom));
            border-radius: var(--lm-radius-lg) var(--lm-radius-lg) 0 0;
            background: var(--lm-surface);
            transform: translateY(102%);
            transition: transform 0.42s var(--lm-ease);
        }
        .sheet.on {
            box-shadow: 0 -1px 0 var(--lm-line-strong), 0 -30px 60px rgba(0, 0, 0, 0.5);
            transform: none;
        }
        .sheet h4 {
            flex: none;
            margin-bottom: 14px;
            font-family: var(--lm-display);
            font-size: 20px;
            font-weight: 700;
            letter-spacing: 0.03em;
            text-align: center;
            text-transform: uppercase;
        }
        .options {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-height: 0;
            margin: 0 -8px;
            padding: 0 8px;
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
        }
        .shot {
            position: relative;
            display: grid;
            align-content: center;
            gap: 7px;
            aspect-ratio: 16 / 10;
            padding: 12px;
            border-radius: 7px;
            background: var(--bg);
            overflow: hidden;
        }
        .shot .card {
            display: grid;
            gap: 5px;
            padding: 8px 8px 8px 11px;
            border-radius: 5px;
            background: var(--surface);
            box-shadow: inset 2px 0 0 var(--color), inset 0 0 0 1px color-mix(in srgb, var(--color) 22%, transparent);
        }
        .shot i {
            display: block;
            height: 5px;
            border-radius: 3px;
            background: color-mix(in srgb, var(--color) 70%, transparent);
        }
        .shot i + i {
            width: 64%;
            background: rgba(255, 255, 255, 0.28);
        }
        .shot .pill {
            justify-self: start;
            width: 46%;
            height: 12px;
            border-radius: 3px;
            background: var(--color);
            box-shadow: 0 0 12px color-mix(in srgb, var(--color) 60%, transparent);
        }
        .check {
            position: absolute;
            top: 14px;
            right: 14px;
            display: grid;
            place-items: center;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: var(--lm-brand);
            color: var(--lm-on-primary);
        }
        .fees {
            margin-top: 20px;
        }
        .feerow {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 12px;
        }
        .levels {
            position: relative;
            display: grid;
            grid-template-columns: 1fr 1fr;
            height: 44px;
            padding: 3px;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .levels .knob {
            position: absolute;
            top: 3px;
            bottom: 3px;
            left: 3px;
            width: calc(50% - 3px);
            border-radius: calc(var(--lm-radius) - 2px);
            background: var(--lm-menu-hover);
            box-shadow: inset 0 0 0 2px var(--lm-brand);
            transition: transform 0.3s var(--lm-ease);
        }
        .levels.right .knob {
            transform: translateX(100%);
        }
        .levels button {
            position: relative;
            border: 0;
            background: none;
            color: var(--lm-text-2);
            font: inherit;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
            transition: color 0.25s;
        }
        .levels button:hover,
        .levels button[aria-checked='true'] {
            color: var(--lm-text);
        }
        .feebox {
            display: flex;
            align-items: center;
            gap: 8px;
            height: 44px;
            padding: 0 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text-3);
            font-size: 14px;
            cursor: text;
        }
        .feebox:focus-within {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .levels.many {
            grid-template-columns: repeat(var(--n), 1fr);
        }
        .levels.many .knob {
            width: calc((100% - 6px) / var(--n));
            transform: translateX(calc(var(--i) * 100%));
        }
        .security {
            margin-top: 28px;
        }
        .onoff {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            width: 100%;
            margin-top: 12px;
            padding: 12px 14px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-cell);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text);
            font: inherit;
            font-size: 14px;
            font-weight: 500;
            text-align: left;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
            transition: box-shadow 0.25s;
        }
        .onoff:hover {
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
        }
        .toggle {
            position: relative;
            flex: none;
            width: 40px;
            height: 24px;
            border-radius: 12px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            transition: background 0.25s, box-shadow 0.25s;
        }
        .toggle::after {
            content: '';
            position: absolute;
            top: 3px;
            left: 3px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: var(--lm-text-3);
            transition: transform 0.25s var(--lm-ease), background 0.25s;
        }
        .onoff[aria-checked='true'] .toggle {
            background: rgba(var(--lm-brand-rgb), 0.15);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .onoff[aria-checked='true'] .toggle::after {
            background: var(--lm-brand);
            transform: translateX(16px);
        }
        .hint {
            margin-top: 10px;
            color: var(--lm-text-3);
            font-size: 13px;
            line-height: 1.45;
        }
        .feebox input {
            flex: 1;
            min-width: 0;
            border: 0;
            background: none;
            color: var(--lm-text);
            font: inherit;
            font-size: 16px;
            font-variant-numeric: tabular-nums;
            outline: none;
        }
        @container (max-width: 379px) {
            .grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
            }
        }
        @container (max-width: 329px) {
            .feerow {
                grid-template-columns: minmax(0, 1fr);
                gap: 10px;
            }
        }
        @container (max-width: 300px) {
            .grid,
            .feerow {
                gap: 8px;
            }
            .tile {
                font-size: 13px;
            }
        }
    `];

    constructor() {
        super();
        this.theme = currentTheme();
        this.quote = quoteCurrency();
        this.picking = false;
        this.fee = feeChoice();
        this.feeText = '';
        this.lockAfter = lockMinutes();
        this.askTx = askForTransactions();
    }

    firstUpdated() {
        super.firstUpdated();
        dismissable(this, {
            axis: 'y',
            sheet: () => this.renderRoot.querySelector('.sheet'),
            scrim: () => this.renderRoot.querySelector('.sheet-scrim'),
            enabled: () => this.open && this.picking,
            dismiss: () => { this.picking = false; }
        });
    }

    closed() {
        this.picking = false;
    }

    opened() {
        this.theme = currentTheme();
        this.quote = quoteCurrency();
        this.lockAfter = lockMinutes();
        this.askTx = askForTransactions();
        this.fee = feeChoice();
        this.#showFee();
    }

    #showFee() {
        this.feeText = toXlm(this.fee.custom ?? feeLevels.find((l) => l.id === this.fee.level).stroops);
    }

    #feeLevel() {
        if (!this.fee.custom) {
            return this.fee.level;
        }
        return this.fee.custom <= feeLevels[0].stroops ? 'standard' : 'fast';
    }

    #setLevel(id) {
        this.fee = { level: id };
        setFeeChoice(id);
        this.#showFee();
    }

    #typeFee(e) {
        const stroops = fromXlm(e.target.value);
        if (!stroops) {
            this.#showFee();
            return;
        }
        this.fee = { custom: Math.min(Math.max(stroops, MIN_FEE), MAX_FEE) };
        setFeeChoice(this.fee.custom);
        this.#showFee();
        e.target.value = this.feeText;
    }

    #pick(id) {
        this.theme = id;
        applyTheme(id);
    }

    #openQuotes() {
        this.picking = true;
        this.renderRoot.querySelector('.option[aria-checked="true"]')?.scrollIntoView({ block: 'nearest' });
    }

    #pickQuote(code) {
        this.quote = code;
        setQuoteCurrency(code);
        this.picking = false;
    }

    #currency(c) {
        return html`<span class="symbol" aria-hidden="true">${c.symbol}</span><span class="what"><b>${c.code}</b><small>${c.name}</small></span>`;
    }

    #quoteSheet() {
        return html`
            <div class="sheet-scrim ${this.picking ? 'on' : ''}" @click=${() => { this.picking = false; }}></div>
            <div class="sheet ${this.picking ? 'on' : ''}" role="dialog" aria-label="Quote currency" ?inert=${!this.picking}>
                <h4>Quote currency</h4>
                <div class="options" role="radiogroup" aria-label="Quote currency">
                    ${quoteCurrencies.map((c) => html`
                        <button class="option" role="radio" aria-checked=${this.quote === c.code ? 'true' : 'false'} @click=${() => this.#pickQuote(c.code)}>${this.#currency(c)}${this.quote === c.code ? icons.check(18) : ''}</button>`)}
                </div>
            </div>`;
    }

    render() {
        return html`
            ${this.shell('Settings', icons.settings(18), html`
                <div class="content">
                    <p class="label"><b>Theme</b><small>On this device</small></p>
                    <div class="grid" role="radiogroup" aria-label="Theme">
                        ${themes.map((t) => html`
                            <button class="tile" role="radio" aria-checked=${this.theme === t.id ? 'true' : 'false'} @click=${() => this.#pick(t.id)}
                                style="--bg:${t.swatch[0]}; --surface:${t.swatch[1]}; --color:${t.swatch[2]}">
                                <span class="shot" aria-hidden="true"><span class="card"><i></i><i></i></span><span class="pill"></span></span>
                                ${t.name}
                                ${this.theme === t.id ? html`<span class="check">${icons.check(14)}</span>` : ''}
                            </button>`)}
                    </div>
                    <p class="label fees"><b>Quote currency</b><small>On this device</small></p>
                    <button class="pick" aria-haspopup="dialog" aria-expanded=${this.picking ? 'true' : 'false'} @click=${this.#openQuotes}>${this.#currency(quoteCurrencies.find((c) => c.code === this.quote))}${icons.down(16)}</button>
                    <p class="label fees"><b>Network fee</b><small>Stellar wallet</small></p>
                    <div class="feerow">
                        <div class="levels ${this.#feeLevel() === 'fast' ? 'right' : ''}" role="radiogroup" aria-label="Network fee">
                            <i class="knob"></i>
                            ${feeLevels.map((l) => html`
                                <button role="radio" aria-checked=${this.#feeLevel() === l.id ? 'true' : 'false'} @click=${() => this.#setLevel(l.id)}>${l.name}</button>`)}
                        </div>
                        <label class="feebox">
                            <input inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Fee in XLM" placeholder="…"
                                .value=${this.feeText} @change=${this.#typeFee} @keydown=${(e) => { if (e.key === 'Enter') e.target.blur(); }}>
                            <span>XLM</span>
                        </label>
                    </div>
                    <p class="hint">You may pay less, but never more.</p>
                    <p class="label security"><b>Lock after</b><small>Litemint Account</small></p>
                    <div class="levels many" role="radiogroup" aria-label="Lock after" style="--n:${lockChoices.length}; --i:${Math.max(0, lockChoices.findIndex((c) => c.minutes === this.lockAfter))}">
                        <i class="knob"></i>
                        ${lockChoices.map((c) => html`
                            <button role="radio" aria-checked=${this.lockAfter === c.minutes ? 'true' : 'false'} @click=${() => { this.lockAfter = c.minutes; setLockMinutes(c.minutes); }}>${c.name}</button>`)}
                    </div>
                    <button class="onoff" role="switch" aria-checked=${this.askTx ? 'true' : 'false'} @click=${() => { this.askTx = !this.askTx; setAskForTransactions(this.askTx); }}>
                        Ask PIN for every transaction<span class="toggle" aria-hidden="true"></span>
                    </button>
                </div>`, this.#quoteSheet())}`;
    }
}

customElements.define('lm-settings', LmSettings);
