/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout } from '@/ui/styles.js';
import './lm-worldboss.js';
import './lm-esports.js';

export class LmArena extends LitElement {
    static styles = [reset, layout, css`
        .section {
            padding-top: var(--lm-gap);
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: var(--lm-gap);
        }
        @media (max-width: 900px) {
            .grid {
                grid-template-columns: minmax(0, 1fr);
            }
        }
    `];

    render() {
        return html`
            <section class="section wrap" id="worldboss">
                <div class="grid">
                    <lm-worldboss></lm-worldboss>
                    <lm-tournament></lm-tournament>
                </div>
            </section>
        `;
    }
}

customElements.define('lm-arena', LmArena);
