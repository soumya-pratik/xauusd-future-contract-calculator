# Gold Risk Calculator

Position-sizing calculator for gold futures traders. Given a maximum dollar risk and a stop-loss distance, it recommends the largest whole number of contracts that keeps **actual risk at or below** the selected risk.

The first release supports **MGC** (Micro Gold) and **1OZ** (1-Ounce Gold). It is a calculator only — no brokerage login, live quotes, or order placement.

## Features

- Contract selector (MGC, 1OZ)
- Risk presets ($50, $75, $100, $150, $200) and custom risk
- Long / short direction with stop and target validation
- Entry, stop, and optional target prices
- Floor-based contract sizing (`actualRisk <= maxRisk`)
- Stop distance in points and ticks
- Risk / reward using **actual** risk, not unused budget
- Copy trade summary
- Generated quick-risk table
- Points ↔ ticks converter
- Dark / light theme, preferences stored in localStorage

## Tech stack

- React 18 + TypeScript (strict)
- Vite 5
- Tailwind CSS 3
- Vitest + Testing Library
- ESLint + Prettier

## Local setup

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run unit and component tests once |
| `npm run test:watch` | Watch mode |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Preview the production build |
| `npm run deploy` | Build and publish to Cloudflare Pages |

## Deploy (Cloudflare Pages, free)

This app is a static Vite build (`dist/`). Cloudflare Pages hosts it at no cost.

### Dashboard (recommended, auto-deploys on git push)

1. Create a GitHub repository and push this project (the folder is not a git repo yet — run `git init` first if needed).
2. Open [Cloudflare Dashboard → Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. **Create** → **Pages** → **Import an existing Git repository** → select the repo.
4. Build settings:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `18`
5. **Save and Deploy**. The site will be at `https://gold-risk-calculator.pages.dev` (or the unique name Cloudflare assigns). You can attach a custom domain for free.

Later pushes to the production branch rebuild automatically.

### CLI (no GitHub required)

You need a Cloudflare account. The first run opens a browser login.

```bash
npx wrangler@3 login
npm run deploy
```

Wrangler will create the `gold-risk-calculator` Pages project if it does not exist, then upload `dist/`.

## Safety rule

Contracts are always **rounded down**. The app will recommend **0** contracts rather than exceed the trader's maximum risk.
