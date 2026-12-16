/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

export const group = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const units = (stroops) => {
    const digits = String(stroops).padStart(8, '0');
    const fraction = digits.slice(-7).replace(/0+$/, '');
    return group(digits.slice(0, -7)) + (fraction ? `.${fraction}` : '');
};
