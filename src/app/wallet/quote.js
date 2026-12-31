/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { urls } from '@/data/api.js';
import { sellValue } from './stellar.js';

const KEY = 'lm-quote';
const RATES_MS = 10 * 60 * 1000;
const VALUE_MS = 5 * 60 * 1000;
const AT_ONCE = 4;

export const quoteCurrencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
    { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
    { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
    { code: 'KRW', symbol: '₩', name: 'South Korean Won', decimals: 0 },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', decimals: 2 },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', decimals: 2 },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
    { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc', decimals: 2 },
    { code: 'BTC', symbol: '₿', name: 'Bitcoin', decimals: 6 },
    { code: 'ETH', symbol: 'Ξ', name: 'Ethereum', decimals: 6 }
];

export const quoteCurrency = () => {
    try {
        const code = localStorage.getItem(KEY);
        return quoteCurrencies.some((c) => c.code === code) ? code : 'USD';
    } catch {
        return 'USD';
    }
};

export const setQuoteCurrency = (code) => {
    try {
        localStorage.setItem(KEY, code);
    } catch {
    }
};

let rates = null;

export const loadRates = async () => {
    if (rates && Date.now() - rates.at < RATES_MS) {
        return rates.units;
    }
    const symbols = ['XLM', ...quoteCurrencies.map((c) => c.code)].join(',');
    const res = await fetch(`${urls.connect}/rates?symbols=${symbols}`);
    if (!res.ok) {
        throw new Error(`Rates ${res.status}`);
    }
    rates = { at: Date.now(), units: await res.json() };
    return rates.units;
};

const values = new Map();
const waiting = [];
let running = 0;

const next = () => {
    while (running < AT_ONCE && waiting.length) {
        running += 1;
        waiting.shift()().finally(() => {
            running -= 1;
            next();
        });
    }
};

// What the whole balance sells for on the Stellar DEX, in XLM; null when nobody buys it.
export const xlmValue = (asset, balance) => {
    if (asset.isNative()) {
        return Promise.resolve(balance);
    }
    const key = `${asset.code}:${asset.issuer}:${balance}`;
    const known = values.get(key);
    if (known && Date.now() - known.at < VALUE_MS) {
        return known.value;
    }
    const value = new Promise((resolve, reject) => {
        waiting.push(() => sellValue(asset, balance).then(resolve, reject));
    });
    values.set(key, { at: Date.now(), value });
    value.catch(() => values.delete(key));
    next();
    return value;
};

export const quoteText = (xlm, units, code = quoteCurrency()) => {
    const value = Number(xlm) / Number(units?.XLM) * Number(units?.[code]);
    if (!Number.isFinite(value) || value <= 0) {
        return '';
    }
    const { decimals } = quoteCurrencies.find((c) => c.code === code);
    const digits = value >= 10 ** -decimals ? decimals : Math.min(1 - Math.floor(Math.log10(value)), 20);
    return `≈ ${value.toLocaleString('en-US', { minimumFractionDigits: Math.min(decimals, 2), maximumFractionDigits: digits })} ${code}`;
};
