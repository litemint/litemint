/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const STIFFNESS = 260;
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 1.04;
const PROJECTION = 0.16;
const RUBBER = 0.55;
const FLICK = 200;
const PAST = 0.4;

const rubber = (over, size) => (1 - 1 / ((over * RUBBER) / size + 1)) * size;

const scrolls = (el, prop) => {
    const style = getComputedStyle(el);
    return /(auto|scroll)/.test(style[prop]);
};

export const dismissable = (host, options) => {
    const { axis = 'y', enabled = () => true, dismiss } = options;
    const sheet = options.sheet;
    const area = options.area ?? sheet;
    const fade = options.fade ?? ((p) => {
        const scrim = options.scrim?.();
        if (scrim) {
            scrim.style.opacity = String(p);
        }
    });
    let touch = null;
    let pos = 0;
    let v = 0;
    let frame = 0;
    let size = 1;

    const set = (x) => {
        pos = x;
        const el = sheet();
        if (el) {
            el.style.transform = axis === 'x' ? `translate3d(${x}px, 0, 0)` : `translate3d(0, ${x}px, 0)`;
        }
        fade(Math.max(0, Math.min(1, 1 - x / size)));
    };

    const hold = (on) => {
        [sheet(), options.scrim?.()].forEach((el) => {
            if (el) {
                el.style.transition = on ? 'none' : '';
                el.style.animation = on ? 'none' : '';
            }
        });
    };

    const clear = () => {
        const el = sheet();
        if (el) {
            el.style.transform = '';
        }
        const scrim = options.scrim?.();
        if (scrim) {
            scrim.style.opacity = '';
        }
        hold(false);
        pos = 0;
        if (!options.scrim) {
            fade(1);
        }
    };

    const spring = (target, done) => {
        cancelAnimationFrame(frame);
        let last = performance.now();
        const step = (now) => {
            const dt = Math.min(0.032, (now - last) / 1000);
            last = now;
            v += (-STIFFNESS * (pos - target) - DAMPING * v) * dt;
            const x = pos + v * dt;
            if (done(x)) {
                return;
            }
            set(x);
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    };

    const settle = () => {
        const projected = pos + v * PROJECTION;
        if (v > FLICK || (v > -FLICK && projected > size * PAST)) {
            v = Math.max(v, 900);
            spring(size * 1.15, (x) => {
                if (x < size) {
                    return false;
                }
                set(size);
                dismiss();
                requestAnimationFrame(() => requestAnimationFrame(clear));
                return true;
            });
        } else {
            spring(0, (x) => {
                if (Math.abs(x) < 0.4 && Math.abs(v) < 8) {
                    v = 0;
                    clear();
                    return true;
                }
                return false;
            });
        }
    };

    const taken = (path, dx, dy) => {
        const stop = [sheet(), area()];
        for (const node of path) {
            if (!(node instanceof Element)) {
                continue;
            }
            if (/^(INPUT|TEXTAREA|SELECT|LM-SWIPER|IFRAME)$/.test(node.tagName)) {
                return true;
            }
            if (axis === 'x' && node.scrollWidth > node.clientWidth + 1 && scrolls(node, 'overflowX')) {
                return true;
            }
            if (axis === 'y' && node.scrollHeight > node.clientHeight + 1 && scrolls(node, 'overflowY') && (dy < 0 || node.scrollTop > 0)) {
                return true;
            }
            if (stop.includes(node)) {
                break;
            }
        }
        return false;
    };

    host.addEventListener('touchstart', (e) => {
        const target = area();
        if (e.touches.length > 1 || !target || !enabled() || !e.composedPath().includes(target)) {
            touch = null;
            return;
        }
        const t = e.touches[0];
        touch = { id: t.identifier, x0: t.clientX, y0: t.clientY, path: e.composedPath(), axis: null, start: pos, samples: [] };
    }, { passive: true });

    host.addEventListener('touchmove', (e) => {
        const t = touch && [...e.changedTouches].find((c) => c.identifier === touch.id);
        if (!t) {
            return;
        }
        const dx = t.clientX - touch.x0;
        const dy = t.clientY - touch.y0;
        if (!touch.axis) {
            if (!dx && !dy) {
                return;
            }
            const along = axis === 'x' ? Math.abs(dx) > Math.abs(dy) : Math.abs(dy) > Math.abs(dx);
            if (!along || taken(touch.path, dx, dy)) {
                touch = null;
                return;
            }
            touch.axis = axis;
            cancelAnimationFrame(frame);
            const el = sheet();
            const rect = el.getBoundingClientRect();
            size = axis === 'x' ? rect.width : Math.max(1, window.innerHeight - rect.top + pos);
            hold(true);
        }
        e.preventDefault();
        touch.samples.push({ t: e.timeStamp, d: axis === 'x' ? t.clientX : t.clientY });
        if (touch.samples.length > 6) {
            touch.samples.shift();
        }
        const raw = touch.start + (axis === 'x' ? dx : dy);
        set(raw < 0 ? -rubber(-raw, size) : raw);
    }, { passive: false });

    const end = (e) => {
        const t = touch && [...e.changedTouches].find((c) => c.identifier === touch.id);
        if (!t) {
            return;
        }
        const drag = touch;
        touch = null;
        if (!drag.axis) {
            return;
        }
        if (e.cancelable) {
            e.preventDefault();
        }
        const s = drag.samples;
        const lastS = s[s.length - 1];
        const first = s.find((x) => lastS.t - x.t < 100) ?? s[0];
        const ms = Math.max(1, lastS.t - first.t);
        v = e.timeStamp - lastS.t > 100 ? 0 : ((lastS.d - first.d) / ms) * 1000;
        settle();
    };
    host.addEventListener('touchend', end);
    host.addEventListener('touchcancel', end);
};
