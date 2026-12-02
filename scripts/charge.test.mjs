// The Super Charge (js/charge.js, learn.js levelTypical and floorTypical): a problem's hit put on
// the floor's scale, from its level's typical answer, never its own.
import assert from "node:assert/strict";
import { FRIENDLY, CHARGE_AT, BRACE_AT, friendly, chargeFor, chargedHit, chargeBadge, chargePop, shownMax, problemScale, oneHit, ONE_HIT_MAX, chargeIn } from "../js/charge.js";
import { pool, levelTypical, floorTypical, typicalHit, hpOf, monsterHP, openLevels, factOf, BANDS } from "../js/learn.js";
import { missingOf } from "../js/missing.js";
import { stackOf } from "../js/twodigit.js";
import { WINGS, PATHS, bandOf, stepMonsters } from "../js/wings.js";
import { MON } from "../js/monsters.js";
import { PHRASE, chargeLine, chargeLines, spokenLines } from "../js/lines.js";

// Friendly numbers, nearest on a log scale.
assert.deepEqual(FRIENDLY.slice(0, 6), [2, 5, 10, 20, 50, 100]);
assert.equal(friendly(3), 2); assert.equal(friendly(4), 5); assert.equal(friendly(7.2), 10); assert.equal(friendly(14), 10);
assert.equal(friendly(15), 20); assert.equal(friendly(160), 200); assert.equal(friendly(1e9), 100000);
// Up only when the scales are CHARGE_AT apart; braced sooner, at BRACE_AT (÷2, ÷5, ÷10 …).
assert.equal(BRACE_AT, 3);
assert.equal(chargeFor(10, 10), null);
assert.equal(chargeFor(10, 10 * (CHARGE_AT - 0.01)), null);
assert.equal(chargeFor(10 * (BRACE_AT - 0.01), 10), null);
assert.deepEqual(chargeFor(30, 10), { down: 2 });
assert.deepEqual(chargeFor(40, 10), { down: 5 });
assert.deepEqual(chargeFor(80, 10), { down: 10 });
for (let r = BRACE_AT; r < 1e6; r *= 1.13) assert.ok(chargeFor(r, 1).down >= 2, "never below ÷2");
assert.deepEqual(chargeFor(4, 400), { up: 100 });
assert.deepEqual(chargeFor(7750, 80), { down: 100 });
assert.deepEqual(chargeFor(5, 80), { up: 20 });
assert.equal(chargeFor(0, 10), null); assert.equal(chargeFor(5, 0), null); assert.equal(chargeFor(null, 10), null);
for (let r = CHARGE_AT; r < 1e6; r *= 1.37) { assert.ok(chargeFor(1, r).up >= 5, "never a ×2: it would read as a crit"); assert.ok(chargeFor(r, 1).down >= 5); }
// The hit: the answer times the charge, or divided by the brace.
assert.equal(chargedHit(4, { up: 100 }), 400);
assert.equal(chargedHit(50000, { down: 1000 }), 50);
assert.equal(chargedHit(7, null), 7);
assert.equal(chargeBadge({ up: 1000 }), "⚡ Super charge ×1,000");
assert.equal(chargeBadge({ down: 10 }), "🛡️ Braced ÷10");
assert.equal(chargePop({ up: 100 }), "×100! ");
assert.equal(chargeBadge(null), "");

// The numbers a problem shows (shownMax), every kind of problem in every band: only a number on
// screen (a million compared hits in thousands), never one of × or ÷ (a product's numbers), and
// never a □ problem's hidden number.
const shownNums = (p) => (String(p.q || "").replace(/(\d),(?=\d{3})/g, "$1").match(/\d+/g) || []).map(Number);
const NEVER = new Set(["×", "÷", "R", "F", "E", "ƒ", "d", "/", "u", "D", "#", "¢", "$", "⌚", "◇", "∠", "▭", "▦", "↔", "⁙", "◐", "P"]);
const checkShown = (p, what) => {
  const v = shownMax(p);
  assert.ok(Number.isFinite(v) && v >= 0, `${what}: ${v}`);
  if (NEVER.has(p.op)) assert.equal(v, 0, `${what}: ${p.op} shows nothing it hits with`);
  if (v > 0) assert.ok(shownNums(p).includes(p.big ? v * 1000 : v), `${what}: ${v} is on screen (${p.q})`);
  return v;
};
const kinds = {};
for (const band of Object.keys(BANDS)) for (const f of pool(band)) {
  const p = factOf(f.key, Math.random), v = checkShown(p, band + " " + f.key);
  (kinds[p.op] = kinds[p.op] || []).push(v);
  if (p.op === "+" || p.op === "-") {
    if (!p.blank) { assert.equal(v, Math.max(p.x, p.y), `${f.key}: the numbers added or taken away`); checkShown(stackOf(p, true), "stacked " + f.key); }
    if (!p.blank && p.x <= 20 && p.y <= 20) for (const b of ["x", "y"]) { const q = missingOf(p, b); checkShown(q, b + " hidden " + f.key); assert.ok(shownMax(q) === Math.max(b === "x" ? p.y : p.x, p.ans), `${f.key}, ${b} hidden: the other number and the total`); }
  }
  if (p.op === "×" || p.op === "÷") assert.equal(problemScale(7, p), 7, `${f.key}: × and ÷ keep their level's scale`);
}
for (const op of ["+", "-", "Σ", "≈", "○", "…", "=", "✓", "✎"]) assert.ok(kinds[op] && kinds[op].some((v) => v > 0), `${op}: shows its numbers`);
assert.equal(shownMax(factOf("+27118,39351")), 39351);
assert.equal(shownMax(factOf("≈45000,10000")), 45000);
assert.equal(shownMax(missingOf(factOf("-13,6"), "x")), 7, "□ − 6 = 7 shows 6 and 7, not the 13");
assert.equal(shownMax(null), 0);
assert.equal(problemScale(5378, factOf("+27118,39351")), 39351);
assert.equal(problemScale(5378, factOf("+1314,1323")), 5378);

// The level's typical answer, never the problem's own: every fact in a level gets the same scale.
for (const band of Object.keys(BANDS)) {
  const byLevel = {};
  for (const f of pool(band)) (byLevel[f.level] = byLevel[f.level] || new Set()).add(levelTypical(band, f.key, {}));
  for (const [lv, s] of Object.entries(byLevel)) assert.equal(s.size, 1, `${band} level ${lv}: one typical answer for all its facts`);
}
assert.equal(levelTypical("fourth", "nope"), null);
// A review from another band (the Tables Tower's ÷ 1 in the Forge) takes its own band's level.
assert.equal(levelTypical("fourth", "÷4,1", {}), levelTypical("third", "÷4,1", {}));
// The floor's typical hit, and the typical effort of what it asks (learn.js effortOf), are what
// monster HP is built on.
const den = MON.find((m) => m.n === "The Denominator"), forgeAll = openLevels(PATHS.forge, PATHS.forge.map((_, i) => i), "fourth").levels;
{
  const { typicalEffort, fightFacts } = await import("../js/learn.js");
  const eff = typicalEffort(den, fightFacts(den, "fourth", {}, forgeAll), "fourth");
  assert.ok(eff > 1 && eff < 3, `the Forge's work counts: ${eff.toFixed(2)}`);
  assert.equal(monsterHP(den, "fourth", {}, forgeAll), Math.max(10, Math.round(floorTypical(den, "fourth", {}, forgeAll) * eff * den.hits)));
}
assert.equal(hpOf(den, [{ key: "+3,4", op: "+", ans: 7 }], "fourth"), Math.max(10, Math.round(typicalHit(den, [{ key: "+3,4", op: "+", ans: 7 }], "fourth") * den.hits)), "a quick fact: 1×");

// The Forge, with everything open: a small answer is Super Charged, a giant one braced.
{
  const t = floorTypical(den, "fourth", {}, forgeAll);
  assert.ok(chargeFor(levelTypical("fourth", "÷4,1", den), t).up >= 10, "4 ÷ 1 is charged on the Forge's boss");
  assert.ok(chargeFor(levelTypical("fourth", "≈45000,10000", den), t).down >= 10, "rounding to 50,000 finds the monster braced");
}
// The Forge's Margot-Rythm (depth 10, 2026-11-28: one 5-digit sum ended 71,431 HP): her floor
// is mostly that level, so its level isn't far from the floor's typical hit, but a big sum shows
// how big it is and is braced.
{
  const mg = MON.find((m) => m.n === "Margot-Rythm"), t = floorTypical(mg, "fourth", {}, forgeAll);
  for (const key of ["+27118,39351", "-79215,28333"]) assert.ok(chargeFor(problemScale(levelTypical("fourth", key, mg), factOf(key)), t).down >= 5, key + " is braced");
  assert.equal(chargeFor(levelTypical("fourth", "+27118,39351", mg), t), null, "its level alone wasn't");
}
// No one-shot without help (oneHit): from full HP a regular monster loses at most ONE_HIT_MAX (¾)
// of it, unless a Hero Moment or an item is in the hit; below full HP, or helped, the hit is what
// it is.
assert.equal(ONE_HIT_MAX, 0.75);
assert.equal(oneHit(500, 100, 100, false), 75, "capped at three quarters, not left on 1 HP");
assert.equal(oneHit(100, 100, 100, false), 75);
assert.equal(oneHit(80, 100, 100, false), 75);
assert.equal(oneHit(60, 100, 100, false), 60, "under the cap: unchanged");
assert.equal(oneHit(36576 * 1.5, 36576, 36576, false), 27432, "Nine-ja's power hit takes ¾");
assert.equal(oneHit(500, 100, 100, true), 500, "a Hero Moment or an item still one-shots");
assert.equal(oneHit(500, 60, 100, false), 500, "below full HP the hit is what it is");
assert.equal(oneHit(9, 8, 8, false), 6);
assert.equal(oneHit(9, 1, 1, false), 1);
// Kindergarten: never a Super Charge, and no brace (chargeIn: none in the Cellar or the Hall), with
// every monster of the Cellar and any one step or all of them open.
{
  const w = WINGS.find((x) => x.id === "cellar"), path = PATHS.cellar;
  const opens = path.map((_, i) => [i]).concat([path.map((_, i) => i)]);
  for (const open of opens) for (const name of stepMonsters(path, open, false).concat([w.boss])) {
    const m = MON.find((x) => x.n === name), bk = bandOf(w, m), lv = openLevels(path, open, bk).levels, t = floorTypical(m, bk, {}, lv);
    for (const f of pool(bk).filter((x) => lv.includes(x.level))) { const c = chargeIn("cellar", chargeFor(problemScale(levelTypical(bk, f.key, m), factOf(f.key)), t)); assert.ok(!c, `${name}: ${f.key} ${JSON.stringify(c)}`); }
  }
}

// The voice: "Super charge, times one hundred!" for each N a charge can be, "The monster braces!",
// and the first-time explanation, short and recorded.
assert.equal(chargeLine(100), "Super charge, times one hundred!");
assert.equal(chargeLine(1000), "Super charge, times one thousand!");
const said = new Set(spokenLines().map((l) => l.kind + ":" + l.text));
for (const n of chargeLines()) assert.ok(said.has("p:" + chargeLine(n)), `recorded: ${chargeLine(n)}`);
assert.ok(chargeLines().includes(friendly(CHARGE_AT)) && chargeLines().includes(100000), "every N a charge can be");
assert.ok(said.has("p:" + PHRASE.braced) && said.has("p:" + PHRASE.chargeHow));
assert.ok(PHRASE.chargeHow.split(/\s+/).length <= 12);
{
  const ls = spokenLines(), file = (t) => ls.find((l) => l.kind === "p" && l.text === t).file;
  assert.match(file(chargeLine(100)), /^phrases-fight/);
  assert.match(file(PHRASE.chargeHow), /^phrases-explain/);
}
console.log("charge ok");

// No braces in the Cellar or the Hall; charges up, and braces elsewhere, stay.
assert.equal(chargeIn("cellar", { down: 5 }), null);
assert.equal(chargeIn("hall", { down: 2 }), null);
assert.deepEqual(chargeIn("hall", { up: 10 }), { up: 10 });
assert.deepEqual(chargeIn("mines", { down: 5 }), { down: 5 });
assert.equal(chargeIn("tower", null), null);

// Below the Hall a Super Charge comes from 3× apart, as braces; the Cellar and the Hall keep 10×.
{
  const { chargeAtIn, CHARGE_AT_DEEP } = await import("../js/charge.js");
  assert.equal(chargeAtIn("cellar"), CHARGE_AT); assert.equal(chargeAtIn("hall"), CHARGE_AT);
  assert.equal(chargeAtIn("mines"), CHARGE_AT_DEEP); assert.equal(chargeAtIn("forge"), CHARGE_AT_DEEP);
  assert.deepEqual(chargeFor(55, 242, chargeAtIn("mines")), { up: 5 }, "a two-digit sum on the Centipede's floor is charged");
  assert.equal(chargeFor(55, 242, chargeAtIn("hall")), null);
}

// HP from what a fight asks (learn.js fightFacts): an earlier grade's reviews, once seen, count in
// the Hall's HP as choose mixes them in; and in the Hall they're charged at CHARGE_AT_DEEP
// (chargeAtIn's review), so the Cellar's 2–10 don't take a dozen answers on a floor of 1st grade's.
{
  const { fightFacts, reviewFacts, inBand, monsterHP: hpFor } = await import("../js/learn.js");
  const { chargeAtIn, CHARGE_AT_DEEP } = await import("../js/charge.js");
  const minus = MON.find((m) => m.n === "Minustaur"), all = PATHS.hall.map((_, i) => i), lv = openLevels(PATHS.hall, all, "first");
  const revs = reviewFacts(PATHS.hall, "first"), recs = {};
  assert.ok(revs.length > 0 && revs.every((f) => !inBand("first", f.key)), "the Hall's reviews are the Cellar's facts");
  assert.ok(inBand("first", pool("first")[0].key));
  const opts = { review: lv.review, reviews: revs };
  assert.equal(fightFacts(minus, "first", recs, lv.levels, opts).length, fightFacts(minus, "first", recs, lv.levels).length, "unseen reviews don't count");
  for (const f of revs) recs[f.key] = { b: 3, n: 1, c: 1, ms: 2000, t: 0 };
  assert.ok(fightFacts(minus, "first", recs, lv.levels, opts).length > fightFacts(minus, "first", recs, lv.levels).length, "seen ones do");
  assert.ok(hpFor(minus, "first", recs, lv.levels, opts) < hpFor(minus, "first", recs, lv.levels), "and their small answers lower the HP");
  assert.equal(chargeAtIn("hall", true), CHARGE_AT_DEEP, "a review in the Hall is charged at 3×");
  assert.equal(chargeAtIn("hall", false), CHARGE_AT);
  assert.equal(chargeAtIn("cellar", false), CHARGE_AT);
  assert.deepEqual(chargeFor(4, 20, chargeAtIn("hall", true)), { up: 5 });
}
// Depth: +10% a depth to depth 10, then +5% (wings.js depthHP).
{
  const { depthHP } = await import("../js/wings.js");
  assert.equal(depthHP(1), 1);
  assert.ok(Math.abs(depthHP(10) - 1.9) < 1e-9);
  assert.ok(Math.abs(depthHP(11) - 1.95) < 1e-9);
  assert.ok(Math.abs(depthHP(20) - 2.4) < 1e-9);
}
// HP follows what the fight will ask (learn.js fightTypical): with nothing left to learn, its
// oldest due facts (ASK_NEXT of them), which choose asks first.
{
  const { fightTypical, ASK_NEXT } = await import("../js/learn.js");
  const cent = MON.find((m) => m.n === "The Centipede"), lv = openLevels(PATHS.mines, PATHS.mines.map((_, i) => i), "second");
  const recs = {}, now = 1e10, revs = (await import("../js/learn.js")).reviewFacts(PATHS.mines, "second");
  for (const f of pool("second")) recs[f.key] = { b: 3, n: 2, c: 2, ms: 2000, t: now - 3600e3 };
  // An earlier grade's reviews, placed long before: small answers, the oldest due.
  const old = revs.filter((f) => cent.op === "mix" && f.ans <= 20).slice(0, 40);
  for (const f of old) recs[f.key] = { b: 3, n: 1, c: 1, ms: 2000, t: now - 7200e3 };
  const opts = { review: lv.review, reviews: revs };
  const flat = floorTypical(cent, "second", recs, lv.levels, opts), asked = fightTypical(cent, "second", recs, lv.levels, Object.assign({ now, depth: 10 }, opts));
  assert.ok(ASK_NEXT > 0 && old.length >= ASK_NEXT);
  assert.ok(asked < flat / 2, `the oldest due reviews set the typical hit: ${asked.toFixed(1)} against ${flat.toFixed(1)}`);
  assert.ok(asked <= 20);
  assert.equal(fightTypical(cent, "second", recs, lv.levels, opts), flat, "without now, every fact alike");
}
console.log("charge: reviews in HP, the Hall's review charge, depth");
// The message after a capped hit says what it did, and that the monster hangs on (app.js submit).
{
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(/held \? `\$\{hitWord\} for \$\{dmg\}! \$\{m\.n\} hangs on!`/.test(app), "a held hit's message");
  assert.ok(/if \(!m\.boss\) dmg = oneHit\(dmg, G\.hp, G\.max, !!mo \|\| totem > 1\);/.test(app), "a Hero Moment or an item still one-shots");
}

// Effort (learn.js effortOf): a level's own time against its band's, at most EFFORT_MAX; 1× for
// a level without one. Applied to the hit after the Super Charge (app.js submit).
{
  const { effortOf, EFFORT_MAX, pool: poolOf, BANDS: B } = await import("../js/learn.js");
  const keyIn = (band, name) => poolOf(band).find((f) => B[band].levels[f.level].name === name).key;
  assert.equal(EFFORT_MAX, 3);
  assert.equal(effortOf("fourth", keyIn("fourth", "Round to any place")), 1, "rounding: 1×");
  assert.equal(effortOf("fourth", keyIn("fourth", "× 10, 100 and 1000")), 1);
  assert.equal(effortOf("fourth", keyIn("fourth", "Two-digit × two-digit")), 3, "27 × 23: 27 s against 8, capped at 3×");
  assert.equal(effortOf("fourth", keyIn("fourth", "Divide by one digit")), 3, "its own effort: 3×");
  assert.equal(effortOf("fourth", keyIn("fourth", "Multiply by one digit")), 3);
  assert.equal(effortOf("fourth", keyIn("fourth", "Remainders")), 18000 / 8000, "by its time");
  assert.equal(effortOf("second", keyIn("second", "Add within 1000, regrouping")), 10000 / 6000);
  assert.equal(effortOf("kinder", poolOf("kinder")[0].key), 1, "no level times: 1× everywhere");
  assert.equal(effortOf("nope", "+1,1"), 1);
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(/const effort = effortOf\(curBand\(\), G\.cur\.key\);/.test(app), "the hit's effort goes by its own band (the exam's, a borrowed review's)");
  assert.ok(/chargedHit\(G\.cur\.ans, G\.cur\.charge\) \* effort \* \(crit \? 2 : 1\)/.test(app), "after the charge, before crits, traits and the rest");
  console.log("charge: effort");
}
// The effort shown on a hit (effortTag): only over 1×, rounded to ×1.5, ×2 or ×3.
{
  const { effortTag } = await import("../js/charge.js");
  assert.equal(effortTag(1), "");
  assert.equal(effortTag(undefined), "");
  assert.deepEqual([4 / 3, 5 / 3, 1.875, 2, 2.25, 2.5, 3].map(effortTag), ["Hard work ×1.5!", "Hard work ×1.5!", "Hard work ×2!", "Hard work ×2!", "Hard work ×2!", "Hard work ×3!", "Hard work ×3!"]);
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(/held \? "Hangs on!\\n" : work \? work \+ "\\n" : G\.cur\.charge \? chargePop/.test(app), "one line over the hit: the effort before the charge");
  assert.ok(/bonus\.power \? `\$\{work \? work \+ " " : ""\}/.test(app), "and in front of the message");
  console.log("charge: effort shown");
}
