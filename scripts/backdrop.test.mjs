// The fight's backdrop (js/backdrop.js): the map's far layer for every stratum as a picture on its
// own, and the tilt's arithmetic small, smooth and clamped.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { farArt, farUrl, axes, tiltStep, shift, moved, TILT, DRIFT } from "../js/backdrop.js";
import { farSvg } from "../js/map.js";
import { WINGS } from "../js/wings.js";

// Every stratum: the map's own drawing, standalone (its namespace and the map's blur filter in it).
for (const w of WINGS) {
  const s = farArt(w.id), map = farSvg({ id: w.id, h: 0 });
  assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, w.id);
  assert.match(s, /<filter id="mblur"/, w.id);
  assert.ok(s.includes(map.slice(map.indexOf("<g filter"))), `${w.id} is the map's far layer`);
  assert.ok(!/NaN|undefined/.test(s), w.id);
  assert.ok(farUrl(w.id).startsWith('url("data:image/svg+xml,%3Csvg'), w.id);
}
assert.equal(new Set(WINGS.map((w) => farArt(w.id))).size, WINGS.length);

// Screen axes for each way the screen can be turned.
assert.deepEqual(axes(10, 5, 0), { x: 5, y: 10 });
assert.deepEqual(axes(10, 5, 90), { x: 10, y: -5 });
assert.deepEqual(axes(10, 5, -90), { x: -10, y: 5 });
assert.deepEqual(axes(10, 5, 180), { x: -5, y: -10 });

// Clamped: however far it's tilted, the layer moves no more than its most, against the tilt.
let t = { base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } };
for (let k = 0; k < 400; k++) t = tiltStep(t, { x: 90, y: -90 }, { ...TILT, recenter: 0 });
const s = shift(t.cur);
assert.equal(s.x, -TILT.px);
assert.equal(s.y, TILT.px);

// Smoothed: one frame after a sudden tilt it has moved only a share of the way.
const one = tiltStep({ base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } }, { x: TILT.maxDeg, y: 0 }, { ...TILT, recenter: 0 });
assert.ok(one.cur.x > 0 && one.cur.x <= TILT.smooth + 1e-9);

// Recentered: an angle held long enough becomes level again.
t = { base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } };
for (let k = 0; k < 2000; k++) t = tiltStep(t, { x: 15, y: 8 });
assert.ok(Math.abs(t.cur.x) < 0.01 && Math.abs(t.cur.y) < 0.01);

// A still device writes nothing new.
assert.equal(moved(shift({ x: 0.5, y: 0 }), shift({ x: 0.501, y: 0 })), false);
assert.equal(moved(null, shift({ x: 0, y: 0 })), true);

// The drift in styles.css travels what DRIFT says, stops for reduced motion, and the layer outgrows
// the screen by more than it ever moves, so no edge shows.
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
assert.match(css, new RegExp(`@keyframes fightdrift\\{from\\{transform:translate3d\\(-${DRIFT.px / 2}px`));
assert.match(css, new RegExp(`\\.fight-bg i\\{animation:fightdrift ${DRIFT.s}s`));
assert.match(css, /prefers-reduced-motion:reduce\)\{\.fight-bg i\{animation:none !important;transform:none !important\}/);
const inset = Number(/\.fight-bg i\{position:absolute;inset:-(\d+)px/.exec(css)[1]);
assert.ok(inset > Math.max(TILT.px, DRIFT.px / 2) + 4);

console.log("backdrop ok");
