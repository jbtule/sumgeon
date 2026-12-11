// The learning engine: keys, records, levels opening, and how problems are chosen.
import assert from "node:assert/strict";
import { BANDS, pool, keyOf, factOf, record, helpFor, choose, monsterHP, learned, mastered, RECENT, notRecent, spellKey, openSteps, openLevels } from "../js/learn.js";
import { PATHS } from "../js/wings.js";
import { MON } from "../js/monsters.js";
import { facts, spokenProblem, spokenFact } from "../js/problems.js";
import { spokenLines, askLine } from "../js/lines.js";
import { asks } from "../js/traits.js";

// Keys: turnarounds share for + and ×, not for − and ÷.
assert.equal(keyOf({ op: "+", x: 4, y: 3 }), "+3,4");
assert.equal(keyOf({ op: "×", x: 8, y: 7 }), "×7,8");
assert.equal(keyOf({ op: "-", x: 9, y: 5 }), "-9,5");
const f = factOf("+3,4", () => 0.9);
assert.deepEqual([f.x, f.y, f.ans, f.q], [3, 4, 7, "3 + 4"]);
assert.equal(factOf("+3,4", () => 0.1).q, "4 + 3");
assert.equal(factOf("÷56,8").ans, 7);

// Every fact the bands ask is one of the recorded ones, asked and answered, so every problem has
// the recorded voice.
const lines = new Set(spokenLines().map((l) => l.text));
for (const band of Object.keys(BANDS)) {
  for (const p of pool(band)) for (const r of [0.1, 0.9]) {
    const f = factOf(p.key, () => r);
    assert.ok(lines.has(askLine(f)), `${p.key}: ${askLine(f)}`);
    assert.ok(lines.has(spokenFact(f.fact || f)), `${p.key}: ${spokenFact(f.fact || f)}`);
  }
}
// Each stratum asks only its grade's facts (DESIGN.md §4.1), its levels in the school's order.
const names = (b) => BANDS[b].levels.map((l) => l.name);
// L counts the levels other than story problems (stories.js) and 2nd grade's missing addends, as
// they were before them, so these checks keep their numbers; those are checked in stories.test.mjs
// and missing1000.test.mjs.
const plain = (b) => BANDS[b].levels.map((l, i) => i).filter((i) => !/story problems|missing addends/i.test(BANDS[b].levels[i].name));
const at = (b, L) => pool(b).filter((p) => p.level === plain(b)[L]).map((p) => factOf(p.key, () => 0.9));
assert.deepEqual(names("kinder"), ["Within 5, with zero", "Within 10", "Story problems", "10 and some more", "Make 10 and number bonds"]);
assert.deepEqual(names("first"), ["Within 20, not crossing 10", "Crossing 10", "Unknown addends", "Story problems", "Doubles and near doubles", "The equal sign", "Compare with < = >", "Tens and ones", "Add and subtract tens", "Add two-digit numbers", "Add two-digit numbers, regrouping"]);
assert.deepEqual(names("second"), ["Add and subtract, no regrouping", "Add and subtract, regrouping", "Missing addends within 100", "Story problems", "Two-step story problems", "Hundreds, tens and ones", "Tens in a number", "10 and 100 more or less",
  "Add within 1000", "Add within 1000, regrouping", "Subtract within 1000", "Subtract within 1000, regrouping", "Missing addends within 1000"]);
// The Tower in a 3rd grade class's order (2026-12-05): rounding first (with adding and subtracting
// within 1000, the addT strand), all of × before ÷, × tens, area and perimeter, then fractions.
assert.deepEqual(names("third"), ["Rounding", "× 0, 1, 2, 5 and 10", "× 3, 4 and 6", "× 7, 8 and 9", "÷ 1, 2, 5 and 10", "÷ 3, 4 and 6", "÷ 7, 8 and 9", "Two steps with n", "Two-step stories", "× tens", "Area and perimeter", "More area and perimeter", "Fractions of a shape", "Fractions on a number line", "Equal fractions", "Compare fractions"]);
// K: + and − to 20, with zero, make 10 and number bonds as □ problems.
assert.ok(pool("kinder").every((p) => (p.op === "+" || p.op === "-" || p.op === "W") && factOf(p.key).ans <= 20), "the Cellar is + and − to 20, and its stories");
assert.ok(at("kinder", 0).every((f) => Math.max(f.x, f.y, f.ans) <= 5), "within 5");
for (const k of ["+0,4", "-4,0", "-4,4"]) assert.equal(pool("kinder").find((p) => p.key === k).level, 0, `${k}: zero is in the first level`);
assert.ok(at("kinder", 3).every((f) => f.blank === "y" && f.fact.ans <= 10), "make 10 and bonds hide a number");
assert.equal(at("kinder", 3).filter((f) => f.fact.ans === 10).length, 9, "every make-10 partner, 1 + □ to 9 + □");
assert.deepEqual([factOf("□+7,3").q, factOf("□+7,3").ans], ["7 + □ = 10", 3]);
assert.ok(at("kinder", 2).every((f) => f.x === 10 || f.y === 10 || f.ans === 10), "teens as 10 and some more");
// 1st: within 20 past 10, comparing and balancing, □ facts, and ± tens; no × or ÷, nothing past 100.
assert.ok(pool("first").every((p) => !"×÷¢".includes(p.op) && factOf(p.key).ans <= 100), "the Hall has no × or ÷");
assert.ok(at("first", 0).filter((f) => "+-".includes(f.op)).every((f) => (f.op === "+" ? f.ans > 10 && (f.x % 10) + (f.y % 10) <= 10 : f.x > 10 && f.y % 10 <= f.x % 10)), "not crossing 10");
assert.ok([1, 2].every((L) => at("first", L).filter((f) => "+-".includes(f.op)).every((f) => (f.op === "+" ? (f.x % 10) + (f.y % 10) > 10 : f.y % 10 > f.x % 10))), "crossing 10");
// Doubles and near doubles (Doublet's step): 8 + 8, 7 + 8, 16 − 8, 15 − 7.
assert.ok(at("first", 3).length === 20 && at("first", 3).every((f) => (f.op === "+" ? Math.abs(f.x - f.y) <= 1 : Math.abs(f.x - 2 * f.y) <= 1)), "doubles and near doubles");
// The unknown addends (with crossing 10), the equal sign (true or false, fix it, balancing), then
// comparing with < = >.
assert.ok(at("first", 0).every((f) => "+-".includes(f.op)), "plain sums and differences first");
assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((L) => at("first", L).filter((f) => f.op === "✓" || f.op === "✎").length), [0, 0, 0, 0, 80, 0, 0], "true or false and fix it are the equal sign");
assert.ok(at("first", 5).every((f) => f.op === "○") && at("first", 4).some((f) => f.op === "=") && at("first", 2).length === 24 && at("first", 2).every((f) => f.blank));
assert.ok(at("first", 6).some((f) => f.ans > 20));
// 2nd: two-digit and three-digit + and −. 3rd: × and ÷ only (and fractions, rounding, area).
assert.ok(pool("second").every((p) => (p.op === "+" || p.op === "-" || p.op === "#" || p.op === "W") && factOf(p.key).ans > 0), "the Mines are + and −, place value and stories");
assert.ok(pool("second").filter((p) => p.op !== "#").every((p) => { const f = factOf(p.key); return Math.max(f.x, f.y) > 20 || f.ans > 20; }), "past 20");
// Place value (batch 2) after the two-digit work and before the three-digit work.
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map((L) => at("second", L).filter((f) => f.op === "#").length), [0, 0, 40, 36, 0, 0, 0, 0, 0], "place value before 10 and 100 more or less");
// Then adding and subtracting within 1000 (2.NBT.B.7): adding without regrouping, with it, then
// subtracting the same way.
assert.deepEqual([5, 6, 7, 8].map((L) => [...new Set(at("second", L).map((f) => f.op))].join()), ["+", "+", "-", "-"]);
assert.ok([5, 6, 7, 8].every((L) => at("second", L).every((f) => Math.max(f.x, f.y) > 100 && f.ans < 1000)), "three-digit work within 1000");
assert.ok(at("second", 2).every((f) => f.kind === "blocks" || f.kind === "expanded") && at("second", 3).every((f) => f.kind === "tens" || f.kind === "odd"));
assert.ok(pool("third").every((p) => "×÷/≈▭↔○E".includes(p.op)), "the Tower is × and ÷ (and two steps with n), no plain + or −");
// Its only comparisons are fractions (Chompers visiting, and Halfling).
assert.ok(pool("third").filter((p) => p.op === "○").every((p) => p.key.includes("/")) && pool("third").filter((p) => p.op === "○").length === 24);
// Fractions of a shape first (the guide's "Understand What a Fraction Is"), then the number line
// (batch 2) before equal fractions, its 0 to 2 line with them.
assert.ok(at("third", 12).every((f) => f.op === "↔" && f.kind === "shade" && f.slots[0] === f.ans && f.slots[1] === f.d) && at("third", 12).length === 18, "fractions of a shape: some parts shaded, typed top and bottom");
assert.ok(at("third", 13).every((f) => f.op === "↔" && f.wholes === 1 && f.kind !== "shade") && at("third", 13).length === 23, "where's the dot, and equal parts");
assert.ok(at("third", 14).some((f) => f.op === "/") && at("third", 14).filter((f) => f.op === "↔").length === 12 && at("third", 14).filter((f) => f.op === "↔").every((f) => f.wholes === 2), "past 1 with equal fractions");
assert.ok(at("third", 0).every((f) => f.op === "≈"), "rounding first");
assert.ok([1, 2, 3].every((L) => at("third", L).every((f) => f.op === "×")) && [4, 5, 6].every((L) => at("third", L).every((f) => f.op === "÷")), "all of × before ÷");
assert.ok(at("third", 1).some((f) => f.x === 0 || f.y === 0) && at("third", 1).some((f) => f.x === 1 || f.y === 1), "× 0 and × 1 come first");
assert.ok([7, 8].every((L) => at("third", L).every((f) => f.op === "E" && f.grade3)) && at("third", 7).every((f) => !f.story) && at("third", 8).every((f) => f.story), "two steps with n after ÷, then stories");
assert.ok(!pool("third").some((p) => { const f = factOf(p.key); return (f.op === "×" && Math.max(f.x, f.y) > 10 && Math.max(f.x, f.y) < 20) || (f.op === "÷" && (f.y > 10 || f.ans > 10)); }), "no × or ÷ 11 and 12: 3rd grade's tables are within 100 (2026-11-29)");
assert.ok(pool("third").some((p) => p.key === "÷0,5") && !pool("third").some((p) => /^÷\d+,0$/.test(p.key)), "0 ÷ 5, never ÷ 0");
// No two strata share a fact (but the Cellar's within 10, which the Hall builds on, isn't the Hall's),
// except two-digit adding: taught in the Hall (moved from the Mines, DESIGN.md §4.3) and kept in
// the Mines for 2nd grade's fluency within 100, the same keys.
const owner = {}, movedToHall = new Set(pool("first").filter((p) => p.level >= 9).map((p) => p.key));
assert.ok(movedToHall.size === 78 && [...movedToHall].every((k) => k[0] === "+"), "two-digit adding: 24 + 24 + 30");
for (const b of ["kinder", "first", "second", "third"]) for (const p of pool(b)) { assert.ok(!owner[p.key] || (b === "second" && movedToHall.has(p.key)), `${p.key} in ${owner[p.key]} and ${b}`); owner[p.key] = owner[p.key] || b; }

// Records.
const fast = { ok: true, ms: 1500, hinted: false, now: 1, fluentMs: 3000 };
// Placement: a new fact answered right, fast and unhinted is already known.
assert.equal(record(undefined, fast).b, 3, "a new fact answered fast is learned at once");
assert.equal(record(undefined, { ...fast, hinted: true }).b, 0, "but not with a hint");
let r = record(undefined, { ...fast, ms: 5000 });
assert.deepEqual([r.b, r.n, r.c], [1, 1, 1], "a slow first right answer is box 1");
r = record(r, fast);
assert.equal(r.b, 3, "fast from box 1 on moves two boxes");
r = record(r, { ...fast, ms: 5000 });
assert.equal(r.b, 4, "slow moves one");
assert.equal(record(r, { ...fast, ok: false }).b, 0, "a miss is back to box 0");
assert.equal(record({ b: 1, n: 1, c: 1, ms: 2000, t: 0 }, { ...fast, hinted: true }).b, 1, "a hinted answer doesn't move it");
assert.equal(learned({ b: 3 }), true);
assert.equal(mastered({ b: 4, ms: 2000 }, 3000), true);
assert.equal(mastered({ b: 4, ms: 4000 }, 3000), false, "mastered needs fluent, not just right");

// Help fades: shown for a new fact, a button while learning, none in review.
assert.equal(helpFor(undefined), "show");
assert.equal(helpFor({ n: 2, b: 1 }), "button");
assert.equal(helpFor({ n: 5, b: 3 }), "none");

// Levels open with the path's steps (wings.js PATHS, learn.js openSteps; scripts/paths.test.mjs
// tests the window): a new 3rd grader has rounding (with adding within 1000) and the first × steps,
// × 7, 8, 9 joins once × 0, 1, 2, 5 and 10 is 40% learned, and ÷ waits for chapter 2.
{
  const lv = (r, ch = 1) => openLevels(PATHS.tower, openSteps(PATHS.tower, r, ch).open, "third").levels;
  assert.deepEqual(lv({}), [0, 1, 2], "a new 3rd grader starts with rounding and ×");
  const r = {}, times = pool("third").filter((p) => p.level === 1);
  times.slice(0, Math.ceil(times.length * 0.4) - 1).forEach((p) => (r[p.key] = { b: 3, n: 3, c: 3, ms: 2000, t: 0 }));
  assert.deepEqual(lv(r), [0, 1, 2], "× 7, 8, 9 waits for 40% of × 0, 1, 2, 5 and 10");
  r[times[times.length - 1].key] = { b: 3, n: 3, c: 3, ms: 2000, t: 0 };
  assert.deepEqual(lv(r), [0, 1, 2, 3], "then × 7, 8, 9 joins");
  pool("third").filter((p) => p.level <= 3).forEach((p) => (r[p.key] = { b: 3, n: 3, c: 3, ms: 2000, t: 0 }));
  assert.deepEqual(lv(r), [0, 1, 2, 3], "division waits for chapter 2");
  assert.deepEqual(lv(r, 2).slice(0, 7), [0, 1, 2, 3, 4, 5, 6], "then joins (all of × before ÷)");
}
// A new level of another kind still arrives under a monster with its own operation: fractions,
// with Timesaur (×) on the floor.
{
  const r = {};
  pool("third").filter((p) => p.level < 12).forEach((p) => (r[p.key] = { b: 3, n: 3, c: 3, ms: 2000, t: 1e12 }));
  const s = (() => { let x = 5; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })();
  let fr = 0;
  for (let i = 0; i < 400; i++) if ("/↔".includes(choose("third", r, { now: 1e12, rnd: s, op: "×", asks: asks(MON[3]), open: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] })[0])) fr++;
  assert.ok(fr > 40, `fractions come up under Timesaur: ${fr} of 400`);
}

// Choosing: a fresh player only gets the first level; the retry comes back first.
const seq = (() => { let s = 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
for (let i = 0; i < 200; i++) {
  const k = choose("kinder", {}, { now: 0, rnd: seq, open: [0] });
  assert.equal(pool("kinder").find((p) => p.key === k).level, 0);
}
assert.equal(choose("kinder", {}, { now: 0, retry: "+2,3" }), "+2,3");
// Recent facts don't repeat right away.
for (let i = 0; i < 100; i++) assert.notEqual(choose("kinder", {}, { now: 0, rnd: seq, recent: ["+1,1"], open: [0] }), "+1,1");
// With learning facts around, most picks are learning facts (about 60%), and box 0 comes up most.
const mixed = {};
pool("kinder").filter((p) => p.level === 0).forEach((p, i) => (mixed[p.key] = { b: i % 2 ? 0 : 2, n: 2, c: 1, ms: 2500, t: 0 }));
let learningPicks = 0, box0 = 0;
for (let i = 0; i < 1000; i++) {
  const k = choose("kinder", mixed, { now: 1, rnd: seq, open: [0] });
  if (mixed[k] && mixed[k].b <= 2) { learningPicks++; if (mixed[k].b === 0) box0++; }
}
assert.ok(learningPicks > 900, `all open facts are learning, so all picks are: ${learningPicks}`);
assert.ok(box0 > learningPicks / 2, `box 0 is favored: ${box0} of ${learningPicks}`);

// The monster's own operation comes first when it has facts here.
let minus = 0;
for (let i = 0; i < 1000; i++) if (choose("kinder", {}, { now: 0, rnd: seq, op: "-", open: [0] })[0] === "-") minus++;
assert.ok(minus > 700, `Minustaur asks subtraction ${minus} times in 1000`);

// HP scales with what's being asked.
assert.ok(monsterHP(MON[0], "kinder", {}) >= 10);
assert.ok(monsterHP(MON[3], "third", {}, [1]) < monsterHP(MON[3], "third", {}, BANDS.third.levels.map((_, i) => i)),
  "HP grows as bigger facts open");
// Variety: not the same kind of problem with the same answer as the last couple.
{
  const recs = {};
  pool("kinder").filter((f) => f.level <= 2).forEach((f) => (recs[f.key] = { b: 3, n: 3, c: 3, ms: 900, t: 0 }));
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const asked = [];
  for (let i = 0; i < 30; i++) {
    const f = factOf(choose("kinder", recs, { now: 1, rnd, recent: [], op: "-", avoidAns: asked.slice(-2), open: [0, 1, 2, 3] }));
    asked.push(f.op + " " + f.ans);
  }
  for (let i = 2; i < asked.length; i++) assert.ok(asked[i] !== asked[i - 1] && asked[i] !== asked[i - 2], `${asked[i]} again at ${i}: ${asked.join(",")}`);
  // A different kind of problem with the same answer is fine.
  assert.ok(pool("kinder").some((f) => f.op === "+" && f.ans === 10 && f.level <= 2), "3 + 7 is still allowed after 17 − 7");
}
console.log(`✓ learn (K ${pool("kinder").length} facts, 1st ${pool("first").length}, 2nd ${pool("second").length}, 3rd ${pool("third").length})`);

// The captain's digit at depth 1 (app.js CAPTAIN_BIAS): answers with it come up more often, and
// not at all differently with no share.
{
  let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const share = (o) => { let n = 0; for (let i = 0; i < 3000; i++) if (String(factOf(choose("kinder", {}, { now: 0, rnd, recent: [], open: [0], ...o })).ans).includes("3")) n++; return n / 3000; };
  const plain = share({}), biased = share({ digit: 3, digitShare: 0.35 }), off = share({ digit: 3, digitShare: 0 });
  assert.ok(biased > plain + 0.15, `the captain's digit comes up more (${plain.toFixed(2)} → ${biased.toFixed(2)})`);
  assert.ok(Math.abs(off - plain) < 0.05, "no share, no bias");
  const held = share({ digit: 3, avoidDigitShare: 0.85 });
  assert.ok(held < plain / 3, `the first fight holds the captain's digit back (${plain.toFixed(2)} → ${held.toFixed(2)})`);
}

// No repeats within a fight: the last RECENT problems stay out of the way while there are others
// (a missed fact still comes back, through retry). Played as a learner who's seen the first
// level: mostly learning facts, which used to come back every 4th problem.
{
  for (const band of ["kinder", "first", "third"]) {
    const recs = {};
    for (const f of pool(band).filter((f) => f.level === 0)) recs[f.key] = { b: 0, n: 1, c: 0, ms: 5000, t: 0 };
    let recent = [], seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const fight = [];
    for (let i = 0; i < 12; i++) {
      const k = choose(band, recs, { now: 1, rnd, recent, open: [0] });
      fight.push(k); recent = [k].concat(recent).slice(0, RECENT);
    }
    assert.equal(new Set(fight).size, fight.length, `${band}: no repeats in 12 problems (${fight.join(" ")})`);
  }
  // A small set falls back to the last 3, then to anything.
  const few = [{ key: "a" }, { key: "b" }, { key: "c" }, { key: "d" }];
  assert.deepEqual(notRecent(few, ["a", "b", "c", "d"]).map((f) => f.key), ["d"]);
  assert.deepEqual(notRecent(few.slice(0, 2), ["a", "b"]).map((f) => f.key), ["a", "b"]);
}

// Batch 1: time (Tick-Tockus) and patterns (Slimelipsis) as strands, a fixed sample per level in
// the school's order, every key its own fact and back.
import { clockFacts, clockFactOf } from "../js/clock.js";
import { patternFacts } from "../js/patterns.js";
{
  const levels = (b) => BANDS[b].levels.map((l) => l.name);
  const sizes = (b) => BANDS[b].levels.map((_, i) => pool(b).filter((f) => f.level === i).length);
  assert.deepEqual(levels("timeH"), ["Hours", "Half hours"]);
  assert.deepEqual(levels("timeM"), ["5 minutes", "What time is it? (5 minutes)"]);
  assert.deepEqual(levels("timeT"), ["To the minute", "How long? In the hour", "Minutes later, in the hour", "How long? Across the hour", "Minutes later, across the hour"]);
  assert.deepEqual(levels("patK"), ["Count on by 1s", "Count back by 1s", "Count by 10s", "Count on to 100"]);
  assert.deepEqual(levels("patH"), ["Count on to 120", "Count back from 20", "Count by 5s"]);
  assert.deepEqual(levels("patM"), ["Count by 100s", "What's missing? By 2s, 5s, 10s, 100s", "Count by 2s", "Odd and even to 20", "Odd and even to 100"]);
  assert.deepEqual([sizes("timeH"), sizes("timeM"), sizes("timeT")], [[18, 44], [33, 20], [20, 16, 16, 16, 16]]);
  assert.deepEqual([sizes("patK"), sizes("patH"), sizes("patM")], [[17, 7, 7, 24], [23, 10, 16], [7, 30, 21, 16, 16]]);
  assert.deepEqual([factOf("…20,19,18,17,□").ans, factOf("…20,19,18,17,□").set, factOf("…20,19,18,□").set], [16, "back20", "back"], "counting back from 20 (4 shown) is the Hall's");
  for (const b of ["timeH", "timeM", "timeT", "patK", "patH", "patM"]) {
    assert.ok(BANDS[b].strand, b);
    for (const f of pool(b)) {
      const g = factOf(f.key, () => 0.5);
      assert.equal(g.key, f.key, `${b}: ${f.key} round-trips`);
      assert.ok(Number.isInteger(g.ans) && g.ans >= 0, `${f.key}: a whole number to type`);
      assert.ok(/^[⌚…◐]/.test(f.key), f.key);
    }
  }
  // Keys: the hour, half past, the whole time (two slots), minutes past, how long, minutes later.
  const t = (k) => factOf(k);
  assert.deepEqual([t("⌚h3").ans, t("⌚h3:30").ans, t("⌚t3:30").slots, t("⌚m3:35").ans, t("⌚e3:10,3:45").ans, t("⌚a3:15,20").ans, t("⌚a3:50,25").slots],
    [3, 3, [3, 30], 35, 35, 35, [4, 15]]);
  assert.deepEqual([t("…2,4,6,□").ans, t("…2,□,6,8").ans, t("…10,9,8,□").ans, t("◐e3,8,11,14,6").ans, t("◐o3,8,11,14,6").ans], [8, 4, 7, 3, 2]);
  assert.equal(new Set(clockFacts().map((f) => f.key)).size, clockFacts().length, "each time once");
  assert.equal(new Set(patternFacts().map((f) => f.key)).size, patternFacts().length, "each row once");
  // A whole time's damage is its minutes, or the hour on the hour.
  assert.deepEqual([clockFactOf("⌚t4:25").ans, clockFactOf("⌚t4:00").ans], [25, 4]);
  // Nothing a band already has: the strands' keys are their own.
  for (const b of ["kinder", "first", "second", "third"]) assert.ok(!pool(b).some((f) => /^[⌚…◐]/.test(f.key)), b);
}

// Spells never repeat lately: not one of the fight's recent problems or the last spells, and with
// nothing else left, no spell (the Mines' only learned one-digit answer was cast fight after fight).
{
  const one = pool("second").find((f) => f.op === "-" && f.ans >= 0 && f.ans <= 9);
  const recs = { [one.key]: { b: 3, n: 1, c: 1, ms: 3000, t: 0 } };
  assert.equal(spellKey("second", recs, { recent: [], op: "-" }), one.key);
  assert.equal(spellKey("second", recs, { recent: [one.key], op: "-" }), null, "a recent problem isn't cast");
  assert.equal(spellKey("second", recs, { recent: [], spells: [one.key], op: "-" }), null, "nor a recent spell");
}

// A review with fewer than REVIEW_MIN facts seen asks the rest of its level too, so it never
// asks one fact over and over (a 3rd grader who'd seen one of the Tower's adding-within-1000 facts
// got 266 + 302 every time from Margot-Rythm).
{
  const { REVIEW_MIN, choose: ch } = await import("../js/learn.js");
  const one = pool("addT")[0];
  const recs = { [one.key]: { b: 3, n: 1, c: 1, ms: 3000, t: 0 } };
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const got = new Set();
  let recent = [];
  for (let i = 0; i < 12; i++) { const k = ch("addT", recs, { now: 1, rnd, recent, open: [0, 1], review: [0, 1] }); got.add(k); recent = [k].concat(recent).slice(0, 12); }
  assert.ok(got.size >= 8, `a thin review varies (${got.size} different in 12)`);
  assert.ok(REVIEW_MIN >= 4);
}

// New facts from every open step in turn (freshKey), not only the first open level: the Forge's
// × 10s (one step) held back multiplying by one digit and two-digit × two-digit (the next two)
// for runs, all three Timesaur's. Inside a step, its levels still come in order.
{
  const { freshKey, FIRST_STEP, fluentMsOf, fluentFor, fluentTime } = await import("../js/learn.js");
  const forge = PATHS.forge, Lv = (name) => BANDS.fourth.levels.findIndex((l) => l.name === name);
  assert.equal(forge[5].name, "Two-digit × two-digit");
  const o = openLevels(forge, [0, 1, 2, 3, 4, 5], "fourth"); // the review, place value … two-digit × two-digit
  assert.deepEqual(o.steps, [[Lv("Compare to a million"), Lv("Round to any place")], [Lv("Add and subtract to a million")], [Lv("× 10, 100 and 1000")], [Lv("Multiply by one digit")], [Lv("Two-digit × two-digit")]], "each open step's levels, the review left out");
  // Timesaur (×) with × 10s, × one digit and two-digit × two-digit open, nothing seen: each gets new facts.
  let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const got = {}, timesaur = MON.find((m) => m.n === "Timesaur");
  for (let i = 0; i < 3000; i++) {
    const k = choose("fourth", {}, { now: 0, rnd, op: "×", asks: asks(timesaur), open: o.levels, review: o.review, steps: o.steps });
    const L = pool("fourth").find((f) => f.key === k).level;
    got[L] = (got[L] || 0) + 1;
  }
  for (const n of ["× 10, 100 and 1000", "Multiply by one digit", "Two-digit × two-digit"]) assert.ok(got[Lv(n)] > 300, `${n} gets new facts (${got[Lv(n)]})`);
  // The earliest step with new facts gets FIRST_STEP, the rest share the others; levels in order.
  const fresh = [{ key: "a1", level: 0 }, { key: "a2", level: 1 }, { key: "b", level: 2 }, { key: "c", level: 3 }];
  const tally = { a1: 0, a2: 0, b: 0, c: 0 };
  for (let i = 0; i < 4000; i++) tally[freshKey(fresh, [[0, 1], [2], [3]], rnd)]++;
  assert.equal(tally.a2, 0, "a step's second level waits for its first");
  assert.ok(Math.abs(tally.a1 / 4000 - FIRST_STEP) < 0.04 && Math.abs(tally.b - tally.c) < 300, JSON.stringify(tally));
  // Without steps, the old rule: the first level with new ones.
  for (let i = 0; i < 50; i++) assert.equal(freshKey(fresh, null, rnd), "a1");
  // A step with nothing new left is passed over: the next one is the earliest.
  for (let i = 0; i < 50; i++) assert.ok(["b", "c"].includes(freshKey(fresh.slice(2), [[0, 1], [2], [3]], rnd)));

  // A level's own fluent time (long written work), else its band's; the digits still add a second each.
  const k = (name) => pool("fourth").find((f) => f.level === Lv(name)).key;
  assert.equal(fluentMsOf("fourth", k("Compare to a million")), BANDS.fourth.fluentMs);
  assert.ok(fluentMsOf("fourth", k("Add and subtract to a million")) >= 15000);
  assert.ok(fluentMsOf("fourth", k("Two-digit × two-digit")) > fluentMsOf("fourth", k("Multiply by one digit")));
  assert.equal(fluentFor("fourth", k("Two-digit × two-digit"), 621), fluentTime(fluentMsOf("fourth", k("Two-digit × two-digit")), 621));
  assert.equal(fluentMsOf("kinder", "+2,3"), BANDS.kinder.fluentMs, "a band with no level times");
  const three = pool("second").find((f) => BANDS.second.levels[f.level].name === "Add within 1000, regrouping");
  assert.ok(fluentMsOf("second", three.key) > BANDS.second.fluentMs, "the Mines' three-digit work");
  // Placement and box jumps (and so the ★ all-fast star) go by it: 18 s on a 5-digit sum is fluent.
  const sum = pool("fourth").find((f) => f.level === Lv("Add and subtract to a million") && f.ans >= 10000);
  assert.equal(record(null, { ok: true, ms: 18000, hinted: false, now: 1, fluentMs: fluentFor("fourth", sum.key, sum.ans) }).b, 3, "placed at 18 s");
  console.log("✓ learn: new facts from every open step; a level's own fluent time");
}

// Patterns that are nearly the same (sliding windows of one count) don't come one after another.
{
  const { similarRow, notNear } = await import("../js/learn.js");
  assert.ok(similarRow("…95,96,97,□", "…96,97,98,□") && !similarRow("…95,96,97,□", "…20,19,18,17,□") && !similarRow("+2,3", "+3,4"));
  assert.deepEqual(notNear([{ key: "…96,97,98,□" }, { key: "…5,10,15,20,□" }], ["…95,96,97,□"]).map((f) => f.key), ["…5,10,15,20,□"]);
  assert.equal(notNear([{ key: "…96,97,98,□" }], ["…95,96,97,□"]).length, 1, "only near ones left: one of them");
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), recent = []; let near = 0;
  for (let i = 0; i < 300; i++) {
    const k = choose("patH", {}, { now: 0, rnd, recent, open: [0, 1, 2] });
    if (recent.length && similarRow(k, recent[0])) near++;
    recent.unshift(k); recent.length = Math.min(recent.length, 12);
  }
  assert.equal(near, 0, `no near-duplicate patterns in a row (${near})`);
  console.log("✓ pattern variety");
}

// Slow kinds: a right, unhinted first answer is placed (learned) however long it took; math facts
// and two-choice answers still need to be fast.
{
  const { untimed, record } = await import("../js/learn.js");
  assert.ok(untimed("coins", "¢0,1,2,3") && untimed("timeM", "⌚m3:35") && untimed("second", "#e460"), "money, time, place value");
  assert.ok(!untimed("first", "+8,7") && !untimed("third", "×7,8"), "math facts need speed");
  assert.ok(!untimed("first", "○3,4", { sym: "<" }), "a two-choice answer needs speed");
  assert.ok(untimed("second", "+287,359"), "a level with its own long time");
  assert.equal(record(null, { ok: true, ms: 30000, hinted: false, now: 1, fluentMs: 8000, untimed: true }).b, 3, "slow, right and unhinted: placed");
  assert.equal(record(null, { ok: true, ms: 30000, hinted: false, now: 1, fluentMs: 8000 }).b, 1, "slow on a timed kind: box 1");
  assert.equal(record(null, { ok: true, ms: 30000, hinted: true, now: 1, fluentMs: 8000, untimed: true }).b, 0, "hinted: not placed");
  console.log("✓ slow kinds learned without timing");
}

// Review time (2026-11-29): with the stratum's open steps mostly learned (reviewTimeOf), due
// reviews get about half the problems instead of about a quarter, learned facts (box 3) before
// mastered ones' re-checks; and with plenty to learn, the usual shares.
{
  const { reviewTimeOf, REVIEW_AT, stepTop, stepFacts } = await import("../js/learn.js");
  const { newMonsters } = await import("../js/wings.js");
  const path = PATHS.cellar, open = path.map((_, i) => i).filter((i) => !path[i].review);
  const all = [...new Set(open.flatMap((i) => stepFacts(path[i]).map((f) => f.key)))];
  const recs = {};
  assert.equal(reviewTimeOf(path, open, recs), false, "nothing learned: not review time");
  all.forEach((k, i) => { recs[k] = { b: i < all.length * (REVIEW_AT - 0.05) ? 3 : 1, n: 1, c: 1, ms: 2000, t: 0 }; });
  assert.equal(reviewTimeOf(path, open, recs), false, "under REVIEW_AT learned");
  all.forEach((k) => { if (recs[k].b < 3) recs[k].b = 3; });
  assert.equal(reviewTimeOf(path, open, recs), true, "all learned: review time");
  // The shares: a band with learning, due and new facts, 4000 problems.
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ks = pool("kinder").map((f) => f.key), r2 = {}, now = 1e10;
  ks.forEach((k, i) => { if (i % 3 === 0) r2[k] = { b: 1, n: 1, c: 1, ms: 2000, t: now - 1000 }; else if (i % 3 === 1) r2[k] = { b: i % 2 ? 3 : 4, n: 2, c: 2, ms: 2000, t: i % 2 ? now - 20 * 60e3 : now - 2 * 86400e3 }; });
  const tally = (reviewTime) => { const c = { learn: 0, due3: 0, due4: 0, fresh: 0 }; for (let i = 0; i < 4000; i++) { const k = choose("kinder", r2, { now, rnd, reviewTime }); const r = r2[k]; c[!r ? "fresh" : r.b <= 2 ? "learn" : r.b === 3 ? "due3" : "due4"]++; } return c; };
  const usual = tally(false), boosted = tally(true);
  const dueShare = (c) => (c.due3 + c.due4) / 4000;
  assert.ok(Math.abs(dueShare(usual) - 0.25) < 0.04, `usual: about a quarter due reviews (${dueShare(usual)})`);
  assert.ok(Math.abs(dueShare(boosted) - 0.5) < 0.04, `review time: about half (${dueShare(boosted)})`);
  assert.ok(usual.due4 > 0 && boosted.due4 === 0, "review time: learned facts before mastered ones' re-checks");
  assert.ok(boosted.learn > 0 && boosted.fresh > 0, "still learning and new facts");
  // Nothing mastered without an answer: choose only picks; the record moves on an answer.
  assert.ok(Object.values(r2).every((r) => r.b <= 4) && Object.keys(r2).length === ks.filter((_, i) => i % 3 !== 2).length);
  // newMonsters in review time: the monsters of priority steps not mastered yet.
  const o = { open, window: [], stuck: [] };
  const ripe = newMonsters(path, o, recs);
  assert.ok(ripe.length > 0 && open.some((i) => path[i].priority && stepTop(path[i], recs) < 0.8), "unmastered priority steps' monsters are favored");
  open.forEach((i) => stepFacts(path[i]).forEach((f) => { recs[f.key].b = 4; }));
  assert.deepEqual(newMonsters(path, o, recs), [], "none once they're mastered");
  console.log("✓ review time: half reviews, learned before mastered, unmastered steps' monsters");
}

// Borrowing in review time (borrowFacts, borrowKey): a monster asking the stratum's band may ask
// a due review of a priority step whose kind it never asks, least mastered steps first, box 3
// before box 4, never a drawing, and on Quizard's floor only what can hide a number.
{
  const { borrowFacts, borrowKey, BORROW_SHARE, stepFacts, stepTop, fightTypical } = await import("../js/learn.js");
  const { isDrawKey } = await import("../js/shapes.js");
  const path = PATHS.hall, open = path.map((_, i) => i), now = 1e10, recs = {};
  for (const i of open) if (!path[i].review) stepFacts(path[i]).forEach((f, j) => { recs[f.key] = { b: j % 4 ? 3 : 4, n: 2, c: 2, ms: 2000, t: j % 4 ? now - 20 * 60e3 : now - 2 * 86400e3 }; });
  const mon = (n) => MON.find((m) => m.n === n), minus = mon("Minustaur"), list = borrowFacts(path, recs, minus, now, open);
  assert.ok(BORROW_SHARE > 0 && BORROW_SHARE <= 1 / 3, "at most about a third of a floor's problems");
  assert.ok(list.length > 0 && list.every((f) => !asks(minus)(f.op, f.key) && !isDrawKey(f.key)), "only kinds it doesn't ask, never a drawing");
  assert.ok(list.some((f) => f.op === "○") && list.some((f) => f.op === "✓" || f.op === "="), "comparing and the equal sign");
  const tops = list.map((f) => stepTop(path[open.find((i) => !path[i].review && stepFacts(path[i]).some((x) => x.key === f.key))], recs));
  assert.ok(tops.every((t, i) => i === 0 || t >= tops[i - 1] - 1e-9), "least mastered steps first");
  const stepOf = (f) => open.find((i) => !path[i].review && stepFacts(path[i]).some((x) => x.key === f.key));
  for (const i of new Set(list.map(stepOf))) {
    const boxes = list.filter((f) => stepOf(f) === i).map((f) => recs[f.key].b);
    assert.ok(boxes.indexOf(4) === -1 || boxes.lastIndexOf(3) < boxes.indexOf(4), "box 3 before box 4 in a step");
  }
  // Not due: nothing to borrow.
  assert.deepEqual(borrowFacts(path, recs, minus, now - 3 * 86400e3, open), []);
  // Quizard hides a number: only what can hide one (none of the kinds it doesn't already ask).
  assert.ok(borrowFacts(path, recs, mon("Quizard"), now, open).every((f) => "+-×÷".includes(factOf(f.key).op)));
  // Judo Judy asks everything: nothing to borrow.
  assert.deepEqual(borrowFacts(path, recs, mon("Judo Judy"), now, open), []);
  // The no-repeat and variety rules.
  const k = borrowKey(list, [list[0].key], []);
  assert.ok(k && k.key !== list[0].key && k.band, "not one asked lately");
  assert.equal(borrowKey(list, list.map((f) => f.key), []), null);
  // HP counts the borrowed problems at their share.
  const lv = openLevels(path, open, "first").levels, base = { review: [], reviews: [], now, depth: 10, reviewTime: true };
  const a = fightTypical(minus, "first", recs, lv, base), b = fightTypical(minus, "first", recs, lv, Object.assign({ borrow: list }, base));
  assert.ok(a !== b, "borrowed problems change the typical hit");
  console.log("✓ borrowing in review time: other kinds, least mastered first, Quizard and Judy, HP");
}
