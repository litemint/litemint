/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { social, litemintMark } from '@/ui/social.js';
import { asset } from '@/ui/asset.js';
import { back } from '@/ui/back.js';
import { dismissable } from '@/ui/dismiss.js';
import { urls, cleanPosterUrl } from '@/data/api.js';
import { session, call } from './session.js';
import { suiWallets, connect as connectSui, signAndExecute } from './wallet/sui.js';

const PLAY_PACKAGE = 'com.litemint.app';
const PENDING_KEY = 'lm-play-pending';
const PAY_KEY = 'lm-pay';
const playable = () => typeof window.Android?.buy === 'function';
const usd = (value) => `$${Number(value).toFixed(2)}`;
const fmt = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
const SHARD = asset('shop/gem.webp');
const SHARD_TIP = 'Prestige currency used to unlock premium content';
const PACK = asset('shop/pack.webp');

const FEATURED = { name: 'VITAL//CORE', back: 19, art: cleanPosterUrl('event-posters07.png'), line: 'Every heartbeat echoes through eternity.', date: 'December 28' };
let cardbacks;
const loadCardbacks = () => (cardbacks ??= import(/* @vite-ignore */ `${urls.static}/lib/cyberbrawl-cardback.js`).catch(() => null));

class LmShop extends LitElement {
    static properties = {
        catalog: { state: true },
        user: { state: true },
        playPrices: { state: true },
        checkout: { state: true },
        busy: { state: true },
        error: { state: true },
        gifts: { state: true },
        note: { state: true },
        faces: { state: true },
        ours: { state: true },
        kitWallets: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
            padding: 24px var(--lm-gutter) calc(64px + var(--lm-safe-bottom));
        }
        .wrap {
            max-width: var(--lm-max);
            margin: 0 auto;
        }

        .top-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(280px, 34%);
            gap: 20px;
            min-height: 260px;
        }
        .feature {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            gap: 10px;
            padding: 28px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-bg-deep);
            box-shadow: 0 0 0 1px rgba(255, 46, 196, 0.28), 0 0 50px rgba(255, 46, 196, 0.08);
            color: var(--lm-text);
            font: inherit;
            text-align: left;
            cursor: pointer;
            overflow: hidden;
            isolation: isolate;
            animation: rise 0.6s var(--lm-ease) both;
            transition: box-shadow 0.4s var(--lm-ease), transform 0.4s var(--lm-ease);
        }
        .feature:hover {
            box-shadow: 0 0 0 1px rgba(255, 46, 196, 0.6), 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 60px rgba(255, 46, 196, 0.16);
        }
        .feature:active {
            transform: scale(0.995);
        }
        .feature .poster {
            position: absolute;
            top: 50%;
            right: -4%;
            z-index: -2;
            height: 128%;
            width: auto;
            max-width: none;
            transform: translateY(-50%);
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 30%);
            mask-image: linear-gradient(90deg, transparent, #000 30%);
            transition: transform 1.2s var(--lm-ease);
        }
        .feature:hover .poster {
            transform: translateY(-50%) scale(1.04);
        }
        .feature .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
                linear-gradient(90deg, rgba(var(--lm-deep-rgb), 0.95) 0%, rgba(var(--lm-deep-rgb), 0.7) 38%, rgba(var(--lm-deep-rgb), 0) 70%),
                linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.7), transparent 50%);
        }
        .feature .ecg {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 4px;
            z-index: -1;
            width: 100%;
            height: 44px;
            color: #ff2ec4;
            opacity: 0.55;
            filter: drop-shadow(0 0 6px #ff2ec4);
        }
        .feature .ecg path {
            stroke-dasharray: 220 780;
            animation: trace 2.6s linear infinite;
        }
        @keyframes trace {
            from { stroke-dashoffset: 1000; }
            to { stroke-dashoffset: 0; }
        }
        .feature .soon {
            align-self: flex-start;
            padding: 4px 9px;
            border-radius: 4px;
            background: rgba(255, 46, 196, 0.14);
            box-shadow: inset 0 0 0 1px rgba(255, 46, 196, 0.6);
            color: #ff7ad9;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .feature .name {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px 14px;
        }
        .feature .back {
            flex: none;
            width: 56px;
            height: 56px;
            border-radius: 10px;
            background-color: rgba(0, 0, 0, 0.45);
            box-shadow: inset 0 0 0 1px rgba(255, 46, 196, 0.45), 0 0 24px rgba(255, 46, 196, 0.25);
            overflow: hidden;
        }
        .feature .back span {
            display: block;
            width: 100%;
            height: 100%;
            transform: scale(1.4);
            animation: beat 1.3s ease-in-out infinite;
        }
        @keyframes beat {
            0%, 40%, 100% { transform: scale(1.4); }
            12% { transform: scale(1.55); }
            24% { transform: scale(1.45); }
            32% { transform: scale(1.6); }
        }
        .feature h1 {
            font-family: var(--lm-display);
            font-size: clamp(30px, 4.4vw, 50px);
            font-weight: 700;
            line-height: 0.95;
            letter-spacing: 0.024em;
            text-shadow: 0 0 30px rgba(255, 46, 196, 0.35);
        }
        .feature h1 small {
            display: block;
            margin-bottom: 4px;
            color: var(--lm-text-3);
            font-family: var(--lm-font);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .feature p {
            max-width: 380px;
            color: var(--lm-text-2);
            font-size: 16px;
            font-style: italic;
            line-height: 1.5;
        }
        .feature .date {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--lm-text);
            font-family: var(--lm-display);
            font-size: 15px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
        }
        .feature .date i {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #ff2ec4;
            box-shadow: 0 0 10px #ff2ec4;
            animation: beat-dot 1.3s ease-in-out infinite;
        }
        @keyframes beat-dot {
            0%, 40%, 100% { opacity: 0.5; }
            12%, 32% { opacity: 1; }
        }
        .stash {
            display: flex;
            align-items: center;
            justify-content: center;
            isolation: isolate;
            animation: rise 0.6s 0.1s var(--lm-ease) both;
        }
        .stack {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .stash .float {
            position: relative;
            z-index: -1;
            width: 170px;
            margin-bottom: -26px;
            transform: rotate(-10deg);
            filter: drop-shadow(0 0 40px rgba(176, 107, 255, 0.6));
            animation: hover 6s ease-in-out infinite;
            opacity: 0.9;
        }
        .stash .float.two {
            position: absolute;
            right: calc(100% + 28px);
            top: 8px;
            width: 64px;
            margin: 0;
            opacity: 0.5;
            filter: blur(1px) drop-shadow(0 0 20px rgba(176, 107, 255, 0.5));
            animation-delay: -2s;
            animation-duration: 7s;
        }
        @keyframes hover {
            0%, 100% { translate: 0 0; }
            50% { translate: 0 -10px; }
        }
        .wallet-chip {
            position: relative;
            display: grid;
            place-items: center;
            min-width: 200px;
            padding: 30px 24px 14px;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-bg-rgb), 0.65);
            box-shadow: inset 0 0 0 1px rgba(176, 107, 255, 0.4);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            cursor: help;
        }
        .wallet-chip small {
            position: absolute;
            top: 10px;
            left: 12px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            line-height: 1;
            text-transform: uppercase;
        }
        .wallet-chip .val {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .wallet-chip b {
            font-family: var(--lm-display);
            font-size: 30px;
            line-height: 1;
            font-variant-numeric: tabular-nums;
        }
        .wallet-chip img {
            width: 40px;
            height: 40px;
            margin: -6px -6px -6px -2px;
        }
        [data-tip] {
            position: relative;
        }
        [data-tip]:hover::after, [data-tip]:focus-visible::after {
            content: attr(data-tip);
            position: absolute;
            bottom: calc(100% + 10px);
            left: 50%;
            z-index: 5;
            width: max-content;
            max-width: min(240px, 70vw);
            padding: 8px 12px;
            border-radius: 6px;
            background: var(--lm-surface-3);
            box-shadow: 0 0 0 1px var(--lm-line-strong), 0 10px 30px rgba(0, 0, 0, 0.5);
            color: var(--lm-text);
            font: 500 13px/1.4 var(--lm-font);
            letter-spacing: 0;
            text-align: center;
            text-transform: none;
            white-space: normal;
            transform: translateX(-50%);
            pointer-events: none;
            animation: tip 0.2s var(--lm-ease);
        }
        @keyframes tip {
            from { opacity: 0; translate: 0 4px; }
        }
        .pack .amt small[data-tip] {
            cursor: help;
        }
        .pack .amt small[data-tip]::after {
            left: 0;
            transform: none;
        }
        .lead {
            margin: -6px 0 16px;
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.5;
        }
        .legal {
            display: flex;
            gap: 14px;
            margin-top: 48px;
            padding: 18px 20px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
            color: var(--lm-text-3);
            font-size: 13px;
            line-height: 1.6;
        }
        .legal > svg {
            flex: none;
            margin-top: 2px;
            color: var(--lm-text-2);
        }
        .legal a {
            color: var(--lm-brand);
            text-decoration: none;
        }
        .legal a:hover {
            text-decoration: underline;
        }

        h2 {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            gap: 4px 12px;
            margin: 40px 0 16px;
            font-family: var(--lm-display);
            font-size: 19.5px;
            font-weight: 700;
            letter-spacing: 0.048em;
            text-transform: uppercase;
        }
        h2 small {
            color: var(--lm-text-3);
            font-family: var(--lm-font);
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 0;
            text-transform: none;
        }

        .packs {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 12px;
        }
        .pack {
            position: relative;
            display: flex;
            flex-direction: column;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;
            overflow: hidden;
            transition: transform 0.35s var(--lm-ease), box-shadow 0.35s var(--lm-ease);
            animation: rise 0.55s var(--lm-ease) both;
            animation-delay: calc(80ms + var(--i) * 60ms);
        }
        .pack:hover {
            transform: translateY(-4px);
            box-shadow: 0 0 0 1px rgba(176, 107, 255, 0.6), 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(176, 107, 255, 0.12);
        }
        .pack:active {
            transform: translateY(-1px) scale(0.99);
        }
        .pack .vis {
            position: relative;
            display: grid;
            place-items: center;
            aspect-ratio: 1 / 0.82;
            overflow: hidden;
        }
        .pack .vis::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.09) 50%, transparent 65%);
            transform: translateX(-120%);
            transition: transform 0.9s var(--lm-ease);
        }
        .pack:hover .vis::after {
            transform: translateX(120%);
        }
        .pack .vis img, .stash .float, .wallet-chip img, .modal .top img, .burst img {
            -webkit-mask-image: radial-gradient(closest-side, #000 66%, transparent);
            mask-image: radial-gradient(closest-side, #000 66%, transparent);
        }
        .pack .vis img {
            position: relative;
            z-index: 1;
            width: calc(48% + var(--tier) * 5%);
            transition: transform 0.5s var(--lm-ease);
        }
        .pack .vis img.ghost {
            position: absolute;
            z-index: 0;
            width: 22%;
            opacity: 0.35;
            filter: blur(0.6px);
            animation: hover 6s ease-in-out infinite;
        }
        .pack .vis img.ghost.g1 {
            top: 12%;
            left: 12%;
            rotate: -14deg;
        }
        .pack .vis img.ghost.g2 {
            right: 10%;
            bottom: 10%;
            width: 18%;
            rotate: 12deg;
            animation-delay: -3s;
            animation-duration: 7s;
        }
        .pack:hover .vis img.ghost {
            transform: none;
        }
        .pack:hover .vis img {
            transform: translateY(-4%) scale(1.04);
        }
        .ribbon {
            position: absolute;
            top: 12px;
            left: 12px;
            z-index: 1;
            padding: 4px 8px;
            border-radius: 4px;
            background: rgba(var(--lm-bg-rgb), 0.7);
            box-shadow: inset 0 0 0 1px var(--lm-gold);
            color: var(--lm-gold);
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .pack .meta {
            display: grid;
            gap: 2px;
            padding: 14px 16px 16px;
        }
        .pack .pname {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .pack .amt {
            display: flex;
            align-items: baseline;
            gap: 6px;
            font-family: var(--lm-display);
            font-size: 24.5px;
            font-weight: 700;
            line-height: 1.05;
            font-variant-numeric: tabular-nums;
        }
        .pack .amt small {
            color: var(--lm-violet);
            font-size: 15px;
            letter-spacing: 0.08em;
        }
        .pack .gain {
            min-height: 18px;
            color: var(--lm-new);
            font-size: 12px;
            font-weight: 600;
        }
        .price {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 44px;
            margin: 0 16px 16px;
            border-radius: 4px;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            font-family: var(--lm-display);
            font-size: 16.5px;
            font-weight: 700;
            letter-spacing: 0.036em;
            transition: color 0.25s, box-shadow 0.25s;
        }
        .pack:hover .price {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        @keyframes rise {
            from { opacity: 0; transform: translateY(14px); }
        }

        .line {
            display: flex;
            align-items: center;
            gap: 16px;
            width: 100%;
            padding: 14px 16px;
            border: 0;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
            color: inherit;
            font: inherit;
            text-align: left;
            animation: rise 0.55s 0.3s var(--lm-ease) both;
        }
        .line + .line {
            margin-top: 10px;
        }
        .line .art {
            display: grid;
            place-items: center;
            flex: none;
            width: 56px;
            height: 56px;
            border-radius: var(--lm-radius);
            background: rgba(0, 0, 0, 0.4);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-brand);
            overflow: hidden;
        }
        .line .art img {
            width: 100%;
        }
        .line b {
            flex: 1;
            min-width: 0;
            font-family: var(--lm-display);
            font-size: 18px;
            letter-spacing: 0.036em;
            text-transform: uppercase;
        }
        .redeem {
            flex: 1;
            min-width: 0;
            display: flex;
            gap: 8px;
        }
        .redeem .btn {
            flex: none;
        }
        .control {
            flex: 1;
            min-width: 0;
            display: flex;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            transition: box-shadow 0.2s;
        }
        .control:focus-within {
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 0 3px rgba(var(--lm-brand-rgb), 0.1);
        }
        .control input {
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
        .control input::placeholder {
            color: var(--lm-placeholder);
        }
        .code {
            font-family: var(--lm-display) !important;
            font-weight: 700;
            letter-spacing: 0.084em;
            text-transform: uppercase;
        }

        .codes {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 10px;
        }
        .codecard {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 16px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: 0 0 0 1px var(--lm-line);
        }
        .codecard code {
            display: block;
            font-family: var(--lm-display);
            font-size: 15px;
            font-weight: 700;
            letter-spacing: 0.06em;
        }
        .codecard small {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .codecard.used code {
            color: var(--lm-text-3);
            text-decoration: line-through;
        }
        .codecard .acts {
            display: flex;
            gap: 4px;
            margin-left: auto;
        }
        .ib {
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
        .ib:hover {
            background: var(--lm-menu-hover);
            color: var(--lm-brand);
        }
        .skeleton {
            height: 300px;
            border-radius: var(--lm-radius);
            background: linear-gradient(90deg, var(--lm-surface) 25%, var(--lm-surface-2) 50%, var(--lm-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.4s infinite;
        }
        @keyframes shimmer {
            to { background-position: -200% 0; }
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
        .modal .top {
            position: relative;
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 22px;
            background: radial-gradient(100% 160% at 0% 0%, rgba(176, 107, 255, 0.22), transparent 60%);
            box-shadow: inset 0 -1px 0 var(--lm-line);
        }
        .modal .top img {
            width: 64px;
            height: 64px;
            filter: drop-shadow(0 0 18px rgba(176, 107, 255, 0.6));
            animation: hover 5s ease-in-out infinite;
        }
        .modal .top small {
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .modal .top b {
            display: block;
            font-family: var(--lm-display);
            font-size: 24.5px;
            line-height: 1.05;
        }
        .modal .top .x {
            position: absolute;
            top: 10px;
            right: 10px;
        }
        .modal .body {
            padding: 20px 22px 24px;
        }
        .modal .label {
            margin: 0 0 10px;
            color: var(--lm-text-3);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .seg {
            position: relative;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            padding: 3px;
            border-radius: 4px;
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
        }
        .seg button {
            position: relative;
            z-index: 1;
            height: 38px;
            border: 0;
            background: none;
            color: var(--lm-text-3);
            font: inherit;
            font-size: 14px;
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
            width: calc((100% - 6px) / 3);
            border-radius: 3px;
            background: rgba(var(--lm-brand-rgb), 0.12);
            transform: translateX(calc(var(--n) * 100%));
            transition: transform 0.35s var(--lm-ease);
        }
        .hint {
            margin: 10px 0 0;
            color: var(--lm-text-3);
            font-size: 13px;
            line-height: 1.5;
            animation: rise 0.3s var(--lm-ease);
        }
        .friend {
            margin-top: 12px;
            animation: rise 0.3s var(--lm-ease);
        }
        .pay {
            margin-top: 22px;
        }
        .methods {
            display: grid;
            gap: 8px;
        }
        .choice {
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line-strong);
            transition: box-shadow 0.25s, background 0.25s;
        }
        .choice:hover {
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
        }
        .choice.on {
            background: linear-gradient(rgba(var(--lm-brand-rgb), 0.06), rgba(var(--lm-brand-rgb), 0.06)), var(--lm-surface);
            box-shadow: inset 0 0 0 2px var(--lm-brand), 0 0 24px rgba(var(--lm-brand-rgb), 0.12);
        }
        .row {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            align-items: center;
            gap: 14px;
            width: 100%;
            min-height: 64px;
            padding: 12px 14px;
            border: 0;
            background: none;
            color: var(--lm-text);
            font: inherit;
            text-align: left;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
        }
        .row .ic {
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.05);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text);
        }
        .row .ic img {
            width: 26px;
            height: 26px;
            border-radius: 6px;
        }
        .row b {
            display: block;
            font-size: 15px;
            font-weight: 600;
        }
        .row small {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 2px;
            color: var(--lm-text-3);
            font-size: 12.5px;
        }
        .row .faces {
            display: inline-flex;
        }
        .row .faces img {
            width: 16px;
            height: 16px;
            border-radius: 4px;
            box-shadow: 0 0 0 2px var(--lm-surface);
        }
        .row .faces img + img {
            margin-left: -4px;
        }
        .radio {
            display: grid;
            place-items: center;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            box-shadow: inset 0 0 0 2px var(--lm-stroke);
            transition: box-shadow 0.25s;
        }
        .radio::after {
            content: '';
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: var(--lm-brand);
            transform: scale(0);
            transition: transform 0.3s var(--lm-ease);
        }
        .on .radio {
            box-shadow: inset 0 0 0 2px var(--lm-brand);
        }
        .on .radio::after {
            transform: scale(1);
        }
        .unfold {
            display: grid;
            grid-template-rows: 0fr;
            overflow: hidden;
            transition: grid-template-rows 0.35s var(--lm-ease);
        }
        .on .unfold {
            grid-template-rows: 1fr;
        }
        .unfold > div {
            min-height: 0;
            overflow: hidden;
        }
        .note-in {
            padding: 0 14px 14px 68px;
            color: var(--lm-text-2);
            font-size: 13px;
            line-height: 1.5;
        }
        .total {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 12px;
            margin-top: 18px;
            padding-top: 16px;
            box-shadow: 0 -1px 0 var(--lm-line);
            color: var(--lm-text-2);
            font-size: 14px;
        }
        .total b {
            color: var(--lm-text);
            font-family: var(--lm-display);
            font-size: 24px;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
        }
        .total b small {
            margin-left: 6px;
            color: var(--lm-text-3);
            font-size: 13px;
            letter-spacing: 0.06em;
        }
        .paybtn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            width: 100%;
            height: 54px;
            margin-top: 14px;
            border: 0;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-brand-rgb), 0.1);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
            color: var(--lm-brand);
            font-family: var(--lm-display);
            font-size: 16.5px;
            font-weight: 700;
            letter-spacing: 0.04em;
            cursor: pointer;
            transition: transform 0.15s, background 0.25s, box-shadow 0.25s;
        }
        .paybtn:hover {
            background: rgba(var(--lm-brand-rgb), 0.18);
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 24px rgba(var(--lm-brand-rgb), 0.15);
        }
        .paybtn:active {
            transform: scale(0.985);
        }
        .paybtn[disabled] {
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text-3);
            pointer-events: none;
        }
        .fine {
            margin-top: 10px;
            color: var(--lm-text-3);
            font-size: 12.5px;
            text-align: center;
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
        .spin {
            display: inline-block;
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

        .success {
            padding: 8px 0 4px;
            text-align: center;
        }
        .burst {
            position: relative;
            width: 120px;
            height: 120px;
            margin: 6px auto 14px;
        }
        .burst img {
            position: absolute;
            inset: 18px;
            width: 84px;
            filter: drop-shadow(0 0 28px rgba(176, 107, 255, 0.8));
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
            background: var(--lm-violet);
            box-shadow: 0 0 10px var(--lm-violet);
            animation: spark 0.9s var(--lm-ease) both;
            transform: rotate(calc(var(--a) * 1deg)) translateY(0);
        }
        @keyframes spark {
            0% { opacity: 1; transform: rotate(calc(var(--a) * 1deg)) translateY(0); }
            100% { opacity: 0; transform: rotate(calc(var(--a) * 1deg)) translateY(-70px); }
        }
        @keyframes pop-in {
            from { transform: scale(0.3) rotate(-20deg); opacity: 0; }
            60% { transform: scale(1.1) rotate(4deg); }
        }
        .success h3 {
            font-family: var(--lm-display);
            font-size: 23px;
            letter-spacing: 0.024em;
            text-transform: uppercase;
        }
        .success p {
            margin: 6px 0 18px;
            color: var(--lm-text-2);
            font-size: 15px;
        }
        .ticket {
            position: relative;
            padding: 18px;
            margin-bottom: 14px;
            border-radius: var(--lm-radius);
            background: radial-gradient(100% 120% at 50% 0%, rgba(244, 197, 66, 0.12), transparent 70%), var(--lm-surface);
            box-shadow: inset 0 0 0 1px rgba(244, 197, 66, 0.4);
        }
        .ticket small {
            color: var(--lm-gold);
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }
        .ticket code {
            display: block;
            margin-top: 6px;
            font-family: var(--lm-display);
            font-size: 21.5px;
            font-weight: 700;
            letter-spacing: 0.072em;
        }
        .split {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }
        .toast {
            position: fixed;
            left: 50%;
            bottom: calc(24px + var(--lm-safe-bottom));
            z-index: 70;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px 16px;
            border-radius: 4px;
            background: var(--lm-surface-3);
            box-shadow: 0 0 0 1px var(--lm-line-strong), 0 12px 30px rgba(0, 0, 0, 0.5);
            font-size: 14px;
            font-weight: 600;
            transform: translateX(-50%);
            animation: toast 2.6s var(--lm-ease) both;
            pointer-events: none;
        }
        .toast svg {
            color: var(--lm-new);
        }
        @keyframes toast {
            0% { opacity: 0; transform: translate(-50%, 12px); }
            12%, 84% { opacity: 1; transform: translate(-50%, 0); }
            100% { opacity: 0; transform: translate(-50%, 6px); }
        }

        @media (max-width: 1100px) {
            .packs {
                grid-template-columns: repeat(3, 1fr);
            }
        }
        @media (max-width: 480px) {
            .line.redeem-line {
                display: grid;
                grid-template-columns: auto minmax(0, 1fr);
                gap: 10px 14px;
            }
            .line.redeem-line .redeem {
                display: contents;
            }
            .line.redeem-line .btn {
                grid-column: 1 / -1;
            }
        }
        @media (max-width: 760px) {
            .top-row {
                grid-template-columns: minmax(0, 1fr);
                gap: 0;
            }
            .feature {
                min-height: 300px;
                padding: 22px;
            }
            .feature .poster {
                top: 0;
                right: -30%;
                height: 78%;
                transform: none;
            }
            .feature:hover .poster {
                transform: scale(1.04);
            }
            .feature .shade {
                background: linear-gradient(0deg, rgba(var(--lm-deep-rgb), 0.96) 34%, rgba(var(--lm-deep-rgb), 0.5) 62%, rgba(var(--lm-deep-rgb), 0) 85%);
            }
            .feature .ecg {
                top: 14px;
                bottom: auto;
            }
            .stash {
                padding: 20px 0;
            }
            .stack {
                flex-direction: row;
                gap: 12px;
            }
            .stash {
                justify-content: flex-end;
            }
            .stash .float {
                width: 96px;
                margin: 0;
            }
            .wallet-chip {
                min-width: 150px;
                padding: 26px 16px 12px;
            }
            .wallet-chip b {
                font-size: 24px;
            }
            .wallet-chip img {
                width: 34px;
                height: 34px;
            }
            .wallet-chip[data-tip]::after {
                left: auto;
                right: 0;
                transform: none;
            }
            .packs {
                grid-template-columns: 1fr;
                gap: 10px;
            }
            .pack {
                flex-direction: row;
                align-items: center;
            }
            .pack .vis {
                flex: none;
                width: 104px;
                aspect-ratio: 1;
            }
            .pack .meta {
                flex: 1;
                min-width: 0;
                padding: 12px 14px;
            }
            .pack .amt {
                font-size: 21.5px;
            }
            .price {
                flex: none;
                height: 42px;
                margin: 0 14px 0 0;
                padding: 0 14px;
                font-size: 15px;
            }
            .ribbon {
                top: auto;
                bottom: 8px;
                left: 8px;
                padding: 3px 6px;
                font-size: 9px;
            }
            .stash .float.two {
                right: auto;
                left: -10px;
                top: -8px;
                width: 40px;
            }
        }
        @media (max-width: 440px) {
            .pack .vis {
                width: 84px;
            }
            .pack .amt {
                font-size: 19px;
            }
            .pack .amt small {
                font-size: 13px;
            }
        }
        @media (max-width: 360px) {
            .feature h1 {
                font-size: 26px;
            }
            .stash .float {
                width: 72px;
            }
            .wallet-chip {
                min-width: 0;
                padding: 26px 14px 12px;
            }
            .pack .vis {
                width: 76px;
            }
            .pack .meta {
                padding: 10px;
            }
            .price {
                margin-right: 10px;
                padding: 0 10px;
            }
        }
        @media (max-width: 340px) {
            .pack .vis {
                width: 64px;
            }
            .pack .amt {
                font-size: 17px;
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
        this.catalog = null;
        this.playPrices = {};
        this.gifts = [];
        this.onSession = () => {
            this.user = session.user;
            this.#loadGifts();
        };
    }

    connectedCallback() {
        super.connectedCallback();
        session.addEventListener('change', this.onSession);
        this.user = session.user;
        this.#loadCatalog();
        this.#loadGifts();
        this.#loadPlay();
        loadCardbacks().then((lib) => {
            this.faces = lib ? { [FEATURED.back]: lib.spriteStyle(lib.backIcon(FEATURED.back), 3) } : {};
        });
    }

    disconnectedCallback() {
        session.removeEventListener('change', this.onSession);
        super.disconnectedCallback();
    }

    async #loadCatalog() {
        try {
            const res = await fetch(`${urls.connect}/listings/store?channel=app`);
            this.catalog = await res.json();
        } catch (err) {
            console.error('[Shop]', err);
            this.catalog = { products: [] };
        }
    }

    async #loadGifts() {
        if (!session.signedIn) {
            this.gifts = [];
            return;
        }
        try {
            this.gifts = await call('/auth/player/gifts', { auth: session.auth });
        } catch (err) {
            console.error('[Shop] gifts', err);
        }
    }

    #loadPlay() {
        if (typeof window.Android?.products !== 'function') {
            return;
        }
        window.onPlayProducts = (list) => {
            this.playPrices = Object.fromEntries((list || []).map((product) => [product.id, product.price]));
        };
        window.onPlayPurchase = (result) => this.#onPlayPurchase(result);
        window.Android.products();
    }

    get #packs() {
        return (this.catalog?.products || []).filter((p) => p.kind === 'play');
    }

    #say(text, bad = false, info = false) {
        this.note = { text, bad, info, at: Date.now() };
        clearTimeout(this.noteTimer);
        this.noteTimer = setTimeout(() => { this.note = null; }, 2700);
    }

    #needSignIn() {
        if (session.signedIn) {
            return false;
        }
        this.dispatchEvent(new CustomEvent('signin', { bubbles: true, composed: true }));
        return true;
    }

    firstUpdated() {
        dismissable(this, {
            sheet: () => this.renderRoot.querySelector('.modal'),
            scrim: () => this.renderRoot.querySelector('.scrim'),
            enabled: () => this.checkout && !this.busy,
            dismiss: () => this.#close()
        });
    }

    updated(changed) {
        if (!changed.has('checkout')) {
            return;
        }
        if (this.checkout && !this.unback) {
            this.unback = back(() => {
                const c = this.checkout;
                if (!c) {
                    this.unback = null;
                    return true;
                }
                if (this.busy) {
                    return false;
                }
                this.unback = null;
                this.#close();
                return true;
            });
        } else if (!this.checkout && this.unback) {
            this.unback();
            this.unback = null;
        }
    }

    #open(product, who = 'me') {
        if (this.#needSignIn()) {
            return;
        }
        this.checkout = { product, who, step: 'choose', method: null };
        this.error = '';
        this.#loadMethods();
    }

    async #loadMethods() {
        try {
            const { wallets } = await import('./wallet/wallets.js');
            this.ours = session.litemint ? wallets.byAddress(session.litemint) : null;
        } catch (err) {
            console.error('[Shop] wallets', err);
        }
        try {
            const kit = await import('./wallet/kit.js');
            this.kitWallets = await kit.stellarWallets();
        } catch (err) {
            console.error('[Shop] wallet kit', err);
            this.kitWallets = [];
        }
        if (!this.checkout || this.checkout.method) {
            return;
        }
        const saved = localStorage.getItem(PAY_KEY);
        const ids = this.#methods().map((m) => m.id);
        this.checkout = { ...this.checkout, method: ids.includes(saved) ? saved : ids[0] };
    }

    #methods() {
        if (playable()) {
            return [{ id: 'play' }];
        }
        return [
            playable() && 'play',
            this.ours && 'litemint',
            'stellar',
            'sui'
        ].filter(Boolean).map((id) => ({ id }));
    }

    #choose(method) {
        this.checkout = { ...this.checkout, method };
        this.error = '';
        try {
            localStorage.setItem(PAY_KEY, method);
        } catch {
        }
    }

    #pay() {
        const { method } = this.checkout;
        if (method === 'play') {
            this.#play();
        } else if (method === 'litemint') {
            this.#stellarStep();
        } else if (method === 'stellar') {
            this.#payKit();
        } else if (method === 'sui') {
            this.#paySui();
        }
    }

    async #payKit() {
        if (!this.#checkTarget()) {
            return;
        }
        let kit;
        let purchaseTx;
        try {
            [kit, { purchaseTx }] = await Promise.all([import('./wallet/kit.js'), import('./wallet/stellar.js')]);
        } catch (err) {
            console.error('[Shop] wallet kit', err);
            this.error = 'Stellar wallets could not load. Reload the page.';
            return;
        }
        let id;
        try {
            ({ id } = await kit.pick());
        } catch {
            return; // The picker was closed.
        }
        this.busy = true;
        this.error = '';
        const { product } = this.checkout;
        try {
            const address = await kit.addressOf(id);
            const tx = await purchaseTx(address, { destination: this.catalog.payment.destination, asset: this.catalog.payment.asset, amount: String(product.usdc), memo: product.id });
            const xdr = await kit.sign(id, tx.toXDR(), address);
            const answer = await call('/auth/player/store/purchase', { auth: session.auth, body: { xdr, ...this.#target() } });
            await this.#done(answer);
        } catch (err) {
            console.error('[Shop] stellar wallet', err);
            this.error = err?.message || 'The payment did not go through.';
        } finally {
            this.busy = false;
        }
    }

    #close() {
        if (!this.busy) {
            this.checkout = null;
        }
    }

    #target() {
        const { who, friend } = this.checkout;
        return who === 'gift' ? { gift: true } : who === 'friend' ? { to: String(friend || '').trim().toLowerCase() } : {};
    }

    #checkTarget() {
        if (this.checkout.who === 'friend' && !/^[a-z0-9]{3,8}$/.test(String(this.checkout.friend || '').trim().toLowerCase())) {
            this.error = 'Enter your friend\'s Battle ID.';
            return false;
        }
        return true;
    }

    async #stellarStep() {
        if (!this.#checkTarget()) {
            return;
        }
        if (!this.ours) {
            return;
        }
        const { purchaseXdr } = await import('./wallet/stellar.js');
        const { product } = this.checkout;
        this.error = '';
        const xdr = await new Promise((resolve) => this.dispatchEvent(new CustomEvent('pay', {
            bubbles: true,
            composed: true,
            detail: {
                title: `Pay ${usd(product.usdc)}`,
                note: `${product.title} · ${fmt(product.shards)} SHARD`,
                sign: (keys) => purchaseXdr(keys, { destination: this.catalog.payment.destination, asset: this.catalog.payment.asset, amount: String(product.usdc), memo: product.id }),
                resolve
            }
        })));
        if (!xdr || !this.checkout) {
            return;
        }
        this.busy = true;
        try {
            const answer = await call('/auth/player/store/purchase', { auth: session.auth, body: { xdr, ...this.#target() } });
            await this.#done(answer);
        } catch (err) {
            console.error('[Shop] stellar', err);
            this.error = err.message || 'The payment did not go through.';
        } finally {
            this.busy = false;
        }
    }

    async #paySui() {
        if (!this.#checkTarget()) {
            return;
        }
        const wallet = suiWallets()[0];
        if (!wallet) {
            this.error = 'No Sui wallet found. Install Slush and reload.';
            return;
        }
        this.busy = true;
        this.error = '';
        this.checkout = { ...this.checkout, via: 'sui' };
        const { product } = this.checkout;
        try {
            const account = await connectSui(wallet);
            const built = await call('/auth/player/store/sui', { auth: session.auth, body: { id: product.id, address: account.address } });
            if (!built?.transaction) {
                throw new Error('The payment could not be prepared. Check the USDC in your wallet.');
            }
            const digest = await signAndExecute(wallet, account, built.transaction, built.chain);
            const answer = await call('/auth/player/store/sui/confirm', { auth: session.auth, body: { id: product.id, digest, address: account.address, ...this.#target() } });
            await this.#done(answer);
        } catch (err) {
            console.error('[Shop] sui', err);
            this.error = err.message || 'The payment did not go through.';
        } finally {
            this.busy = false;
            if (this.checkout) {
                this.checkout = { ...this.checkout, via: null };
            }
        }
    }

    #play() {
        if (!this.#checkTarget()) {
            return;
        }
        const { product } = this.checkout;
        localStorage.setItem(PENDING_KEY, JSON.stringify({ id: product.id, ...this.#target() }));
        this.busy = true;
        this.error = '';
        window.Android.buy(product.id);
    }

    async #onPlayPurchase(result) {
        let pending = null;
        try {
            pending = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
        } catch {
            pending = null;
        }
        if (!result?.token) {
            this.busy = false;
            if (result?.error && result.error !== 'cancelled') {
                this.error = 'Google Play did not complete the purchase.';
            }
            return;
        }
        const target = pending?.id === result.id ? { to: pending.to, gift: pending.gift } : {};
        try {
            const answer = await call('/auth/player/store/play', { auth: session.auth, body: { id: result.id, token: result.token, package: PLAY_PACKAGE, ...target } });
            localStorage.removeItem(PENDING_KEY);
            window.Android.consume(result.token);
            if (this.checkout) {
                await this.#done(answer);
            } else {
                await session.reload().catch(() => {});
                this.#loadGifts();
            }
        } catch (err) {
            console.error('[Shop] play', err);
            this.error = 'Purchase not verified yet. It retries next time the app opens.';
        } finally {
            this.busy = false;
        }
    }

    async #done(answer) {
        this.checkout = { ...this.checkout, step: 'done', code: answer?.giftCode || null };
        await session.reload().catch(() => {});
        this.#loadGifts();
    }

    async #redeem(event) {
        event.preventDefault();
        if (this.#needSignIn()) {
            return;
        }
        const form = event.target;
        try {
            const answer = await call('/auth/player/gift/redeem', { auth: session.auth, body: { code: form.code.value } });
            const product = (this.catalog?.products || []).find((p) => p.id === answer.product);
            form.reset();
            await session.reload();
            this.#say(`${product?.title || 'Gift'} redeemed`);
        } catch (err) {
            this.#say(err.status === 400 ? err.message : 'That did not work. Try again.', true);
        }
    }

    async #copy(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.#say('Code copied');
        } catch {
        }
    }

    #share(code) {
        const text = `A Cyberbrawl gift for you: ${code}. Redeem it at ${urls.app}/shop`;
        if (typeof window.Android?.ready === 'function' && typeof window.Android.share === 'function') { // the old app's share takes 4 arguments
            window.Android.share(text);
        } else if (navigator.share) {
            navigator.share({ text }).catch(() => {});
        } else {
            this.#copy(text);
        }
    }

    #price(product) {
        return playable() && this.playPrices[product.id] ? this.playPrices[product.id] : usd(product.usdc);
    }

    #more(product) {
        const packs = this.#packs.filter((p) => p.shards && p.usdc);
        const base = packs.reduce((a, b) => (a && a.usdc < b.usdc ? a : b), null);
        if (!base || base.id === product.id) {
            return '';
        }
        const gain = Math.round(((product.shards / product.usdc) / (base.shards / base.usdc) - 1) * 100);
        return gain > 0 ? `${gain}% more per dollar` : '';
    }

    #best() {
        const packs = this.#packs.filter((p) => p.shards && p.usdc);
        return packs.reduce((a, b) => (a && a.shards / a.usdc >= b.shards / b.usdc ? a : b), null)?.id;
    }

    #packCard(product, i, best) {
        return html`
            <button class="pack" style="--i:${i}; --tier:${Math.min(i, 4)}" @click=${() => this.#open(product)}>
                ${product.id === best ? html`<span class="ribbon">Best value</span>` : ''}
                <div class="vis">
                    ${Array.from({ length: i === 0 ? 0 : i <= 2 ? 1 : 2 }, (_, k) => html`<img class="ghost g${k + 1}" src=${SHARD} alt="">`)}
                    <img src=${PACK} alt="">
                </div>
                <div class="meta">
                    <span class="pname">${product.title}</span>
                    <span class="amt">${fmt(product.shards)}<small data-tip=${SHARD_TIP}>SHARD</small></span>
                    <span class="gain">${this.#more(product)}</span>
                </div>
                <span class="price">${this.#price(product)}</span>
            </button>`;
    }

    #method(id, c) {
        const on = c.method === id;
        const sui = suiWallets()[0];
        const shown = (this.kitWallets || []).filter((w) => w.isAvailable).concat((this.kitWallets || []).filter((w) => !w.isAvailable)).slice(0, 4);
        const look = {
            play: { icon: icons.play(20), name: 'Google Play', sub: 'Your Play payment method' },
            litemint: { icon: litemintMark(22), name: 'Litemint Account', sub: `${this.ours?.name || ''} · USDC on Stellar` },
            stellar: { icon: social('Stellar', 20), name: 'Stellar wallets', sub: html`<span class="faces">${shown.map((w) => html`<img src=${w.icon} alt="">`)}</span>Freighter, LOBSTR, xBull and more` },
            sui: { icon: social('Sui', 20), name: 'Sui wallet', sub: sui ? `${sui.name} · USDC on Sui` : 'USDC on Sui' }
        }[id];
        let more = '';
        if (id === 'sui' && !sui) {
            more = html`<p class="note-in">No Sui wallet found. Install Slush and reload.</p>`;
        }
        return html`
            <div class="choice ${on ? 'on' : ''}">
                <button class="row" role="radio" aria-checked=${on ? 'true' : 'false'} ?disabled=${this.busy} @click=${() => this.#choose(id)}>
                    <span class="ic">${look.icon}</span>
                    <span><b>${look.name}</b><small>${look.sub}</small></span>
                    <span class="radio"></span>
                </button>
                ${more ? html`<div class="unfold"><div>${more}</div></div>` : ''}
            </div>`;
    }

    #payButton(c) {
        const { product, method } = c;
        const play = method === 'play';
        const sui = method === 'sui' ? suiWallets()[0] : null;
        const ready = method && (method !== 'sui' || sui);
        const price = play ? this.#price(product) : usd(product.usdc);
        const from = sui ? ` with ${sui.name}` : '';
        const fine = play ? '' : method === 'sui' ? 'Paid in USDC, plus a small network fee in SUI.' : method ? 'Paid in USDC, plus a network fee under 0.01 XLM.' : '';
        return html`
            <div class="total"><span>Total</span><b>${price}${play ? '' : html`<small>USDC</small>`}</b></div>
            <button class="paybtn" ?disabled=${!ready || this.busy} @click=${() => this.#pay()}>
                ${this.busy ? html`<span class="spin"></span> ${play ? 'Waiting for Google Play' : method === 'litemint' ? 'Paying' : 'Confirm in your wallet'}` : `Pay ${price}${from}`}
            </button>
            ${fine ? html`<p class="fine">${fine}</p>` : ''}`;
    }

    #modal() {
        const c = this.checkout;
        if (!c) {
            return nothing;
        }
        const { product } = c;
        const whoIndex = ['me', 'friend', 'gift'].indexOf(c.who);
        let body;
        if (c.step === 'done') {
            body = html`
                <div class="success">
                    <div class="burst">${Array.from({ length: 10 }, (_, k) => html`<i style="--a:${k * 36}"></i>`)}<img src=${SHARD} alt=""></div>
                    <h3>${c.code ? 'Your gift is ready' : c.who === 'friend' ? 'Sent' : 'It is yours'}</h3>
                    <p>${c.code ? 'Share the code. First to redeem it gets it.' : c.who === 'friend' ? `${fmt(product.shards)} SHARD are in your friend's inbox.` : `${fmt(product.shards)} SHARD landed on your Battle ID.`}</p>
                    ${c.code ? html`
                        <div class="ticket"><small>Gift code</small><code>${c.code}</code></div>
                        <div class="split">
                            <button class="btn" @click=${() => this.#copy(c.code)}>${icons.copy(16)} Copy</button>
                            <button class="btn primary" @click=${() => this.#share(c.code)}>${icons.external(16)} Share</button>
                        </div>` : html`<button class="btn wide primary" @click=${this.#close}>Done</button>`}
                </div>`;
        } else {
            body = html`
                <p class="label">Who is it for</p>
                <div class="seg" style="--n:${whoIndex}">
                    <i class="knob"></i>
                    ${[['me', 'Me'], ['friend', 'A friend'], ['gift', 'Gift code']].map(([key, label]) => html`
                        <button aria-pressed=${c.who === key ? 'true' : 'false'} @click=${() => { this.checkout = { ...c, who: key }; this.error = ''; }}>${label}</button>`)}
                </div>
                ${c.who === 'friend' ? html`
                    <div class="friend">
                        <div class="control"><input class="code" placeholder="Their Battle ID" maxlength="8" autocomplete="off" spellcheck="false" .value=${c.friend || ''} @input=${(e) => { this.checkout = { ...this.checkout, friend: e.target.value }; this.error = ''; }}></div>
                        <p class="hint">It lands in their inbox in Cyberbrawl.</p>
                    </div>` : c.who === 'gift' ? html`<p class="hint">You get a code to share. First to redeem it gets it.</p>` : html`<p class="hint">Straight to your Battle ID${this.user ? html`, <b>${this.user.name || this.user.id}</b>` : ''}.</p>`}
                <div class="pay">
                    <p class="label">Pay with</p>
                    <div class="methods" role="radiogroup" aria-label="Pay with">
                        ${this.#methods().map(({ id }) => this.#method(id, c))}
                    </div>
                    ${this.#payButton(c)}
                </div>
                ${this.error ? keyed(this.error, html`<p class="error">${this.error}</p>`) : ''}`;
        }
        return html`
            <div class="scrim" @click=${(e) => { if (e.target === e.currentTarget) this.#close(); }}>
                <div class="modal" role="dialog" aria-label=${product.title}>
                    <div class="top">
                        <img src=${SHARD} alt="">
                        <div><small>${product.title}</small><b>${fmt(product.shards)} SHARD</b></div>
                        <button class="ib x" aria-label="Close" @click=${this.#close}>${icons.close(20)}</button>
                    </div>
                    <div class="body">${keyed(c.step, html`<div>${body}</div>`)}</div>
                </div>
            </div>`;
    }

    render() {
        const user = this.user;
        const packs = this.#packs;
        const best = this.#best();
        return html`
            <div class="wrap">
                <div class="top-row">
                    <button class="feature" @click=${() => this.#say('Coming soon', false, true)}>
                        <img class="poster" src=${FEATURED.art} alt="">
                        <span class="shade"></span>
                        <svg class="ecg" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true">
                            <path pathLength="1000" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"
                                d="M0 40H210l12-8 10 8h18l10 10 16-46 16 64 12-28h14l14-6 12 6H560l12-8 10 8h18l10 10 16-46 16 64 12-28h14l14-6 12 6H1000"/>
                        </svg>
                        <span class="soon">Coming soon</span>
                        <span class="name">
                            <span class="back">${this.faces?.[FEATURED.back] ? html`<span style=${this.faces[FEATURED.back]}></span>` : ''}</span>
                            <h1><small>Cosmetic bundle</small>${FEATURED.name}</h1>
                        </span>
                        <p>${FEATURED.line}</p>
                        <span class="date"><i></i>${FEATURED.date}</span>
                    </button>
                    <div class="stash">
                        <div class="stack">
                            <img class="float" src=${SHARD} alt="">
                            <img class="float two" src=${SHARD} alt="">
                            ${user ? html`
                                <div class="wallet-chip" tabindex="0" data-tip=${SHARD_TIP}>
                                    <small>Your SHARD</small>
                                    <span class="val"><b>${fmt(user.shards || 0)}</b><img src=${SHARD} alt="SHARD"></span>
                                </div>` : ''}
                        </div>
                    </div>
                </div>

                <h2>Redeem</h2>
                <div class="line redeem-line">
                    <span class="art">${icons.gift(26)}</span>
                    <form class="redeem" @submit=${this.#redeem}>
                        <div class="control"><input class="code" name="code" placeholder="Gift code" maxlength="19" autocomplete="off" spellcheck="false" required></div>
                        <button class="btn">Redeem</button>
                    </form>
                </div>

                <h2>Packs</h2>
                <p class="lead">Use SHARD in Cyberbrawl for ${this.catalog?.boost || 10}x reward boosts, transfers, extra deck slots, an ad-free game and more.</p>
                ${this.catalog === null ? html`<div class="skeleton"></div>` : html`
                    <div class="packs">${packs.map((p, i) => this.#packCard(p, i, best))}</div>`}

                ${user && this.gifts.length ? html`
                    <h2>My gift codes</h2>
                    <div class="codes">
                        ${this.gifts.map((g) => html`
                            <div class="codecard ${g.redeemed || g.void ? 'used' : ''}">
                                <div>
                                    <code>${g.code}</code>
                                    <small>${g.void ? 'Refunded' : g.redeemed ? 'Redeemed' : (this.catalog?.products || []).find((p) => p.id === g.product)?.title || g.product}</small>
                                </div>
                                ${g.redeemed || g.void ? '' : html`
                                    <div class="acts">
                                        <button class="ib" title="Copy" @click=${() => this.#copy(g.code)}>${icons.copy(16)}</button>
                                        <button class="ib" title="Share" @click=${() => this.#share(g.code)}>${icons.external(16)}</button>
                                    </div>`}
                            </div>`)}
                    </div>` : ''}

                <aside class="legal">
                    ${glyph('info', 18)}
                    <p>
                        SHARD is Cyberbrawl's prestige currency, used to unlock premium content in the game. Bundles add
                        cosmetics only. ${playable() ? 'Purchases are billed by Google Play.' : 'Payments in USDC on Stellar or Sui include a small network fee.'}
                        All purchases are subject to the Litemint
                        <a href=${`${urls.site}/terms/`} target="_blank" rel="noopener">Terms of Service</a> and
                        <a href=${`${urls.site}/privacy/`} target="_blank" rel="noopener">Privacy Policy</a>.
                    </p>
                </aside>
            </div>
            ${this.#modal()}
            ${this.note ? keyed(this.note.at, html`<div class="toast">${this.note.info ? '' : this.note.bad ? icons.close(16) : icons.check(16)} ${this.note.text}</div>`) : ''}
        `;
    }
}

customElements.define('lm-shop', LmShop);
