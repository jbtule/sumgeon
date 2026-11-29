// The fight's backdrop (js/backdrop.js): the map's far layer for every stratum as a picture on its
// own, and its drift.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { farArt, farUrl, DRIFT } from "../js/backdrop.js";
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

// The drift in styles.css travels what DRIFT says, stops for reduced motion, and the layer outgrows
// the screen by more than it ever moves, so no edge shows.
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
assert.match(css, new RegExp(`@keyframes fightdrift\\{from\\{transform:translate3d\\(-${DRIFT.px / 2}px`));
assert.match(css, new RegExp(`\\.fight-bg i\\{animation:fightdrift ${DRIFT.s}s`));
assert.match(css, /prefers-reduced-motion:reduce\)\{\.fight-bg i\{animation:none !important;transform:none !important\}/);
const inset = Number(/\.fight-bg i\{position:absolute;inset:-(\d+)px/.exec(css)[1]);
assert.ok(inset > DRIFT.px / 2 + 4);

console.log("backdrop ok");
