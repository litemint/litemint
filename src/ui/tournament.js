/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html } from 'lit';
import { tournaments } from '@/data/api.js';

export const stateLabel = { registering: 'Registration open', seeded: 'Bracket drawn', live: 'Live now' };
export const date = (seconds) => new Date(seconds * 1000).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' });
const usdc = new Intl.NumberFormat('en');

export const prizePool = (prizes = []) => prizes.flatMap((p) => (p.text ?? '').split(/,\s+/)).reduce((total, clause) => {
    const amount = clause.match(/(\d[\d,]*)\s*USDC/)?.[1];
    if (!amount) {
        return total;
    }
    const range = clause.match(/from (\d+)\D+?(\d+)/);
    const places = range ? range[2] - range[1] + 1 : /each/.test(clause) ? clause.match(/\d+(st|nd|rd|th)/g)?.length ?? 1 : 1;
    return total + Number(amount.replace(/,/g, '')) * places;
}, 0);

export const prizeChip = (t) => {
    const pool = prizePool(t.prizes);
    return pool ? html`<span class="badge prize">${usdc.format(pool)} USDC</span>` : '';
};

export const list = () => tournaments().then(({ list }) => (list ?? []).filter((t) => !t.test));
