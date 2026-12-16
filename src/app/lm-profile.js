/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html, css } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { DrawerElement, drawerStyles } from '@/ui/drawer.js';
import { profileCard, profileStyles } from './profile.js';
import { session, call } from './session.js';

class LmProfile extends DrawerElement {
    static properties = {
        user: { attribute: false },
        face: { attribute: false },
        toast: { state: true },
        menu: { state: true },
        screen: { state: true },
        error: { state: true },
        busy: { state: true }
    };

    static styles = [reset, buttons, drawerStyles, profileStyles, css`
        .content {
            container-type: inline-size;
            padding: 22px 20px calc(32px + var(--lm-safe-bottom));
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
            margin-bottom: 22px;
            font-family: var(--lm-display);
            font-size: 23px;
            font-weight: 700;
            line-height: 1.05;
            letter-spacing: 0.024em;
            text-transform: uppercase;
        }
        .field {
            display: grid;
            gap: 7px;
            margin-bottom: 14px;
        }
        .field > span {
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .field input {
            height: 48px;
            padding: 0 14px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            font: inherit;
            font-size: 16px;
            outline: none;
            transition: box-shadow 0.2s;
        }
        .field input:focus {
            box-shadow: inset 0 0 0 1px var(--lm-brand), 0 0 0 3px rgba(var(--lm-brand-rgb), 0.1);
        }
        .error {
            min-height: 20px;
            margin-bottom: 8px;
            color: var(--lm-live);
            font-size: 14px;
        }
        .wide {
            width: 100%;
        }
        .btn.primary {
            color: var(--lm-brand);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
    `];

    constructor() {
        super();
        this.menu = false;
        this.screen = 'card';
    }

    closed() {
        this.menu = false;
        this.screen = 'card';
        this.error = '';
    }

    async #copy(text, what) {
        try {
            await navigator.clipboard.writeText(text);
            this.#say(what);
        } catch {
        }
    }

    #say(text) {
        this.toast = { text, at: Date.now() };
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => { this.toast = null; }, 2700);
    }

    #signOut() {
        session.signOut();
        this.close();
    }

    async #rename(e) {
        e.preventDefault();
        const name = e.target.name.value.trim();
        if (!name || this.busy) {
            return;
        }
        this.busy = true;
        this.error = '';
        try {
            await call('/auth/player/settings', { auth: session.auth, body: { data: { name } } });
            await session.reload();
        } catch (err) {
            console.error('[Profile] rename', err);
            this.error = 'The name was not saved. Try again.';
            return;
        } finally {
            this.busy = false;
        }
        this.screen = 'card';
        this.#say('Renamed');
    }

    #outside(e) {
        if (this.menu && !e.composedPath().some((node) => node instanceof Element && node.matches('.opts'))) {
            this.menu = false;
        }
    }

    #tools() {
        const user = this.user;
        if (!user) {
            return '';
        }
        const item = (glyph, label, work) => html`<button @click=${() => { this.menu = false; work(); }}>${glyph} ${label}</button>`;
        return html`
            <div class="opts">
                <button class="ib ${this.menu ? 'on' : ''}" aria-label="Account options" aria-expanded=${this.menu ? 'true' : 'false'} @click=${() => { this.menu = !this.menu; }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                </button>
                ${this.menu ? html`
                    <div class="list">
                        <p class="who"><b>${user.name || user.id}</b><small>${user.id}</small></p>
                        ${item(icons.copy(16), 'Copy Battle ID', () => this.#copy(user.id, 'Battle ID copied'))}
                        ${item(icons.wallet(16), 'Rename', () => { this.error = ''; this.screen = 'rename'; })}
                    </div>` : ''}
            </div>
            <button class="ib red" aria-label="Sign out" title="Sign out" @click=${() => this.#signOut()}>${icons.logout(19)}</button>`;
    }

    #content() {
        if (!this.user) {
            return '';
        }
        if (this.screen === 'rename') {
            return html`
                <div class="content">
                    <button class="back" @click=${() => { this.screen = 'card'; }}>${icons.left(20)} Account</button>
                    <h3>Rename</h3>
                    <form @submit=${(e) => this.#rename(e)}>
                        <label class="field"><span>Name</span><input name="name" maxlength="20" .value=${this.user.name || ''} autofocus></label>
                        <p class="error">${this.error || ''}</p>
                        <button class="btn wide primary" ?disabled=${this.busy}>Save</button>
                    </form>
                </div>`;
        }
        return html`
            <div class="content">
                ${profileCard({ user: this.user, face: this.face, copy: (text, what) => this.#copy(text, what), shop: () => this.dispatchEvent(new Event('shop')) })}
            </div>`;
    }

    render() {
        return html`
            <div @pointerdown=${(e) => this.#outside(e)}>
                ${this.shell('Account', icons.user(18), this.#content(),
                    this.toast ? keyed(this.toast.at, html`<div class="toast">${icons.check(16)} ${this.toast.text}</div>`) : '',
                    this.#tools())}
            </div>`;
    }
}

customElements.define('lm-profile', LmProfile);
