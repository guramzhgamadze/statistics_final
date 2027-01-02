"""Extra keys: ticket 4 (2023-24) and our own mock ticket. Runs answers.py first."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import answers as A  # noqa: E402  (prints the main key list)

print("\n--- ticket 4 (2023-24) ---")
A.key("T4.cv", A.cv([5, 7, 10, 5, -3, 0, -1, 5, 7, 6]))
A.key("T4.miss", round(A.at_least(6, 0.82, 5), 6))
A.key("T4.ci90", A.ci(5, 16, 16, 1.645))
xs, ps = [-5, 3, 5, 9], [0.2, 0.25, 0.15, 0.4]
A.key("T4.rv", A.rv(xs, ps))
A.key("T4.F(-3.73)", A.Fat(xs, ps, -3.73))
A.key("T4.P", A.P_between(xs, ps, -2.6, 8.2))
A.key("T4.eta", A.law(xs, ps, lambda x: 5 - 2 * x))
A.key("T4.D(-5)", round(25 * A.rv(xs, ps)["D"], 6))
A.key("T4.rs", A.spearman_ranks([3, 6, 2, 9, 10, 1, 7, 8, 4, 5], [1, 7, 3, 10, 6, 8, 2, 5, 9, 4]))
res = A.pearson([15, 17, 18, 12, 20, 12, 12, 18, 20, 23], [22, 25, 25, 23, 24, 35, 23, 25, 29, 33])
res["pred"] = round(res["a"] + res["b"] * 14, 4)
A.key("T4.reg", res)
A.key("T4.norm", A.normal_between(75, 25, 71, 73))
A.key("T4.mid", A.middle(75, 25, 0.81))

print("\n--- ticket 6 (2023-24) ---")
A.key("T64.cv", A.cv([4, 7, 10, 5, -3, 0, -1, 5, 7, 3]))
A.key("T64.miss", round(A.at_least(5, 1 - 0.22, 4), 6))
A.key("T64.ci89", A.ci(6.2, 9, 9, A.z_for_area(0.89 / 2)[0]))
xs, ps = [-7, -2, 0, 3], [0.2, 0.25, 0.15, 0.4]
A.key("T64.rv", A.rv(xs, ps))
A.key("T64.F(-5.11)", A.Fat(xs, ps, -5.11))
A.key("T64.P", A.P_between(xs, ps, -1.48, 2.33))
A.key("T64.eta", A.law(xs, ps, lambda x: 2 - 4 * x))
A.key("T64.D(-8)", round(64 * A.rv(xs, ps)["D"], 6))
A.key("T64.rs", A.spearman_ranks([9, 6, 2, 3, 5, 1, 7, 8, 4, 10], [7, 1, 4, 10, 6, 8, 2, 5, 9, 3]))
res = A.pearson([11, 17, 18, 12, 20, 12, 12, 18, 20, 28], [21, 25, 25, 23, 24, 35, 23, 25, 29, 32])
res["pred"] = round(res["a"] + res["b"] * 24, 4)
A.key("T64.reg", res)
A.key("T64.norm", A.normal_between(82, 25, 77, 80))
A.key("T64.mid", A.middle(82, 25, 0.91))

with open("keys.json", "w", encoding="utf-8") as handle:
    json.dump(A.KEYS, handle, ensure_ascii=False, indent=1, default=str)
print(f"\n{len(A.KEYS)} keys written")
