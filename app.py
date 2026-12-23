#!/usr/bin/env python3
"""Personal retracement stock screener — single-command server.

    python3 app.py            # http://127.0.0.1:8765
    python3 app.py --port 9000

Python 3 standard library only. No pip installs. Personal use only.
Research tool, not SEBI-registered investment advice.
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)

import fetcher
import screener
from seed_data import SEED, VALUE_TRAPS, AS_OF

CUSTOM_FILE = os.path.join(BASE, "data", "custom_symbols.json")
SEED_BY_SYMBOL = {s["symbol"]: s for s in SEED}


def load_universe():
    path = os.path.join(BASE, "data", "universe.csv")
    rows = []
    with open(path, newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            rows.append({k: v.strip() for k, v in row.items()})
    custom = load_custom()
    known = {r["symbol"] for r in rows}
    for sym in custom:
        if sym not in known:
            rows.append({"symbol": sym, "name": sym, "sector": "Custom"})
    return rows


def load_custom():
    try:
        return json.load(open(CUSTOM_FILE))
    except Exception:
        return []


def enrich(stock):
    """Attach score, technicals, risk bucket to a stock dict (copy)."""
    s = dict(stock)
    hist = s.get("history") or {}
    if hist.get("closes"):
        s["technical"] = screener.golden_crossover(hist["closes"], hist.get("dates"))
    scored = screener.score_stock(s)
    s.update(scored)
    s["risk_bucket"] = screener.risk_bucket(s, scored)
    return s


def seed_stocks():
    out = []
    for s in SEED:
        e = enrich(s)
        e["data_source"] = f"Seed dataset — {AS_OF} (not live)"
        e["technical"] = e.get("technical") or {"status": "insufficient_data",
                                                "note": "Load live data for DMA signals"}
        out.append(e)
    return sorted(out, key=lambda x: -x["score"])


def live_stocks(symbols):
    universe = {r["symbol"]: r for r in load_universe()}
    fetched = fetcher.fetch_many(symbols)
    out, failed = [], []
    for sym in symbols:
        rec = fetched.get(sym)
        if not rec:
            failed.append(sym)
            continue
        merged = dict(SEED_BY_SYMBOL.get(sym, {}))  # seed fundamentals as base
        merged.update({k: v for k, v in rec.items() if k != "history"})
        merged["history"] = rec["history"]
        meta = universe.get(sym, {})
        merged.setdefault("name", meta.get("name", sym))
        if merged.get("sector") in (None, "Custom"):
            merged["sector"] = meta.get("sector", "Unknown")
        merged.setdefault("category", "mid")
        merged["pct_below_52w_high"] = screener.retracement_pct(
            merged.get("price"), merged.get("high_52w"))
        e = enrich(merged)
        e["data_source"] = "Yahoo Finance live fetch (fundamentals may include seed fallback)"
        out.append(e)
    return sorted(out, key=lambda x: -x["score"]), failed


def public(stock, with_history=False):
    s = {k: v for k, v in stock.items() if k not in ("history", "_fetched_at")}
    if with_history:
        hist = stock.get("history") or {}
        closes = hist.get("closes", [])
        s["history"] = {
            "dates": hist.get("dates", []),
            "closes": closes,
            "sma50": screener.sma_series(closes, 50),
            "sma200": screener.sma_series(closes, 200),
        }
    return s


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_json(self, obj, status=200):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        path, qs = parsed.path, parse_qs(parsed.query)
        try:
            if path in ("/", "/index.html"):
                return self.serve_file("static/index.html", "text/html")
            if path.startswith("/static/"):
                name = os.path.basename(path)
                ctype = "text/css" if name.endswith(".css") else "application/javascript"
                return self.serve_file(f"static/{name}", ctype)
            if path == "/api/health":
                return self.send_json({"ok": True, "seed_as_of": AS_OF,
                                       "universe_size": len(load_universe())})
            if path == "/api/universe":
                return self.send_json({"universe": load_universe()})
            if path == "/api/stocks":
                source = qs.get("source", ["seed"])[0]
                if source == "live":
                    symbols = qs.get("symbols", [""])[0]
                    syms = [s.strip().upper() for s in symbols.split(",") if s.strip()]
                    if not syms:
                        syms = [s["symbol"] for s in SEED] + load_custom()
                    stocks, failed = live_stocks(syms[:150])
                    return self.send_json({
                        "source": "live", "failed": failed,
                        "stocks": [public(s) for s in stocks],
                        "value_traps": VALUE_TRAPS})
                return self.send_json({
                    "source": "seed", "as_of": AS_OF,
                    "stocks": [public(s) for s in seed_stocks()],
                    "value_traps": VALUE_TRAPS})
            if path.startswith("/api/stock/"):
                sym = path.rsplit("/", 1)[-1].upper()
                stocks, failed = live_stocks([sym])
                if stocks:
                    return self.send_json({"stock": public(stocks[0], with_history=True)})
                if sym in SEED_BY_SYMBOL:
                    e = enrich(SEED_BY_SYMBOL[sym])
                    e["data_source"] = f"Seed dataset — {AS_OF} (not live)"
                    return self.send_json({"stock": public(e, with_history=True),
                                           "note": "Live fetch failed; seed data shown"})
                return self.send_json({"error": f"No data for {sym}"}, 404)
            if path == "/api/allocation":
                amount = float(qs.get("amount", ["100000"])[0])
                source = qs.get("source", ["seed"])[0]
                if source == "live":
                    syms = [s["symbol"] for s in SEED] + load_custom()
                    stocks, _ = live_stocks(syms)
                else:
                    stocks = seed_stocks()
                return self.send_json({"amount": amount,
                                       "allocation": screener.allocate(amount, stocks)})
            return self.send_json({"error": "not found"}, 404)
        except Exception as exc:  # keep server alive, report plainly
            return self.send_json({"error": str(exc)}, 500)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/symbols":
            length = int(self.headers.get("Content-Length", 0))
            try:
                body = json.loads(self.rfile.read(length) or b"{}")
                sym = str(body.get("symbol", "")).strip().upper()
                if not sym or not all(c.isalnum() or c in "-&" for c in sym):
                    return self.send_json({"error": "invalid symbol"}, 400)
                custom = load_custom()
                if sym not in custom:
                    custom.append(sym)
                    os.makedirs(os.path.dirname(CUSTOM_FILE), exist_ok=True)
                    json.dump(custom, open(CUSTOM_FILE, "w"))
                return self.send_json({"ok": True, "custom": custom})
            except Exception as exc:
                return self.send_json({"error": str(exc)}, 400)
        return self.send_json({"error": "not found"}, 404)

    def serve_file(self, rel, ctype):
        full = os.path.join(BASE, rel)
        if not os.path.isfile(full):
            return self.send_json({"error": "not found"}, 404)
        body = open(full, "rb").read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    ap = argparse.ArgumentParser(description="Personal retracement stock screener")
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8765")))
    ap.add_argument("--host", default="127.0.0.1")
    args = ap.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Stock screener running at http://{args.host}:{args.port}  (Ctrl+C to stop)")
    print("Research only — not SEBI-registered investment advice.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
