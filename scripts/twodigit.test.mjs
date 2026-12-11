// Two-digit + and − (Haberhasher, the Crystal Mines), 1st grade's tens (the Balance Hall), and
// 2nd grade's 10 and 100 more or less: the fixed samples, their levels, and the hints.
import assert from "node:assert/strict";
import { twoDigitFacts, TWO_LEVELS } from "../js/twodigit.js";
import { pool, choose, keyOf, factOf, BANDS } from "../js/learn.js";
import { facts } from "../js/problems.js";
import { hintFor } from "../js/hints.js";

const fs = twoDigitFacts();
assert.equal(fs.length, 384);
assert.deepEqual(fs, twoDigitFacts(), "the sample never changes");
assert.equal(new Set(fs.map(keyOf)).size, fs.length, "each fact once");
const lv = (name) => fs.filter((f) => TWO_LEVELS[f.lv].name === name);
const two = fs.filter((f) => !TWO_LEVELS[f.lv].big && !TWO_LEVELS[f.lv].three);
assert.ok(two.every((f) => (f.op === "+" ? f.ans > 20 && f.ans <= 100 : f.x > 20 && f.ans > 0)), "past 20, within 100");
const within20 = new Set(facts().map(keyOf));
assert.ok(fs.every((f) => !within20.has(keyOf(f))), "no overlap with the within-20 facts");
assert.ok(lv("Add and regroup").every((f) => (f.x % 10) + (f.y % 10) >= 10), "add and regroup carries");
assert.ok(lv("Subtract and regroup").every((f) => f.x % 10 < f.y % 10), "subtract and regroup borrows");
assert.ok(lv("Add tens").concat(lv("Subtract tens")).every((f) => !(f.x % 10) && !(f.y % 10)), "tens only");
assert.ok(lv("10 more").every((f) => f.x === 10 && f.y % 10) && lv("10 less").every((f) => f.y === 10 && f.x % 10), "10 more and 10 less");
assert.ok(lv("Add tens to a number").every((f) => (f.x % 10 === 0) !== (f.y % 10 === 0) && f.ans < 100), "34 + 20");
assert.ok(lv("Subtract tens from a number").length === 16 && lv("Subtract tens from a number").every((f) => f.op === "-" && f.y >= 20 && !(f.y % 10) && f.x % 10), "34 − 20 (1st grade)");
// Within 1000 (2nd grade's 2.NBT.B.7, after place value; 3rd grade's fluency): three-digit
// numbers, no whole hundreds, the answer within 1000; adding and subtracting, each without and
// with regrouping (the ones, the tens, both; across a zero), with the school guides' examples.
{
  const { regroupsAt } = await import("../js/twodigit.js");
  const three = fs.filter((f) => TWO_LEVELS[f.lv].three);
  assert.equal(three.length, 88);
  assert.ok(three.every((f) => Math.max(f.x, f.y) > 100 && Math.max(f.x, f.y) < 1000 && f.x % 100 && f.y % 100 && f.ans % 100 && f.ans < 1000 && f.ans >= 20 && Math.min(f.x, f.y) > 10), "three-digit work within 1000");
  const R = (f) => regroupsAt(f.op, f.x, f.y), any = (f) => R(f).ones || R(f).tens;
  assert.ok(lv("Add within 1000").every((f) => f.op === "+" && !any(f)) && lv("Subtract within 1000").every((f) => f.op === "-" && !any(f)), "without regrouping");
  assert.ok(lv("Add and regroup within 1000").every((f) => f.op === "+" && any(f)) && lv("Subtract and regroup within 1000").every((f) => f.op === "-" && any(f)), "with regrouping");
  const kinds = (name) => lv(name).reduce((t, f) => { const r = R(f), k = r.zero ? "zero" : r.ones && r.tens ? "both" : r.ones ? "ones" : "tens"; t[k] = (t[k] || 0) + 1; return t; }, {});
  assert.deepEqual(kinds("Add and regroup within 1000"), { ones: 8, tens: 8, both: 8 });
  assert.deepEqual(kinds("Subtract and regroup within 1000"), { ones: 7, tens: 7, both: 6, zero: 4 }, "a few across a zero");
  const has = (q) => three.some((f) => f.q === q);
  assert.ok(has("287 + 359") && has("821 − 511") && has("403 − 158"), "the guides' examples");
  assert.ok(lv("Add within 1000").some((f) => f.y < 100) && lv("Subtract within 1000").some((f) => f.y < 100), "a two-digit number now and then");
  // The Mines' last four levels, in the school's order, after 10 and 100 more or less.
  const names = BANDS.second.levels.map((l) => l.name);
  assert.deepEqual(names.slice(-6), ["10 and 100 more or less", "Add within 1000", "Add within 1000, regrouping", "Subtract within 1000", "Subtract within 1000, regrouping", "Missing addends within 1000"]);
  // Margot-Rythm's strand in the Tower: the same facts (the same keys), adding then subtracting.
  assert.equal(pool("addT").length, 88);
  assert.deepEqual(pool("addT").map((f) => f.op === "+" ? 0 : 1), pool("addT").map((f) => f.level));
  // Hints: partial sums, taking away by place, counting up; never the total before answering.
  assert.equal(hintFor({ op: "+", x: 287, y: 359, ans: 646 }, false).say, "Add each place: 200 + 300 = 500. Then the other places. 287 + 359 = ?");
  assert.equal(hintFor({ op: "-", x: 821, y: 511, ans: 310 }, false).say, "Take away each place: 800 − 500, 20 − 10, 1 − 1. 821 − 511 = ?");
  assert.equal(hintFor({ op: "-", x: 821, y: 511, ans: 310 }, true).say, "Take away each place: 800 − 500 = 300, 20 − 10 = 10, 1 − 1 = 0. 300 + 10 = 310");
  assert.equal(hintFor({ op: "-", x: 403, y: 158, ans: 245 }, false).say, "Think addition: count up from 158 to 403. 403 − 158 = ?");
  for (const f of three) for (const w of [false, true]) {
    const h = hintFor(f, w);
    assert.ok(!/carry|borrow/i.test(h.say), f.q);
    if (f.op === "+") assert.match(h.model, /hundreds/, "the place-value mat");
  }
}
const big = fs.filter((f) => TWO_LEVELS[f.lv].big);
assert.equal(big.length, 48);
assert.ok(big.every((f) => { const n = f.op === "+" ? Math.max(f.x, f.y) : f.x, s = f.op === "+" ? Math.min(f.x, f.y) : f.y; return n >= 100 && n <= 999 && [10, 100].includes(s) && f.ans >= 100 && f.ans <= 999; }), "within 1000");
// 1st grade's tens are a level of the Hall's; the Mines ask the rest, adding and subtracting mixed.
const hall = pool("first").filter((f) => f.level === BANDS.first.levels.findIndex((l) => l.name === "Add and subtract tens") && "+-".includes(f.op));
assert.equal(hall.length, lv("Add tens").length + lv("Subtract tens").length + lv("10 more").length + lv("10 less").length + lv("Add tens to a number").length + lv("Subtract tens from a number").length);
// The Mines also ask place value (placevalue.js, 76 facts), in two levels of their own.
assert.equal(pool("second").filter((f) => f.op !== "#" && f.op !== "W" && !f.key.startsWith("□")).length, fs.length - hall.length);
// And story problems (stories.js), one step and two.
assert.equal(pool("second").filter((f) => f.op === "W").length, 18);
assert.equal(pool("second").filter((f) => f.op === "#").length, 76);
assert.ok([0, 1].every((L) => ["+", "-"].every((op) => pool("second").some((f) => f.level === L && f.op === op))), "each Mines level adds and subtracts");
const first = factOf(choose("second", {}, { now: 0, rnd: () => 0.5, open: [0] }));
assert.ok((first.x % 10) + (first.y % 10) < 10 || first.op === "-", "a new player starts without regrouping");
// Hints.
assert.equal(hintFor({ op: "+", x: 38, y: 25, ans: 63 }, false).say, "Tens and ones: 30 + 20 = 50. Now the ones. 38 + 25 = ?");
assert.equal(hintFor({ op: "+", x: 10, y: 50, ans: 60 }, false).say, "1 ten + 5 tens. 10 + 50 = ?");
assert.equal(hintFor({ op: "-", x: 52, y: 28, ans: 24 }, true).say, "Think addition: count up from 28 to 52. 2 + 20 + 2 = 24");
assert.equal(hintFor({ op: "-", x: 70, y: 30, ans: 40 }, false).say, "7 tens take away 3 tens. 70 − 30 = ?");
assert.equal(hintFor({ op: "+", x: 10, y: 34, ans: 44 }, false).say, "Add the tens, then the ones. 10 + 34 = ?");
assert.equal(hintFor({ op: "+", x: 100, y: 345, ans: 445 }, false).say, "100 more: the hundreds go up by 1. 100 + 345 = ?");
assert.equal(hintFor({ op: "+", x: 10, y: 395, ans: 405 }, false).say, "10 more: 9 tens and 1 more ten is 10 tens, a new hundred. 10 + 395 = ?");
assert.equal(hintFor({ op: "-", x: 405, y: 10, ans: 395 }, true).say, "10 less: there are no tens, so break a hundred into 10 tens. 405 − 10 = 395");
// Stacked in columns (batch 2): every two- and three-digit + and − can be, nothing within 20, no □,
// no throw (Judo Judy) or dice; the same key, answer and hint as on one line (the place-value
// strategy, not carrying); always on Margot-Rythm's floor, about a quarter of the time elsewhere.
{
  const { stackable, stackOf, STACK_SHARE } = await import("../js/twodigit.js");
  for (const p of pool("second").filter((f) => "+-".includes(f.op) && !f.key.startsWith("□"))) {
    const f = factOf(p.key, () => 0.9), s = stackOf(f, true);
    assert.ok(stackable(f) && s.stacked, p.key);
    assert.deepEqual([keyOf(s), s.ans, s.q], [keyOf(f), f.ans, f.q], "the same fact");
    assert.equal(hintFor(s, false).say, hintFor(f, false).say, "the same hint");
    assert.ok(!/carry/i.test(hintFor(s, true).say));
  }
  assert.ok(facts().every((f) => !stackable(f)), "nothing within 20 is stacked");
  assert.ok(!stackable({ op: "+", x: 38, y: 25, ans: 63, flipped: true }) && !stackable({ op: "+", x: 38, y: 25, ans: 63, blank: "x" }) && !stackable({ op: "×", x: 4, y: 30, ans: 120 }));
  let r = 3, n = 0, n3 = 0, n4 = 0; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const { STACK_SHARE3 } = await import("../js/twodigit.js"), { sumFact, threeFact } = await import("../js/three.js");
  for (let i = 0; i < 4000; i++) {
    if (stackOf({ op: "+", x: 38, y: 25, ans: 63 }, false, rnd).stacked) n++;
    if (stackOf({ op: "+", x: 287, y: 359, ans: 646 }, false, rnd).stacked) n3++;
    if (stackOf(sumFact([23, 14, 31, 12]), false, rnd).stacked) n4++;
  }
  assert.ok(Math.abs(n / 4000 - STACK_SHARE) < 0.03, `about a quarter stacked: ${n}`);
  assert.ok(STACK_SHARE3 === 0.5 && Math.abs(n3 / 4000 - STACK_SHARE3) < 0.03 && Math.abs(n4 / 4000 - STACK_SHARE3) < 0.03, `three-digit and four numbers about half: ${n3} ${n4}`);
  assert.ok(!stackable(threeFact(4, 3, 6)), "the Hall's 4 + 3 + 6 stays on one line");
  // 4th grade's numbers of 1000 or more are always stacked: the standard algorithm is in columns.
  for (const p of [{ op: "+", x: 32957, y: 16603, ans: 49560 }, { op: "-", x: 4012, y: 1587, ans: 2425 }]) assert.ok(stackOf(p, false, () => 0.99).stacked, `${p.x} ${p.op} ${p.y} is stacked`);
}
// Marking regrouping on a stacked problem (a scratch mark only): which problems, carried 1s, and
// regroups that always add up to the top number.
{
  const { markable, MARK_AT, toggleCarry, regroup, regroupMove, regroupView } = await import("../js/twodigit.js"), { sumFact } = await import("../js/three.js");
  assert.equal(MARK_AT, 10);
  assert.ok(markable({ op: "+", x: 287, y: 359, ans: 646, stacked: true }) && markable({ op: "-", x: 4012, y: 1587, ans: 2425, stacked: true }));
  assert.ok(!markable({ op: "+", x: 287, y: 359, ans: 646 }), "only stacked");
  assert.ok(markable({ op: "+", x: 68, y: 45, ans: 113, stacked: true }), "two-digit numbers have marks");
  assert.ok(markable({ op: "-", x: 52, y: 28, ans: 24, stacked: true }), "two-digit taking away has marks");
  assert.ok(markable(Object.assign(sumFact([23, 14, 31, 12]), { stacked: true })), "two-digit numbers added up: marks");
  assert.ok(!markable(Object.assign(sumFact([4, 6, 3]), { stacked: true })), "one-digit numbers added up: none");
  assert.ok(markable(Object.assign(sumFact([123, 214, 331]), { stacked: true })), "three-digit numbers added up: marks");
  assert.ok(!markable({ op: "×", x: 4, y: 300, ans: 1200, stacked: true }));
  // Carries: toggled, never into the ones or past the widest column.
  assert.deepEqual(toggleCarry([], 0, 4), []);
  assert.deepEqual(toggleCarry([], 4, 4), []);
  assert.deepEqual(toggleCarry([2], 1, 4), [1, 2]);
  assert.deepEqual(toggleCarry([1, 2], 2, 4), [1]);
  // Regroups: the sum of each column's value × its place is always the top number, and no value is
  // below 0, whatever is tapped.
  const total = (top, g) => regroupView(top, g).reduce((s, v, c) => s + v.value * 10 ** c, 0);
  const read = (top, g) => regroupView(top, g).reverse().map((v) => (v.front ? "1" : "") + (v.crossed ? `${v.d}>${v.above}` : v.d)).join(" ");
  assert.equal(regroupMove(5006, [], 0), "none", "never the ones");
  // One place at a time: a 0 gives only once it has taken 10 from its left.
  assert.equal(regroupMove(5006, [], 1), "empty");
  assert.deepEqual(regroup(5006, [], 1), [], "a 0 with nothing to give stays");
  let g = regroup(4000, [], 3);
  assert.equal(read(4000, g), "4>3 10 0 0", "the 4 gives: the hundreds are 10");
  g = regroup(4000, g, 2);
  assert.equal(read(4000, g), "4>3 0>9 10 0");
  g = regroup(4000, g, 1);
  assert.deepEqual(g, [1, 2, 3]);
  assert.equal(read(4000, g), "4>3 0>9 0>9 10", "4000 − 1368: three taps");
  // Undo only while the column to the right hasn't regrouped since; otherwise it's blocked.
  assert.equal(regroupMove(4000, g, 3), "blocked");
  assert.deepEqual(regroup(4000, g, 3), g);
  assert.equal(regroupMove(4000, g, 1), "undo");
  assert.deepEqual(regroup(4000, g, 1), [2, 3]);
  assert.deepEqual(regroup(4000, regroup(4000, [], 3), 3), [], "tapped again, undone");
  assert.equal(read(403, regroup(403, regroup(403, [], 2), 1)), "4>3 0>9 13", "403 − 158: two taps");
  assert.equal(read(8372, regroup(8372, [], 2)), "8 3>2 17 2", "the column to the right takes a ten: 7 reads 17");
  assert.equal(read(8372, regroup(8372, regroup(8372, [], 1), 2)), "8 3>2 7>16 12");
  assert.deepEqual(regroup(1000, [3], 4), [3], "past the leftmost: nothing");
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (const top of [5006, 403, 1000, 8372, 9002, 70030, 100]) {
    let gg = [];
    for (let i = 0; i < 300; i++) {
      const col = Math.floor(rnd() * (String(top).length + 1)), move = regroupMove(top, gg, col), was = gg;
      gg = regroup(top, gg, col);
      assert.equal(gg.length - was.length, move === "give" ? 1 : move === "undo" ? -1 : 0, `${top} ${col} ${move}`);
      assert.ok(gg.every((c) => !c || gg.includes(c) && (regroupView(top, gg)[c].value >= 0)));
      assert.equal(total(top, gg), top, `${top} ${gg}`);
      assert.ok(regroupView(top, gg).every((v) => v.value >= 0 && v.value <= 19) && !gg.includes(0));
    }
  }
}
console.log("✓ two-digit");
