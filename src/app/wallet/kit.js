/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import './global.js';
import { StellarWalletsKit, WalletNetwork, allowAllModules, FREIGHTER_ID } from '@creit.tech/stellar-wallets-kit';

const modalTheme = () => {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    return {
        bgColor: v('--lm-surface'),
        textColor: v('--lm-text-2'),
        solidTextColor: v('--lm-text'),
        headerButtonColor: v('--lm-text-2'),
        dividerColor: `rgba(${v('--lm-brand-rgb')}, 0.16)`,
        helpBgColor: v('--lm-surface-2'),
        notAvailableTextColor: v('--lm-text-3'),
        notAvailableBgColor: v('--lm-surface-2'),
        notAvailableBorderColor: `rgba(${v('--lm-brand-rgb')}, 0.2)`
    };
};

let kit;
let themed;
const get = () => {
    const theme = document.documentElement.dataset.theme || 'litemint';
    if (!kit || themed !== theme) {
        themed = theme;
        kit = new StellarWalletsKit({ network: WalletNetwork.PUBLIC, selectedWalletId: FREIGHTER_ID, modules: allowAllModules(), modalTheme: modalTheme() });
    }
    return kit;
};

export const stellarWallets = async () => {
    const list = await get().getSupportedWallets();
    return [...list].sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable));
};

export const pick = () => new Promise((resolve, reject) => {
    get().openModal({
        modalTitle: 'Pay with a Stellar wallet',
        onWalletSelected: (option) => resolve(option),
        onClosed: () => reject(new Error('closed'))
    });
});

export const addressOf = async (id) => {
    get().setWallet(id);
    const { address } = await get().getAddress();
    return address;
};

export const sign = async (id, xdr, address) => {
    get().setWallet(id);
    const { signedTxXdr } = await get().signTransaction(xdr, { address, networkPassphrase: WalletNetwork.PUBLIC });
    return signedTxXdr;
};
