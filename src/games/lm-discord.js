/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset } from '@/ui/styles.js';
import { social } from '@/ui/social.js';
import { discord, urls } from '@/data/api.js';

const whole = (n) => (n == null ? '…' : n.toLocaleString('en-US'));

class LmDiscord extends LitElement {
    static properties = {
        community: { state: true }
    };

    static styles = [reset, css`
        .panel {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 12px 12px 18px;
            border-radius: var(--lm-radius);
            background: color-mix(in srgb, #5865f2 14%, var(--lm-surface));
            box-shadow: inset 0 0 0 1px var(--lm-line);
            color: var(--lm-text-2);
            font-size: 12px;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        svg {
            flex: none;
            color: #a3a9ff;
        }
        b {
            margin-right: 2px;
            color: var(--lm-text);
            font-size: 17px;
            font-weight: 700;
        }
        .online::before {
            content: '';
            display: inline-block;
            width: 7px;
            height: 7px;
            margin-right: 6px;
            border-radius: 50%;
            background: var(--lm-new);
            box-shadow: 0 0 8px var(--lm-new);
            vertical-align: 1px;
        }
        .join {
            display: flex;
            align-items: center;
            height: 30px;
            margin-left: auto;
            padding: 0 14px;
            border-radius: 4px;
            background: #5865f2;
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            transition: background 0.25s;
        }
        @media (max-width: 350px) {
            .panel {
                gap: 6px;
                padding: 12px 10px;
            }
            b {
                font-size: 15px;
            }
        }
        .join:hover {
            background: #6d78f5;
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        discord().then((value) => { this.community = value; }).catch(() => {});
    }

    render() {
        const d = this.community;
        return html`
            <section class="panel">
                ${social('Discord', 22)}
                <span class="online"><b>${whole(d?.approximate_presence_count)}</b> online</span>
                <span><b>${whole(d?.approximate_member_count)}</b> members</span>
                <a class="join" href=${urls.discord} target="_blank" rel="noopener">Join</a>
            </section>`;
    }
}

customElements.define('lm-discord', LmDiscord);
