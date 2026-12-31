/*
    Copyright (c) 2018-2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { Account, Asset, BASE_FEE, Memo, Networks, Operation, StrKey, TransactionBuilder } from '@stellar/stellar-base';
import { feeToUse } from './fee.js';

const HORIZON = 'https://horizon.stellar.org';
const TIMEOUT = 120;

export class StellarError extends Error {
    constructor(message, codes) {
        super(message);
        this.codes = codes;
    }
}

const get = async (path) => {
    const res = await fetch(`${HORIZON}${path}`);
    if (res.status === 404) {
        return null;
    }
    if (!res.ok) {
        throw new StellarError(`Horizon ${res.status}`);
    }
    return res.json();
};

export const isAddress = (value) => StrKey.isValidEd25519PublicKey(String(value || '').trim());

export const assetOf = (balance) => (balance.asset_type === 'native' ? Asset.native() : new Asset(balance.asset_code, balance.asset_issuer));

export const assetKey = (asset) => (asset.isNative?.() || asset.issuer === 'native' || !asset.issuer ? 'XLM' : `${asset.code}:${asset.issuer}`);

export const loadAccount = (address) => get(`/accounts/${address}`);

export const sellValue = async (asset, amount) => {
    const query = new URLSearchParams({
        source_asset_type: asset.getAssetType(),
        source_asset_code: asset.code,
        source_asset_issuer: asset.issuer,
        source_amount: amount,
        destination_assets: 'native'
    });
    const found = (await get(`/paths/strict-send?${query}`))?._embedded?.records || [];
    return found.length ? found.map((path) => path.destination_amount).sort((a, b) => Number(b) - Number(a))[0] : null;
};

export const baseReserve = async () => {
    const ledger = await get('/ledgers?order=desc&limit=1');
    return Number(ledger?._embedded?.records?.[0]?.base_reserve_in_stroops || 5000000) / 1e7;
};

export const reserveOf = (account, reserve) => (2 + Number(account?.subentry_count || 0) + Number(account?.num_sponsoring || 0) - Number(account?.num_sponsored || 0)) * reserve;

export const history = async (address, cursor) => {
    const page = await get(`/accounts/${address}/payments?order=desc&limit=20&join=transactions${cursor ? `&cursor=${cursor}` : ''}`);
    return (page?._embedded?.records || []).map((op) => {
        const incoming = (op.to || op.account) === address && op.from !== address && op.funder !== address;
        const code = op.type === 'create_account' ? 'XLM' : op.asset_type === 'native' ? 'XLM' : op.asset_code || op.destination_asset_code || '';
        return {
            id: op.id,
            cursor: op.paging_token,
            type: op.type,
            at: op.created_at,
            amount: op.amount || op.starting_balance || op.destination_amount || '',
            code,
            issuer: op.asset_issuer || '',
            other: incoming ? op.from || op.funder || op.source_account : op.to || op.account || '',
            incoming,
            memo: op.transaction?.memo || '',
            hash: op.transaction_hash
        };
    });
};

const fee = () => String(feeToUse());

const builder = async (keys, memo) => {
    const account = await loadAccount(keys.publicKey());
    if (!account) {
        throw new StellarError('This account is not funded yet.');
    }
    const tx = new TransactionBuilder(new Account(account.id, account.sequence), { fee: await fee(), networkPassphrase: Networks.PUBLIC });
    if (memo) {
        tx.addMemo(/^\d{1,19}$/.test(memo) ? Memo.id(memo) : Memo.text(memo));
    }
    return tx.setTimeout(TIMEOUT);
};

const submit = async (tx, keys) => {
    const built = tx.build();
    built.sign(keys);
    const res = await fetch(`${HORIZON}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `tx=${encodeURIComponent(built.toXDR())}`
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        const codes = body?.extras?.result_codes;
        throw new StellarError(explain(codes), codes);
    }
    return body;
};

const reasons = {
    op_underfunded: 'Not enough balance for this payment.',
    op_no_trust: 'The receiver does not accept this token yet.',
    op_not_authorized: 'The token issuer has not authorized this account.',
    op_line_full: 'The receiver cannot hold that much of this token.',
    op_no_destination: 'The receiving account does not exist yet.',
    op_low_reserve: 'Not enough XLM left for the reserve.',
    tx_insufficient_balance: 'Not enough XLM for the fee.',
    tx_bad_seq: 'Try again in a moment.',
    tx_too_late: 'The network took too long. Try again.',
    op_invalid_limit: 'Send or sell this token before removing it.',
    op_has_sub_entries: 'Remove the other tokens first.'
};

const explain = (codes) => {
    const all = [codes?.transaction, ...(codes?.operations || [])].filter(Boolean);
    return all.map((code) => reasons[code]).find(Boolean) || 'The network refused the transaction.';
};

export const pay = async (keys, { to, asset, amount, memo }) => {
    const tx = await builder(keys, memo);
    const destination = String(to).trim();
    if (asset.isNative() && Number(amount) >= 1 && !(await loadAccount(destination))) {
        tx.addOperation(Operation.createAccount({ destination, startingBalance: String(amount) }));
    } else {
        tx.addOperation(Operation.payment({ destination, asset, amount: String(amount) }));
    }
    return submit(tx, keys);
};

export const trust = async (keys, asset, remove = false) => {
    const tx = await builder(keys);
    tx.addOperation(Operation.changeTrust(remove ? { asset, limit: '0' } : { asset }));
    return submit(tx, keys);
};

export const purchaseTx = async (address, { destination, asset, amount, memo }) => {
    const account = await loadAccount(address);
    if (!account) {
        throw new StellarError('This account is not funded yet.');
    }
    const usdc = new Asset(asset.code, asset.issuer);
    const held = account.balances.find((b) => b.asset_code === usdc.code && b.asset_issuer === usdc.issuer);
    if (!held || Number(held.balance) - Number(held.selling_liabilities || 0) < Number(amount)) {
        throw new StellarError(`Not enough ${asset.code} in this wallet.`);
    }
    return new TransactionBuilder(new Account(account.id, account.sequence), { fee: String(Number(BASE_FEE) * 1000), networkPassphrase: Networks.PUBLIC, memo: Memo.text(memo) })
        .addOperation(Operation.payment({ destination, asset: usdc, amount: String(amount) }))
        .setTimeout(TIMEOUT)
        .build();
};

export const purchaseXdr = async (keys, payment) => {
    const tx = await purchaseTx(keys.publicKey(), payment);
    tx.sign(keys);
    return tx.toXDR();
};

export const linkProof = async (keys) => {
    const account = await loadAccount(keys.publicKey());
    if (!account) {
        throw new StellarError('This account is not funded yet.');
    }
    const now = Math.floor(Date.now() / 1000);
    const tx = new TransactionBuilder(new Account(account.id, account.sequence), { fee: String(Number(BASE_FEE) * 1000), networkPassphrase: Networks.PUBLIC, timebounds: { minTime: now - 60, maxTime: now } })
        .addOperation(Operation.bumpSequence({ bumpTo: '0' }))
        .build();
    tx.sign(keys);
    return { xdr: tx.toXDR(), address: keys.publicKey() };
};

const tomls = new Map();

const parseToml = (text) => {
    const currencies = [];
    let current = null;
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.replace(/\s+#.*$/, '').trim();
        if (/^\[\[\s*CURRENCIES\s*\]\]$/.test(line)) {
            current = {};
            currencies.push(current);
        } else if (/^\[/.test(line)) {
            current = null;
        } else if (current) {
            const match = line.match(/^([A-Za-z_]+)\s*=\s*"(.*)"$/);
            if (match) {
                current[match[1]] = match[2];
            }
        }
    }
    return currencies;
};

const domains = new Map();

const tomlOf = (domain) => {
    if (!domains.has(domain)) {
        domains.set(domain, fetch(`https://${domain}/.well-known/stellar.toml`, { signal: AbortSignal.timeout(6000) })
            .then((res) => (res.ok ? res.text() : Promise.reject(new StellarError(`${domain} ${res.status}`))))
            .catch((err) => {
                domains.delete(domain);
                throw err;
            }));
    }
    return domains.get(domain);
};

export const domainTokens = async (domain) => {
    const text = await tomlOf(domain).catch(() => null);
    if (text === null) {
        return null;
    }
    return parseToml(text)
        .filter((entry) => /^[A-Za-z0-9]{1,12}$/.test(entry.code || '') && isAddress(entry.issuer))
        .map((entry) => ({ code: entry.code, issuer: entry.issuer, domain, verified: true, name: entry.name || '', image: entry.image || '', nft: entry.anchor_asset_type === 'nft' }));
};

export const assetInfo = async (code, issuer) => {
    if (!issuer) {
        return { code: 'XLM', name: 'Stellar Lumens', domain: 'stellar.org', verified: true };
    }
    const key = `${code}:${issuer}`;
    if (!tomls.has(key)) {
        tomls.set(key, (async () => {
            const account = await loadAccount(issuer).catch(() => null);
            const domain = account?.home_domain || '';
            if (!domain) {
                return { code, issuer, domain: '', verified: false };
            }
            try {
                const text = await tomlOf(domain);
                const found = parseToml(text).find((entry) => entry.code === code && entry.issuer === issuer);
                return { code, issuer, domain, verified: !!found, name: found?.name || '', image: found?.image || '', nft: found?.anchor_asset_type === 'nft' };
            } catch {
                return { code, issuer, domain, verified: false };
            }
        })());
    }
    return tomls.get(key);
};
