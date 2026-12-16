/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { svg } from 'lit';

const stream = (text) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    let x = h >>> 0 || 1;
    return () => {
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        x >>>= 0;
        return x / 4294967296;
    };
};

export const identicon = (address, size = 34) => {
    const next = stream(String(address || ''));
    const color = `hsl(${Math.floor(next() * 360)} ${55 + Math.floor(next() * 20)}% ${48 + Math.floor(next() * 12)}%)`;
    const cells = [];
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 3; x++) {
            if (next() < 0.5) {
                cells.push([x, y]);
                if (x < 2) {
                    cells.push([4 - x, y]);
                }
            }
        }
    }
    return svg`<svg class="identicon" width=${size} height=${size} viewBox="0 0 70 70" aria-hidden="true">
        ${cells.map(([x, y]) => svg`<rect x=${10 + x * 10} y=${10 + y * 10} width="10" height="10" fill=${color}/>`)}
    </svg>`;
};
