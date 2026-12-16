/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html, svg, css } from 'lit';

const logos = {
    android: svg`
        <svg width="20" height="22" viewBox="0 0 24 26" aria-hidden="true">
            <path d="M1.2 1.1 13.4 13 1.2 24.9c-.3-.3-.4-.7-.4-1.2V2.3c0-.5.1-.9.4-1.2Z" fill="#00a0ff"/>
            <path d="M1.2 1.1c.4-.4 1.1-.5 1.8-.1L17.6 9.2 13.4 13Z" fill="#00d26a"/>
            <path d="M1.2 24.9 13.4 13l4.2 3.8L3 25c-.7.4-1.4.3-1.8-.1Z" fill="#ff3a44"/>
            <path d="m17.6 9.2 4.4 2.5c1.1.6 1.1 2 0 2.6l-4.4 2.5-4.2-3.8Z" fill="#ffc400"/>
        </svg>`,
    windows: svg`
        <svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M0 0h10.5v10.5H0z" fill="#f25022"/>
            <path d="M11.5 0H22v10.5H11.5z" fill="#7fba00"/>
            <path d="M0 11.5h10.5V22H0z" fill="#00a4ef"/>
            <path d="M11.5 11.5H22V22H11.5z" fill="#ffb900"/>
        </svg>`
};

const labels = {
    android: ['Get it on', 'Google Play'],
    windows: ['Get it from', 'Microsoft Store']
};

export const storeStyles = css`
    .stores {
        display: flex;
        gap: 10px;
        flex-wrap: nowrap;
        width: 100%;
        max-width: calc(2 * 184px + 10px);
    }
    .store {
        display: inline-flex;
        flex: 0 1 184px;
        align-items: center;
        min-width: 0;
        height: 48px;
        padding: 0;
        container-type: inline-size;
        border-radius: 4px;
        background: var(--lm-ctl-bg);
        box-shadow: inset 0 0 0 1px var(--lm-stroke);
        color: #fff;
        transition: box-shadow 0.25s, background 0.25s;
    }
    .store:hover {
        background: var(--lm-ctl-hover);
        box-shadow: inset 0 0 0 1px var(--lm-brand);
    }
    .store svg {
        flex: none;
        width: 10.5cqw;
        height: auto;
        margin: 0 5.4cqw 0 8.7cqw;
    }
    .store small {
        display: block;
        font-size: 4.9cqw;
        font-weight: 600;
        letter-spacing: 0.06em;
        line-height: 1.1;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.75);
    }
    .store b {
        display: block;
        font-size: 7.6cqw;
        font-weight: 600;
        line-height: 1.2;
        white-space: nowrap;
    }
`;

export const store = (platform, url, tab = 0) => html`
    <a class="store" href=${url} target="_blank" rel="noopener" tabindex=${tab}>
        ${logos[platform]}
        <span><small>${labels[platform][0]}</small><b>${labels[platform][1]}</b></span>
    </a>`;
