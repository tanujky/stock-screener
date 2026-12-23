"use strict";
/* GitHub Pages static version of the Retracement Stock Screener.
   Fully client-side: scoring ported faithfully from screener.py,
   seed data embedded from seed_data.py, live prices fetched directly
   from Yahoo Finance chart API by the browser. Fundamentals stay
   seed-based (no free browser API) and are labelled as such. */

const SEED_DATA = {
 "as_of": "22 Dec 2026 close (Q2 FY27 results)",
 "seed": [
  {
   "symbol": "INFY",
   "name": "Infosys",
   "sector": "IT",
   "category": "core",
   "price": 1118,
   "pct_below_52w_high": 35.3,
   "pe": 14.7,
   "pe_reference": 23.2,
   "roe_pct": 31.2,
   "sales_growth_pct": 10.7,
   "profit_growth_pct": 6.2,
   "opm_pct": 23.7,
   "why_fell": "AI deflation fears; guidance cut 1-2%",
   "thesis": "Cheap vs own history, high ROE, dividend cushion"
  },
  {
   "symbol": "POLYCAB",
   "name": "Polycab India",
   "sector": "Cables & Electricals",
   "category": "core",
   "price": 7261,
   "pct_below_52w_high": 28.3,
   "pe": 34.5,
   "pe_reference": 26.5,
   "roe_pct": 24.5,
   "roce_pct": 35.0,
   "debt_free": true,
   "sales_growth_pct": 53.0,
   "profit_growth_pct": 43.0,
   "why_fell": "Valuation de-rating after strong run",
   "thesis": "Debt-free compounder, very strong Q2 growth"
  },
  {
   "symbol": "CAPLIPOINT",
   "name": "Caplin Point",
   "sector": "Pharma",
   "category": "mid",
   "price": 1982,
   "pct_below_52w_high": 33.7,
   "pe": 22.2,
   "pe_reference": 34.5,
   "roe_pct": 19.9,
   "debt_free": true,
   "sales_growth_pct": 17.9,
   "profit_growth_pct": 15.3,
   "opm_pct": 35.4,
   "why_fell": "Midcap pharma de-rating",
   "thesis": "High margins, debt-free, cheaper than sector"
  },
  {
   "symbol": "GRSE",
   "name": "Garden Reach Shipbuilders",
   "sector": "Defence",
   "category": "mid",
   "price": 2196,
   "pct_below_52w_high": 34.2,
   "pe": 30.7,
   "roe_pct": 31.8,
   "sales_growth_pct": 8.9,
   "profit_growth_pct": 12.0,
   "order_book_cr": 12978,
   "order_book_to_sales": 5.9,
   "why_fell": "Defence PSU correction",
   "thesis": "Order book Rs12,978cr; Rs44,846cr incl Next-Gen Corvette"
  },
  {
   "symbol": "RRKABEL",
   "name": "R R Kabel",
   "sector": "Cables & Electricals",
   "category": "mid",
   "price": 1574,
   "pct_below_52w_high": 47.2,
   "pe": 26.5,
   "pe_reference": 41.0,
   "roe_pct": 20.8,
   "sales_growth_pct": 51.8,
   "profit_growth_pct": 55.3,
   "why_fell": "Copper prices / channel destocking",
   "thesis": "Growth intact, margin guidance maintained"
  },
  {
   "symbol": "NBCC",
   "name": "NBCC (India)",
   "sector": "Infra / PSU",
   "category": "mid",
   "price": 71.4,
   "pct_below_52w_high": 43.3,
   "pe": 24.4,
   "pe_reference": 33.0,
   "roe_pct": 26.2,
   "sales_growth_pct": 16.7,
   "profit_growth_pct": 34.0,
   "order_book_cr": 126181,
   "why_fell": "PSU correction",
   "thesis": "Huge consol order book; note running projects only Rs33,102cr"
  },
  {
   "symbol": "IRCTC",
   "name": "IRCTC",
   "sector": "Railways / PSU",
   "category": "core",
   "price": 429,
   "pct_below_52w_high": 39.8,
   "pe": 26.4,
   "pe_reference": 44.7,
   "roe_pct": 35.0,
   "debt_free": true,
   "sales_growth_pct": 16.3,
   "profit_growth_pct": -22.9,
   "why_fell": "Profit dip, PSU de-rating",
   "thesis": "Monopoly, debt-free, far below historic P/E"
  },
  {
   "symbol": "POWERGRID",
   "name": "Power Grid Corp",
   "sector": "Power / Utility",
   "category": "core",
   "price": 269,
   "pct_below_52w_high": 17.4,
   "pe": 15.3,
   "pe_reference": 15.3,
   "roe_pct": 16.5,
   "debt_equity": 1.46,
   "regulated_utility": true,
   "dividend_yield_pct": 3.2,
   "why_fell": "Mild correction",
   "thesis": "Defensive anchor, regulated returns, ~3.2% dividend"
  },
  {
   "symbol": "HAVELLS",
   "name": "Havells India",
   "sector": "Cables & Electricals",
   "category": "core",
   "price": 1043,
   "pct_below_52w_high": 31.2,
   "pe": 39.7,
   "pe_reference": 64.7,
   "roe_pct": 19.0,
   "sales_growth_pct": 34.6,
   "profit_growth_pct": 9.6,
   "why_fell": "Margin pressure",
   "thesis": "Quality consumer-electricals at well below historic P/E"
  },
  {
   "symbol": "INDIAMART",
   "name": "IndiaMART InterMESH",
   "sector": "Internet",
   "category": "mid",
   "price": 1465,
   "pct_below_52w_high": 36.6,
   "pe": 17.6,
   "roe_pct": 20.7,
   "sales_growth_pct": 9.6,
   "profit_growth_pct": 9.8,
   "why_fell": "Paying suppliers fell; churn / AI risk",
   "thesis": "Profitable platform, cheap P/E; monitor supplier adds"
  },
  {
   "symbol": "WAAREEENER",
   "name": "Waaree Energies",
   "sector": "Renewables",
   "category": "mid",
   "price": 1924,
   "pct_below_52w_high": 45.9,
   "pe": 15.6,
   "roe_pct": 30.9,
   "sales_growth_pct": 23.9,
   "profit_growth_pct": -14.7,
   "why_fell": "Solar module overcapacity warnings",
   "thesis": "Cheap on earnings but peak-earnings risk; small sizing"
  },
  {
   "symbol": "SUZLON",
   "name": "Suzlon Energy",
   "sector": "Renewables",
   "category": "mid",
   "price": 31,
   "pct_below_52w_high": 48.7,
   "pe": 19.4,
   "roe_pct": 40.6,
   "sales_growth_pct": 26.0,
   "profit_growth_pct": -69.0,
   "why_fell": "Profit optically down (prior deferred-tax credit)",
   "thesis": "~6GW order book, wind tailwind"
  },
  {
   "symbol": "TRANSRAIL",
   "name": "Transrail Lighting",
   "sector": "Power T&D",
   "category": "multibagger",
   "price": 388,
   "pct_below_52w_high": 37.9,
   "pe": 12.5,
   "order_book_cr": 16035,
   "promoter_pledge_pct": 5.97,
   "why_fell": "Smallcap correction",
   "thesis": "Order book Rs16,035cr at P/E 12.5; pledge is a flag"
  },
  {
   "symbol": "DYCL",
   "name": "Dynamic Cables",
   "sector": "Cables & Electricals",
   "category": "multibagger",
   "price": 327,
   "pct_below_52w_high": 41.6,
   "pe": 16.9,
   "order_book_cr": 829,
   "why_fell": "Smallcap correction",
   "thesis": "Cables growth + order book Rs829cr"
  },
  {
   "symbol": "NEWGEN",
   "name": "Newgen Software",
   "sector": "IT / Software",
   "category": "multibagger",
   "price": 375,
   "pct_below_52w_high": 57.2,
   "pe": 16.6,
   "sales_growth_pct": 5.4,
   "why_fell": "Growth slowed sharply",
   "thesis": "De-rated SaaS; needs growth re-acceleration"
  },
  {
   "symbol": "SHARDACROP",
   "name": "Sharda Cropchem",
   "sector": "Agrochemicals",
   "category": "multibagger",
   "price": 631,
   "pct_below_52w_high": 51.4,
   "pe": 8.8,
   "why_fell": "Agrochem cycle downturn",
   "thesis": "Very cheap P/E; cyclical (FY24 profit collapsed)"
  }
 ],
 "traps": [
  {
   "symbol": "MAZDOCK",
   "name": "Mazagon Dock",
   "reason": "Order book halved (Rs32,260cr Mar25 to Rs16,443cr Sep26), Q2 profit -54%"
  },
  {
   "symbol": "COCHINSHIP",
   "name": "Cochin Shipyard",
   "reason": "P/E 45.8 above 5yr avg 42.5, profit -50%, OPM 4.1%"
  },
  {
   "symbol": "BDL",
   "name": "Bharat Dynamics",
   "reason": "P/E 85.6 above 5yr 70, ROE 10.2% despite Rs27,706cr order book"
  },
  {
   "symbol": "HBLENGINE",
   "name": "HBL Engineering",
   "reason": "Sales -29%, profit -50%"
  },
  {
   "symbol": "ASIANPAINT",
   "name": "Asian Paints",
   "reason": "Only -14.7% below high, P/E 49.2 \u2014 not a retracement bargain"
  }
 ]
};

/* ---------- scoring engine (port of screener.py) ---------- */
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
// Python-style round-half-to-even, so JS scores match screener.py exactly
function pyRound(x, digits) {
  const f = 10 ** digits, y = x * f, fl = Math.floor(y), diff = y - fl;
  let r;
  if (diff > 0.5 + 1e-9) r = fl + 1;
  else if (diff < 0.5 - 1e-9) r = fl;
  else r = fl % 2 === 0 ? fl : fl + 1;
  return r / f;
}
const round1 = x => pyRound(x, 1);
const round2 = x => pyRound(x, 2);

function retracementPct(price, high52w) {
  if (!price || !high52w || high52w <= 0) return null;
  return round2(Math.max(0, (high52w - price) / high52w * 100));
}

function smaSeries(values, window) {
  const out = new Array(values.length).fill(null);
  if (values.length < window) return out;
  let total = 0;
  for (let i = 0; i < window; i++) total += values[i];
  out[window - 1] = total / window;
  for (let i = window; i < values.length; i++) {
    total += values[i] - values[i - window];
    out[i] = total / window;
  }
  return out;
}

function goldenCrossover(closes, dates) {
  closes = closes.filter(c => c !== null && c !== undefined);
  const result = {status: "insufficient_data", sma50: null, sma200: null,
    distance_pct: null, last_cross_type: null, last_cross_days_ago: null,
    last_cross_date: null, points: closes.length};
  if (closes.length < 200) return result;
  const s50 = smaSeries(closes, 50), s200 = smaSeries(closes, 200);
  const cur50 = s50[s50.length - 1], cur200 = s200[s200.length - 1];
  const dist = (cur50 - cur200) / cur200 * 100;
  result.sma50 = round2(cur50); result.sma200 = round2(cur200);
  result.distance_pct = round2(dist);
  for (let i = closes.length - 1; i > 199; i--) {
    if (s50[i] === null || s200[i] === null || s50[i-1] === null || s200[i-1] === null) continue;
    const prev = s50[i-1] - s200[i-1], now = s50[i] - s200[i];
    if (prev <= 0 && now > 0) result.last_cross_type = "golden";
    else if (prev >= 0 && now < 0) result.last_cross_type = "death";
    else continue;
    result.last_cross_days_ago = closes.length - 1 - i;
    if (dates && i < dates.length) result.last_cross_date = dates[i];
    break;
  }
  const recent = result.last_cross_days_ago !== null && result.last_cross_days_ago <= 30;
  if (dist > 0) {
    result.status = (recent && result.last_cross_type === "golden") ? "golden_cross" : "above";
    if (dist < 2.0 && s50[s50.length-1] < s50[s50.length-6]) result.status = "approaching_death";
  } else {
    result.status = (recent && result.last_cross_type === "death") ? "death_cross" : "below";
    if (dist > -2.0 && s50[s50.length-1] > s50[s50.length-6]) result.status = "approaching_golden";
  }
  return result;
}

function valueTrapFlags(s) {
  const flags = [];
  const pg = s.profit_growth_pct, sg = s.sales_growth_pct;
  const signed = v => (v >= 0 ? "+" : "") + v.toFixed(1);
  if (pg !== null && pg !== undefined && pg < -20) flags.push(`Profit falling sharply (${signed(pg)}%)`);
  else if (pg !== null && pg !== undefined && pg < 0) flags.push(`Profit declining (${signed(pg)}%)`);
  if (sg !== null && sg !== undefined && sg < 0) flags.push(`Sales shrinking (${signed(sg)}%)`);
  if (s.pe && s.pe_reference && s.pe > s.pe_reference * 1.35)
    flags.push(`P/E ${s.pe.toFixed(1)} above reference ${s.pe_reference.toFixed(1)} despite fall`);
  if (s.debt_equity !== null && s.debt_equity !== undefined && s.debt_equity > 1.5 && !s.regulated_utility)
    flags.push(`High debt (D/E ${s.debt_equity.toFixed(2)})`);
  if (s.promoter_pledge_pct !== null && s.promoter_pledge_pct !== undefined && s.promoter_pledge_pct > 5)
    flags.push(`Promoter pledge ${s.promoter_pledge_pct.toFixed(1)}%`);
  if (s.roe_pct !== null && s.roe_pct !== undefined && s.roe_pct < 10)
    flags.push(`Low ROE (${s.roe_pct.toFixed(1)}%)`);
  return flags;
}

const WEIGHTS = {retracement: 20, valuation: 20, quality: 25,
                 growth: 15, order_book: 10, technical: 10};

function retracementScore(pct) {
  if (pct === null || pct === undefined) return null;
  if (pct < 10) return clamp(pct / 10) * 0.3;
  if (pct <= 45) return 0.55 + 0.45 * clamp((pct - 10) / 35);
  return Math.max(0.35, 1.0 - (pct - 45) / 60);
}

function valuationScore(pe, peRef) {
  if (!pe || pe <= 0) return null;
  if (peRef) {
    const ratio = pe / peRef;
    return ratio < 1.15 ? clamp(1.15 - ratio) : clamp(0.25 - (ratio - 1.15));
  }
  if (pe < 15) return 0.9;
  if (pe < 25) return 0.7;
  if (pe < 40) return 0.45;
  return 0.2;
}

function qualityScore(s) {
  const parts = [];
  if (s.roe_pct !== null && s.roe_pct !== undefined) parts.push(clamp(s.roe_pct / 30));
  if (s.roce_pct !== null && s.roce_pct !== undefined) parts.push(clamp(s.roce_pct / 30));
  const de = s.debt_equity;
  if (de !== null && de !== undefined)
    parts.push(de < 0.3 ? 1.0 : de < 0.7 ? 0.8 : de < 1.2 ? 0.55 : de < 2 ? 0.3 : 0.1);
  else if (s.debt_free) parts.push(1.0);
  if (s.opm_pct !== null && s.opm_pct !== undefined) parts.push(clamp(s.opm_pct / 30));
  if (!parts.length) return null;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

function growthScore(s) {
  const parts = [];
  if (s.sales_growth_pct !== null && s.sales_growth_pct !== undefined)
    parts.push(clamp((s.sales_growth_pct + 10) / 50));
  if (s.profit_growth_pct !== null && s.profit_growth_pct !== undefined)
    parts.push(clamp((s.profit_growth_pct + 20) / 70));
  if (!parts.length) return null;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

function orderBookScore(s) {
  let ratio = s.order_book_to_sales;
  if ((ratio === null || ratio === undefined) && s.order_book_cr && s.ttm_sales_cr)
    ratio = s.order_book_cr / s.ttm_sales_cr;
  if (ratio === null || ratio === undefined) return null;
  return clamp(ratio / 4);
}

function technicalScore(tech) {
  if (!tech || tech.status === "insufficient_data") return null;
  return {golden_cross: 1.0, above: 0.8, approaching_golden: 0.65,
          below: 0.35, approaching_death: 0.25, death_cross: 0.1}[tech.status] ?? 0.5;
}

function scoreStock(s) {
  let pct = s.pct_below_52w_high;
  if (pct === null || pct === undefined) pct = retracementPct(s.price, s.high_52w);
  const raw = {
    retracement: retracementScore(pct),
    valuation: valuationScore(s.pe, s.pe_reference),
    quality: qualityScore(s),
    growth: growthScore(s),
    order_book: orderBookScore(s),
    technical: technicalScore(s.technical),
  };
  // Missing components earn neutral-low 35% of weight (same as screener.py)
  const breakdown = {};
  let earned = 0, possible = 0;
  for (const [key, weight] of Object.entries(WEIGHTS)) {
    const val = raw[key];
    let pts;
    if (val === null || val === undefined) {
      pts = round1(0.35 * weight);
      breakdown[key] = {points: pts, max: weight, note: "no data — neutral-low"};
    } else {
      pts = round1(val * weight);
      breakdown[key] = {points: pts, max: weight};
      possible += weight;
    }
    earned += pts;
  }
  const flags = valueTrapFlags(s);
  const penalty = Math.min(15, 5 * flags.length);
  const total = round1(Math.max(0, round1(earned) - penalty));
  return {score: total, breakdown,
    coverage_pct: Math.round(possible / 100 * 100),
    value_trap_flags: flags, flag_penalty: penalty, pct_below_52w_high: pct};
}

function riskBucket(s, scored) {
  if (s.category === "multibagger") return "high";
  if (scored.value_trap_flags.length) return "high";
  if (scored.score >= 65 && (s.market_cap_cr || 0) >= 50000) return "core";
  if (scored.score >= 55) return "mid";
  return "high";
}

const CAPS = {core: 10.0, mid: 7.0, high: 4.0};
const SECTOR_CAP = 25.0, CASH_RESERVE_PCT = 15.0;

function allocate(amount, ranked) {
  const investable = amount * (1 - CASH_RESERVE_PCT / 100);
  const rows = [], sectorUsed = {};
  let spent = 0;
  const weights = ranked.map(s => [s, Math.max(s.score || 0, 1)]);
  const totalW = weights.reduce((a, [, w]) => a + w, 0) || 1;
  for (const [s, w] of weights) {
    const capPct = CAPS[s.risk_bucket || "mid"] ?? 7.0;
    const sectorRoom = SECTOR_CAP - (sectorUsed[s.sector || "?"] || 0);
    let pct = Math.min(capPct, sectorRoom, (w / totalW) * (100 - CASH_RESERVE_PCT) * 2);
    pct = Math.max(0, round1(pct));
    if (pct <= 0) continue;
    let rupees = Math.round(amount * pct / 100);
    if (spent + rupees > investable) {
      rupees = Math.floor(investable - spent);
      pct = amount ? round1(rupees / amount * 100) : 0;
    }
    if (rupees <= 0) continue;
    sectorUsed[s.sector || "?"] = (sectorUsed[s.sector || "?"] || 0) + pct;
    spent += rupees;
    rows.push({symbol: s.symbol, name: s.name || s.symbol, sector: s.sector,
      risk_bucket: s.risk_bucket, score: s.score, pct, amount: rupees,
      tranches: "3-4 staggered tranches over 3-6 months"});
  }
  const cash = Math.floor(amount - spent);
  rows.push({symbol: "CASH", name: "Cash reserve for Q3 results / deeper falls",
    sector: "-", risk_bucket: "-", score: null,
    pct: amount ? round1(cash / amount * 100) : 0, amount: cash,
    tranches: "Deploy on confirming results"});
  return rows;
}

/* ---------- state + rendering (parity with static/app.js) ---------- */
let STOCKS = [], LIVE = false;
const $ = id => document.getElementById(id);
const fmt = (v, d = 1) => v === null || v === undefined ? "—" : Number(v).toFixed(d);
const inr = v => "₹" + Number(v).toLocaleString("en-IN");
const esc = v => String(v ?? "").replace(/[&<>"']/g,
  c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

function enrich(s) {
  const scored = scoreStock(s);
  return {...s, ...scored, risk_bucket: riskBucket(s, scored)};
}

function techBadge(t) {
  if (!t || t.status === "insufficient_data") return `<span class="badge">DMA: no live data</span>`;
  const label = {
    golden_cross: "★ Golden crossover", above: "50DMA > 200DMA",
    approaching_golden: "Approaching golden cross", below: "50DMA < 200DMA",
    approaching_death: "Approaching death cross", death_cross: "Death cross"
  }[t.status] || t.status;
  const cls = ["golden_cross", "above", "approaching_golden"].includes(t.status) ? "golden" : "death";
  let extra = t.distance_pct !== null && t.distance_pct !== undefined
    ? ` (${t.distance_pct > 0 ? "+" : ""}${fmt(t.distance_pct)}%)` : "";
  if (t.last_cross_days_ago !== null && t.last_cross_days_ago !== undefined)
    extra += ` · crossed ${t.last_cross_days_ago}d ago`;
  return `<span class="badge ${cls}">${label}${extra}</span>`;
}

function render() {
  const sector = $("f-sector").value, minFall = +$("f-fall").value || 0;
  const goldenOnly = $("f-golden").checked, multiOnly = $("f-multi").checked;
  const sort = $("f-sort").value;
  let list = STOCKS.filter(s =>
    (!sector || s.sector === sector) &&
    (s.pct_below_52w_high ?? 0) >= minFall &&
    (!multiOnly || s.category === "multibagger") &&
    (!goldenOnly || ["golden_cross", "above", "approaching_golden"].includes(s.technical?.status)));
  const key = {score: s => -s.score, fall: s => -(s.pct_below_52w_high ?? 0),
               pe: s => s.pe ?? 1e9, roe: s => -(s.roe_pct ?? 0)}[sort];
  list.sort((a, b) => key(a) - key(b));
  $("cards").innerHTML = list.map(s => `
    <article class="card" onclick="showDetail('${esc(s.symbol)}')">
      <div class="score ${s.score < 45 ? "bad" : s.score < 60 ? "low" : ""}">${fmt(s.score, 0)}</div>
      <h3>${esc(s.name)}</h3><div class="sym">${esc(s.symbol)} · ${esc(s.sector)} · ${esc(s.risk_bucket)} risk
        ${s.category === "multibagger" ? '<span class="badge multi">multibagger candidate</span>' : ""}</div>
      <div style="margin:8px 0">${techBadge(s.technical)}</div>
      <div class="kv"><span>Price ${s.live ? "(live)" : "(seed)"}</span><b>${s.price ? inr(s.price) : "—"}</b></div>
      <div class="kv"><span>Below 52W high</span><b>${fmt(s.pct_below_52w_high)}%</b></div>
      <div class="kv"><span>P/E ${s.pe_reference ? `(ref ${fmt(s.pe_reference)})` : ""}</span><b>${fmt(s.pe)}</b></div>
      <div class="kv"><span>ROE / ROCE</span><b>${fmt(s.roe_pct)}% / ${fmt(s.roce_pct)}%</b></div>
      <div class="kv"><span>Sales / profit growth</span><b>${fmt(s.sales_growth_pct)}% / ${fmt(s.profit_growth_pct)}%</b></div>
      ${s.order_book_cr ? `<div class="kv"><span>Order book</span><b>₹${Number(s.order_book_cr).toLocaleString("en-IN")} cr</b></div>` : ""}
      <div class="kv"><span>Data coverage</span><b>${s.coverage_pct}%</b></div>
      ${s.value_trap_flags?.length ? `<div class="flags">⚠ ${s.value_trap_flags.map(esc).join("<br>⚠ ")}</div>` : ""}
      ${s.thesis ? `<p class="thesis">${esc(s.thesis)}</p>` : ""}
    </article>`).join("") || "<p>No stocks match these filters.</p>";
}

function refreshSectors() {
  const current = $("f-sector").value;
  const sectors = [...new Set(STOCKS.map(s => s.sector).filter(Boolean))].sort();
  $("f-sector").innerHTML = '<option value="">All</option>' +
    sectors.map(s => `<option${s === current ? " selected" : ""}>${esc(s)}</option>`).join("");
}

function loadSeed() {
  LIVE = false;
  STOCKS = SEED_DATA.seed.map(s => enrich({...s}));
  $("btn-seed").classList.add("active");
  $("btn-live").classList.remove("active");
  $("status").textContent = `Seed data — ${SEED_DATA.as_of} (not live)`;
  $("trap-list").innerHTML = SEED_DATA.traps
    .map(t => `<li><b>${esc(t.name)} (${esc(t.symbol)})</b> — ${esc(t.reason)}</li>`).join("");
  refreshSectors();
  render();
}

/* ---------- live refresh from Yahoo chart API (browser-direct) ---------- */
async function fetchHistory(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}.NS?range=2y&interval=1d`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("HTTP " + resp.status);
  const data = await resp.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error("no chart data");
  const stamps = result.timestamp || [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  const dates = [], clean = [];
  stamps.forEach((t, i) => {
    if (closes[i]) {
      dates.push(new Date(t * 1000).toISOString().slice(0, 10));
      clean.push(round2(closes[i]));
    }
  });
  if (!clean.length) throw new Error("empty history");
  return {dates, closes: clean};
}

function applyLive(s, hist) {
  const closes = hist.closes, lastYear = closes.slice(-252);
  const high = Math.max(...lastYear), low = Math.min(...lastYear);
  const price = closes[closes.length - 1];
  return enrich({...s, price, high_52w: high, low_52w: low,
    pct_below_52w_high: retracementPct(price, high),
    technical: goldenCrossover(closes, hist.dates),
    history: {dates: hist.dates, closes,
              sma50: smaSeries(closes, 50), sma200: smaSeries(closes, 200)},
    live: true, live_as_of: hist.dates[hist.dates.length - 1]});
}

async function liveRefresh() {
  const btn = $("btn-live");
  btn.disabled = true;
  $("status").textContent = "Live price fetch ho raha hai (Yahoo, browser se direct)…";
  const failed = [];
  let ok = 0;
  const updated = [];
  for (const s of STOCKS) {
    try {
      updated.push(applyLive(s, await fetchHistory(s.symbol)));
      ok++;
    } catch (e) {
      failed.push(s.symbol);
      updated.push(s); // keep seed values for this stock
    }
    $("status").textContent = `Live fetch: ${ok + failed.length}/${STOCKS.length}…`;
  }
  btn.disabled = false;
  if (ok === 0) {
    $("status").textContent =
      "Live fetch fail ho gaya (CORS/network/Yahoo block ho sakta hai) — seed data hi dikh raha hai (22 Dec 2026 close, not live).";
    return;
  }
  LIVE = true;
  STOCKS = updated;
  $("btn-live").classList.add("active");
  $("btn-seed").classList.remove("active");
  $("status").textContent =
    `Live price/DMA update ho gaya (${ok} stocks)` +
    (failed.length ? ` · fail: ${failed.join(", ")} (seed price rakha)` : "") +
    " · fundamentals abhi bhi seed (22 Dec 2026)";
  refreshSectors();
  render();
}

async function addSymbol() {
  const sym = $("add-symbol").value.trim().toUpperCase().replace(/\.NS$/, "");
  if (!sym) return;
  if (STOCKS.some(s => s.symbol === sym)) {
    $("status").textContent = sym + " pehle se list me hai.";
    return;
  }
  $("status").textContent = sym + " ka live history fetch ho raha hai…";
  try {
    const hist = await fetchHistory(sym);
    const base = {symbol: sym, name: sym, sector: "Custom", category: "custom",
      thesis: "Custom symbol — fundamentals unavailable (seed data nahi hai), sirf price/DMA score."};
    STOCKS.push(applyLive(base, hist));
    $("add-symbol").value = "";
    $("status").textContent = sym + " add ho gaya (fundamentals unavailable, labelled).";
    refreshSectors();
    render();
  } catch (e) {
    $("status").textContent = sym + " fetch fail — symbol check karo ya CORS/network issue hai. Kuch add nahi hua.";
  }
}

/* ---------- detail + chart ---------- */
function showDetail(symbol) {
  const s = STOCKS.find(x => x.symbol === symbol);
  if (!s) return;
  const rows = Object.entries(s.breakdown).map(([k, v]) =>
    `<tr><td>${k.replace("_", " ")}</td><td>${v.points}${v.note ? " (" + v.note + ")" : ""}</td><td>${v.max}</td></tr>`).join("");
  $("detail-body").innerHTML = `
    <h2>${esc(s.name)} (${esc(s.symbol)}) — score ${fmt(s.score, 0)}/100</h2>
    <p>${techBadge(s.technical)}
       <span class="badge">${s.live ? "price live " + esc(s.live_as_of || "") + " · fundamentals seed 22 Dec 2026" : "seed data 22 Dec 2026 close, not live"}</span></p>
    <p class="thesis"><b>Why it fell:</b> ${esc(s.why_fell || "—")}<br><b>Thesis:</b> ${esc(s.thesis || "—")}</p>
    ${s.value_trap_flags?.length ? `<p class="flags">⚠ ${s.value_trap_flags.map(esc).join("<br>⚠ ")}</p>` : ""}
    <table><tr><th>Component</th><th>Points</th><th>Max</th></tr>${rows}
    <tr><td>Value-trap penalty</td><td>-${s.flag_penalty}</td><td></td></tr></table>
    <p class="thesis">Coverage ${s.coverage_pct}% of scoring inputs had data.
    Missing components earn neutral-low 35% of their weight.</p>`;
  $("detail").hidden = false;
  $("cards").hidden = true;
  drawChart(s.history);
  window.scrollTo(0, 0);
}

function drawChart(h) {
  const cv = $("chart"), ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (!h || !h.closes?.length) {
    ctx.fillStyle = "#8b949e"; ctx.font = "16px sans-serif";
    ctx.fillText("No price history — pehle Live refresh dabao", 30, 60); return;
  }
  const series = [
    {data: h.closes, color: "#e6edf3", width: 1.6},
    {data: h.sma50, color: "#58a6ff", width: 1.2},
    {data: h.sma200, color: "#d29922", width: 1.2}];
  const all = series.flatMap(s => s.data.filter(v => v !== null));
  const min = Math.min(...all), max = Math.max(...all), pad = (max - min) * 0.05;
  const X = i => 40 + i / (h.closes.length - 1) * (cv.width - 60);
  const Y = v => cv.height - 30 - (v - min + pad) / (max - min + 2 * pad) * (cv.height - 60);
  ctx.strokeStyle = "#30363d"; ctx.strokeRect(40, 15, cv.width - 60, cv.height - 45);
  ctx.fillStyle = "#8b949e"; ctx.font = "12px sans-serif";
  ctx.fillText(max.toFixed(0), 2, Y(max) + 4); ctx.fillText(min.toFixed(0), 2, Y(min) + 4);
  ctx.fillText(h.dates[0] || "", 40, cv.height - 8);
  ctx.fillText(h.dates[h.dates.length - 1] || "", cv.width - 110, cv.height - 8);
  for (const s of series) {
    ctx.beginPath(); ctx.strokeStyle = s.color; ctx.lineWidth = s.width;
    let started = false;
    s.data.forEach((v, i) => {
      if (v === null) return;
      started ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)); started = true;
    });
    ctx.stroke();
  }
  for (let i = 200; i < h.closes.length; i++) {
    const p = h.sma50[i-1] - h.sma200[i-1], n = h.sma50[i] - h.sma200[i];
    if ((p <= 0 && n > 0) || (p >= 0 && n < 0)) {
      ctx.beginPath();
      ctx.fillStyle = n > 0 ? "#3fb950" : "#f85149";
      ctx.arc(X(i), Y(h.sma50[i]), 5, 0, 7); ctx.fill();
    }
  }
}

/* ---------- wire up ---------- */
$("detail-close").onclick = () => { $("detail").hidden = true; $("cards").hidden = false; };
$("btn-seed").onclick = loadSeed;
$("btn-live").onclick = liveRefresh;
$("btn-add").onclick = addSymbol;
$("add-symbol").addEventListener("keydown", e => { if (e.key === "Enter") addSymbol(); });
["f-sector", "f-fall", "f-golden", "f-multi", "f-sort"].forEach(id =>
  $(id).addEventListener("change", render));
$("btn-alloc").onclick = () => {
  const amount = +$("alloc-amount").value || 0;
  const ranked = [...STOCKS].sort((a, b) => b.score - a.score);
  const rows = allocate(amount, ranked);
  $("alloc-table").innerHTML =
    "<tr><th>Stock</th><th>Sector</th><th>Risk</th><th>Score</th><th>%</th><th>Amount</th><th>Entry</th></tr>" +
    rows.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.sector)}</td><td>${esc(r.risk_bucket)}</td>
      <td>${r.score ?? "—"}</td><td>${r.pct}%</td><td>${inr(r.amount)}</td><td>${esc(r.tranches)}</td></tr>`).join("");
};
loadSeed();
