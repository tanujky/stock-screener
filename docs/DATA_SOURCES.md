# Data sources and limits

## Live data — Yahoo Finance public endpoints (free, unofficial)

- Price history: `query1.finance.yahoo.com/v8/finance/chart/<SYMBOL>.NS`
  (2 years daily). Generally reliable; used for price, 52W high/low,
  retracement %, and 50/200 DMA golden-crossover detection.
- Fundamentals: `query2.finance.yahoo.com/v10/finance/quoteSummary/<SYMBOL>.NS`
  (P/E, market cap, ROE, D/E, growth, margins, sector). **Often returns
  401** because Yahoo now expects a crumb/cookie. The app treats failure
  as "no data" and falls back to seed fundamentals where available,
  labelled in the UI.
- These are unofficial endpoints: they can change, rate-limit, or break
  without notice. Data may be delayed. Personal use only; respect
  Yahoo's terms. Cache TTL (default 6h) keeps request volume low.

## Seed dataset — `seed_data.py`

The 12 ranked stocks + 4 multibagger candidates from the 23 Dec 2026
research: prices at **22 Dec 2026 NSE close**, fundamentals from Q2 FY27
results, cross-checked across Screener-derived sources. It is a labelled
fallback for offline use and for fields Yahoo does not provide (order
book, P/E reference, pledge). **Never presented as live.** Refresh it
manually each quarter, or replace with your own verified numbers.

## What is NOT covered

- Order book, promoter pledge, P/E history: no free reliable API; seed /
  manual entry only.
- Intraday prices, F&O data, analyst targets: out of scope.
- Cash-flow quality (CFO/PAT), concall guidance: check Screener.in and
  NSE filings yourself before investing.

## Editing the universe

`data/universe.csv` — one `symbol,name,sector` row per stock (NSE symbol
without `.NS`). Add symbols in the UI too; they persist in
`data/custom_symbols.json` (git-ignored, personal).
