/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const STIFFNESS = 230;
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 1.02;
const STOPS = ['pointerdown', 'wheel', 'touchstart', 'keydown'];

let running = null;

export const glide = (target, done) => {
    running?.();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo(0, target());
        done?.();
        return;
    }
    let y = window.scrollY;
    let v = 0;
    let last = performance.now();
    let frame = 0;
    const stop = () => {
        cancelAnimationFrame(frame);
        STOPS.forEach((type) => window.removeEventListener(type, stop, true));
        running = null;
    };
    const step = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const to = Math.max(0, Math.min(max, target()));
        v += (-STIFFNESS * (y - to) - DAMPING * v) * dt;
        y += v * dt;
        if (Math.abs(y - to) < 0.5 && Math.abs(v) < 10) {
            window.scrollTo(0, to);
            stop();
            done?.();
            return;
        }
        window.scrollTo(0, y);
        frame = requestAnimationFrame(step);
    };
    STOPS.forEach((type) => window.addEventListener(type, stop, { capture: true, passive: true }));
    running = stop;
    frame = requestAnimationFrame(step);
};
