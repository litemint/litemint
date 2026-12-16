/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const LOCK_KEY = 'lm-lock-after';
const ASK_KEY = 'lm-ask-transactions';

export const lockChoices = [
    { minutes: 5, name: '5 min' },
    { minutes: 15, name: '15 min' },
    { minutes: 60, name: '1 hour' },
    { minutes: 240, name: '4 hours' }
];

const DEFAULT_MINUTES = 15;

export const lockMinutes = () => {
    try {
        const minutes = Number(localStorage.getItem(LOCK_KEY));
        return lockChoices.some((c) => c.minutes === minutes) ? minutes : DEFAULT_MINUTES;
    } catch {
        return DEFAULT_MINUTES;
    }
};

export const setLockMinutes = (minutes) => {
    try {
        localStorage.setItem(LOCK_KEY, String(minutes));
    } catch {
    }
};

export const askForTransactions = () => {
    try {
        return localStorage.getItem(ASK_KEY) !== 'no';
    } catch {
        return true;
    }
};

export const setAskForTransactions = (ask) => {
    try {
        localStorage.setItem(ASK_KEY, ask ? 'yes' : 'no');
    } catch {
    }
};
