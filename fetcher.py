"""Free live-data fetching from Yahoo Finance public endpoints (.NS symbols).

Standard library only. Every call fails gracefully: on any error the caller
falls back to seed data, clearly labelled. Results are cached on disk.
See docs/DATA_SOURCES.md for limits (unofficial endpoints, may break,
quoteSummary often requires a crumb and returns 401).
"""
from __future__ import annotations

import json
import os
import time
import urllib.request
import urllib.error
from concurrent.futures import ThreadPoolExecutor

BASE = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(BASE, "data", "cache")
CACHE_TTL = int(os.environ.get("CACHE_TTL_SECONDS", "21600"))  # 6 hours
HEADERS = {"User-Agent": "Mozilla/5.0 (personal stock screener)"}


def _get_json(url, timeout=10):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _cache_path(symbol):
    return os.path.join(CACHE_DIR, symbol.replace("/", "_") + ".json")


def fetch_history(symbol, years="2y"):
    """Daily closes + dates from Yahoo chart API. None on failure."""
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}.NS"
           f"?range={years}&interval=1d")
    try:
        data = _get_json(url)
        result = data["chart"]["result"][0]
        stamps = result["timestamp"]
        closes = result["indicators"]["quote"][0]["close"]
        pairs = [(t, c) for t, c in zip(stamps, closes) if c]
        dates = [time.strftime("%Y-%m-%d", time.gmtime(t)) for t, _ in pairs]
        return {"dates": dates, "closes": [round(c, 2) for _, c in pairs]}
    except Exception:
        return None


def fetch_fundamentals(symbol):
    """Best-effort fundamentals via quoteSummary. Often 401 without crumb;
    returns {} then. Never raises."""
    modules = "price,summaryDetail,defaultKeyStatistics,financialData,assetProfile"
    url = (f"https://query2.finance.yahoo.com/v10/finance/quoteSummary/"
           f"{symbol}.NS?modules={modules}")
    try:
        data = _get_json(url)
        r = data["quoteSummary"]["result"][0]
    except Exception:
        return {}
    def raw(section, key):
        try:
            return r[section][key]["raw"]
        except Exception:
            return None
    out = {}
    pe = raw("summaryDetail", "trailingPE")
    if pe:
        out["pe"] = round(pe, 1)
    mcap = raw("price", "marketCap")
    if mcap:
        out["market_cap_cr"] = round(mcap / 1e7)
    roe = raw("financialData", "returnOnEquity")
    if roe is not None:
        out["roe_pct"] = round(roe * 100, 1)
    de = raw("financialData", "debtToEquity")
    if de is not None:
        out["debt_equity"] = round(de / 100, 2)
    rg = raw("financialData", "revenueGrowth")
    if rg is not None:
        out["sales_growth_pct"] = round(rg * 100, 1)
    eg = raw("financialData", "earningsGrowth")
    if eg is not None:
        out["profit_growth_pct"] = round(eg * 100, 1)
    om = raw("financialData", "operatingMargins")
    if om is not None:
        out["opm_pct"] = round(om * 100, 1)
    try:
        out["sector"] = r["assetProfile"]["sector"]
    except Exception:
        pass
    return out


def fetch_stock(symbol, use_cache=True):
    """Price/history + fundamentals for one symbol, with disk cache."""
    path = _cache_path(symbol)
    if use_cache and os.path.exists(path):
        try:
            cached = json.load(open(path))
            if time.time() - cached.get("_fetched_at", 0) < CACHE_TTL:
                return cached
        except Exception:
            pass
    hist = fetch_history(symbol)
    if not hist or not hist["closes"]:
        return None
    closes = hist["closes"]
    last_year = closes[-252:]
    record = {
        "symbol": symbol,
        "price": closes[-1],
        "high_52w": max(last_year),
        "low_52w": min(last_year),
        "history": hist,
        "_fetched_at": time.time(),
        "source": "Yahoo Finance (live fetch)",
    }
    record.update(fetch_fundamentals(symbol))
    os.makedirs(CACHE_DIR, exist_ok=True)
    try:
        json.dump(record, open(path, "w"))
    except Exception:
        pass
    return record


def fetch_many(symbols, workers=8):
    out = {}
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for symbol, record in zip(symbols, pool.map(fetch_stock, symbols)):
            if record:
                out[symbol] = record
    return out
