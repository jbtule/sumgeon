// Monster traits: each rule, and that every monster on a Wing has its badge (but Plusquito).
import assert from "node:assert/strict";
import { TRAITS, TRAITS_IN, traitOf, charged, fourthDown, prefers, hitBy, atHalf } from "../js/traits.js";
import { MON, bossForm } from "../js/monsters.js";
import { WINGS, cursedMonster } from "../js/wings.js";
import { choose, pool } from "../js/learn.js";

const mon = (n) => MON.find((m) => m.n === n);
for (const w of WINGS) for (const n of w.pool.concat([w.boss])) {
  if (n === "Plusquito" || n === "Polly-Gon") assert.equal(traitOf(mon(n)), null, `${n} has no trait`);
  else assert.ok(traitOf(mon(n)), `${n} has a trait`);
}
for (const t of Object.values(TRAITS)) assert.ok(t.text.split(" ").length <= 10 && t.icon && t.name);

// Minustaur charges every 4th problem.
assert.deepEqual([0, 1, 2, 3, 4, 7].map((n) => charged(mon("Minustaur"), n)), [false, false, false, true, false, true]);
assert.equal(charged(mon("Plusquito"), 3), false);

// Hits.
assert.equal(hitBy(mon("Timesaur"), 8, "8", false, { op: "×", armored: true }).mult, 0.5, "an armored problem");
assert.equal(hitBy(mon("Timesaur"), 8, "8", false, { op: "×" }).mult, 1, "a small answer on a plain problem");
assert.equal(hitBy(mon("Timesaur"), 72, "72", false, { op: "×", armored: true }).mult, 0.5, "and a big one on an armored problem");
assert.equal(hitBy(mon("Make-Ten Golem"), 7, "7", false, { op: "-", q: "10 − 3 =" }).mult, 2);
assert.equal(hitBy(mon("Make-Ten Golem"), 9, "9", false, { op: "+", q: "4 + 5 =" }).mult, 1);
assert.equal(hitBy(mon("Sigma Rex"), 6, "6", false).mult, 1, "Sigma Rex isn't armored until half HP");
assert.equal(hitBy(mon("Sigma Rex"), 6, "6", true).mult, 0.5);
assert.equal(hitBy(cursedMonster(5), 15, "15", false).mult, 2, "Lucky Number");
assert.equal(hitBy(cursedMonster(5), 12, "12", false).mult, 1);
assert.match(traitOf(cursedMonster(3)).text, /a 3 hit double/);

// Half HP.
assert.equal(atHalf(mon("Divvy")).split, true);
assert.ok(atHalf(mon("Sigma Rex")).note);
assert.equal(atHalf(mon("Timesaur")), null);

// Starbot asks ×5 and ×10 facts more often.
const like = prefers(mon("Starbot"));
assert.equal(like("×5,7"), true); assert.equal(like("×3,4"), false); assert.equal(like("÷10,5"), true);
const recs = Object.fromEntries(pool("third").map((p) => [p.key, { b: 3, n: 3, c: 3, ms: 2000, t: 0 }]));
let s = 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
let hits = 0;
for (let i = 0; i < 1000; i++) if (like(choose("third", recs, { now: 1e12, rnd, op: "×", like }))) hits++;
assert.ok(hits > 650, `Starbot asked ×5/×10 facts ${hits} times in 1000`);
// The Centipede: 100 or more in the problem hits double.
assert.equal(hitBy(mon("The Centipede"), 120, "120", false, { op: "+", q: "100 + 20 =" }).mult, 2);
assert.equal(hitBy(mon("The Centipede"), 120, "120", false, { op: "+", q: "60 + 60 =" }).mult, 1, "the answer's size alone doesn't");
// What each monster asks at all: comparing for Chompers, balancing for the Twins, the Hall's
// whole mix for Judo Judy, never either for the arithmetic monsters; Quizard balances too.
import { asks, flipOf } from "../js/traits.js";
import { factOf, keyOf, record as recordAnswer } from "../js/learn.js";
import { missingOf } from "../js/missing.js";
import { balanceFacts } from "../js/balance.js";
assert.ok(asks(mon("Chompers"))("○") && asks(mon("Chompers"))("more") && !asks(mon("Chompers"))("+"));
assert.ok(asks(mon("Equal Twins"))("=") && !asks(mon("Equal Twins"))("○"));
assert.ok(["+", "-", "○", "="].every((op) => asks(mon("Judo Judy"))(op)), "Judo Judy asks the Hall's whole mix");
assert.equal(mon("The Unknown"), undefined, "The Unknown is retired");

// Flip (Judo Judy): + with the smaller number first is thrown to the bigger first. Same answer,
// same fact key (turnarounds share one), so the fact's record is the same either way.
const judy = mon("Judo Judy");
assert.deepEqual(traitOf(judy), { icon: "🥋", name: "Flip", text: "Flips your sums: same answer" });
const three8 = factOf("+3,8", () => 0.9); // not turned around: 3 + 8
assert.equal(three8.q, "3 + 8");
const thrown = flipOf(judy, three8);
assert.ok(thrown && thrown.flipped);
assert.deepEqual([thrown.x, thrown.y, thrown.q, thrown.ans], [8, 3, "8 + 3", 11], "8 + 3, the same answer");
assert.equal(thrown.key, three8.key);
assert.equal(keyOf(thrown), keyOf(three8), "the turnaround shares the fact's key");
assert.equal(three8.q, "3 + 8", "the original problem isn't changed");
assert.equal(flipOf(judy, factOf("+3,8", () => 0)), null, "already the bigger first (8 + 3)");
assert.equal(flipOf(judy, factOf("+4,4", () => 0)), null, "a double has nothing to flip");
assert.equal(flipOf(judy, factOf("-8,3", () => 0)), null, "taking away doesn't turn around");
assert.equal(flipOf(judy, missingOf(three8, "x")), null, "a hidden number stays where it is");
for (const f of balanceFacts().slice(0, 40)) assert.equal(flipOf(judy, f), null, "comparing and balancing stay as they are");
// Two-digit sums in the Hall (add tens, 10 more): 20 + 34 is thrown to 34 + 20.
assert.equal(flipOf(judy, { op: "+", x: 20, y: 34, ans: 54, q: "20 + 34" }).q, "34 + 20");
for (const n of ["Plusquito", "Make-Ten Golem", "Equal Twins"]) assert.equal(flipOf(mon(n), three8), null, `${n} doesn't flip`);
// An answer on the flipped problem lands on the same record.
const recs2 = {};
recs2[thrown.key] = recordAnswer(recs2[thrown.key], { ok: true, ms: 1500, hinted: false, now: 1, fluentMs: 4000 });
assert.ok(recs2["+3,8"] && recs2["+3,8"].n === 1, "the flipped answer counts for +3,8");
// Judy's hits are plain.
assert.equal(hitBy(judy, 11, "11", false).mult, 1);
assert.ok(asks(mon("Quizard"))("=") && asks(mon("Quizard"))("+") && !asks(mon("Quizard"))("○"));
for (const n of ["Plusquito", "Minustaur", "Timesaur", "Haberhasher"]) assert.ok(asks(mon(n))("+") && !asks(mon(n))("○") && !asks(mon(n))("="), n);
console.log("✓ traits");

// The grade strata's new monsters (M5 step 3): each trait, and what each asks.
import { isDouble, isDice, regroups, flashOf, dieSvg } from "../js/traits.js";
import { pool as poolOf, monsterHP } from "../js/learn.js";
import { threeFacts, tenOf } from "../js/three.js";
import { arrayFacts } from "../js/arrays.js";
import { lookOf, LOOKS } from "../js/monsters.js";
{
  const look = (n) => lookOf(mon(n), 1); // the first look asks and hits as its monster does
  for (const n of ["Pipsqueak", "Doublet", "Triceraplus", "Margot-Rythm", "Squaresquatch", "Halfling"]) {
    assert.ok(traitOf(mon(n)) && traitOf(look(n)) === traitOf(mon(n)), `${n} has a trait, and so do its looks`);
    assert.ok(traitOf(mon(n)).text.length <= 40, `${n}'s trait fits on a line on an iPhone: ${traitOf(mon(n)).text}`);
  }
  // What a monster asks, over a whole band: the facts it can get there at all.
  const asked = (n, band) => poolOf(band).filter((f) => asks(mon(n))(f.op, f.key));

  // Pipsqueak (Cellar): sums of two dice-sized numbers, 1 to 6, and nothing else.
  const pip = asked("Pipsqueak", "kinder");
  assert.ok(pip.length === 19 && pip.every((f) => f.op === "+" && /^\+[1-6],[1-6]$/.test(f.key)), "Pipsqueak asks dice sums");
  assert.ok(pip.some((f) => f.level === 0), "there are dice sums from the first level");
  assert.ok(isDice("+", "+3,5") && !isDice("+", "+0,4") && !isDice("+", "+4,7") && !isDice("-", "-5,3") && !isDice("+", "□+3,7"));
  // Flash: a dice sum comes as dice; anything else, or anyone else, as it is.
  const pq = mon("Pipsqueak"), p35 = factOf("+3,5", () => 0.9), shown = flashOf(pq, p35);
  assert.ok(shown && shown.dice && shown.x === 3 && shown.y === 5 && shown.ans === 8 && shown.key === "+3,5", "the same problem, as dice");
  assert.equal(flashOf(look("Pipsqueak"), p35).dice, true, "a look flashes dice too");
  assert.equal(flashOf(mon("Plusquito"), p35), null);
  assert.equal(flashOf(pq, missingOf(p35, "x")), null, "a hidden number isn't a die");
  assert.equal(flashOf(pq, factOf("+0,4", () => 0)), null, "no die shows zero");
  assert.equal(p35.dice, undefined, "the original problem isn't changed");
  for (let n = 1; n <= 6; n++) assert.equal((dieSvg(n).match(/<circle/g) || []).length, n, `a die showing ${n} has ${n} pips`);
  assert.equal(hitBy(pq, 8, "8", false, shown).mult, 1, "Flash doesn't change damage");
  // The dice stay dice (counting the dots is the point): no timer turns them into numbers; only the
  // open hint puts the numbers beside them (app.js probUI, .dn.told).
  assert.equal((await import("../js/traits.js")).FLASH_MS, undefined, "no flip-to-numbers delay");
  const appSrc = (await import("node:fs")).readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(!/diceFlash/.test(appSrc), "nothing flips the dice into numbers by itself");
  assert.ok(/G\.hinted \? `<b class="dnum"/.test(appSrc), "the open hint shows each die's number");

  // Doublet (Hall): doubles and taking half away, from every kind the Hall has them in.
  const dbl = asked("Doublet", "first").map((f) => f.key);
  for (const k of ["+6,6", "+9,9", "-16,8", "+40,40", "□+7,7", "□-12,6"]) assert.ok(dbl.includes(k), `Doublet asks ${k}`);
  assert.ok(dbl.every((k) => isDouble(k.replace("□", "")[0], k)), "Doublet asks only doubles");
  assert.ok(!isDouble("+", "+6,7") && !isDouble("-", "-15,7") && !isDouble("○", "○x") && !isDouble("+", "Σ4,6,4"));
  // With only the first level open (no doubles in it), Doublet asks the doubles of the lowest level that has them.
  const dRecs = {};
  for (let i = 0; i < 200; i++) assert.ok(isDouble(...(() => { const k = choose("first", dRecs, { now: 0, rnd: Math.random, asks: asks(mon("Doublet")), open: [0] }); return [poolOf("first").find((f) => f.key === k).op, k]; })()));

  // Triceraplus (Hall): its own strand of three numbers, two of them making ten; no one else adds three.
  const tri = asked("Triceraplus", "three");
  assert.equal(tri.length, 20);
  assert.ok(tri.every((f) => f.op === "Σ") && !poolOf("first").some((f) => f.op === "Σ"), "a strand, not the Hall's band");
  for (const f of threeFacts()) { const t = tenOf(f); assert.ok(t && t.ten[0] + t.ten[1] === 10 && f.ans === 10 + t.rest && f.ans > 10 && f.ans < 20, f.q); }
  for (const n of ["Quizard", "Equal Twins", "Chompers", "Doublet", "Minustaur", "Plusquito"]) assert.ok(!asks(mon(n))("Σ", "Σ4,6,3"), `${n} doesn't add three numbers`);
  assert.deepEqual([factOf("Σ4,6,3").q, factOf("Σ4,6,3").ans], ["4 + 6 + 3", 13]);
  assert.ok(monsterHP(mon("Triceraplus"), "three", {}) >= 30, "Triceraplus's HP is from its own sums");

  // Margot-Rythm (Mines): regrouping hits double, in any place; nothing else changes.
  const mg = mon("Margot-Rythm"), P = (op, x, y) => ({ op, x, y, ans: op === "+" ? x + y : x - y });
  assert.deepEqual([P("+", 27, 15), P("-", 52, 28), P("+", 395, 10), P("-", 405, 10), P("+", 38, 25)].map(regroups), [true, true, true, true, true]);
  assert.deepEqual([P("+", 23, 15), P("-", 58, 28), P("+", 345, 100), P("-", 345, 10), P("+", 30, 40)].map(regroups), [false, false, false, false, false]);
  assert.deepEqual(hitBy(mg, 42, "42", false, P("+", 27, 15)), { mult: 2, note: "Regrouped! Double damage" });
  assert.equal(hitBy(mg, 38, "38", false, P("+", 23, 15)).mult, 1);
  assert.equal(hitBy(look("Margot-Rythm"), 42, "42", false, P("+", 27, 15)).mult, 2, "a look carries the one too");
  assert.equal(hitBy(mon("Haberhasher"), 42, "42", false, P("+", 27, 15)).mult, 1, "only Margot-Rythm");
  assert.equal(hitBy(mg, 42, "42", false).mult, 1, "no problem, no double");
  // It asks the Mines' + and −, and the regrouping level has both kinds.
  assert.ok(asked("Margot-Rythm", "second").length === poolOf("second").filter((f) => f.op !== "#" && f.op !== "W" && !f.key.startsWith("□")).length, "not place value, stories or missing addends");
  const regroupLevel = poolOf("second").filter((f) => f.level === 1).map((f) => factOf(f.key, () => 0.9));
  assert.ok(regroupLevel.every(regroups), "every fact in the regrouping level regroups");

  // Squaresquatch (Mines): its own strand of arrays, 2 to 5 rows of 2 to 5.
  const arr = poolOf("arrays");
  assert.equal(arr.length, 16);
  assert.ok(arr.every((f) => f.op === "▦") && asks(mon("Squaresquatch"))("▦", "▦3,5"));
  assert.deepEqual([factOf("▦3,5").q, factOf("▦3,5").ans], ["5 + 5 + 5 = □", 15]);
  assert.deepEqual(arrayFacts().map((f) => f.ans).sort((a, b) => a - b).slice(0, 2), [4, 6]);
  assert.ok(!poolOf("third").some((f) => f.key[0] === "▦"), "arrays aren't the Tower's times tables");

  // Halfling (Tower): fractions only, even before the fractions levels are open: the number line
  // first (batch 2), as the school teaches it.
  const hf = asked("Halfling", "third");
  assert.ok(hf.length === 24 + 35 + 18 + 24 && hf.every((f) => "/↔".includes(f.op) || (f.op === "○" && f.key.includes("/"))));
  // Chompers visiting the Tower compares fractions, and only them.
  const cf = asked("Chompers", "third");
  assert.ok(cf.length === 24 && cf.every((f) => f.op === "○" && f.key.includes("/")));
  for (let i = 0; i < 100; i++) assert.equal(choose("third", {}, { now: 0, asks: asks(mon("Halfling")), open: [8, 9, 10] })[0], "↔", "fractions on a number line first");
  assert.ok(asks(mon("Halfling"))("/", "/1,2,4") && !asks(mon("Halfling"))("×", "×3,4"));
  assert.ok(LOOKS.Halfling.length === 4);

  // Batch 1: Tick-Tockus asks only the time and Slimelipsis only its patterns (and odd and even),
  // and no one else asks either.
  const tt = mon("Tick-Tockus"), sl = mon("Slimelipsis");
  assert.deepEqual([traitOf(tt).name, traitOf(sl).name], ["Tick Tock", "What's Next"]);
  for (const b of ["timeH", "timeM", "timeT"]) assert.equal(asked("Tick-Tockus", b).length, poolOf(b).length, b);
  for (const b of ["patK", "patH", "patM"]) assert.equal(asked("Slimelipsis", b).length, poolOf(b).length, b);
  assert.ok(asks(tt)("⌚", "⌚h3") && !asks(tt)("+", "+3,4") && !asks(tt)("…", "…2,4,6,□"));
  assert.ok(asks(sl)("…", "…2,4,6,□") && asks(sl)("◐", "◐e2,3,5,7,8") && !asks(sl)("⌚", "⌚h3"));
  for (const n of ["Plusquito", "Quizard", "Haberhasher", "Timesaur", "Chompers", "Make-Ten Golem"]) {
    assert.ok(!asks(mon(n))("⌚", "⌚h3") && !asks(mon(n))("…", "…2,4,6,□") && !asks(mon(n))("◐", "◐e2,3,5,7,8"), `${n} never tells time or counts patterns`);
  }
  assert.ok(asks(look("Tick-Tockus"))("⌚", "⌚h3") && asks(look("Slimelipsis"))("◐", "◐e2,3,5,7,8"), "a look asks what its monster does");
  assert.equal(hitBy(tt, 30, "30", false, factOf("⌚t3:30")).mult, 1, "no damage rule: the trait is what it asks");

  // Batch 2: the Equal Twins say whether an equation is true (and fix it), and only they (and
  // Judo Judy, the Hall's whole mix) do; Margot-Rythm asks the Mines' + and −, not place value,
  // which Haberhasher asks; Trollar's dollars are his strand's; Halfling's number line.
  const tw = mon("Equal Twins");
  assert.ok(asks(tw)("✓", "✓4+2=7") && asks(tw)("✎", "✎4+2=7") && asks(tw)("=", "=3+4,□+5") && !asks(tw)("+", "+3,4"));
  assert.ok(asks(mon("Judo Judy"))("✓", "✓4+2=7"));
  for (const n of ["Plusquito", "Quizard", "Chompers", "Doublet", "Triceraplus", "Haberhasher"]) assert.ok(!asks(mon(n))("✓", "✓4+2=7") && !asks(mon(n))("✎", "✎4+2=7"), `${n} never asks true or false`);
  assert.ok(asks(mon("Haberhasher"))("#", "#b345") && !asks(mon("Margot-Rythm"))("#", "#b345") && asks(mon("Margot-Rythm"))("+", "+38,25"));
  assert.ok(asks(mon("Trollar"))("$", "$20,5,1"));
  assert.ok(poolOf("coins").some((f) => f.op === "$") && !poolOf("coinsK").some((f) => f.op === "$"), "dollars are the Mines' coins strand");
  assert.ok(asked("Equal Twins", "first").every((f) => "=✓✎".includes(f.op)));
  assert.ok(asked("Haberhasher", "second").every((f) => "+-#W".includes(f.op)));
}
console.log("✓ new monsters' traits");

// The Fraction Forge's (4th grade): Quarterjack's fourth down, Dotty's answers ending in 0,
// Boomainder's leftovers (the remainder hits too), The Denominator's 1000 or more, and the
// Megaminator's Overload (every 4th problem charged). What each asks.
{
  const { MON: M } = await import("../js/monsters.js");
  const { bossForm: bf } = await import("../js/monsters.js");
  const { remFact } = await import("../js/fourth.js");
  const by = (n) => M.find((m) => m.n === n);
  // Quarterjack's fourth down: every 4th problem on its floor, and a right answer on it (the
  // problem's down) is a touchdown, double; any other answer, multiple of 4 or not, is plain.
  assert.deepEqual([0, 1, 2, 3, 4, 7].map((n) => fourthDown(by("Quarterjack"), n)), [false, false, false, true, false, true]);
  assert.ok(!fourthDown(by("Dotty"), 3) && !charged(by("Quarterjack"), 3), "only Quarterjack has downs, and they aren't charged");
  const td = hitBy(by("Quarterjack"), 3, "3", false, { op: "/", ans: 3, down: true });
  assert.ok(td.mult === 2 && td.bark === "touchdown" && /^Touchdown!/.test(td.note), "a touchdown hits double");
  assert.equal(hitBy(by("Quarterjack"), 12, "12", false, { op: "ƒ", ans: 12 }).mult, 1);
  assert.equal(hitBy({ n: "Showtime Jack", base: "Quarterjack" }, 5, "5", false, { down: true }).mult, 2, "its looks score too");
  assert.equal(hitBy(by("Dotty"), 70, "70", false).mult, 2);
  assert.equal(hitBy(by("Dotty"), 47, "47", false).mult, 1);
  const r = remFact(29, 4);
  assert.equal(Math.round(r.ans * hitBy(by("Boomainder"), r.ans, "71", false, r).mult), 8, "7 R 1 hits for 8");
  assert.equal(hitBy(by("The Denominator"), 1200, "1200", false, { op: "+", q: "1,000 + 200 =" }).mult, 2);
  assert.equal(hitBy(by("The Denominator"), 1200, "1200", false, { op: "×", q: "300 × 4 =" }).mult, 1, "a thousand only in the answer: no");
  const mm = bf(by("The Denominator"), "mega");
  assert.ok(charged(mm, 3) && !charged(mm, 2) && !charged(by("The Denominator"), 3), "Overload: every 4th problem");
  const q = asks(by("Quarterjack")), d = asks(by("Dotty")), b = asks(by("Boomainder"));
  assert.ok(q("/", "/3,4,8") && q("ƒ", "ƒ3/8+2/8") && q("○", "○2/3,3/4") && !q("ƒ", "ƒ3/10+4/100") && !q("○", "○0.5,0.45") && !q("×", "×6,243"));
  assert.ok(d("d", "d0.47/100") && d("ƒ", "ƒ3/10+4/100") && d("○", "○0.5,0.45") && !d("/", "/3,4,8"));
  assert.ok(b("R", "R29,4") && b("÷", "÷936,3") && !b("×", "×6,243"));
  assert.ok(asks(by("Polly-Gon"))("∠", "∠r40") && !asks(by("Timesaur"))("∠", "∠r40"));
  // Measurement: every conversion and story has exactly one asker in the Forge (the boss
  // doesn't either). Time is Tick-Tockus's, money Trollar's, the rest Rulerpillar's.
  for (const f of pool("fourth").filter((p) => p.op === "u" || /^Wu/.test(p.key))) {
    const fw = WINGS.find((x) => x.id === "forge"), who = fw.pool.concat([fw.boss]).filter((n) => asks(by(n))(f.op, f.key));
    const want = /hr|min|day|wk|^Wub/.test(f.key) ? "Tick-Tockus" : /\$/.test(f.key) ? "Trollar" : "Rulerpillar";
    assert.deepEqual(who, [want], f.key);
  }
  for (const [w, t] of Object.entries(TRAITS_IN)) for (const n of Object.keys(t)) {
    assert.ok(WINGS.find((x) => x.id === w).pool.includes(n), `${n} visits ${w}`);
    assert.ok(t[n].text.length <= 36 && (t[n].own || t[n].name === traitOf(by(n)).name) && traitOf(by(n), w) === t[n], `${n} in ${w}`);
    assert.equal(!!t[n].tag, !!t[n].say);
  }
  console.log("✓ the Forge's traits");
}

// Visible and predictable (2026-11-29): bonuses by the numbers a problem shows, armor every 3rd
// problem, and countdowns from half HP, never by an answer's size, which a kid can't choose.
{
  const { tenIn, hundredIn, thousandIn, regroupCount, armoredAt, countDown, countdownBadge, COUNTDOWN } = await import("../js/traits.js");
  const P = (op, x, y, q) => ({ op, x, y, ans: op === "+" ? x + y : x - y, q: q || `${x} ${op === "+" ? "+" : "−"} ${y} =` });
  // Ten Smash, Hundred Legs, Heavy Metal: a number in the problem.
  assert.ok(tenIn({ q: "7 + □ = 10" }) && tenIn({ q: "10 − 3 =" }) && tenIn({ q: "14 − 4 =" }));
  assert.ok(!tenIn({ q: "5 + 5 =" }) && !tenIn({ q: "4 + 3 =" }) && !tenIn(null), "a 10 only in the answer isn't shown");
  assert.ok(hundredIn({ q: "345 + 210 =" }) && !hundredIn({ q: "47 + 68 =" }));
  assert.ok(thousandIn({ q: "4,500 + 300 =" }) && !thousandIn({ q: "999 + 1 =" }));
  // A place-value mat in the picture shows its value as flats and rods (blocks to a number, odd splits).
  const { factOf: fact } = await import("../js/learn.js");
  assert.ok(hundredIn(fact("#b532")) && hundredIn(fact("#o2,15,3")) && hundredIn(fact("#o33,1")), "a mat of 100 or more");
  assert.ok(hundredIn(fact("#e916")) && hundredIn(fact("#t370")), "expanded form and tens in 370 show it in words");
  assert.ok(!hundredIn({ key: "#b47", q: "What number? □", ans: 47 }), "a mat under 100");
  assert.ok(!hundredIn({ key: "+47,68", q: "47 + 68", ans: 115 }), "an answer over 100 alone isn't shown");
  const golem = mon("Make-Ten Golem");
  assert.equal(hitBy(golem, 3, "3", false, { op: "+", q: "7 + □ = 10", ans: 3 }).mult, 2, "make 10 smashes");
  assert.equal(hitBy(golem, 10, "10", false, P("+", 5, 5)).mult, 1, "5 + 5 doesn't show a 10");
  // Carry the One: one regroup, not two (most of the Forge's five-digit sums regroup in two or more).
  assert.deepEqual([P("+", 27, 15), P("+", 287, 359), P("-", 403, 158), P("+", 23, 15)].map(regroupCount), [1, 2, 2, 0]);
  assert.equal(hitBy(mon("Margot-Rythm"), 646, "646", false, P("+", 287, 359)).mult, 1, "two regroups: no double");
  assert.equal(hitBy(mon("Margot-Rythm"), 61, "61", false, P("+", 46, 15)).mult, 2);
  // Timesaur: every 3rd problem on its floor is armored (counted from 0, as a charge is).
  assert.deepEqual([0, 1, 2, 3, 4, 5, 8].map((n) => armoredAt(mon("Timesaur"), n)), [false, false, true, false, false, true, true]);
  assert.ok(![0, 1, 2, 3].some((n) => armoredAt(mon("Starbot"), n)), "only Timesaur");
  assert.ok(armoredAt({ n: "Baby Timesaur", base: "Timesaur" }, 2), "its looks too");
  // A countdown: COUNTDOWN right hits, then it ends (a miss doesn't call countDown).
  assert.equal(COUNTDOWN, 3);
  let cd = { kind: "armor", left: COUNTDOWN };
  const seen = [];
  while (cd) { seen.push(countdownBadge(cd)); cd = countDown(cd); }
  assert.deepEqual(seen, ["🛡️ ×3", "🛡️ ×2", "🛡️ ×1"], "three hits, then the armor drops");
  assert.equal(countdownBadge({ kind: "curl", left: 2 }), "🐛 ×2");
  assert.equal(countDown(null), null);
  // Sigma Rex's second wind: half damage while its countdown is on, whatever the hit's size.
  assert.equal(hitBy(mon("Sigma Rex"), 72, "72", true, { op: "×" }).mult, 0.5);
  assert.equal(hitBy(mon("Sigma Rex"), 6, "6", false, { op: "×" }).mult, 1, "no countdown, no armor");
  const half = atHalf(mon("Sigma Rex"));
  assert.deepEqual(half.countdown, { kind: "armor", left: 3 });
  assert.ok(!atHalf(mon("Timesaur")) && !atHalf(mon("Make-Ten Golem")), "no countdown for these");
  // Kept in a saved run, and a run saved before countdowns (no cd) still loads.
  const { countdownFrom } = await import("../js/traits.js");
  assert.deepEqual(countdownFrom({ kind: "armor", left: 2 }, half), { kind: "armor", left: 2 });
  assert.equal(countdownFrom(undefined, half), null, "an older run: none");
  assert.equal(countdownFrom({ kind: "curl", left: 2 }, half), null, "not this monster's kind");
  assert.equal(countdownFrom({ kind: "armor", left: 9 }, half), null);
  assert.equal(countdownFrom({ kind: "armor", left: 2 }, null), null);
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(/cd: G\.cd \|\| null/.test(app) && /G\.cd = countdownFrom\(s\.cd, half\)/.test(app), "the countdown is saved and restored");
  assert.ok(/if \(shielded\) \{ G\.cd = countDown\(G\.cd\); \}/.test(app), "it counts down on right hits only (submit)");
  assert.ok(/G\.cur\.armored = true/.test(app) && /\$\("armor"\)\.hidden = !armor/.test(app), "Timesaur's 🛡️ shows before answering");
}
// Hits: Divvy 4 (its split adds no HP), Sigma Rex 6 like the other bosses, the Equal Twins 3 (their
// hidden numbers are small).
assert.deepEqual(["Divvy", "Sigma Rex", "Equal Twins"].map((n) => mon(n).hits), [4, 6, 3]);
// The Parenthesis Pyramid (5th grade): Shoutandcomma unwraps at half HP (its legend form stays
// gold), then asks place value most; the Megamummy's sandstorm is a charge every 4th problem.
{
  const sc = mon("Shoutandcomma"), mega = bossForm(sc, "mega"), gold = bossForm(sc, "legend");
  assert.equal(traitOf(sc).name, "Unwrap");
  assert.equal(atHalf(sc).unwrap, true);
  assert.equal(atHalf(mega).unwrap, true);
  assert.equal(atHalf(gold).unwrap, false);
  assert.equal(prefers(sc, false), null);
  assert.ok(prefers(sc, true)("N0.4,0.04") && !prefers(sc, true)("Vc3,2,2"));
  assert.ok(!charged(sc, 3) && charged(mega, 3) && charged(gold, 3) && !charged(mega, 2));
  // Who asks chapter 1's facts: Squaresquatch volume, Dotty a fraction as a decimal, Quarterjack
  // a decimal as a fraction, both the fraction-and-decimal comparisons, Haberhasher place value.
  assert.ok(asks(mon("Squaresquatch"))("V", "Vc3,2,2"));
  assert.ok(asks(mon("Dotty"))("Q", "Qd3/4") && !asks(mon("Dotty"))("Q", "Qf0.6"));
  assert.ok(asks(mon("Quarterjack"))("Q", "Qf0.6") && !asks(mon("Quarterjack"))("Q", "Qd3/4"));
  assert.ok(asks(mon("Dotty"))("○", "○3/4,0.7") && asks(mon("Quarterjack"))("○", "○3/4,0.7"));
  assert.ok(asks(mon("Haberhasher"))("N", "Nw4.025"));
  assert.equal(traitOf(mon("Squaresquatch"), "pyramid").text, "Stack the squares: count the cubes");
  // Every monster of the Pyramid's chapter 1 has something to ask there.
  const fifth = pool("fifth");
  for (const n of ["Squaresquatch", "Haberhasher", "Dotty", "Quarterjack", "Chompers", "Shoutandcomma"]) assert.ok(fifth.some((f) => asks(mon(n))(f.op, f.key)), n);
}
console.log("✓ traits: shown numbers, armor every 3rd, countdowns");
