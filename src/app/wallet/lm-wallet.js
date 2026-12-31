/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, svg, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { renderSVG } from 'uqr';
import { Asset } from '@stellar/stellar-base';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { social, litemintMark } from '@/ui/social.js';
import { createWords, cleanWords, kindOf } from './core.js';
import { wallets, legacyAddress } from './wallets.js';
import { identicon } from '@/ui/identicon.js';
import { loadAccount, baseReserve, reserveOf, history, pay, trust, assetInfo, assetOf, isAddress, domainTokens } from './stellar.js';
import { marketItem, marketLink, isCyberbrawlCard, loadCardElement, loadModelViewer, toCount, toAmount } from './collectible.js';
import { session, call } from '../session.js';
import { back } from '@/ui/back.js';
import { dismissable } from '@/ui/dismiss.js';
import { drawerStyles } from '@/ui/drawer.js';
import { askForTransactions } from './security.js';
import { loadRates, xlmValue, quoteText } from './quote.js';
import { profileCard, profileStyles, faceOf } from '../profile.js';
import '@/ui/lm-swiper.js';

const short = (address) => `${address.slice(0, 5)}…${address.slice(-5)}`;
const amount = (value) => {
    const n = Number(value);
    return n.toLocaleString('en-US', { maximumFractionDigits: n >= 1000 ? 2 : n >= 1 ? 4 : 7 });
};
const plain = (n) => (n > 0 ? (Math.floor(n * 1e7) / 1e7).toFixed(7).replace(/\.?0+$/, '') : '0');
const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i -= 1) {
        const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const ago = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'now';
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    if (s < 86400) return `${Math.floor(s / 3600)}h`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)}d`;
    return new Date(iso).toLocaleDateString();
};

class LmWallet extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        screen: { state: true },
        dir: { state: true },
        wallet: { state: true },
        account: { state: true },
        infos: { state: true },
        metas: { state: true },
        rates: { state: true },
        values: { state: true },
        cardReady: { state: true },
        cardFailed: { state: true },
        modelReady: { state: true },
        ops: { state: true },
        reserve: { state: true },
        tab: { state: true },
        draft: { state: true },
        error: { state: true },
        busy: { state: true },
        toast: { state: true },
        sheet: { state: true },
        pin: { state: true },
        user: { state: true },
        switcher: { state: true },
        menu: { state: true },
        sel: { state: true },
        assetMenu: { state: true },
        picker: { state: true },
        faces: { state: true },
        legacyPick: { state: true },
        sheetLeaving: { state: true },
        signingIn: { state: true },
        promptDismissed: { state: true },
        paying: { state: true },
        face: { state: true }
    };

    static styles = [reset, buttons, drawerStyles, profileStyles, css`
        .switch {
            position: relative;
            min-width: 0;
        }
        .switch > button {
            display: flex;
            align-items: center;
            gap: 8px;
            max-width: min(260px, 100%);
            height: 40px;
            padding: 0 10px 0 8px;
            border: 0;
            border-radius: 4px;
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text);
            font-family: var(--lm-display);
            font-size: 15px;
            font-weight: 700;
            letter-spacing: 0.024em;
            cursor: pointer;
            transition: box-shadow 0.25s, color 0.25s;
        }
        .switch > button:hover {
            color: var(--lm-text);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .switch > button span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .switch .list {
            position: absolute;
            top: calc(100% + 8px);
            left: 0;
            z-index: 5;
            display: flex;
            flex-direction: column;
            width: min(340px, calc(var(--w) - 24px));
            max-height: calc(100dvh - 96px);
            padding: 6px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: var(--lm-shadow), 0 0 0 1px var(--lm-line-strong);
            animation: pop 0.22s var(--lm-ease);
            transform-origin: top left;
        }
        .switch .list button {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-2);
            font: inherit;
            font-size: 14px;
            text-align: left;
            cursor: pointer;
        }
        .switch .list button:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-text);
        }
        .switch .wallets {
            display: grid;
            gap: 2px;
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
        }
        .switch .foot {
            display: grid;
            flex: none;
            margin-top: 4px;
            padding-top: 4px;
            box-shadow: inset 0 1px 0 var(--lm-line);
        }
        .switch .av {
            display: grid;
            flex: none;
            width: 34px;
            height: 34px;
            border-radius: 8px;
        }
        .identicon {
            flex: none;
            display: block;
        }
        .locked {
            display: contents;
        }
        .locked > * {
            filter: blur(9px);
            opacity: 0.7;
            user-select: none;
        }
        .sheet-scrim.under-head {
            top: 64px;
        }
        .drawer.prompting header {
            position: relative;
            z-index: 12;
        }
        .switch .list .what b {
            color: var(--lm-text);
            font-size: 14px;
        }
        .switch .list .what small {
            font-family: ui-monospace, monospace;
            font-size: 11px;
        }
        .pwrap {
            container-type: inline-size;
        }
        .switch .list .what small code {
            color: var(--lm-brand);
            font: inherit;
        }
        .gface {
            display: grid;
            flex: none;
            border-radius: 4px;
            overflow: hidden;
        }
        .gface .face {
            width: 100%;
            height: 100%;
            transform: scale(1.4);
        }
        .switch .list button.on {
            border-radius: 0 4px 4px 0;
            background: rgba(var(--lm-brand-rgb), 0.08);
            box-shadow: inset 2px 0 0 var(--lm-brand);
        }

        .screen {
            padding: 22px 20px calc(32px + var(--lm-safe-bottom));
            animation: in-fwd 0.45s var(--lm-ease) both;
        }
        .screen.rev {
            animation-name: in-back;
        }
        @keyframes in-fwd {
            from { opacity: 0; transform: translateX(28px); }
        }
        @keyframes in-back {
            from { opacity: 0; transform: translateX(-28px); }
        }

        .back {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            height: 40px;
            margin: -8px 0 12px -8px;
            padding: 0 14px 0 6px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-2);
            font: inherit;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: color 0.2s, background 0.2s;
        }
        .back:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-text);
        }
        h3 {
            font-family: var(--lm-display);
            font-size: 23px;
            font-weight: 700;
            line-height: 1.05;
            letter-spacing: 0.024em;
            text-transform: uppercase;
        }
        .lead {
            margin: 8px 0 22px;
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.55;
        }
        .label {
            margin: 26px 0 10px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .wide {
            width: 100%;
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .btn[disabled] {
            opacity: 0.45;
            cursor: default;
            pointer-events: none;
        }
        .error {
            margin-top: 12px;
            color: var(--lm-live);
            font-size: 14px;
            animation: shake 0.4s;
        }
        @keyframes shake {
            20%, 60% { transform: translateX(-5px); }
            40%, 80% { transform: translateX(5px); }
        }

        .orb {
            position: relative;
            display: grid;
            place-items: center;
            width: 132px;
            height: 132px;
            margin: 18px auto 26px;
            color: var(--lm-brand);
        }
        .orb::before,
        .orb::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            border: 1px solid var(--lm-line-strong);
        }
        .orb::before {
            inset: 14px;
            background: radial-gradient(circle, rgba(var(--lm-brand-rgb), 0.16), transparent 70%);
            box-shadow: 0 0 40px rgba(var(--lm-brand-rgb), 0.18);
        }
        .orb::after {
            border-style: dashed;
            animation: spin 24s linear infinite;
        }
        .orb i {
            position: absolute;
            top: -3px;
            left: 50%;
            width: 6px;
            height: 6px;
            margin-left: -3px;
            border-radius: 50%;
            background: var(--lm-brand);
            box-shadow: 0 0 10px var(--lm-brand);
            transform-origin: 3px 69px;
            animation: spin 6s linear infinite;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .center {
            text-align: center;
        }
        .choices {
            display: grid;
            gap: 10px;
        }
        .safe {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            margin-top: 18px;
            color: var(--lm-gold);
            font-size: 14px;
            line-height: 1.45;
        }
        .safe svg {
            flex: none;
            margin-top: 1px;
        }
        .choice {
            display: flex;
            align-items: center;
            gap: 14px;
            width: 100%;
            padding: 16px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text);
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: box-shadow 0.25s, background 0.25s, transform 0.25s var(--lm-ease);
        }
        .choice:hover {
            background: var(--lm-surface-2);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .choice:active {
            transform: scale(0.99);
        }
        .choice .g {
            display: grid;
            place-items: center;
            flex: none;
            width: 44px;
            height: 44px;
            border-radius: 4px;
            background: rgba(var(--lm-brand-rgb), 0.1);
            color: var(--lm-brand);
        }
        .choice b {
            display: block;
            font-size: 16px;
        }
        .choice small {
            display: block;
            margin-top: 2px;
            color: var(--lm-text-3);
            font-size: 13px;
        }
        .choice .go {
            margin-left: auto;
            color: var(--lm-text-3);
            transition: transform 0.25s var(--lm-ease), color 0.25s;
        }
        .choice:hover .go {
            color: var(--lm-brand);
            transform: translateX(3px);
        }

        .steps {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 6px;
            margin-bottom: 20px;
        }
        .steps i {
            height: 3px;
            border-radius: 2px;
            background: var(--lm-line-strong);
            overflow: hidden;
        }
        .steps i::after {
            content: '';
            display: block;
            height: 100%;
            background: var(--lm-brand);
            box-shadow: 0 0 8px var(--lm-brand);
            transform: scaleX(0);
            transform-origin: left;
            transition: transform 0.6s var(--lm-ease);
        }
        .steps i.done::after {
            transform: scaleX(1);
        }

        .seg {
            position: relative;
            display: inline-grid;
            grid-template-columns: 1fr 1fr;
            padding: 3px;
            margin-bottom: 14px;
            border-radius: 4px;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
        }
        .seg button {
            position: relative;
            z-index: 1;
            height: 30px;
            padding: 0 14px;
            border: 0;
            background: none;
            color: var(--lm-text-3);
            font: inherit;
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
            width: calc(50% - 3px);
            border-radius: 3px;
            background: rgba(var(--lm-brand-rgb), 0.12);
            transition: transform 0.35s var(--lm-ease);
        }
        .seg.right .knob {
            transform: translateX(100%);
        }

        .words {
            position: relative;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            padding: 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .words span {
            display: flex;
            align-items: baseline;
            gap: 7px;
            padding: 8px 9px;
            border-radius: 4px;
            background: var(--lm-bg-deep);
            font-size: 14px;
            font-weight: 600;
            transition: filter 0.5s var(--lm-ease);
            animation: rise 0.4s var(--lm-ease) both;
            animation-delay: calc(var(--k) * 25ms);
        }
        .words span em {
            min-width: 14px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-style: normal;
            font-variant-numeric: tabular-nums;
        }
        @keyframes rise {
            from { opacity: 0; transform: translateY(6px); }
        }
        .words.hidden span {
            filter: blur(7px);
        }
        .veil {
            position: absolute;
            inset: 0;
            display: grid;
            place-content: center;
            justify-items: center;
            gap: 8px;
            border: 0;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-bg-rgb), 0.35);
            color: var(--lm-text);
            font: inherit;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: opacity 0.4s;
        }
        .veil span {
            display: grid;
            place-items: center;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: rgba(var(--lm-brand-rgb), 0.14);
            color: var(--lm-brand);
            box-shadow: 0 0 24px rgba(var(--lm-brand-rgb), 0.25);
        }
        .row-actions {
            display: flex;
            gap: 8px;
            margin: 12px 0 18px;
        }
        .chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            height: 34px;
            padding: 0 12px;
            border: 0;
            border-radius: 4px;
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text-2);
            font: inherit;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: box-shadow 0.25s, color 0.25s;
        }
        .chip:hover {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .chip[disabled] {
            opacity: 0.4;
            pointer-events: none;
        }

        .ask {
            margin-bottom: 14px;
            font-size: 15px;
            color: var(--lm-text-2);
        }
        .ask b {
            color: var(--lm-brand);
            font-family: var(--lm-display);
            font-size: 18px;
        }
        .picks {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
        }
        .picks button {
            height: 48px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text);
            font: inherit;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: box-shadow 0.2s, color 0.2s, background 0.2s;
            animation: rise 0.35s var(--lm-ease) both;
            animation-delay: calc(var(--k) * 40ms);
        }
        .picks button:hover {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .picks button.bad {
            color: var(--lm-live);
            box-shadow: inset 0 0 0 1px var(--lm-live);
            animation: shake 0.4s;
        }
        .dots {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-top: 22px;
        }
        .dots i {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--lm-line-strong);
            transition: background 0.3s, box-shadow 0.3s, transform 0.3s var(--lm-ease);
        }
        .dots i.on {
            background: var(--lm-brand);
            box-shadow: 0 0 10px var(--lm-brand);
            transform: scale(1.15);
        }

        .pin {
            position: relative;
            display: flex;
            justify-content: center;
            gap: 10px;
            margin: 8px 0 4px;
            cursor: text;
        }
        .pin input {
            position: absolute;
            inset: 0;
            width: 100%;
            opacity: 0;
            font-size: 16px;
            caret-color: transparent;
        }
        .pin .cell {
            display: grid;
            place-items: center;
            width: 46px;
            height: 56px;
            border-radius: 4px;
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            transition: box-shadow 0.2s, background 0.2s, width 0.2s;
        }
        .pin:focus-within .cell.cur {
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 14px rgba(var(--lm-brand-rgb), 0.2);
        }
        .pin .cell i {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: var(--lm-text);
            animation: dot 0.25s var(--lm-ease);
        }
        @keyframes dot {
            from { transform: scale(0); }
        }
        .pin.bad {
            animation: shake 0.4s;
        }
        .pin.bad .cell {
            box-shadow: inset 0 0 0 1px var(--lm-live);
        }
        .pin.free {
            gap: 8px;
        }
        .pin.free .cell {
            width: 30px;
            height: 46px;
        }
        .field.secret {
            margin: 8px 0 4px;
        }
        .field.secret.bad {
            animation: shake 0.4s;
        }
        .field.secret.bad .control {
            box-shadow: inset 0 0 0 1px var(--lm-live);
        }

        .done {
            display: grid;
            place-items: center;
            width: 96px;
            height: 96px;
            margin: 26px auto 22px;
            border-radius: 50%;
            color: var(--lm-new);
            background: rgba(110, 232, 58, 0.08);
            box-shadow: 0 0 0 1px rgba(110, 232, 58, 0.35), 0 0 50px rgba(110, 232, 58, 0.18);
            animation: burst 0.7s var(--lm-ease) both;
        }
        .done svg {
            stroke-dasharray: 30;
            stroke-dashoffset: 30;
            animation: draw 0.5s 0.35s var(--lm-ease) forwards;
        }
        @keyframes burst {
            from { transform: scale(0.4); opacity: 0; }
            60% { transform: scale(1.06); }
        }
        @keyframes draw {
            to { stroke-dashoffset: 0; }
        }

        .field {
            display: grid;
            gap: 7px;
            margin-bottom: 14px;
        }
        .field > span {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .tick {
            position: relative;
            display: flex;
            align-items: center;
            gap: 10px;
            margin: -4px 0 18px;
            color: var(--lm-text-2);
            font-size: 14px;
            cursor: pointer;
        }
        .tick input {
            position: absolute;
            opacity: 0;
            pointer-events: none;
        }
        .tick .box {
            display: grid;
            place-items: center;
            flex: none;
            width: 20px;
            height: 20px;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: transparent;
            transition: background 0.2s, box-shadow 0.2s, color 0.2s;
        }
        .tick:hover .box {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .tick input:focus-visible + .box {
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 0 3px rgba(var(--lm-brand-rgb), 0.15);
        }
        .tick input:checked + .box {
            background: rgba(var(--lm-brand-rgb), 0.12);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
            color: var(--lm-brand);
        }
        .control input:disabled {
            opacity: 0.4;
        }
        .field > span em {
            font-style: normal;
            letter-spacing: 0;
            text-transform: none;
        }
        .field > span em.ok {
            color: var(--lm-new);
        }
        .field > span em.no {
            color: var(--lm-live);
        }
        .control {
            display: flex;
            align-items: center;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            transition: box-shadow 0.2s;
        }
        .control:focus-within {
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 0 3px rgba(var(--lm-brand-rgb), 0.1);
        }
        .control input,
        .control textarea,
        .control select {
            flex: 1;
            min-width: 0;
            height: 48px;
            padding: 0 14px;
            border: 0;
            background: none;
            color: var(--lm-text);
            font: inherit;
            font-size: 16px;
            outline: none;
        }
        .control textarea {
            height: 112px;
            padding: 12px 14px;
            resize: none;
            line-height: 1.5;
        }
        .control select option {
            background: var(--lm-surface);
        }
        .control .in {
            margin-right: 6px;
            height: 34px;
            padding: 0 10px;
            border: 0;
            border-radius: 4px;
            background: rgba(var(--lm-brand-rgb), 0.1);
            color: var(--lm-brand);
            font: inherit;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            cursor: pointer;
        }
        .mono {
            font-family: ui-monospace, monospace;
        }

        .rail {
            display: flex;
            gap: 10px;
            margin: 0 -20px;
            padding: 0 20px;
            scroll-padding: 0 20px;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
            overscroll-behavior-x: contain;
        }
        .rail::-webkit-scrollbar {
            display: none;
        }
        .rail .bal {
            flex: none;
            width: 100%;
            scroll-snap-align: start;
        }
        .rail.many .bal {
            width: calc(100% - 34px);
            cursor: pointer;
        }
        .bal {
            position: relative;
            padding: 18px 20px 20px;
            border-radius: var(--lm-radius);
            background:
                radial-gradient(120% 120% at 100% 0%, rgba(var(--lm-brand-rgb), 0.14), transparent 55%),
                linear-gradient(160deg, var(--lm-surface-2), var(--lm-surface));
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            overflow: hidden;
            transition: box-shadow 0.3s, opacity 0.3s;
        }
        .rail.many .bal:not(.on) {
            opacity: 0.6;
        }
        .rail.many .bal.on {
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.45);
        }
        .bal .k {
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .bal-top {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .bal-top .coin {
            width: 32px;
            height: 32px;
        }
        .bal .big {
            display: flex;
            align-items: baseline;
            gap: 8px;
            margin: 14px 0 6px;
            font-family: var(--lm-display);
            font-size: 31px;
            font-weight: 700;
            line-height: 1;
            font-variant-numeric: tabular-nums;
            overflow-wrap: anywhere;
        }
        .bal .big small {
            color: var(--lm-text-2);
            font-size: 18px;
        }
        .bal .free {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .bal .worth {
            margin-bottom: 6px;
            color: var(--lm-text-2);
            font-size: 14px;
            font-variant-numeric: tabular-nums;
        }
        .body.fixed {
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .body.fixed .screen {
            display: flex;
            flex: 1;
            flex-direction: column;
            min-height: 0;
            padding-bottom: 0;
        }
        .body.fixed .top {
            flex: none;
        }
        .body.fixed .scroll {
            flex: 1;
            min-height: 0;
            margin: 0 -20px;
            padding: 12px 20px calc(24px + var(--lm-safe-bottom));
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
        }
        lm-swiper.bals {
            --inset: 20px;
            --gap: 10px;
            margin: 0 -20px;
        }
        lm-swiper.bals .bal {
            width: calc(100% - 20px);
        }
        lm-swiper.bals.many .bal {
            width: calc(100% - 52px);
            cursor: grab;
        }
        lm-swiper.bals.many .bal:not(.on) {
            opacity: 0.55;
        }
        .pick {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            min-height: 58px;
            padding: 8px 12px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: box-shadow 0.2s;
        }
        .pick:hover {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .pick .go {
            color: var(--lm-text-3);
        }
        .sheet.picker {
            display: flex;
            flex-direction: column;
            max-height: 78%;
        }
        .picker .search {
            display: flex;
            align-items: center;
            gap: 8px;
            flex: none;
            margin: 4px 0 8px;
            padding-left: 12px;
            color: var(--lm-text-3);
        }
        .picker .options {
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
            margin: 0 -8px;
            padding: 0 8px;
        }
        .picker .item.tap {
            padding: 11px 8px;
            border-radius: 4px;
        }
        .pick.found {
            margin-bottom: 14px;
        }
        .pick.found:disabled {
            cursor: default;
        }
        .pick.found:disabled:hover {
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
        }
        .picker .added {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            flex: none;
            color: var(--lm-new);
            font-size: 12.5px;
        }
        .picker .item.chosen {
            background: rgba(var(--lm-brand-rgb), 0.08);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.4);
        }
        .opts .who .tags {
            display: flex;
            gap: 6px;
            margin-top: 6px;
        }
        .rail-dots {
            display: flex;
            justify-content: center;
            gap: 6px;
            margin-top: 10px;
        }
        .rail-dots button {
            width: 6px;
            height: 6px;
            padding: 0;
            border: 0;
            border-radius: 3px;
            background: var(--lm-line-strong);
            cursor: pointer;
            transition: width 0.35s var(--lm-ease), background 0.3s;
        }
        .rail-dots .count {
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
        }
        .rail-dots button.on {
            width: 18px;
            background: var(--lm-brand);
        }
        .id-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 12px;
        }
        .id-row .addr {
            margin: 0;
        }
        .cta-row {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            margin-top: 12px;
            padding: 12px 14px;
            border: 0;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-brand-rgb), 0.06);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.35);
            color: var(--lm-text-2);
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: box-shadow 0.25s, background 0.25s;
        }
        .cta-row:hover {
            background: rgba(var(--lm-brand-rgb), 0.1);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .cta-row .g {
            display: grid;
            place-items: center;
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 4px;
            background: rgba(var(--lm-brand-rgb), 0.12);
            color: var(--lm-brand);
        }
        .cta-row span:nth-child(2) {
            flex: 1;
        }
        .cta-row b {
            display: block;
            color: var(--lm-text);
            font-size: 14px;
        }
        .cta-row small {
            font-size: 12px;
        }
        .item.tap {
            width: 100%;
            border: 0;
            background: none;
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: background 0.2s;
        }
        .item.tap:hover {
            background: var(--lm-menu-hover);
        }
        .item.tap .go {
            color: var(--lm-text-3);
            transition: transform 0.25s var(--lm-ease), color 0.25s;
        }
        .item.tap:hover .go {
            color: var(--lm-brand);
            transform: translateX(2px);
        }
        .acts.two {
            grid-template-columns: repeat(2, 1fr);
        }
        .facts {
            margin-top: 14px;
        }
        .facts .okb {
            color: var(--lm-brand);
        }
        .addr.in {
            margin: 0;
            height: 26px;
            font-size: 12px;
        }
        .scroll .item.tap {
            padding: 12px;
            border-radius: 4px;
        }
        .scroll .item.tap.on {
            border-radius: 0 4px 4px 0;
            background: rgba(var(--lm-brand-rgb), 0.08);
            box-shadow: inset 2px 0 0 var(--lm-brand);
        }
        .item.tap.open {
            position: relative;
            z-index: 6;
        }
        .amenu .list button {
            white-space: nowrap;
        }
        .amenu {
            margin-left: 0;
        }
        .amenu .ib,
        .ib.ghost {
            width: 34px;
            height: 34px;
        }
        .ib.ghost {
            visibility: hidden;
        }
        .opts .list button:disabled {
            opacity: 1;
            color: var(--lm-text-3);
            cursor: default;
            background: none;
        }
        .start {
            display: grid;
            justify-items: center;
            gap: 10px;
            padding: 22px 0 8px;
        }
        .start p {
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .start .addr {
            margin: 0;
        }
        .qr.mini {
            width: 168px;
            margin: 0;
            padding: 10px;
        }
        .hero {
            position: relative;
            padding: 20px;
            border-radius: var(--lm-radius);
            background:
                radial-gradient(120% 120% at 100% 0%, rgba(var(--lm-brand-rgb), 0.14), transparent 55%),
                linear-gradient(160deg, var(--lm-surface-2), var(--lm-surface));
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            overflow: hidden;
        }
        .hero::after {
            content: '';
            position: absolute;
            right: -30px;
            bottom: -40px;
            width: 160px;
            height: 160px;
            border-radius: 50%;
            border: 1px dashed var(--lm-line-strong);
            animation: spin 40s linear infinite;
            pointer-events: none;
        }
        .hero .k {
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .hero .big {
            display: flex;
            align-items: baseline;
            gap: 8px;
            margin: 6px 0 8px;
            font-family: var(--lm-display);
            font-size: 33px;
            font-weight: 700;
            line-height: 1;
            font-variant-numeric: tabular-nums;
        }
        .hero .big small {
            color: var(--lm-text-2);
            font-size: 18px;
        }
        .hero .free {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .addr {
            position: relative;
            z-index: 1;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-top: 14px;
            height: 32px;
            padding: 0 10px;
            border: 0;
            border-radius: 4px;
            background: rgba(var(--lm-bg-rgb), 0.5);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text-2);
            font-family: ui-monospace, monospace;
            font-size: 13px;
            cursor: pointer;
            transition: box-shadow 0.2s, color 0.2s;
        }
        .addr:hover {
            color: var(--lm-text);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .tags {
            position: absolute;
            top: 18px;
            right: 18px;
            display: flex;
            gap: 6px;
        }
        .tag {
            padding: 3px 8px;
            border-radius: 4px;
            background: rgba(var(--lm-bg-rgb), 0.55);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text-2);
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.1em;
            text-transform: uppercase;
        }
        .tag.cl {
            margin-left: 8px;
            padding: 2px 6px;
            vertical-align: 2px;
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.5);
            font-family: inherit;
            font-size: 9px;
        }
        .coin.hex {
            width: 40px;
            height: 37px;
            padding: 0;
            border-radius: 0;
            background: var(--lm-surface-3);
            box-shadow: none;
            -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'%3E%3Cpath d='M39.42%200%20L60.58%200%20Q73%200%2080.29%2012.42%20L91.9%2032.2%20Q100%2046%2091.9%2059.8%20L80.29%2079.58%20Q73%2092%2060.58%2092%20L39.42%2092%20Q27%2092%2019.71%2079.58%20L8.1%2059.8%20Q0%2046%208.1%2032.2%20L19.71%2012.42%20Q27%200%2039.42%200%20Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'%3E%3Cpath d='M39.42%200%20L60.58%200%20Q73%200%2080.29%2012.42%20L91.9%2032.2%20Q100%2046%2091.9%2059.8%20L80.29%2079.58%20Q73%2092%2060.58%2092%20L39.42%2092%20Q27%2092%2019.71%2079.58%20L8.1%2059.8%20Q0%2046%208.1%2032.2%20L19.71%2012.42%20Q27%200%2039.42%200%20Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
        }
        .bal-top .coin.hex {
            width: 35px;
            height: 32px;
        }
        .coin.hex img,
        .coin.hex > span {
            display: grid;
            place-items: center;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .hexbtn {
            flex: none;
            padding: 0;
            border: 0;
            background: none;
            cursor: pointer;
            filter: drop-shadow(0 0 5px rgba(var(--lm-brand-rgb), 0.45));
            transition: filter 0.25s, transform 0.25s var(--lm-ease);
        }
        .hexbtn:hover {
            filter: drop-shadow(0 0 10px rgba(var(--lm-brand-rgb), 0.8));
            transform: scale(1.06);
        }
        .cgrid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
            gap: 10px;
        }
        .ctile {
            position: relative;
            display: grid;
            justify-items: center;
            gap: 4px;
            min-width: 0;
            padding: 14px 10px 12px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: inherit;
            font: inherit;
            cursor: pointer;
            animation: rise 0.35s var(--lm-ease) both;
            animation-delay: calc(var(--k) * 35ms);
            transition: box-shadow 0.2s, background 0.2s;
        }
        .ctile:hover {
            background: var(--lm-menu-hover);
        }
        .ctile.on {
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .ctile .hexpic {
            display: grid;
            place-items: center;
            width: 84px;
            height: 77px;
            margin-bottom: 6px;
            background: var(--lm-surface-3);
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 700;
            -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'%3E%3Cpath d='M39.42%200%20L60.58%200%20Q73%200%2080.29%2012.42%20L91.9%2032.2%20Q100%2046%2091.9%2059.8%20L80.29%2079.58%20Q73%2092%2060.58%2092%20L39.42%2092%20Q27%2092%2019.71%2079.58%20L8.1%2059.8%20Q0%2046%208.1%2032.2%20L19.71%2012.42%20Q27%200%2039.42%200%20Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'%3E%3Cpath d='M39.42%200%20L60.58%200%20Q73%200%2080.29%2012.42%20L91.9%2032.2%20Q100%2046%2091.9%2059.8%20L80.29%2079.58%20Q73%2092%2060.58%2092%20L39.42%2092%20Q27%2092%2019.71%2079.58%20L8.1%2059.8%20Q0%2046%208.1%2032.2%20L19.71%2012.42%20Q27%200%2039.42%200%20Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
        }
        .ctile .hexpic img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .ctile .amenu {
            position: absolute;
            top: 6px;
            right: 6px;
        }
        .ctile .amenu .ib {
            width: 30px;
            height: 30px;
        }
        .bal-top .amenu {
            margin-left: auto;
        }
        .top {
            position: relative;
        }
        .floatmenu {
            position: absolute;
            z-index: 20;
            margin: 0;
        }
        .floatmenu .list {
            position: static;
            width: 250px;
        }
        .ctile b {
            max-width: 100%;
            overflow: hidden;
            font-size: 13px;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .ctile small {
            max-width: 100%;
            overflow: hidden;
            color: var(--lm-text-3);
            font-size: 12px;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .media {
            position: relative;
            display: grid;
            place-items: center;
            width: min(100%, 52vh);
            aspect-ratio: 1;
            margin: 0 auto 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            overflow: hidden;
        }
        .media .glow {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            filter: blur(24px) saturate(1.3);
            opacity: 0.35;
            transform: scale(1.2);
        }
        .media .still,
        .media video,
        .media model-viewer {
            position: relative;
            width: 100%;
            height: 100%;
            object-fit: contain;
        }
        .media model-viewer {
            --poster-color: transparent;
            background: transparent;
        }
        .media.card {
            width: min(100%, 44vh);
            aspect-ratio: 0.85;
            background: radial-gradient(ellipse at 50% 55%, rgba(0, 200, 255, 0.14), transparent 60%), #060b14;
        }
        .media.card cyberbrawl-card {
            position: absolute;
            inset: 0;
            z-index: 2;
            width: 100%;
            height: 100%;
            opacity: 0;
            transition: opacity 0.6s;
        }
        .media.card.drawn cyberbrawl-card {
            opacity: 1;
        }
        .media.card .still {
            opacity: 0;
        }
        .media.card.failed .still {
            opacity: 1;
        }
        .media .cardspin {
            position: absolute;
            z-index: 1;
            width: 28px;
            height: 28px;
            transition: opacity 0.3s;
        }
        .media.card.drawn .cardspin,
        .media.card.failed .cardspin {
            opacity: 0;
        }
        .sound {
            display: block;
            width: 100%;
            margin: -6px 0 18px;
            color-scheme: dark;
        }
        .cname {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 0;
        }
        .corigin {
            margin: 4px 0 12px;
        }
        a.btn {
            text-decoration: none;
        }
        .control.count input {
            text-align: center;
        }
        .control.count .step:disabled {
            opacity: 0.35;
            cursor: default;
        }
        .under {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 4px 12px;
            margin: -6px 0 14px;
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .under-amt {
            display: block;
            margin-top: 2px;
            color: var(--lm-text-3);
            font-family: var(--lm-font, inherit);
            font-size: 12px;
            font-weight: 500;
        }
        .warn {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            padding: 12px 14px;
            margin-bottom: 18px;
            border-radius: var(--lm-radius);
            background: rgba(244, 197, 66, 0.08);
            box-shadow: inset 0 0 0 1px rgba(244, 197, 66, 0.45);
            color: var(--lm-gold);
            font-size: 14px;
            line-height: 1.45;
        }
        .warn svg {
            flex: none;
            margin-top: 1px;
        }
        .tag.on {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.5);
        }
        .acts {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin-top: 12px;
        }
        .act {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            height: 46px;
            padding: 0 8px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text-2);
            font: inherit;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: box-shadow 0.25s, color 0.25s, transform 0.2s var(--lm-ease);
        }
        .act span {
            display: grid;
            place-items: center;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: rgba(var(--lm-brand-rgb), 0.1);
            color: var(--lm-brand);
            transition: transform 0.3s var(--lm-ease);
        }
        .act:hover {
            color: var(--lm-text);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .act:hover span {
            transform: translateY(-2px);
        }
        .act:active {
            transform: scale(0.97);
        }
        .act[disabled] {
            opacity: 0.4;
            pointer-events: none;
        }

        .tabs {
            position: relative;
            display: flex;
            gap: 22px;
            margin: 16px 0 0;
            box-shadow: inset 0 -1px 0 var(--lm-line);
        }
        .tabs button {
            height: 40px;
            padding: 0;
            border: 0;
            background: none;
            color: var(--lm-text-3);
            font-family: var(--lm-display);
            font-size: 13px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            cursor: pointer;
            transition: color 0.3s;
        }
        .tabs button[aria-selected='true'] {
            color: var(--lm-text);
        }
        .loading {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 0;
            color: var(--lm-text-2);
            font-size: 13px;
        }
        .loading span {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .loading .spin {
            width: 14px;
            height: 14px;
        }
        .loading b {
            color: var(--lm-text-3);
            font-weight: 600;
            font-variant-numeric: tabular-nums;
        }
        .loading em {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 2px;
            background: var(--lm-line);
        }
        .loading em::after {
            content: '';
            position: absolute;
            inset: 0;
            background: var(--lm-brand);
            transform: scaleX(var(--p));
            transform-origin: left;
            transition: transform 0.3s var(--lm-ease);
        }
        .tabs .ink {
            position: absolute;
            left: 0;
            bottom: 0;
            height: 2px;
            background: var(--lm-brand);
            box-shadow: 0 0 10px var(--lm-brand);
            transition: transform 0.4s var(--lm-ease), width 0.4s var(--lm-ease);
        }

        .item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 13px 2px;
            box-shadow: inset 0 -1px 0 var(--lm-line);
            animation: rise 0.35s var(--lm-ease) both;
            animation-delay: calc(var(--k) * 35ms);
        }
        .coin {
            display: grid;
            place-items: center;
            flex: none;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background: var(--lm-surface-3);
            color: var(--lm-brand);
            font-size: 11px;
            font-weight: 700;
            object-fit: cover;
            box-shadow: 0 0 0 1px var(--lm-line-strong);
        }
        .coin.in {
            background: rgba(110, 232, 58, 0.1);
            color: var(--lm-new);
        }
        .coin.out {
            background: rgba(var(--lm-brand-rgb), 0.08);
        }
        .what {
            flex: 1;
            min-width: 0;
        }
        .what b {
            display: block;
            font-size: 15px;
        }
        .what small {
            display: flex;
            align-items: center;
            gap: 4px;
            overflow: hidden;
            color: var(--lm-text-3);
            font-size: 12px;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .held .what small {
            overflow-wrap: anywhere;
            white-space: normal;
        }
        .held .what small svg {
            flex: none;
        }
        .held .num small {
            white-space: nowrap;
        }
        .what small.ok {
            color: var(--lm-brand);
        }
        .num {
            text-align: right;
            font-size: 15px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
        }
        .num small {
            display: block;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 500;
        }
        .num.in {
            color: var(--lm-new);
        }
        .x {
            display: grid;
            place-items: center;
            width: 30px;
            height: 30px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-3);
            cursor: pointer;
        }
        .x:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-live);
        }
        .empty {
            padding: 26px 8px;
            color: var(--lm-text-3);
            font-size: 14px;
            line-height: 1.5;
            text-align: center;
        }
        .skeleton {
            height: 64px;
            margin-top: 8px;
            border-radius: var(--lm-radius);
            background: linear-gradient(90deg, var(--lm-surface) 25%, var(--lm-surface-2) 50%, var(--lm-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.4s infinite;
        }
        @keyframes shimmer {
            to { background-position: -200% 0; }
        }
        .activate {
            padding: 18px;
            margin-top: 12px;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-brand-rgb), 0.05);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.5;
        }
        .activate b {
            display: block;
            margin-bottom: 4px;
            color: var(--lm-text);
        }
        .manage {
            display: grid;
            gap: 2px;
        }
        .manage button {
            display: flex;
            align-items: center;
            gap: 12px;
            height: 46px;
            padding: 0 10px;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text-2);
            font: inherit;
            font-size: 14px;
            font-weight: 600;
            text-align: left;
            cursor: pointer;
            transition: background 0.2s, color 0.2s;
        }
        .manage button:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-text);
        }
        .manage button .go {
            margin-left: auto;
            color: var(--lm-text-3);
        }
        .manage button.danger:hover {
            color: var(--lm-live);
        }
        .manage button.armed {
            color: var(--lm-live);
            background: rgba(255, 59, 85, 0.08);
        }

        .qr {
            display: grid;
            place-items: center;
            width: min(280px, 100%);
            margin: 6px auto 18px;
            padding: 16px;
            border-radius: var(--lm-radius);
            background: #fff;
            box-shadow: 0 0 0 6px rgba(var(--lm-brand-rgb), 0.08), 0 20px 50px rgba(0, 0, 0, 0.5);
            animation: burst 0.5s var(--lm-ease) both;
        }
        .qr svg {
            width: 100%;
            height: auto;
        }
        .full {
            padding: 14px;
            margin-bottom: 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            word-break: break-all;
            font-family: ui-monospace, monospace;
            font-size: 14px;
            line-height: 1.6;
            text-align: center;
        }
        .split {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }
        .review {
            padding: 6px 16px;
            margin-bottom: 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .review div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 12px 0;
            box-shadow: inset 0 -1px 0 var(--lm-line);
            font-size: 14px;
        }
        .review div:last-child {
            box-shadow: none;
        }
        .review span {
            color: var(--lm-text-3);
        }
        .review b {
            text-align: right;
            word-break: break-all;
        }
        .review .amt {
            font-family: var(--lm-display);
            font-size: 21.5px;
        }
        .preview {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            margin-bottom: 14px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            animation: rise 0.3s var(--lm-ease);
        }

        .sheet-scrim {
            position: absolute;
            inset: 0;
            z-index: 10;
            background: rgba(3, 5, 9, 0.6);
            animation: fade 0.3s both;
        }
        @keyframes fade {
            from { opacity: 0; }
        }
        .sheet {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 11;
            padding: 22px 20px calc(26px + var(--lm-safe-bottom));
            border-radius: var(--lm-radius-lg) var(--lm-radius-lg) 0 0;
            background: var(--lm-surface);
            box-shadow: 0 -1px 0 var(--lm-line-strong), 0 -30px 60px rgba(0, 0, 0, 0.5);
            animation: up 0.42s var(--lm-ease) both;
        }
        @keyframes up {
            from { transform: translateY(100%); }
        }
        .sheet.leaving {
            animation: retract 0.28s var(--lm-ease) both;
            pointer-events: none;
        }
        .sheet-scrim.leaving {
            animation: fade-out 0.28s both;
        }
        @keyframes retract {
            to { transform: translateY(100%); }
        }
        @keyframes fade-out {
            to { opacity: 0; }
        }
        .sheet {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: min(58%, 520px);
            padding-top: 28px;
        }
        .sheet > * {
            width: 100%;
        }
        .sheet h4 {
            margin-top: 18px;
            font-family: var(--lm-display);
            font-size: 24px;
            font-weight: 700;
            letter-spacing: 0.03em;
            text-align: center;
            text-transform: uppercase;
        }
        .sheet .note {
            margin-top: 6px;
            color: var(--lm-text-2);
            font-size: 15px;
            text-align: center;
        }
        .sheet .who {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 10px;
            color: var(--lm-text-2);
            font-size: 14px;
            font-weight: 600;
        }
        .sheet .pin,
        .sheet .field.secret {
            margin-top: 24px;
        }
        .sheet .pin.free .cell {
            flex: 0 1 40px;
            min-width: 20px;
            height: 54px;
        }
        .sheet .error {
            min-height: 20px;
            margin-top: 10px;
        }
        .sheet .split,
        .sheet .one {
            margin-top: 14px;
        }
        .sheet .one {
            display: flex;
            justify-content: center;
        }
        .sheet .one .btn {
            width: min(100%, 240px);
        }
        .seal {
            position: relative;
            display: grid;
            place-items: center;
            width: 84px !important;
            height: 84px;
            border-radius: 50%;
            background: rgba(var(--lm-brand-rgb), 0.1);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.45), 0 0 34px rgba(var(--lm-brand-rgb), 0.18);
            color: var(--lm-brand);
            animation: seal-in 0.5s var(--lm-ease) 0.12s both;
        }
        .seal i {
            position: absolute;
            inset: -1px;
            border-radius: 50%;
            box-shadow: 0 0 0 1px rgba(var(--lm-brand-rgb), 0.5);
            animation: breathe 2.2s ease-out infinite;
        }
        .seal .shackle {
            animation: shackle 2.2s var(--lm-ease) infinite;
        }
        @keyframes seal-in {
            from { opacity: 0; transform: scale(0.6); }
        }
        @keyframes breathe {
            0% { opacity: 0.9; transform: scale(1); }
            100% { opacity: 0; transform: scale(1.45); }
        }
        @keyframes shackle {
            0%, 45%, 100% { transform: translateY(0); }
            60%, 75% { transform: translateY(-2.5px); }
        }
        .spin {
            display: inline-block;
            width: 18px;
            height: 18px;
            border: 2px solid var(--lm-line-strong);
            border-top-color: var(--lm-brand);
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }

        @media (max-width: 359px) {
            .held {
                gap: 7px;
            }
            .held .coin {
                width: 32px;
                height: 32px;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                transition-duration: 0.01ms !important;
            }
        }
    `];

    constructor() {
        super();
        this.open = false;
        this.screen = 'home';
        this.dir = 'fwd';
        this.infos = {};
        this.metas = {};
        this.rates = null;
        this.values = {};
        this.ops = [];
        this.reserve = 0.5;
        this.tab = 'assets';
        this.draft = {};
        this.pin = '';
        this.sel = 0;
        this.faces = {};
        this.legacyPick = null;
        this.signingIn = false;
        this.promptDismissed = null;
        this.paying = null;
        this.onWallets = () => this.#load();
        this.onLock = () => this.requestUpdate();
        this.onSession = () => {
            this.user = session.user;
            this.#follow();
        };
        this.onKey = (e) => {
            if (e.key === 'Escape' && this.open) {
                if (this.sheet && !this.sheet.must) {
                    this.#cancelSheet();
                } else {
                    this.#close();
                }
            }
        };
    }

    connectedCallback() {
        super.connectedCallback();
        wallets.addEventListener('change', this.onWallets);
        wallets.addEventListener('lock', this.onLock);
        session.addEventListener('change', this.onSession);
        this.lockTimer = setInterval(() => wallets.checkLock(), 15000);
        document.addEventListener('keydown', this.onKey);
        this.user = session.user;
        this.#load();
    }

    disconnectedCallback() {
        wallets.removeEventListener('change', this.onWallets);
        wallets.removeEventListener('lock', this.onLock);
        session.removeEventListener('change', this.onSession);
        clearInterval(this.lockTimer);
        document.removeEventListener('keydown', this.onKey);
        super.disconnectedCallback();
    }

    firstUpdated() {
        dismissable(this, {
            axis: 'x',
            sheet: () => this.renderRoot.querySelector('.drawer'),
            scrim: () => this.renderRoot.querySelector('.scrim'),
            enabled: () => this.open && !this.sheet && !this.picker,
            dismiss: () => this.#close()
        });
    }

    updated(changed) {
        if (changed.has('open') && this.open && changed.get('open') === false) {
            this.#follow();
            if (session.litemint && this.screen === 'home' && !this.paying && !this.signingIn) {
                this.#go('profile', {}, 'none');
            }
            if (this.wallet) {
                this.#load();
            }
        }
        if (changed.has('open') && this.open && !this.unback) {
            this.unback = back(() => {
                if (this.sheet && !this.sheet.must) {
                    this.#cancelSheet();
                    return false;
                }
                if (this.picker) {
                    this.picker = null;
                    return false;
                }
                this.unback = null;
                this.#close();
                return true;
            });
        } else if (changed.has('open') && !this.open && this.unback) {
            this.unback();
            this.unback = null;
        }
        if (changed.has('open') && !this.open && this.paying) {
            this.#endPay();
        }
        this.#ink();
        this.#prompt();
    }

    #prompt() {
        const target = this.legacyPick || this.wallet;
        const here = ['profile', 'home', 'send', 'receive', 'asset', 'review', 'collectible'].includes(this.screen);
        if (!this.open || this.sheet || !here || !target || target.kind === 'watch') {
            return;
        }
        const paying = this.paying;
        const key = `${target.id}:${paying ? 'pay' : this.signingIn ? 'signin' : 'unlock'}`;
        if ((!this.#locked() && !this.signingIn && !paying) || this.promptDismissed === key) {
            return;
        }
        const signing = this.signingIn && !paying;
        const legacy = this.legacyPick;
        const look = paying ? { action: 'Pay', icon: 'pay' } : signing ? { action: 'Sign in', icon: 'user' } : { action: 'Unlock', icon: 'lock' };
        this.#ask(paying ? paying.title : signing ? 'Sign in' : 'Unlock account', paying ? paying.note : '', async (pin) => {
            let wallet = this.wallet;
            let keys;
            try {
                if (legacy) {
                    wallet = await wallets.unlockLegacy(legacy, pin);
                    this.legacyPick = null;
                    keys = wallets.openKeys(wallet);
                } else {
                    keys = await wallets.unlock(wallet, pin);
                }
            } catch (err) {
                console.error('[Wallet] unlock', err);
                throw new Error('Wrong PIN');
            }
            if (paying) {
                const signed = await paying.sign(keys);
                this.paying = null;
                paying.resolve(signed);
                this.#close();
                return;
            }
            if (signing) {
                await session.wallet(keys);
                this.signingIn = false;
                this.#follow();
                this.#go('profile', {}, 'none');
                this.#say(`Signed in as ${session.user?.name || session.user?.id || wallet.name}`);
            } else if (legacy && this.#mine()?.id === wallet.id) {
                this.#follow();
                this.#go('profile', {}, 'none');
            }
        }, { ...look, key, who: target });
    }

    pay(request) {
        this.paying?.resolve(null);
        this.paying = null;
        const keys = !askForTransactions() && this.wallet && wallets.openKeys(this.wallet);
        if (keys) {
            request.sign(keys).then(request.resolve, (err) => {
                console.error('[Wallet] pay', err);
                this.#askPay(request);
                this.dispatchEvent(new Event('open'));
            });
            return false;
        }
        this.#askPay(request);
        return true;
    }

    #askPay(request) {
        this.paying = request;
        this.promptDismissed = null;
        this.sheet = null;
        this.#go('home', {}, 'none');
    }

    #endPay() {
        const paying = this.paying;
        this.paying = null;
        paying?.resolve(null);
    }

    signIn() {
        this.signingIn = true;
        this.promptDismissed = null;
        this.sheet = null;
        this.#go('profile', {}, 'none');
    }

    #mine() {
        return session.litemint ? wallets.byAddress(session.litemint) : null;
    }

    #follow() {
        const mine = this.#mine();
        if (session.user && session.user.id && (this.face === undefined || this.faceFor !== session.user)) {
            this.faceFor = session.user;
            faceOf(session.user).then((face) => { if (this.faceFor === session.user) this.face = face; });
        }
        if (!mine || this.signingIn) {
            return;
        }
        wallets.remember(mine.id, { battleId: session.user.id, name: session.user.name, badge: session.user.badge, back: session.user.back });
        this.legacyPick = null;
        if (wallets.active?.id !== mine.id) {
            wallets.select(mine.id);
        }
    }

    #signOut() {
        wallets.lock();
        session.signOut();
        this.#close();
    }

    #cancelSheet() {
        this.returnTo = null;
        if (this.paying && this.sheet?.key?.endsWith(':pay')) {
            this.sheet = null;
            this.#endPay();
            this.#close();
            return;
        }
        if (this.sheet?.key) {
            this.promptDismissed = this.sheet.key;
            this.signingIn = false;
        }
        this.sheet = null;
        if (this.#mine() && (this.legacyPick || this.wallet?.id !== this.#mine().id)) {
            this.promptDismissed = null;
            this.#follow();
            this.#go('profile', {}, 'back');
        }
    }

    #outside(e) {
        wallets.touch();
        const path = e.composedPath();
        const inside = (selector) => path.some((node) => node instanceof Element && node.matches(selector));
        if (this.switcher && !inside('.switch')) {
            this.switcher = false;
        }
        if (this.menu && !inside('header > .opts')) {
            this.menu = false;
        }
        if (this.assetMenu && !inside('.amenu')) {
            this.assetMenu = null;
        }
    }

    #close() {
        this.#endPay();
        this.switcher = false;
        this.menu = false;
        this.assetMenu = null;
        this.dispatchEvent(new Event('close'));
    }

    async #load() {
        const wallet = wallets.active;
        const changed = wallet?.id !== this.wallet?.id;
        this.wallet = wallet;
        if (!wallet && !this.legacyPick) {
            this.legacyPick = wallets.legacy[0] || null;
        }
        if (!wallet) {
            this.account = null;
            this.ops = [];
            return;
        }
        if (changed) {
            this.account = undefined;
            this.ops = [];
            this.sel = 0;
        }
        try {
            const [account, reserve, ops] = await Promise.all([loadAccount(wallet.address), baseReserve(), history(wallet.address)]);
            if (this.wallet?.id !== wallet.id) {
                return;
            }
            this.account = account;
            this.reserve = reserve;
            this.ops = ops;
            loadRates().then((rates) => { this.rates = rates; }).catch((err) => console.error('[Wallet]', err));
            (account?.balances || []).forEach((b) => this.#lookupValue(b));
            this.#lookupAssets(wallet, account);
        } catch (err) {
            console.error('[Wallet]', err);
            this.#say('Stellar is out of reach right now');
        }
    }

    async #lookupValue(b) {
        if (b.asset_type === 'liquidity_pool_shares' || !this.#settled(b) || this.#isCollectible(b) || !Number(b.balance)) {
            return;
        }
        try {
            const xlm = await xlmValue(assetOf(b), b.balance);
            this.values = { ...this.values, [this.#key(b)]: { balance: b.balance, xlm } };
        } catch (err) {
            console.error('[Wallet]', err);
        }
    }

    #worth(b) {
        const value = this.values[this.#key(b)];
        return value?.xlm && value.balance === b.balance && !this.#isCollectible(b) ? quoteText(value.xlm, this.rates) : '';
    }

    #lookupAssets(wallet, account) {
        const todo = (account?.balances || []).filter((b) => b.asset_code && b.asset_issuer && !this.infos[`${b.asset_code}:${b.asset_issuer}`]);
        let next = 0;
        const found = {};
        const metas = {};
        const fresh = [];
        const flush = () => {
            if (!this.infoFrame) {
                this.infoFrame = requestAnimationFrame(() => {
                    this.infoFrame = 0;
                    this.infos = { ...this.infos, ...found };
                    this.metas = { ...this.metas, ...metas };
                    fresh.splice(0).forEach((b) => this.#lookupValue(b));
                });
            }
        };
        const worker = async () => {
            while (next < todo.length && this.wallet?.id === wallet.id) {
                const b = todo[next++];
                try {
                    const key = `${b.asset_code}:${b.asset_issuer}`;
                    found[key] = await assetInfo(b.asset_code, b.asset_issuer);
                    fresh.push(b);
                    flush();
                    if (found[key].nft) {
                        marketItem(b.asset_code, b.asset_issuer).then((meta) => {
                            if (meta) {
                                metas[key] = meta;
                                flush();
                            }
                        });
                    }
                } catch {
                    found[`${b.asset_code}:${b.asset_issuer}`] = { code: b.asset_code, issuer: b.asset_issuer, domain: '', verified: false };
                    fresh.push(b);
                    flush();
                }
            }
        };
        for (let k = 0; k < 4; k++) {
            worker();
        }
    }

    #go(screen, draft = this.draft, dir = 'fwd') {
        this.dir = dir;
        this.screen = screen;
        this.draft = draft;
        this.error = '';
        this.menu = false;
        this.picker = null;
        this.renderRoot.querySelector('.body')?.scrollTo({ top: 0 });
        if (['setpin', 'import', 'rename'].includes(screen)) {
            this.updateComplete.then(() => this.renderRoot.querySelector('.screen input, .screen textarea')?.focus());
        }
    }

    #home() {
        const to = this.returnTo || 'home';
        this.returnTo = null;
        this.#go(to, {}, 'back');
    }

    #backLabel() {
        return this.returnTo === 'profile' ? 'Account' : 'Wallet';
    }

    #say(text) {
        this.toast = { text, at: Date.now() };
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => { this.toast = null; }, 2700);
    }

    async #copy(text, what = 'Copied') {
        try {
            await navigator.clipboard.writeText(text);
            this.#say(what);
        } catch {
        }
    }

    #ink() {
        const tabs = this.renderRoot.querySelector('.tabs');
        const on = tabs?.querySelector('[aria-selected="true"]');
        const ink = tabs?.querySelector('.ink');
        if (on && ink) {
            ink.style.width = `${on.offsetWidth}px`;
            ink.style.transform = `translateX(${on.offsetLeft}px)`;
        }
    }

    #ask(title, note, work, { action = 'Confirm', icon = 'key', key = null, who = null } = {}) {
        this.pin = '';
        const target = who || this.wallet;
        this.sheet = { title, note, work, action, icon, key, must: action === 'Unlock', password: target?.lock === 'password', who: target ? { name: target.name, address: target.address || legacyAddress(target), account: target.battleId ? target : null } : null };
        this.updateComplete.then(() => this.renderRoot.querySelector('.sheet input')?.focus({ preventScroll: true }));
    }

    async #transact(title, note, run, look) {
        const ask = () => this.#ask(title, note, async (pin) => run(await wallets.unlock(this.wallet, pin)), look);
        const keys = !askForTransactions() && wallets.openKeys(this.wallet);
        if (!keys) {
            ask();
            return;
        }
        this.busy = true;
        try {
            await run(keys);
        } catch (err) {
            console.error('[Wallet] transaction', err);
            ask();
            this.sheet = { ...this.sheet, error: this.#errorText(err) };
        } finally {
            this.busy = false;
        }
    }

    #errorText(err) {
        return err.message === 'Wrong PIN' ? (this.sheet?.password ? 'Wrong password' : 'Wrong PIN') : err.status === 404 ? 'Not available right now. Try again later.' : err.status >= 500 ? 'The server did not answer. Try again.' : err.message;
    }

    async #submitPin() {
        const { work } = this.sheet;
        this.busy = true;
        try {
            await work(this.pin);
            this.sheet = null;
        } catch (err) {
            this.pin = '';
            this.sheet = { ...this.sheet, error: this.#errorText(err), shake: Date.now() };
            this.updateComplete.then(() => this.renderRoot.querySelector('.sheet input')?.focus({ preventScroll: true }));
        } finally {
            this.busy = false;
        }
    }

    #create(count = 12) {
        this.#go('words', { words: createWords(count), count, shown: false }, this.screen === 'words' ? 'none' : 'fwd');
    }

    #startVerify() {
        const list = this.draft.words.split(' ');
        const rounds = shuffle([...list.keys()]).slice(0, 3).sort((a, b) => a - b).map((at) => {
            const decoys = shuffle(wordlist.filter((w) => !list.includes(w))).slice(0, 5);
            return { at, options: shuffle([list[at], ...decoys]) };
        });
        this.#go('verify', { ...this.draft, rounds, round: 0, bad: null });
    }

    #pick(word) {
        const { rounds, round, words } = this.draft;
        if (word !== words.split(' ')[rounds[round].at]) {
            this.draft = { ...this.draft, bad: word, shake: Date.now() };
            return;
        }
        if (round + 1 < rounds.length) {
            this.draft = { ...this.draft, round: round + 1, bad: null };
        } else {
            this.draft = { ...this.draft, round: round + 1 };
            setTimeout(() => this.#go('setpin', { text: words, stage: 'choose', first: '', value: '', step: 3 }), 260);
        }
    }

    #setPinInput(e) {
        const value = e.target.value.replace(/\D/g, '').slice(0, 12);
        e.target.value = value;
        this.draft = { ...this.draft, value, bad: false };
        this.error = '';
        if (this.draft.stage === 'confirm' && value.length === this.draft.first.length) {
            setTimeout(() => this.#setPinDone(value), 200);
        }
    }

    #setPassInput(e) {
        this.draft = { ...this.draft, value: e.target.value, bad: false };
        this.error = '';
    }

    #setLock(lock) {
        if ((this.draft.lock || 'pin') !== lock) {
            this.draft = { ...this.draft, lock, stage: 'choose', first: '', value: '', bad: false };
            this.error = '';
            this.#focusPin();
        }
    }

    #changeLock() {
        const wallet = this.wallet;
        const password = wallet.lock === 'password';
        this.returnTo = this.screen === 'profile' ? 'profile' : null;
        this.#ask(password ? 'Change password' : 'Change PIN', password ? 'Enter your current password' : 'Enter your current PIN', async (pin) => {
            const text = await wallets.reveal(wallet, pin);
            this.#go('setpin', { text, change: wallet.id, lock: wallet.lock || 'pin', stage: 'choose', first: '', value: '' });
        }, { action: 'Continue', icon: 'lock' });
    }

    async #setPinDone(value) {
        const password = this.draft.lock === 'password';
        if (this.draft.stage === 'choose') {
            this.draft = { ...this.draft, stage: 'confirm', first: value, value: '' };
            this.#focusPin();
            return;
        }
        if (value !== this.draft.first) {
            this.draft = { ...this.draft, stage: 'choose', first: '', value: '', bad: true, tries: (this.draft.tries || 0) + 1 };
            this.error = password ? 'Passwords do not match. Try again.' : 'PINs do not match. Try again.';
            this.#focusPin();
            return;
        }
        this.busy = true;
        try {
            if (this.draft.change) {
                await wallets.reseal(this.draft.change, this.draft.text, value, this.draft.lock);
                this.#home();
                this.#say(password ? 'Password saved' : 'PIN saved');
                return;
            }
            const wallet = await wallets.add(this.draft.text, value, undefined, this.draft.lock);
            this.legacyPick = null;
            this.signingIn = false;
            const keys = await wallets.unlock(wallet, value);
            let signedIn = false;
            if (!session.signedIn) {
                try {
                    await session.wallet(keys);
                    signedIn = true;
                    this.#follow();
                } catch (err) {
                    console.error('[Wallet] sign in', err);
                }
            }
            this.#go('done', { address: wallet.address, signedIn });
        } catch (err) {
            this.error = err.message;
            this.draft = { ...this.draft, stage: 'choose', first: '', value: '' };
        } finally {
            this.busy = false;
        }
    }

    #focusPin() {
        this.updateComplete.then(() => {
            const input = this.renderRoot.querySelector('.screen .pin input, .screen .field.secret input');
            if (input) {
                input.value = '';
                input.focus();
            }
        });
    }

    #importInput(e) {
        const raw = e.target.value;
        const words = cleanWords(raw);
        const kind = kindOf(words) === 'words' ? 'words' : kindOf(raw.trim());
        const count = raw.trim() ? words.split(' ').length : 0;
        this.draft = { ...this.draft, raw, kind, count };
        this.error = '';
    }

    async #importGo() {
        const { raw, kind } = this.draft;
        const text = kind === 'words' ? cleanWords(raw) : raw.trim();
        if (kind === 'watch') {
            try {
                const wallet = await wallets.add(text, '');
                this.#go('done', { address: wallet.address, watch: true });
            } catch (err) {
                this.error = err.message;
            }
        } else {
            this.#go('setpin', { text, stage: 'choose', first: '', value: '' });
        }
    }

    #key(b) {
        return b.asset_type === 'native' ? 'XLM' : `${b.asset_code}:${b.asset_issuer}`;
    }

    #free(b) {
        if (!b) {
            return 0;
        }
        const n = Number(b.balance) - Number(b.selling_liabilities || 0);
        return b.asset_type === 'native' ? Math.max(0, n - reserveOf(this.account, this.reserve) - 0.01) : n;
    }

    async #sendReview(e) {
        e.preventDefault();
        if (this.busy) {
            return;
        }
        const form = e.target;
        const to = form.to.value.trim();
        const b = this.#chosen();
        const collectible = !!b && this.#isCollectible(b);
        const count = collectible ? Number(form.amount.value) || 0 : 0;
        const value = collectible ? (count ? toAmount(count) : '') : form.amount.value.trim();
        const memo = form.memo.value.trim();
        if (!b) {
            this.error = 'Choose a token.';
        } else if (!isAddress(to)) {
            this.error = 'That is not a Stellar address.';
        } else if (to === this.wallet.address) {
            this.error = 'That is this account.';
        } else if (!/^\d+(\.\d{1,7})?$/.test(value) || !(Number(value) > 0)) {
            this.error = 'Enter an amount.';
        } else if (collectible ? count > toCount(this.#free(b)) : Number(value) > this.#free(b)) {
            this.error = `You can send ${this.#qty(b, this.#free(b))} at most.`;
        } else if (!memo && !form.nomemo.checked) {
            this.error = 'Enter the memo, or tick No memo needed.';
        } else if (new TextEncoder().encode(memo).length > 28) {
            this.error = 'Memo: 28 characters max.';
        } else {
            this.#go('review', { to, value, memo, balance: b, count: this.draft.count, noMemo: this.draft.noMemo, warn: await this.#receiverWarning(to, b, value) });
        }
    }

    async #receiverWarning(to, b, value) {
        this.busy = true;
        try {
            const dest = await loadAccount(to);
            const native = b.asset_type === 'native';
            if (!dest) {
                return native && Number(value) >= 1 ? '' : 'This account does not exist yet. Likely to fail.';
            }
            if (!native && !dest.balances?.some((x) => x.asset_code === b.asset_code && x.asset_issuer === b.asset_issuer)) {
                return `This account has not added ${b.asset_code} yet. Likely to fail.`;
            }
            return '';
        } catch {
            return '';
        } finally {
            this.busy = false;
        }
    }

    #chosen() {
        const holdings = this.#holdings();
        return holdings.find((b) => this.draft.balance && this.#key(b) === this.#key(this.draft.balance)) || holdings[0] || null;
    }

    #openPicker() {
        this.picker = { q: '' };
        this.updateComplete.then(() => this.renderRoot.querySelector('.picker input')?.focus({ preventScroll: true }));
    }

    #pickerView() {
        if (!this.picker) {
            return nothing;
        }
        if (this.picker.found) {
            return this.#domainPicker();
        }
        const q = this.picker.q.trim().toLowerCase();
        const current = this.#chosen();
        const list = this.#holdings().filter((b) => {
            if (!q) {
                return true;
            }
            const info = this.#infoOf(b) || {};
            return [b.asset_code || 'XLM', info.name, info.domain, b.asset_issuer].some((v) => String(v || '').toLowerCase().includes(q));
        });
        return html`
            <div class="sheet-scrim" @click=${() => { this.picker = null; }}></div>
            <div class="sheet picker" role="dialog" aria-label="Choose a token">
                <h4>Choose a token</h4>
                <div class="control search">${icons.search ? icons.search(16) : ''}<input placeholder="Search name, code or domain" autocomplete="off" spellcheck="false" .value=${this.picker.q} @input=${(e) => { this.picker = { q: e.target.value }; }}></div>
                <div class="options">
                    ${list.length ? list.map((b) => html`
                        <button class="item tap ${current && this.#key(b) === this.#key(current) ? 'chosen' : ''}" @click=${() => { this.draft = { ...this.draft, balance: b }; this.picker = null; this.error = ''; }}>
                            ${this.#coin(b)}
                            <div class="what"><b>${this.#metaName(b) || b.asset_code || 'XLM'}</b>${this.#origin(b)}</div>
                            <div class="num">${this.#qty(b, this.#free(b))}<small>${b.asset_code || 'XLM'}</small></div>
                        </button>`) : html`<p class="empty">Nothing matches “${this.picker.q}”.</p>`}
                </div>
            </div>`;
    }

    #send() {
        const { to, value, memo, balance } = this.draft;
        const code = balance.asset_code || 'XLM';
        this.#transact(`Send ${this.#qty(balance, value)} ${code}`, `to ${short(to)}`, async (keys) => {
            await pay(keys, { to, asset: assetOf(balance), amount: value, memo });
            this.#go('home', {}, 'back');
            this.#say(`Sent ${this.#qty(balance, value)} ${code}`);
            this.#load();
        }, { action: 'Send', icon: 'send' });
    }

    #scan(e) {
        const form = e.target.closest('form');
        window.onNativeScan = (result) => {
            const text = String(result?.text || '').trim();
            if (text.startsWith('web+stellar:pay')) {
                const params = new URLSearchParams(text.split('?')[1] || '');
                form.to.value = params.get('destination') || '';
                form.memo.value = params.get('memo') || '';
                if (params.get('amount')) {
                    form.amount.value = params.get('amount');
                }
            } else if (text) {
                form.to.value = text;
            }
        };
        window.Android.scan();
    }

    #findDomain(e) {
        const domain = e.target.value.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '');
        clearTimeout(this.domainTimer);
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
            if (this.draft.found) {
                this.draft = { ...this.draft, found: null };
            }
            return;
        }
        if (this.draft.found?.domain === domain) {
            return;
        }
        this.draft = { ...this.draft, found: { domain, loading: true } };
        this.domainTimer = setTimeout(async () => {
            const list = await domainTokens(domain);
            if (this.draft.found?.domain === domain) {
                this.draft = { ...this.draft, found: { domain, list } };
            }
        }, 400);
    }

    #openDomain() {
        this.picker = { q: '', found: this.draft.found };
        this.updateComplete.then(() => this.renderRoot.querySelector('.picker input')?.focus({ preventScroll: true }));
    }

    #pickListed(t) {
        const form = this.renderRoot.querySelector('form.addform');
        if (form) {
            form.code.value = t.code;
            form.issuer.value = t.issuer;
        }
        this.picker = null;
        this.error = '';
        this.draft = { ...this.draft, info: t };
    }

    #domainPicker() {
        const { domain, list } = this.picker.found;
        const q = this.picker.q.trim().toLowerCase();
        const held = new Set((this.account?.balances || []).map((b) => this.#key(b)));
        const shown = list.filter((t) => !q || [t.code, t.name, t.issuer].some((v) => String(v || '').toLowerCase().includes(q)));
        return html`
            <div class="sheet-scrim" @click=${() => { this.picker = null; }}></div>
            <div class="sheet picker" role="dialog" aria-label="Tokens on ${domain}">
                <h4>Tokens on ${domain}</h4>
                <div class="control search">${icons.search ? icons.search(16) : ''}<input placeholder="Search name or code" autocomplete="off" spellcheck="false" .value=${this.picker.q} @input=${(e) => { this.picker = { ...this.picker, q: e.target.value }; }}></div>
                <div class="options">
                    ${shown.length ? shown.map((t) => {
                        const added = held.has(`${t.code}:${t.issuer}`);
                        const face = t.image ? html`<img src=${t.image} alt="" loading="lazy">` : html`<span>${t.code.slice(0, 4)}</span>`;
                        return html`
                            <button class="item tap" @click=${() => this.#pickListed(t)}>
                                ${t.nft ? html`<span class="coin hex">${face}</span>` : t.image ? html`<img class="coin" src=${t.image} alt="" loading="lazy">` : html`<span class="coin">${t.code.slice(0, 4)}</span>`}
                                <div class="what"><b>${t.name || t.code}${t.nft ? html`<span class="tag cl">Collectible</span>` : ''}</b><small>${t.code} · ${short(t.issuer)}</small></div>
                                ${added ? html`<span class="added">${icons.check(13)} Added</span>` : ''}
                            </button>`;
                    }) : html`<p class="empty">Nothing matches “${this.picker.q}”.</p>`}
                </div>
            </div>`;
    }

    async #lookup(e) {
        const form = e.target.closest('form');
        const code = form.code.value.trim();
        const issuer = form.issuer.value.trim();
        if (/^[A-Za-z0-9]{1,12}$/.test(code) && isAddress(issuer)) {
            this.draft = { ...this.draft, info: { loading: true } };
            const info = await assetInfo(code, issuer);
            if (form.code.value.trim() === code && form.issuer.value.trim() === issuer) {
                this.draft = { ...this.draft, info };
            }
        } else if (this.draft.info) {
            this.draft = { ...this.draft, info: null };
        }
    }

    #addAsset(e) {
        e.preventDefault();
        const code = e.target.code.value.trim();
        const issuer = e.target.issuer.value.trim();
        if (!/^[A-Za-z0-9]{1,12}$/.test(code) || !isAddress(issuer)) {
            this.error = 'Enter the token code and its issuer.';
            return;
        }
        this.#transact(`Add ${code}`, `${amount(this.reserve)} XLM reserve`, async (keys) => {
            await trust(keys, new Asset(code, issuer));
            this.#go('home', {}, 'back');
            this.#say(`${code} added`);
            this.#load();
        }, { action: 'Add', icon: 'plus' });
    }

    #removeAsset(b) {
        this.#transact(`Remove ${b.asset_code}`, `Frees ${amount(this.reserve)} XLM`, async (keys) => {
            await trust(keys, assetOf(b), true);
            this.#go('home', {}, 'back');
            this.#say(`${b.asset_code} removed`);
            this.#load();
        }, { action: 'Remove', icon: 'remove' });
    }

    #backup() {
        this.returnTo = this.screen === 'profile' ? 'profile' : null;
        this.#ask('Show recovery words', 'Make sure nobody sees your screen', async (pin) => {
            this.#go('backup', { text: await wallets.reveal(this.wallet, pin) });
        }, { action: 'Show', icon: 'eye' });
    }

    #remove() {
        const wallet = this.wallet;
        const removing = () => {
            const mine = this.#mine()?.id === wallet.id;
            wallets.remove(wallet.id);
            if (mine) {
                wallets.lock();
                session.signOut();
            }
            this.#home();
            this.#say(`${wallet.name} removed from this device`);
        };
        if (!wallet.vault) {
            removing();
            return;
        }
        this.#ask('Remove from this device', 'Without its recovery words it cannot be restored', async (pin) => {
            await wallets.reveal(wallet, pin);
            removing();
        }, { action: 'Remove', icon: 'remove' });
    }

    #pinBoxes(value, length, free = false) {
        const cells = free ? Math.min(12, Math.max(4, value.length + 1)) : length;
        return Array.from({ length: cells }, (_, i) => html`
            <span class="cell ${i === Math.min(value.length, cells - 1) ? 'cur' : ''}">${i < value.length ? html`<i></i>` : ''}</span>`);
    }

    #welcome() {
        return html`
            <div class="orb"><i></i>${social('Stellar', 46)}</div>
            <div class="center">
                <h3>Litemint Account</h3>
                <p class="lead">Your gaming identity and Stellar wallet, all in one. No funds required to get started.</p>
            </div>
            <div class="choices">
                <button class="choice" @click=${() => this.#create(12)}>
                    <span class="g">${icons.sparkle(22)}</span>
                    <span><b>Create a new account</b><small>Ready to use in a minute</small></span>
                    <span class="go">${icons.right(18)}</span>
                </button>
                <button class="choice" @click=${() => this.#go('import', {})}>
                    <span class="g">${icons.key(22)}</span>
                    <span><b>I already have an account</b><small>Recovery words or secret key</small></span>
                    <span class="go">${icons.right(18)}</span>
                </button>
            </div>
            <p class="safe">${glyph('shield', 16)}<span>Your keys stay on this device, protected by your PIN.</span></p>`;
    }

    #steps(n) {
        return html`<div class="steps">${[1, 2, 3].map((i) => html`<i class=${i <= n ? 'done' : ''}></i>`)}</div>`;
    }

    #screenWords() {
        const { words, count, shown } = this.draft;
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Cancel</button>
            ${this.#steps(1)}
            <h3>Recovery words</h3>
            <p class="lead">Write them down in order. Keep them offline, never share them.</p>
            <div class="seg ${count === 24 ? 'right' : ''}">
                <i class="knob"></i>
                <button aria-pressed=${count === 12 ? 'true' : 'false'} @click=${() => count !== 12 && this.#create(12)}>12 words</button>
                <button aria-pressed=${count === 24 ? 'true' : 'false'} @click=${() => count !== 24 && this.#create(24)}>24 words</button>
            </div>
            ${keyed(words, html`
                <div class="words ${shown ? '' : 'hidden'}">
                    ${words.split(' ').map((w, k) => html`<span style="--k:${k}"><em>${k + 1}</em>${w}</span>`)}
                    ${shown ? '' : html`<button class="veil" @click=${() => { this.draft = { ...this.draft, shown: true }; }}><span>${icons.eye(22)}</span>Tap to reveal</button>`}
                </div>`)}
            <div class="row-actions">
                <button class="chip" ?disabled=${!shown} @click=${() => this.#copy(words, 'Copied. Clear your clipboard after.')}>${icons.copy(15)} Copy</button>
            </div>
            <button class="btn wide primary" ?disabled=${!shown} @click=${this.#startVerify}>I saved them</button>`;
    }

    #screenVerify() {
        const { rounds, round, bad, shake } = this.draft;
        const r = rounds[Math.min(round, rounds.length - 1)];
        return html`
            <button class="back" @click=${() => this.#go('words', { ...this.draft, shown: true }, 'back')}>${icons.left(20)} Words</button>
            ${this.#steps(2)}
            <h3>Check your copy</h3>
            <p class="lead">Pick each word from what you wrote down.</p>
            <p class="ask">Word <b>#${r.at + 1}</b></p>
            ${keyed(`${round}`, html`
                <div class="picks">
                    ${r.options.map((w, k) => keyed(bad === w ? `${w}${shake}` : w, html`<button style="--k:${k}" class=${bad === w ? 'bad' : ''} @click=${() => this.#pick(w)}>${w}</button>`))}
                </div>`)}
            <div class="dots">${rounds.map((_, i) => html`<i class=${i < round ? 'on' : ''}></i>`)}</div>`;
    }

    #screenSetPin() {
        const { stage, value = '', bad, step, lock = 'pin' } = this.draft;
        const password = lock === 'password';
        const what = password ? 'password' : 'PIN';
        const enough = value.length >= (password ? 12 : 4);
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Cancel</button>
            ${step ? this.#steps(step) : ''}
            <h3>${stage === 'confirm' ? `Confirm your ${what}` : `Choose a ${what}`}</h3>
            <p class="lead">${stage === 'confirm' ? 'Once more, to be sure.' : password ? 'Choose a password of 12 characters or more to secure your account. Required for signing.' : 'Choose a 4–12 digit PIN to secure your account. Required for signing.'}</p>
            <div class="seg ${password ? 'right' : ''}">
                <i class="knob"></i>
                <button aria-pressed=${password ? 'false' : 'true'} @click=${() => this.#setLock('pin')}>PIN</button>
                <button aria-pressed=${password ? 'true' : 'false'} @click=${() => this.#setLock('password')}>Password</button>
            </div>
            ${keyed(`${stage}:${lock}:${this.draft.tries || 0}`, password ? html`
                <label class="field secret ${bad ? 'bad' : ''}">
                    <div class="control"><input type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128" aria-label="Password" placeholder="Password" .value=${value} @input=${(e) => this.#setPassInput(e)} autofocus
                        @keydown=${(e) => { if (e.key === 'Enter' && enough) this.#setPinDone(value); }}></div>
                </label>` : html`
                <label class="pin free ${bad ? 'bad' : ''}">
                    <input type="password" inputmode="numeric" autocomplete="off" maxlength="12" .value=${value} @input=${(e) => this.#setPinInput(e)} autofocus
                        @keydown=${(e) => { if (e.key === 'Enter' && stage === 'choose' && value.length >= 4) this.#setPinDone(value); }}>
                    ${this.#pinBoxes(value, 12, true)}
                </label>`)}
            ${this.busy ? html`<div class="dots"><span class="spin"></span></div>` : ''}
            ${this.error ? html`<p class="error center">${this.error}</p>` : ''}
            ${stage === 'choose' || password ? html`<p class="lead"></p><button class="btn wide primary" ?disabled=${!enough || this.busy} @click=${() => this.#setPinDone(value)}>Continue</button>` : ''}`;
    }

    #screenImport() {
        const { kind, count = 0, raw = '' } = this.draft;
        const status = !raw.trim() ? '' : kind === 'words' ? html`<em class="ok">${count} words</em>`
            : kind === 'secret' ? html`<em class="ok">Secret key</em>` : kind === 'watch' ? html`<em class="no">An address cannot sign in</em>`
                : html`<em class="no">${count > 1 ? `${count} words` : 'Not recognized yet'}</em>`;
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Back</button>
            <h3>Bring your account</h3>
            <p class="lead">Enter your recovery words or secret key (starts with S).</p>
            <div class="field">
                <span>Words or key ${status}</span>
                <div class="control"><textarea autocomplete="off" autocapitalize="none" spellcheck="false" .value=${raw} @input=${this.#importInput}></textarea></div>
            </div>
            <button class="btn wide primary" ?disabled=${!kind || kind === 'watch'} @click=${this.#importGo}>Continue</button>
            ${this.error ? html`<p class="error">${this.error}</p>` : ''}`;
    }

    #screenDone() {
        const { address, watch, signedIn } = this.draft;
        return html`
            <div class="done">${icons.check(44)}</div>
            <div class="center">
                <h3>${watch ? 'Address added' : 'Your account is ready'}</h3>
                <p class="lead">${watch ? 'Follow its balance and history.' : ''}</p>
                ${signedIn && session.user ? html`<p class="lead">Signed in as <b>${session.user.name || session.user.id}</b></p>` : ''}
                <button class="addr" @click=${() => this.#copy(address, 'Address copied')}>${short(address)} ${icons.copy(14)}</button>
            </div>
            <p class="lead"></p>
            <button class="btn wide primary" @click=${() => this.#go(this.#mine() ? 'profile' : 'home', {}, 'fwd')}>Continue</button>`;
    }

    #holdings() {
        const list = (this.account?.balances || []).filter((b) => b.asset_type !== 'liquidity_pool_shares');
        return [...list.filter((b) => b.asset_type === 'native'), ...list.filter((b) => b.asset_type !== 'native')];
    }

    #infoOf(b) {
        return b.asset_type === 'native' ? { domain: 'stellar.org', verified: true } : this.infos[this.#key(b)];
    }

    #coin(b, size = 20) {
        if (this.#isCollectible(b)) {
            return this.#hex(b);
        }
        const info = this.#infoOf(b);
        const code = b.asset_code || 'XLM';
        return info?.image ? html`<img class="coin" src=${info.image} alt="" loading="lazy">`
            : b.asset_type === 'native' ? html`<span class="coin">${social('Stellar', size)}</span>` : html`<span class="coin">${code.slice(0, 4)}</span>`;
    }

    #settled(b) {
        return b.asset_type === 'native' || !!this.#infoOf(b);
    }

    #lookupProgress() {
        if (!this.account || this.tab === 'activity') {
            return nothing;
        }
        const list = this.#holdings().filter((b) => b.asset_type !== 'native');
        const done = list.filter((b) => this.#settled(b)).length;
        if (done >= list.length) {
            return nothing;
        }
        return html`
            <div class="loading" role="status">
                <span><i class="spin"></i>Loading tokens</span><b>${done} / ${list.length}</b>
                <em style="--p:${done / list.length}"></em>
            </div>`;
    }

    #isCollectible(b) {
        return !!this.#infoOf(b)?.nft;
    }

    #qty(b, value) {
        return this.#isCollectible(b) ? toCount(value).toLocaleString('en-US') : amount(value);
    }

    #tag(b) {
        return this.#isCollectible(b) ? html`<span class="tag cl">Collectible</span>` : '';
    }

    #hex(b) {
        const key = this.#key(b);
        const meta = this.metas[key];
        const src = meta?.thumbnail || this.#infoOf(b)?.image;
        const face = html`<span class="coin hex">${src ? html`<img src=${src} alt="" loading="lazy">` : html`<span>${(b.asset_code || '').slice(0, 4)}</span>`}</span>`;
        return meta ? html`<button class="hexbtn" aria-label="Open ${meta.name}" title=${meta.name} @click=${(e) => { e.stopPropagation(); this.#openCollectible(b); }}>${face}</button>` : face;
    }

    #assetItems(b) {
        const code = b.asset_code;
        const meta = this.metas[this.#key(b)];
        const close = (work) => () => { this.assetMenu = null; work(); };
        return html`
            ${meta ? html`<button @click=${close(() => this.#openCollectible(b))}>${icons.eye(16)} View</button>` : ''}
            <button @click=${close(() => this.#copy(b.asset_issuer, 'Issuer copied'))}>${icons.copy(16)} Copy issuer</button>
            ${this.wallet.kind === 'watch' ? '' : html`<button class="danger" ?disabled=${Number(b.balance) !== 0} @click=${close(() => this.#removeAsset(b))}>${icons.close(16)} Remove ${code}</button>`}`;
    }

    #menuButton(b, id, onOpen) {
        const open = this.assetMenu === id;
        return html`<button class="ib ${open ? 'on' : ''}" aria-label="${b.asset_code} options" aria-expanded=${open ? 'true' : 'false'}
            @click=${(e) => { e.stopPropagation(); this.assetMenu = open ? null : id; if (!open) onOpen?.(e); }}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>`;
    }

    #placeMenu(e) {
        const drawer = this.renderRoot.querySelector('.drawer').getBoundingClientRect();
        const r = e.currentTarget.getBoundingClientRect();
        const width = 250;
        this.menuAt = { top: r.bottom - drawer.top + 6, left: Math.min(Math.max(r.right - drawer.left - width, 12), drawer.width - width - 12) };
    }

    #floatMenu() {
        const [place, ...rest] = (this.assetMenu || '').split(':');
        if (!['rail', 'tile'].includes(place) || !this.menuAt) {
            return nothing;
        }
        const b = this.#holdings().find((x) => this.#key(x) === rest.join(':'));
        return b ? html`
            <div class="opts amenu floatmenu" style="top:${this.menuAt.top}px; left:${this.menuAt.left}px" @click=${(e) => e.stopPropagation()}>
                <div class="list">${this.#assetItems(b)}</div>
            </div>` : nothing;
    }

    #openCollectible(b) {
        const i = this.#holdings().findIndex((x) => this.#key(x) === this.#key(b));
        if (i >= 0) {
            this.sel = i;
        }
        this.#go('collectible', { key: this.#key(b) });
    }

    #metaName(b) {
        return this.metas[this.#key(b)]?.name || this.#infoOf(b)?.name;
    }

    #origin(b) {
        const info = this.#infoOf(b);
        return html`<small class=${info?.verified ? 'ok' : ''}>${info?.verified ? html`${icons.check(12)} ${info.domain}` : info?.domain ? `${info.domain} · unverified` : short(b.asset_issuer || '')}</small>`;
    }

    #balanceCard(b, i = 0) {
        const native = b.asset_type === 'native';
        const code = b.asset_code || 'XLM';
        const worth = this.#worth(b);
        return html`
            <div class="bal ${i === this.sel ? 'on' : ''}" @click=${() => i !== this.sel && this.renderRoot.querySelector('lm-swiper.bals')?.go(i)}>
                <div class="bal-top">${this.#coin(b, 18)}<span class="what"><b>${this.#metaName(b) || code}${this.#tag(b)}</b>${this.#origin(b)}</span>
                    ${native || !this.wallet ? '' : html`<div class="opts amenu">${this.#menuButton(b, `rail:${this.#key(b)}`, (e) => this.#placeMenu(e))}</div>`}</div>
                <p class="big">${this.#qty(b, b.balance)} <small>${code}</small></p>
                ${worth ? html`<p class="worth">${worth}</p>` : ''}
                <p class="free">${native ? `${amount(this.#free(b))} available · ${amount(reserveOf(this.account, this.reserve))} reserved` : `${this.#qty(b, this.#free(b))} available`}</p>
            </div>`;
    }

    #balances() {
        if (this.account === undefined) {
            return html`<div class="skeleton"></div><div class="skeleton"></div>`;
        }
        if (!this.account) {
            const a = this.wallet.address;
            return html`
                <div class="start">
                    <div class="qr mini">${unsafeSVG(renderSVG(a, { border: 1 }))}</div>
                    <p>Fund your wallet to get started</p>
                    <button class="addr" @click=${() => this.#copy(a, 'Address copied')}>${short(a)} ${icons.copy(14)}</button>
                </div>`;
        }
        const all = this.#holdings();
        const waiting = all.some((b) => !this.#settled(b));
        return html`${all.filter((b) => this.#settled(b) && !this.#isCollectible(b)).map((b) => {
            const k = all.indexOf(b);
            const key = this.#key(b);
            const code = b.asset_code || 'XLM';
            const native = b.asset_type === 'native';
            const worth = this.#worth(b);
            const open = this.assetMenu === key;
            const pick = () => { this.assetMenu = null; this.renderRoot.querySelector('lm-swiper.bals')?.go(k); };
            return html`
                <div class="item tap held ${k === this.sel ? 'on' : ''} ${open ? 'open' : ''}" style="--k:${k}" role="button" tabindex="0" @click=${pick} @keydown=${(e) => { if (e.key === 'Enter') pick(); }}>
                    ${this.#coin(b)}
                    <div class="what"><b>${code}</b>${this.#origin(b)}</div>
                    <div class="num">${this.#qty(b, b.balance)}${worth ? html`<small>${worth}</small>` : ''}</div>
                    ${native ? html`<span class="ib ghost"></span>` : html`
                        <div class="opts amenu" @click=${(e) => e.stopPropagation()}>
                            ${this.#menuButton(b, key)}
                            ${open ? html`<div class="list">${this.#assetItems(b)}</div>` : ''}
                        </div>`}
                </div>`;
        })}${waiting ? html`<div class="skeleton"></div>` : ''}`;
    }

    #collectibles() {
        if (this.account === undefined) {
            return html`<div class="skeleton"></div>`;
        }
        const all = this.#holdings();
        const list = all.filter((b) => this.#isCollectible(b));
        const waiting = all.some((b) => !this.#settled(b));
        if (!list.length) {
            return waiting ? html`<div class="skeleton"></div>` : html`<p class="empty">Collectibles you own show here.</p>`;
        }
        return html`
            <div class="cgrid">
                ${list.map((b, n) => {
                    const k = all.indexOf(b);
                    const key = this.#key(b);
                    const src = this.metas[key]?.thumbnail || this.#infoOf(b)?.image;
                    const id = `tile:${key}`;
                    const pick = () => { this.assetMenu = null; this.renderRoot.querySelector('lm-swiper.bals')?.go(k); };
                    return html`
                        <div class="ctile ${k === this.sel ? 'on' : ''}" style="--k:${n}" role="button" tabindex="0"
                            @click=${pick} @keydown=${(e) => { if (e.key === 'Enter') pick(); }}>
                            <span class="hexpic">${src ? html`<img src=${src} alt="" loading="lazy">` : html`<span>${b.asset_code}</span>`}</span>
                            <b>${this.#metaName(b) || b.asset_code}</b>
                            <small>${b.asset_code} · ${this.#qty(b, b.balance)}</small>
                            <div class="opts amenu" @click=${(e) => e.stopPropagation()}>
                                ${this.#menuButton(b, id, (e) => this.#placeMenu(e))}
                            </div>
                        </div>`;
                })}
            </div>`;
    }

    #screenCollectible() {
        const b = this.#holdings().find((x) => this.#key(x) === this.draft.key);
        const meta = b && this.metas[this.draft.key];
        if (!meta) {
            return html`<button class="back" @click=${this.#home}>${icons.left(20)} Wallet</button><p class="empty">This collectible is no longer in the wallet.</p>`;
        }
        const code = b.asset_code;
        const issuer = b.asset_issuer;
        const card = isCyberbrawlCard(code, issuer);
        if (card && !this.cardReady) {
            loadCardElement().then(() => { this.cardReady = true; }).catch(() => { this.cardFailed = true; });
        } else if (!card && meta.model && !this.modelReady) {
            loadModelViewer().then(() => { this.modelReady = true; }).catch(() => {});
        }
        const poster = meta.image || meta.thumbnail;
        const media = card
            ? html`<div class="media card ${this.cardFailed ? 'failed' : ''}">
                    <span class="spin cardspin"></span>
                    <img class="glow" src=${poster} alt="">
                    ${this.cardReady ? html`<cyberbrawl-card code=${code} @cyberbrawl-card:load=${(e) => e.target.closest('.media').classList.add('drawn')}></cyberbrawl-card>` : ''}
                    <img class="still" src=${poster} alt=${meta.name}>
                </div>`
            : meta.model
                ? html`<div class="media">
                        <img class="glow" src=${meta.thumbnail || poster} alt="">
                        ${this.modelReady
                            ? html`<model-viewer src=${meta.model} poster=${meta.thumbnail || ''} auto-rotate camera-controls shadow-intensity="1" environment-image="neutral" camera-orbit="45deg 75deg 105%"></model-viewer>`
                            : html`<img class="still" src=${meta.thumbnail || poster} alt=${meta.name}>`}
                    </div>`
                : meta.video
                    ? html`<div class="media"><img class="glow" src=${poster} alt=""><video src=${meta.video} poster=${poster || ''} autoplay muted loop playsinline></video></div>`
                    : html`<div class="media"><img class="glow" src=${poster} alt=""><img class="still" src=${poster} alt=${meta.name}></div>`;
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Wallet</button>
            ${media}
            ${meta.audio ? html`<audio class="sound" controls preload="none" src=${meta.audio}></audio>` : ''}
            <h3 class="cname">${meta.name}<span class="tag cl">Collectible</span></h3>
            <div class="corigin">${this.#origin(b)}</div>
            ${meta.description ? html`<p class="lead">${meta.description.slice(0, 280)}</p>` : ''}
            <a class="btn wide" href=${marketLink(code, issuer)} target="_blank" rel="noopener">${icons.external(16)} Open in Marketplace</a>`;
    }

    #op(op, k) {
        return html`
            <div class="item" style="--k:${k}">
                <span class="coin ${op.incoming ? 'in' : 'out'}">${op.incoming ? icons.downLeft(17) : icons.up(17)}</span>
                <div class="what">
                    <b>${op.incoming ? 'Received' : 'Sent'}</b>
                    <small>${op.incoming ? 'from' : 'to'} ${op.other ? short(op.other) : '…'}${op.memo ? ` · ${op.memo}` : ''}</small>
                </div>
                <div class="num ${op.incoming ? 'in' : ''}">${this.infos[`${op.code}:${op.issuer}`]?.nft ? Math.round(Number(op.amount) * 1e7).toLocaleString('en-US') : amount(op.amount)} ${op.code}<small>${ago(op.at)}</small></div>
            </div>`;
    }

    #activity() {
        if (this.account === undefined) {
            return html`<div class="skeleton"></div>`;
        }
        if (!this.ops.length) {
            return html`<p class="empty">Payments in and out show here.</p>`;
        }
        return this.ops.map((op, k) => this.#op(op, k));
    }

    #screenMain() {
        const w = this.wallet;
        const watch = w.kind === 'watch';
        const holdings = this.#holdings();
        const sel = holdings[Math.min(this.sel, holdings.length - 1)];
        return html`
            <div class="top" @click=${() => { this.assetMenu = null; }}>
                ${this.#mine()?.id === w.id ? html`<button class="back" @click=${() => this.#go('profile', {}, 'back')}>${icons.left(20)} Account</button>` : ''}
                ${this.account === undefined ? html`<div class="bal solo"><p class="k">Balance</p><p class="big">…</p><p class="free">&nbsp;</p></div>`
                    : !this.account ? html`<div class="bal solo"><p class="k">Balance</p><p class="big">0 <small>XLM</small></p><p class="free">&nbsp;</p></div>`
                        : html`
                            <lm-swiper class="bals ${holdings.length > 1 ? 'many' : ''}" .index=${this.sel} @change=${(e) => { this.sel = e.detail; this.assetMenu = null; }}>
                                ${holdings.map((b, i) => this.#balanceCard(b, i))}
                            </lm-swiper>
                            ${holdings.length > 8 ? html`<div class="rail-dots"><span class="count">${this.sel + 1} / ${holdings.length}</span></div>`
                                : holdings.length > 1 ? html`<div class="rail-dots">${holdings.map((b, i) => html`<button aria-label=${b.asset_code || 'XLM'} class=${i === this.sel ? 'on' : ''} @click=${() => this.renderRoot.querySelector('lm-swiper.bals')?.go(i)}></button>`)}</div>` : ''}`}
                <div class="acts">
                    <button class="act" ?disabled=${watch || !this.account} @click=${() => this.#go('send', { balance: sel })}><span>${icons.up(17)}</span>Send</button>
                    <button class="act" @click=${() => this.#go('receive', { balance: sel })}><span>${icons.downLeft(17)}</span>Receive</button>
                    <button class="act" ?disabled=${watch || !this.account} @click=${() => this.#go('asset', {})}><span>${icons.plus(17)}</span>Add</button>
                </div>
                <div class="tabs" role="tablist">
                    <button role="tab" aria-selected=${this.tab === 'assets' ? 'true' : 'false'} @click=${() => { this.tab = 'assets'; }}>Tokens</button>
                    <button role="tab" aria-selected=${this.tab === 'collectibles' ? 'true' : 'false'} @click=${() => { this.tab = 'collectibles'; }}>Collectibles</button>
                    <button role="tab" aria-selected=${this.tab === 'activity' ? 'true' : 'false'} @click=${() => { this.tab = 'activity'; }}>Activity</button>
                    <i class="ink"></i>
                </div>
                ${this.#lookupProgress()}
            </div>
            <div class="scroll" @click=${() => { this.assetMenu = null; }} @scroll=${() => { if (this.assetMenu) this.assetMenu = null; }}>
                ${keyed(this.tab, html`<div>${this.tab === 'assets' ? this.#balances() : this.tab === 'collectibles' ? this.#collectibles() : this.#activity()}</div>`)}
            </div>`;
    }

    #screenSend() {
        const chosen = this.#chosen();
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Wallet</button>
            <h3>Send</h3>
            <p class="lead"></p>
            <form @submit=${this.#sendReview} novalidate>
                <label class="field"><span>To</span>
                    <div class="control">
                        <input name="to" class="mono" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="G…" .value=${this.draft.to || ''}>
                        ${typeof window.Android?.scan === 'function' ? html`<button type="button" class="in" @click=${this.#scan}>Scan</button>` : ''}
                    </div>
                </label>
                <div class="field"><span>Token</span>
                    <button type="button" class="pick" @click=${() => this.#openPicker()}>
                        ${chosen ? html`
                            ${this.#coin(chosen)}
                            <span class="what"><b>${this.#metaName(chosen) || chosen.asset_code || 'XLM'}</b><small>${chosen.asset_code || 'XLM'} · ${this.#qty(chosen, this.#free(chosen))} available</small></span>`
                            : html`<span class="what"><b>Choose a token</b></span>`}
                        <span class="go">${icons.down(16)}</span>
                    </button>
                </div>
                ${chosen && this.#isCollectible(chosen) ? this.#countField(chosen) : html`
                    <label class="field"><span>Amount</span>
                        <div class="control">
                            <input name="amount" inputmode="decimal" autocomplete="off" placeholder="0.00" .value=${this.draft.value || ''}>
                            <button type="button" class="in" @click=${(e) => { e.target.closest('form').amount.value = plain(this.#free(this.#chosen())); }}>Max</button>
                        </div>
                    </label>`}
                <label class="field"><span>Memo</span>
                    <div class="control"><input name="memo" autocomplete="off" maxlength="28" .value=${this.draft.memo || ''} ?disabled=${this.draft.noMemo}></div>
                </label>
                <label class="tick"><input type="checkbox" name="nomemo" .checked=${!!this.draft.noMemo} @change=${(e) => { const form = e.target.form; this.draft = { ...this.draft, noMemo: e.target.checked, to: form.to.value, value: form.amount.value, memo: e.target.checked ? '' : form.memo.value }; this.error = ''; }}><span class="box">${icons.check(13)}</span>No memo needed</label>
                <button class="btn wide primary">Review</button>
                ${this.error ? html`<p class="error">${this.error}</p>` : ''}
            </form>`;
    }

    #countField(b) {
        const max = toCount(this.#free(b));
        const count = this.draft.count ?? '1';
        const set = (form, v) => {
            const n = Math.min(Math.max(Number(v) || 0, 0), max);
            this.draft = { ...this.draft, count: n ? String(n) : '', to: form.to.value, memo: form.memo.value };
            this.error = '';
        };
        const n = Number(count) || 0;
        return html`
            <label class="field"><span>Amount</span>
                <div class="control count">
                    <button type="button" class="in step" aria-label="One less" ?disabled=${n <= 1} @click=${(e) => set(e.target.closest('form'), n - 1)}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
                    <input name="amount" inputmode="numeric" autocomplete="off" .value=${count}
                        @input=${(e) => { const v = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12); e.target.value = v; this.draft = { ...this.draft, count: v }; this.error = ''; }}>
                    <button type="button" class="in step" aria-label="One more" ?disabled=${n >= max} @click=${(e) => set(e.target.closest('form'), n + 1)}>${icons.plus(14)}</button>
                    <button type="button" class="in" @click=${(e) => set(e.target.closest('form'), max)}>Max</button>
                </div>
            </label>
            <p class="under">1 collectible = 0.0000001 ${b.asset_code}</p>`;
    }

    #screenReview() {
        const { to, value, memo, balance, warn } = this.draft;
        const collectible = this.#isCollectible(balance);
        return html`
            <button class="back" @click=${() => this.#go('send', this.draft, 'back')}>${icons.left(20)} Edit</button>
            <h3>Review</h3>
            <p class="lead">Blockchain payments are final.</p>
            <div class="review">
                <div><span>Amount</span><b class="amt">${this.#qty(balance, value)} ${balance.asset_code || 'XLM'}${collectible ? html`<small class="under-amt">${value} ${balance.asset_code} on Stellar</small>` : ''}</b></div>
                <div><span>To</span><b class="mono">${to}</b></div>
                ${memo ? html`<div><span>Memo</span><b>${memo}</b></div>` : ''}
                <div><span>Network fee</span><b>under 0.01 XLM</b></div>
            </div>
            ${warn ? html`<p class="warn">${glyph('info', 16)}<span>${warn}</span></p>` : ''}
            <button class="btn wide primary" @click=${this.#send}>Send now</button>`;
    }

    #screenReceive() {
        const a = this.wallet.address;
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Wallet</button>
            <h3>Receive${this.draft.balance ? ` ${this.draft.balance.asset_code || 'XLM'}` : ''}</h3>
            <p class="lead">Stellar tokens only. No memo needed.</p>
            <div class="qr">${unsafeSVG(renderSVG(a, { border: 1 }))}</div>
            <p class="full">${a}</p>
            <div class="split">
                <button class="btn" @click=${() => this.#copy(a, 'Address copied')}>${icons.copy(16)} Copy</button>
                <button class="btn" @click=${() => (window.Android?.ready && window.Android.share ? window.Android.share(a) : navigator.share ? navigator.share({ text: a }).catch(() => {}) : this.#copy(a, 'Address copied'))}>${icons.external(16)} Share</button>
            </div>`;
    }

    #screenAsset() {
        const { info, found } = this.draft;
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} Wallet</button>
            <h3>Add a token</h3>
            <p class="lead">${amount(this.reserve)} XLM reserve needed.</p>
            <label class="field"><span>Domain</span><div class="control"><input name="domain" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="cyberbrawl.io" @input=${this.#findDomain}></div></label>
            ${found ? html`
                <button type="button" class="pick found" ?disabled=${!found.list?.length} @click=${() => this.#openDomain()}>
                    ${found.loading ? html`<span class="spin"></span><span class="what"><small>Reading ${found.domain}…</small></span>`
                        : !found.list ? html`<span class="what"><b>${found.domain} has no stellar.toml</b><small>Enter the code and issuer below.</small></span>`
                        : !found.list.length ? html`<span class="what"><b>${found.domain} lists no tokens</b><small>Enter the code and issuer below.</small></span>`
                        : html`<span class="what"><b>${found.list.length} ${found.list.length === 1 ? 'token' : 'tokens'} on ${found.domain}</b><small>Choose one to add</small></span><span class="go">${icons.down(16)}</span>`}
                </button>` : ''}
            <form class="addform" @submit=${this.#addAsset} @input=${this.#lookup} novalidate>
                <label class="field"><span>Code</span><div class="control"><input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="USDC"></div></label>
                <label class="field"><span>Issuer</span><div class="control"><input name="issuer" class="mono" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="G…"></div></label>
                ${info ? html`
                    <div class="preview">
                        ${info.loading ? html`<span class="spin"></span><span class="what"><small>Looking up the issuer…</small></span>` : html`
                            ${info.nft ? html`<span class="coin hex">${info.image ? html`<img src=${info.image} alt="">` : html`<span>${info.code?.slice(0, 4)}</span>`}</span>`
                                : info.image ? html`<img class="coin" src=${info.image} alt="">` : html`<span class="coin">${info.code?.slice(0, 4)}</span>`}
                            <span class="what"><b>${info.name || info.code}${info.nft ? html`<span class="tag cl">Collectible</span>` : ''}</b><small class=${info.verified ? 'ok' : ''}>${info.verified ? html`${icons.check(12)} Verified by ${info.domain}` : info.domain ? `${info.domain} does not list it` : 'No home domain, unverified'}</small></span>`}
                    </div>` : ''}
                <button class="btn wide primary">Add</button>
                ${this.error ? html`<p class="error">${this.error}</p>` : ''}
            </form>`;
    }

    #screenBackup() {
        const { text } = this.draft;
        const words = kindOf(text) === 'words';
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} ${this.#backLabel()}</button>
            <h3>${words ? 'Recovery words' : 'Secret key'}</h3>
            <p class="lead">Anyone with ${words ? 'these words' : 'this key'} owns the account. Keep ${words ? 'them' : 'it'} offline.</p>
            ${words ? html`<div class="words">${text.split(' ').map((w, k) => html`<span style="--k:${k}"><em>${k + 1}</em>${w}</span>`)}</div>` : html`<p class="full">${text}</p>`}
            <p class="lead"></p>
            <button class="btn wide primary" @click=${this.#home}>Done</button>`;
    }

    async #rename(e) {
        e.preventDefault();
        const name = e.target.name.value.trim();
        if (!name) {
            return;
        }
        if (this.#mine()?.id === this.wallet.id) {
            try {
                await call('/auth/player/settings', { auth: session.auth, body: { data: { name } } });
                await session.reload();
            } catch (err) {
                console.error('[Wallet] rename', err);
                this.error = 'The name was not saved. Try again.';
                return;
            }
        }
        wallets.rename(this.wallet.id, name);
        this.#home();
        this.#say('Renamed');
    }

    #screenRename() {
        return html`
            <button class="back" @click=${this.#home}>${icons.left(20)} ${this.#backLabel()}</button>
            <h3>Rename</h3>
            <p class="lead"></p>
            <form @submit=${(e) => this.#rename(e)}>
                <label class="field"><span>Name</span><div class="control"><input name="name" maxlength=${this.#mine()?.id === this.wallet.id ? 20 : 32} .value=${this.wallet.name} autofocus></div></label>
                <button class="btn wide primary">Save</button>
            </form>`;
    }

    #screenProfile() {
        const native = this.account?.balances?.find((b) => b.asset_type === 'native');
        const xlm = this.account === undefined ? null : native?.balance || '0';
        return html`
            <div class="pwrap">
                ${profileCard({
                    user: session.user,
                    face: this.face,
                    address: this.wallet.address,
                    copy: (text, what) => this.#copy(text, what),
                    shop: () => this.dispatchEvent(new Event('shop')),
                    wallet: { xlm, open: () => this.#go('home', {}, 'fwd') }
                })}
            </div>`;
    }

    #blankProfile() {
        const account = this.legacyPick || this.wallet;
        const address = this.legacyPick ? legacyAddress(this.legacyPick) : this.wallet.address;
        const user = { name: account.name, id: account.battleId || '••••••', shards: 0 };
        return html`
            <div class="pwrap">
                ${profileCard({ user, face: this.#faceFor(account), address, copy: () => {}, shop: () => {}, wallet: { xlm: null, open: () => {} } })}
            </div>`;
    }

    #screen() {
        if (this.screen === 'profile') {
            const mine = this.#mine();
            if (mine && !this.legacyPick && this.wallet?.id === mine.id && !this.#locked()) {
                return this.#screenProfile();
            }
            return this.legacyPick || this.wallet ? html`<div class="locked" inert>${this.#blankProfile()}</div>` : this.#welcome();
        }
        if (['home', 'send', 'receive', 'asset', 'backup', 'rename', 'review', 'collectible'].includes(this.screen)) {
            if (this.#locked()) {
                return this.#lockedView();
            }
            if (!this.wallet) {
                return this.#welcome();
            }
        }
        switch (this.screen) {
            case 'words': return this.#screenWords();
            case 'verify': return this.#screenVerify();
            case 'setpin': return this.#screenSetPin();
            case 'import': return this.#screenImport();
            case 'done': return this.#screenDone();
            case 'send': return this.#screenSend();
            case 'review': return this.#screenReview();
            case 'receive': return this.#screenReceive();
            case 'asset': return this.#screenAsset();
            case 'backup': return this.#screenBackup();
            case 'rename': return this.#screenRename();
            case 'collectible': return this.#screenCollectible();
            default: return this.#screenMain();
        }
    }

    #locked() {
        return !!this.legacyPick || (!!this.wallet && !wallets.isOpen(this.wallet));
    }

    #blank() {
        return html`
            <div class="top">
                <div class="bal solo"><p class="k">Balance</p><p class="big">…</p><p class="free">&nbsp;</p></div>
                <div class="acts">
                    <button class="act" disabled><span>${icons.up(17)}</span>Send</button>
                    <button class="act" disabled><span>${icons.downLeft(17)}</span>Receive</button>
                    <button class="act" disabled><span>${icons.plus(17)}</span>Add</button>
                </div>
                <div class="tabs" role="tablist"><button role="tab" aria-selected="true">Tokens</button><button role="tab">Collectibles</button><button role="tab">Activity</button></div>
            </div>
            <div class="scroll"><div class="skeleton"></div><div class="skeleton"></div></div>`;
    }

    #lockedView() {
        return html`
            <div class="locked" inert>${this.legacyPick ? this.#blank() : this.#screenMain()}</div>`;
    }

    #switchTo(pick) {
        this.switcher = false;
        const swap = () => {
            this.sheetLeaving = false;
            this.sheet = null;
            this.promptDismissed = null;
            pick();
            const mine = this.#mine();
            if (mine && (this.legacyPick || this.wallet?.id !== mine.id)) {
                this.signingIn = true;
                this.#go('profile', {}, 'back');
            } else {
                this.#go(mine ? 'profile' : 'home', {}, 'back');
            }
        };
        if (this.sheet) {
            this.sheetLeaving = true;
            setTimeout(swap, 280);
        } else {
            swap();
        }
    }

    #avatar(account, address, size) {
        const face = this.#faceFor(account);
        return face ? html`<span class="gface" style="width:${size}px;height:${size}px"><span class="face" style=${face}></span></span>`
            : identicon(address || account?.name, size);
    }

    #faceFor(account) {
        if (!account?.battleId) {
            return '';
        }
        const key = `${account.badge || ''}:${account.back || 0}`;
        if (this.faces[key] === undefined) {
            this.faces = { ...this.faces, [key]: '' };
            faceOf({ badge: account.badge, back: account.back }).then((face) => { this.faces = { ...this.faces, [key]: face }; });
        }
        return this.faces[key];
    }

    #switcher() {
        if (!this.wallet && !this.legacyPick) {
            return html`<span class="mark">${litemintMark(18)}</span><h2>Litemint Account</h2>`;
        }
        const current = this.legacyPick || this.wallet;
        const currentAddress = this.legacyPick ? legacyAddress(this.legacyPick) : this.wallet.address;
        const row = (account, address, on, pick) => html`
            <button class=${on ? 'on' : ''} @click=${pick}>
                <span class="av">${this.#avatar(account, address, 34)}</span>
                <span class="what"><b>${account.name}</b><small>${account.battleId ? html`<code>${account.battleId}</code> · ` : ''}${address ? short(address) : ''}</small></span>
            </button>`;
        return html`
            <div class="switch">
                <button class="name" aria-expanded=${this.switcher ? 'true' : 'false'} @click=${() => this.#toggleSwitcher()}>${this.#avatar(this.legacyPick ? null : current, currentAddress, 22)}<span>${current.name}</span>${icons.down(16)}</button>
                ${this.switcher ? html`
                    <div class="list">
                        <div class="wallets">
                            ${wallets.list.map((w) => row(w, w.address, !this.legacyPick && w.id === this.wallet?.id,
                                () => this.#switchTo(() => { this.legacyPick = null; wallets.select(w.id); })))}
                            ${wallets.legacy.map((a) => row({ name: a.name }, legacyAddress(a), this.legacyPick?.id === a.id,
                                () => this.#switchTo(() => { this.legacyPick = a; })))}
                        </div>
                        <div class="foot">
                            <button @click=${() => { this.switcher = false; this.sheet = null; this.#create(12); }}>${icons.sparkle(15)} Create another account</button>
                            <button @click=${() => { this.switcher = false; this.sheet = null; this.#go('import', {}); }}>${icons.key(15)} Add an existing account</button>
                        </div>
                    </div>` : ''}
            </div>`;
    }

    #toggleSwitcher() {
        this.switcher = !this.switcher;
        this.menu = false;
    }

    #menu() {
        if (!this.wallet || this.#locked()) {
            return nothing;
        }
        const w = this.wallet;
        const watch = w.kind === 'watch';
        const item = (glyph, label, work) => html`<button @click=${() => { this.menu = false; work(); }}>${glyph} ${label}</button>`;
        return html`
            <div class="opts">
                <button class="ib ${this.menu ? 'on' : ''}" aria-label="Account options" aria-expanded=${this.menu ? 'true' : 'false'} @click=${() => { this.menu = !this.menu; this.switcher = false; }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                </button>
                ${this.menu ? html`
                    <div class="list">
                        <p class="who"><b>${w.name}</b><small>${short(w.address)}</small>${watch ? html`<span class="tags"><span class="tag">Watch only</span></span>` : ''}</p>
                        ${item(icons.copy(16), 'Copy address', () => this.#copy(w.address, 'Address copied'))}
                        ${w.battleId ? item(icons.copy(16), 'Copy Battle ID', () => this.#copy(w.battleId, 'Battle ID copied')) : ''}
                        ${item(icons.wallet(16), 'Rename', () => { this.returnTo = this.screen === 'profile' ? 'profile' : null; this.#go('rename', {}); })}
                        ${!watch ? item(icons.lock(16), w.lock === 'password' ? 'Change password' : 'Change PIN', () => this.#changeLock()) : ''}
                        <i class="sep"></i>
                        ${!watch ? html`<button class="danger red" @click=${() => { this.menu = false; this.#backup(); }}>${icons.key(16)} Show recovery words</button>` : ''}
                        <button class="danger red" @click=${() => { this.menu = false; this.#remove(); }}>${icons.close(16)} Remove from this device</button>
                    </div>` : ''}
            </div>`;
    }

    #seal(icon) {
        const glyphs = {
            lock: svg`<path class="shackle" d="M8 11V7a4 4 0 0 1 8 0v4"/><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M12 15v2"/>`,
            user: svg`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`,
            send: svg`<path d="M7 17 17 7M8 7h9v9"/>`,
            pay: svg`<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>`,
            plus: svg`<path d="M12 5v14M5 12h14"/>`,
            remove: svg`<path d="M6 6l12 12M18 6 6 18"/>`,
            eye: svg`<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
            key: svg`<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M15 8l2 2"/>`
        };
        return html`<div class="seal ${icon}"><i></i><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[icon] || glyphs.key}</svg></div>`;
    }

    #sheet() {
        if (!this.sheet) {
            return nothing;
        }
        const { title, note, error, shake, action, icon, who, must, password } = this.sheet;
        return html`
            <div class="sheet-scrim ${this.sheet.key ? 'under-head' : ''} ${this.sheetLeaving ? 'leaving' : ''}" @click=${() => { if (!must) this.#cancelSheet(); }}></div>
            <div class="sheet ${this.sheetLeaving ? 'leaving' : ''}" role="dialog" aria-label=${title}>
                ${this.#seal(icon)}
                <h4>${title}</h4>
                ${note ? html`<p class="note">${note}</p>` : ''}
                ${who ? html`<p class="who">${this.#avatar(who.account, who.address, 18)}<span>${who.name}</span></p>` : ''}
                ${keyed(shake || 0, password ? html`
                    <label class="field secret ${error ? 'bad' : ''}">
                        <div class="control"><input type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128" aria-label="Password" placeholder="Password" .value=${this.pin}
                            @input=${(e) => { this.pin = e.target.value; }}
                            @keydown=${(e) => { if (e.key === 'Enter' && this.pin) this.#submitPin(); }}></div>
                    </label>` : html`
                    <label class="pin free ${error ? 'bad' : ''}">
                        <input type="password" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="PIN" .value=${this.pin}
                            @input=${(e) => { this.pin = e.target.value.replace(/\D/g, '').slice(0, 12); e.target.value = this.pin; }}
                            @keydown=${(e) => { if (e.key === 'Enter' && this.pin.length >= 4) this.#submitPin(); }}>
                        ${this.#pinBoxes(this.pin, 12, true)}
                    </label>`)}
                <p class="error center">${error || ''}</p>
                <div class=${must ? 'one' : 'split'}>
                    ${must ? '' : html`<button class="btn" @click=${() => this.#cancelSheet()}>Cancel</button>`}
                    <button class="btn primary" ?disabled=${(password ? !this.pin : this.pin.length < 4) || this.busy} @click=${this.#submitPin}>${this.busy ? html`<span class="spin"></span>` : action}</button>
                </div>
            </div>`;
    }

    render() {
        return html`
            <div class="scrim" @click=${this.#close}></div>
            <aside class="drawer ${this.sheet?.key ? 'prompting' : ''}" aria-label="Litemint Account" ?inert=${!this.open} @pointerdown=${this.#outside} @keydown=${() => wallets.touch()}>
                <header>
                    ${this.#switcher()}
                    ${this.#menu()}
                    ${this.wallet && !this.legacyPick && this.#mine()?.id === this.wallet.id ? html`
                        <button class="ib red" aria-label="Sign out" title="Sign out" @click=${() => this.#signOut()}>${icons.logout(19)}</button>`
                    : this.wallet && !this.legacyPick && this.wallet.kind !== 'watch' && wallets.isOpen(this.wallet) ? html`
                        <button class="ib red" aria-label="Lock" title="Lock" @click=${() => { this.menu = false; this.switcher = false; this.promptDismissed = null; wallets.lock(); this.#go('home', {}, 'none'); }}>${icons.lock(19)}</button>` : ''}
                    <button class="ib close" aria-label="Close" @click=${this.#close}>${icons.close(20)}</button>
                </header>
                <div class="body ${(this.wallet || this.legacyPick) && this.screen === 'home' ? 'fixed' : ''}">
                    ${keyed(`${this.screen}:${this.legacyPick?.id || this.wallet?.id || ''}:${this.#locked()}`, html`<div class="screen ${this.dir === 'back' ? 'rev' : ''}">${this.#screen()}</div>`)}
                </div>
                ${this.#floatMenu()}
                ${this.#pickerView()}
                ${this.#sheet()}
                ${this.toast ? keyed(this.toast.at, html`<div class="toast">${icons.check(16)} ${this.toast.text}</div>`) : ''}
            </aside>
        `;
    }
}

customElements.define('lm-wallet', LmWallet);
