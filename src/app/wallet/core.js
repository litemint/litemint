/*
    Copyright (c) 2018-2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { Keypair, StrKey } from '@stellar/stellar-base';
import { generateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { sha256 } from '@noble/hashes/sha2.js';

const subtle = globalThis.crypto.subtle;
const utf8 = new TextEncoder();
const STELLAR_PATH = "m/44'/148'/0'";

export const hexToBytes = (hex) => new Uint8Array((hex.match(/.{1,2}/g) || []).map((byte) => parseInt(byte, 16)));
export const bytesToHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
export const randomBytes = (count) => globalThis.crypto.getRandomValues(new Uint8Array(count));
const concat = (...arrays) => {
    const out = new Uint8Array(arrays.reduce((sum, a) => sum + a.length, 0));
    let at = 0;
    arrays.forEach((a) => { out.set(a, at); at += a.length; });
    return out;
};

const hmacSha512 = async (key, data) => {
    const k = await subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
    return new Uint8Array(await subtle.sign('HMAC', k, data));
};

export const cleanWords = (words) => String(words || '').toLowerCase().trim().split(/\s+/).join(' ');

export const createWords = (count = 12) => generateMnemonic(wordlist, count === 24 ? 256 : 128);

const indexOf = new Map(wordlist.map((word, i) => [word, i]));

export const checkWords = (words) => {
    const list = cleanWords(words).split(' ');
    if (!list[0] || list.length % 3 || list.some((word) => !indexOf.has(word))) {
        return false;
    }
    const bits = list.map((word) => indexOf.get(word).toString(2).padStart(11, '0')).join('');
    const size = bits.length / 33;
    const entropy = bits.slice(0, bits.length - size);
    const bytes = Uint8Array.from({ length: entropy.length / 8 }, (_, i) => parseInt(entropy.slice(i * 8, i * 8 + 8), 2));
    const hash = Array.from(sha256(bytes), (byte) => byte.toString(2).padStart(8, '0')).join('');
    return hash.slice(0, size) === bits.slice(-size);
};

const seedOf = async (words) => {
    const base = await subtle.importKey('raw', utf8.encode(cleanWords(words).normalize('NFKD')), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt: utf8.encode('mnemonic'), iterations: 2048 }, base, 512));
};

export const masterKey = (seed) => hmacSha512(utf8.encode('ed25519 seed'), seed);

export const deriveChild = async (path, master) => {
    let key = master.slice(0, 32);
    let chain = master.slice(32);
    for (const segment of path.split('/').slice(1)) {
        const index = (parseInt(segment.replace("'", ''), 10) + 0x80000000) >>> 0;
        const data = concat(new Uint8Array([0]), key, new Uint8Array([index >>> 24, (index >>> 16) & 255, (index >>> 8) & 255, index & 255]));
        const result = await hmacSha512(chain, data);
        key = result.slice(0, 32);
        chain = result.slice(32);
    }
    return { key, chain };
};

export const keysFromWords = async (words, path = STELLAR_PATH) => {
    const seed = await seedOf(words);
    const { key } = await deriveChild(path, await masterKey(seed));
    return Keypair.fromRawEd25519Seed(key);
};

export const kindOf = (data) => {
    const text = String(data || '').trim();
    if (checkWords(text)) {
        return 'words';
    }
    if (StrKey.isValidEd25519SecretSeed(text)) {
        return 'secret';
    }
    if (StrKey.isValidEd25519PublicKey(text)) {
        return 'watch';
    }
    return null;
};

export const keysOf = async (data) => {
    const text = String(data || '').trim();
    switch (kindOf(text)) {
        case 'words':
            return keysFromWords(text);
        case 'secret':
            return Keypair.fromSecret(text);
        case 'watch':
            return Keypair.fromPublicKey(text);
        default:
            throw new Error('Not an account');
    }
};

export const legacy = {
    index: '1a442083-acd8-4ba7-9f0e-3c4e8d4a611k-0',

    accounts() {
        try {
            const data = JSON.parse(localStorage.getItem(legacy.index) || 'null');
            return (data?.accounts || []).filter((account) => localStorage.getItem(account.id) && localStorage.getItem(`${account.id}-salt`));
        } catch {
            return [];
        }
    },

    async open(id, pin) {
        const salt = localStorage.getItem(`${id}-salt`);
        const cipher = hexToBytes(localStorage.getItem(id) || '');
        if (!salt || !cipher.length || cipher.length % 16) {
            throw new Error('No wallet');
        }
        const digits = bytesToHex(Array.from(String(pin), Number));
        const base = await subtle.importKey('raw', utf8.encode(digits), 'PBKDF2', false, ['deriveBits']);
        const stretched = new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt: utf8.encode(salt), iterations: 2048 }, base, 512));
        const key = await subtle.importKey('raw', await subtle.digest('SHA-256', stretched), 'AES-CBC', false, ['encrypt', 'decrypt']);
        const pad = new Uint8Array(await subtle.encrypt({ name: 'AES-CBC', iv: cipher.slice(-16) }, key, new Uint8Array(0)));
        const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-CBC', iv: new Uint8Array(16) }, key, concat(cipher, pad)));
        let end = plain.length;
        while (end > 0 && plain[end - 1] === 0) {
            end -= 1;
        }
        const text = new TextDecoder('utf-8', { fatal: false }).decode(plain.slice(0, end));
        if (!kindOf(text)) {
            throw new Error('Wrong PIN');
        }
        return text.trim();
    },

    remove(id) {
        localStorage.removeItem(id);
        localStorage.removeItem(`${id}-salt`);
        try {
            const data = JSON.parse(localStorage.getItem(legacy.index) || 'null');
            if (data) {
                data.accounts = data.accounts.filter((account) => account.id !== id);
                data.lastaccount = Math.min(data.lastaccount, data.accounts.length - 1);
                localStorage.setItem(legacy.index, JSON.stringify(data));
            }
        } catch {
        }
    }
};

const VAULT_ITERATIONS = 310000;

const vaultKey = async (pin, salt) => {
    const base = await subtle.importKey('raw', utf8.encode(String(pin)), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: VAULT_ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};

export const seal = async (pin, text) => {
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const data = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, await vaultKey(pin, salt), utf8.encode(text)));
    return { v: 1, salt: bytesToHex(salt), iv: bytesToHex(iv), data: bytesToHex(data) };
};

export const unseal = async (pin, vault) => {
    try {
        const plain = await subtle.decrypt({ name: 'AES-GCM', iv: hexToBytes(vault.iv) }, await vaultKey(pin, hexToBytes(vault.salt)), hexToBytes(vault.data));
        return new TextDecoder().decode(plain);
    } catch {
        throw new Error('Wrong PIN');
    }
};
