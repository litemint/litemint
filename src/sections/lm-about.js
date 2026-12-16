/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout } from '@/ui/styles.js';

export class LmAbout extends LitElement {
    static styles = [reset, layout, css`
        .about {
            display: grid;
            grid-template-columns: 1.1fr 1fr;
            gap: clamp(28px, 5vw, 80px);
            align-items: center;
        }
        .reel {
            position: relative;
            aspect-ratio: 16 / 9;
            border-radius: var(--lm-radius-lg);
            overflow: hidden;
            isolation: isolate;
            background: var(--lm-surface);
            box-shadow: var(--lm-shadow);
        }
        .reel::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: inherit;
            box-shadow: 0 0 0 1px var(--lm-line) inset;
            pointer-events: none;
        }
        .reel video {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .about h2 {
            font-family: var(--lm-display);
            font-size: clamp(33px, 4.6vw, 52.5px);
            line-height: 0.95;
            text-transform: uppercase;
            margin-bottom: 24px;
        }
        .about h2 span {
            display: block;
            color: var(--lm-brand);
        }
        .about p {
            color: var(--lm-text-2);
            font-weight: 300;
            max-width: 820px;
        }
        .about p + p {
            margin-top: 12px;
        }
        .about a {
            color: var(--lm-brand);
        }
        @media (max-width: 900px) {
            .about {
                grid-template-columns: 1fr;
            }
        }
    `];

    render() {
        return html`
            <section class="section wrap" id="about">
                <div class="about">
                    <div class="reel">
                        <video src="https://cdn.litemint.com/static/Litemint_trailer_nftnyc_1.mp4" autoplay muted .muted=${true} loop playsinline
                            preload="metadata" aria-label="The Litemint team"></video>
                    </div>
                    <div>
                        <h2>A decade of <span>gamecraft</span></h2>
                        <p>LITEMINT was founded by <a href="https://kyungj.in" target="_blank" rel="noopener">Fred Kyung-jin Rezeau</a>, a lifelong builder
                            who previously served as Tech Lead at <a href="https://www.bgcg.com/" target="_blank" rel="noopener">BGC Group</a> before moving
                            full-time into game development. His experience shipping 14 titles across a decade of work is a big part of what grounds
                            <a href="https://kyungj.in/posts/blockchain-game-design-cyberbrawl-stellar/" target="_blank" rel="noopener">our philosophy</a>:
                            <b>gaming first</b>.</p>
                        <p>LITEMINT explores new frontiers at the crossroads of blockchain, zero-knowledge proofs and AI, to unlock new ways to play, own and compete. Our goal is simple: give players the space to forge
                            legacies that reach beyond the game. The result is unique, frontier experiences for players who choose the unbeaten path.</p>
                    </div>
                </div>
            </section>
        `;
    }
}

customElements.define('lm-about', LmAbout);
