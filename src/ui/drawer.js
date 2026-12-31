/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { icons } from './icons.js';
import { back } from './back.js';
import { dismissable } from './dismiss.js';

export const drawerStyles = css`
    :host {
        position: fixed;
        inset: 0;
        z-index: 70;
        pointer-events: none;
        --w: min(440px, 100vw);
    }
    .scrim {
        position: absolute;
        inset: 0;
        background: rgba(3, 5, 9, 0.55);
        backdrop-filter: blur(3px);
        -webkit-backdrop-filter: blur(3px);
        opacity: 0;
        transition: opacity 0.45s var(--lm-ease);
    }
    :host([open]) .scrim {
        opacity: 1;
        pointer-events: auto;
    }
    .drawer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        width: var(--w);
        padding-top: var(--lm-safe-top);
        background: var(--lm-bg);
        transform: translateX(104%);
        transition: transform 0.55s var(--lm-ease), box-shadow 0.55s var(--lm-ease);
        pointer-events: auto;
        overflow: hidden;
        overflow: clip;
    }
    :host([open]) .drawer {
        transform: none;
        box-shadow: -1px 0 0 var(--lm-line-strong), -30px 0 80px rgba(0, 0, 0, 0.55);
    }
    header {
        display: flex;
        align-items: center;
        gap: 10px;
        height: 64px;
        padding: 0 12px 0 20px;
        flex: none;
        box-shadow: 0 1px 0 var(--lm-line);
    }
    header .mark {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: 4px;
        background: rgba(var(--lm-brand-rgb), 0.1);
        color: var(--lm-brand);
    }
    header h2 {
        font-family: var(--lm-display);
        font-size: 16.5px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
    }
    .close {
        margin-left: auto;
    }
    .ib {
        display: grid;
        place-items: center;
        flex: none;
        width: 40px;
        height: 40px;
        border: 0;
        border-radius: 4px;
        background: none;
        color: var(--lm-text-2);
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
    }
    .ib:hover {
        background: var(--lm-menu-hover);
        color: var(--lm-text);
    }
    .body {
        position: relative;
        flex: 1;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
    }
    .toast {
        position: absolute;
        left: 50%;
        bottom: calc(22px + var(--lm-safe-bottom));
        z-index: 20;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: calc(100% - 32px);
        padding: 10px 16px;
        border-radius: 4px;
        background: var(--lm-surface-3);
        box-shadow: 0 0 0 1px var(--lm-line-strong), 0 12px 30px rgba(0, 0, 0, 0.5);
        color: var(--lm-text);
        font-size: 14px;
        font-weight: 600;
        transform: translateX(-50%);
        animation: toast 2.6s var(--lm-ease) both;
        pointer-events: none;
    }
    .toast svg {
        flex: none;
        color: var(--lm-new);
    }
    @keyframes toast {
        0% { opacity: 0; transform: translate(-50%, 12px); }
        12%, 84% { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, 6px); }
    }
    .opts {
        position: relative;
        margin-left: auto;
    }
    .opts ~ .close {
        margin-left: 0;
    }
    .ib.on {
        background: var(--lm-menu-hover);
        color: var(--lm-brand);
    }
    .opts .list {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        z-index: 5;
        display: grid;
        min-width: 250px;
        padding: 6px;
        border-radius: var(--lm-radius);
        background: var(--lm-surface);
        box-shadow: var(--lm-shadow), 0 0 0 1px var(--lm-line-strong);
        animation: pop 0.22s var(--lm-ease);
        transform-origin: top right;
    }
    .opts .who {
        padding: 8px 10px 10px;
        margin-bottom: 4px;
        box-shadow: inset 0 -1px 0 var(--lm-line);
    }
    .opts .who b {
        display: block;
        font-size: 14px;
    }
    .opts .who small {
        color: var(--lm-text-3);
        font-family: ui-monospace, monospace;
        font-size: 11px;
    }
    .opts .list button {
        display: flex;
        align-items: center;
        gap: 10px;
        height: 42px;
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
    }
    .opts .list button:hover {
        background: var(--lm-menu-hover);
        color: var(--lm-text);
    }
    .opts .list button.danger:hover {
        color: var(--lm-live);
    }
    .opts .list button.red {
        color: var(--lm-live);
    }
    .opts .list button.red:hover {
        background: rgba(255, 59, 85, 0.08);
    }
    .opts .list .sep {
        display: block;
        height: 1px;
        margin: 6px 4px;
        background: var(--lm-line);
    }
    @keyframes pop {
        from { opacity: 0; transform: translateY(-6px) scale(0.97); }
    }
    .ib.red {
        margin-left: auto;
        color: var(--lm-live);
    }
    .opts + .ib.red,
    .ib.red ~ .close {
        margin-left: 0;
    }
    .ib.red:hover {
        background: rgba(255, 59, 85, 0.08);
        color: var(--lm-live);
    }
    @media (prefers-reduced-motion: reduce) {
        .scrim,
        .drawer {
            transition-duration: 0.01ms;
        }
    }
`;

export class DrawerElement extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true }
    };

    constructor() {
        super();
        this.open = false;
        this.onDrawerKey = (e) => {
            if (e.key === 'Escape' && this.open) {
                if (this.picking) {
                    this.picking = false;
                    return;
                }
                this.close();
            }
        };
    }

    connectedCallback() {
        super.connectedCallback();
        document.addEventListener('keydown', this.onDrawerKey);
    }

    disconnectedCallback() {
        document.removeEventListener('keydown', this.onDrawerKey);
        this.unback?.();
        this.unback = null;
        super.disconnectedCallback();
    }

    firstUpdated() {
        dismissable(this, {
            axis: 'x',
            sheet: () => this.renderRoot.querySelector('.drawer'),
            scrim: () => this.renderRoot.querySelector('.scrim'),
            enabled: () => this.open && !this.picking,
            dismiss: () => this.close()
        });
    }

    updated(changed) {
        if (!changed.has('open')) {
            return;
        }
        if (this.open && !this.unback) {
            this.unback = back(() => {
                if (this.picking) {
                    this.picking = false;
                    return false;
                }
                this.unback = null;
                this.close();
                return true;
            });
            this.opened?.();
        } else if (!this.open) {
            this.unback?.();
            this.unback = null;
            if (changed.get('open')) {
                this.closed?.();
            }
        }
    }

    close() {
        this.dispatchEvent(new Event('close'));
    }

    shell(title, mark, body, extra = '', tools = '') {
        return html`
            <div class="scrim" @click=${() => this.close()}></div>
            <aside class="drawer" aria-label=${title} ?inert=${!this.open}>
                <header>
                    <span class="mark">${mark}</span>
                    <h2>${title}</h2>
                    ${tools}
                    <button class="ib close" aria-label="Close" @click=${() => this.close()}>${icons.close(20)}</button>
                </header>
                <div class="body">${body}</div>
                ${extra}
            </aside>`;
    }
}
