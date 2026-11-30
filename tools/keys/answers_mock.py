"""Keys for the mock ticket and the ticket-8 η (assumed max). Runs answers.py and answers_extra.py first."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import answers as A  # noqa: E402
import answers_extra  # noqa: E402,F401  (adds ticket-4 keys)

print("\n--- ticket 8 η (assumed max) and mock ticket ---")
A.key("T8.eta.max", A.law([-2, 1, 5, 8], [0.4, 0.2, 0.1, 0.3], lambda x: max(4 * x, 5)))
A.key("M.cv", A.cv([12, 15, 9, 14, 10]))
A.key("M.binom", round(A.at_least(8, 0.35, 7), 8))
A.key("M.only1", round(0.3 * 0.55 + 0.7 * 0.45, 4))
A.key("M.atleast1", round(1 - 0.7 * 0.55, 4))
xs, ps = [-3, 0, 2, 6], [0.1, 0.35, 0.25, 0.3]
A.key("M.rv", A.rv(xs, ps))
A.key("M.F(1.7)", A.Fat(xs, ps, 1.7))
A.key("M.P", A.P_between(xs, ps, -1.2, 4.4))
A.key("M.eta", A.law(xs, ps, lambda x: max(x, 1)))
A.key("M.D(-4)", round(16 * A.rv(xs, ps)["D"], 6))
A.key("M.rs", A.spearman_ranks([4, 1, 6, 8, 2, 10, 3, 7, 5, 9], [3, 2, 5, 9, 1, 8, 6, 7, 4, 10]))
res = A.pearson([10, 12, 15, 18, 20, 21, 23], [30, 33, 35, 40, 41, 46, 48])
res["pred"] = round(res["a"] + res["b"] * 16, 4)
A.key("M.reg", res)
A.key("M.norm", A.normal_between(70, 36, 64, 79))
A.key("M.mid", A.middle(70, 36, 0.86))
A.key("M.ci95", A.ci(52, 81, 36, 1.96))

with open("keys.json", "w", encoding="utf-8") as handle:
    json.dump(A.KEYS, handle, ensure_ascii=False, indent=1, default=str)
print(f"\n{len(A.KEYS)} keys written")
