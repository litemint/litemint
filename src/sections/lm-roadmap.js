/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { content } from '@/data/api.js';

export class LmRoadmap extends LitElement {
    static properties = {
        roadmap: { state: true }
    };

    static styles = [reset, layout, buttons, css`
        .section-sub {
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .card {
            position: relative;
            display: block;
            border-radius: var(--lm-radius-lg);
            overflow: hidden;
            background: var(--lm-bg-deep);
            transition: transform 0.35s var(--lm-ease), box-shadow 0.35s;
        }
        .card::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: inherit;
            box-shadow: 0 0 0 1px var(--lm-line) inset;
            pointer-events: none;
            transition: box-shadow 0.35s;
        }
        .card:hover {
            transform: translateY(-4px);
            box-shadow: var(--lm-shadow);
        }
        .card:hover::after {
            box-shadow: 0 0 0 1px var(--lm-brand) inset;
        }
        .card img {
            width: 100%;
            height: auto;
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        content().then((data) => { this.roadmap = data.roadmap ?? null; }).catch(() => {});
    }

    render() {
        const r = this.roadmap;
        if (!r) {
            return '';
        }
        return html`
            <section class="section wrap" id="roadmap">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">${r.title}</h2>
                        <p class="section-sub">${r.subtitle}</p>
                    </div>
                    <a class="more" href=${r.url} target="_blank" rel="noopener">${r.button} ${icons.right(16)}</a>
                </div>
                <a class="card" href=${r.url} target="_blank" rel="noopener">
                    <img src=${r.image} width="2400" height="1260" alt="Cyberbrawl roadmap: expansions and tournaments" loading="lazy">
                </a>
            </section>
        `;
    }
}

customElements.define('lm-roadmap', LmRoadmap);
