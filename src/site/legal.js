/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import '@/ui/tokens.css';
import './legal.css';
import './lm-header.js';
import './lm-footer.js';
import '@/sections/lm-about.js';
import '@/sections/lm-awards.js';
import { routeAnchors } from '@/ui/anchor.js';

if (!location.hash) {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    window.addEventListener('load', () => window.scrollTo(0, 0), { once: true });
}

routeAnchors();
