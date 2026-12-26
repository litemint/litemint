/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { css } from 'lit';

export const chips = css`
    .card > .chips {
        position: absolute;
        top: 14px;
        left: 14px;
        display: flex;
        gap: 6px;
    }
    .chip {
        display: flex;
        align-items: center;
        gap: 7px;
        height: 32px;
        padding: 0 12px 0 10px;
        border-radius: 4px;
        background: rgba(10, 8, 20, 0.62);
        backdrop-filter: blur(12px) saturate(1.4);
        -webkit-backdrop-filter: blur(12px) saturate(1.4);
        box-shadow: inset 0 0 0 1px rgba(var(--lm-brand-rgb), 0.45);
        color: #fff;
        font-family: var(--lm-display);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.04em;
        line-height: 1;
        white-space: nowrap;
    }
    .chip small {
        font-size: 10px;
        opacity: 0.7;
    }
    .chip svg {
        color: var(--lm-brand);
    }
`;
