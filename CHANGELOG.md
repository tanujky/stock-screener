# Changelog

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
