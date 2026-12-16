# Litemint

Official repo for [litemint.com](https://litemint.com), [app.litemint.com](https://app.litemint.com). Built with [Vite](https://vite.dev) and [Lit](https://lit.dev).

## Run it

Node.js 20 or later.

```bash
npm install
cp .env.example .env
npm run dev          # litemint.com on :5190
npm run dev:app      # app.litemint.com on :5191
```

`VITE_HUB_URL` in `.env` is the API the pages read from (content, live battles, accounts).

## Build

```bash
npm run build:site     # dist/site
npm run build:app      # dist/app
npm run build:android  # dist/android, relative paths for the Android WebView
npm run build          # all three
```

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
