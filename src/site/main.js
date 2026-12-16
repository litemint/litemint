/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { LitElement, html, css } from 'lit';
import '@/ui/tokens.css';
import './lm-header.js';
import '@/sections/lm-hero.js';
import '@/sections/lm-live.js';
import '@/sections/lm-getapp.js';
import '@/sections/lm-arena.js';
import '@/sections/lm-media.js';
import '@/sections/lm-esports.js';
import '@/sections/lm-roadmap.js';
import '@/sections/lm-about.js';
import '@/sections/lm-awards.js';
import './lm-footer.js';
import { routeAnchors } from '@/ui/anchor.js';

class LmSite extends LitElement {
    static styles = css`
        :host {
            display: block;
            min-height: 100vh;
        }
    `;

    render() {
        return html`
            <lm-header></lm-header>
            <main>
                <lm-hero></lm-hero>
                <lm-live></lm-live>
                <lm-media show="videos"></lm-media>
                <lm-arena></lm-arena>
                <lm-nexus></lm-nexus>
                <lm-getapp></lm-getapp>
                <lm-about></lm-about>
                <lm-awards></lm-awards>
                <lm-media show="news"></lm-media>
                <lm-roadmap></lm-roadmap>
            </main>
            <lm-footer></lm-footer>
        `;
    }
}

customElements.define('lm-site', LmSite);
routeAnchors();
