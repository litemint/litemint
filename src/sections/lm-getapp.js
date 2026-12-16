/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import { reset, layout, buttons } from '@/ui/styles.js';
import { asset } from '@/ui/asset.js';
import { store, storeStyles } from '@/ui/stores.js';
import { content, urls } from '@/data/api.js';

const local = (path) => (path?.startsWith('/') ? asset(path) : path);

export class LmGetApp extends LitElement {
    static properties = {
        app: { state: true }
    };

    static styles = [reset, layout, buttons, storeStyles, css`
        #get-app {
            padding-top: 0;
            margin-bottom: calc(-1 * clamp(48px, 7vw, 96px));
        }
        .band {
            position: relative;
            display: flex;
            align-items: center;
            min-height: clamp(420px, 44vw, 560px);
            background: var(--lm-bg-deep);
            overflow: hidden;
            isolation: isolate;
        }
        .poster {
            position: absolute;
            top: 0;
            right: max(var(--lm-gutter), calc((100vw - var(--lm-max)) / 2 + var(--lm-gutter)));
            z-index: -2;
            height: 100%;
            width: auto;
            max-width: none;
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 22%);
            mask-image: linear-gradient(90deg, transparent, #000 22%);
        }
        .shade {
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
                linear-gradient(180deg, var(--lm-bg) 0%, rgba(var(--lm-bg-rgb), 0) 22%),
                linear-gradient(90deg, rgba(var(--lm-deep-rgb), 0.94) 0%, rgba(var(--lm-deep-rgb), 0.72) 30%, rgba(var(--lm-deep-rgb), 0) 62%),
                linear-gradient(0deg, var(--lm-bg) 0%, rgba(var(--lm-bg-rgb), 0) 30%);
        }
        .content {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            width: min(600px, 70%);
            padding-block: 16px;
        }
        .game {
            display: flex;
            align-items: center;
            gap: 12px;
            font-family: var(--lm-display);
            font-weight: 700;
            font-size: 16.5px;
            letter-spacing: 0.084em;
            text-transform: uppercase;
        }
        .game img {
            width: 52px;
            height: 52px;
            border-radius: 12px;
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14);
        }
        .kicker {
            color: var(--lm-brand);
            font-size: 14px;
            font-weight: 600;
            letter-spacing: 0.16em;
            text-transform: uppercase;
        }
        h2 {
            font-size: clamp(30px, 3.8vw, 52px);
            font-weight: 600;
            line-height: 1;
            letter-spacing: -0.02em;
            text-wrap: balance;
            text-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
        }
        .desc {
            color: var(--lm-text-2);
            font-size: clamp(15px, 1.3vw, 18px);
            font-weight: 300;
            max-width: 520px;
        }
        .actions {
            display: flex;
            align-items: center;
            gap: 14px;
            flex-wrap: wrap;
            margin-top: 10px;
        }
        .actions .store {
            flex: none;
            width: 184px;
        }
        @media (max-width: 760px) {
            .band {
                align-items: flex-end;
            }
            .poster {
                right: 0;
                width: 100%;
                object-fit: cover;
                object-position: 62% center;
                -webkit-mask-image: none;
                mask-image: none;
            }
            .shade {
                background:
                    linear-gradient(180deg, var(--lm-bg) 0%, rgba(var(--lm-bg-rgb), 0) 22%),
                    linear-gradient(0deg, var(--lm-bg) 6%, rgba(var(--lm-deep-rgb), 0.85) 40%, rgba(var(--lm-deep-rgb), 0) 72%);
            }
            .content {
                width: auto;
                padding-top: clamp(220px, 60vw, 320px);
                padding-bottom: 32px;
            }
        }
    `];

    connectedCallback() {
        super.connectedCallback();
        content().then((data) => { this.app = data?.app ?? null; }).catch(() => {});
    }

    render() {
        const app = this.app;
        return html`
            <section class="section" id="get-app">
                <div class="band">
                    ${app?.art ? html`<img class="poster" src=${local(app.art)} alt="" loading="lazy">` : ''}
                    <div class="shade"></div>
                    <div class="wrap">
                        <div class="content">
                            <div class="game"><img src=${asset('brand/icon-192.png')} alt="">Litemint</div>
                            ${app?.subtitle ? html`<p class="kicker">${app.subtitle}</p>` : ''}
                            <h2>${app?.title ?? 'Get Litemint App'}</h2>
                            ${app?.desc ? html`<p class="desc">${app.desc}</p>` : ''}
                            <div class="actions">
                                ${store('android', urls.store)}
                                <a class="btn" href=${urls.app}>Open in browser</a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>`;
    }
}

customElements.define('lm-getapp', LmGetApp);
