# Scoring methodology

The score (0–100) estimates recovery probability vs risk for a stock in
retracement. It is a transparent heuristic, not a prediction.

## Components (weights)

1. **Retracement (20)** — % below 52-week high. Sweet spot 20–45%.
   <10% earns little (no retracement); >60% is penalised (structural
   damage is more likely than a bargain).
2. **Valuation (20)** — P/E vs reference P/E (own 5-year average or sector
   median, whichever the data provides). Ratio <1 earns most; P/E above
   reference earns little. Without a reference, absolute bands are used
   (sector-blind fallback, noted as such).
3. **Quality (25)** — average of ROE (full marks at 30%), ROCE (30%),
   debt/equity (full marks <0.3; regulated utilities exempt from the
   value-trap debt flag), operating margin (full marks at 30%).
4. **Growth (15)** — latest sales growth and profit growth, scaled so
   flat = ~0.2–0.3 and +40%/+50% ≈ full marks.
5. **Order book (10)** — order-book-to-sales ratio, full marks at 4x.
   Only scored where order-book data exists (capital goods, defence,
   infra, cables, renewables). Missing = neutral-low, not zero.
6. **Technical (10)** — golden crossover state from daily closes:
   golden cross (≤30 days) 1.0, 50DMA above 200DMA 0.8, approaching
   golden cross (within 2% below and rising) 0.65, below 0.35,
   approaching death cross 0.25, death cross 0.1.

## Missing data

Components without data earn a neutral-low 35% of their weight rather
than being re-normalised away — otherwise a stock with almost no data
(only a cheap P/E, say) would outrank fully-documented quality names.
Each stock shows **coverage %** — how much of the scoring input existed.

## Value-trap flags (−5 each, max −15)

- Profit growth < 0% (worse below −20%)
- Sales growth < 0%
- P/E > 1.15× reference despite the fall
- Debt/equity > 1.5 (non-regulated)
- Promoter pledge > 5%
- ROE < 10%

## Risk buckets and allocation caps

- **core** (score ≥65 and market cap ≥ ₹50,000cr when known): max 10%
- **mid** (score ≥55): max 7%
- **high** (multibagger candidates, flagged stocks, low score): max 4%
- Sector cap 25%, cash reserve 15% for confirming results / deeper falls.
- Entry guidance: 3–4 staggered tranches over 3–6 months; add on P/E
  compression or confirming quarterly results, not on price fall alone.

## Golden crossover definition

50-day simple moving average of daily closes crossing above the 200-day
SMA = golden cross (bullish trend change); crossing below = death cross.
The engine also reports distance % between the DMAs and days since the
last cross. Needs ≥200 daily closes, else "insufficient data".
