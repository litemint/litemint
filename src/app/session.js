/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import elliptic from 'elliptic';
import { urls } from '@/data/api.js';

const SESSION_KEY = 'lm-session';
const GOOGLE_CLIENT_ID = '209799600464-egmbemdmhmrggi843rfufpgmtihcmtjh.apps.googleusercontent.com';
const FACEBOOK_APP_ID = '232582858089721';
const PING_MS = 4 * 60 * 60 * 1000;

const ec = new elliptic.ec('curve25519');
const hexToBytes = (hex) => new Uint8Array(hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));
const bytesToHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

export class SessionError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export class Cancelled extends Error {}

const call = async (path, { body, auth, method = 'POST' } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        headers.Authorization = `Bearer ${auth.type}:${auth.token}`;
    }
    const res = await fetch(`${urls.connect}${path}`, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
    const text = await res.text();
    if (!res.ok) {
        throw new SessionError(text && !/^\s*</.test(text) ? text : res.statusText || 'Request failed', res.status);
    }
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};

const loadScript = (src) => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`${src} did not load`));
    document.head.appendChild(script);
});

const native = () => typeof window.Android?.login === 'function';
const nativePending = {};
window.onNativeLogin = (result) => {
    const resolve = nativePending[result?.provider];
    delete nativePending[result?.provider];
    resolve?.(result);
};
const nativeLogin = (provider) => new Promise((resolve, reject) => {
    nativePending[provider] = (result) => (result?.token ? resolve(result.token) : reject(result?.error && result.error !== 'cancelled' ? new Error(result.error) : new Cancelled()));
    window.Android.login(provider);
});

let googleClient;
const googleToken = async () => {
    if (native()) {
        return nativeLogin('google');
    }
    if (!googleClient) {
        await loadScript('https://accounts.google.com/gsi/client');
        googleClient = window.google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: 'openid profile email', callback: () => {} });
    }
    return new Promise((resolve, reject) => {
        googleClient.callback = (response) => (response?.access_token ? resolve(response.access_token) : reject(new Cancelled()));
        googleClient.error_callback = () => reject(new Cancelled());
        googleClient.requestAccessToken();
    });
};

let facebookReady;
const facebookToken = async () => {
    if (native()) {
        return nativeLogin('facebook');
    }
    facebookReady ??= loadScript('https://connect.facebook.net/en_US/sdk.js').then(() => {
        window.FB.init({ appId: FACEBOOK_APP_ID, cookie: false, xfbml: false, version: 'v26.0' });
    });
    await facebookReady;
    return new Promise((resolve, reject) => {
        window.FB.login((data) => (data?.authResponse?.accessToken ? resolve(data.authResponse.accessToken) : reject(new Cancelled())));
    });
};

const profile = async (provider, token) => {
    try {
        if (provider === 'facebook') {
            const response = await (await fetch(`https://graph.facebook.com/me?fields=name,picture&access_token=${encodeURIComponent(token)}`)).json();
            return { name: response.name || '', image: response.picture?.data?.url || '' };
        }
        if (token.split('.').length === 3) {
            const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return { name: claims.name || '', image: claims.picture || '' };
        }
        const info = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })).json();
        return { name: info.name || '', image: info.picture || '' };
    } catch {
        return { name: '', image: '' };
    }
};

class SessionManager extends EventTarget {
    user = null;
    #pinged = 0;
    #timer = null;

    get token() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')?.token || null;
        } catch {
            return null;
        }
    }

    get auth() {
        return this.token ? { type: 'ed25519', token: this.token } : null;
    }

    get signedIn() {
        return !!this.user;
    }

    get via() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')?.via || null;
        } catch {
            return null;
        }
    }

    get litemint() {
        const via = this.via;
        return this.user && via?.kind === 'litemint' ? via.address : '';
    }

    async start() {
        const params = new URLSearchParams(window.location.search);
        const emailToken = params.get('token');
        if (emailToken) {
            params.delete('token');
            const query = params.toString();
            window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
            try {
                await this.#exchange({ type: 'ed25519', token: emailToken }, true, { kind: 'email' });
            } catch (err) {
                console.error('[Session] email link', err);
            }
        }
        if (this.token && !this.user) {
            await this.ping(true);
        }
        // Another tab of the app signed in or out: the token is shared, so this tab follows it at once. Without this, a tab
        // kept showing its account while sending the other tab's token (a gift redeemed as someone else, 2026-12-08).
        window.addEventListener('storage', (event) => {
            if (event.key !== SESSION_KEY && event.key !== null) {
                return;
            }
            if (!this.token) {
                clearTimeout(this.#timer);
                this.user = null;
                this.#changed();
                return;
            }
            this.reload().catch((err) => console.error('[Session] other tab', err));
        });
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && Date.now() - this.#pinged > PING_MS) {
                this.ping();
            }
        });
        this.#changed();
    }

    async ping(load = false) {
        const auth = this.auth;
        if (!auth) {
            return;
        }
        try {
            await call('/auth/session/refresh', { auth });
            this.#pinged = Date.now();
            if (load || !this.user) {
                await this.reload();
            }
        } catch (err) {
            if (err.status === 401) {
                this.#clear();
            } else {
                console.error('[Session] ping', err);
            }
        }
        clearTimeout(this.#timer);
        this.#timer = this.auth ? setTimeout(() => this.ping(), PING_MS) : null;
    }

    async reload() {
        this.user = await call('/auth/validate', { auth: this.auth });
        this.#changed();
        return this.user;
    }

    async google() {
        const token = await googleToken();
        return this.#social({ type: 'google', token }, await profile('google', token), { kind: 'google' });
    }

    async facebook() {
        const token = await facebookToken();
        return this.#social({ type: 'facebook', token }, await profile('facebook', token), { kind: 'facebook' });
    }

    async code(input) {
        const { token } = await call('/auth/link/redeem', { body: { code: String(input || '').trim().toUpperCase() } });
        return this.#exchange({ type: 'ed25519', token }, true, { kind: 'code' });
    }

    async email(address) {
        await call('/auth/token', { body: { account: String(address || '').trim(), app: true } });
    }

    async wallet(keypair) {
        const key = await (await fetch(`${urls.connect}/auth/key`)).text();
        const pair = ec.genKeyPair();
        const nonce = pair.derive(ec.keyFromPublic(hexToBytes(key.trim())).getPublic()).toString(16);
        const data = bytesToHex(keypair.sign(hexToBytes(nonce)));
        const { token } = await call('/auth/token', { body: { account: keypair.publicKey(), data, signer: pair.getPublic(true, 'hex') } });
        return this.#exchange({ type: 'ed25519', token }, true, { kind: 'litemint', address: keypair.publicKey() });
    }

    async signOut() {
        const auth = this.auth;
        this.#clear();
        if (auth) {
            call('/auth/invalidate', { auth }).catch(() => {});
        }
    }

    async play() {
        const tab = native() ? null : window.open('', '_blank');
        try {
            const { code } = this.auth ? await call('/auth/link', { auth: this.auth }) : {};
            const url = code ? `${urls.play}/?link=${code}` : urls.play;
            if (native() && typeof window.Android.openUrl === 'function') {
                window.Android.openUrl(url);
            } else if (tab) {
                tab.opener = null;
                tab.location.href = url;
            } else {
                window.location.href = url;
            }
        } catch (err) {
            tab?.close();
            throw err;
        }
    }

    async #social(auth, info, via) {
        await call('/auth/validate', { auth, body: info });
        return this.#exchange(auth, false, via);
    }

    async #exchange(auth, invalidate, via) {
        const session = await call('/auth/session', { auth });
        localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, via }));
        if (invalidate) {
            call('/auth/invalidate', { auth }).catch(() => {});
        }
        this.#pinged = Date.now();
        clearTimeout(this.#timer);
        this.#timer = setTimeout(() => this.ping(), PING_MS);
        return this.reload();
    }

    #clear() {
        localStorage.removeItem(SESSION_KEY);
        clearTimeout(this.#timer);
        this.user = null;
        this.#changed();
    }

    #changed() {
        this.dispatchEvent(new Event('change'));
    }
}

export const session = new SessionManager();
export { call };
