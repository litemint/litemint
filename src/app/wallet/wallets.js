/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { bytesToHex, randomBytes, keysOf, kindOf, legacy, seal, unseal } from './core.js';
import { lockMinutes } from './security.js';

const KEY = 'lm-wallets';

export const legacyAddress = (account) => Object.values(account || {}).find((v) => typeof v === 'string' && kindOf(v) === 'watch') || '';

const read = () => {
    try {
        const data = JSON.parse(localStorage.getItem(KEY) || 'null');
        return data?.list ? data : { active: null, list: [] };
    } catch {
        return { active: null, list: [] };
    }
};

class WalletStore extends EventTarget {
    #open = new Map();
    #seen = Date.now();

    get list() {
        return read().list.filter((wallet) => wallet.kind !== 'watch');
    }

    get active() {
        const data = read();
        const list = this.list;
        return list.find((wallet) => wallet.id === data.active) || list[0] || null;
    }

    byAddress(address) {
        return this.list.find((wallet) => wallet.address === address) || null;
    }

    select(id) {
        const data = read();
        data.active = id;
        this.#write(data);
    }

    async add(text, pin, name, lock) {
        const kind = kindOf(text);
        if (!kind || kind === 'watch') {
            throw new Error('Not an account');
        }
        const keys = await keysOf(text);
        const data = read();
        if (data.list.some((wallet) => wallet.address === keys.publicKey())) {
            throw new Error('This account is already here.');
        }
        const wallet = {
            id: bytesToHex(randomBytes(8)),
            name: name || `Wallet ${data.list.length + 1}`,
            address: keys.publicKey(),
            kind,
            vault: kind === 'watch' ? null : await seal(pin, text.trim())
        };
        if (lock === 'password') {
            wallet.lock = 'password';
        }
        data.list.push(wallet);
        data.active = wallet.id;
        this.#write(data);
        return wallet;
    }

    rename(id, name) {
        const data = read();
        const wallet = data.list.find((w) => w.id === id);
        if (wallet && name.trim()) {
            wallet.name = name.trim().slice(0, 32);
            this.#write(data);
        }
    }

    remember(id, { battleId, name, badge, back }) {
        const data = read();
        const wallet = data.list.find((w) => w.id === id);
        const next = { battleId, name: name ? String(name).slice(0, 32) : wallet?.name, badge: badge || '', back: back || 0 };
        if (wallet && Object.entries(next).some(([k, v]) => wallet[k] !== v)) {
            Object.assign(wallet, next);
            this.#write(data);
        }
    }

    remove(id) {
        const data = read();
        data.list = data.list.filter((wallet) => wallet.id !== id);
        if (data.active === id) {
            data.active = data.list[0]?.id || null;
        }
        this.#write(data);
    }

    async keys(wallet, pin) {
        if (!wallet.vault) {
            throw new Error('This wallet is watch-only.');
        }
        return keysOf(await unseal(pin, wallet.vault));
    }

    isOpen(wallet) {
        this.checkLock();
        return wallet?.kind === 'watch' || this.#open.has(wallet?.id);
    }

    openKeys(wallet) {
        this.checkLock();
        return this.#open.get(wallet?.id) || null;
    }

    markOpen(id, keys) {
        this.#seen = Date.now();
        this.#open.set(id, keys);
        this.dispatchEvent(new Event('lock'));
    }

    async unlock(wallet, pin) {
        const keys = await this.keys(wallet, pin);
        this.markOpen(wallet.id, keys);
        await this.#retire(wallet, pin);
        return keys;
    }

    // The 2018 vault goes once the new one is proven to hold the same secret under the same PIN.
    async #retire(wallet, pin) {
        if (!wallet.legacyId || !localStorage.getItem(wallet.legacyId)) {
            return;
        }
        try {
            if (await legacy.open(wallet.legacyId, pin) === await unseal(pin, wallet.vault)) {
                legacy.remove(wallet.legacyId);
            }
        } catch {
        }
    }

    async reseal(id, text, secret, lock) {
        const vault = await seal(secret, text);
        const data = read();
        const wallet = data.list.find((w) => w.id === id);
        wallet.vault = vault;
        if (lock === 'password') {
            wallet.lock = 'password';
        } else {
            delete wallet.lock;
        }
        this.#write(data);
        return wallet;
    }

    async unlockLegacy(account, pin) {
        const wallet = await this.migrate(account, pin, pin);
        await this.unlock(wallet, pin);
        return wallet;
    }

    lock() {
        this.#open.clear();
        this.dispatchEvent(new Event('lock'));
    }

    touch() {
        if (!this.checkLock()) {
            this.#seen = Date.now();
        }
    }

    checkLock() {
        if (this.#open.size && Date.now() - this.#seen > lockMinutes() * 60 * 1000) {
            this.lock();
            return true;
        }
        return false;
    }

    reveal(wallet, pin) {
        return unseal(pin, wallet.vault);
    }

    get legacy() {
        const addresses = new Set(this.list.map((wallet) => wallet.legacyId));
        return legacy.accounts().filter((account) => !addresses.has(account.id));
    }

    async migrate(account, oldPin, pin) {
        const text = await legacy.open(account.id, oldPin);
        const address = (await keysOf(text)).publicKey();
        const found = this.list.find((w) => w.address === address);
        const wallet = found || await this.add(text, pin, account.name);
        const data = read();
        const saved = data.list.find((w) => w.id === wallet.id);
        saved.legacyId = account.id;
        this.#write(data);
        return saved;
    }

    #write(data) {
        localStorage.setItem(KEY, JSON.stringify(data));
        this.dispatchEvent(new Event('change'));
    }
}

export const wallets = new WalletStore();
