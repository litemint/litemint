/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { asset } from '@/ui/asset.js';
import { LitElement, html, css } from 'lit';
import { reset, layout, buttons } from '@/ui/styles.js';
import { social } from '@/ui/social.js';
import { games, markets, blogs, community } from '@/data/products.js';

const link = ({ name, url }) => html`<li><a href=${url} target="_blank" rel="noopener">${name}</a></li>`;

export class LmFooter extends LitElement {
    static properties = {
        base: {},
        logo: {}
    };

    static styles = [reset, layout, buttons, css`
        :host {
            display: block;
        }
        footer {
            margin-top: clamp(48px, 6vw, 80px);
            padding: 56px 0 32px;
            background: var(--lm-bg-deep);
            border-top: 1px solid var(--lm-line);
        }
        .cols {
            display: grid;
            grid-template-columns: 1.4fr repeat(4, 1fr);
            gap: 32px;
        }
        .brand img {
            height: 24px;
            width: auto;
        }
        .brand p {
            margin-top: 16px;
            color: var(--lm-text-3);
            font-size: 14px;
            max-width: 280px;
        }
        .brand .btn {
            margin-top: 20px;
        }
        h3 {
            margin-bottom: 14px;
            color: var(--lm-brand);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
        }
        h3.next {
            margin-top: 28px;
        }
        li + li {
            margin-top: 8px;
        }
        li a {
            color: var(--lm-text-2);
            font-size: 15px;
            transition: color 0.15s;
        }
        li a:hover {
            color: var(--lm-text);
        }
        .social a {
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        .social svg {
            flex: none;
        }
        .legal {
            display: flex;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            margin-top: 48px;
            padding-top: 24px;
            border-top: 1px solid var(--lm-line);
            color: var(--lm-text-3);
            font-size: 13px;
        }
        .legal nav {
            display: flex;
            gap: 20px;
        }
        .legal a:hover {
            color: var(--lm-text);
        }
        @media (max-width: 960px) {
            .cols {
                grid-template-columns: repeat(2, 1fr);
            }
            .brand {
                grid-column: 1 / -1;
            }
        }
    `];

    constructor() {
        super();
        this.base = '';
        this.logo = 'brand/litemint.svg';
    }

    render() {
        const [cyberbrawl] = games;
        return html`
            <footer>
                <div class="wrap">
                    <div class="cols">
                        <div class="brand">
                            <img src=${asset(this.logo)} alt="Litemint" width="167" height="24">
                            <p>Forge your legacy.</p>
                            <a class="btn btn-sm" href="${this.base}/#get-app">Get Litemint App</a>
                        </div>
                        <div><h3>Platform</h3><ul>${games.map(link)}</ul></div>
                        <div><h3>Cyberbrawl</h3><ul>${cyberbrawl.tools.map(link)}</ul></div>
                        <div>
                            <h3>Markets</h3><ul>${markets.map(link)}</ul>
                            <h3 class="next">Blog</h3><ul>${blogs.map(link)}</ul>
                        </div>
                        <div><h3>Community</h3><ul class="social">${community.map((item) => html`
                            <li><a href=${item.url} target="_blank" rel="noopener">${social(item.name, 18)}${item.name}</a></li>`)}</ul></div>
                    </div>
                    <div class="legal">
                        <span>© ${new Date().getFullYear()} Litemint LLC. All rights reserved.</span>
                        <nav>
                            <a href="${this.base}/privacy/">Privacy</a>
                            <a href="${this.base}/terms/">Terms</a>
                            <a href="mailto:happiness@litemint.com">Support</a>
                        </nav>
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('lm-footer', LmFooter);
