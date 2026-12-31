// Paths (DESIGN.md §4.3): each stratum's steps, the window of new steps, and chapters.
import assert from "node:assert/strict";
import { BANDS, pool, stepNew, JOIN_N, openSteps, openLevels, reachOf, stepFacts, stepShare, chaptersOf, WINDOW, JOIN_AT, choose, probeKey, reviewFacts, placeReviews, STUCK_RUNS, STUCK_SEEN, waitFrom, waitRun } from "../js/learn.js";
import { WINGS, PATHS, chapterOf, megasOf, stepsOpen, stepMonsters, newMonsters, runFloors, openWings, NEW_WEIGHT, convertWing, convertWings, markPath, PATH_VERSION, OLD_PATHS } from "../js/wings.js";
import { MON } from "../js/monsters.js";

const learnedRec = { b: 3, n: 1, c: 1, ms: 1000, t: 0 };
// Every level of every band is in exactly one step (review steps repeat an earlier stratum's).
{
  const where = {};
  for (const [id, path] of Object.entries(PATHS)) for (const s of path) for (const [b, L] of s.parts) {
    if (s.review) continue;
    const k = b + ":" + L;
    assert.ok(!where[k], `${k} is in ${where[k]} and ${id}: ${s.name}`);
    where[k] = id + ": " + s.name;
  }
  // 5th grade's band is built before its stratum (the Parenthesis Pyramid's path is the next
  // step, DESIGN.md §4.7): nothing asks it yet. Take this out with PATHS.pyramid.
  for (const b of Object.keys(BANDS).filter((b) => b !== "fifth")) BANDS[b].levels.forEach((l, L) => {
    // A band asked only as a review step (Margot-Rythm's in the Tower) counts its review step.
    const reviewed = Object.values(PATHS).some((p) => p.some((s) => s.review && s.parts.some(([x, y]) => x === b && y === L)));
    assert.ok(where[b + ":" + L] || reviewed, `${b} "${l.name}" is in no step`);
  });
  // Review steps repeat levels another stratum teaches (or a band only reviewed), never a level of
  // their own stratum.
  for (const path of Object.values(PATHS)) for (const s of path.filter((s) => s.review)) assert.ok(!s.priority && !s.ongoing, s.name);
}
// A band's levels come in its path's order, so skipping ahead (tiers, in level order) climbs the
// path; and each path's chapters go in order, 3 or 4 new steps each (the last 2 to 4: the Tower's
// lost × and ÷ 11 and 12, and moving a step between chapters would close it for some players).
for (const [id, path] of Object.entries(PATHS)) {
  const last = {};
  path.forEach((s) => { if (s.review) return; for (const [b, L] of s.parts) { assert.ok(L > (last[b] ?? -1), `${id}: ${b} level ${L} comes after ${last[b]}`); last[b] = L; } });
  assert.ok(path.every((s, i) => !i || s.chapter >= path[i - 1].chapter), `${id}: chapters in order`);
  for (let c = 1; c <= chaptersOf(path); c++) {
    const n = path.filter((s) => s.chapter === c && !s.ongoing && !s.review).length;
    assert.ok(n >= (c === chaptersOf(path) ? 2 : 3) && n <= 4, `${id} chapter ${c}: ${n} new steps`);
  }
  assert.ok(path.every((s) => s.monsters.length && s.monsters.every((n) => MON.some((m) => m.n === n))), `${id}: every step has its monsters`);
  assert.ok(path.every((s) => stepFacts(s).length > 0), `${id}: every step has facts`);
}

// The window: a new player has the first WINDOW new steps open, and the ongoing ones.
const cellar = PATHS.cellar;
{
  const o = openSteps(cellar, {}, 1);
  // A K class's order (2026-12-07): adding within 5, shapes, counting 6 to 10; comparing to 10 is
  // chapter 2's first, and coins come last (chapter 3).
  assert.deepEqual(o.window.map((i) => cellar[i].name), ["Add and take away within 5", "Shapes", "How many, 6 to 10"]);
  assert.deepEqual(o.open.map((i) => cellar[i].name), ["How many, and which is more or less, to 5", "Longer or shorter", "Add and take away within 5", "Count on, count back", "Shapes", "How many, 6 to 10"], "the ongoing steps open from the start");
  // The next step joins once the oldest new one is JOIN_AT learned, and not before.
  const r = {}, s1 = stepFacts(cellar[2]);
  s1.slice(0, Math.ceil(s1.length * JOIN_AT) - 1).forEach((f) => (r[f.key] = learnedRec));
  const cmp = cellar.findIndex((s) => s.name === "Which is more, less or equal, to 10");
  assert.equal(openSteps(cellar, r, 2).open.length, 6, "not yet");
  r[s1[s1.length - 1].key] = learnedRec;
  assert.ok(openSteps(cellar, r, 2).open.includes(cmp), "comparing to 10 joins");
  // ...but only in its chapter: chapter 1 stops before it.
  assert.ok(!openSteps(cellar, r, 1).open.includes(cmp), "a step past the chapter never opens");
  assert.equal(stepShare(cellar[2], r) >= JOIN_AT, true);
  // Every chapter keeps 3 new steps, and counting on and back is open all year.
  assert.deepEqual([1, 2, 3].map((c) => cellar.filter((s) => s.chapter === c && !s.ongoing).length), [3, 3, 3]);
  assert.ok(cellar.find((s) => s.name === "Count on, count back").ongoing);
}
// Never more than WINDOW new steps, whatever's learned, in any stratum; steps open in order.
{
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const path of Object.values(PATHS)) for (let t = 0; t < 60; t++) {
    const r = {}, ch = 1 + Math.floor(rnd() * chaptersOf(path)), share = rnd();
    for (const s of path) for (const f of stepFacts(s)) if (rnd() < share * rnd() * 2) r[f.key] = learnedRec;
    const o = openSteps(path, r, ch);
    const fresh = o.open.filter((i) => !path[i].ongoing && !path[i].review && stepNew(path[i], r));
    assert.ok(fresh.length <= WINDOW, `at most ${WINDOW} new steps: ${fresh.map((i) => path[i].name)}`);
    assert.ok(o.window.length <= WINDOW);
    const main = o.open.filter((i) => !path[i].ongoing && !path[i].review);
    assert.deepEqual(main, path.map((_, i) => i).filter((i) => !path[i].ongoing && !path[i].review).slice(0, main.length), "in order");
    assert.ok(o.open.every((i) => path[i].chapter <= ch), "nothing past the chapter");
  }
}
// Saved: the most steps that ever joined stay open, even after a miss takes a fact back out.
{
  const all = Object.fromEntries(stepFacts(cellar[2]).map((f) => [f.key, learnedRec]));
  const before = openSteps(cellar, all, 2);
  assert.ok(before.joined === 4);
  assert.equal(openSteps(cellar, {}, 2, before.joined).joined, 4, "kept open");
  assert.equal(openSteps(cellar, {}, 1, before.joined).joined, 3, "but never past the chapter");
}
// A band's open levels: only the open steps', and a review step's never new.
{
  const tower = PATHS.tower, o = openSteps(tower, {}, 1);
  // The class's order (2026-12-05): rounding with adding and subtracting within 1000, then ×.
  assert.deepEqual(openLevels(tower, o.open, "third").levels, [0, 1, 2], "rounding, then × 0, 1, 2, 5, 10 and × 3, 4, 6");
  assert.equal(BANDS.third.levels[0].name, "Rounding");
  assert.deepEqual(openLevels(tower, o.open, "addT"), { levels: [0, 1], review: [], steps: [[0, 1]] }, "adding within 1000 is the Tower's first step, new like any other");
  assert.equal(tower[0].name, "Round, add and subtract within 1000");
  assert.ok(tower[0].priority && !tower[0].review, "a ★ step (3.NBT.A.1–2), not a review");
  assert.equal(reachOf(tower, 1, "third"), 3, "chapter 1 reaches × 7, 8, 9");
  // Probes go no further than the chapter: a fluent player skips ahead to × 7, 8, 9, not to division.
  const r = Object.fromEntries(pool("third").filter((f) => f.level <= 2).map((f) => [f.key, learnedRec]));
  for (let i = 0; i < 50; i++) { const k = probeKey("third", r, Math.random, [], [], 4, null, reachOf(tower, 1, "third")); assert.ok(!k || pool("third").find((f) => f.key === k).level <= 3, k); }
  assert.ok(probeKey("third", r, Math.random, [], [], 4, null, reachOf(tower, 2, "third")), "a later chapter reaches further");
  // A review step asks only facts already seen once there are enough of them (REVIEW_MIN). With
  // fewer, it practises the rest of its level too, so one seen fact isn't asked over and over
  // (on the iPhone, a 3rd grader got 266 + 302 every time).
  const seen = { "+321,406": { b: 1, n: 1, c: 1, ms: 9000, t: 0 } };
  // Seeded, with the recent problems kept out as the game does (so it's the same every run).
  let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const asked1 = new Set(); let rec = [];
  for (let i = 0; i < 40; i++) { const k = choose("addT", seen, { now: 1, rnd, recent: rec, open: [0, 1], review: [0, 1] }); asked1.add(k); rec = [k].concat(rec).slice(0, 12); }
  assert.ok(asked1.size > 5, "a thin review practises its level");
  const many = Object.fromEntries(pool("addT").slice(0, 12).map((f) => [f.key, { b: 3, n: 2, c: 2, ms: 3000, t: 0 }]));
  for (let i = 0; i < 40; i++) assert.ok(many[choose("addT", many, { now: 1e12, rnd, open: [0, 1], review: [0, 1] })], "with enough seen, only seen facts");
}
// Chapters: 1 + the mega bosses beaten, saved; everyone starts at chapter 1 (dungeon version 6
// started runs over), however deep the saved depth.
{
  const [c] = WINGS;
  assert.equal(chapterOf(c, {}), 1);
  assert.equal(chapterOf(c, { cellar: { depth: 7 } }), 1, "no chapter from depth alone");
  assert.equal(chapterOf(c, { cellar: { depth: 7, megas: 1 } }), 2);
  assert.equal(chapterOf(c, { cellar: { megas: 9 } }), chaptersOf(cellar), "past the last chapter, it stays the last");
  assert.equal(megasOf({ depth: 11 }), 0);
  assert.equal(stepsOpen(c, { cellar: { steps: 4, megas: 1 } }, {}).joined, 4, "what joined stays open");
}
// Monsters arrive as their step opens: a stratum's pool is exactly its steps' monsters, a run has
// only monsters with an open step (and the boss and the rescue floor), depth 1 the newest steps'
// first, and no monster twice in a row.
{
  for (const w of WINGS) {
    const names = new Set(PATHS[w.id].flatMap((s) => s.monsters));
    assert.deepEqual([...names].sort(), [...w.pool].sort(), `${w.id}: its pool is its steps' monsters`);
  }
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const w of WINGS) {
    const path = PATHS[w.id];
    for (let t = 0; t < 40; t++) {
      const r = {}, share = rnd();
      for (const s of path) for (const f of stepFacts(s)) if (rnd() < share) r[f.key] = learnedRec;
      const o = openSteps(path, r, 1 + Math.floor(rnd() * chaptersOf(path))), avail = stepMonsters(path, o.open);
      for (const depth of [1, 2, 4, 7]) {
        const floors = runFloors(w, { captain: 5, rescued: [] }, rnd, depth, avail);
        assert.ok(floors.every((m) => m.boss || m.cursed != null || avail.includes(m.base || m.n)), `${w.id}: only monsters with an open step (${floors.map((m) => m.n)})`);
        const ns = floors.map((m) => m.base || m.n);
        assert.ok(ns.every((n, i) => !i || n !== ns[i - 1]), `${w.id}: never twice in a row`);
        if (depth === 1) assert.equal(ns[0], avail[0], "the newest step's monster first");
      }
    }
  }
  // A new K player meets them in the path's order on a first run (Pipsqueak's number pad first, then
  // Chompers, Rulerpillar's longer or shorter), newest first after that (How many, 6 to 10's
  // Pipsqueak, then Shapes' Polly-Gon); Trollar (coins, chapter 3: K learns them near the end of the
  // year) not at all yet.
  const open = openSteps(cellar, {}, 1).open, avail = stepMonsters(cellar, open);
  assert.deepEqual(stepMonsters(cellar, open, true), ["Pipsqueak", "Chompers", "Rulerpillar", "Plusquito", "Minustaur", "Slimelipsis", "Polly-Gon"]);
  assert.deepEqual(avail, ["Pipsqueak", "Polly-Gon", "Slimelipsis", "Plusquito", "Minustaur", "Rulerpillar", "Chompers"]);
  assert.deepEqual(runFloors(WINGS[0], { captain: 5, rescued: [] }, () => 0, 1, stepMonsters(cellar, open, true)).map((m) => m.n), ["Pipsqueak", "Chompers", "Cursed Zeroic", "Rulerpillar", "Plusquito", "Make-Ten Golem"]);
  assert.deepEqual(runFloors(WINGS[0], { captain: 5, rescued: [] }, () => 0, 1, avail).map((m) => m.n), ["Pipsqueak", "Polly-Gon", "Cursed Zeroic", "Slimelipsis", "Plusquito", "Make-Ten Golem"]);
  assert.ok(!avail.includes("Trollar"));
}
// The kids' saves after the reset (dungeon version 6): runs start over at chapter 1, but what's
// been learned is kept, so the open steps follow from it, and the steps they already know join and
// are done at once.
{
  const [c] = WINGS;
  const recs = {};
  const MAKE10 = 3; // the kinder band's levels, in the class's order: within 5, within 10, 10 and some more, make 10
  for (const f of pool("kinder").filter((f) => [0, 1, MAKE10].includes(f.level))) recs[f.key] = learnedRec;
  // Chapter 1: within 5 learned (done at once), shapes and counting 6 to 10 new; after the first
  // mega boss, comparing to 10 joins (within 10, known, is done at once).
  assert.deepEqual(stepsOpen(c, {}, recs).window.map((i) => PATHS.cellar[i].name), ["Shapes", "How many, 6 to 10"]);
  assert.deepEqual(stepsOpen(c, { cellar: { megas: 1 } }, recs).window.map((i) => PATHS.cellar[i].name), ["Shapes", "How many, 6 to 10", "Which is more, less or equal, to 10"]);
  // A stratum opened stays open once saved as unlocked, even after a miss.
  assert.ok(openWings({ cellar: { boss: 1 }, hall: { unlocked: true } }, {}, "kinder").includes("hall"));
}
// Review steps: the Hall reviews the Cellar's facts within 10 and its make 10 and number bonds, the
// Mines the Hall's within 20 (not its unknown addends).
// (The Tower's adding and subtracting within 1000 was one until 2026-12-05: now it's a ★ step.)
// Learned ones come back as due reviews to the monsters asking the stratum's band; never-seen ones
// never come as new, and are placed when a fluent player skips ahead.
{
  const hall = PATHS.hall, rv = reviewFacts(hall, "first");
  assert.ok(rv.length === pool("kinder").filter((f) => [0, 1, 4].includes(f.level)).length && rv.every((f) => f.band === "kinder"), "within 5, within 10, make 10");
  assert.ok(reviewFacts(PATHS.mines, "second").every((f) => f.band === "first" && f.level <= 4 && f.level !== 2 && f.level !== 3));
  assert.ok(!PATHS.tower.some((s) => s.review) && reviewFacts(PATHS.tower, "third").length === 0, "the Tower reviews nothing");
  const open = openLevels(hall, openSteps(hall, {}, 1).open, "first");
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Never seen: none come up.
  for (let i = 0; i < 200; i++) assert.ok(!rv.some((f) => f.key === choose("first", {}, { now: 1e12, rnd, open: open.levels, review: open.review, reviews: rv })));
  // Learned long ago (due): they come up among the reviews.
  const r = Object.fromEntries(rv.map((f) => [f.key, { b: 4, n: 3, c: 3, ms: 1500, t: 0 }]));
  for (const f of pool("first").filter((f) => f.level === 0)) r[f.key] = { b: 1, n: 1, c: 1, ms: 3000, t: 1e12 };
  let n = 0;
  for (let i = 0; i < 400; i++) if (rv.some((f) => f.key === choose("first", r, { now: 1e12, rnd, open: open.levels, review: open.review, reviews: rv }))) n++;
  assert.ok(n > 40 && n < 250, `the Cellar's facts come back as reviews: ${n} of 400`);
  // A fresh 1st grader skipping ahead: the review step is placed.
  const fresh = { "+1,2": { b: 0, n: 1, c: 0, ms: 9000, t: 0 } };
  const placed = placeReviews(hall, fresh, 5, 4000);
  assert.equal(placed, rv.length - 1, "every unseen one, not one already seen");
  assert.ok(fresh["+3,4"].b === 3 && fresh["+3,4"].placed && fresh["+1,2"].b === 0);
}
// A step can't hold its place in the window for ever (learn.js waitRun, STUCK_RUNS). Saved by
// name, so each path's window steps have names of their own.
for (const [id, path] of Object.entries(PATHS)) {
  const names = path.filter((s) => !s.ongoing && !s.review).map((s) => s.name);
  assert.equal(new Set(names).size, names.length, `${id}: step names are unique`);
}
{
  // The Hall at chapter 3, as a player saw it: chapter 1 and the equal sign learned, and three new
  // steps in the window: comparing (Chompers only), tens and two-digit adding.
  const hall = PATHS.hall, at = (n) => hall.findIndex((s) => s.name === n), r = {};
  for (const s of hall) if (s.chapter === 1 || s.name === "The equal sign") for (const f of stepFacts(s)) r[f.key] = learnedRec;
  const cmp = at("Compare with < = >"), tens = at("Add and subtract tens"), two = at("Add two-digit numbers"), shapes = at("Shapes");
  const o = openSteps(hall, r, 3);
  assert.deepEqual(o.window, [cmp, tens, two], "comparing holds a place");
  assert.ok(!o.open.includes(shapes) && o.stuck.length === 0, "chapter 3 waits");
  assert.deepEqual(openSteps(hall, r, 3, 0, { [hall[cmp].name]: STUCK_RUNS - 1 }).window, [cmp, tens, two], "not yet stuck");
  const u = openSteps(hall, r, 3, 0, { [hall[cmp].name]: STUCK_RUNS });
  assert.deepEqual(u.window, [tens, two, shapes], "stuck: it stops counting, and the next step joins");
  assert.deepEqual(u.stuck, [cmp], "the stuck step is listed");
  assert.ok(u.open.includes(cmp), "and stays open");
  assert.equal(u.joined, o.joined + 1);
  assert.ok(newMonsters(hall, u).includes("Chompers") && newMonsters(hall, u).includes("Polly-Gon"), "a stuck step's monsters still come up more");
  // An open step barely seen (under UNDER_SEEN), ongoing too: its monsters come up more; seen
  // enough, they don't (unless new).
  {
    const { UNDER_SEEN } = await import("../js/wings.js");
    const { stepFacts } = await import("../js/learn.js");
    const ci = hall.findIndex((st) => st.name === "Reading charts"), o = { open: [ci], window: [], stuck: [] };
    assert.ok(hall[ci].ongoing && UNDER_SEEN === 0.25);
    assert.ok(newMonsters(hall, o, {}).includes("Graphzilla"), "charts barely seen: Graphzilla favored");
    assert.ok(!newMonsters(hall, o).includes("Graphzilla"), "without records, only the window as before");
    const seen = Object.fromEntries(stepFacts(hall[ci]).slice(0, Math.ceil(stepFacts(hall[ci]).length / 4)).map((f) => [f.key, { b: 1, n: 1, c: 1, ms: 1, t: 1 }]));
    assert.ok(!newMonsters(hall, o, seen).includes("Graphzilla"), "a quarter seen: no longer favored");
  }
  // Once it's JOIN_AT learned it's simply done, stuck or not.
  const r2 = Object.assign({}, r);
  for (const f of stepFacts(hall[cmp])) r2[f.key] = learnedRec;
  const d = openSteps(hall, r2, 3, 0, { [hall[cmp].name]: STUCK_RUNS });
  assert.deepEqual(d.stuck, [], "learned: not stuck");
  // A step that has had its chances (STUCK_SEEN of its facts seen) isn't stuck, however long its
  // monster has been away: it's being learned, slowly, and keeps its place.
  const r3 = Object.assign({}, r), cf = stepFacts(hall[cmp]);
  cf.slice(0, Math.ceil(cf.length * STUCK_SEEN)).forEach((f) => (r3[f.key] = { b: 1, n: 2, c: 1, ms: 3000, t: 0 }));
  assert.deepEqual(openSteps(hall, r3, 3, 0, { [hall[cmp].name]: STUCK_RUNS + 5 }).window, [cmp, tens, two], "practised: not stuck");
  cf.slice(1, Math.ceil(cf.length * STUCK_SEEN)).forEach((f) => delete r3[f.key]);
  assert.deepEqual(openSteps(hall, r3, 3, 0, { [hall[cmp].name]: STUCK_RUNS }).stuck, [cmp], "one fact seen: still hardly had a chance");
  // The window never holds more than WINDOW that count, and a stuck one never closes.
  assert.ok(u.window.length <= WINDOW);
  // waitRun: a new step none of whose monsters came up in the run has waited a run; one whose
  // monster came, or one learned since, hasn't.
  const from = waitFrom(hall, o.window);
  assert.deepEqual(from, [hall[cmp].name, hall[tens].name, hall[two].name]);
  const met = ["Quizard", "Equal Twins", "Cursed Onesie", "Plusquito", "Triceraplus", "Judo Judy"];
  const w = waitRun(hall, from, met, r, { [hall[cmp].name]: 1 });
  assert.deepEqual(w, { [hall[cmp].name]: 2, [hall[tens].name]: 1 }, "no Chompers, no Haberhasher: comparing and tens waited; Plusquito asks two-digit adding");
  assert.deepEqual(waitRun(hall, from, met, r2, {}), { [hall[tens].name]: 1 }, "a learned step never waits");
  assert.deepEqual(waitRun(hall, from, met.concat("Chompers", "Haberhasher"), r, {}), {}, "all their monsters came");
  // In the saved progress, through stepsOpen.
  assert.deepEqual(stepsOpen(WINGS.find((x) => x.id === "hall"), { hall: { megas: 2, waits: { [hall[cmp].name]: STUCK_RUNS } } }, r).stuck, [cmp]);
}
// Deeper floors draw the new steps' monsters NEW_WEIGHT times as often (runFloors' favor), with the
// variety rules kept, the rescue floor and the boss untouched, and depth 1 as it was.
{
  const hall = WINGS.find((w) => w.id === "hall"), path = PATHS.hall, team = { captain: 5, rescued: [] };
  const avail = stepMonsters(path, path.map((_, i) => i)), favor = ["Chompers"];
  // (mulberry32: a seeded generator good enough for counting)
  let seed = 11; const rnd = () => { let t = (seed = (seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Counted on the first floor (each floor's draw is weighted; a monster can't come twice in a run,
  // so over a whole run it's less than double).
  const count = (fav) => {
    let n = 0, runs = 0;
    for (let t = 0; t < 10000; t++) {
      const fl = runFloors(hall, team, rnd, 3, avail, false, fav), names = fl.map((m) => m.base || m.n);
      assert.ok(fl[2].cursed != null, "the rescue floor");
      assert.ok(fl[fl.length - 1].boss, "the boss");
      const drawn = names.slice(0, -1).filter((_, i) => i !== 2);
      assert.equal(new Set(drawn).size, drawn.length, "none twice in a run while there are others");
      n += drawn[0] === "Chompers"; runs += drawn.includes("Chompers");
    }
    return [n, runs];
  };
  const [plain, plainRuns] = count(null), [more, moreRuns] = count(favor);
  assert.ok(more > plain * 1.6 && more < plain * 2.2, `Chompers weighs ${NEW_WEIGHT} to the others' 1 on a floor (2/15 against 1/14 of the Hall's 14): ${plain} → ${more}`);
  assert.ok(moreRuns > plainRuns * 1.3, `and in more runs: ${plainRuns} → ${moreRuns}`);
  // Without favor the draw is exactly as before (an even draw), and depth 1 ignores it.
  assert.deepEqual(runFloors(hall, team, () => 0.5, 3, avail, false, []).map((m) => m.n), runFloors(hall, team, () => 0.5, 3, avail).map((m) => m.n));
  assert.deepEqual(runFloors(hall, team, () => 0.5, 1, avail, false, favor).map((m) => m.n), runFloors(hall, team, () => 0.5, 1, avail).map((m) => m.n));
}
console.log(`✓ paths (${Object.entries(PATHS).map(([id, p]) => `${id} ${p.length} steps in ${chaptersOf(p)} chapters`).join(", ")})`);

// A big step stops being new at JOIN_N learned even under JOIN_AT: the Mines' Money (138 problems)
// with 20 learned (14%) is done holding a place, and the next step joins.
{
  const path = PATHS.mines, i = path.findIndex((s) => s.name === "Money");
  if (i >= 0) {
    const fs = stepFacts(path[i]);
    assert.ok(fs.length * JOIN_AT > JOIN_N, "Money is a big step");
    const r = {}; fs.slice(0, JOIN_N - 1).forEach((f) => (r[f.key] = learnedRec));
    assert.ok(stepNew(path[i], r), "under JOIN_N: still new");
    r[fs[JOIN_N - 1].key] = learnedRec;
    assert.ok(!stepNew(path[i], r), "JOIN_N learned: not new any more");
  }
  // A small step still needs JOIN_AT: 20 of 24 would never come before 40%.
  const small = Object.values(PATHS).flat().find((s) => !s.ongoing && !s.review && stepFacts(s).length && stepFacts(s).length * JOIN_AT < JOIN_N);
  const sf = stepFacts(small), r2 = {}; sf.slice(0, Math.ceil(sf.length * JOIN_AT) - 1).forEach((f) => (r2[f.key] = learnedRec));
  assert.ok(stepNew(small, r2)); r2[sf[Math.ceil(sf.length * JOIN_AT) - 1].key] = learnedRec; assert.ok(!stepNew(small, r2));
  console.log("✓ a big step leaves the window at JOIN_N learned");
}

// The Tower's path reordered to a 3rd grade class's order (2026-12-05, PATH_VERSION 2): a saved
// count of joined steps in the old order is converted once on load (convertWing), every step that
// was open stays open (by name), whatever its chapter now, and a converted one is left alone.
{
  const tower = WINGS.find((w) => w.id === "tower"), path = PATHS.tower, old = OLD_PATHS.tower[1];
  assert.equal(PATH_VERSION.tower, 3);
  // The old path's new steps' chapters (its review step, adding within 1000, was open from the start).
  const oldChapter = [1, 1, 1, 1, 2, 2, 2, 3, 3];
  const names = (o) => o.open.map((i) => path[i].name);
  for (let steps = 0; steps <= old.steps.length; steps++) for (let megas = 0; megas <= 2; megas++) {
    // Only counts a player could have had: none past their chapter.
    if (steps && oldChapter[steps - 1] > megas + 1) continue;
    const saved = { boss: 1, best: 6, megas, steps, depth: 5 * megas + 1 };
    const p = convertWing("tower", saved);
    assert.notEqual(p, saved, "a copy"); assert.equal(saved.path, undefined, "the saved one isn't changed");
    assert.equal(p.path, 3); assert.equal(p.megas, megas, "the chapter is untouched");
    const o = stepsOpen(tower, { tower: p }, {});
    const was = old.steps.slice(0, steps).flatMap((n) => old.as[n] || [n]);
    for (const n of was) assert.ok(names(o).includes(n), `old ${steps} at chapter ${megas + 1}: "${n}" stays open (${names(o)})`);
    assert.ok(names(o).includes("Round, add and subtract within 1000"), "the first step is open");
    // Run once: converting again changes nothing.
    assert.equal(convertWing("tower", p), p);
  }
  // Division was open in chapter 1 (old 4): it stays open, though it's chapter 2's now.
  const d = convertWing("tower", { boss: 0, best: 3, megas: 0, steps: 4 });
  assert.deepEqual([d.steps, d.kept], [5, 5]);
  assert.deepEqual(names(stepsOpen(tower, { tower: d }, {})), ["Round, add and subtract within 1000", "× 0, 1, 2, 5 and 10", "× 3, 4 and 6", "× 7, 8 and 9", "Division"]);
  // Fractions was open in chapter 2 (old 6): it stays open in chapter 2, with Area and perimeter
  // and Two-step problems (now before it); Time to the minute (old 7) wasn't, and waits for
  // chapter 3.
  const f = convertWing("tower", { boss: 0, best: 3, megas: 1, steps: 6 });
  assert.deepEqual([f.steps, f.kept], [9, 9]);
  const fo = names(stepsOpen(tower, { tower: f }, {}));
  assert.ok(fo.includes("Fractions") && fo.includes("Area and perimeter") && fo.includes("Two-step problems") && !fo.includes("Time to the minute") && !fo.includes("Shapes"), fo.join(", "));
  // Nothing joined yet: nothing to keep, just marked.
  assert.deepEqual(convertWing("tower", { boss: 0, best: 0 }), { boss: 0, best: 0, path: 3 });
  // convertWings: in place, once; other strata and progress made now (marked) are left alone.
  const prog = { mines: { boss: 1, best: 6, steps: 3 }, tower: { boss: 0, best: 3, steps: 2 } };
  assert.equal(convertWings(prog), true);
  assert.deepEqual(prog.mines, { boss: 1, best: 6, steps: 3 });
  assert.deepEqual([prog.tower.steps, prog.tower.kept, prog.tower.path], [3, 3, 3]);
  const again = JSON.parse(JSON.stringify(prog));
  assert.equal(convertWings(prog), false); assert.deepEqual(prog, again, "only once");
  assert.equal(convertWings({ tower: markPath("tower", { boss: 0, best: 0, steps: 4 }) }), false, "a count saved in the new order is never converted");
  assert.equal(markPath("mines", { steps: 2 }).path, undefined, "only a reordered path is marked");
  // kept opens steps past the chapter; without it (had alone) they still wait for their chapter.
  assert.equal(openSteps(path, {}, 1, 5).joined, 4, "had alone stops at the chapter");
  assert.equal(openSteps(path, {}, 1, 5, {}, 5).joined, 5, "kept doesn't");
  // Version 2 to 3 (2026-12-07): Two-step problems came in after Division. A count up to Division
  // is the same; past it, one more, so every step that was open stays open and Two-step problems
  // opens with them.
  const v2 = OLD_PATHS.tower[2];
  for (let steps = 0; steps <= v2.steps.length; steps++) {
    const p = convertWing("tower", { boss: 1, best: 6, megas: 2, steps, path: 2 }), was = v2.steps.slice(0, steps), o = names(stepsOpen(tower, { tower: p }, {}));
    assert.equal(p.path, 3);
    assert.equal(p.steps || 0, steps + (steps > v2.steps.indexOf("Division") + 1 ? 1 : 0), `v2 ${steps}`);
    for (const n of was) assert.ok(o.includes(n), `v2 ${steps}: "${n}" stays open`);
    assert.equal(o.includes("Two-step problems"), steps > v2.steps.indexOf("Division") + 1, `v2 ${steps}: two steps open with what came after Division`);
  }
  console.log("✓ the Tower's reordered path: saved steps converted once, nothing open closes");
}

// The Cellar's path reordered to a K class's order (2026-12-07, PATH_VERSION 2), converted the same
// way: every step that was open stays open (its old Within 10's comparing to 10 is a step of its
// own now, and its 10 and some more's counting by 10s is in Count to 100), whatever its chapter.
{
  const w = WINGS.find((x) => x.id === "cellar"), path = PATHS.cellar, old = OLD_PATHS.cellar[1];
  assert.equal(PATH_VERSION.cellar, 2);
  // Every old name is a step now, or split into steps that are.
  for (const n of old.steps) for (const to of old.as[n] || [n]) assert.ok(path.some((s) => s.name === to && !s.ongoing), to);
  const oldChapter = [1, 1, 1, 2, 2, 2];
  const names = (o) => o.open.map((i) => path[i].name);
  for (let steps = 0; steps <= old.steps.length; steps++) for (let megas = 0; megas <= 2; megas++) {
    if (steps && oldChapter[steps - 1] > megas + 1) continue;
    const saved = { boss: 1, best: 6, megas, steps, depth: 5 * megas + 1 };
    const p = convertWing("cellar", saved);
    assert.notEqual(p, saved); assert.equal(saved.path, undefined);
    assert.equal(p.path, 2); assert.equal(p.megas, megas, "the chapter is untouched");
    const o = stepsOpen(w, { cellar: p }, {});
    for (const n of old.steps.slice(0, steps).flatMap((x) => old.as[x] || [x])) assert.ok(names(o).includes(n), `old ${steps} at chapter ${megas + 1}: "${n}" stays open (${names(o)})`);
    // What a new player has in chapter 1 is open too.
    for (const n of ["How many, and which is more or less, to 5", "Add and take away within 5", "Count on, count back", "Longer or shorter"]) assert.ok(names(o).includes(n), n);
    assert.equal(convertWing("cellar", p), p, "only once");
  }
  // Make 10 was open in chapter 1 (old 3): it stays open, though it's chapter 3's now, with every
  // step before it (chapter 1's shapes and counting 6 to 10, chapter 2's three).
  const m = convertWing("cellar", { boss: 0, best: 3, megas: 0, steps: 3 });
  assert.deepEqual([m.steps, m.kept], [7, 7]);
  const mo = names(stepsOpen(w, { cellar: m }, {}));
  assert.ok(mo.includes("Make 10") && mo.includes("Which is more, less or equal, to 10") && mo.includes("Within 10") && !mo.includes("Count to 100") && !mo.includes("Coins"), mo.join(", "));
  // Old 4 (10 and some more) brings Count to 100 (its counting by 10s); old 6 is every step.
  assert.deepEqual(convertWing("cellar", { megas: 1, steps: 4 }).steps, 8);
  assert.deepEqual(convertWing("cellar", { megas: 1, steps: 6 }).steps, 9);
  // Only Within 5 (old 1): it stays the first, nothing more.
  assert.deepEqual([convertWing("cellar", { steps: 1 }).steps, convertWing("cellar", { steps: 1 }).kept], [1, 1]);
  assert.deepEqual(convertWing("cellar", { boss: 0, best: 0 }), { boss: 0, best: 0, path: 2 });
  console.log("✓ the Cellar's reordered path: saved steps converted once, nothing open closes");
}
