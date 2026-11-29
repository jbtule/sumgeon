// The map (js/map.js): Monsters & Heroes → 🗺 Map, from saved progress only.
import assert from "node:assert/strict";
import { mapLayout, pieceSvg, farSvg, mapSprite, legendEstimate, shaftDepths, stepAt, monId, bossId,
  W, FLOORS, RESCUE_FLOOR, FOLD_LONG, LEGEND_AHEAD, LEGEND_CAP, PARALLAX, FAR_EXTRA, LEVEL_H } from "../js/map.js";
import { WINGS, legendFacts } from "../js/wings.js";
import { roster } from "../js/bestiary.js";

const byId = (L, id) => L.find((l) => l.id === id);
const level = (S, n) => S.pieces.find((p) => p.kind === "level" && p.n === n);
const clean = (s, what) => assert.ok(!/NaN|undefined|Infinity|\[object/.test(s), `${what}: no NaN or undefined`);
const sprite = mapSprite({ captain: '<svg viewBox="0 0 10 10"><circle r="3"/></svg>' });
const defined = new Set([...sprite.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
// Every drawing a piece uses, and every gradient, pattern and filter, is in the sprite.
const refsOK = (s, what) => {
  for (const m of s.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(defined.has(m[1]), `${what}: #${m[1]} is in the sprite`);
};
const drawAll = (S, what) => {
  for (const P of S.pieces) { const s = pieceSvg(S, P); clean(s, `${what} ${P.kind} ${P.n || ""}`); refsOK(s, `${what} ${P.kind}`); assert.match(s, /^<svg class="map-svg" viewBox="0 0 360 /); }
  const f = farSvg(S); clean(f, what + " far"); refsOK(f, what + " far");
};

// The Legend's depth: a guess from the pace so far, between deepest + 5 and 60.
{
  assert.deepEqual(legendEstimate({ deepest: 7, share: 0.3, state: "beaten" }), { at: 7, estimate: false });
  assert.deepEqual(legendEstimate({ deepest: 7, share: 0.3, state: "open" }), { at: 7, estimate: false });
  // Halfway there after 10 depths: about 10 more.
  assert.deepEqual(legendEstimate({ deepest: 10, share: 0.5, state: "locked" }), { at: 20, estimate: true });
  // Nearly there: still at least LEGEND_AHEAD below.
  assert.equal(legendEstimate({ deepest: 10, share: 0.98, state: "locked" }).at, 10 + LEGEND_AHEAD);
  // Nothing mastered yet: far off, at most the cap.
  assert.equal(legendEstimate({ deepest: 1, share: 0, state: "locked" }).at, 50);
  assert.equal(legendEstimate({ deepest: 20, share: 0.01, state: "locked" }).at, LEGEND_CAP);
  // Deeper than the cap already: still below the deepest.
  assert.equal(legendEstimate({ deepest: 70, share: 0.1, state: "locked" }).at, 75);
  // Bad numbers never make NaN.
  for (const bad of [undefined, NaN, -3, "x"]) {
    const e = legendEstimate({ deepest: bad, share: bad, state: "locked" });
    assert.ok(Number.isInteger(e.at) && e.at >= 1 + LEGEND_AHEAD && e.at <= LEGEND_CAP, `bad input ${bad}`);
  }
  // More mastered, the same depth: the door comes closer (or stays).
  let prev = Infinity;
  for (let p = 0; p <= 1; p += 0.05) { const a = legendEstimate({ deepest: 8, share: p, state: "locked" }).at; assert.ok(a <= prev); prev = a; }
}

// The shaft: every depth, except long cleared runs fold their middle.
{
  assert.deepEqual(shaftDepths(1, 49).map((r) => r.n), Array.from({ length: 49 }, (_, i) => i + 1));
  assert.ok(!shaftDepths(FOLD_LONG + 1, 40).some((r) => r.kind === "fold"), "a run of FOLD_LONG cleared depths doesn't fold");
  const rows = shaftDepths(40, 45), fold = rows.find((r) => r.kind === "fold");
  assert.deepEqual([fold.from, fold.to], [4, 34]);
  const shown = rows.filter((r) => r.kind === "level").map((r) => r.n);
  assert.deepEqual(shown, [1, 2, 3, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45]);
}

// A seeded player: the Cellar to depth 11 with its Legend beaten, the Hall to 13, the Mines to 9,
// the Tower to 6 with its Legend due, the Forge locked; a run on the Hall's depth 13, floor 4.
const mastered = Object.fromEntries(legendFacts(WINGS[0]).map((f) => [f.key, { b: 4, n: 5, c: 5, ms: 1500, t: 1 }]));
const progress = {
  cellar: { boss: 12, best: 6, depth: 11, depthStars: { 1: 18, 2: 16, 3: 15, 4: 18, 5: 14, 6: 12, 7: 17, 8: 9, 9: 18, 10: 13 }, megas: 2, legend: 1_800_000_000_000 },
  hall: { boss: 12, depth: 13, depthStars: { 1: 12, 12: 10 }, megas: 2 },
  mines: { boss: 8, depth: 9, depthStars: { 4: 11 }, megas: 1 },
  tower: { boss: 5, depth: 6, depthStars: { 5: 15 }, megas: 1, legendOpen: true }
};
const seen = { Plusquito: { met: 1, beaten: 3 }, Minustaur: { met: 1, beaten: 2 }, Timesaur: { met: 1, beaten: 1 } };
const open = ["cellar", "hall", "mines", "tower"];
const L = mapLayout({ progress, recs: mastered, open, current: "tower", seen, run: { wing: "hall", depth: 13, floor: 3 } });
{
  assert.deepEqual(L.map((l) => l.id), WINGS.map((w) => w.id), "every stratum, in WINGS order");
  const cellar = byId(L, "cellar"), hall = byId(L, "hall"), mines = byId(L, "mines"), tower = byId(L, "tower"), forge = byId(L, "forge");
  // States: cleared, you are here, unexplored (darker and darker).
  assert.equal(level(cellar, 10).state, "done");
  assert.equal(level(cellar, 11).state, "here");
  assert.equal(level(hall, 14).state, "dark");
  assert.ok(level(hall, 20).dark > level(hall, 14).dark, "deeper is darker");
  assert.equal(level(cellar, 10).stars, 13);
  // The Legend: beaten (Cellar) and due (Tower) at the deepest; the Hall and the Mines estimated,
  // with every depth down to it drawn.
  assert.equal(cellar.legend.state, "beaten");
  assert.equal(cellar.legend.at, 11);
  assert.equal(tower.legend.state, "open");
  assert.equal(tower.pieces.filter((p) => p.kind === "level").length, 6);
  for (const S of [hall, mines]) {
    assert.equal(S.legend.state, "locked");
    assert.ok(S.legend.estimate && S.legend.at >= S.deepest + LEGEND_AHEAD && S.legend.at <= LEGEND_CAP);
    const ns = S.pieces.filter((p) => p.kind === "level").map((p) => p.n);
    assert.deepEqual(ns, Array.from({ length: S.legend.at - 1 }, (_, i) => i + 1), `${S.id}: every depth to the door`);
    assert.match(pieceSvg(S, S.pieces[S.pieces.length - 1]), new RegExp(`About depth ${S.legend.at}`));
    assert.match(S.pieces[S.pieces.length - 1].hits[0].text, /about depth \d+/);
  }
  // Mega bosses every 5 depths, powering up at 3 and 4: by the door, and on the boss floor.
  assert.equal(level(tower, 5).stage, 3);
  assert.match(level(tower, 5).boss, /Mega Sigma Rex/);
  assert.match(level(tower, 3).boss, /powering up/);
  assert.match(pieceSvg(tower, level(tower, 5)), new RegExp(`#${bossId("tower", 3)}`));
  // Floors: six a depth, the rescue floor's cage, the boss floor's boss.
  const lv = level(mines, 4);
  assert.equal(lv.floors.length, FLOORS);
  assert.equal(lv.floors[RESCUE_FLOOR - 1].kind, "rescue");
  assert.equal(lv.floors[FLOORS - 1].kind, "boss");
  assert.ok(lv.floors.every((f) => f.state === "done"));
  assert.ok(level(mines, 9).floors.every((f) => f.state === "plain"), "the depth you're on, with no run there");
  assert.ok(level(mines, 10).floors.every((f) => f.state === "dark"));
  // A run in progress lights the floors behind it.
  assert.deepEqual(level(hall, 13).floors.map((f) => f.state), ["done", "done", "done", "now", "plain", "plain"]);
  assert.equal(lv.hits.filter((h) => h.kind === "floor").length, FLOORS);
  assert.match(lv.hits.find((h) => h.i === RESCUE_FLOOR).text, /rescue floor/);
  assert.match(lv.hits.find((h) => h.i === FLOORS).text, /the boss, The Megapede|the boss, The Centipede/);
  // No hero left to free: floor 3 is a plain floor.
  const freed = mapLayout({ progress, recs: mastered, open, current: "tower", seen, rescue: false });
  assert.equal(level(byId(freed, "mines"), 4).floors[RESCUE_FLOOR - 1].kind, "floor");
  // The way down zigzags: steps on the right on odd depths, the left on even ones.
  assert.ok(stepAt("cellar", level(cellar, 1), 0).cx > W / 2 && stepAt("cellar", level(cellar, 2), 0).cx < W / 2);
  // Portals: one at the top of each stratum, open and lit, or sealed.
  for (const S of L) {
    const P = S.pieces[0];
    assert.equal(P.kind, "portal");
    assert.equal(P.open, S.open);
    assert.match(P.hits[0].text, new RegExp(S.grade));
  }
  assert.match(cellar.pieces[0].hits[0].text, /Kindergarten · Chapter 2 of 2/);
  assert.match(pieceSvg(forge, forge.pieces[0]), /Fraction Forge/);
  // The Forge is locked: a sealed portal and rock.
  assert.deepEqual(forge.pieces.map((p) => p.kind), ["portal", "rock"]);
  assert.match(forge.pieces[0].hits[0].text, /Opens after The Tables Tower/);
  // The Tower tapers going down, and its top hangs under the Legend's door.
  const body = tower.pieces.filter((p) => p.kind === "level");
  assert.ok(body[0].hwTop > body[body.length - 1].hwBot);
  assert.match(pieceSvg(tower, tower.pieces[tower.pieces.length - 1]), /Next run!/);
  // Monsters: each stratum's own, in its levels (not the one you're on, nor a mega boss's).
  for (const S of L.filter((s) => s.open)) {
    const own = roster().filter((x) => x.wing.id === S.id && !x.m.boss).length;
    const placed = S.pieces.flatMap((p) => p.monsters || []);
    assert.equal(placed.length, own, `${S.id}: every one of its monsters has a place`);
    assert.ok(!(level(S, S.deepest).monsters || []).length);
  }
  assert.match(pieceSvg(cellar, cellar.pieces.find((p) => (p.monsters || []).some((m) => m.n === "Plusquito"))), new RegExp(`#${monId("Plusquito")}`));
  // Pieces stack, and taps stay inside their piece.
  for (const S of L) {
    let y = 0;
    for (const P of S.pieces) {
      assert.equal(P.y, y); y += P.h;
      for (const h of P.hits) {
        for (const k of ["x", "y", "w", "h"]) assert.ok(Number.isFinite(h[k]), `${S.id} ${P.kind} hit ${k}`);
        assert.ok(h.x >= 0 && h.x + h.w <= W && h.y >= 0 && h.y + h.h <= P.h, `${S.id}: ${h.label} inside its piece`);
      }
    }
    assert.equal(S.h, y);
    drawAll(S, S.id);
  }
  // The captain stands at "you are here" in the stratum played.
  assert.match(pieceSvg(tower, level(tower, 6)), /#map-cap/);
  assert.ok(!/#map-cap/.test(pieceSvg(hall, level(hall, 13))));
  // The far layer is PARALLAX as tall, and a screen more.
  assert.match(farSvg(hall), new RegExp(`viewBox="0 0 360 ${Math.round((hall.h * PARALLAX + FAR_EXTRA) * 10) / 10}"`));
}

// Every depth up to 60 (and a long fold) draws cleanly in every stratum.
{
  for (const w of WINGS) {
    for (const depth of [1, 2, 5, 12, 33, 55, 60]) {
      const S = byId(mapLayout({ progress: { [w.id]: { boss: 3, depth, megas: 1, depthStars: { 1: 9, [depth - 1]: 12 } } }, open: [w.id], current: w.id }), w.id);
      assert.ok(S.pieces.length > 2 && S.h > depth * 0 + LEVEL_H);
      drawAll(S, `${w.id} at depth ${depth}`);
    }
  }
}

// A brand-new player: only the Cellar, at depth 1, the Legend far off, nothing met.
{
  const N = mapLayout({ progress: {}, recs: {}, open: ["cellar"], current: "cellar", seen: {} });
  const c = byId(N, "cellar");
  assert.equal(level(c, 1).state, "here");
  assert.equal(c.legend.at, 50);
  assert.equal(c.pieces.filter((p) => p.kind === "level").length, 49);
  assert.ok(c.monsters.every((m) => !m.met));
  assert.equal(N.filter((l) => !l.open).length, WINGS.length - 1);
  for (const S of N) drawAll(S, "new " + S.id);
}
clean(sprite, "sprite");
console.log("map ok");
