// The Legend boss (DESIGN.md §14.2): when it's ready (LEGEND_AT of the priority facts mastered)
// and where it waits (the next mega depth, then a trial's end), the final exam's choice of facts
// (every kind, mixed, the ones not mastered first, weighted to the ones that took longest, none
// twice) and its size, and what's saved.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { WINGS, PATHS, bossAt, runFloors, legendFacts, legendShare, legendReady, legendDue, legendBeaten, openLegend, beatLegend, priorityFacts, LEGEND_HP, BOSS_HP, LEGEND_AT, LEGEND_PASS, LEGEND_NEAR, TRIAL, TRIAL_NEAR, legendAt, legendHere, legendTrial, failLegend, trialFor, nextMega, MEGA_EVERY } from "../js/wings.js";
import { examFacts, examKey, examRound, examSize, EXAM_ROUNDS, struggle, topBox, hpOf, record, BANDS } from "../js/learn.js";
import { MON, bossForm } from "../js/monsters.js";
import { traitOf, mega, hitBy, charged, flipOf } from "../js/traits.js";
import { isDrawKey } from "../js/shapes.js";
import { PHRASE, spokenLines, spriteFor } from "../js/lines.js";
import { openStore } from "../js/store.js";

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mastered = (w) => Object.fromEntries(legendFacts(w).map((f) => [f.key, { b: 4, n: 4, c: 4, ms: 2000, t: 1 }]));

// The strata whose paths are whole (the Pyramid's is being built: its Legend waits, below).
const BUILT = WINGS.filter((w) => !w.building);
// When it's ready: LEGEND_AT of the priority facts (drawn shapes aside) mastered, and only those.
for (const w of BUILT) {
  const fs = legendFacts(w), path = PATHS[w.id];
  assert.ok(fs.length > 50, `${w.id}: ${fs.length} facts to master`);
  assert.ok(fs.every((f) => !isDrawKey(f.key)), "a drawing needs a touch screen, so it isn't required");
  assert.ok(priorityFacts(w).some((f) => isDrawKey(f.key)) === fs.length < priorityFacts(w).length);
  // Only priority steps, never review steps (an earlier grade's) or the rest (time, patterns…).
  const prio = new Set(path.filter((s) => s.priority && !s.review).flatMap((s) => s.parts.map(([b, L]) => b + ":" + L)));
  assert.ok(fs.every((f) => prio.has(f.band + ":" + f.level)), `${w.id}: priority steps only`);
  const recs = mastered(w);
  assert.equal(legendShare(w, recs), 1);
  assert.ok(legendReady(w, recs) && legendDue(w, {}, recs));
  // LEGEND_AT of them mastered (memorized facts one by one, skills by class, masteredSet) and the
  // rest learned: ready, exactly when the share reaches it, and not a fact before.
  assert.equal(LEGEND_AT, 0.8);
  const part = (n) => Object.fromEntries(fs.map((f, i) => [f.key, { b: i < n ? 4 : 3, n: 3, c: 3, ms: 2000, t: 1 }]));
  let first = fs.length;
  for (let n = 0; n <= fs.length; n++) if (legendShare(w, part(n)) >= LEGEND_AT) { first = n; break; }
  assert.ok(first > 0 && legendReady(w, part(first)) && legendDue(w, {}, part(first)), `${w.id}: ready at ${first} of ${fs.length} mastered`);
  assert.ok(!legendReady(w, part(first - 1)) && !legendDue(w, {}, part(first - 1)), `${w.id}: one short isn't`);
  assert.ok(first <= Math.ceil(LEGEND_AT * fs.length), `${w.id}: never more than 80% of the facts one by one`);
  assert.ok(!legendDue(w, {}, {}), "nothing learned: no Legend");
  assert.ok(legendDue(w, {}, {}, true), "?legend treats the stratum as mastered");
  // The other steps' facts don't hold it up.
  const others = path.filter((s) => !s.priority && !s.review);
  if (others.length) assert.ok(legendReady(w, recs), "time, patterns and the like aren't needed");
  assert.ok(topBox({ b: 4 }) && !topBox({ b: 3 }) && !topBox(null));
  // Mastered once stays mastered: a slip back to box 0 marks it, and it still counts.
  const slipped = Object.assign({}, recs, { [fs[0].key]: record(recs[fs[0].key], { ok: false, ms: 2000, now: 2, fluentMs: 4000 }) });
  assert.equal(slipped[fs[0].key].b, 0);
  assert.ok(topBox(slipped[fs[0].key]) && legendReady(w, slipped), `${w.id}: a slip doesn't take a mastered fact away`);
}

// The boss at any depth becomes its golden form when the Legend is due, with its trait and its
// mega trait, and the mega boss's HP.
for (const w of BUILT) {
  const b = MON.find((m) => m.n === w.boss);
  for (const d of [1, 3, 5, 7, 10]) {
    const L = bossAt(w, d, true);
    assert.equal(L.form, "legend"); assert.equal(L.n, bossForm(b, "legend").n); assert.ok(L.boss);
    assert.deepEqual(traitOf(L), traitOf(b), "the boss's own trait");
    assert.ok(mega(L) && L.trait2 && L.trait2.name === bossForm(b, "mega").trait2.name, "and its mega trait");
  }
  const floors = runFloors(w, { captain: 0, rescued: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, rnd, 2, null, true);
  assert.equal(floors[floors.length - 1].form, "legend", "the run ends with it");
  assert.notEqual(runFloors(w, { captain: 0, rescued: [] }, rnd, 2, null, false).at(-1).form, "legend");
}
assert.equal(LEGEND_HP, BOSS_HP[3], "as much HP as a mega boss");
{
  const at = (id) => bossAt(WINGS.find((w) => w.id === id), 1, true);
  assert.equal(hitBy(at("cellar"), 4, "4", true).mult, 0.5, "Golden Golem armors up at half HP (Second wind's countdown)");
  assert.equal(hitBy(at("cellar"), 12, "12", false, { op: "+", q: "10 + 2 =" }).mult, 2, "and smashes tens");
  assert.ok(charged(at("hall"), 3), "Golden Judy's big throws");
  assert.equal(hitBy(at("mines"), 150, "150", true).mult, 0.5, "Golden Centipede curls up (its countdown)");
  assert.equal(flipOf(at("tower"), { op: "×", x: 3, y: 8, ans: 24, q: "3 × 8" }).q, "8 × 3", "Golden Sigma Rex flips times facts");
}

// The exam's facts: every fact of the path's own steps (not review steps, not drawings).
for (const w of BUILT) {
  const path = PATHS[w.id], fs = examFacts(path);
  assert.equal(new Set(fs.map((f) => f.key)).size, fs.length, "each fact once");
  assert.ok(fs.every((f) => !path[f.step].review && !isDrawKey(f.key)));
  const kinds = new Set(fs.map((f) => f.step)), own = path.map((s, i) => i).filter((i) => !path[i].review);
  assert.deepEqual([...kinds].sort((a, b) => a - b), own, `${w.id}: every kind the path asks`);
}

// The Legend's HP floor: about one answer of every kind (each step's middle answer, summed), so
// the exam lasts at least about a round, even where a mega boss's HP is a single × tens answer.
for (const w of BUILT) {
  const path = PATHS[w.id], fs = examFacts(path), r = examRound(path, {});
  const steps = new Set(fs.map((f) => f.step)).size;
  assert.ok(r >= steps, `${w.id}: every kind counts (${r})`);
  const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  // (Numbers only: 5th grade's typed fractions, "15/4", aren't.)
  assert.ok(r > mid(fs.map((f) => f.ans).filter((x) => typeof x === "number")) * steps / 3, `${w.id}: about a round of answers`);
  // Only what was seen, once anything was.
  const one = { [fs[0].key]: { b: 4, n: 2, c: 2, ms: 2000, t: 1 } };
  assert.equal(examRound(path, one), fs[0].ans);
}
{
  const tower = WINGS.find((w) => w.id === "tower"), rex = MON.find((m) => m.n === tower.boss), fs = examFacts(PATHS.tower);
  assert.ok(examRound(PATHS.tower, {}) > hpOf(rex, fs, "third") * LEGEND_HP, "in the Tower the round is the bigger");
}

// Struggle: misses count most, then slowness; a fact known at once has none.
assert.equal(struggle(null, 4000), 0);
assert.ok(struggle({ b: 4, n: 1, c: 1, ms: 0 }, 4000) === 0);
assert.ok(struggle({ b: 4, n: 9, c: 6, ms: 3000 }, 4000) > struggle({ b: 4, n: 5, c: 5, ms: 7000 }, 4000), "misses count more than slowness");
assert.ok(struggle({ b: 4, n: 4, c: 4, ms: 7000 }, 4000) > struggle({ b: 4, n: 4, c: 4, ms: 2000 }, 4000), "slower is harder");

// The exam: mixed (every kind comes round before any comes twice), no fact twice, and weighted to
// the facts that took longest to learn.
for (const w of BUILT) {
  const path = PATHS[w.id], fs = examFacts(path), recs = {};
  // Every fact seen and mastered; a few in each step were hard (missed a lot and slow).
  const hard = new Set();
  for (const f of fs) recs[f.key] = { b: 4, n: 4, c: 4, ms: 0.5 * BANDS[f.band].fluentMs, t: 1 };
  const bySteps = {};
  for (const f of fs) (bySteps[f.step] ||= []).push(f);
  for (const list of Object.values(bySteps)) for (const f of list.slice(0, Math.max(1, list.length >> 4))) { hard.add(f.key); recs[f.key] = { b: 4, n: 12, c: 7, ms: 1.6 * BANDS[f.band].fluentMs, t: 1 }; }
  const steps = Object.keys(bySteps).length;
  let hardShare = 0, shareOfHard = hard.size / fs.length;
  for (let run = 0; run < 40; run++) {
    const used = [], asked = [];
    for (let i = 0; i < steps * 2; i++) {
      const e = examKey(path, recs, { used, steps: asked, rnd });
      assert.ok(e && !used.includes(e.key), "no fact twice");
      assert.ok(fs.some((f) => f.key === e.key && f.band === e.band && f.step === e.step));
      used.push(e.key); asked.push(e.step);
      if (hard.has(e.key)) hardShare++;
    }
    // Mixed: the first round asks every kind once, and so does the second.
    assert.equal(new Set(asked.slice(0, steps)).size, steps, `${w.id}: every kind once before any twice`);
    assert.equal(new Set(asked.slice(steps)).size, steps);
    for (let i = 1; i < asked.length; i++) assert.notEqual(asked[i], asked[i - 1], "never the same kind twice in a row");
  }
  hardShare /= 40 * steps * 2;
  assert.ok(hardShare > 3 * shareOfHard, `${w.id}: the hard facts come up most (${(hardShare * 100).toFixed(0)}% of the exam, ${(shareOfHard * 100).toFixed(0)}% of the facts)`);
  // It runs out rather than repeating.
  const all = [], st = [];
  for (let e; (e = examKey(path, recs, { used: all, steps: st, rnd })); ) { all.push(e.key); st.push(e.step); }
  assert.equal(all.length, fs.length, "every fact once, then none");
}
// Only facts seen are asked while there are any (an exam, not new learning); on a fresh player
// (?legend) anything.
{
  const path = PATHS.cellar, fs = examFacts(path), recs = { [fs[0].key]: { b: 4, n: 3, c: 3, ms: 2000, t: 1 }, [fs[5].key]: { b: 4, n: 3, c: 3, ms: 2000, t: 1 } };
  const a = examKey(path, recs, { rnd }), b = examKey(path, recs, { used: [a.key], steps: [a.step], rnd }), c = examKey(path, recs, { used: [a.key, b.key], rnd });
  assert.deepEqual([a.key, b.key].sort(), [fs[0].key, fs[5].key].sort());
  assert.ok(c && ![a.key, b.key].includes(c.key), "then the rest");
  assert.ok(examKey(path, {}, { rnd }), "a fresh player gets an exam too");
}

// Where it waits: once ready, the next mega depth from the deepest reached (saved as it's met), and
// only runs at that depth or deeper end with it. Lost: TRIAL_NEAR depths further down when the
// score was nearly right, TRIAL otherwise, with the trial's depths counted; beaten, it's done.
{
  const w = WINGS[0], recs = mastered(w);
  assert.deepEqual([1, 4, 5, 6, 22, 25].map(nextMega), [5, 5, 5, 10, 25, 25]);
  assert.equal(MEGA_EVERY, 5);
  assert.equal(legendAt(w, {}, {}), null, "not ready: nowhere yet");
  assert.equal(legendAt(w, { cellar: { depth: 22 } }, recs), 25, "ready at depth 22: at 25");
  assert.equal(legendAt(w, { cellar: { depth: 25 } }, recs), 25);
  assert.ok(!legendHere(w, { cellar: { depth: 22 } }, recs, 22) && !legendHere(w, { cellar: { depth: 22 } }, recs, 24));
  assert.ok(legendHere(w, { cellar: { depth: 25 } }, recs, 25), "at its depth");
  assert.ok(legendHere(w, {}, {}, 1, true), "?legend: at any depth");
  // A stratum saved with the old legendOpen gets it where it is.
  assert.equal(legendAt(w, { cellar: { depth: 7, legendOpen: true } }, {}), 7);
  assert.ok(legendHere(w, { cellar: { depth: 7, legendOpen: true } }, {}, 7));
  const progress = { cellar: { depth: 25 } };
  openLegend(progress, w.id, 25);
  assert.equal(progress.cellar.legendAt, 25);
  // Mastery slipping after it's met doesn't move it (it's saved).
  assert.equal(legendAt(w, progress, {}), 25);
  // Lost nearly right (70%+): 3 depths down; lost lower, 5.
  assert.deepEqual([LEGEND_PASS, LEGEND_NEAR, TRIAL_NEAR, TRIAL], [0.8, 0.7, 3, 5]);
  assert.deepEqual([0.79, 0.7, 0.69, 0].map(trialFor), [3, 3, 5, 5]);
  failLegend(progress, w.id, 25, 0.72);
  assert.equal(progress.cellar.legendAt, 28); assert.equal(progress.cellar.legendFrom, 25);
  assert.deepEqual(legendTrial(w, progress, recs), { done: 0, of: 3, at: 28 });
  assert.ok(!legendHere(w, progress, recs, 25) && !legendHere(w, progress, recs, 27) && legendHere(w, progress, recs, 28));
  progress.cellar.depth = 27;
  assert.deepEqual(legendTrial(w, progress, recs), { done: 2, of: 3, at: 28 });
  failLegend(progress, w.id, 28, 0.4);
  assert.equal(progress.cellar.legendAt, 33); assert.deepEqual(legendTrial(w, progress, recs), { done: 0, of: 5, at: 33 });
  const slipped = Object.assign({}, recs, { [legendFacts(w)[0].key]: { b: 0, n: 5, c: 4, ms: 2000, t: 2 } });
  assert.ok(legendDue(w, progress, slipped), "lost or slipped, it still waits");
  beatLegend(progress, w.id, 1234);
  assert.equal(progress.cellar.legend, 1234); assert.ok(!("legendOpen" in progress.cellar) && !("legendAt" in progress.cellar) && !("legendFrom" in progress.cellar));
  assert.equal(legendAt(w, progress, recs), null);
  failLegend(progress, w.id, 40, 0); assert.ok(!("legendAt" in progress.cellar), "never moved once beaten");
  assert.ok(legendBeaten(w, progress) && !legendDue(w, progress, recs) && !legendDue(w, progress, recs, true), "beaten: the usual boss again");
  beatLegend(progress, w.id, 9999);
  assert.equal(progress.cellar.legend, 1234, "the first win's time is kept");
  openLegend(progress, w.id, 40);
  assert.ok(!progress.cellar.legendOpen && !progress.cellar.legendAt, "never reopened once beaten");
  // Through the store, as the game saves it.
  const m = new Map(), ls = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
  const s = openStore(ls); s.upgrade();
  s.player("default").set("wings", progress);
  assert.ok(legendBeaten(w, openStore(ls).player("default").get("wings", {})));
}

// The voice: "A legend awaits!" and "Legend!" are recorded, in the phrase sprites.
{
  const lines = spokenLines();
  for (const t of [PHRASE.legendAwaits, PHRASE.legend, PHRASE.legendExam, PHRASE.legendNoHints, PHRASE.legendNotYet, PHRASE.legendTrial3, PHRASE.legendTrial5]) {
    const l = lines.find((x) => x.kind === "p" && x.text === t);
    assert.ok(l && l.file && spriteFor(l).startsWith("phrases-"), t);
  }
}

// The app: the Legend's exam takes the place of the usual choice, no retries on its floor, saved
// with a legendBeaten event; the nameplate's two-trait badge keeps to one line on phones.
{
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8"), css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.ok(/examKey\(PATHS\[wing\(\)\.id\], recs/.test(app) && /forced \|\| \(exam && exam\.key\)/.test(app), "the exam picks the Legend's problems");
  assert.ok(/G\.exam = \{ used: \[\], steps: \[\], size: examSize\(path, recs\), right: 0 \}/.test(app), "the exam's size and score");
  assert.ok(/if \(G\.exam && G\.exam\.used\.length >= examTotal\(\)\) return examDone\(\);/.test(app), "every question asked, the score decides");
  assert.ok(/else wind = dmg >= G\.hp;/.test(app) && /SECOND_WIND = 0\.3/.test(app), "a second wind while questions are left");
  assert.ok(/const fallen = !win && !legendLost && hasCaptain\(\)/.test(app), "losing to the Legend curses no one");
  assert.ok(/showHelp\(G\.exam \? "none" : helpFor\(recs\[key\]\)\);/.test(app), "no 💡 in the exam");
  assert.ok(/if \(G\.exam && !\(G\.flash && G\.flash\.peeked\)\) G\.exam\.right/.test(app), "a peek at the dots doesn't count");
  assert.ok(/failLegend\(progress, w\.id, G\.depth/.test(app), "lost, it moves down");
  assert.ok(/scale = G\.rift \? depthScale\(1, 2\) : depthScale\(i, G\.floors\.length\);/.test(app), "its HP doesn't grow with depth (depthHP): the exam's size sets its length");
  assert.ok(/megaHP = hpOf\(m, .*?\) \* LEGEND_HP;\s+G\.max = G\.hp = Math\.round\(Math\.max\(megaHP, Math\.min\(2 \* megaHP, examRound\(path, recs\)\)\)/.test(app), "a mega boss's HP, up to twice that for a round of the exam");
  assert.ok(/if \(!G\.exam\) G\.retry/.test(app), "no fact twice: nothing comes back on the Legend's floor");
  assert.ok(/beatLegend\(progress, w\.id/.test(app) && /new CustomEvent\("legendBeaten"/.test(app), "saved, with the hook for the achievement");
  assert.ok(/<span class="ti">[^`]*<span class="tn">/.test(app), "a two-trait badge: icons, then the name");
  assert.ok(/@media \(max-width: 759px\)\{\.trait\.two \.tn\{display:none\}\}/.test(css), "on phones, just the icons");
}
console.log("✓ legend: when it's due, the exam, saving");

// The depth map's way to the Legend: 0 with nothing learned, every fact learned (box 3) half of
// LEGEND_AT, and 100% only when it's ready (just under until then).
{
  const { legendProgress, legendFacts, legendReady, WINGS: W } = await import("../js/wings.js");
  const w = W[0], fs = legendFacts(w), at = (b) => Object.fromEntries(fs.map((f) => [f.key, { b }]));
  assert.equal(legendProgress(w, {}), 0);
  assert.equal(legendProgress(w, at(3)), 0.5 / 0.8);
  assert.equal(legendProgress(w, at(4)), 1);
  assert.ok(legendReady(w, at(4)));
  // One fact short of ready: the most facts, in order, that leave it under LEGEND_AT (a step's skill
  // facts count as a class once enough are mastered, learn.js masteredSet, so that can be fewer than
  // 80% of them by count).
  const upto = (k, rest) => Object.fromEntries(fs.map((f, i) => [f.key, { b: i < k ? 4 : rest }]));
  let need = Math.ceil(0.8 * fs.length - 1e-9);
  while (need > 1 && legendReady(w, upto(need - 1, 0))) need--;
  assert.ok(legendReady(w, upto(need, 0)), "one more fact makes it ready");
  const one = upto(need - 1, 0);
  assert.ok(legendProgress(w, one) < 1 && !legendReady(w, one));
  assert.equal(legendProgress(w, upto(need - 1, 3)), 0.99, "just under until it's ready");
  // A mastered fact missed since (box 0, marked top) still counts whole.
  one[fs[need - 1].key] = { b: 0, top: 1 };
  assert.equal(legendProgress(w, one), 1);
}

// The exam's size: EXAM_ROUNDS of every kind it can ask (the seen ones), never more than its facts;
// and the facts not mastered yet come first in each kind.
{
  assert.equal(EXAM_ROUNDS, 2);
  for (const w of WINGS) {
    const path = PATHS[w.id], fs = examFacts(path), kinds = new Set(fs.map((f) => f.step)).size;
    assert.equal(examSize(path, {}), Math.min(fs.length, 2 * kinds), `${w.id}: two of every kind`);
    const recs = Object.fromEntries(fs.map((f) => [f.key, { b: 4, n: 3, c: 3, ms: 1000, t: 1 }]));
    // One fact in each kind not mastered: each kind's first question is that one.
    const by = {};
    for (const f of fs) if (!(f.step in by)) { by[f.step] = f.key; recs[f.key] = { b: 3, n: 3, c: 3, ms: 1000, t: 1 }; }
    const used = [], steps = [];
    for (let i = 0; i < kinds; i++) { const e = examKey(path, recs, { used, steps, rnd }); used.push(e.key); steps.push(e.step); assert.equal(e.key, by[e.step], `${w.id}: the one not mastered first`); }
  }
  const cellar = PATHS.cellar, f0 = examFacts(cellar)[0];
  assert.equal(examSize(cellar, { [f0.key]: { b: 3, n: 1, c: 1, ms: 1, t: 1 } }), 1, "only what's been seen, once anything has");
}
console.log("✓ legend: the exam's size, the score, the trial depths");

// The Legendary Rift: where the Legend was beaten (legendDepth; the deepest for one beaten before
// it was saved), its best score kept, the better one (more right of its questions, then more
// asked, then the earlier).
{
  const { riftOf, riftBetter, riftScore } = await import("../js/wings.js");
  const w = WINGS[0], progress = { cellar: { depth: 25, legendAt: 25 } };
  assert.equal(riftOf(w, progress), null, "not beaten: no rift");
  beatLegend(progress, "cellar", 5, 25);
  assert.deepEqual(riftOf(w, progress), { depth: 25, best: null });
  beatLegend(progress, "cellar", 9, 30);
  assert.equal(progress.cellar.legendDepth, 25, "the first win's depth stays");
  assert.deepEqual(riftOf(w, { cellar: { depth: 31, legend: 1 } }), { depth: 31, best: null }, "beaten before the depth was saved: the deepest");
  assert.ok(riftBetter({ r: 15, n: 18 }, null) && !riftBetter(null, { r: 1, n: 2 }));
  assert.ok(riftBetter({ r: 17, n: 18 }, { r: 15, n: 18 }) && !riftBetter({ r: 15, n: 18 }, { r: 17, n: 18 }));
  assert.ok(riftBetter({ r: 18, n: 18 }, { r: 14, n: 14 }), "the same share: more asked");
  assert.ok(riftBetter({ r: 9, n: 18, t: 1 }, { r: 9, n: 18, t: 2 }) && !riftBetter({ r: 9, n: 18, t: 2 }, { r: 9, n: 18, t: 1 }));
  assert.equal(riftScore(progress, "cellar", 12, 18, 100), true, "the first score is the best");
  assert.equal(riftScore(progress, "cellar", 10, 18, 200), false);
  assert.equal(riftScore(progress, "cellar", 16, 18, 300), true);
  assert.deepEqual(progress.cellar.riftBest, { r: 16, n: 18, t: 300 });
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.ok(/if \(!G\.running \|\| !G\.floors \|\| !PID \|\| G\.rift\) return;/.test(app), "a rift run isn't kept for Keep going");
  assert.ok(/!chestDone && !G\.rift && \(chestAfter/.test(app), "no chest in the rift");
  assert.ok(/if \(G\.rift\) return riftEnd\(win\);/.test(app), "its own end: nothing lost");
  assert.ok(/G\.floors = rift \? \[bossAt\(wing\(\), G\.depth, true\)\]/.test(app), "one floor: the golden Legend");
  assert.ok(/beatLegend\(progress, w\.id, Date\.now\(\), G\.depth\)/.test(app), "the depth it was beaten at is saved");
  for (const t of [PHRASE.rift, PHRASE.riftBest]) assert.ok(spokenLines().some((l) => l.kind === "p" && l.text === t && l.file), t);
}
console.log("✓ legend: the Legendary Rift");

// Mastery by class (learn.js skillClasses, masteredSet): a step's skill facts (untimed: money,
// rulers, clocks, place value, worked sums…) count as a whole once SKILL_MASTERED of them, or
// SKILL_SHARE when that's fewer, are mastered; memorized facts stay one by one.
{
  const { skillClasses, masteredSet, SKILL_MASTERED, SKILL_SHARE } = await import("../js/learn.js");
  assert.deepEqual([SKILL_MASTERED, SKILL_SHARE], [8, 1 / 3]);
  const mines = WINGS.find((w) => w.id === "mines"), path = PATHS.mines, classes = skillClasses(path);
  const money = classes.find((c) => path[c.step].name === "Money");
  assert.ok(money && money.keys.length > 100 && money.need === 8, "the Mines' money is one class, mastered at 8");
  assert.ok(money.keys.every((k) => k[0] === "¢" || k[0] === "$"));
  for (const c of classes) assert.equal(c.need, Math.min(8, Math.ceil(c.keys.length / 3)), path[c.step].name);
  // Memorized facts are never in a class: the Tower's tables, the Cellar's sums.
  // (The Tower's first step, since 2026-12-05, has the Mines' worked three-digit sums, a skill
  // there as in the Mines; its sums and differences within 20 and its tables are never in one.)
  const memorized = (k) => /^[×÷]\d/.test(k) || (/^[+\-]\d/.test(k) && Math.max(...k.slice(1).split(",").map(Number)) < 100);
  for (const id of ["tower", "cellar"]) for (const c of skillClasses(PATHS[id])) assert.ok(!c.keys.some(memorized), `${id}: ${PATHS[id][c.step].name} holds no math fact`);
  // 7 of the money facts mastered: just those 7; the 8th: all of them.
  const at = (keys) => Object.fromEntries(keys.map((k) => [k, { b: 4, n: 3, c: 3, ms: 2000, t: 1 }]));
  assert.equal([...masteredSet(path, at(money.keys.slice(0, 7)))].filter((k) => money.keys.includes(k)).length, 7);
  assert.equal([...masteredSet(path, at(money.keys.slice(0, 8)))].filter((k) => money.keys.includes(k)).length, money.keys.length);
  // A slip back after mastering still counts (topBox), so the class stays whole.
  const slipped = at(money.keys.slice(0, 8)); slipped[money.keys[0]] = { b: 0, top: 1, n: 4, c: 3, ms: 2000, t: 2 };
  assert.ok(masteredSet(path, slipped).has(money.keys[50]));
  // The Legend's share counts it: the Mines' money, mastered at 8, is all of the money's share.
  const s7 = legendShare(mines, at(money.keys.slice(0, 7))), s8 = legendShare(mines, at(money.keys.slice(0, 8)));
  const lf = legendFacts(mines).length;
  assert.equal(Math.round(s7 * lf), 7); assert.equal(Math.round(s8 * lf), money.keys.length);
}
console.log("✓ legend: mastery by class");

// Known up front (placed by skipping ahead, or right and fluent the first time, and not asked
// since) counts as mastered once its step has proved itself: SKILL_MASTERED (or a third) of its
// facts mastered by a real review. Skipping ahead shouldn't slow the way to the Legend.
{
  const { masteredSet, knownUpFront, pathFacts, SKILL_MASTERED } = await import("../js/learn.js");
  const hall = WINGS.find((w) => w.id === "hall"), path = PATHS.hall;
  const step = path.findIndex((s) => s.name === "Add and subtract tens"), keys = pathFacts(path).filter((f) => f.step === step).map((f) => f.key);
  const placed = { b: 3, n: 1, c: 1, ms: 1000, t: 1, placed: 1 }, practised = { b: 3, n: 4, c: 3, ms: 2000, t: 1 }, top = { b: 4, n: 3, c: 3, ms: 1500, t: 1 };
  assert.ok(knownUpFront(placed) && !knownUpFront(practised) && !knownUpFront({ b: 0, n: 1, c: 0 }));
  const recs = (k) => Object.fromEntries(keys.map((key, i) => [key, i < k ? top : i < keys.length - 5 ? placed : practised]));
  // Not proved yet (one short): only the reviewed ones count.
  const short = masteredSet(path, recs(SKILL_MASTERED - 1));
  assert.equal(keys.filter((k) => short.has(k)).length, SKILL_MASTERED - 1);
  // Proved: the placed ones count too; the practised ones still wait for their review.
  const proved = masteredSet(path, recs(SKILL_MASTERED));
  assert.equal(keys.filter((k) => proved.has(k)).length, keys.length - 5);
  assert.ok(legendShare(hall, recs(SKILL_MASTERED)) > legendShare(hall, recs(SKILL_MASTERED - 1)));
}
console.log("✓ legend: facts known up front count once their step proves itself");

// A stratum whose path is still being built never has its Legend ready, however much is mastered, so it
// isn't beaten for good on part of the grade. The Pyramid was until chapter 5; now its Legend comes.
{
  const { WINGS: W, legendReady: ready, legendFacts: lf, legendAt: at } = await import("../js/wings.js");
  const pyr = W.find((w) => w.id === "pyramid");
  assert.ok(!pyr.building);
  const all = Object.fromEntries(lf(pyr).map((f) => [f.key, { b: 4, n: 5, c: 5, ms: 1000, t: 0, top: 1 }]));
  assert.equal(ready(pyr, all), true);
  const built = { ...pyr, building: true };
  assert.equal(ready(built, all), false);
  assert.equal(at(built, { pyramid: { depth: 9 } }, all), null);
}
console.log("✓ legend: none while a path is being built");
