/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { social } from '@/ui/social.js';
import { urls, posterUrl } from '@/data/api.js';
import '@/ui/lm-swiper.js';
import { session } from './session.js';
import { short } from './profile.js';
import { BPS } from './market.js';
import { predictions, flex, units, brief, prizes, clock, txUrl, contractUrl, category, diamond, CREDIT } from './predict.js';
import './lm-question.js';
import './lm-claim.js';

const HIGHLIGHTS = 3;
const TOP = 10;
const LATEST = 3;

const ago = (seconds) => {
    if (seconds < 60) {
        return 'now';
    }
    if (seconds < 3600) {
        return `${Math.floor(seconds / 60)}m`;
    }
    return seconds < 86400 ? `${Math.floor(seconds / 3600)}h` : `${Math.floor(seconds / 86400)}d`;
};
const place = (n) => `${n}${(n % 100 > 10 && n % 100 < 14) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const share = (bps) => `${bps / 100}%`;
const open = ({ status, deadline }) => status === 'posted' && Date.now() / 1000 < deadline;
const settled = ({ status }) => status === 'resolved' || status === 'void';
const signed = (amount) => (amount ? `${amount < 0 ? '−' : '+'}${flex(Math.abs(amount))}` : '0');
const trend = (amount) => (amount > 0 ? 'up' : amount < 0 ? 'down' : '');
const HELP = {
    stake: 'At stake: the Flex this player has on questions that are not settled yet.',
    score: 'Score: what this player has won or lost so far. It counts the settled questions, plus how their open predictions are doing right now, so it moves as the odds move.'
};
const STATES = { Open: open, Locked: (question) => !open(question) && !settled(question), Resolved: settled };
const order = (question) => (open(question) ? 0 : question.status === 'posted' ? 2 : 1);

class LmPredictions extends LitElement {
    static properties = {
        index: { state: true },
        details: { state: true },
        claiming: { state: true },
        all: { state: true },
        more: { state: true },
        help: { state: true },
        how: { state: true },
        category: { state: true },
        status: { state: true }
    };

    static styles = [reset, buttons, diamond, css`
        :host {
            --flex: #aa15f7;
            --credit: var(--lm-new);
            display: block;
            padding: var(--lm-section, 40px) 0 calc(64px + var(--lm-safe-bottom));
        }
        .gut {
            max-width: calc(var(--lm-max) + 2 * var(--lm-gutter));
            margin: 0 auto;
            padding: 0 var(--lm-gutter);
        }
        h2 {
            margin: var(--lm-section, 40px) 0 var(--lm-space, 20px);
            font-family: var(--lm-display);
            font-size: 19.5px;
            font-weight: 700;
            letter-spacing: 0.048em;
            text-transform: uppercase;
        }
        .box {
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
        }
        .state {
            padding: 28px;
            color: var(--lm-text-2);
            font-size: 15px;
            text-align: center;
        }
        .skeleton {
            height: 148px;
            border-radius: var(--lm-radius);
            background: linear-gradient(90deg, var(--lm-surface) 25%, var(--lm-surface-2) 50%, var(--lm-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.4s infinite;
        }
        @keyframes shimmer {
            to { background-position: -200% 0; }
        }

        .band {
            position: relative;
            container-type: inline-size;
            overflow: hidden;
            isolation: isolate;
            box-shadow: inset 0 0 0 1px var(--lm-line), 0 12px 32px rgba(0, 0, 0, 0.4);
        }
        .poster {
            position: absolute;
            top: 0;
            right: 0;
            z-index: -2;
            width: min(78%, 820px);
            height: 100%;
            object-fit: cover;
            object-position: 50% 20%;
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 30%);
            mask-image: linear-gradient(90deg, transparent, #000 30%);
            pointer-events: none;
        }
        .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background: linear-gradient(90deg, var(--lm-surface) 22%, rgba(var(--lm-bg-rgb), 0.55) 55%, rgba(var(--lm-bg-rgb), 0.4));
        }
        .strip {
            display: flex;
            align-items: center;
            gap: 14px 20px;
            min-height: 148px;
            padding: 22px 24px;
        }
        .id {
            display: grid;
            gap: 12px;
            min-width: 0;
            margin-right: auto;
        }
        .kicker {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 8px;
            font-size: 12px;
            font-variant-numeric: tabular-nums;
        }
        .kicker .badge {
            height: 20px;
            padding: 0 7px;
            font-size: 10px;
        }
        .ends {
            color: var(--lm-text-2);
        }
        .kicker .net {
            background: rgba(var(--lm-brand-rgb), 0.1);
            color: var(--lm-brand);
            box-shadow: 0 0 0 1px rgba(var(--lm-brand-rgb), 0.45) inset;
        }
        .timer {
            color: var(--lm-brand);
            font-weight: 600;
        }
        h1 {
            font-family: var(--lm-display);
            font-size: clamp(18px, 2.2vw, 26px);
            font-weight: 700;
            line-height: 1.05;
            letter-spacing: 0.02em;
            text-transform: uppercase;
            overflow-wrap: anywhere;
        }
        .acts {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .toggle {
            gap: 8px;
            height: 36px;
            padding: 0 16px;
            border: 0;
            font-size: 13px;
            font-weight: 400;
            cursor: pointer;
        }
        .toggle svg:last-child {
            transition: transform 0.3s var(--lm-ease);
        }
        .toggle[aria-expanded='true'] svg:last-child {
            transform: rotate(180deg);
        }
        .stats {
            display: flex;
            flex: none;
        }
        .stat {
            display: grid;
            flex: none;
            align-content: center;
            gap: 6px;
            padding: 4px 16px;
            box-shadow: inset 1px 0 0 var(--lm-line-strong);
        }
        .stat b {
            display: flex;
            align-items: center;
            gap: 6px;
            font-family: var(--lm-display);
            font-size: 20px;
            line-height: 1.1;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        .stat b img {
            flex: none;
            width: 18px;
            height: 18px;
        }
        .stat small {
            color: var(--lm-text-2);
            font-size: 10.5px;
            font-weight: 700;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            white-space: nowrap;
        }
        .stat b, .stat small {
            text-shadow: 0 1px 6px rgba(var(--lm-bg-rgb), 0.9);
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .claim {
            flex: none;
        }
        .claim img {
            width: 18px;
            height: 18px;
        }
        .claim.ready {
            color: var(--credit);
            background: color-mix(in srgb, var(--credit) 8%, transparent);
            box-shadow: inset 0 0 0 1px var(--credit), 0 0 24px color-mix(in srgb, var(--credit) 25%, transparent);
            animation: nudge 0.5s 0.4s, glow 2.4s 1s ease-in-out infinite;
        }
        @keyframes nudge {
            20%, 60% { transform: translateX(-5px); }
            40%, 80% { transform: translateX(5px); }
        }
        @keyframes glow {
            50% { box-shadow: inset 0 0 0 1px var(--credit), 0 0 40px color-mix(in srgb, var(--credit) 45%, transparent); }
        }
        .fold {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 0.4s var(--lm-ease);
        }
        .fold[open] {
            grid-template-rows: 1fr;
        }
        .fold > * {
            min-height: 0;
            overflow: hidden;
        }
        dl {
            display: grid;
            grid-template-columns: max-content minmax(0, 1fr);
            gap: 8px 20px;
            margin: 0;
            padding: 18px 24px;
            background: rgba(var(--lm-bg-rgb), 0.45);
            box-shadow: inset 0 1px 0 var(--lm-line);
            font-size: 13.5px;
            line-height: 1.45;
        }
        @keyframes rise {
            from { opacity: 0; transform: translateY(6px); }
        }
        dt {
            color: var(--lm-text-3);
        }
        dd {
            margin: 0;
            overflow-wrap: anywhere;
        }
        dd .link {
            font-weight: 400;
        }
        dd img {
            display: inline-block;
            width: 15px;
            height: 15px;
            margin-right: 5px;
            vertical-align: -3px;
        }
        .powered {
            grid-column: 1 / -1;
            color: var(--lm-text-3);
        }

        lm-swiper {
            --inset: max(var(--lm-gutter), calc((100% - var(--lm-max)) / 2));
            --gap: 14px;
            margin-top: var(--lm-section, 40px);
            overflow: clip visible;
        }
        lm-swiper > * {
            width: min(88%, 1040px);
            min-height: clamp(270px, 34vw, 360px);
            opacity: 0.55;
            transition: opacity 0.5s var(--lm-ease);
        }
        lm-swiper > [current] {
            opacity: 1;
        }
        .how {
            display: grid;
            gap: 14px;
            padding: 18px 24px;
            background: rgba(var(--lm-bg-rgb), 0.45);
            box-shadow: inset 0 1px 0 var(--lm-line);
        }
        .how .lead {
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.5;
        }
        .how ol {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
            gap: 14px 24px;
            margin: 0;
            padding: 16px;
            border-radius: var(--lm-radius);
            background: rgba(var(--lm-brand-rgb), 0.06);
            box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.45);
            list-style: none;
            counter-reset: step;
        }
        .how li {
            display: grid;
            grid-template-columns: 28px minmax(0, 1fr);
            gap: 2px 10px;
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.45;
            counter-increment: step;
        }
        .how li::before {
            content: counter(step);
            grid-row: span 2;
            display: grid;
            place-items: center;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-brand);
            font-family: var(--lm-display);
            font-size: 13px;
            font-weight: 700;
        }
        .how li b {
            color: var(--lm-text);
            font-size: 15px;
        }
        .how li span {
            grid-column: 2;
        }
        .under {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            margin-top: var(--lm-space, 20px);
        }
        .dots {
            display: flex;
            gap: 6px;
        }
        .dots button {
            width: 22px;
            height: 4px;
            padding: 0;
            border: 0;
            border-radius: 2px;
            background: var(--lm-line-strong);
            cursor: pointer;
            transition: width 0.45s var(--lm-ease), background 0.3s;
        }
        .dots button[aria-selected='true'] {
            width: 46px;
            background: var(--lm-brand);
        }
        .arrow {
            display: grid;
            place-items: center;
            width: 34px;
            height: 34px;
            border: 0;
            border-radius: 4px;
            background: none;
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text-2);
            cursor: pointer;
            transition: color 0.25s, box-shadow 0.25s;
        }
        .arrow:hover {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
            gap: var(--lm-space, 20px);
        }

        .rail {
            margin-top: var(--lm-section, 40px);
            padding: 0 var(--lm-gutter);
        }
        .stack {
            display: grid;
            grid-auto-rows: 1fr;
            gap: var(--lm-space, 20px);
        }
        .board {
            display: flex;
            flex-direction: column;
            min-height: 0;
        }
        .board ol {
            flex: 1;
        }
        .board.stakes li {
            grid-template-columns: 34px minmax(0, 1fr) 76px 68px;
            gap: 2px 8px;
        }
        .board.stakes .head {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 76px 68px;
            gap: 8px;
            padding-right: 16px;
        }
        .board.stakes .head span {
            color: var(--lm-text-3);
            font-size: 12px;
            text-align: right;
        }
        .board.stakes .ask {
            position: relative;
            width: 15px;
            height: 15px;
            margin-left: 5px;
            padding: 0;
            border: 1px solid var(--lm-text-3);
            border-radius: 50%;
            background: none;
            color: var(--lm-text-3);
            font: inherit;
            font-size: 10px;
            line-height: 13px;
            text-align: center;
            vertical-align: 1px;
            cursor: pointer;
        }
        .board.stakes .ask::after {
            content: '';
            position: absolute;
            inset: -10px;
        }
        .board.stakes .ask[aria-expanded="true"] {
            border-color: var(--lm-brand);
            color: var(--lm-brand);
        }
        .board.stakes .explain {
            margin: 0;
            padding: 10px 16px;
            background: rgba(var(--lm-brand-rgb), 0.08);
            color: var(--lm-text-2);
            font-size: 13px;
            line-height: 1.45;
            cursor: pointer;
        }
        .board.stakes .pos {
            grid-row: auto;
        }
        .board.stakes .num {
            font-size: 13px;
            text-align: right;
        }
        .latest {
            margin-top: var(--lm-space, 20px);
            container-type: inline-size;
        }
        .latest .head {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 52px;
            padding: 0 18px;
            border-bottom: 1px solid var(--lm-line);
        }
        .latest .head b {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .latest .count {
            margin-left: auto;
            color: var(--lm-primary);
            font-size: 12px;
            font-variant-numeric: tabular-nums;
        }
        .latest .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--lm-live);
            box-shadow: 0 0 0 0 var(--lm-live);
            animation: ping 1.8s infinite;
        }
        @keyframes ping {
            70%, 100% { box-shadow: 0 0 0 8px transparent; }
        }
        .latest ol {
            margin: 0;
            padding: 0;
            list-style: none;
        }
        .latest li {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            align-items: baseline;
            gap: 2px 10px;
            padding: 10px 16px;
            box-shadow: inset 0 1px 0 var(--lm-line);
            font-size: 14px;
            font-variant-numeric: tabular-nums;
        }
        .latest .who {
            font-weight: 500;
        }
        .latest .who:hover {
            color: var(--lm-brand);
        }
        .latest .line b {
            font-weight: 500;
        }
        .latest .q {
            overflow: hidden;
            color: var(--lm-text-3);
            font-size: 13px;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .latest .when {
            color: var(--lm-text-3);
            font-size: 12px;
        }
        .latest .empty {
            padding: 14px 16px 18px;
            color: var(--lm-text-3);
            font-size: 14px;
        }
        .board .res {
            font-weight: 500;
        }
        .board .res.up {
            color: var(--lm-new);
        }
        .board .res.down {
            color: var(--lm-live);
        }
        .board .head {
            display: flex;
            flex: none;
            align-items: center;
            height: 52px;
            padding: 0 18px;
            border-bottom: 1px solid var(--lm-line);
        }
        .board .head b {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }
        .board ol {
            margin: 0;
            padding: 0;
            list-style: none;
        }
        .board li {
            display: grid;
            grid-template-columns: 34px minmax(0, 1fr) auto;
            align-items: center;
            gap: 2px 10px;
            padding: 10px 16px;
            box-shadow: inset 0 1px 0 var(--lm-line);
            font-size: 14px;
            font-variant-numeric: tabular-nums;
        }
        .board li.me {
            background: rgba(var(--lm-brand-rgb), 0.08);
        }
        .board .pos {
            grid-row: span 2;
            color: var(--lm-text-3);
            font-family: var(--lm-display);
            font-weight: 600;
        }
        .board li:nth-child(-n+3) .pos {
            color: var(--lm-gold);
        }
        .board li.own .pos {
            color: var(--lm-text-3);
        }
        .board .name {
            overflow: hidden;
            font-weight: 500;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .board a.name:hover {
            color: var(--lm-brand);
        }
        .board .value {
            font-weight: 500;
            text-align: right;
        }
        .board .wins {
            grid-column: 2 / -1;
            display: flex;
            align-items: center;
            gap: 5px;
            color: var(--lm-text-2);
            font-size: 13px;
            font-weight: 400;
            overflow-wrap: anywhere;
        }
        .board .wins img {
            flex: none;
            width: 14px;
            height: 14px;
        }
        .board .note {
            grid-column: 2 / -1;
            color: var(--lm-text-3);
            font-size: 13px;
            line-height: 1.4;
        }
        .board .empty {
            padding: 14px 16px 18px;
            box-shadow: inset 0 1px 0 var(--lm-line);
            color: var(--lm-text-3);
            font-size: 14px;
        }
        .board .all {
            display: flex;
            flex: none;
            width: 100%;
            height: 44px;
            align-items: center;
            justify-content: center;
            border: 0;
            background: none;
            box-shadow: inset 0 1px 0 var(--lm-line);
            color: var(--lm-brand);
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
        }

        @media (min-width: 1200px) {
            :host {
                margin-right: calc(340px + var(--lm-space, 20px));
            }
            lm-swiper > * {
                min-height: 400px;
            }
            :host {
                position: relative;
            }
            /* Sticky, not fixed: the tab-switch zoom transforms the host. */
            .rail {
                position: absolute;
                top: var(--lm-section, 40px);
                bottom: 0;
                left: calc(100% + var(--lm-space, 20px) - var(--lm-gutter));
                width: 340px;
                margin: 0;
                padding: 0;
            }
            .stack {
                position: sticky;
                top: calc(var(--lm-head, 64px) + var(--lm-safe-top) + var(--lm-section, 40px));
                max-height: calc(100dvh - var(--lm-head, 64px) - var(--lm-safe-top) - 2 * var(--lm-section, 40px));
            }
            .board ol {
                min-height: 0;
                overflow-y: auto;
            }
        }
        @media (min-width: 700px) and (max-width: 1199px) {
            .stack {
                grid-auto-rows: auto;
            }
        }
        @container (max-width: 880px) {
            .strip {
                flex-wrap: wrap;
            }
            .id {
                flex: 1 1 0;
            }
            .stats {
                order: 3;
                flex: auto;
                min-width: 0;
                width: 100%;
                padding-top: 12px;
                box-shadow: inset 0 1px 0 var(--lm-line);
                overflow-x: auto;
                scrollbar-width: none;
            }
            .stats::-webkit-scrollbar {
                display: none;
            }
            .stat:first-child {
                padding-left: 0;
                box-shadow: none;
            }
        }
        @container (max-width: 640px) {
            .latest li {
                grid-template-columns: minmax(0, 1fr) auto;
            }
            .latest .q {
                grid-column: 1 / -1;
            }
            .latest .when {
                grid-column: 2;
                grid-row: 1;
            }
        }
        @container (min-width: 760px) and (max-width: 880px) {
            .strip {
                display: grid;
                grid-template-columns: minmax(0, 1fr) auto;
                gap: 12px 20px;
            }
            .id {
                display: contents;
            }
            .kicker, h1 {
                grid-column: 1;
            }
            .acts {
                grid-column: 1 / -1;
                grid-row: 3;
            }
            .stats {
                grid-column: 2;
                grid-row: 1 / span 2;
                width: auto;
                padding-top: 0;
                box-shadow: none;
            }
            .claim {
                grid-column: 2;
                grid-row: 3;
                justify-self: end;
            }
        }
        @container (min-width: 561px) and (max-width: 759px) {
            .strip {
                display: grid;
                grid-template-columns: minmax(0, 1fr) auto;
                gap: 12px 20px;
            }
            .id {
                display: contents;
            }
            .kicker, h1 {
                grid-column: 1 / -1;
            }
            .stats {
                grid-column: 1 / -1;
                grid-row: 3;
            }
            .acts {
                grid-column: 1 / -1;
                grid-row: 4;
            }
            .claim {
                grid-column: 2;
                grid-row: 4;
                justify-self: end;
            }
        }
        @container (max-width: 560px) {
            .strip {
                display: grid;
                grid-template-columns: minmax(0, 1fr) auto;
                gap: 12px;
                padding: 22px 16px;
            }
            dl, .how {
                padding: 18px 16px;
            }
            .kicker {
                gap: 4px 6px;
            }
            .kicker .badge {
                padding: 0 4px;
            }
            .id, .acts {
                display: contents;
            }
            .kicker, h1, .stats {
                grid-column: 1 / -1;
            }
            .stats {
                grid-row: 3;
            }
            .toggle {
                grid-column: 1;
                justify-self: start;
            }
            .works {
                display: none;
            }
            .claim {
                grid-column: 2;
                grid-row: 4;
            }
            .stat {
                gap: 4px;
                padding: 2px 6px;
            }
            .stat b {
                gap: 3px;
                font-size: 14px;
            }
            .stat b img, .stat b .fx {
                width: 13px;
                height: 13px;
            }
            .stat small {
                font-size: 8px;
                letter-spacing: 0.02em;
            }
        }
        @container (max-width: 300px) {
            .stat {
                padding: 2px 4px;
            }
            .stat b {
                font-size: 12.5px;
            }
            .stat small {
                font-size: 7.5px;
                letter-spacing: 0;
            }
        }
        .filters {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 12px 20px;
            margin-bottom: var(--lm-space, 20px);
        }
        .chips {
            display: flex;
            gap: 8px;
            min-width: 0;
            overflow-x: auto;
            scrollbar-width: none;
        }
        .chips::-webkit-scrollbar {
            display: none;
        }
        .chip {
            flex: none;
        }
        .chip small {
            color: var(--lm-text-3);
        }
        .chip[aria-pressed='true'] {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        @media (max-width: 720px) {
            lm-swiper > * {
                min-height: 288px;
            }
            .arrow {
                display: none;
            }
            dl {
                grid-template-columns: minmax(0, 1fr);
                gap: 2px;
            }
            dd {
                margin-bottom: 8px;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .claim.ready, .skeleton {
                animation: none;
            }
        }
    `];

    constructor() {
        super();
        this.index = 0;
        this.linked = Number(new URLSearchParams(window.location.search).get('q')) || 0; // The question a share link opened.
        this.details = false;
        this.how = false;
        this.claiming = false;
        this.all = false;
        this.help = '';
        this.onChange = () => this.requestUpdate();
    }

    #rows = new Map();

    willUpdate() {
        const rows = [...this.renderRoot.querySelectorAll('[data-key]')];
        this.#rows = new Map(rows.map((row) => [row.dataset.key, row.getBoundingClientRect().top]));
    }

    updated() {
        const rows = [...this.renderRoot.querySelectorAll('[data-key]')];
        const keys = rows.map((row) => row.dataset.key);
        const before = [...this.#rows.keys()];
        if (!before.length || (before.length === keys.length && keys.every((key, index) => key === before[index]))) {
            return;
        }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
        const glow = 'inset 0 0 0 1px rgba(170, 21, 247, 0.9), 0 0 18px rgba(170, 21, 247, 0.55)';
        rows.forEach((row) => {
            const was = this.#rows.get(row.dataset.key);
            const now = row.getBoundingClientRect().top;
            if (was === undefined) {
                row.animate([
                    { opacity: 0, transform: 'translateY(-10px)', boxShadow: glow },
                    { opacity: 1, transform: 'none', boxShadow: glow, offset: 0.35 },
                    { opacity: 1, transform: 'none', boxShadow: 'inset 0 1px 0 var(--lm-line)' }
                ], { duration: 1100, easing: ease });
            } else if (was !== now) {
                row.animate([{ transform: `translateY(${was - now}px)` }, { transform: 'none' }], { duration: 500, easing: ease });
            }
        });
    }

    connectedCallback() {
        super.connectedCallback();
        predictions.addEventListener('change', this.onChange);
        session.addEventListener('change', this.onChange);
        predictions.watch();
        this.clock = setInterval(() => this.requestUpdate(), 1000);
    }

    disconnectedCallback() {
        predictions.removeEventListener('change', this.onChange);
        session.removeEventListener('change', this.onChange);
        predictions.unwatch();
        clearInterval(this.clock);
        super.disconnectedCallback();
    }

    #claim() {
        if (!session.auth) {
            this.dispatchEvent(new CustomEvent('signin', { bubbles: true, composed: true }));
            return;
        }
        this.claiming = true;
    }

    #browse() {
        this.renderRoot.querySelector('lm-swiper')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    #go(index) {
        this.renderRoot.querySelector('lm-swiper')?.go(index);
    }

    #credit(stroops) {
        return html`<img src=${CREDIT} alt="">${brief(stroops)}`;
    }

    #band() {
        const { tournament: t, me, questions } = predictions;
        const now = Math.floor(Date.now() / 1000);
        const ready = t.ended && me && !me.claim && BigInt(me.prize) > 0n;
        const settled = questions.filter(({ status }) => status !== 'posted').length;
        const shared = BPS - t.placements.reduce((sum, part) => sum + part, 0);
        return html`
            <section class="box band">
                ${t.poster ? html`<img class="poster" src=${posterUrl(t.poster)} alt=""><div class="shade"></div>` : ''}
                <div class="strip">
                    <div class="id">
                        <p class="kicker">
                            ${t.ended ? html`<span class="badge">Ended</span>` : html`<span class="badge live">Live tournament</span>`}
                            ${t.network === 'testnet' ? html`<span class="badge net">Testnet</span>` : ''}
                            ${!t.ended && t.ends > now ? html`<span class="ends">ends in <span class="timer">${clock(t.ends - now)}</span></span>` : ''}
                        </p>
                        <h1>${t.name}</h1>
                        <div class="acts">
                            <button class="more toggle" aria-expanded=${this.details ? 'true' : 'false'} @click=${() => { this.details = !this.details; this.how = false; }}>${social('Stellar', 15)} Contract on Stellar ${icons.down(14)}</button>
                            <button class="more toggle works" aria-expanded=${this.how ? 'true' : 'false'} @click=${() => { this.how = !this.how; this.details = false; }}>How it works ${icons.down(14)}</button>
                        </div>
                    </div>
                    <div class="stats">
                        <div class="stat"><b>${this.#credit(t.prize)}</b><small>CREDIT prize</small></div>
                        <div class="stat"><b>${me ? html`<i class="fx"></i>${flex(me.balance)}` : '—'}</b><small>Your Flex</small></div>
                        <div class="stat"><b>${me?.rank ? `#${me.rank}` : '—'}</b><small>Your rank</small></div>
                        <div class="stat"><b>${me ? this.#credit(me.prize) : '—'}</b><small>${t.ended ? 'Your prize' : 'Est. prize'}</small></div>
                    </div>
                    <button class="btn btn-sm primary claim ${ready ? 'ready' : ''}" @click=${this.#claim}>
                        ${ready ? html`<img src=${CREDIT} alt="">Claim ${units(me.prize)}` : me?.claim ? (me.claim.status === 'pending' ? 'Claiming' : 'Claimed') : 'Claim'}
                    </button>
                </div>
                <div class="fold" ?open=${this.how} ?inert=${!this.how}><div>
                    <div class="how">
                        <p class="lead">Earn Flex Points as you play Cyberbrawl and put your predictions to the test across Cyberbrawl, Stellar and beyond. Enjoy a little friendly rivalry, climb the leaderboard and compete for prizes and a whole new set of bragging rights.</p>
                        <ol>
                            <li><b>Predict an outcome</b><span>Use your Flex on the outcome you think will win. The earlier you are right, the more it pays.</span></li>
                            <li><b>Change your mind</b><span>Take Flex back any time before a question locks, for a ${share(t.fee)} fee.</span></li>
                            <li><b>Climb the board</b><span>Every Flex you win moves you up the prize board.</span></li>
                            <li><b>Rank</b><span>Predict on at least ${share(t.minimum)} of the questions to qualify.</span></li>
                            <li><b>Onchain</b><span>The contract holds the prize and pays when the tournament ends.</span></li>
                        </ol>
                    </div>
                </div></div>
                <div class="fold" ?open=${this.details} ?inert=${!this.details}><div>
                    <dl>
                        <dt>Host contract</dt>
                        <dd><a class="link" href=${contractUrl(t.network, t.host)} target="_blank" rel="noopener">${short(t.host)} ${icons.external(14)}</a></dd>
                        <dt>Prize held</dt>
                        <dd>${this.#credit(t.prize)} CREDIT</dd>
                        <dt>Placements</dt>
                        <dd>${t.placements.map((part, index) => `${place(index + 1)} ${share(part)}`).join(' · ')}${t.placements.length ? ' · ' : ''}${share(shared)} shared by result</dd>
                        <dt>Prize board</dt>
                        <dd>Top ${flex(t.board)}</dd>
                        <dt>To rank</dt>
                        <dd>Predict on at least ${share(t.minimum)} of the questions</dd>
                        <dt>Questions</dt>
                        <dd>${questions.length} posted · ${settled} resolved</dd>
                        <dt>Rules</dt>
                        <dd>${t.rules}</dd>
                        <dt>Transaction</dt>
                        <dd><a class="link" href=${txUrl(t.network, t.transactions.end || t.transactions.start)} target="_blank" rel="noopener">View on stellar.expert ${icons.external(14)}</a></dd>
                        <dd class="powered">Powered by <a class="link" href="https://github.com/litemint/reflx" target="_blank" rel="noopener">reflx</a>.</dd>
                    </dl>
                </div></div>
            </section>`;
    }

    #highlights() {
        const live = predictions.questions.filter(open);
        const first = live.length ? live.reduce((a, b) => (a.id < b.id ? a : b)) : null;
        const rest = predictions.questions
            .filter((question) => question !== first)
            .sort((a, b) => order(a) - order(b) || b.players - a.players || b.volume - a.volume);
        const linked = predictions.questions.find(({ id }) => id === this.linked);
        const picks = [...new Set([linked, first, ...rest].filter(Boolean))].slice(0, HIGHLIGHTS);
        if (!picks.length) {
            return nothing;
        }
        const index = Math.min(this.index, picks.length - 1);
        return html`
            <lm-swiper tabindex="0" aria-roledescription="carousel" @change=${(e) => { this.index = e.detail; }}>
                ${repeat(picks, ({ id }) => id, ({ id }, i) => html`<lm-question featured ?current=${i === index} .qid=${id}></lm-question>`)}
            </lm-swiper>
            ${picks.length > 1 ? html`<div class="under">
                <button class="arrow" aria-label="Previous" @click=${() => this.#go(index - 1)}>${icons.left(18)}</button>
                <div class="dots" role="tablist">
                    ${picks.map(({ text }, i) => html`<button role="tab" aria-label=${text} aria-selected=${i === index ? 'true' : 'false'} @click=${() => this.#go(i)}></button>`)}
                </div>
                <button class="arrow" aria-label="Next" @click=${() => this.#go(index + 1)}>${icons.right(18)}</button>
            </div>` : ''}`;
    }

    #mine() {
        const { tournament: t, me, questions } = predictions;
        const resolved = questions.filter(({ status }) => status === 'resolved').length;
        const need = Math.ceil((resolved * t.minimum) / BPS);
        const note = me.played < need ? `${me.played} of the ${need} questions needed to rank`
            : me.result > 0 ? `Outside the top ${flex(t.board)}` : 'A result above zero puts you on the board';
        return html`
            <li class="me own">
                <span class="pos">—</span>
                <span class="name">${session.user.name || session.user.id}</span>
                <span class="value"><i class="fx"></i>${me.result > 0 ? '+' : me.result < 0 ? '−' : ''}${flex(Math.abs(me.result))}</span>
                <span class="note">${note}</span>
            </li>`;
    }

    #latest() {
        const now = Math.floor(Date.now() / 1000);
        const latest = predictions.latest.slice(0, LATEST);
        const { players } = predictions.tournament;
        return html`
            <section class="box latest">
                <div class="head"><i class="dot"></i><b>Latest predictions</b><span class="count">${flex(players)} ${players === 1 ? 'player' : 'players'}</span></div>
                ${latest.length ? html`
                    <ol>
                        ${repeat(latest, ({ id, time }) => `${id}-${time}`, ({ id, name, question, outcome, amount, time }) => {
                            const q = predictions.question(question);
                            return html`
                                <li data-key=${`l-${id}-${time}`}>
                                    <span class="line"><a class="who" href="${urls.armory}/${id}" target="_blank" rel="noopener">${name}</a> put <i class="fx"></i>${flex(amount)} on <b>${q?.outcomes[outcome] ?? ''}</b></span>
                                    <span class="q">${q?.text ?? ''}</span>
                                    <span class="when">${ago(now - time)}</span>
                                </li>`;
                        })}
                    </ol>` : html`<p class="empty">Be the first to predict.</p>`}
            </section>`;
    }

    #board() {
        const final = predictions.questions.length > 0 && predictions.questions.every(settled);
        return html`
            <aside class="rail">
                <div class="stack">
                    ${final ? this.#prizes() : this.#stakes()}
                </div>
            </aside>`;
    }

    #stakes() {
        const own = session.user?.id;
        const { players } = predictions.tournament;
        const cap = window.innerWidth < 700 ? 5 : TOP;
        const rows = predictions.standings.filter(({ play, result }) => play > 0 || result !== 0)
            .map((entry) => ({ ...entry, score: entry.result + entry.worth - entry.play }))
            .sort((a, b) => b.score - a.score || b.play - a.play)
            .map((entry, index) => ({ ...entry, index }));
        const shown = this.more ? rows : rows.filter(({ id }, index) => index < cap || id === own);
        return html`
            <div class="box board stakes">
                <div class="head"><b>${flex(players)} ${players === 1 ? 'player' : 'players'}</b>${rows.length ? html`
                    <span>At stake<button class="ask" aria-label="What At stake means" aria-expanded=${this.help === 'stake'} @click=${() => { this.help = this.help === 'stake' ? '' : 'stake'; }}>?</button></span>
                    <span>Score<button class="ask" aria-label="What Score means" aria-expanded=${this.help === 'score'} @click=${() => { this.help = this.help === 'score' ? '' : 'score'; }}>?</button></span>` : ''}</div>
                ${this.help && rows.length ? html`<p class="explain" @click=${() => { this.help = ''; }}>${HELP[this.help]}</p>` : ''}
                <ol>
                    ${repeat(shown, ({ id }) => id, ({ id, name, play, score, index }) => html`
                        <li class=${id === own ? 'me' : ''} data-key=${`s-${id}`}>
                            <span class="pos">${index + 1}</span>
                            <a class="name" href="${urls.armory}/${id}" target="_blank" rel="noopener">${name}</a>
                            <span class="num">${flex(play)}</span>
                            <span class="num res ${trend(score)}">${signed(score)}</span>
                        </li>`)}
                </ol>
                ${rows.length ? '' : html`<p class="empty">No Flex in play yet. The first prediction opens it.</p>`}
                ${rows.length > shown.length || (this.more && rows.length > cap) ? html`
                    <button class="all" @click=${() => { this.more = !this.more; }}>${this.more ? 'Show the top' : 'Show more'}</button>` : ''}
            </div>`;
    }

    #prizes() {
        const { tournament: t, me } = predictions;
        const cap = window.innerWidth < 700 ? 5 : TOP;
        const standings = predictions.standings.filter(({ value }) => value > 0);
        const wins = prizes(t, standings);
        const own = session.user?.id;
        const rows = standings.map((entry, index) => ({ ...entry, index }));
        const shown = this.all ? rows : rows.filter(({ id, index }) => index < cap || id === own);
        return html`
            <div class="box board prize">
                <div class="head"><b>Prize board</b></div>
                <ol>
                    ${repeat(shown, ({ id }) => id, ({ id, name, value, index }) => html`
                        <li class=${id === own ? 'me' : ''} data-key=${`b-${id}`}>
                            <span class="pos">${index + 1}</span>
                            <a class="name" href="${urls.armory}/${id}" target="_blank" rel="noopener">${name}</a>
                            <span class="value"><i class="fx"></i>+${flex(value)}</span>
                            <span class="wins"><img src=${CREDIT} alt="">${brief(wins[index])}</span>
                        </li>`)}
                    ${me && session.user && !me.rank ? this.#mine() : ''}
                </ol>
                ${standings.length ? '' : html`<p class="empty">No results yet. The board fills as questions resolve.</p>`}
                ${rows.length > shown.length || (this.all && rows.length > cap) ? html`
                    <button class="all" @click=${() => { this.all = !this.all; }}>${this.all ? 'Show the top' : 'Show more'}</button>` : ''}
            </div>`;
    }

    #filters(questions) {
        const counts = new Map();
        questions.forEach((question) => counts.set(category(question), (counts.get(category(question)) ?? 0) + 1));
        const chip = (label, picked, pick, count) => html`<button class="more toggle chip" aria-pressed=${picked ? 'true' : 'false'} @click=${pick}>${label}${count === undefined ? '' : html` <small>${count}</small>`}</button>`;
        return html`
            <div class="filters">
                <div class="chips">
                    ${chip('All', !this.category, () => { this.category = ''; }, questions.length)}
                    ${[...counts].map(([label, count]) => chip(label, this.category === label, () => { this.category = label; }, count))}
                </div>
                <div class="chips">
                    ${chip('All', !this.status, () => { this.status = ''; })}
                    ${Object.keys(STATES).map((label) => chip(label, this.status === label, () => { this.status = label; }))}
                </div>
            </div>`;
    }

    render() {
        const { tournament, questions, error } = predictions;
        const rank = (question) => (open(question) ? 0 : settled(question) ? 2 : 1);
        const shown = questions
            .filter((question) => (!this.category || category(question) === this.category) && (!this.status || STATES[this.status](question)))
            .sort((a, b) => rank(a) - rank(b) || (settled(a) ? b.deadline - a.deadline : a.deadline - b.deadline));
        if (!tournament) {
            return html`<div class="gut">${error ? html`<p class="box state">${error}</p>` : html`<div class="skeleton"></div>`}</div>`;
        }
        return html`
            <div class="gut">${this.#band()}${this.#latest()}</div>
            ${this.#highlights()}
            ${this.#board()}
            <div class="gut">
                <h2>All questions</h2>
                ${questions.length ? this.#filters(questions) : ''}
                ${!questions.length ? html`<p class="box state">No questions yet.</p>` : shown.length
                    ? html`<div class="grid">${repeat(shown, ({ id }) => id, ({ id }) => html`<lm-question .qid=${id}></lm-question>`)}</div>`
                    : html`<p class="box state">No questions here.</p>`}
            </div>
            <lm-claim ?open=${this.claiming} @close=${() => { this.claiming = false; }} @browse=${this.#browse}></lm-claim>`;
    }
}

customElements.define('lm-predictions', LmPredictions);
