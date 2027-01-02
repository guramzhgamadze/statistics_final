"""Keys for the problem-book exercises (BK.*), computed by brute-force enumeration.

Runs the whole key chain first (answers -> extra -> mock -> lessons), then adds the BK keys
and rewrites keys.json. Run from tools/keys: python answers_book.py
"""
import json
import os
import sys
from fractions import Fraction as Fr
from itertools import combinations, product

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import answers as A  # noqa: E402
import answers_lessons  # noqa: E402,F401  (adds the lesson keys)
import answers_variants  # noqa: E402,F401  (adds the practice variants)

print("\n--- problem-book exercises ---")


def P(outcomes, cond):
    good = sum(1 for o in outcomes if cond(o))
    return Fr(good, len(outcomes))


def key(name, values):
    A.key("BK." + name, [float(v) for v in values], str([str(v) for v in values]))


# 11: urn with 10 red, 5 white, 4 blue; one ball
urn = ["r"] * 10 + ["w"] * 5 + ["b"] * 4
key("11", [P(urn, lambda c: c == "b"), P(urn, lambda c: c != "r"), P(urn, lambda c: c != "w"), P(urn, lambda c: c in "rw")])
# 12: 3 doctors (d) and 5 candidates (c); committee of 3
people = ["d"] * 3 + ["c"] * 5
com = list(combinations(range(8), 3))
nd = lambda t: sum(people[i] == "d" for i in t)  # noqa: E731
key("12", [P(com, lambda t: nd(t) == k) for k in (3, 2, 1, 0)])
# 13: 4 art (a) and 5 detective books; choose 3
books = ["a"] * 4 + ["x"] * 5
ch = list(combinations(range(9), 3))
na = lambda t: sum(books[i] == "a" for i in t)  # noqa: E731
key("13", [P(ch, lambda t: na(t) == 3), P(ch, lambda t: na(t) == 0), P(ch, lambda t: na(t) in (1, 2)), P(ch, lambda t: na(t) == 1)])
# coins: H = heads (გერბი), T = tails (საფასური)
coins = lambda n: list(product("HT", repeat=n))  # noqa: E731
h = lambda o: o.count("H")  # noqa: E731
c3, c4, c5, c6 = coins(3), coins(4), coins(5), coins(6)
key("14", [P(c3, lambda o: h(o) % 2 == 1), P(c3, lambda o: h(o) % 2 == 0), P(c3, lambda o: h(o) == 0), P(c3, lambda o: h(o) >= 2)])
key("15", [P(c4, lambda o: h(o) % 2 == 1), P(c4, lambda o: h(o) % 2 == 0), P(c4, lambda o: h(o) >= 2), P(c4, lambda o: h(o) >= 1)])
t = lambda o: o.count("T")  # noqa: E731
key("16", [P(c6, lambda o: t(o) >= 3), P(c6, lambda o: t(o) >= 2), P(c6, lambda o: t(o) >= 1), P(c6, lambda o: t(o) == 0)])
key("17", [P(c5, lambda o: h(o) % 2 == 1 and t(o) % 2 == 0), P(c5, lambda o: h(o) % 2 == 1),
           P(c5, lambda o: h(o) % 2 == 0), P(c5, lambda o: h(o) % 2 == 0 and t(o) % 2 == 1)])
key("18", [P(c5, lambda o: h(o) >= 3), P(c5, lambda o: h(o) >= 4), P(c5, lambda o: h(o) in (1, 2)),
           P(c5, lambda o: h(o) in (1, 4)), P(c5, lambda o: h(o) in (2, 3))])
# a18, warm-up: exactly two heads in five tosses
A.key("A18.two5", [float(sum(h(o) == 2 for o in c5)), float(P(c5, lambda o: h(o) == 2))], "outcomes, probability")
# the lecturer's sample (January 2027): percentiles, laws of a maximum and a minimum
def percentile(data, p):
    """lecture 2: the smallest place covering p% of the data; exactly p% -> mean with the next value"""
    row = sorted(data)
    low = next(x for i, x in enumerate(row, 1) if Fr(i, len(row)) >= Fr(p, 100))
    high = next(x for i, x in enumerate(row, 1) if Fr(i, len(row)) > Fr(p, 100))
    return (low + high) / 2


TEMPERATURES = [5, 7, 10, 5, -3, 0, -1, 5, 7, 6]
A.key("T25.pct", [percentile(TEMPERATURES, 25), percentile(TEMPERATURES, 70)], "25th and 70th")
A.key("M.pct", [percentile([12, 15, 9, 14, 10], 40)], "40th")
XI = ([-1, 1, 4, 9], [0.15, 0.25, 0.45, 0.15])
A.key("T25.max", A.law(*XI, lambda x: max(2 * x, 5)))
A.key("T25.min", A.law(*XI, lambda x: min(3 * x, 10)))
# dice
d2 = list(product(range(1, 7), repeat=2))
d3 = list(product(range(1, 7), repeat=3))
key("19.sums", [P(d2, lambda o, s=s: sum(o) == s) for s in range(2, 13)])
# 20: „ორჯერ განსხვავდებიან“ = one score is twice the other (not a difference of 2)
key("20", [P(d2, lambda o: o[0] == 2 * o[1] or o[1] == 2 * o[0])])
key("21", [P(d2, lambda o, f=f: f in o) for f in range(1, 7)])
key("27", [P(d3, lambda o, f=f: f in o) for f in range(2, 7)])
s2 = lambda s: P(d2, lambda o: sum(o) == s)  # noqa: E731
s3 = lambda s: P(d3, lambda o: sum(o) == s)  # noqa: E731
key("28", [s2(5), s3(5), s2(5) - s3(5), s2(6), s3(6), s2(6) - s3(6), s2(11), s3(11), s3(11) - s2(11)])
# 29 with our value p = 0.3 (P(A) = P(B) = 0.5)
pa, pb, pab = Fr(1, 2), Fr(1, 2), Fr(3, 10)
key("29", [pa - pab, (pa + pb - pab) - pab, 1 - (pa + pb - pab)])
# 30: total survival 0.993 = 0.15 * 0.987 + 0.85 * x
key("30", [(Fr("0.993") - Fr("0.15") * Fr("0.987")) / Fr("0.85")])
# 23: urn 1: 4 white 3 black; urn 2: 3 white 5 black; move one ball from 1 to 2, then draw from 2
paths = []
for moved, wm in (("w", Fr(4, 7)), ("b", Fr(3, 7))):
    w2, b2 = 3 + (moved == "w"), 5 + (moved == "b")
    paths.append((moved, "w", wm * Fr(w2, 9)))
    paths.append((moved, "b", wm * Fr(b2, 9)))
pb2 = sum(p for m, d, p in paths if d == "b")
pw2 = sum(p for m, d, p in paths if d == "w")
pww = sum(p for m, d, p in paths if m == "w" and d == "w")
key("23", [pb2, pww / pw2])
# 25: 5 black and 3 red, three draws with replacement (the book's "white" read as red)
draws = list(product(["k"] * 5 + ["r"] * 3, repeat=3))
key("25", [P(draws, lambda o: o.count("r") == 3), P(draws, lambda o: len(set(o)) == 1),
           P(draws, lambda o: o.count("r") == 1), P(draws, lambda o: len(set(o)) == 2)])

# part II, new exercises of 2026-11-30 (lecture table, example 5: rows D E F, columns A B C)
print("\n--- part II, new exercises ---")
TABLE = {"D": {"A": 20, "B": 32, "C": 18}, "E": {"A": 12, "B": 28, "C": 40}, "F": {"A": 8, "B": 20, "C": 22}}
people = [(row, col) for row, cols in TABLE.items() for col, n in cols.items() for _ in range(n)]
assert len(people) == 200
in_d_or_a = sum(1 for row, col in people if row == "D" or col == "A")
A.key("P2.ops", [float(P(people, lambda p: p[1] == "B")), float(P(people, lambda p: p == ("F", "B"))), float(in_d_or_a)],
      "P(B), P(B and F), count of D or A")
A.key("P2.coins4", [float(len(coins(4)))], "four coins: outcomes")

# a17, new exercises of 2026-12-05: every outcome enumerated
print("\n--- a17, counting exercises ---")
from itertools import permutations  # noqa: E402


def key17(name, values):
    A.key("A17." + name, [float(v) for v in values], str([str(v) for v in values]))


urn = ["w"] * 5 + ["k"] * 3
pairs = list(permutations(range(8), 2))  # ordered, without replacement
c = lambda i: urn[i]  # noqa: E731
key17("draw", [P(pairs, lambda t: c(t[0]) == "w" and c(t[1]) == "k"), P(pairs, lambda t: c(t[0]) == "w" and c(t[1]) == "w"),
               P(pairs, lambda t: c(t[0]) != c(t[1]))])
two = list(combinations(range(25), 2))  # tickets 0..19 learned
kn = lambda t: sum(i < 20 for i in t)  # noqa: E731
key17("tickets", [P(two, lambda t: kn(t) == 2), P(two, lambda t: kn(t) == 1), P(two, lambda t: kn(t) == 0)])
three = list(combinations(range(20), 3))  # parts 0..3 defective
nd = lambda t: sum(i < 4 for i in t)  # noqa: E731
key17("parts", [P(three, lambda t: nd(t) == 0), P(three, lambda t: nd(t) == 1), P(three, lambda t: nd(t) >= 2)])
four = list(combinations(range(12), 4))  # students 0..6 girls, 7..11 boys
ng = lambda t: sum(i < 7 for i in t)  # noqa: E731
key17("group", [P(four, lambda t: ng(t) == 2), P(four, lambda t: ng(t) == 4), P(four, lambda t: 4 - ng(t) >= 3)])
seats = list(permutations(range(5)))  # seats[j] = person on seat j; Nino = 0, Giorgi = 1
key17("seats", [P(seats, lambda t: t[0] == 0), P(seats, lambda t: abs(t.index(0) - t.index(1)) == 1)])
key17("code", [P(list(product(range(10), repeat=3)), lambda t: len(set(t)) == 3)])
key17("days", [P(list(product(range(7), repeat=3)), lambda t: len(set(t)) == 3)])

with open("keys.json", "w", encoding="utf-8") as handle:
    json.dump(A.KEYS, handle, ensure_ascii=False, indent=1, default=str)
print(f"\n{len(A.KEYS)} keys written")
