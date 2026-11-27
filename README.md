# Black Friday Deal Finder 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/thelxy535/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/thelxy535/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

A finder for this year's Black Friday deals: real offers read from published roundups that name the store and the price, checked on Friday 27 November 2026, each with the usual price, the discount worked out from the two prices, and an honest verdict — including the small cuts and the same product compared across stores. Search and filter by category, store, discount and price.

**Bounty:** [Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) on make.fun · **Owner:** thelxy535

## What the site does

- **A board of 35 checked deals** across Amazon, Best Buy, Walmart and Target: audio, TVs, computers, phones & wearables, smart home, home & kitchen and gaming.
- **Search and filter** by text, category, store, minimum discount and price band, and **sort** by best deal, biggest discount %, biggest saving $, or price either way.
- **An honest verdict on every deal** — *New low*, *Strong deal*, *Good deal* or *Small cut* — with the evidence for it written on the detail page. A 9% console discount is labelled a small cut; a tracker-reported all-time low is labelled a new low.
- **The same product at more than one store** (AirPods Pro 3, MacBook Air M5, the Switch 2 bundle) is linked on each card, so the cheaper store is one tap away.
- **Save and compare:** star deals into a favourites list and put up to three deals side by side — price, usual price, discount, saving, verdict and check time — with the cheapest and the deepest cut marked. Both lists live only in your browser's local storage, and a comparison can be shared as a link (`#/compare/<deal ids>`).

## How the deals were verified

Every deal was read on Black Friday, 27 November 2026, from a published deal roundup that names the store, the sale price **and** the usual price — MacRumors, 9to5Toys, 9to5Google, AppleInsider, Android Authority, TradingView/Benzinga, Popular Science, InkSight, Consequence, Product Bible, The Gadgeteer, 2nd Shift and BlackFriday.ltd. Each deal card and detail page names its source and the time it was checked (UTC). A deal whose usual price could not be confirmed was left off the board rather than guessed. Discounts are never stored: the site computes them from the two prices, so the percentage on a card always matches its own numbers. Store links open a search for the exact product at the named store.

## Run it locally

No build step and no dependencies — Node 22+ only:

```sh
node serve.ts            # preview at http://localhost:8080
node main.ts             # writes the site + dossier.json to /output
                         # (or $MAKEFUN_OUTPUT_DIR)
```

## Files

| File | Job |
| --- | --- |
| `app/index.html` | The page shell: header, how-checked footer, script and style |
| `app/data.js` | The deal board: every deal with store, prices, source, check time, verdict and evidence |
| `app/format.js` | Money formatting and the discount maths, in one place |
| `app/verdict.js` | The verdict badges and explanations, and the best-first score |
| `app/filters.js` | Search, filter and sort logic, plus same-product lookups |
| `app/store.js` | Favourites and the compare tray, in localStorage |
| `app/cards.js` | How a deal renders: board card, detail page, compare table |
| `app/app.js` | Page wiring: filter bar, hash routes, compare tray |
| `app/style.css` | The whole look; system fonts and CSS tiles, no external assets |
| `main.ts` | make.fun entry point: copies `app/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local preview |
| `vendor/makefun-frontend.ts` | The kit's dossier builder, copied unchanged |
| `screenshots/` | Real renders of the finished site |

## License

MIT — see [LICENSE](LICENSE).
