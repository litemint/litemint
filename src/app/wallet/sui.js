/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

const found = new Set();
const api = Object.freeze({
    register: (...wallets) => {
        wallets.forEach((wallet) => found.add(wallet));
        return () => wallets.forEach((wallet) => found.delete(wallet));
    }
});

if (typeof window !== 'undefined') {
    window.addEventListener('wallet-standard:register-wallet', (event) => event.detail?.(api));
    window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: api }));
}

const NEEDS = ['standard:connect', 'sui:signAndExecuteTransaction'];

export const suiWallets = () => [...found].filter((wallet) => NEEDS.every((feature) => feature in (wallet.features || {}))
    && (wallet.chains || []).some((chain) => chain.startsWith('sui:')));

export const connect = async (wallet) => {
    await wallet.features['standard:disconnect']?.disconnect?.().catch(() => null);
    const { accounts } = await wallet.features['standard:connect'].connect();
    const account = (accounts || []).find((entry) => entry.chains?.some((chain) => chain.startsWith('sui:'))) || accounts?.[0];
    if (!account) {
        throw new Error('No Sui account in this wallet.');
    }
    return account;
};

export const signAndExecute = async (wallet, account, transaction, chain) => {
    const { digest } = await wallet.features['sui:signAndExecuteTransaction'].signAndExecuteTransaction({
        transaction: { toJSON: async () => transaction },
        account,
        chain
    });
    return digest;
};
