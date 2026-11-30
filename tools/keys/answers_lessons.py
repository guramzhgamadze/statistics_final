"""Independent keys for the hand-typed lesson exercises (LS.<lesson>.<step>). Runs the other key scripts first."""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import answers as A  # noqa: E402
import answers_mock  # noqa: E402,F401

print("\n--- lesson exercises ---")
K = lambda name, v: A.key("LS." + name, v)  # noqa: E731


def var_n1(d):
    m = sum(d) / len(d)
    ss = sum((x - m) ** 2 for x in d)
    return m, ss, ss / (len(d) - 1)


# d3
K("d3", [8, 4, 2, var_n1([8, 9, 10, 11, 12])[2], var_n1([0, 0, 0, 1, 49])[2]])
m, ss, v = var_n1([5, 7, 10, 5, -3, 0, -1, 5, 7, 6])
K("d3.temp", [m, ss, v, math.sqrt(v)])
# d4
K("d4", [round(100 * 35 / 87, 1), round(100 * 775 / 3567, 1)])
# d5: lecture percentile rule on the anxiety series
ANX = sorted([61, 67, 63, 60, 62, 67, 59, 60, 68, 64, 57, 55, 59, 59, 59, 64, 65, 62, 59, 60])


def pct(p):
    pos = len(ANX) * p / 100
    if abs(pos - round(pos)) < 1e-9:
        k = int(round(pos))
        return (ANX[k - 1] + ANX[k]) / 2
    return ANX[int(pos)]


K("d5", [pct(25), pct(75), pct(75) - pct(25), pct(10), pct(33), 100 * (2 * 20 - 1) / (2 * 20)])
# a13
p1, p2, q1, q2 = 0.2, 0.15, 0.6, 0.7
K("a13", [p1 * p2, (1 - p1) * (1 - p2), p1 * (1 - p2) + (1 - p1) * p2, 1 - (1 - p1) * (1 - p2),
          q1 * (1 - q2) + (1 - q1) * q2, 1 - (1 - q1) * (1 - q2), 1 - 0.5 * 0.4 * 0.3])
# r3 (original steps + ex. 11)
hos = ([1, 2, 3, 4, 5, 6, 7], [0.2, 0.3, 0.2, 0.09, 0.01, 0.1, 0.1])
K("r3", [0.5, 1 / 6, 1 * 0.2 + 2 * 0.5 + 3 * 0.3, -2 * 0.3 + 3 * 0.15 + 5 * 0.3, sum(x * p for x, p in zip(*hos)), 2 * 3 + 1,
         A.rv([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3])["M"]])
# r4 originals
K("r4", [0.25, A.rv([1, 2, 3], [0.2, 0.5, 0.3])["D"], math.sqrt(0.49), 4, 36, 9 * 8.2275])
# r5 originals (distribution f) and table rows
f = ([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3])
g = ([0, 1, 2, 3], [0.1, 0.4, 0.3, 0.2])
K("r5", [A.Fat(*f, 1), A.Fat(*f, 3), A.Fat(*f, 100), A.Fat(*f, 5) - A.Fat(*f, 0), A.Fat(*f, 4) - A.Fat(*f, -1),
         5, A.Fat(*g, 2.5), A.Fat(*g, 1.5)])
# r10 originals
K("r10", [10 * 0.6, 10 * 0.6 * 0.4, 4 * 0.5 * 0.5 ** 3, 5 * 0.25])
# n2, n3
K("n2", [80 - 10, 80 + 10, 50 - 10, 50 + 10, 100 - 95.4, 68.3 / 2, (100 - 95.4) / 2])
K("n3", [(14 - 12) / 4, (83 - 90) / 5, (77 - 82) / 5, 75 - 0.8 * 5])
# n4: table lookups
T = A.TABLE
K("n4", [T[1.56], T[2.0], 0.5 - T[1.3], T[1.0] + T[2.0], 0.5 + T[1.57], T[2.0] - T[1.0], 0.5 - T[1.4], T[2.4] - T[1.4], 0.5 + T[0.5]])
K("n5.ex", [0.5 - T[0.5]])
# n6
K("n6", [A.z_for_area(0.475)[0], A.z_for_area(0.4)[0], A.z_for_area(0.45)[0], 12 + 1.96 * 4, 12 - 2.33 * 4])
# e3, e5
K("e3", [3 / 3, 3 / 7, 0.25 / 3, 0.5 - T[1.6]])
K("e5", [2.58 * 0.5, 104 - 1.96 * 0.5, 104 + 1.96 * 0.5])
# k2 small example, k4 ranks, k5
sm = A.pearson([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])
K("k2", [sm["mx"], sm["my"], sm["sxy"], sm["sxx"], sm["syy"], sm["r"], sm["b"], sm["a"]])
K("k4.ranks", A.ranks([12, 7, 15, 9]))

with open("keys.json", "w", encoding="utf-8") as handle:
    json.dump(A.KEYS, handle, ensure_ascii=False, indent=1, default=str)
print(f"\n{len(A.KEYS)} keys written")
