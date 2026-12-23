import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import screener
from seed_data import SEED


class TestRetracement(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(screener.retracement_pct(80, 100), 20.0)

    def test_at_high(self):
        self.assertEqual(screener.retracement_pct(100, 100), 0.0)

    def test_missing(self):
        self.assertIsNone(screener.retracement_pct(None, 100))
        self.assertIsNone(screener.retracement_pct(50, None))


class TestGoldenCrossover(unittest.TestCase):
    def test_insufficient_data(self):
        r = screener.golden_crossover([100.0] * 100)
        self.assertEqual(r["status"], "insufficient_data")

    def test_golden_cross_detected(self):
        # Long decline then strong rise: 50DMA must cross above 200DMA.
        closes = [200 - i * 0.3 for i in range(260)] + [122 + i * 1.2 for i in range(90)]
        r = screener.golden_crossover(closes)
        self.assertEqual(r["last_cross_type"], "golden")
        self.assertGreater(r["distance_pct"], 0)
        self.assertIn(r["status"], ("golden_cross", "above"))

    def test_death_cross_detected(self):
        closes = [100 + i * 0.4 for i in range(260)] + [204 - i * 1.4 for i in range(90)]
        r = screener.golden_crossover(closes)
        self.assertEqual(r["last_cross_type"], "death")
        self.assertLess(r["distance_pct"], 0)

    def test_flat_series(self):
        r = screener.golden_crossover([100.0] * 300)
        self.assertEqual(r["distance_pct"], 0.0)
        self.assertIsNone(r["last_cross_type"])


class TestScoring(unittest.TestCase):
    def test_quality_stock_scores_high(self):
        s = dict(price=700, high_52w=1000, pe=15, pe_reference=25, roe_pct=28,
                 roce_pct=30, debt_equity=0.1, opm_pct=25,
                 sales_growth_pct=20, profit_growth_pct=25,
                 order_book_to_sales=3.0,
                 technical={"status": "golden_cross"})
        r = screener.score_stock(s)
        self.assertGreater(r["score"], 75)
        self.assertEqual(r["coverage_pct"], 100)
        self.assertEqual(r["value_trap_flags"], [])

    def test_value_trap_penalised(self):
        s = dict(price=400, high_52w=1000, pe=60, pe_reference=40, roe_pct=6,
                 debt_equity=2.5, sales_growth_pct=-5, profit_growth_pct=-40,
                 promoter_pledge_pct=20)
        r = screener.score_stock(s)
        self.assertGreaterEqual(len(r["value_trap_flags"]), 4)
        self.assertLess(r["score"], 40)

    def test_missing_data_not_inflated(self):
        # Only retracement known: score must stay modest, coverage low.
        r = screener.score_stock(dict(price=800, high_52w=1000))
        self.assertLess(r["coverage_pct"], 100)
        self.assertLess(r["score"], 55)

    def test_seed_all_score(self):
        for s in SEED:
            r = screener.score_stock(s)
            self.assertGreaterEqual(r["score"], 0, s["symbol"])
            self.assertLessEqual(r["score"], 100, s["symbol"])


class TestAllocation(unittest.TestCase):
    def test_caps_respected(self):
        ranked = []
        for s in SEED:
            scored = screener.score_stock(s)
            row = dict(s, score=scored["score"])
            row["risk_bucket"] = screener.risk_bucket(s, scored)
            ranked.append(row)
        ranked.sort(key=lambda x: -x["score"])
        rows = screener.allocate(500000, ranked)
        total = sum(r["amount"] for r in rows)
        self.assertLessEqual(total, 500000)
        self.assertGreater(total, 450000)
        for r in rows:
            if r["symbol"] != "CASH":
                self.assertLessEqual(r["pct"], 10.0, r["symbol"])
        sector = {}
        for r in rows:
            if r["symbol"] != "CASH":
                sector[r["sector"]] = sector.get(r["sector"], 0) + r["pct"]
        for sec, pct in sector.items():
            self.assertLessEqual(pct, 25.1, sec)


if __name__ == "__main__":
    unittest.main()
