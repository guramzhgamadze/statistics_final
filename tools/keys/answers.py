"""Independent answer key for the statistics final: lecture examples and past tickets.

Everything is computed from the raw numbers; the HTML content is later checked against
the JSON this script writes (keys.json). Normal probabilities use the lecture's
4-decimal table P(0 <= Z <= z) with z rounded to 2 decimals, as a student would.
"""
import json
import math
import sys
from fractions import Fraction
from itertools import accumulate

sys.stdout.reconfigure(encoding="utf-8")
KEYS = {}


def key(name, value, note=""):
    KEYS[name] = value
    print(f"{name:28s} = {value!r:>24}  {note}")


# ---------- normal table as printed in lecture 6 (0.00 .. 3.09) ----------
def phi0(z):
    return 0.5 * math.erf(z / math.sqrt(2))


TABLE = {round(i / 100, 2): round(phi0(i / 100), 4) for i in range(0, 310)}


def table(z):
    z = round(abs(z), 2)
    return TABLE[z] if z <= 3.09 else 0.5


def z_for_area(area):
    """z with table value nearest to area; equal distance -> mean of the two (lecture ex. 4)."""
    best = min(TABLE.items(), key=lambda kv: (abs(kv[1] - area), kv[0]))
    ties = [z for z, v in TABLE.items() if abs(abs(v - area) - abs(best[1] - area)) < 1e-12]
    return round(sum(ties) / len(ties), 3), ties


# spot checks against the printed table (lecture 6, p. 6 and the examples)
for z, v in [(1.56, 0.4406), (2.0, 0.4772), (1.3, 0.4032), (1.0, 0.3413), (1.57, 0.4418),
             (0.5, 0.1915), (0.67, 0.2486), (0.68, 0.2517), (1.96, 0.4750), (2.33, 0.4901),
             (2.58, 0.4951), (2.57, 0.4949), (1.64, 0.4495), (1.65, 0.4505), (3.09, 0.4990)]:
    assert TABLE[z] == v, (z, TABLE[z], v)
print("normal table: 15 printed values match")


def normal_between(mu, var, a, b):
    s = math.sqrt(var)
    za, zb = round((a - mu) / s, 2), round((b - mu) / s, 2)
    pa = math.copysign(table(za), za)
    pb = math.copysign(table(zb), zb)
    return za, zb, round(pb - pa, 4)


def middle(mu, var, share):
    s = math.sqrt(var)
    z, ties = z_for_area(share / 2)
    return z, ties, round(mu - z * s, 4), round(mu + z * s, 4)


# ---------- descriptive ----------
def cv(data):
    n = len(data)
    mean = sum(data) / n
    ss = sum((x - mean) ** 2 for x in data)
    s1 = math.sqrt(ss / (n - 1))
    s0 = math.sqrt(ss / n)
    return mean, ss, s1, round(100 * s1 / mean, 2), round(100 * s0 / mean, 2)


# ---------- discrete random variable ----------
def rv(xs, ps):
    assert abs(sum(ps) - 1) < 1e-9, ps
    F = [round(v, 4) for v in accumulate(ps)]
    m = sum(x * p for x, p in zip(xs, ps))
    m2 = sum(x * x * p for x, p in zip(xs, ps))
    d = m2 - m * m
    top = max(ps)
    modes = [x for x, p in zip(xs, ps) if abs(p - top) < 1e-12]
    med = next(x for x, f in zip(xs, F) if f >= 0.5 - 1e-12)
    exact_half = any(abs(f - 0.5) < 1e-12 for f in F)
    return dict(F=F, M=round(m, 4), M2=round(m2, 4), D=round(d, 6), modes=modes,
                median=med, median_tie=exact_half)


def Fat(xs, ps, x):
    return round(sum(p for v, p in zip(xs, ps) if v <= x), 4)


def P_between(xs, ps, a, b, left_closed=True, right_closed=False):
    total = 0
    for v, p in zip(xs, ps):
        ok_left = v >= a if left_closed else v > a
        ok_right = v <= b if right_closed else v < b
        if ok_left and ok_right:
            total += p
    return round(total, 4)


def law(xs, ps, f):
    out = {}
    for x, p in zip(xs, ps):
        y = f(x)
        out[y] = round(out.get(y, 0) + p, 4)
    return sorted(out.items())


# ---------- binomial ----------
def at_least(n, p, k):
    return sum(math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))


# ---------- correlation, regression ----------
def pearson(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sxx = sum((a - mx) ** 2 for a in x)
    syy = sum((b - my) ** 2 for b in y)
    r = sxy / math.sqrt(sxx * syy)
    b = sxy / sxx
    a = my - b * mx
    return dict(mx=mx, my=my, sxy=round(sxy, 6), sxx=round(sxx, 6), syy=round(syy, 6),
                r=round(r, 4), b=round(b, 6), a=round(a, 6))


def spearman_ranks(rx, ry):
    n = len(rx)
    d2 = sum((a - b) ** 2 for a, b in zip(rx, ry))
    return d2, round(1 - 6 * d2 / (n * (n * n - 1)), 4)


def ranks(values):
    """average ranks for ties"""
    order = sorted(values)
    out = []
    for v in values:
        first = order.index(v) + 1
        count = order.count(v)
        out.append(first + (count - 1) / 2)
    return out


def ci(mean, var, n, z):
    se = math.sqrt(var) / math.sqrt(n)
    return round(se, 6), round(z * se, 6), round(mean - z * se, 4), round(mean + z * se, 4)


print("\n--- lecture examples ---")
key("L3.cv.cars", round(100 * 35 / 87, 1))
key("L3.cv.money", round(100 * 775 / 3567, 1))
key("L3.S.anxiety", round(math.sqrt(231 / 19), 4), "lecture prints 3.48")
key("L2.pr63.grouped", round((13 + (63 - 62.5) / 3 * 4) / 20 * 100, 2))
ex11 = rv([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3])
key("L5.ex11", ex11)
key("L5.ex11.F2.5", Fat([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3], 2.5))
key("L5.ex11.P", P_between([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3], -1.7, 4.2))
key("L5.ex11.Y", law([-2, 0, 3, 5], [0.3, 0.25, 0.15, 0.3], lambda x: 1 - 3 * x))
key("L5.ex11.D-3X", round(9 * ex11["D"], 6))
otit = rv([0, 1, 2, 3, 4, 5, 6], [0.129, 0.264, 0.271, 0.185, 0.095, 0.039, 0.017])
key("L5.ex7.otit", otit)
key("L6.ex3", normal_between(12, 16, 14, 1e9)[0])
key("L7.ex2", ci(23.2, 4, 25, 1.96))
key("L7.ex3", ci(104, 25, 100, 2.58))
l8 = pearson([4, 8, 8, 10, 13, 16, 20, 23, 28, 30, 33, 35, 38, 42],
             [8, 10, 32, 35, 37, 47, 47, 55, 60, 60, 80, 70, 70, 75])
key("L8.ex1", l8)
key("L8.ex1.pred25.lecture", round(1.7 * 25 + 11.64, 2))
age = [18, 20, 23, 19, 27, 32, 21, 26, 24, 22]
rt = [0.75, 1.0, 1.05, 0.5, 0.9, 1.1, 1.5, 0.8, 1.8, 1.6]
key("L8.tab2", spearman_ranks(ranks(age), ranks(rt)))
ex2 = pearson([1, 2, 3, 4], [1.5, 3.4, 3.7, 5.4])
key("L8.ex2.ls", ex2)
for name, (a0, b0) in {"A": (0.5, 1.2), "B": (1, 1), "C": (3.5, 0)}.items():
    res = [round(y - (a0 + b0 * x), 2) for x, y in zip([1, 2, 3, 4], [1.5, 3.4, 3.7, 5.4])]
    key(f"L8.ex2.{name}", (res, round(sum(r * r for r in res), 2)))
anger = [12, 30, 36, 40, 45, 57, 62, 67, 71, 78, 93, 94, 100, 105]
aggr = [3.3, 3.2, 3.4, 3.0, 2.8, 2.9, 2.7, 2.6, 2.5, 2.6, 2.2, 2.0, 2.3, 2.1]
key("L8.ex3.with2.3", pearson(anger, aggr), "MINITAB: 3.62090, -0.01471")

print("\n--- tickets ---")
# CV
key("T25.cv", cv([5, 7, 10, 5, -3, 0, -1, 5, 7, 6]))
key("TJan24.cv", cv([3, 7, 10, 5, -3, 0, -1, 5, 7, 2]))
for t, c, f in [("T6", [25, 17, 24, 20, 16], [40, 55, 36, 87, 79]),
                ("T2", [22, 17, 24, 20, 18], [48, 55, 36, 87, 75]),
                ("T8", [20, 17, 24, 20, 15], [45, 55, 36, 87, 77])]:
    key(f"{t}.cvC", cv(c))
    key(f"{t}.cvF", cv(f))
# binomial
key("T25.binom", round(at_least(10, 0.28, 9), 8))
key("TJan24.binom", round(at_least(6, 0.73, 5), 6))
key("TG.binom", round(at_least(6, 0.8, 5), 6))
# independent events
key("TJan24.only1", round(0.2 * 0.85 + 0.8 * 0.15, 4))
key("TJan24.atleast1", round(1 - 0.8 * 0.85, 4))
key("TG.only1", round(0.6 * 0.3 + 0.4 * 0.7, 4))
# random variables
tickets_rv = {
    "T25": ([-1, 1, 4, 9], [0.15, 0.25, 0.45, 0.15]),
    "T6": ([-5, -2, 0, 4], [0.2, 0.25, 0.15, 0.4]),
    "T2": ([-1, 1, 4, 7], [0.2, 0.25, 0.15, 0.4]),
    "T8": ([-2, 1, 5, 8], [0.4, 0.2, 0.1, 0.3]),
    "TG": ([-5, 1, 3, 6], [0.3, 0.2, 0.27, 0.23]),
}
for t, (xs, ps) in tickets_rv.items():
    key(f"{t}.rv", rv(xs, ps))
key("T25.F(-2.93)", Fat(*tickets_rv["T25"], -2.93))
key("T25.P", P_between(*tickets_rv["T25"], -2.63, 3.26))
key("T25.eta", law(*tickets_rv["T25"], lambda x: 7 - 8 * x))
key("T25.D(-9)", round(81 * rv(*tickets_rv["T25"])["D"], 6))
key("T6.F(2.36)", Fat(*tickets_rv["T6"], 2.36))
key("T6.eta", law(*tickets_rv["T6"], lambda x: max(x, -1)))
key("T6.P", P_between(*tickets_rv["T6"], -1.48, 2.33))
key("T6.D(-8)", round(64 * rv(*tickets_rv["T6"])["D"], 6))
key("T2.F(3.24)", Fat(*tickets_rv["T2"], 3.24))
key("T2.eta", law(*tickets_rv["T2"], lambda x: max(2 * x, 3)))
key("T2.P", P_between(*tickets_rv["T2"], -2, 3.7))
key("T2.D(-2)", round(4 * rv(*tickets_rv["T2"])["D"], 6))
key("TJan24.P", P_between(*tickets_rv["T2"], -0.3, 5.4, left_closed=False, right_closed=True))
key("T8.F(1.24)", Fat(*tickets_rv["T8"], 1.24))
key("T8.P", P_between(*tickets_rv["T8"], -1.49, 3.67))
key("T8.D(-6)", round(36 * rv(*tickets_rv["T8"])["D"], 6))
key("TG.F(-3.24)", Fat(*tickets_rv["TG"], -3.24))
key("TG.Y", law(*tickets_rv["TG"], lambda x: min(2 * x, 3)))
key("TG.P", P_between(*tickets_rv["TG"], -2.6, 4.8))
key("TG.D(-3X+4)", round(9 * rv(*tickets_rv["TG"])["D"], 6))
# Spearman with given ranks
key("T25.rs", spearman_ranks([3, 6, 2, 9, 10, 1, 7, 8, 4, 5], [2, 1, 4, 10, 6, 8, 7, 5, 9, 3]))
key("T6.rs", spearman_ranks([9, 6, 2, 3, 5, 1, 7, 8, 4, 10], [7, 1, 4, 10, 6, 8, 2, 5, 9, 3]))
key("T2.rs", spearman_ranks([3, 6, 2, 9, 10, 1, 7, 8, 4, 5], [1, 7, 3, 10, 6, 8, 2, 5, 9, 4]))
key("T8.rs", spearman_ranks([2, 6, 3, 9, 5, 1, 7, 8, 4, 10], [6, 4, 3, 10, 1, 8, 2, 5, 9, 7]))
# Pearson and regression
reg = {
    "T25": ([16, 17, 18, 12, 20, 12, 12, 18, 20, 25], [34, 25, 25, 23, 24, 35, 23, 25, 29, 30], 23),
    "T6": ([11, 17, 18, 12, 20, 12, 12, 18, 20, 28], [21, 25, 25, 23, 24, 35, 23, 25, 29, 32], 24),
    "T2": ([15, 17, 18, 12, 20, 12, 12, 18, 20, 22], [23, 25, 25, 23, 24, 35, 23, 25, 29, 33], 17),
    "T8": ([10, 17, 18, 12, 20, 12, 12, 18, 20, 28], [30, 25, 25, 23, 24, 35, 23, 25, 29, 26], 16),
}
for t, (x, y, x0) in reg.items():
    res = pearson(x, y)
    res["pred"] = round(res["a"] + res["b"] * x0, 4)
    key(f"{t}.reg", res)
# normal
key("T25.norm", normal_between(90, 25, 78, 83))
key("T25.mid", middle(90, 25, 0.89))
key("T6.norm", normal_between(82, 25, 77, 83))
key("T6.mid", middle(82, 25, 0.91))
key("T2.norm", normal_between(80, 25, 74, 83))
key("T2.mid", middle(80, 25, 0.63))
key("T8.norm", normal_between(83, 25, 75, 85))
key("T8.mid", middle(83, 25, 0.79))
key("TJan24.norm", normal_between(80, 25, 74, 76))
key("TJan24.mid", middle(80, 25, 0.63))
key("T24_4.norm", normal_between(75, 25, 71, 73))
key("T24_4.mid", middle(75, 25, 0.81))
# confidence intervals
for name, share in [("90", 0.90), ("95", 0.95), ("96", 0.96), ("99", 0.99)]:
    key(f"z{name}", z_for_area(share / 2))
key("T6.ci99", ci(6.2, 9, 9, 2.58))
key("T2.ci95", ci(7, 9, 25, 1.96))
key("T8.ci95", ci(6.3, 4, 9, 1.96))
key("T24_4.ci90", ci(5, 16, 16, 1.645))
key("TJan24.ci96", ci(7.5, 9, 49, 2.05))

with open("keys.json", "w", encoding="utf-8") as handle:
    json.dump(KEYS, handle, ensure_ascii=False, indent=1, default=str)
with open("ztable.json", "w", encoding="utf-8") as handle:
    json.dump({f"{z:.2f}": v for z, v in TABLE.items()}, handle)
print(f"\n{len(KEYS)} keys written")
