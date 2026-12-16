/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

// Same maths as the engine: whole numbers, rounded in the market's favour.

export const BPS = 10_000;
const up = (a, b, c) => Number((BigInt(a) * BigInt(b) + BigInt(c) - 1n) / BigInt(c));
const others = (pool, outcome) => pool.filter((_, index) => index !== outcome);

export const shares = (pool, outcome, amount) => (
    pool[outcome] + amount - others(pool, outcome).reduce((balance, other) => up(balance, other, other + amount), pool[outcome])
);

const cost = (pool, outcome, amount) => (
    amount + others(pool, outcome).reduce((balance, other) => up(balance, other, other - amount), pool[outcome]) - pool[outcome]
);

export const worth = (pool, outcome, held) => {
    let low = 0;
    let high = Math.min(...others(pool, outcome)) - 1;
    while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (cost(pool, outcome, middle) <= held) {
            low = middle;
        } else {
            high = middle - 1;
        }
    }
    return low;
};

export const received = (amount, fee) => amount - up(amount, fee, BPS);
