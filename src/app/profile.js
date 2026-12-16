/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html, css } from 'lit';
import { icons, glyph } from '@/ui/icons.js';
import { social } from '@/ui/social.js';
import { asset } from '@/ui/asset.js';
import { urls } from '@/data/api.js';

const SHARD = asset('shop/gem.webp');

let cardbacks = null;
const loadCardbacks = () => (cardbacks ??= import(/* @vite-ignore */ `${urls.static}/lib/cyberbrawl-cardback.js`).catch(() => null));

export const faceOf = async (user) => {
    const lib = await loadCardbacks();
    return lib ? lib.spriteStyle(lib.avatarIcon({ badge: user.badge, back: user.back || 0 }), 3) : '';
};

const fmt = (value) => {
    if (value == null) {
        return '…';
    }
    const [whole, decimals = ''] = String(value).split('.');
    const fraction = decimals.replace(/0+$/, '');
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? `.${fraction}` : '');
};
export const short = (address) => `${address.slice(0, 5)}…${address.slice(-5)}`;

export const profileStyles = css`
    .pcard {
        position: relative;
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr);
        align-items: center;
        column-gap: 16px;
    }
    .pamb {
        position: absolute;
        top: -22px;
        bottom: -22px;
        left: -20px;
        right: -20px;
        overflow: hidden;
        pointer-events: none;
        -webkit-mask-image: radial-gradient(90% 120% at 0% 50%, #000 20%, transparent 75%);
        mask-image: radial-gradient(90% 120% at 0% 50%, #000 20%, transparent 75%);
    }
    .pamb .pic {
        position: absolute;
        top: calc(50% - 32px);
        left: 20px;
        width: 64px;
        height: 64px;
        opacity: 0.225;
        filter: blur(9px) saturate(1.6);
        transform: scale(4.5);
        transform-origin: 30% 50%;
    }
    .pbig {
        position: absolute;
        top: -22px;
        bottom: -22px;
        left: -20px;
        right: -20px;
        overflow: hidden;
        pointer-events: none;
    }
    .pbig .pic {
        position: absolute;
        top: calc(50% - 140px);
        left: -130px;
        width: 280px;
        height: 280px;
        opacity: 0.1;
    }
    .pav {
        position: relative;
        display: grid;
        place-items: center;
        width: 64px;
        height: 64px;
        color: var(--lm-text-2);
        isolation: isolate;
    }
    .pav .glow {
        position: absolute;
        inset: 0;
        z-index: -1;
        opacity: 0.4;
        filter: blur(14px) saturate(1.5);
        transform: scale(1.25);
    }
    .pav .clip {
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        border-radius: 12px;
        overflow: hidden;
    }
    .pic img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .pic .face,
    .pav .clip .face {
        display: block;
        width: 100%;
        height: 100%;
        transform: scale(1.4);
    }
    .pic {
        display: block;
    }
    .pwho,
    .pav {
        z-index: 1;
    }
    .pwho {
        display: grid;
        min-width: 0;
    }
    .pwho b {
        overflow: hidden;
        margin-bottom: 4px;
        font-family: var(--lm-display);
        font-size: 20px;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: 0.02em;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .pid {
        display: inline-flex;
        align-items: center;
        justify-self: start;
        gap: 6px;
        max-width: 100%;
        height: 24px;
        margin-left: -6px;
        padding: 0 6px;
        border: 0;
        border-radius: 4px;
        background: none;
        color: var(--lm-text-2);
        font: inherit;
        font-size: 13.5px;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
    }
    .pid:hover {
        background: var(--lm-menu-hover);
        color: var(--lm-text);
    }
    .pid code {
        color: var(--lm-brand);
        font: inherit;
    }
    .pid svg {
        flex: none;
        color: var(--lm-text-3);
    }
    .prows {
        display: grid;
        gap: 18px;
        margin-top: 22px;
        padding-top: 20px;
        border-top: 1px solid var(--lm-line);
    }
    .prow {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .prow .pcoin {
        display: grid;
        place-items: center;
        flex: none;
        width: 36px;
        height: 36px;
        color: var(--lm-text);
    }
    .prow .pcoin img {
        width: 100%;
        height: 100%;
    }
    .prow span:not(.pcoin) {
        display: grid;
        gap: 4px;
        min-width: 0;
        margin-right: auto;
    }
    .prow small {
        color: var(--lm-text-3);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }
    .prow strong {
        font-size: 17px;
        font-weight: 600;
        line-height: 1.25;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }
    .prow .btn {
        flex: none;
        width: 136px;
        padding: 0 16px;
    }
    @container (max-width: 360px) {
        .prow .btn {
            width: 112px;
            padding: 0 12px;
        }
    }
`;

const pic = (user, face) => face ? html`<span class="face" style=${face}></span>`
    : user.image ? html`<img src=${user.image} alt="" referrerpolicy="no-referrer">` : '';

const row = (coin, label, amount, button) => html`
    <div class="prow">
        <span class="pcoin">${coin}</span>
        <span><small>${label}</small><strong>${fmt(amount)}</strong></span>
        ${button}
    </div>`;

export const profileCard = ({ user, face, address = '', copy, shop, wallet = null }) => {
    const art = pic(user, face);
    return html`
        <div class="pcard">
            ${art ? html`<span class="pamb" aria-hidden="true"><span class="pic">${art}</span></span><span class="pbig" aria-hidden="true"><span class="pic">${pic(user, face)}</span></span>` : ''}
            <span class="pav" aria-hidden="true">
                ${art ? html`<span class="glow pic">${pic(user, face)}</span>` : ''}
                <span class="clip">${art || icons.user(34)}</span>
            </span>
            <div class="pwho">
                <b>${user.name || user.id}</b>
                <button class="pid" title="Copy Battle ID" @click=${() => copy(user.id, 'Battle ID copied')}>Battle ID <code>${user.id}</code>${icons.copy(14)}</button>
                ${address ? html`<button class="pid" title="Copy address" @click=${() => copy(address, 'Address copied')}>${short(address)}${icons.copy(14)}</button>` : ''}
            </div>
        </div>
        <div class="prows">
            ${row(html`<img src=${SHARD} alt="">`, 'SHARD', user.shards || 0, html`<button class="btn btn-sm" @click=${shop}>${glyph('store', 16)} Shop</button>`)}
            ${wallet ? row(social('Stellar', 30), 'XLM', wallet.xlm, html`<button class="btn btn-sm" @click=${wallet.open}>${social('Stellar', 16)} Wallet</button>`) : ''}
        </div>`;
};
