// The fight's backdrop (js/backdrop.js): every stratum has a far layer, and the tilt's arithmetic
// stays small, smooth and clamped.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { farArt, farUrl, axes, tiltStep, shifts, moved, TILT, DRIFT } from "../js/backdrop.js";
import { WINGS } from "../js/wings.js";

// A far layer for every stratum, blurred inside its own SVG, with nothing that breaks a data URL.
for (const w of WINGS) {
  const s = farArt(w.id);
  assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, w.id);
  assert.match(s, /feGaussianBlur/, w.id);
  assert.ok(!/NaN|undefined|<text/.test(s), w.id);
  assert.ok(s.length < 8000, `${w.id}'s far layer is small (${s.length})`);
  assert.ok(farUrl(w.id).startsWith('url("data:image/svg+xml,%3Csvg'), w.id);
}
// Each is its own picture.
assert.equal(new Set(WINGS.map((w) => farArt(w.id))).size, WINGS.length);

// Screen axes for each way the screen can be turned.
assert.deepEqual(axes(10, 5, 0), { x: 5, y: 10 });
assert.deepEqual(axes(10, 5, 90), { x: 10, y: -5 });
assert.deepEqual(axes(10, 5, -90), { x: -10, y: 5 });
assert.deepEqual(axes(10, 5, 180), { x: -5, y: -10 });

// Clamped: however far it's tilted, no layer moves more than its most.
let t = { base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } };
for (let k = 0; k < 400; k++) t = tiltStep(t, { x: 90, y: -90 }, { ...TILT, recenter: 0 });
const s = shifts(t.cur);
assert.ok(Math.abs(s.far.x) <= TILT.farPx && Math.abs(s.far.y) <= TILT.farPx);
assert.ok(Math.abs(s.near.x) <= TILT.nearPx && Math.abs(s.near.y) <= TILT.nearPx);
assert.equal(s.far.x, -TILT.farPx); // against the tilt, all the way
// The far layer moves more than the wall in front of it.
assert.ok(Math.abs(s.far.x) > Math.abs(s.near.x));

// Smoothed: one frame after a sudden tilt it has moved only a share of the way.
const one = tiltStep({ base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } }, { x: TILT.maxDeg, y: 0 }, { ...TILT, recenter: 0 });
assert.ok(one.cur.x > 0 && one.cur.x <= TILT.smooth + 1e-9);

// Recentered: an angle held long enough becomes level again.
t = { base: { x: 0, y: 0 }, cur: { x: 0, y: 0 } };
for (let k = 0; k < 2000; k++) t = tiltStep(t, { x: 15, y: 8 });
assert.ok(Math.abs(t.cur.x) < 0.01 && Math.abs(t.cur.y) < 0.01);

// A still device writes nothing new.
assert.equal(moved(shifts({ x: 0.5, y: 0 }), shifts({ x: 0.501, y: 0 })), false);
assert.equal(moved(null, shifts({ x: 0, y: 0 })), true);

// The drift in styles.css travels what DRIFT says (±half each way), and stops for reduced motion.
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
assert.match(css, new RegExp(`@keyframes bdfar\\{from\\{transform:translate3d\\(-${DRIFT.farPx / 2}px`));
assert.match(css, new RegExp(`@keyframes bdnear\\{from\\{transform:translate3d\\(${DRIFT.nearPx / 2}px`));
assert.match(css, new RegExp(`\\.bd-far\\{animation:bdfar ${DRIFT.farS}s`));
assert.match(css, new RegExp(`\\.bd-near\\{animation:bdnear ${DRIFT.nearS}s`));
assert.match(css, /prefers-reduced-motion:reduce\)\{body\.glass \.bd-far,body\.glass \.bd-near\{animation:none !important;transform:none !important\}/);
// The layers outgrow their box by more than they ever move, so no edge shows.
const inset = Number(/body\.glass \.bd-far,body\.glass \.bd-near\{position:absolute;inset:-(\d+)px/.exec(css)[1]);
assert.ok(inset > Math.max(TILT.farPx, DRIFT.farPx / 2) * 1.05 + 4);

console.log("backdrop ok");
