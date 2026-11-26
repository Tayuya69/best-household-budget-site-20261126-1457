# HomeLedger — Household Budget Planner

A working household budget site for one fictional family, the Riveras: a monthly
plan, real transactions, savings goals and reports, all in one calm place.

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Tayuya69/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Tayuya69/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Entry for the [make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — the month at a glance: take-home pay, spending so far, what is
  left in the plan, the planned surplus, spending by category, budget health and
  the latest transactions.
- **Transactions** — the full list for the month, with category filters, live
  search, sortable columns and a form that adds a transaction for real.
- **Budget planner** — the monthly plan by category. Edit any planned amount and
  the totals, the surplus and the chart update at once.
- **Savings goals** — one card per goal with a progress bar. The Add $50 and
  Add $100 buttons move the saved amount for real, and you can add a goal of
  your own.
- **Reports** — the three-month spending trend (switch between a line and bars),
  the month's spending as a donut, the biggest categories, and a plain-language
  insight for the month.
- **About** — what the site is and how the sample data works.

Every figure belongs to a fictional sample household, the Rivera family — two
incomes totalling $4,850 a month — so visitors can try every tool. Nothing
typed on the site leaves the browser: edits live in local storage and a reload
restores the sample.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser. The site is plain static files
under `app/` — no build step, no network requests, no external fonts or
libraries. Charts are drawn on canvas by the site's own code.

## Layout

- `app/index.html` — page shell, header and navigation
- `app/style.css` — layout, palette, type, responsive rules
- `app/data.js` — the sample household data
- `app/charts.js` — canvas chart helpers (bar, line, donut)
- `app/views.js` — one render function per page
- `app/router.js` — hash routing and nav state
- `app/controls.js` — month selector, filters, forms, sorting, goal buttons
- `app/main.js` — boot and screenshot-ready signal
- `app/shots.js` — deterministic screenshot presets
- `main.ts` — copies `app/` and `screenshots/` to the output dir and writes
  `dossier.json` via `vendor/makefun-frontend.ts`

## License

MIT — see [LICENSE](LICENSE).
