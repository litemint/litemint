/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { reset, buttons } from '@/ui/styles.js';
import { asset } from '@/ui/asset.js';
import { icons, glyph } from '@/ui/icons.js';
import '@/ui/tokens.css';
import './themes.js';
import { session } from './session.js';
import './lm-signin.js';
import './lm-settings.js';
import './lm-profile.js';
import { faceOf } from './profile.js';
import { glide } from '@/ui/glide.js';
import './lm-featured.js';
import './lm-videos.js';
import './lm-home.js';
import './lm-feed.js';
import './lm-boss.js';
import './lm-shop.js';
import './lm-predictions.js';
import { preloadEsports } from './lm-esports.js';

const pages = [
    { id: 'home', label: 'Home', path: '/', glyph: 'house' },
    { id: 'esports', label: 'Compete', path: '/esports', glyph: 'swords' },
    { id: 'predictions', label: 'Predict', path: '/predictions', glyph: 'chart' },
    { id: 'shop', label: 'Shop', path: '/shop', glyph: 'store' }
];
const pageOf = (path) => pages.find((p) => p.path === (path.replace(/\/+$/, '') || '/'))?.id || 'home';

class LmApp extends LitElement {
    static properties = {
        page: { state: true },
        user: { state: true },
        wallet: { state: true },
        panel: { state: true },
        walletLoaded: { state: true },
        active: { state: true },
        face: { state: true },
        warped: { state: true }
    };

    static styles = [reset, buttons, css`
        :host {
            display: block;
            min-height: 100vh;
            --hero-h: clamp(420px, 62vh, 640px);
            --lm-space: 20px;
            --lm-section: clamp(28px, 4vw, 40px);
            --lm-head: 64px;
        }
        .top {
            position: sticky;
            top: 0;
            z-index: 30;
            padding: var(--lm-safe-top) var(--lm-gutter) 0;
            background: rgba(var(--lm-bg-rgb), 0.55);
            backdrop-filter: blur(24px) saturate(1.8);
            -webkit-backdrop-filter: blur(24px) saturate(1.8);
            box-shadow: 0 1px 0 var(--lm-line);
        }
        .bar {
            display: flex;
            align-items: center;
            gap: clamp(16px, 3vw, 40px);
            max-width: var(--lm-max);
            height: var(--lm-head);
            margin: 0 auto;
        }
        .brand {
            display: flex;
            align-items: center;
            gap: 10px;
            flex: none;
        }
        .brand img {
            height: 30px;
            width: auto;
        }
        .brand .word {
            height: 18px;
        }
        nav {
            position: relative;
            display: flex;
            gap: 28px;
            height: 100%;
        }
        nav button {
            height: 100%;
            padding: 0 2px;
            border: 0;
            background: none;
            color: var(--lm-text-2);
            font-family: var(--lm-display);
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            cursor: pointer;
            transition: color 0.3s var(--lm-ease);
        }
        nav button svg {
            display: none;
        }
        nav button:hover {
            color: var(--lm-text);
        }
        nav button[aria-current='page'] {
            color: var(--lm-text);
        }
        .ink {
            position: absolute;
            bottom: 0;
            left: 0;
            height: 2px;
            width: var(--w, 0px);
            transform: translateX(var(--x, 0px));
            background: var(--lm-brand);
            box-shadow: 0 0 12px var(--lm-brand);
            transition: transform 0.45s var(--lm-ease), width 0.45s var(--lm-ease);
        }
        .side {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-left: auto;
        }
        .side .btn-sm {
            height: 44px;
        }
        .signin {
            gap: 10px;
            padding: 0 16px;
        }
        .side .gear {
            width: 44px;
            padding: 0;
        }
        .account {
            position: relative;
        }
        .who {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 44px;
            padding: 0 4px 0 0;
            border: 0;
            border-radius: 4px;
            background: none;
            color: var(--lm-text);
            font: inherit;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: color 0.25s;
        }
        .who:hover,
        .who[aria-expanded='true'] {
            color: var(--lm-brand);
        }
        .who:hover > svg,
        .who[aria-expanded='true'] > svg {
            color: var(--lm-brand);
        }
        .who > svg {
            flex: none;
            color: var(--lm-text-2);
            transition: transform 0.3s var(--lm-ease);
        }
        .who[aria-expanded='true'] > svg {
            transform: rotate(180deg);
        }
        .avatar {
            display: grid;
            flex: none;
            place-items: center;
            width: 36px;
            height: 36px;
            border-radius: 6px;
            color: var(--lm-text-2);
            object-fit: cover;
        }
        .avatar {
            overflow: hidden;
        }
        .avatar .face {
            width: 100%;
            height: 100%;
            transform: scale(1.4);
        }
        .who .name {
            max-width: 140px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        main.rise {
            animation: page 0.45s var(--lm-ease);
        }
        @keyframes page {
            from { opacity: 0; transform: translateY(8px); }
        }
        lm-jump {
            position: sticky;
            top: calc(var(--lm-head) + var(--lm-safe-top) + var(--lm-space));
            z-index: 29;
            margin-top: var(--lm-section);
            padding: 0 var(--lm-gutter);
        }
        .rail {
            display: flex;
            flex-direction: column;
            gap: var(--lm-space);
            margin-top: var(--lm-section);
            padding: 0 var(--lm-gutter);
        }
        @media (min-width: 1200px) {
            :host {
                --rail: 340px;
            }
            .rail {
                position: fixed;
                top: calc(var(--lm-head) + var(--lm-safe-top) + var(--lm-section));
                right: var(--lm-gutter);
                bottom: var(--lm-section);
                z-index: 20;
                width: var(--rail);
                margin: 0;
                padding: 0;
            }
            .rail lm-feed {
                flex: none;
            }
            .rail lm-boss {
                min-height: 0;
                overflow: hidden;
                border-radius: var(--lm-radius);
            }
            :host([home]) lm-jump,
            :host([home]) main {
                margin-right: calc(var(--rail) + var(--lm-space));
            }
        }
        @media (max-width: 640px) {
            .brand .word {
                display: none;
            }
            nav {
                gap: 20px;
            }
            nav button {
                font-size: 15px;
            }
            .who .name {
                display: none;
            }
            .who {
                gap: 4px;
                padding: 0 2px 0 0;
            }
        }
        @media (max-width: 480px) {
            .signin span {
                display: none;
            }
            :host {
                --lm-head: 56px;
            }
            .bar {
                gap: 12px;
            }
            .brand img {
                height: 26px;
            }
            nav {
                gap: 14px;
            }
            nav button {
                font-size: 13px;
                letter-spacing: 0.06em;
            }
            .side {
                gap: 6px;
            }
            .side .btn-sm {
                height: 40px;
            }
            .side .btn-sm.signin,
            .side .gear {
                width: 40px;
                padding: 0;
            }
        }
        @media (max-width: 380px) {
            .bar {
                gap: 10px;
            }
            .brand img {
                height: 24px;
            }
            nav {
                gap: 11px;
            }
            nav button {
                font-size: 12px;
                letter-spacing: 0.04em;
            }
        }
        @media (max-width: 400px) {
            .who > svg {
                display: none;
            }
            .who {
                gap: 0;
                padding: 0;
            }
        }
        @media (max-width: 300px) {
            .who .avatar {
                width: 30px;
                height: 30px;
            }
        }
        @media (max-width: 340px) {
            .side .btn-sm.signin,
            .side .gear {
                width: 36px;
                padding: 0;
            }
        }
        @media (max-width: 300px) {
            .side .btn-sm.signin,
            .side .gear {
                width: 32px;
            }
            .bar {
                gap: 8px;
            }
            nav {
                gap: 10px;
            }
            .brand img {
                height: 22px;
            }
            nav button {
                font-size: 12px;
                letter-spacing: 0.04em;
            }
            .side {
                gap: 6px;
            }
            .side .btn-sm {
                padding: 0 10px;
            }
        }
        @media (max-width: 600px) {
            nav {
                min-width: 0;
                gap: 12px;
                overflow-x: auto;
                scrollbar-width: none;
            }
            nav::-webkit-scrollbar {
                display: none;
            }
            nav button {
                display: flex;
                align-items: center;
                padding: 0 4px;
                color: var(--lm-text);
            }
            nav button span {
                display: none;
            }
            nav button svg {
                display: block;
                width: 23.5px;
                height: 23.5px;
            }
            .side {
                flex: none;
            }
        }
        @media (max-width: 340px) {
            nav {
                gap: 10px;
            }
            nav button svg {
                width: 19.6px;
                height: 19.6px;
            }
        }
    `];

    constructor() {
        super();
        this.page = pageOf(window.location.pathname);
        this.user = null;
        this.panel = null;
        this.wallet = new URLSearchParams(window.location.search).has('wallet');
        this.onSession = () => {
            this.user = session.user;
            this.face = '';
            const user = this.user;
            if (user) {
                faceOf(user).then((face) => { if (this.user === user) this.face = face; });
            }
            if (!this.user && this.panel === 'profile') {
                this.panel = null;
            }
        };
        this.onPop = () => {
            const page = pageOf(window.location.pathname);
            if (page !== this.page) {
                this.#show(page);
            }
        };
        this.onResize = () => this.#ink();
        this.onScroll = () => {
            if (!this.spying) {
                this.spying = requestAnimationFrame(() => { this.spying = 0; this.#spy(); });
            }
        };
        this.onTouch = () => { this.jumping = null; this.pinned = null; };
    }

    connectedCallback() {
        super.connectedCallback();
        session.addEventListener('change', this.onSession);
        window.addEventListener('popstate', this.onPop);
        window.addEventListener('resize', this.onResize);
        window.addEventListener('scroll', this.onScroll, { passive: true });
        window.addEventListener('pointerdown', this.onTouch, { capture: true, passive: true });
        window.addEventListener('wheel', this.onTouch, { capture: true, passive: true });
        window.addEventListener('keydown', this.onTouch, { capture: true });
        document.fonts?.ready.then(this.onResize);
        session.start();
        if (this.wallet) {
            this.#openWallet();
        }
    }

    disconnectedCallback() {
        session.removeEventListener('change', this.onSession);
        window.removeEventListener('popstate', this.onPop);
        window.removeEventListener('resize', this.onResize);
        window.removeEventListener('scroll', this.onScroll);
        window.removeEventListener('pointerdown', this.onTouch, { capture: true });
        window.removeEventListener('wheel', this.onTouch, { capture: true });
        window.removeEventListener('keydown', this.onTouch, { capture: true });
        super.disconnectedCallback();
    }

    firstUpdated() {
        try {
            (window.Android?.ready ?? window.Android?.setReady)?.call(window.Android);
        } catch (err) {
            console.error(err);
        }
        setTimeout(() => preloadEsports(), 2000);
    }

    updated(changed) {
        if (changed.has('page')) {
            this.toggleAttribute('home', this.page === 'home');
            this.#ink();
        }
    }

    #ink() {
        const nav = this.renderRoot.querySelector('nav');
        const current = nav?.querySelector('[aria-current="page"]');
        if (current) {
            nav.style.setProperty('--x', `${current.offsetLeft}px`);
            nav.style.setProperty('--w', `${current.offsetWidth}px`);
        }
    }

    #shop() {
        this.wallet = false;
        this.panel = null;
        this.#go('shop');
    }

    #go(page) {
        if (page !== this.page) {
            window.history.pushState(null, '', pages.find((p) => p.id === page).path);
            this.#show(page);
        }
    }

    async #show(page) {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.page = page;
        this.warped = !still;
        await this.updateComplete;
        window.scrollTo({ top: 0 });
        if (still) {
            return;
        }
        const main = this.renderRoot.querySelector('main');
        const y = window.innerHeight * 0.2;
        for (const block of main?.children ?? []) {
            const { top } = block.getBoundingClientRect();
            block.animate([
                { opacity: 0, transform: 'scale(0.92)', transformOrigin: `50% ${y - top}px` },
                { opacity: 1, transform: 'none', transformOrigin: `50% ${y - top}px` }
            ], { duration: 240, easing: 'cubic-bezier(0, 0, 0.2, 1)' });
        }
    }

    async #openWallet(signin = false) {
        await this.#loadWallet();
        this.panel = null;
        this.wallet = true;
        if (signin) {
            this.renderRoot.querySelector('lm-wallet')?.signIn();
        }
    }

    async #loadWallet() {
        if (!this.walletLoaded) {
            await import('./wallet/lm-wallet.js');
            this.walletLoaded = true;
            await this.updateComplete;
            await this.renderRoot.querySelector('lm-wallet')?.updateComplete;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }
    }

    async #pay(request) {
        await this.#loadWallet();
        const wallet = this.renderRoot.querySelector('lm-wallet');
        if (!wallet) {
            request.resolve(null);
            return;
        }
        if (wallet.pay(request)) {
            this.panel = null;
            this.wallet = true;
        }
    }

    #signin() {
        this.wallet = false;
        this.panel = 'signin';
    }

    #avatar() {
        const user = this.user;
        if (this.face) {
            return html`<span class="avatar" aria-hidden="true"><span class="face" style=${this.face}></span></span>`;
        }
        if (user.image) {
            return html`<img class="avatar" src=${user.image} alt="" referrerpolicy="no-referrer">`;
        }
        return html`<span class="avatar" aria-hidden="true">${icons.user(20)}</span>`;
    }

    #openAccount() {
        if (session.litemint) {
            this.#openWallet();
        } else {
            this.wallet = false;
            this.panel = 'profile';
        }
    }

    #account() {
        const user = this.user;
        if (!user) {
            return html`<button class="btn btn-sm signin" aria-label="Sign in" @click=${this.#signin}>${icons.user(22)}<span>Sign in</span></button>`;
        }
        const open = this.panel === 'profile' || (this.wallet && !!session.litemint);
        return html`
            <div class="account">
                <button class="who" aria-label="Account" aria-expanded=${open ? 'true' : 'false'} @click=${this.#openAccount}>
                    ${this.#avatar()}
                    <span class="name">${user.name || user.id}</span>
                    ${icons.down(16)}
                </button>
            </div>`;
    }

    #main() {
        if (this.page === 'esports') {
            return html`<lm-esports></lm-esports>`;
        }
        if (this.page === 'predictions') {
            return html`<lm-predictions @signin=${this.#signin}></lm-predictions>`;
        }
        if (this.page === 'shop') {
            return html`<lm-shop @signin=${this.#signin} @pay=${(e) => this.#pay(e.detail)}></lm-shop>`;
        }
        return html`<lm-featured></lm-featured><aside class="rail"><lm-feed></lm-feed><lm-boss></lm-boss></aside><lm-videos></lm-videos><lm-home></lm-home>`;
    }

    #jump(id) {
        const home = this.renderRoot.querySelector('lm-home');
        const card = home?.card(id);
        if (!card) {
            return;
        }
        const rest = () => this.#covered() + 12;
        this.jumping = id;
        this.pinned = id;
        this.active = id;
        let opened = 0;
        const watch = () => {
            if (this.jumping !== id) {
                return;
            }
            if (card.getBoundingClientRect().top < window.innerHeight * 0.8) {
                opened = performance.now();
                home.expand(id);
            } else {
                requestAnimationFrame(watch);
            }
        };
        watch();
        glide(() => card.getBoundingClientRect().top + window.scrollY - rest(), () => {
            if (!opened) {
                opened = performance.now();
                home.expand(id);
            }
            const until = opened + 700;
            const hold = () => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const top = card.getBoundingClientRect().top;
                window.scrollTo(0, Math.max(0, Math.min(max, window.scrollY + top - rest())));
                if (performance.now() < until && this.jumping === id) {
                    requestAnimationFrame(hold);
                } else {
                    this.jumping = null;
                }
            };
            requestAnimationFrame(hold);
        });
    }

    #covered() {
        const strip = this.renderRoot.querySelector('lm-jump');
        return strip ? strip.getBoundingClientRect().bottom : this.renderRoot.querySelector('.top').offsetHeight;
    }

    #spy() {
        if (this.page !== 'home' || this.jumping || this.pinned) {
            return;
        }
        const line = this.#covered() + (window.innerHeight / 3);
        const cards = this.renderRoot.querySelector('lm-home')?.cards() ?? [];
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const passed = cards.filter((c) => c.top <= line);
        const shown = atEnd ? cards.filter((c) => c.top < window.innerHeight) : [];
        this.active = (shown.length && atEnd && passed.length ? shown : passed).at(-1)?.id ?? null;
    }

    render() {
        return html`
            <header class="top" part="header">
                <div class="bar">
                    <a class="brand" href="/" @click=${(e) => { e.preventDefault(); this.#go('home'); }}>
                        <img src=${asset('brand/litemint-mark.svg')} alt="Litemint">
                    </a>
                    <nav>
                        ${pages.map((p) => html`
                            <button class=${p.id} aria-current=${this.page === p.id ? 'page' : 'false'} aria-label=${p.label} @click=${() => this.#go(p.id)}><span>${p.label}</span>${glyph(p.glyph, 20)}</button>`)}
                        <i class="ink"></i>
                    </nav>
                    <div class="side">
                        ${this.#account()}
                        <button class="btn btn-sm gear" aria-label="Settings" title="Settings" aria-expanded=${this.panel === 'settings' ? 'true' : 'false'} @click=${() => { this.wallet = false; this.panel = this.panel === 'settings' ? null : 'settings'; }}>${icons.settings(22)}</button>
                    </div>
                </div>
            </header>
            ${this.page === 'home' ? html`<lm-jump .active=${this.active} @jump=${(e) => this.#jump(e.detail)}></lm-jump>` : ''}
            ${keyed(this.page, html`<main part="page" class=${this.warped ? '' : 'rise'}>${this.#main()}</main>`)}
            ${this.walletLoaded ? html`<lm-wallet ?open=${this.wallet} @close=${() => { this.wallet = false; }} @open=${() => { this.panel = null; this.wallet = true; }} @shop=${this.#shop}></lm-wallet>` : ''}
            <lm-signin ?open=${this.panel === 'signin'} @close=${() => { if (this.panel === 'signin') this.panel = null; }} @wallet=${(e) => this.#openWallet(e.detail?.signin)}></lm-signin>
            <lm-settings ?open=${this.panel === 'settings'} @close=${() => { if (this.panel === 'settings') this.panel = null; }}></lm-settings>
            <lm-profile ?open=${this.panel === 'profile'} .user=${this.user} .face=${this.face} @close=${() => { if (this.panel === 'profile') this.panel = null; }} @shop=${this.#shop}></lm-profile>
        `;
    }
}

customElements.define('lm-app', LmApp);
