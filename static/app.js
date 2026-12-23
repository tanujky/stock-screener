"use strict";
let STOCKS = [], SOURCE = "seed";
const $ = id => document.getElementById(id);
const fmt = (v, d=1) => v === null || v === undefined ? "—" : Number(v).toFixed(d);
const inr = v => "₹" + Number(v).toLocaleString("en-IN");

function techBadge(t) {
  if (!t || t.status === "insufficient_data") return `<span class="badge">DMA: no live data</span>`;
  const label = {
    golden_cross: "★ Golden crossover", above: "50DMA > 200DMA",
    approaching_golden: "Approaching golden cross", below: "50DMA < 200DMA",
    approaching_death: "Approaching death cross", death_cross: "Death cross"
  }[t.status] || t.status;
  const cls = ["golden_cross","above","approaching_golden"].includes(t.status) ? "golden" : "death";
  let extra = t.distance_pct !== null ? ` (${t.distance_pct > 0 ? "+" : ""}${fmt(t.distance_pct)}%)` : "";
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
    (!goldenOnly || ["golden_cross","above","approaching_golden"].includes(s.technical?.status)));
  const key = {score: s => -s.score, fall: s => -(s.pct_below_52w_high ?? 0),
               pe: s => s.pe ?? 1e9, roe: s => -(s.roe_pct ?? 0)}[sort];
  list.sort((a, b) => key(a) - key(b));
  $("cards").innerHTML = list.map(s => `
    <article class="card" onclick="showDetail('${s.symbol}')">
      <div class="score ${s.score < 45 ? "bad" : s.score < 60 ? "low" : ""}">${fmt(s.score,0)}</div>
      <h3>${s.name}</h3><div class="sym">${s.symbol} · ${s.sector} · ${s.risk_bucket} risk
        ${s.category === "multibagger" ? '<span class="badge multi">multibagger candidate</span>' : ""}</div>
      <div style="margin:8px 0">${techBadge(s.technical)}</div>
      <div class="kv"><span>Price</span><b>${s.price ? inr(s.price) : "—"}</b></div>
      <div class="kv"><span>Below 52W high</span><b>${fmt(s.pct_below_52w_high)}%</b></div>
      <div class="kv"><span>P/E ${s.pe_reference ? `(ref ${fmt(s.pe_reference)})` : ""}</span><b>${fmt(s.pe)}</b></div>
      <div class="kv"><span>ROE / ROCE</span><b>${fmt(s.roe_pct)}% / ${fmt(s.roce_pct)}%</b></div>
      <div class="kv"><span>Sales / profit growth</span><b>${fmt(s.sales_growth_pct)}% / ${fmt(s.profit_growth_pct)}%</b></div>
      ${s.order_book_cr ? `<div class="kv"><span>Order book</span><b>₹${Number(s.order_book_cr).toLocaleString("en-IN")} cr</b></div>` : ""}
      <div class="kv"><span>Data coverage</span><b>${s.coverage_pct}%</b></div>
      ${s.value_trap_flags?.length ? `<div class="flags">⚠ ${s.value_trap_flags.join("<br>⚠ ")}</div>` : ""}
      ${s.thesis ? `<p class="thesis">${s.thesis}</p>` : ""}
    </article>`).join("") || "<p>No stocks match these filters.</p>";
}

async function load(source, symbols) {
  SOURCE = source;
  $("status").textContent = source === "live" ? "Fetching live data…" : "";
  $("btn-seed").classList.toggle("active", source === "seed");
  $("btn-live").classList.toggle("active", source === "live" && !symbols);
  const url = source === "live"
    ? "/api/stocks?source=live" + (symbols ? "&symbols=" + symbols : "")
    : "/api/stocks?source=seed";
  const data = await (await fetch(url)).json();
  STOCKS = data.stocks || [];
  $("status").textContent = source === "seed"
    ? `Seed data — ${data.as_of} (not live)`
    : `Live fetch done${data.failed?.length ? " · failed: " + data.failed.join(", ") : ""}`;
  const sectors = [...new Set(STOCKS.map(s => s.sector))].sort();
  $("f-sector").innerHTML = '<option value="">All</option>' +
    sectors.map(s => `<option>${s}</option>`).join("");
  $("trap-list").innerHTML = (data.value_traps || [])
    .map(t => `<li><b>${t.name} (${t.symbol})</b> — ${t.reason}</li>`).join("");
  render();
}

async function showDetail(symbol) {
  $("status").textContent = "Loading " + symbol + "…";
  const data = await (await fetch("/api/stock/" + symbol)).json();
  const s = data.stock;
  if (!s) { $("status").textContent = data.error || "No data"; return; }
  $("status").textContent = data.note || "";
  const rows = Object.entries(s.breakdown).map(([k, v]) =>
    `<tr><td>${k.replace("_"," ")}</td><td>${v.points ?? "no data"}</td><td>${v.max}</td></tr>`).join("");
  $("detail-body").innerHTML = `
    <h2>${s.name} (${s.symbol}) — score ${fmt(s.score,0)}/100</h2>
    <p>${techBadge(s.technical)} <span class="badge">${s.data_source || ""}</span></p>
    <p class="thesis"><b>Why it fell:</b> ${s.why_fell || "—"}<br><b>Thesis:</b> ${s.thesis || "—"}</p>
    ${s.value_trap_flags?.length ? `<p class="flags">⚠ ${s.value_trap_flags.join("<br>⚠ ")}</p>` : ""}
    <table><tr><th>Component</th><th>Points</th><th>Max</th></tr>${rows}
    <tr><td>Value-trap penalty</td><td>-${s.flag_penalty}</td><td></td></tr></table>
    <p class="thesis">Coverage ${s.coverage_pct}% of scoring inputs had data.
    Missing components are re-normalised, not scored zero.</p>`;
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
    ctx.fillText("No price history (live fetch unavailable)", 30, 60); return;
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
  // Crossover markers
  for (let i = 200; i < h.closes.length; i++) {
    const p = h.sma50[i-1] - h.sma200[i-1], n = h.sma50[i] - h.sma200[i];
    if ((p <= 0 && n > 0) || (p >= 0 && n < 0)) {
      ctx.beginPath();
      ctx.fillStyle = n > 0 ? "#3fb950" : "#f85149";
      ctx.arc(X(i), Y(h.sma50[i]), 5, 0, 7); ctx.fill();
    }
  }
}

$("detail-close").onclick = () => { $("detail").hidden = true; $("cards").hidden = false; };
$("btn-seed").onclick = () => load("seed");
$("btn-live").onclick = () => load("live");
$("btn-universe").onclick = async () => {
  const u = await (await fetch("/api/universe")).json();
  load("live", u.universe.map(r => r.symbol).join(","));
};
["f-sector","f-fall","f-golden","f-multi","f-sort"].forEach(id =>
  $(id).addEventListener("change", render));
$("btn-add").onclick = async () => {
  const sym = $("add-symbol").value.trim().toUpperCase();
  if (!sym) return;
  await fetch("/api/symbols", {method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({symbol: sym})});
  $("status").textContent = sym + " added — fetching live…";
  load("live");
};
$("btn-alloc").onclick = async () => {
  const amount = $("alloc-amount").value;
  const data = await (await fetch(`/api/allocation?amount=${amount}&source=${SOURCE}`)).json();
  $("alloc-table").innerHTML =
    "<tr><th>Stock</th><th>Sector</th><th>Risk</th><th>Score</th><th>%</th><th>Amount</th><th>Entry</th></tr>" +
    data.allocation.map(r => `<tr><td>${r.name}</td><td>${r.sector}</td><td>${r.risk_bucket}</td>
      <td>${r.score ?? "—"}</td><td>${r.pct}%</td><td>${inr(r.amount)}</td><td>${r.tranches}</td></tr>`).join("");
};
load("seed");
