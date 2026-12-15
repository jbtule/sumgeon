// The Balance Hall's problems (DESIGN.md §4): comparing (Chompers) and balancing equations (the
// Equal Twins), in 1st grade's band (learn.js BANDS.first); and the kindergarten "which is more?"
// that Chompers asks in the Counting Cellar. No DOM: runs in Node.
//
// A compare fact: { op: "○", l: "3 + 4", r: "8", sym: "<", ans: 8, q: "3 + 4 □ 8", key }. The answer
//   is the symbol (typed with the <, = and > keys); the damage (ans) is the bigger side, since
//   Chompers eats the bigger number.
// A balance fact: { op: "=", l: "3 + 4", r: "□ + 5", ans: 2, q: "3 + 4 = □ + 5", key }. The answer
//   and the damage are the hidden number.
import { isFracCompare, fracCompareFactOf } from "./third.js";
import { isBigCompare, bigCompareFactOf, isDecCompare, decCompareFactOf } from "./fourth.js";
import { isFracDec, cmpFactOf, isDec5, decCmp5Of } from "./fifth.js";

const value = (side) => side.split(" + ").reduce((t, n) => t + Number(n), 0);

export function compareFact(l, r) {
  const lv = value(l), rv = value(r);
  return { op: "○", l, r, sym: lv < rv ? "<" : lv > rv ? ">" : "=", ans: Math.max(lv, rv), q: l + " □ " + r,
    key: "○" + l.replace(/ /g, "") + "," + r.replace(/ /g, "") };
}
export function balanceFact(l, r) {
  const known = value(l.replace("□", "0")), other = r.replace("□", "0"), ans = l.includes("□") ? value(other) - known : known - value(other);
  return { op: "=", l, r, ans, q: l + " = " + r, key: "=" + l.replace(/ /g, "") + "," + r.replace(/ /g, "") };
}
// From a key: "○3+4,8" or "=3+4,□+5".
// (Comparing fractions, "○3/8,5/8", is the Tower's: third.js.)
export function balanceFactOf(key) {
  // 5th grade (fifth.js): a fraction against a decimal, before the fractions' own test, which
  // takes any key with a "/".
  if (isFracDec(key)) return cmpFactOf(key);
  // and decimals to the thousandths, or past 1 (0.305 ○ 0.35), before 4th grade's tenths and hundredths.
  if (isDec5(key)) return decCmp5Of(key);
  if (isFracCompare(key)) return fracCompareFactOf(key);
  // 4th grade (fourth.js): numbers to a million (bitten off in thousands), and decimals.
  if (isDecCompare(key)) return decCompareFactOf(key);
  if (isBigCompare(key)) return bigCompareFactOf(key);
  const [a, b] = key.slice(1).split(",").map((s) => s.split("+").join(" + "));
  return key[0] === "○" ? compareFact(a, b) : balanceFact(a, b);
}

// A fixed shuffle, so the sample never changes between builds.
function sample(list, n, seed) {
  let s = seed;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
// n facts, about a fifth of them equal (=), from pairs [l, r].
function compares(pairs, n, seed) {
  const fs = pairs.map(([l, r]) => compareFact(String(l), String(r)));
  const eq = fs.filter((f) => f.sym === "="), ne = fs.filter((f) => f.sym !== "=");
  const k = Math.min(eq.length, Math.round(n / 5));
  return sample(eq, k, seed).concat(sample(ne, n - k, seed + 1));
}
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Problem sets, each tagged with its level (lv). Each level has comparing and balancing, so
// Chompers and the Equal Twins both have their own problems from the start.
const SETS = [
  { name: "Compare to 10", make: () => compares(range(1, 10).flatMap((x) => range(1, 10).map((y) => [x, y])), 24, 11) },
  { name: "The other side", make: () => sample(range(2, 10).flatMap((t) => range(1, t - 1).flatMap((y) => [
    balanceFact(String(t), "□ + " + y), balanceFact(String(t), y + " + □"), balanceFact("□ + " + y, String(t))])), 24, 23) },
  { name: "Compare sums", make: () => compares(range(1, 9).flatMap((a) => range(1, 10 - a).flatMap((b) => range(1, 10).map((r) => [a + " + " + b, r]))), 24, 37) },
  { name: "Balance both sides", make: () => sample(range(1, 9).flatMap((a) => range(1, 10 - a).flatMap((b) => range(1, a + b - 1).flatMap((c) => [
    balanceFact(a + " + " + b, "□ + " + c), balanceFact(a + " + " + b, c + " + □")]))), 24, 41) },
  { name: "Compare to 100", make: () => compares(range(10, 99).flatMap((x) => [x, x + 1, x - 1, x + 10, x - 10, x + 9, x - 9, (x % 10) * 10 + Math.floor(x / 10)]
    .filter((y) => y >= 10 && y <= 99 && y !== x || y === x).map((y) => [x, y])), 24, 53) }
];
// Which set each fact came from (f.set, an index into SETS), so the Balance Hall's band (learn.js
// BANDS.first) can put each set in the level where 1st grade teaches it.
export const BALANCE_SETS = SETS.map((s) => s.name);
export const inSet = (name) => (f) => f.set === BALANCE_SETS.indexOf(name);

let cache = null;
export function balanceFacts() {
  if (cache) return cache;
  cache = [];
  const seen = new Set();
  SETS.forEach((set, i) => set.make().forEach((f) => { if (!seen.has(f.key)) { seen.add(f.key); cache.push(Object.assign(f, { set: i })); } }));
  return cache;
}

/* ---------- which is more (kindergarten) ----------
   Comparing without symbols (K.NS.C): "7 or 4", and the answer is the bigger number, typed on
   the number pad. Chompers asks it in the Counting Cellar (he eats the bigger number, so it's his
   hit too). Key "M4,7", smaller first; it's shown either way round.
   Which is less (K.NS.C.10–11, "less" and "fewer"): "Which is less, seven or four?", key "L4,7",
   the smaller number typed. Chompers still eats the bigger one (his mouth always opens to the
   bigger, as < and > will in 1st grade), so the answer is the one he leaves: his Big Bite hits for
   the bigger number all the same (`hit`).
   Equal (the class's "greater than, less than or equal to", to 10): a few pairs the same,
   "Which is more, five or five?" (M5,5; L5,5 for less), answered by typing the number: both sides
   are it, so there's nothing else to type, and no new key. Chompers does his happy bounce, and a
   miss says "Five and five are equal." */
export function moreFact(x, y) {
  const a = Math.min(x, y), b = Math.max(x, y);
  return { op: "more", x, y, ans: b, q: x + " or " + y, key: "M" + a + "," + b };
}
export function lessFact(x, y) {
  const a = Math.min(x, y), b = Math.max(x, y);
  return { op: "less", x, y, ans: a, hit: b, q: x + " or " + y, key: "L" + a + "," + b };
}
export function moreFactOf(key, rnd) {
  const [a, b] = key.slice(1).split(",").map(Number), make = key[0] === "L" ? lessFact : moreFact;
  return (rnd || Math.random)() < 0.5 ? make(b, a) : make(a, b);
}
// The equal pairs, in the levels to 10: four for "more", four for "less".
export const EQUAL_MORE = [4, 6, 8, 10], EQUAL_LESS = [3, 5, 7, 9];
export function moreFacts() {
  const out = [];
  for (let b = 2; b <= 10; b++) for (let a = 1; a < b; a++) out.push(moreFact(a, b));
  EQUAL_MORE.forEach((n) => out.push(moreFact(n, n)));
  return out;
}
// Which is less: every pair to 5 (10), then a sample to 10 (15: each bigger number 6 to 10 against
// one next to it, two below and four below, so the close ones, the hardest, are always there), and
// the four equal pairs. A sample, not all 45, so the Cellar's 60% isn't held up by a second copy
// of which is more (balance-sim).
export function lessFacts() {
  const out = [];
  for (let b = 2; b <= 5; b++) for (let a = 1; a < b; a++) out.push(lessFact(a, b));
  for (let b = 6; b <= 10; b++) for (const d of [1, 3, 5]) out.push(lessFact(b - d, b));
  EQUAL_LESS.forEach((n) => out.push(lessFact(n, n)));
  return out;
}
// More, then less, to 5 (the class: "compare 0–5, more and less"), then to 10 with equal.
export const MORE_LEVELS = [
  { name: "Which is more, to 5", has: (f) => f.op === "more" && f.x !== f.y && f.ans <= 5 },
  { name: "Which is less, to 5", has: (f) => f.op === "less" && f.x !== f.y && f.hit <= 5 },
  { name: "Which is more, to 10", has: (f) => f.op === "more" },
  { name: "Which is less, to 10", has: (f) => f.op === "less" }
];

/* ---------- comparing three-digit numbers (2nd grade, 2.NBT.A.4) ----------
   "345 ○ 354", answered on the < = > keys, as the Hall's comparing is: Chompers' strand in the
   Crystal Mines (learn.js BANDS.cmpM). The school's guide puts the comparing before the symbols:
   compare the hundreds, then the tens, then the ones, so the set has each kind: a different
   hundred (345 ○ 435), the same hundreds and a different ten (345 ○ 354), the same hundreds and
   tens (518 ○ 516), the digits turned around (345 ○ 543), and a few the same. A fixed sample:
   the same key and answer as any comparison ("○345,354"; the damage is the bigger number). */
export const COMPARE_1000 = [{ name: "Compare three-digit numbers" }];
// Which place decides: "hundreds", "tens", "ones", or null when they're the same.
export function decidingPlace(a, b) {
  const da = String(a).padStart(3, "0"), db = String(b).padStart(3, "0");
  const i = [0, 1, 2].find((k) => da[k] !== db[k]);
  return i == null ? null : ["hundreds", "tens", "ones"][i];
}
let cmpCache = null;
export function compare1000Facts() {
  if (cmpCache) return cmpCache;
  let s = 3457;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const d = (a, b) => a + Math.floor(r() * (b - a + 1));
  // How many of each kind: the place that decides, the digits turned around, or the same.
  const want = { hundreds: 5, tens: 7, ones: 5, swap: 4, same: 3 };
  const out = [], seen = new Set();
  const add = (x, y, kind) => {
    const f = compareFact(String(x), String(y));
    if (seen.has(f.key) || seen.has("○" + y + "," + x)) return;
    seen.add(f.key); out.push(Object.assign(f, { set: "1000" })); want[kind]--;
  };
  for (let guard = 0; Object.values(want).some((n) => n > 0) && guard < 20000; guard++) {
    const h = d(1, 9), t = d(0, 9), o = d(0, 9), x = h * 100 + t * 10 + o;
    if (want.hundreds > 0) { const h2 = d(1, 9); if (h2 !== h) add(x, h2 * 100 + d(0, 9) * 10 + d(0, 9), "hundreds"); }
    else if (want.tens > 0) { const t2 = d(0, 9); if (t2 !== t) add(x, h * 100 + t2 * 10 + d(0, 9), "tens"); }
    else if (want.ones > 0) { const o2 = d(0, 9); if (o2 !== o) add(x, h * 100 + t * 10 + o2, "ones"); }
    else if (want.swap > 0) { if (o && o !== h) add(x, o * 100 + t * 10 + h, "swap"); }
    else add(x, x, "same");
  }
  return (cmpCache = out);
}
