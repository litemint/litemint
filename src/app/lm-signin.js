/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { html, css } from 'lit';
import { reset, buttons } from '@/ui/styles.js';
import { icons } from '@/ui/icons.js';
import { social, litemintMark } from '@/ui/social.js';
import { DrawerElement, drawerStyles } from '@/ui/drawer.js';
import { session, Cancelled } from './session.js';

const googleMark = html`<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
</svg>`;

class LmSignin extends DrawerElement {
    static properties = {
        busy: { state: true },
        error: { state: true },
        sent: { state: true },
        known: { state: true }
    };

    static styles = [reset, buttons, drawerStyles, css`
        .content {
            container-type: inline-size;
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
            padding: 22px 20px calc(32px + var(--lm-safe-bottom));
        }
        .btn {
            width: 100%;
            justify-content: flex-start;
            gap: 14px;
            padding: 0 18px;
            font-size: 16px;
        }
        .btn[disabled] {
            cursor: progress;
        }
        .btn.google {
            background: #fff;
            box-shadow: none;
            color: #1f1f1f;
        }
        .btn.google:hover {
            background: #f2f2f2;
            color: #1f1f1f;
            box-shadow: none;
        }
        .btn.facebook {
            background: #1877f2;
            box-shadow: none;
            color: #fff;
        }
        .btn.facebook:hover {
            background: #166fe0;
            color: #fff;
            box-shadow: none;
        }
        .socials {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 12px;
        }
        .socials .btn {
            height: 42px;
            justify-content: center;
            gap: 10px;
            padding: 0 12px;
            font-size: 14px;
        }
        .btn.google,
        .btn.facebook {
            text-transform: none;
            letter-spacing: 0.01em;
            font-family: var(--lm-font);
            font-weight: 600;
        }
        .or {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 6px 0;
            color: var(--lm-text-3);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }
        .or {
            text-align: center;
        }
        .or.first {
            margin-top: 0;
        }
        .or.alts {
            margin-top: 18px;
        }
        .btn.lm {
            justify-content: center;
            height: 52px;
            background: rgba(var(--lm-brand-rgb), 0.14);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
            color: var(--lm-text);
        }
        .btn.lm svg {
            color: var(--lm-brand);
        }
        .btn.lm:hover {
            background: rgba(var(--lm-brand-rgb), 0.22);
            box-shadow: inset 0 0 0 1px var(--lm-brand);
            color: var(--lm-text);
        }
        .btn.lm::after {
            display: none;
        }
        .pitch {
            margin-top: -2px;
            color: var(--lm-text-2);
            font-size: 13.5px;
            line-height: 1.5;
            text-align: center;
            text-wrap: balance;
        }
        .nowrap {
            white-space: nowrap;
        }
        .or:empty {
            gap: 0;
        }
        .or::before,
        .or::after {
            content: '';
            flex: 1 0 20px;
            height: 1px;
            background: var(--lm-line);
        }
        form {
            display: flex;
            gap: 8px;
        }
        input {
            flex: 1;
            min-width: 0;
            height: 48px;
            padding: 0 14px;
            border: 0;
            border-radius: 4px;
            background: var(--lm-ctl-bg);
            box-shadow: inset 0 0 0 1px var(--lm-stroke);
            color: var(--lm-text);
            font: inherit;
            font-size: 16px;
        }
        input::placeholder {
            color: var(--lm-placeholder);
        }
        input:focus {
            outline: none;
            box-shadow: inset 0 0 0 1px var(--lm-brand);
        }
        input.code {
            font-family: var(--lm-display);
            font-weight: 700;
            letter-spacing: 0.108em;
            text-transform: uppercase;
        }
        form .btn {
            width: auto;
            flex: none;
            padding: 0 18px;
        }
        .error {
            color: var(--lm-live);
            font-size: 14px;
        }
        .sent {
            color: var(--lm-text-2);
            font-size: 15px;
            line-height: 1.5;
        }
        .sent b {
            color: var(--lm-text);
        }
        @container (max-width: 320px) {
            .btn {
                gap: 8px;
                padding: 0 12px;
                font-size: 13px;
            }
            .btn > :is(svg, img) {
                flex: none;
            }
            form {
                flex-direction: column;
            }
            input {
                flex: none;
            }
            form .btn {
                width: 100%;
                justify-content: center;
            }
        }
        @container (max-width: 250px) {
            .btn {
                font-size: 12px;
            }
        }
    `];

    opened() {
        this.error = '';
        this.sent = '';
        this.busy = false;
        import('./wallet/wallets.js').then(({ wallets }) => {
            this.known = wallets.list.length > 0 || wallets.legacy.length > 0;
        }).catch(() => {
            this.known = false;
        });
    }

    closed() {
        this.sent = '';
        this.renderRoot.querySelectorAll('form').forEach((f) => f.reset());
    }

    async #run(work) {
        if (this.busy) {
            return;
        }
        this.busy = true;
        this.error = '';
        try {
            await work();
            if (session.signedIn) {
                this.close();
            }
        } catch (err) {
            if (!(err instanceof Cancelled)) {
                console.error('[Sign in]', err);
                this.error = err.status === 403 ? 'Link your guest account in the game first.' : err.status === 401 ? 'That did not work. Check it and try again.' : err.status === 404 ? 'Sign-in is not available right now. Try again later.' : 'Sign in failed. Try again.';
            }
        } finally {
            this.busy = false;
        }
    }

    #code(event) {
        event.preventDefault();
        const value = new FormData(event.target).get('code');
        this.#run(() => session.code(value));
    }

    #email(event) {
        event.preventDefault();
        const value = String(new FormData(event.target).get('email') || '').trim();
        this.#run(async () => {
            await session.email(value);
            this.sent = value;
        });
    }

    #wallet() {
        this.close();
        this.dispatchEvent(new CustomEvent('wallet', { bubbles: true, composed: true, detail: { signin: true } }));
    }

    render() {
        return html`
            ${this.shell('Sign in', icons.user(18), html`
                <div class="content">
                    ${this.sent ? html`
                        <p class="sent">A sign-in link is on its way to <b>${this.sent}</b>. Open it on this device.</p>
                        <button class="btn" @click=${() => { this.sent = ''; }}>${icons.left()} Back</button>
                    ` : html`
                        ${this.known === false ? html`<p class="or first"><span class="badge purple">Recommended</span></p>` : ''}
                        <button class="btn lm" ?disabled=${this.busy} @click=${this.#wallet}>${litemintMark(20)} Litemint Account</button>
                        ${this.known === false ? html`<p class="pitch">Your gaming account with a <span class="nowrap">built-in</span> Stellar wallet. Ready in seconds, no funds required.</p>` : ''}
                        <p class="or alts">Or continue with</p>
                        <div class="socials">
                            <button class="btn google" aria-label="Continue with Google" ?disabled=${this.busy} @click=${() => this.#run(() => session.google())}>${googleMark} Google</button>
                            <button class="btn facebook" aria-label="Continue with Facebook" ?disabled=${this.busy} @click=${() => this.#run(() => session.facebook())}>${social('Facebook')} Facebook</button>
                        </div>
                        <p class="or">Code from Cyberbrawl</p>
                        <form @submit=${this.#code}>
                            <input class="code" name="code" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="8 characters" required>
                            <button class="btn" ?disabled=${this.busy}>Go</button>
                        </form>
                        <p class="or">Email</p>
                        <form @submit=${this.#email}>
                            <input name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
                            <button class="btn" ?disabled=${this.busy}>Send link</button>
                        </form>
                    `}
                    ${this.error ? html`<p class="error">${this.error}</p>` : ''}
                </div>`)}
        `;
    }
}

customElements.define('lm-signin', LmSignin);
