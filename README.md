# Retracement Stock Screener (personal use)

A personal website/software that screens Indian listed stocks trading well
below their 52-week highs with strong fundamentals, ranks them by a
transparent recovery-probability-vs-risk score, flags value traps, separates
higher-risk multibagger candidates, detects **golden crossovers**
(50-DMA crossing above 200-DMA), and suggests portfolio allocation with
risk caps.

Built from the retracement-stock research workflow of 23 Dec 2026.
**Research only — not SEBI-registered investment advice. No return is
guaranteed.**

## Features

- Ranked dashboard (dark UI) with score, fall from 52W high, P/E vs
  reference (own history / sector), ROE/ROCE, growth, order book.
- Filters: sector, minimum retracement %, golden-crossover/above-200DMA
  only, multibagger candidates only; sort by score / fall / P/E / ROE.
- Stock detail: full score breakdown, value-trap flags, price chart with
  50-DMA and 200-DMA lines and crossover markers.
- Golden crossover engine: golden cross, death cross, approaching cross,
  distance between DMAs (%), days since last cross.
- Allocation calculator: enter amount → allocation by score with per-stock
  caps (core 10%, mid 7%, high-risk 4%), 25% sector cap, 15% cash reserve,
  staggered-tranche guidance.
- Universe: ~130 liquid NSE symbols in `data/universe.csv` (editable),
  plus add-your-own symbols from the UI (saved to
  `data/custom_symbols.json`, git-ignored).
- Live data from free Yahoo Finance public endpoints (`.NS` symbols) with
  disk cache; graceful fallback to the bundled seed dataset, always
  labelled with its as-of date. Seed data is never presented as live.

## Quickstart

Requires Python 3.9+ only. No pip installs, zero running cost.

### Mac / Linux
```bash
cd stock-screener
python3 app.py
```
Open http://127.0.0.1:8765

### Windows
```bat
cd stock-screener
py app.py
```
Open http://127.0.0.1:8765

Options: `python3 app.py --port 9000 --host 127.0.0.1`
Environment: `PORT`, `CACHE_TTL_SECONDS` (default 21600 = 6h).

## GitHub Pages version (use from any browser, no server)

A fully client-side version lives in `docs/` (`index.html`, `app.js`,
`style.css`): same scoring engine ported to JavaScript, seed dataset
embedded and labelled "22 Dec 2026 close, not live", and a **Live refresh**
button that fetches Yahoo Finance chart data directly from your browser to
update price, 52W high/low, retracement and 50/200-DMA golden-crossover
status. Fundamentals stay seed-based (no free browser API). You can also
add a custom NSE symbol (live history only, fundamentals marked
unavailable). If Yahoo blocks the browser request (CORS/network), the page
says so clearly and keeps showing seed data.

### Enable it

1. On GitHub, open the repository → **Settings → Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**.
3. Branch: `main`, folder: `/docs`. Save.
4. After a minute the site is live at
   **https://tanujky.github.io/-stock-screener/**
   (the repo name currently starts with a dash; if you rename the repo to
   `stock-screener`, the URL becomes
   **https://tanujky.github.io/stock-screener/**).

> **Private repo note:** GitHub Pages from a **private** repository requires
> a paid plan (GitHub Pro / Team / Enterprise). On the free plan, Pages only
> works if the repository is **public** — anyone could then view the code
> and the site. Decide accordingly before enabling.

## How scoring works (summary)

100-point score, six components (full method in `docs/SCORING.md`):

| Component | Points | What it rewards |
|---|---|---|
| Retracement | 20 | 20–45% below 52W high (sweet spot) |
| Valuation | 20 | P/E below own-history/sector reference |
| Quality | 25 | ROE, ROCE, low debt, operating margin |
| Growth | 15 | Sales and profit growth |
| Order book | 10 | Order-book-to-sales (capital goods/defence/infra) |
| Technical | 10 | Golden cross / 50DMA above 200DMA |

Missing components earn a neutral-low 35% of their weight (coverage % shown per stock), so thin data cannot inflate a score.
Each value-trap flag (declining profit, shrinking sales, P/E above reference
despite the fall, high debt, promoter pledge >5%, ROE <10%) docks 5 points,
max 15.

## Data sources and limits

See `docs/DATA_SOURCES.md`. Short version: Yahoo Finance unofficial public
endpoints; price history is reliable, fundamentals endpoint often needs a
crumb and may return 401 — then seed fundamentals fill the gaps and are
labelled. Always verify on Screener.in / NSE filings before investing.

## Tests

```bash
python3 -m unittest discover -s tests -v
```

## Project layout

```
app.py            server + API (stdlib http.server)
screener.py       scoring, golden crossover, allocation (pure functions)
fetcher.py        Yahoo Finance fetching + cache
seed_data.py      22 Dec 2026 research seed dataset (labelled, not live)
static/           dashboard frontend (HTML/CSS/JS, canvas chart)
data/universe.csv editable symbol universe
docs/             GitHub Pages static site (index.html/app.js/style.css)
                  + architecture, scoring methodology, data sources
tests/            unit tests
```

## Disclaimer

Personal research tool for Tanuj. Not investment advice, not a SEBI
registered adviser. Past performance and "multibagger potential" guarantee
nothing. Do your own verification before putting money in.
