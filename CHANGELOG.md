# Changelog

## 1.1.0 — 2026-12-23
- GitHub Pages static version in `docs/` (index.html/app.js/style.css):
  fully client-side, run from any browser with no server. Scoring engine
  ported from `screener.py` to JavaScript (verified identical scores on
  seed data), seed dataset embedded and labelled "22 Dec 2026 close, not
  live", live refresh fetches Yahoo Finance chart API directly from the
  browser (price, 52W high/low, retracement, 50/200-DMA golden crossover),
  graceful CORS/network failure handling, custom NSE symbol add
  (fundamentals unavailable), allocation calculator and value-trap list.
- README: GitHub Pages enablement steps, expected github.io URL, and the
  private-repo/Pages paid-plan caveat.

## 1.0.0 — 2026-12-23
- Initial release: retracement screening with transparent 100-point score
  (retracement, valuation, quality, growth, order book, technical).
- Golden crossover / death cross detection (50-DMA vs 200-DMA) with
  distance, days-since-cross, chart markers and UI filter.
- Value-trap flags and penalty; multibagger candidate separation.
- Allocation calculator with risk/sector caps and cash reserve.
- Live Yahoo Finance fetching with cache + labelled 22 Dec 2026 seed
  fallback; ~130-symbol editable universe; custom symbols.
- Dark dashboard, stock detail with score breakdown and DMA chart.
- Unit tests (scoring, crossover, retracement, allocation).
