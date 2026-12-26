/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, svg, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons, glyph } from '@/ui/icons.js';
import { asset } from '@/ui/asset.js';
import { chips } from './chips.js';
import { games } from '@/data/products.js';

const line = (color, width, d) => svg`<path d=${d} stroke=${color} stroke-width=${width}/>`;

const looks = {
    xray: {
        chip: ['gamepad', 'ZK Arcade'],
        art: html`<img class="art" src=${asset('games/xray-art.webp')} alt="">`
    },
    reflx: {
        chip: ['chart', 'Predictions'],
        desc: 'Prediction tournaments. Built on Stellar.',
        // The chart from reflx.ai's own cover.
        art: html`
            <svg class="art chart" viewBox="420 200 780 300" fill="none" aria-hidden="true">
                ${line('#8a4033', 3, 'M490 430V452H620V464H730V474H880V486H1200')}
                ${line('#8f6a26', 3, 'M470 430V441H580V428H690V452H800V462H920V448H1030V470H1200')}
                ${line('#8a4272', 3, 'M530 430V438H640V420H760V444H850V434H970V458H1100V466H1200')}
                ${line('#2dd4bf', 5, 'M420 430H500V416H600V440H710V404H850V340H930V354H1010V280H1090V240H1150')}
                <circle cx="1150" cy="240" r="20" fill="#2dd4bf" opacity="0.25"/>
                <circle cx="1150" cy="240" r="10" fill="#2dd4bf"/>
            </svg>`
    }
};

class LmProduct extends LitElement {
    static properties = {
        product: {}
    };

    static styles = [reset, buttons, chips, css`
        :host {
            display: block;
            container-type: inline-size;
        }
        .card {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: flex-end;
            height: 100%;
            min-height: 230px;
            padding: 18px;
            border-radius: var(--lm-radius);
            background: var(--lm-surface);
            box-shadow: inset 0 0 0 1px var(--lm-line);
            overflow: hidden;
            isolation: isolate;
        }
        .art {
            position: absolute;
            top: 0;
            right: 0;
            z-index: -1;
            width: min(100%, 440px);
            height: 100%;
            object-fit: cover;
            -webkit-mask: linear-gradient(90deg, transparent, #000 45%);
            mask: linear-gradient(90deg, transparent, #000 45%);
        }
        .chart {
            top: 22px;
            width: 54%;
            height: auto;
        }
        h2 {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 56px;
            font-family: var(--lm-display);
            font-size: 22px;
            font-weight: 700;
            line-height: 1.1;
        }
        h2 img {
            width: 30px;
            height: 30px;
        }
        .desc {
            max-width: 34ch;
            min-height: 2.9em;
            margin-top: 6px;
            color: var(--lm-text-2);
            font-size: 14px;
            line-height: 1.45;
            text-shadow: 0 0 8px var(--lm-surface), 0 1px 3px var(--lm-surface);
        }
        .btn {
            min-width: 160px;
            height: 46px;
            margin-top: 14px;
            background: rgba(var(--lm-bg-rgb), 0.78);
        }
        @container (max-width: 520px) {
            .card {
                min-height: 310px;
            }
            .art {
                width: 100%;
                height: calc(100% - 120px);
                -webkit-mask: linear-gradient(#000 50%, transparent 92%);
                mask: linear-gradient(#000 50%, transparent 92%);
            }
            .chart {
                top: 24px;
                left: 18px;
                width: calc(100% - 18px);
                height: calc(100% - 180px);
                -webkit-mask: linear-gradient(90deg, transparent, #000 45%);
                mask: linear-gradient(90deg, transparent, #000 45%);
            }
            .btn {
                width: 100%;
            }
        }
    `];

    render() {
        const game = games.find(({ id }) => id === this.product);
        const { chip: [mark, label], art, desc = game.desc } = looks[this.product];
        return html`
            <article class="card">
                ${art}
                <div class="chips"><span class="chip">${glyph(mark, 15)}${label}</span></div>
                <h2><img src=${game.icon} alt="">${game.name}</h2>
                <p class="desc">${desc}</p>
                <a class="btn" href=${game.url} target="_blank" rel="noopener" aria-label="Play ${game.name}">${icons.play(16)} Play</a>
            </article>`;
    }
}

customElements.define('lm-product', LmProduct);
