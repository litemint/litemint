/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { css } from 'lit';

export const reset = css`
    :host {
        display: block;
    }
    *, *::before, *::after {
        box-sizing: border-box;
    }
    a {
        color: inherit;
        text-decoration: none;
    }
    img {
        display: block;
        max-width: 100%;
    }
    ul {
        list-style: none;
        margin: 0;
        padding: 0;
    }
    h1, h2, h3, h4, p {
        margin: 0;
    }
    button {
        font: inherit;
        color: inherit;
    }
    ::placeholder {
        color: var(--lm-placeholder);
        opacity: 1;
    }
`;

export const layout = css`
    .wrap {
        width: 100%;
        max-width: var(--lm-max);
        margin: 0 auto;
        padding: 0 var(--lm-gutter);
    }
    .section {
        padding-top: var(--lm-section-top, clamp(48px, 7vw, 96px));
    }
    .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 24px;
    }
    .section-title {
        font-family: var(--lm-display);
        font-weight: 700;
        font-size: clamp(23px, 3.4vw, 34.5px);
        line-height: 1;
        letter-spacing: 0.012em;
        text-transform: uppercase;
    }
    .section-sub {
        color: var(--lm-text-2);
        margin-top: 8px;
        font-size: 15px;
    }
`;

export const buttons = css`
    .btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        height: 48px;
        padding: 0 28px;
        border: 0;
        border-radius: 4px;
        overflow: hidden;
        background: var(--lm-ctl-bg);
        box-shadow: inset 0 0 0 1px var(--lm-stroke);
        color: var(--lm-text);
        font-family: var(--lm-display);
        font-weight: 700;
        font-size: clamp(13px, 0.8rem + 0.25vw, 14px);
        letter-spacing: 0.06em;
        text-transform: uppercase;
        white-space: nowrap;
        cursor: pointer;
        transition: color 0.25s, box-shadow 0.25s, background 0.25s;
    }
    .btn::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(105deg, transparent 35%, rgba(var(--lm-brand-rgb), 0.18) 50%, transparent 65%);
        transform: translateX(-130%);
        transition: transform 0.7s var(--lm-ease);
        pointer-events: none;
    }
    .btn:hover {
        color: var(--lm-brand);
        background: var(--lm-ctl-hover);
        box-shadow: inset 0 0 0 1px var(--lm-brand);
    }
    .btn:hover::after {
        transform: translateX(130%);
    }
    .more {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 36px;
        padding: 0 14px;
        border-radius: 4px;
        background: var(--lm-ctl-bg);
        box-shadow: inset 0 0 0 1px var(--lm-stroke);
        font-size: 14px;
        font-weight: 600;
        white-space: nowrap;
        transition: color 0.25s, background 0.25s, box-shadow 0.25s;
    }
    .more:hover {
        color: var(--lm-brand);
        background: var(--lm-ctl-hover);
        box-shadow: inset 0 0 0 1px var(--lm-brand);
    }
    .btn-sm {
        height: 40px;
        padding: 0 20px;
        font-size: 13px;
    }
    .link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--lm-brand);
        font-size: 14px;
        font-weight: 600;
    }
    .link:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    .badge {
        display: inline-flex;
        align-items: center;
        flex: none;
        gap: 6px;
        height: 24px;
        padding: 0 9px;
        border-radius: 4px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        box-shadow: 0 0 0 1px var(--lm-line-strong) inset;
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.06em;
        white-space: nowrap;
        text-transform: uppercase;
    }
    .badge.live::before {
        content: '';
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--lm-live);
        box-shadow: 0 0 8px var(--lm-live);
        animation: blink 1.6s infinite;
    }
    .badge.prize {
        color: var(--lm-gold);
        box-shadow: 0 0 0 1px rgba(244, 197, 66, 0.45) inset;
    }
    .badge.green {
        background: color-mix(in srgb, var(--lm-new) 12%, transparent);
        color: var(--lm-new);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--lm-new) 50%, transparent) inset;
        font-weight: 600;
    }
    .badge.purple {
        background: color-mix(in srgb, #e13dff 12%, transparent);
        color: #e13dff;
        box-shadow: 0 0 0 1px color-mix(in srgb, #e13dff 50%, transparent) inset;
        font-weight: 600;
    }
    .badge.new {
        background: var(--lm-new);
        color: #06210a;
        box-shadow: none;
    }
    @keyframes blink {
        50% { opacity: 0.35; }
    }
`;

export const tiles = css`
    .tile {
        position: relative;
        display: flex;
        flex-direction: column;
        border-radius: var(--lm-radius);
        overflow: hidden;
        background: linear-gradient(180deg, var(--lm-surface-2), var(--lm-surface));
        transition: transform 0.35s var(--lm-ease), box-shadow 0.35s;
    }
    .tile::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
        border-radius: inherit;
        box-shadow: 0 0 0 1px var(--lm-line) inset;
        pointer-events: none;
        transition: box-shadow 0.35s;
    }
    .tile:hover {
        transform: translateY(-4px);
        box-shadow: var(--lm-shadow);
    }
    .tile:hover::after {
        box-shadow: 0 0 0 1px var(--lm-brand) inset;
    }
    .tile-media {
        position: relative;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        background: var(--lm-bg-deep);
    }
    .tile-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s var(--lm-ease);
    }
    .tile:hover .tile-media img {
        transform: scale(1.05);
    }
    .tile-media .chips {
        position: absolute;
        top: 12px;
        left: 12px;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }
    .tile-duration {
        position: absolute;
        right: 10px;
        bottom: 10px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.72);
        font-size: 13px;
        font-weight: 600;
    }
    .tile-body {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 16px 18px 20px;
        flex: 1;
    }
    .tile-kicker {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--lm-brand);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }
    .tile-kicker img {
        width: 16px;
        height: 16px;
        border-radius: 3px;
    }
    .tile-title {
        font-size: 17px;
        font-weight: 600;
        line-height: 1.3;
    }
    .tile-sub {
        color: var(--lm-text-3);
        font-size: 13px;
        font-weight: 300;
    }
`;

export const feature = css`
    :host {
        display: block;
        height: 100%;
    }
    .box {
        position: relative;
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 480px;
        border-radius: var(--lm-radius-lg);
        overflow: hidden;
        isolation: isolate;
        background: #0a0e16;
    }
    .box::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
        border-radius: inherit;
        box-shadow: 0 0 0 1px var(--lm-line) inset;
        pointer-events: none;
    }
    .box::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        background:
            linear-gradient(90deg, rgba(var(--lm-shade-rgb), 0.92) 0%, rgba(var(--lm-shade-rgb), 0.7) 50%, rgba(var(--lm-shade-rgb), 0.15) 100%),
            linear-gradient(0deg, rgba(var(--lm-shade-rgb), 0.6) 0%, transparent 40%);
    }
    .bg {
        position: absolute;
        inset: 0;
        z-index: -2;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: right top;
    }
    .info {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
        height: 100%;
        padding: clamp(24px, 3vw, 36px);
    }
    .kicker {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 10px;
        color: var(--lm-text-2);
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }
    .name {
        font-family: var(--lm-display);
        font-size: clamp(33px, 4.4vw, 52.5px);
        font-weight: 700;
        line-height: 0.9;
        letter-spacing: 0.024em;
        text-transform: uppercase;
    }
    .lore {
        color: var(--lm-text-2);
        font-weight: 300;
        max-width: 560px;
    }
    .actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: auto;
        padding-top: 8px;
    }
`;
