# Architecture

Zero-dependency Python 3 (standard library only), so it runs anywhere
with a single command and costs nothing to operate.

```
Browser (static/index.html + app.js + style.css)
   │  fetch JSON
   ▼
app.py  ThreadingHTTPServer
   ├── /                      dashboard
   ├── /api/stocks?source=seed|live&symbols=A,B,C
   ├── /api/stock/<SYMBOL>    detail + price history + DMA series
   ├── /api/allocation?amount=&source=
   ├── /api/universe          data/universe.csv + custom symbols
   ├── /api/symbols  (POST)   add custom symbol
   └── /api/health
        │
        ├── screener.py   pure scoring / crossover / allocation logic
        ├── fetcher.py    Yahoo Finance chart + quoteSummary, disk cache
        └── seed_data.py  labelled 22 Dec 2026 fallback dataset
```

Design choices:
- **No framework, no pip**: `http.server` + vanilla JS + canvas chart.
  Nothing to break on Mac/Windows/Linux, nothing to pay for.
- **Pure scoring functions** in `screener.py`: fully unit-tested, no I/O.
- **Cache**: live fetches cached in `data/cache/` (git-ignored), TTL via
  `CACHE_TTL_SECONDS` (default 6h) to be gentle on the free endpoints.
- **Concurrency**: `ThreadPoolExecutor(8)` when scanning many symbols.
- **Honest labelling**: every stock carries `data_source`; seed data is
  always shown with its as-of date, never as live.
- **Localhost by default**: binds 127.0.0.1. It is a personal tool; do not
  expose it publicly without adding authentication.
