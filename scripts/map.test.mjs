// The map (js/map.js): Monsters & Heroes → 🗺 Map, from saved progress only.
import assert from "node:assert/strict";
import { mapLayout, layerSvg, mapArt, shaftRows, FOLD_AFTER, BELOW, W } from "../js/map.js";
import { WINGS, MAP_DEPTHS, legendFacts } from "../js/wings.js";
import { roster } from "../js/bestiary.js";

const byId = (L, id) => L.find((l) => l.id === id);
const depthRow = (l, n) => l.rows.find((r) => r.kind === "depth" && r.n === n);
const clean = (s, what) => assert.ok(!/NaN|undefined|Infinity|\[object/.test(s), `${what}: no NaN or undefined`);

// The shaft's rows: 1 to a couple below the deepest (at least MAP_DEPTHS), folding when long.
{
  assert.deepEqual(shaftRows(1).map((r) => r.n), [1, 2, 3, 4, 5]);
  assert.equal(shaftRows(1).length, MAP_DEPTHS);
  assert.deepEqual(shaftRows(6).map((r) => r.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const d of [7, 9, 11, 40]) {
    const rows = shaftRows(d), fold = rows.find((r) => r.kind === "fold");
    assert.ok(rows.length <= FOLD_AFTER + 1, `depth ${d}: at most ${FOLD_AFTER + 1} rows`);
    assert.ok(fold, `depth ${d} folds`);
    assert.ok(fold.to < d, "only cleared depths fold");
    const shown = rows.filter((r) => r.kind === "depth").map((r) => r.n);
    assert.deepEqual(shown.slice(0, 2), [1, 2]);
    assert.equal(shown[shown.length - 1], d + BELOW);
    assert.ok(shown.includes(d), "the deepest always shows");
    // Every depth is shown or folded, once.
    const all = [...shown, ...Array.from({ length: fold.to - fold.from + 1 }, (_, i) => fold.from + i)].sort((a, b) => a - b);
    assert.deepEqual(all, Array.from({ length: d + BELOW }, (_, i) => i + 1));
  }
}

// A seeded player: the Cellar to depth 11 with its Legend beaten, the Hall to 13, the Mines to 9,
// the Tower to 6 with its Legend due, the Forge locked.
const mastered = Object.fromEntries(legendFacts(WINGS[0]).map((f) => [f.key, { b: 4, n: 5, c: 5, ms: 1500, t: 1 }]));
const progress = {
  cellar: { boss: 12, best: 6, depth: 11, depthStars: { 1: 18, 2: 16, 3: 15, 4: 18, 5: 14, 6: 12, 7: 17, 8: 9, 9: 18, 10: 13 }, megas: 2, legend: 1_800_000_000_000 },
  hall: { boss: 12, depth: 13, depthStars: { 1: 12, 12: 10 }, megas: 2 },
  mines: { boss: 8, depth: 9, depthStars: { 4: 11 }, megas: 1 },
  tower: { boss: 5, depth: 6, depthStars: { 5: 15 }, megas: 1, legendOpen: true }
};
const seen = { Plusquito: { met: 1, beaten: 3 }, Minustaur: { met: 1, beaten: 2 }, Timesaur: { met: 1, beaten: 1 } };
const open = ["cellar", "hall", "mines", "tower"];
const L = mapLayout({ progress, recs: mastered, open, current: "tower", seen });
{
  assert.deepEqual(L.map((l) => l.id), WINGS.map((w) => w.id), "every stratum, in WINGS order");
  const cellar = byId(L, "cellar"), tower = byId(L, "tower"), forge = byId(L, "forge"), hall = byId(L, "hall");
  // States: cleared, you are here, unexplored.
  assert.equal(depthRow(cellar, 10).state, "done");
  assert.equal(depthRow(cellar, 11).state, "here");
  assert.equal(depthRow(cellar, 12).state, "dark");
  assert.equal(depthRow(cellar, 10).stars, 13);
  assert.equal(depthRow(cellar, 10).max, 18);
  assert.equal(depthRow(tower, 6).state, "here");
  assert.equal(depthRow(tower, 5).state, "done");
  assert.equal(depthRow(tower, 8).state, "dark");
  assert.ok(depthRow(tower, 8).fade < depthRow(tower, 7).fade, "the dark fades going down");
  // Mega bosses every 5 depths, powering up at 3 and 4.
  assert.equal(depthRow(tower, 5).stage, 3);
  assert.match(depthRow(tower, 5).boss, /Mega Sigma Rex/);
  assert.equal(depthRow(tower, 3).stage, 1);
  assert.match(depthRow(tower, 3).boss, /powering up/);
  assert.equal(depthRow(tower, 1).stage, 0);
  // Folding: the Hall at 13 folds its middle.
  const fold = hall.rows.find((r) => r.kind === "fold");
  assert.ok(fold && fold.from === 3 && fold.to < 13);
  assert.equal(fold.megas, [5, 10].filter((n) => n >= fold.from && n <= fold.to).length);
  // The Legend: beaten in the Cellar, open (due) in the Tower, locked in the Hall.
  assert.equal(cellar.legend.state, "beaten");
  assert.equal(tower.legend.state, "open");
  assert.equal(hall.legend.state, "locked");
  // The Forge is locked: rock and a padlock, opening after the Tower.
  assert.equal(forge.open, false);
  assert.equal(forge.rows.length, 0);
  assert.equal(forge.lock.after, "The Tables Tower");
  assert.match(forge.hits[0].text, /opens after The Tables Tower/);
  // Chapters and the share learned, for a tap on the stratum.
  assert.equal(tower.chapter, 2);
  assert.match(cellar.label, /Chapter 2 of 2/);
  // The bubbles' words.
  assert.equal(cellar.hits.find((h) => h.n === 10).text, "Depth 10: ★ 13 of 18 · Boss: Mega-Ten Golem, the mega boss 👑");
  assert.equal(cellar.hits.find((h) => h.n === 11).text, "Depth 11: You are here · Boss: Make-Ten Golem");
  assert.match(tower.hits.find((h) => h.kind === "legend").text, /legend awaits/);
  assert.match(cellar.hits.find((h) => h.kind === "legend").text, /Golden Golem beaten/);
  // Monsters: each stratum's own (as Monsters & Heroes lists them), met or "?".
  const cm = cellar.monsters;
  assert.ok(cm.find((m) => m.n === "Plusquito").met);
  assert.ok(!cm.find((m) => m.n === "Pipsqueak").met);
  for (const w of WINGS) {
    const l = byId(L, w.id);
    if (!l.open) continue;
    const own = roster().filter((x) => x.wing.id === w.id && !x.m.boss).length;
    assert.equal(l.monsters.length, own, `${w.id}: every one of its monsters has a place`);
    // Every number in the layout is finite, and taps stay inside the layer.
    for (const h of l.hits) {
      for (const k of ["x", "y", "w", "h"]) assert.ok(Number.isFinite(h[k]), `${w.id} hit ${k}`);
      assert.ok(h.x >= 0 && h.x + h.w <= W && h.y >= 0 && h.y + h.h <= l.h, `${w.id}: ${h.label} inside the layer`);
    }
    for (const r of l.rows) assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y));
  }
}

// Drawing: every layer in every state, with the game's own art, has no NaN or undefined.
{
  for (const l of L) {
    const s = layerSvg(l, Object.assign(mapArt(WINGS.find((w) => w.id === l.id)), { captain: '<svg viewBox="0 0 10 10"></svg>' }));
    clean(s, l.id);
    assert.match(s, /^<svg class="map-svg"/);
  }
  assert.match(layerSvg(byId(L, "cellar"), mapArt(WINGS[0])), /🌟/, "the Cellar's Legend door is gold with a star");
  assert.match(layerSvg(byId(L, "forge")), /Opens after the Tables Tower/);
}

// A brand-new player: only the Cellar, at depth 1, nothing met.
{
  const N = mapLayout({ progress: {}, recs: {}, open: ["cellar"], current: "cellar", seen: {} });
  const c = byId(N, "cellar");
  assert.equal(depthRow(c, 1).state, "here");
  assert.equal(c.rows.filter((r) => r.state === "dark").length, MAP_DEPTHS - 1);
  assert.equal(c.rows.filter((r) => r.state === "done").length, 0);
  assert.ok(c.monsters.every((m) => !m.met));
  assert.equal(c.legend.state, "locked");
  assert.equal(N.filter((l) => !l.open).length, WINGS.length - 1);
  for (const l of N) clean(layerSvg(l, mapArt(WINGS.find((w) => w.id === l.id))), "new " + l.id);
}
console.log("map ok");
