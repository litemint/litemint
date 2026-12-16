/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const stack = [];
let skip = 0;

window.addEventListener('popstate', (e) => {
    if (skip) {
        skip--;
        return;
    }
    const depth = e.state?.lmOverlay ?? 0;
    while (stack.length > depth) {
        const entry = stack.pop();
        if (entry.close() === false) {
            stack.push(entry);
            window.history.pushState({ lmOverlay: stack.length }, '');
            break;
        }
    }
});

export const back = (close) => {
    const entry = { close };
    stack.push(entry);
    window.history.pushState({ lmOverlay: stack.length }, '');
    return () => {
        const i = stack.indexOf(entry);
        if (i < 0) {
            return;
        }
        stack.splice(i, 1);
        if (i === stack.length && window.history.state?.lmOverlay === i + 1) {
            skip++;
            window.history.back();
        }
    };
};
