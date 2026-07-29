# Pulse — Account Health Intelligence

A customer-success console for a B2B SaaS book of business. It ranks every
account by churn risk and tells you who to call first, and why.

Originally built on Base44; this repo is a standalone rebuild with no platform
dependency, no subscription, and no backend to pay for.

![Stack](https://img.shields.io/badge/React-18-blue) ![Stack](https://img.shields.io/badge/Vite-6-purple) ![Stack](https://img.shields.io/badge/Tailwind-3-teal)

---

## Quick start

```bash
npm install
npm run dev
```

Then open the URL it prints (usually <http://localhost:5173>).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## What it does

**Dashboard (`/`)** — every account scored 0–100 and ranked worst-first, with
band counts, total MRR at risk, the terms customers keep raising in tickets,
anything flagged for follow-up, and an All / My accounts filter.

**Account detail (`/accounts/:id`)** — the suggested next step, login and
feature-usage trends, a full breakdown of every point deducted from the score,
module usage against plan limits, notes, raw monthly telemetry, and the ticket
history with sentiment.

### The health score

`src/lib/healthScorer.js` is the core of the app. Every account starts at 100
and loses points for specific, explainable problems:

| Signal | Max penalty |
| --- | --- |
| Logins down vs prior month | 30 |
| Feature usage down vs prior month | 20 |
| Negative-sentiment tickets (last 90 days) | 24 |
| High ticket volume | 20 |
| Fewer than 20 logins last month | 10 |
| Fewer than 3 features in use | 8 |

Bands: **healthy** 80–100, **watch** 50–79, **at risk** 0–49.

The weights all live in one `PENALTIES` object at the top of the file, so
retuning the model is a single edit. Every deduction also produces a
human-readable reason, which is what the "Why this score" panel displays —
the score is never a black box.

---

## Data

The app ships with realistic sample data and **no backend**. Everything comes
from `src/data/seed.js`, generated deterministically from a fixed seed, so the
dashboard looks identical on every machine and every reload.

To change the story the demo tells, edit `ACCOUNT_PROFILES` in that file. Each
account has a `trajectory` — `growing`, `stable`, `slipping`, `declining`, or
`dormant` — which drives its usage curve and therefore its health band.

Flagging a ticket or adding a note is saved to your browser's `localStorage`,
so your changes survive a refresh but never leave your machine.

### Connecting a real backend later

Every read and write goes through `src/data/client.js`, and nothing else in the
app imports the seed data. All its functions are already async and return plain
objects, so pointing at a real API means rewriting the bodies of those functions
and touching nothing else.

For example, with Supabase:

```js
// before
async list() {
  return resolve([...SEED.accounts]);
}

// after
async list() {
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .order("signed_up_at", { ascending: false });
  if (error) throw error;
  return data;
}
```

The six tables you'd need mirror the shapes in `src/data/seed.js`: `accounts`,
`usage_signals`, `support_tickets`, `product_subscriptions`, `notes`, `users`.

---

## Deploying

A GitHub Actions workflow is included at `.github/workflows/deploy.yml`. It
builds on every push to `main` and publishes to GitHub Pages.

One-time setup: **Settings → Pages → Source → GitHub Actions**. The base path
is derived from the repository name automatically, so there's nothing to
configure.

It's a static site, so Netlify, Vercel, or Cloudflare Pages all work too —
build command `npm run build`, output directory `dist`.

---

## Project structure

```
src/
├── data/
│   ├── seed.js        Sample data — edit this to change what's displayed
│   └── client.js      The data layer. Swap this one file for a real backend.
├── lib/
│   ├── healthScorer.js       Scoring model, bands, reasons, suggested actions
│   ├── sentimentAnalysis.js  Keyword mining over ticket text
│   └── utils.js              Class merging and formatting helpers
├── components/
│   ├── ui/            Generic primitives (card, badge, button, table…)
│   └── *.jsx          Feature components (AccountTable, TrendChart, Notes…)
├── pages/
│   ├── Dashboard.jsx
│   ├── AccountDetail.jsx
│   └── NotFound.jsx
├── App.jsx            Routes
└── main.jsx           Entry point
```

---

## What changed from the Base44 version

- **Removed** `@base44/sdk` and `@base44/vite-plugin` — no platform lock-in
- **Removed** the five auth pages (login, register, forgot/reset password,
  auth context). With no real data behind it there was nothing to protect.
- **Replaced** `base44.entities.*` calls with `src/data/client.js`
- **Trimmed** the UI library from ~50 bundled components to the 8 actually used
- **Kept** the health scoring model, sentiment analysis, and both screens

## Licence

MIT
