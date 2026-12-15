// The map (js/map.js): Monsters & Heroes → 🗺 Map, from saved progress only.
import assert from "node:assert/strict";
import { mapLayout, pieceSvg, farSvg, mapSprite, minimapOf, earthSvg, earthFarSvg, portalGeom, numberGlow, depthDarkness, DARK_MAX, HEADER_BOTTOM, HEADER_INK, legendEstimate, shaftDepths, stepAt, lookId, bossId, megaCrown, SPOTS,
  W, FLOORS, RESCUE_FLOOR, FOLD_LONG, LEGEND_CAP, LEGEND_TYPICAL, TRUST_DEPTH, EARTH_H, PARALLAX, FAR_EXTRA, LEVEL_H } from "../js/map.js";
import { WINGS, legendFacts, nextMega, MEGA_EVERY } from "../js/wings.js";
import { roster } from "../js/bestiary.js";

const byId = (L, id) => L.find((l) => l.id === id);
const level = (S, n) => S.pieces.find((p) => p.kind === "level" && p.n === n);
const levels = (S) => S.pieces.filter((p) => p.kind === "level");
const legendOf = (S) => S.pieces.find((p) => p.kind === "legend");
const range1 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const clean = (s, what) => assert.ok(!/NaN|undefined|Infinity|\[object/.test(s), `${what}: no NaN or undefined`);
const CAP = '<svg viewBox="0 0 10 10"><circle r="3"/></svg>';
// Every drawing a piece uses, and every gradient, pattern and filter, is in the sprite built for
// its layout.
const drawAll = (S, what) => {
  const sprite = mapSprite({ captain: CAP }, [S]), defined = new Set([...sprite.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  clean(sprite, what + " sprite");
  const refsOK = (s, w) => { for (const m of s.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(defined.has(m[1]), `${w}: #${m[1]} is in the sprite`); };
  for (const P of S.pieces) {
    const s = pieceSvg(S, P); clean(s, `${what} ${P.kind} ${P.n || ""}`); refsOK(s, `${what} ${P.kind}`); assert.match(s, /^<svg class="map-svg" viewBox="0 0 360 /);
    // No powering-up boss: only the mega boss's drawing is ever used.
    assert.ok(!/map-boss-\w+-[012]"/.test(s), `${what}: no powering-up boss`);
  }
  const f = farSvg(S); clean(f, what + " far"); refsOK(f, what + " far");
};

// The Legend's depth: a guess from the pace so far, on a mega depth (the Legend only comes at one),
// from the next one at the deepest to 60.
{
  const mega = (n) => n % MEGA_EVERY === 0;
  assert.deepEqual(legendEstimate({ deepest: 7, share: 0.3, state: "beaten" }), { at: 7, estimate: false });
  assert.deepEqual(legendEstimate({ deepest: 7, share: 0.3, state: "open" }), { at: 7, estimate: false });
  // Halfway there after 10 depths: about 10 more.
  assert.deepEqual(legendEstimate({ deepest: 10, share: 0.5, state: "locked" }), { at: 20, estimate: true });
  // Nearly there: the next mega depth, where it would come; at 19, 20 (it said 24 before, and moved
  // one deeper with every depth cleared).
  assert.equal(legendEstimate({ deepest: 19, share: 0.99, state: "locked" }).at, 20);
  assert.equal(legendEstimate({ deepest: 20, share: 0.99, state: "locked" }).at, 20);
  assert.equal(legendEstimate({ deepest: 21, share: 0.99, state: "locked" }).at, 25);
  // Clearing depths at the same share doesn't push it down one at a time: only in steps of 5.
  for (let d = 16; d <= 19; d++) assert.equal(legendEstimate({ deepest: d, share: 0.98, state: "locked" }).at, 20);
  // Nothing mastered yet: far off, about the typical depth, on a mega depth.
  assert.equal(legendEstimate({ deepest: 1, share: 0, state: "locked" }).at, nextMega(Math.round(1 + 0.98 * LEGEND_TYPICAL)));
  // Barely played: a depth or two says nothing about pace, so the typical pace sets it, well below
  // (the Tower at depth 1 put the door at 6 before), unless nearly everything is mastered.
  for (const share of [0, 0.1, 0.3, 0.5, 0.7]) for (const deepest of [1, 2, 3]) {
    const at = legendEstimate({ deepest, share, state: "locked" }).at;
    assert.ok(at >= 10, `deepest ${deepest}, ${share} of the way: depth ${at}`);
    if (share <= 0.3) assert.ok(at >= 20, `deepest ${deepest}, ${share} of the way: depth ${at}`);
  }
  // From TRUST_DEPTH on, the player's own pace: depth 13 a third of the way: about 39, so 40.
  assert.equal(legendEstimate({ deepest: 13, share: 1 / 3, state: "locked" }).at, 40);
  assert.equal(legendEstimate({ deepest: TRUST_DEPTH, share: 0.5, state: "locked" }).at, nextMega(2 * TRUST_DEPTH));
  // In between, it moves smoothly from one to the other (no jumps of more than a mega step).
  for (let d = 1; d < TRUST_DEPTH + 2; d++) {
    const a = legendEstimate({ deepest: d, share: 0.25, state: "locked" }).at, b = legendEstimate({ deepest: d + 1, share: 0.25, state: "locked" }).at;
    assert.ok(Math.abs(b - a) <= MEGA_EVERY, `deepest ${d} → ${d + 1}: ${a} → ${b}`);
  }
  assert.equal(legendEstimate({ deepest: 20, share: 0.01, state: "locked" }).at, LEGEND_CAP);
  // Deeper than the cap already: the next mega depth.
  assert.equal(legendEstimate({ deepest: 70, share: 0.1, state: "locked" }).at, 70);
  assert.equal(legendEstimate({ deepest: 71, share: 0.1, state: "locked" }).at, 75);
  // Always a mega depth, never above the deepest; bad numbers never make NaN.
  for (const d of [1, 4, 5, 9, 23, 58]) for (const sh of [0, 0.2, 0.6, 0.9, 1]) { const at = legendEstimate({ deepest: d, share: sh, state: "locked" }).at; assert.ok(mega(at) && at >= d, `${d}, ${sh}: ${at}`); }
  for (const bad of [undefined, NaN, -3, "x"]) {
    const e = legendEstimate({ deepest: bad, share: bad, state: "locked" });
    assert.ok(Number.isInteger(e.at) && mega(e.at) && e.at <= LEGEND_CAP, `bad input ${bad}`);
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
  // The Legendary Rift's depth is never folded: the fold splits around it.
  const kept = shaftDepths(40, 45, 25);
  assert.deepEqual(kept.filter((r) => r.kind === "fold").map((r) => [r.from, r.to]), [[4, 24], [26, 34]]);
  assert.ok(kept.some((r) => r.kind === "level" && r.n === 25));
  assert.deepEqual(shaftDepths(40, 45, 4).filter((r) => r.kind === "fold").map((r) => [r.from, r.to]), [[5, 34]], "at the fold's edge");
  assert.deepEqual(shaftDepths(40, 45, 2), shaftDepths(40, 45), "a depth shown anyway changes nothing");
}

// The Legendary Rift on the map: on the level where the Legend was beaten, in the mega boss's place,
// with its bubble; drawn from the sprite's map-rift.
{
  const rp = { cellar: { boss: 30, best: 6, depth: 40, megas: 2, legend: 1, legendDepth: 25, riftBest: { r: 16, n: 18, t: 1 } } };
  const S = mapLayout({ progress: rp, recs: {}, open: ["cellar"], current: "cellar" }).find((x) => x.id === "cellar");
  const lv = S.pieces.find((p) => p.kind === "level" && p.n === 25);
  assert.ok(lv && lv.rift, "the rift's level is there, unfolded");
  const hit = lv.hits.find((h) => h.kind === "rift");
  assert.ok(hit && /Legendary Rift/.test(hit.text) && /16 of 18/.test(hit.text));
  assert.ok(!lv.figure || !["mid"].includes(lv.figure.spot), "no monster in the rift's place");
  assert.ok(pieceSvg(S, lv, {}).includes('href="#map-rift"') && !pieceSvg(S, lv, {}).includes(`href="#${bossId("cellar", 3)}"`), "the rift, not the mega boss");
  assert.ok(mapSprite({}, [S]).includes('id="map-rift"'));
  // Not beaten: no rift.
  const none = mapLayout({ progress: { cellar: { depth: 30, legendDepth: 25 } }, recs: {}, open: ["cellar"], current: "cellar" }).find((x) => x.id === "cellar");
  assert.ok(!none.pieces.some((p) => p.rift));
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
    assert.ok(S.legend.estimate && S.legend.at >= S.deepest && S.legend.at % 5 === 0 && S.legend.at <= LEGEND_CAP);
    const ns = S.pieces.filter((p) => p.kind === "level").map((p) => p.n);
    assert.deepEqual(ns, Array.from({ length: S.legend.at - 1 }, (_, i) => i + 1), `${S.id}: every depth to the door`);
    // No number on the door: just the door; the bubble says it gently.
    const door = pieceSvg(S, legendOf(S));
    assert.ok(!/<text[^>]*>[^<]*\d/.test(door), `${S.id}: no number on the Legend's door`);
    assert.ok(!/\d/.test(legendOf(S).hits[0].text));
    assert.match(legendOf(S).hits[0].text, /waits far below/);
  }
  // Only the mega boss every 5 depths, by the door and on the boss floor; elsewhere the boss floor
  // is a plain door, and nothing powers up.
  assert.equal(level(tower, 5).stage, 3);
  assert.match(level(tower, 5).boss, /Mega Sigma Rex/);
  assert.equal(level(tower, 3).boss, "Sigma Rex");
  // The big mega boss by the door (once), and a crown plaque, not a mini boss, on floor 6.
  assert.equal((pieceSvg(tower, level(tower, 5)).match(new RegExp(`#${bossId("tower", 3)}`, "g")) || []).length, 1);
  assert.equal((pieceSvg(tower, level(tower, 5)).match(/class="map-mega /g) || []).length, 1);
  for (const n of [1, 2, 3, 4, 6]) assert.ok(!/map-boss-/.test(pieceSvg(tower, level(tower, n))), `no boss drawn at depth ${n}`);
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
  assert.match(cellar.pieces[0].hits[0].text, /Kindergarten · Chapter 3 of 3/);
  assert.match(pieceSvg(forge, forge.pieces[0]), /Fraction Forge/);
  // The Forge is locked: a sealed portal and rock, then the pass down to the Pyramid.
  assert.deepEqual(forge.pieces.map((p) => p.kind), ["portal", "rock", "pass"]);
  assert.match(forge.pieces[0].hits[0].text, /Opens after The Tables Tower/);
  // The Tower tapers going down, and its top hangs under the Legend's door.
  const body = tower.pieces.filter((p) => p.kind === "level");
  assert.ok(body[0].hwTop > body[body.length - 1].hwBot);
  // The minimap: a band per stratum, end to end; "you are here" in each open one, crowns, Legend dots.
  const mm = minimapOf(L);
  assert.equal(mm.bands.length, WINGS.length + 1);
  assert.deepEqual([mm.bands[0].id, mm.bands[0].h], ["earth", EARTH_H], "the earth between the surface and the Cellar");
  assert.equal(mm.h, EARTH_H + L.reduce((t, S) => t + S.h, 0));
  mm.bands.forEach((b, i) => assert.equal(b.y, i ? mm.bands[i - 1].y + mm.bands[i - 1].h : 0));
  assert.deepEqual(mm.marks.filter((m) => m.kind === "here").map((m) => m.id), open);
  assert.ok(mm.marks.find((m) => m.kind === "here" && m.current).id === "tower");
  assert.deepEqual(mm.marks.filter((m) => m.kind === "legend").map((m) => m.id), open);
  assert.equal(mm.marks.filter((m) => m.kind === "mega" && m.id === "hall").length, Math.floor((hall.legend.at - 1) / 5));
  for (const m of mm.marks) assert.ok(Number.isFinite(m.y) && m.y >= 0 && m.y <= mm.h);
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

// The monsters, scattered: seeded (the same each visit), spread out (never two levels in a row,
// about one in two or three), never the same one twice running, in varied looks, spots, sizes and
// facings; unmet ones a rarer "?".
{
  const all = Object.fromEntries(roster().map((x) => [x.m.n, { met: 1, beaten: 1 }]));
  const deep = Object.fromEntries(WINGS.map((w) => [w.id, { boss: 3, depth: 40, megas: 2 }]));
  const A = mapLayout({ progress: deep, open: WINGS.map((w) => w.id), current: "cellar", seen: all });
  const B = mapLayout({ progress: deep, open: WINGS.map((w) => w.id), current: "cellar", seen: all });
  assert.deepEqual(A.map((S) => levels(S).map((p) => p.figure || null)), B.map((S) => levels(S).map((p) => p.figure || null)), "seeded: the same each time");
  const varied = { look: new Set(), spot: new Set(), size: new Set(), flip: new Set(), n: new Set() };
  for (const S of A) {
    const lv = levels(S), figs = lv.map((p) => p.figure);
    const placed = figs.filter(Boolean);
    assert.ok(placed.length >= lv.length / 4 && placed.length <= lv.length / 2 + 1, `${S.id}: ${placed.length} of ${lv.length} levels have a monster`);
    for (let i = 1; i < figs.length; i++) assert.ok(!(figs[i] && figs[i - 1]), `${S.id}: no two levels in a row`);
    for (let i = 1; i < placed.length; i++) assert.notEqual(placed[i].n, placed[i - 1].n, `${S.id}: not the same monster twice running`);
    // Its own monsters, and its visitors too while it has few of its own (the Pyramid).
    const mine = roster().filter((x) => x.wing.id === S.id && !x.m.boss).map((x) => x.m.n);
    const own = new Set(mine.length >= 3 ? mine : [...mine, ...WINGS.find((w) => w.id === S.id).pool]);
    for (const f of placed) {
      assert.ok(own.has(f.n), `${S.id}: ${f.n} is its own`);
      assert.ok(SPOTS[S.id].some((s) => s.id === f.spot));
      for (const k of Object.keys(varied)) varied[k].add(S.id + f[k]);
      if (f.look) assert.match(pieceSvg(S, lv.find((p) => p.figure === f)), new RegExp(`#${lookId(f.n, f.look)}"`));
    }
    // The level you're on and the mega bosses' keep their middle clear.
    for (const p of lv) if (p.figure && (p.state === "here" || p.stage === 3)) assert.ok(!SPOTS[S.id].find((s) => s.id === p.figure.spot).busy);
    assert.ok(levels(S)[0].figure == null || levels(S)[0].figure.look === 0, "depth 1 has the originals");
    drawAll(S, "scattered " + S.id);
  }
  for (const [k, v] of Object.entries(varied)) assert.ok(v.size > WINGS.length, `varied ${k}`);
  // Unmet monsters: a rarer "?".
  const some = { Plusquito: { met: 1 }, Minustaur: { met: 1 }, Pipsqueak: { met: 1 }, Chompers: { met: 1 } };
  const C = byId(mapLayout({ progress: deep, open: ["cellar"], current: "cellar", seen: some }), "cellar"), figs = levels(C).map((p) => p.figure).filter(Boolean);
  const q = figs.filter((f) => !f.met).length;
  assert.ok(q > 0 && q < figs.length / 3, `unmet "?" are rarer: ${q} of ${figs.length}`);
  assert.match(pieceSvg(C, levels(C).find((p) => p.figure && !p.figure.met)), />\?</);
}

// A brand-new player: only the Cellar, at depth 1, the Legend far off, nothing met.
{
  const N = mapLayout({ progress: {}, recs: {}, open: ["cellar"], current: "cellar", seen: {} });
  const c = byId(N, "cellar");
  assert.equal(level(c, 1).state, "here");
  assert.equal(c.legend.at, LEGEND_TYPICAL, "about the typical depth, on a mega depth");
  assert.equal(c.pieces.filter((p) => p.kind === "level").length, LEGEND_TYPICAL - 1);
  assert.ok(c.monsters.every((m) => !m.met));
  assert.equal(N.filter((l) => !l.open).length, WINGS.length - 1);
  for (const S of N) drawAll(S, "new " + S.id);
}

// The portals: a Σ keystone drawn with paths (lit when open, dim when sealed), and a header in the
// stratum's style with its name and grade, not a cream pill.
{
  for (const S of L) {
    const s = pieceSvg(S, S.pieces[0]);
    assert.match(s, /class="map-sigma"/, `${S.id}: a Σ on its portal`);
    assert.ok(!/>Σ</.test(s), "the Σ is paths, not text");
    assert.match(s, S.open ? /stroke="#ff?[bd][32][43][f7c]"/ : /stroke="#6b6355"/);
    assert.match(s, new RegExp(`class="map-header"[^]*${S.grade}`));
    assert.ok(!/#f3efe4"><rect x="66"/.test(s), "no cream pill");
    if (!S.open) assert.match(s, /class="map-header" opacity/);
  }
}

// A header never covers its portal's keystone or Σ, in any stratum (the SVG scales evenly, so in
// units holds at every size), and the Σ drawn is where portalGeom says.
{
  for (const S of L) {
    const g = portalGeom(S.id);
    assert.ok(g.header[1] < g.keystone[0] && g.header[1] < g.sigma[0], `${S.id}: the header (to ${g.header[1]}) clears the keystone (${g.keystone[0]}) and Σ (${g.sigma[0]})`);
    assert.ok(g.keystone[0] <= g.sigma[0] && g.sigma[1] <= g.keystone[1] + 1, `${S.id}: the Σ is on its keystone`);
    const s = pieceSvg(S, S.pieces[0]), sig = /class="map-sigma"[^>]*><path d="([^"]+)"/.exec(s)[1];
    const ys = [...sig.matchAll(/[ML]\s*[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
    assert.ok(Math.min(...ys) >= g.sigma[0] && Math.max(...ys) <= g.sigma[1], `${S.id}: the Σ drawn inside its box`);
    // Every y the header's sign uses stays above HEADER_BOTTOM.
    const head = /class="map-header"[^]*?<\/g>(?=[^]*$)/.exec(s)[0];
    for (const m of head.matchAll(/ y="([\d.]+)"(?: [^>]*?height="([\d.]+)")?/g)) assert.ok(Number(m[1]) + Number(m[2] || 0) <= HEADER_BOTTOM, `${S.id}: header y ${m[1]}`);
  }
}

// Unexplored depths: their numbers faintly lit, dimmer going down; a locked Legend door in shadow,
// not a bright slab (no bright gold padlock, no big halo).
{
  const hall = byId(L, "hall");
  const glows = levels(hall).filter((p) => p.state === "dark").map((p) => numberGlow(p.dark));
  assert.ok(glows.every((g, i) => g <= 0.5 && g >= 0.08 && (!i || g <= glows[i - 1])), "dim, and dimmer going down");
  assert.ok(glows[0] > glows[glows.length - 1]);
  // The descent into darkness: a little dimmer just below the deepest, darker each depth, nearly
  // black right above the Legend's door, the same at any shaft length.
  for (const [deepest, last] of [[1, 30], [13, 29], [6, 11], [40, 59], [2, 7]]) {
    const ramp = range1(deepest + 1, last).map((n) => depthDarkness(n, deepest, last));
    assert.ok(ramp[0] <= 0.32, `${deepest}→${last}: the first unexplored only a little dimmer (${ramp[0]})`);
    assert.ok(ramp.every((d, i) => !i || d > ramp[i - 1]), `${deepest}→${last}: darker each depth`);
    assert.equal(ramp.at(-1), DARK_MAX, `${deepest}→${last}: nearly black by the door`);
    assert.ok(DARK_MAX >= 0.9);
  }
  assert.equal(depthDarkness(10, 10, 30), 0, "the deepest reached isn't dark");
  assert.equal(depthDarkness(5, 10, 30), 0);
  // Same share of the way down, same darkness, whatever the length.
  assert.equal(depthDarkness(1 + 5, 1, 11), depthDarkness(20 + 20, 20, 60));
  // The levels use it, and the bottom of the stratum is as dark as the last level (no jump).
  for (const p of levels(hall)) assert.equal(p.dark, depthDarkness(p.n, hall.deepest, hall.legend.at - 1));
  assert.match(pieceSvg(hall, legendOf(hall)), new RegExp(`fill="#03060a" opacity="${DARK_MAX}"`));
  assert.match(pieceSvg(hall, level(hall, 20)), new RegExp(`fill="#a89c88" text-anchor="middle" opacity="${numberGlow(level(hall, 20).dark)}">20<`));
  const door = pieceSvg(hall, legendOf(hall));
  assert.ok(!/#ffc93c/.test(door), "the locked door's padlock is muted");
  assert.ok(!/<ellipse[^>]*url\(#mgold\)/.test(door), "no big halo on a locked door");
  assert.match(pieceSvg(byId(L, "tower"), legendOf(byId(L, "tower"))), /<ellipse[^>]*url\(#mgold\)/, "a due Legend still glows");
}

// The earth between the surface and the Cellar: still, drawn cleanly, with its far soil.
{
  const e = earthSvg(), f = earthFarSvg(), sprite = mapSprite({}, []);
  const defined = new Set([...sprite.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const s of [e, f]) { clean(s, "earth"); for (const m of s.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(defined.has(m[1])); }
  assert.match(e, new RegExp(`viewBox="0 0 360 ${EARTH_H}"`));
  assert.ok(!/class="map-lava"/.test(e), "no motion in the earth");
  assert.ok(!/stroke-width="34"|stroke-dasharray/.test(e), "solid ground, no stairway through the earth");
  assert.match(e, /url\(#mearth\)/);
}

// A pass between each stratum and the next (about 1–1.5 levels of rock turning from one's material
// to the next's), after its Legend door or its sealed rock; none after the last.
{
  for (const [i, S] of L.entries()) {
    const passes = S.pieces.filter((p) => p.kind === "pass"), next = WINGS[i + 1];
    if (!next) { assert.equal(passes.length, 0); continue; }
    assert.equal(passes.length, 1, `${S.id}: one pass`);
    const P = passes[0];
    assert.equal(S.pieces.at(-1), P, `${S.id}: the pass comes last`);
    assert.deepEqual([P.from, P.to], [S.id, next.id]);
    assert.ok(P.h >= LEVEL_H && P.h <= 1.5 * LEVEL_H);
    const s = pieceSvg(S, P);
    clean(s, `${S.id} pass`);
    assert.ok(!/stroke-width="34"|stroke-dasharray/.test(s), `${S.id}: solid ground, no path through the pass`);
    assert.match(s, /url\(#mrise\)/, `${S.id}: its light rises to the next portal`);
    assert.equal(s, pieceSvg(S, P), "the same each time");
  }
}

// The Forge: nothing looks like it's hanging from a chain. Its levels' chains are draped along the
// ceiling (no hanging ends), so no figure (a monster, the captain, a mega boss) stands under a
// chain's end; and no scatter spot is under one.
{
  const all = Object.fromEntries(roster().map((x) => [x.m.n, { met: 1 }]));
  const F = byId(mapLayout({ progress: { forge: { boss: 3, depth: 30, megas: 2 } }, open: ["forge"], current: "forge", seen: all }), "forge");
  assert.ok(levels(F).some((p) => p.figure), "the Forge has monsters about");
  for (const lv of levels(F)) {
    const s = pieceSvg(F, lv);
    assert.ok(!/class="map-chain"/.test(s), `forge depth ${lv.n}: no hanging chain`);
    assert.match(s, /class="map-drape"/);
  }
  assert.ok(!SPOTS.forge.some((s) => s.id === "chain"));
}

// Floor 6 is a boss fight: crossed swords (not a little door, since the depth has its own big one);
// the mega boss itself on a mega depth; the rescue floor keeps its cage.
{
  const hall = byId(L, "hall"), plain = pieceSvg(hall, level(hall, 2)), mega = pieceSvg(hall, level(hall, 5));
  assert.equal((plain.match(/class="map-swords"/g) || []).length, 1);
  assert.ok(!/class="map-swords"/.test(mega));
  assert.equal((mega.match(new RegExp(`#${bossId("hall", 3)}`, "g")) || []).length, 1, "the mega boss by the door");
  assert.equal((mega.match(/class="map-mega lit"/g) || []).length, 1, "a lit crown on floor 6, cleared");
  // The Hall's deepest is 13: depth 15 is unexplored, so its floor-6 crown is dim.
  assert.equal(level(hall, 15).state, "dark");
  assert.equal((pieceSvg(hall, level(hall, 15)).match(/class="map-mega dim"/g) || []).length, 1);
  assert.match(megaCrown(0, 0, 8, "done"), /url\(#mgold\)/);
  assert.ok(!/url\(#mgold\)/.test(megaCrown(0, 0, 8, "dark")));
  assert.match(plain, /#c38bff/, "the rescue floor's cage");
}

// Every header readable: its name and grade at least 4.5:1 against its sign (WCAG AA).
{
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const w of WINGS) {
    const k = HEADER_INK[w.id];
    assert.ok(ratio(k.sign, k.name) >= 4.5, `${w.id}: name ${ratio(k.sign, k.name).toFixed(1)}:1`);
    assert.ok(ratio(k.sign, k.grade) >= 4.5, `${w.id}: grade ${ratio(k.sign, k.grade).toFixed(1)}:1`);
    const s = pieceSvg(byId(L, w.id), byId(L, w.id).pieces[0]);
    assert.match(s, new RegExp(`fill="${k.name}"`));
  }
  assert.equal(HEADER_INK.hall.outline, false, "the Hall's marble letters are plain, not outlined");
}

console.log("map ok");

// Endless (the Legend beaten): no door at the bottom; ENDLESS_AHEAD unexplored depths below the
// deepest, darker and darker to DARK_MAX; the golden Legend at its rift, the minimap's gold dot
// there. The Tower keeps its hanging top, doorless.
{
  const { ENDLESS_AHEAD } = await import("../js/map.js");
  assert.equal(ENDLESS_AHEAD, 5);
  for (const id of ["cellar", "tower"]) {
    const rp = { [id]: { boss: 30, best: 6, depth: 40, megas: 2, legend: 1, legendDepth: 25 } };
    const S = mapLayout({ progress: rp, recs: {}, open: [id], current: id }).find((x) => x.id === id);
    const lvls = S.pieces.filter((p) => p.kind === "level"), deepestN = Math.max(...lvls.map((p) => p.n));
    assert.equal(deepestN, 40 + ENDLESS_AHEAD, `${id}: ${ENDLESS_AHEAD} unexplored depths, no more`);
    assert.equal(level(S, 40 + ENDLESS_AHEAD).dark, DARK_MAX, `${id}: fading to black`);
    assert.ok(level(S, 41).dark < level(S, 43).dark);
    const legend = S.pieces.filter((p) => p.kind === "legend");
    if (id === "tower") { assert.equal(legend.length, 1); assert.ok(legend[0].endless && !legend[0].hits.length, "the Tower's top, no door"); assert.ok(!pieceSvg(S, legend[0]).includes("map-legend-")); }
    else assert.equal(legend.length, 0, `${id}: no door`);
    const rift = level(S, 25);
    assert.ok(rift.rift && pieceSvg(S, rift, {}).includes(`href="#map-legend-${id}"`) && pieceSvg(S, rift, {}).includes('href="#map-rift"'), `${id}: the golden Legend at its rift`);
    const mm = minimapOf(mapLayout({ progress: rp, recs: {}, open: [id], current: id }));
    assert.equal(mm.marks.filter((m) => m.kind === "legend").length, 1, `${id}: one gold dot, at the rift`);
  }
  console.log("map ok: endless");
}
