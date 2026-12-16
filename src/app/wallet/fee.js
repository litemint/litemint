/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const KEY = 'lm-fee';
export const MIN_FEE = 100;
export const MAX_FEE = 100000;

export const feeLevels = [
    { id: 'standard', name: 'Standard', stroops: 100 },
    { id: 'fast', name: 'Fast', stroops: 10000 }
];

const clamp = (stroops) => Math.min(Math.max(Math.round(Number(stroops)) || MIN_FEE, MIN_FEE), MAX_FEE);

export const feeChoice = () => {
    try {
        const value = localStorage.getItem(KEY) || '';
        if (/^\d+$/.test(value)) {
            return { custom: clamp(value) };
        }
        return { level: value === 'fast' || value === 'priority' ? 'fast' : 'standard' };
    } catch {
        return { level: 'standard' };
    }
};

export const setFeeChoice = (value) => {
    try {
        localStorage.setItem(KEY, typeof value === 'number' ? String(clamp(value)) : value);
    } catch {
    }
};

export const feeToUse = () => {
    const choice = feeChoice();
    return choice.custom ?? feeLevels.find((l) => l.id === choice.level).stroops;
};

export const toXlm = (stroops) => (stroops / 1e7).toFixed(7).replace(/0+$/, '').replace(/\.$/, '');
export const fromXlm = (text) => Math.round(Number(String(text).trim().replace(',', '.')) * 1e7);
