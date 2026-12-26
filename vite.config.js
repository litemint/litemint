/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import { rm } from 'node:fs/promises';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

const siteOnly = ['og-image.png', 'googleb1dc2fbad19bc6cb.html', 'robots.txt', 'sitemap.xml'];

const targets = {
    site: { root: 'src/site', outDir: 'dist/site', base: '/', port: 5190, pages: ['index.html', 'terms/index.html', 'privacy/index.html'] },
    app: { root: 'src/app', outDir: 'dist/app', base: '/', port: 5191 },
    android: { root: 'src/app', outDir: 'dist/android', base: './', port: 5192 },
    games: { root: 'src/games', outDir: 'dist/games', base: '/', port: 5193, hub: 'https://connect.litemint.com' }
};

export default defineConfig(({ mode }) => {
    const target = targets[mode] ?? targets.site;
    const env = loadEnv(mode, here('.'), '');
    const allowedHosts = env.DEV_ALLOWED_HOSTS?.split(',').map((host) => host.trim()).filter(Boolean) ?? [];
    return {
        root: here(target.root),
        base: target.base,
        publicDir: here('public'),
        envDir: here('.'),
        plugins: [{
            name: 'site-only-files',
            apply: 'build',
            async closeBundle() {
                if (target !== targets.site) {
                    await Promise.all(siteOnly.map((file) => rm(here(`${target.outDir}/${file}`), { force: true })));
                }
            }
        }],
        define: {
            __PLATFORM__: JSON.stringify(mode in targets ? mode : 'site')
        },
        resolve: {
            alias: { '@': here('src') }
        },
        server: {
            port: target.port,
            host: true,
            allowedHosts,
            proxy: { '/api': { target: target.hub ?? 'http://localhost:5199', changeOrigin: true } }
        },
        build: {
            outDir: here(target.outDir),
            emptyOutDir: true,
            assetsDir: 'static',
            rollupOptions: { input: target.pages?.map((page) => here(`${target.root}/${page}`)) }
        }
    };
});
