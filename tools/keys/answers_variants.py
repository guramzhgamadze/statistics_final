"""Keys of the four practice variants (V1–V4). The numbers are typed here again, not read from the page."""
import answers as A

print("\n--- practice variants ---")


def percentile(data, p):
    """lecture 2, without the n·p/100 rule: the smallest value that covers p% of the data;
    if it covers exactly p%, the mean with the next value"""
    row = sorted(data)
    low = next(x for i, x in enumerate(row, 1) if 100 * i >= p * len(row))
    high = next(x for i, x in enumerate(row, 1) if 100 * i > p * len(row))
    return (low + high) / 2


def variant(no, data, ps, binom, rv, ranks, reg, norm):
    name = f"V{no}."
    A.key(name + "cv", A.cv(data))
    A.key(name + "pct", [percentile(data, p) for p in ps])
    A.key(name + "binom", round(A.at_least(*binom), 8))
    xs, prob, at, between, eta, square = rv
    A.key(name + "rv", A.rv(xs, prob))
    A.key(name + "F", A.Fat(xs, prob, at))
    A.key(name + "P", A.P_between(xs, prob, *between))
    A.key(name + "eta", A.law(xs, prob, eta))
    A.key(name + "D", round(square * A.rv(xs, prob)["D"], 6))
    A.key(name + "rs", A.spearman_ranks(*ranks))
    x, y, x0 = reg
    res = A.pearson(x, y)
    res["pred"] = round(res["a"] + res["b"] * x0, 4)
    A.key(name + "reg", res)
    mean, variance, low, high, middle = norm
    A.key(name + "norm", A.normal_between(mean, variance, low, high))
    A.key(name + "mid", A.middle(mean, variance, middle))


variant(
    1, [-2, 4, 6, 3, 4, 4, 1, 6, -1, 5], (30, 75), (6, 0.4, 5),
    ([-3, 0, 2, 5], [0.2, 0.3, 0.35, 0.15], 1.4, (-1.7, 5), lambda x: max(2 * x, 3), 16),
    ([5, 8, 3, 2, 4, 7, 10, 1, 6, 9], [6, 7, 5, 2, 3, 10, 8, 1, 4, 9]),
    ([22, 18, 15, 15, 13, 24, 23, 17, 18, 25], [27, 23, 28, 26, 28, 30, 29, 25, 30, 34], 21),
    (75, 36, 66, 81, 0.80),
)
variant(
    2, [5, 4, 9, 7, 16, 12, 14, 5], (50, 80), (8, 1 - 0.24, 7),
    ([-4, -1, 3, 6], [0.4, 0.2, 0.1, 0.3], -2.5, (-4, 3, False, True), lambda x: min(2 * x, 5), 9),
    ([1, 2, 6, 9, 3, 8, 5, 4, 7, 10], [6, 7, 4, 1, 9, 10, 8, 5, 3, 2]),
    ([3, 7, 6, 4, 7, 3, 8, 2], [30, 24, 27, 31, 28, 32, 21, 31], 6),
    (60, 16, 63, 68, 0.94),
)
variant(
    3, [28, 24, 26, 15, 19, 12, 29, 16, 15, 20, 17, 7], (10, 75), (7, 0.8, 6),
    ([-2, 1, 4, 8], [0.3, 0.2, 0.15, 0.35], 9.5, (1, 8), lambda x: 5 - 3 * x, 4),
    ([7, 9, 6, 1, 10, 8, 2, 3, 4, 5], [7, 10, 1, 4, 6, 3, 8, 2, 9, 5]),
    ([9, 11, 6, 8, 11, 5, 16, 14], [25, 28, 23, 22, 23, 16, 34, 29], 12),
    (100, 225, 85, 94, 0.72),
)
variant(
    4, [6, 12, 9, 9, 7, 4, 8, 10, 7], (40, 85), (6, 1 / 4, 4),
    ([-5, -1, 2, 4], [0.1, 0.35, 0.15, 0.4], 2, (-1, 2, True, True), lambda x: max(3 * x, 1), 25),
    ([7, 10, 8, 3, 4, 9, 1, 6, 5, 2], [5, 1, 6, 10, 7, 3, 8, 2, 4, 9]),
    ([17, 22, 15, 13, 11, 13, 19, 21, 24, 25], [33, 22, 30, 28, 33, 27, 21, 24, 30, 32], 20),
    (50, 100, 44, 62, 0.92),
)
