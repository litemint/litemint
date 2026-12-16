/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { css } from 'lit';
import { urls, predictions as overview, predictionHistory } from '@/data/api.js';
import { asset } from '@/ui/asset.js';
import { session, call } from './session.js';
import { group, units } from '@/ui/amount.js';

export { units };

const RETRY_MS = 5000;
const EXPLORER = 'https://stellar.expert/explorer';

export const CREDIT = asset('shop/credit.png');

export const diamond = css`
    .fx {
        display: inline-block;
        flex: none;
        width: 1.2em;
        height: 1.2em;
        margin-right: 0.25em;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cmask id='m'%3E%3Cpath d='M12 2 21 12 12 22 3 12Z' fill='%23fff'/%3E%3Cpath d='m8 13.5 4-4 4 4' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/mask%3E%3Crect width='24' height='24' fill='%23aa15f7' mask='url(%23m)'/%3E%3C/svg%3E") center / contain no-repeat;
        vertical-align: -0.24em;
    }
`;

export const clock = (seconds) => {
    const [d, h, m, s] = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    const pad = (n) => String(n).padStart(2, '0');
    return d ? `${d}d ${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
};

export const flex = (amount) => group(String(amount));

export const category = (question) => question.category || 'Cyberbrawl';

export const brief = (stroops) => units(BigInt(stroops) / 10000n * 10000n);

export const decimal = (value) => {
    const [whole, decimals = ''] = String(value).split('.');
    const fraction = decimals.replace(/0+$/, '');
    return group(whole) + (fraction ? `.${fraction}` : '');
};

export const prizes = ({ prize, placements }, standings) => {
    const BPS = 10_000n;
    const placed = BigInt(placements.reduce((sum, part) => sum + part, 0));
    const total = standings.reduce((sum, { value }) => sum + BigInt(value), 0n) || 1n;
    return standings.map(({ value }, index) => (
        BigInt(prize) * (BPS - placed) / BPS * BigInt(value) / total + BigInt(prize) * BigInt(placements[index] ?? 0) / BPS
    ));
};

export const txUrl = (network, hash) => `${EXPLORER}/${network}/tx/${hash}`;
export const contractUrl = (network, id) => `${EXPLORER}/${network}/contract/${id}`;

class Predictions extends EventTarget {
    tournament = null;
    questions = [];
    standings = [];
    latest = [];
    me = null;
    closed = '';
    error = '';
    histories = new Map();
    #watchers = 0;
    #stream = null;
    #retry = null;

    watch() {
        if (++this.#watchers === 1) {
            session.addEventListener('change', this.#account);
            document.addEventListener('visibilitychange', this.#visible);
            this.load();
            this.#connect();
        }
    }

    unwatch() {
        if (--this.#watchers === 0) {
            session.removeEventListener('change', this.#account);
            document.removeEventListener('visibilitychange', this.#visible);
            clearTimeout(this.#retry);
            this.#stream?.close();
            this.#stream = null;
        }
    }

    async load() {
        try {
            const data = await overview();
            Object.assign(this, data, { error: '' });
            this.questions.forEach(({ id }) => this.#history(id));
        } catch (err) {
            const none = /^400 /.test(err.message);
            if (none) {
                Object.assign(this, { tournament: null, questions: [], standings: [], latest: [] });
            }
            this.error = none ? 'No tournament is running.' : 'Predictions could not be loaded.';
        }
        this.#changed();
        await this.#account();
    }

    question(id) {
        return this.questions.find((question) => question.id === id);
    }

    position(id) {
        return this.me?.positions.find(({ question }) => question === id);
    }

    buy(question, outcome, amount) {
        return this.#move('/predictions/buy', { question, outcome, amount });
    }

    take(question, outcome, amount) {
        return this.#move('/predictions/take', { question, outcome, amount });
    }

    async claim() {
        const claimed = await call('/predictions/claim', { auth: session.auth });
        await this.#account();
        return claimed;
    }

    async #move(path, body) {
        const result = await call(path, { auth: session.auth, body });
        await this.#account();
        return result;
    }

    #account = async () => {
        if (!session.auth || !this.tournament) {
            this.me = null;
            this.closed = '';
            this.#changed();
            return;
        }
        try {
            this.me = await call('/predictions/me', { auth: session.auth });
            this.closed = '';
        } catch (err) {
            this.me = null;
            this.closed = err.status === 400 ? err.message : '';
        }
        this.#changed();
    };

    #visible = () => {
        if (document.visibilityState === 'visible') {
            this.load();
        }
    };

    async #history(id) {
        if (this.histories.has(id)) {
            return;
        }
        this.histories.set(id, []);
        try {
            const earlier = await predictionHistory(id);
            this.histories.set(id, [...earlier, ...this.histories.get(id)]);
            this.#changed();
        } catch (err) {
            this.histories.delete(id);
        }
    }

    #connect() {
        const stream = this.#stream = new EventSource(`${urls.connect}/predictions/stream`);
        const again = this.#retry !== null;
        stream.onopen = () => again && this.load();
        stream.onmessage = ({ data }) => {
            const { question: id, tournament, move, ...change } = JSON.parse(data);
            const question = this.question(id);
            if (!question) {
                this.load();
                return;
            }
            Object.assign(question, change);
            if (move) {
                const name = [...this.standings, ...this.latest].find((entry) => entry.id === move.account)?.name ?? move.account;
                const entry = { id: move.account, name, question: id, outcome: move.outcome, amount: move.amount, time: change.time };
                this.latest = [entry, ...this.latest];
                this.#changed();
                this.load();
                return;
            }
            if (change.odds) {
                this.histories.get(id)?.push({ time: change.time, odds: change.odds });
                this.#changed();
            } else {
                this.load();
            }
        };
        stream.onerror = () => {
            stream.close();
            if (this.#watchers) {
                this.#retry = setTimeout(() => this.#connect(), RETRY_MS);
            }
        };
    }

    #changed() {
        this.dispatchEvent(new Event('change'));
    }
}

export const predictions = new Predictions();
