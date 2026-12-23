"""Scoring engine: retracement, valuation, quality, growth, order book,
golden-crossover technicals and value-trap flags.

Pure functions, standard library only. See docs/SCORING.md for methodology.
"""
from __future__ import annotations


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def retracement_pct(price, high_52w):
    """Percent below the 52-week high (positive number). None if unknown."""
    if not price or not high_52w or high_52w <= 0:
        return None
    return round(max(0.0, (high_52w - price) / high_52w * 100.0), 2)


def sma(values, window):
    if len(values) < window:
        return None
    return sum(values[-window:]) / window


def sma_series(values, window):
    out = [None] * len(values)
    if len(values) < window:
        return out
    total = sum(values[:window])
    out[window - 1] = total / window
    for i in range(window, len(values)):
        total += values[i] - values[i - window]
        out[i] = total / window
    return out


def golden_crossover(closes, dates=None):
    """Detect 50-DMA vs 200-DMA state from daily closes (oldest first).

    Returns dict: status one of golden_cross / death_cross / above / below /
    approaching_golden / approaching_death / insufficient_data, plus
    sma50, sma200, distance_pct ((sma50-sma200)/sma200*100),
    last_cross_type, last_cross_days_ago, last_cross_date.
    """
    closes = [c for c in closes if c is not None]
    result = {
        "status": "insufficient_data", "sma50": None, "sma200": None,
        "distance_pct": None, "last_cross_type": None,
        "last_cross_days_ago": None, "last_cross_date": None,
        "points": len(closes),
    }
    if len(closes) < 200:
        return result
    s50 = sma_series(closes, 50)
    s200 = sma_series(closes, 200)
    cur50, cur200 = s50[-1], s200[-1]
    dist = (cur50 - cur200) / cur200 * 100.0
    result.update(sma50=round(cur50, 2), sma200=round(cur200, 2),
                  distance_pct=round(dist, 2))
    # Find most recent cross
    for i in range(len(closes) - 1, 199, -1):
        if s50[i] is None or s200[i] is None or s50[i - 1] is None or s200[i - 1] is None:
            continue
        prev = s50[i - 1] - s200[i - 1]
        now = s50[i] - s200[i]
        if prev <= 0 < now:
            result["last_cross_type"] = "golden"
        elif prev >= 0 > now:
            result["last_cross_type"] = "death"
        else:
            continue
        result["last_cross_days_ago"] = len(closes) - 1 - i
        if dates and i < len(dates):
            result["last_cross_date"] = dates[i]
        break
    recent = (result["last_cross_days_ago"] is not None
              and result["last_cross_days_ago"] <= 30)
    if dist > 0:
        result["status"] = "golden_cross" if (recent and result["last_cross_type"] == "golden") else "above"
        if dist < 2.0 and s50[-1] < s50[-6]:
            result["status"] = "approaching_death"
    else:
        result["status"] = "death_cross" if (recent and result["last_cross_type"] == "death") else "below"
        if dist > -2.0 and s50[-1] > s50[-6]:
            result["status"] = "approaching_golden"
    return result


def value_trap_flags(s):
    """Return list of human-readable value-trap warning flags."""
    flags = []
    pg, sg = s.get("profit_growth_pct"), s.get("sales_growth_pct")
    pe, pe_ref = s.get("pe"), s.get("pe_reference")
    if pg is not None and pg < -20:
        flags.append(f"Profit falling sharply ({pg:+.1f}%)")
    elif pg is not None and pg < 0:
        flags.append(f"Profit declining ({pg:+.1f}%)")
    if sg is not None and sg < 0:
        flags.append(f"Sales shrinking ({sg:+.1f}%)")
    if pe and pe_ref and pe > pe_ref * 1.35:
        flags.append(f"P/E {pe:.1f} above reference {pe_ref:.1f} despite fall")
    de = s.get("debt_equity")
    if de is not None and de > 1.5 and not s.get("regulated_utility"):
        flags.append(f"High debt (D/E {de:.2f})")
    pledge = s.get("promoter_pledge_pct")
    if pledge is not None and pledge > 5:
        flags.append(f"Promoter pledge {pledge:.1f}%")
    roe = s.get("roe_pct")
    if roe is not None and roe < 10:
        flags.append(f"Low ROE ({roe:.1f}%)")
    return flags


# Component weights (points). Missing data -> component skipped and the
# remaining weights are re-normalised; coverage % is reported.
WEIGHTS = {"retracement": 20, "valuation": 20, "quality": 25,
           "growth": 15, "order_book": 10, "technical": 10}


def _retracement_score(pct):
    if pct is None:
        return None
    # Sweet spot 20-45% below high; too little = no retracement,
    # extreme falls (>60%) usually signal structural damage.
    if pct < 10:
        return clamp(pct / 10) * 0.3
    if pct <= 45:
        return 0.55 + 0.45 * clamp((pct - 10) / 35)
    return max(0.35, 1.0 - (pct - 45) / 60)


def _valuation_score(pe, pe_ref):
    if not pe or pe <= 0:
        return None
    if pe_ref:
        ratio = pe / pe_ref
        return clamp(1.15 - ratio) if ratio < 1.15 else clamp(0.25 - (ratio - 1.15))
    # No reference: absolute bands (rough, sector-blind fallback)
    if pe < 15:
        return 0.9
    if pe < 25:
        return 0.7
    if pe < 40:
        return 0.45
    return 0.2


def _quality_score(s):
    parts = []
    roe = s.get("roe_pct")
    if roe is not None:
        parts.append(clamp(roe / 30))
    roce = s.get("roce_pct")
    if roce is not None:
        parts.append(clamp(roce / 30))
    de = s.get("debt_equity")
    if de is not None:
        parts.append(1.0 if de < 0.3 else 0.8 if de < 0.7 else 0.55 if de < 1.2 else 0.3 if de < 2 else 0.1)
    elif s.get("debt_free"):
        parts.append(1.0)
    opm = s.get("opm_pct")
    if opm is not None:
        parts.append(clamp(opm / 30))
    if not parts:
        return None
    return sum(parts) / len(parts)


def _growth_score(s):
    parts = []
    sg = s.get("sales_growth_pct")
    if sg is not None:
        parts.append(clamp((sg + 10) / 50))
    pg = s.get("profit_growth_pct")
    if pg is not None:
        parts.append(clamp((pg + 20) / 70))
    if not parts:
        return None
    return sum(parts) / len(parts)


def _order_book_score(s):
    ratio = s.get("order_book_to_sales")
    if ratio is None:
        ob, sales = s.get("order_book_cr"), s.get("ttm_sales_cr")
        if ob and sales:
            ratio = ob / sales
    if ratio is None:
        return None
    return clamp(ratio / 4)  # 4x sales = full marks


def _technical_score(tech):
    if not tech or tech.get("status") == "insufficient_data":
        return None
    return {
        "golden_cross": 1.0, "above": 0.8, "approaching_golden": 0.65,
        "below": 0.35, "approaching_death": 0.25, "death_cross": 0.1,
    }.get(tech["status"], 0.5)


def score_stock(s):
    """Score one stock dict. Returns breakdown + total (0-100) + flags."""
    pct = s.get("pct_below_52w_high")
    if pct is None:
        pct = retracement_pct(s.get("price"), s.get("high_52w"))
    raw = {
        "retracement": _retracement_score(pct),
        "valuation": _valuation_score(s.get("pe"), s.get("pe_reference")),
        "quality": _quality_score(s),
        "growth": _growth_score(s),
        "order_book": _order_book_score(s),
        "technical": _technical_score(s.get("technical")),
    }
    # Missing components earn a neutral-low 35% of their weight instead of
    # being re-normalised away — otherwise a stock with almost no data
    # (e.g. only a cheap P/E) would outrank fully-documented quality names.
    breakdown, earned, possible = {}, 0.0, 0.0
    for key, weight in WEIGHTS.items():
        val = raw[key]
        if val is None:
            pts = round(0.35 * weight, 1)
            breakdown[key] = {"points": pts, "max": weight, "note": "no data — neutral-low"}
        else:
            pts = round(val * weight, 1)
            breakdown[key] = {"points": pts, "max": weight}
            possible += weight
        earned += pts
    total = round(earned, 1)  # weights sum to 100
    flags = value_trap_flags(s)
    # Each serious flag docks the headline score (documented in SCORING.md)
    penalty = min(15, 5 * len(flags))
    total = round(max(0.0, total - penalty), 1)
    return {
        "score": total,
        "breakdown": breakdown,
        "coverage_pct": round(possible / sum(WEIGHTS.values()) * 100),
        "value_trap_flags": flags,
        "flag_penalty": penalty,
        "pct_below_52w_high": pct,
    }


def risk_bucket(s, scored):
    if s.get("category") == "multibagger":
        return "high"
    if scored["value_trap_flags"]:
        return "high"
    if scored["score"] >= 65 and (s.get("market_cap_cr") or 0) >= 50000:
        return "core"
    if scored["score"] >= 55:
        return "mid"
    return "high"


CAPS = {"core": 10.0, "mid": 7.0, "high": 4.0}  # max % of portfolio per stock
SECTOR_CAP = 25.0
CASH_RESERVE_PCT = 15.0


def allocate(amount, ranked):
    """Suggested allocation across ranked stocks honouring caps.

    ranked: list of stock dicts already scored (score, risk_bucket, sector).
    Returns rows with pct and rupees, plus cash reserve row.
    """
    investable = amount * (1 - CASH_RESERVE_PCT / 100)
    rows, sector_used, spent = [], {}, 0.0
    weights = [(s, max(s.get("score", 0), 1)) for s in ranked]
    total_w = sum(w for _, w in weights) or 1
    for s, w in weights:
        cap_pct = CAPS.get(s.get("risk_bucket", "mid"), 7.0)
        sector_room = SECTOR_CAP - sector_used.get(s.get("sector", "?"), 0.0)
        pct = min(cap_pct, sector_room, (w / total_w) * (100 - CASH_RESERVE_PCT) * 2)
        pct = max(0.0, round(pct, 1))
        if pct <= 0:
            continue
        rupees = round(amount * pct / 100)
        if spent + rupees > investable:
            rupees = int(investable - spent)
            pct = round(rupees / amount * 100, 1) if amount else 0
        if rupees <= 0:
            continue
        sector_used[s.get("sector", "?")] = sector_used.get(s.get("sector", "?"), 0.0) + pct
        spent += rupees
        rows.append({"symbol": s["symbol"], "name": s.get("name", s["symbol"]),
                     "sector": s.get("sector"), "risk_bucket": s.get("risk_bucket"),
                     "score": s.get("score"), "pct": pct, "amount": rupees,
                     "tranches": "3-4 staggered tranches over 3-6 months"})
    cash = int(amount - spent)
    rows.append({"symbol": "CASH", "name": "Cash reserve for Q3 results / deeper falls",
                 "sector": "-", "risk_bucket": "-", "score": None,
                 "pct": round(cash / amount * 100, 1) if amount else 0,
                 "amount": cash, "tranches": "Deploy on confirming results"})
    return rows
