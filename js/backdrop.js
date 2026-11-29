// The fight's backdrop (CLAUDE.md "Fight backdrops and frosted glass", ?glass): behind the whole
// fight, the stratum's far layer from the 🗺️ map (map.js farSvg, its own art and blur), drifting a
// few px over many seconds, or following the device's tilt when the player turned "Tilt to look
// around" on. This module has the picture and the motion's arithmetic; no DOM (app.js moves the
// layer; styles.css draws it and the frosted glass).
import { farSvg, SPRITE_DEFS, PARALLAX, FAR_EXTRA } from "./map.js";

// The drift (styles.css @keyframes fightdrift): how far the layer travels, end to end, and how long
// a pass takes.
export const DRIFT = { px: 56, s: 28 }; // ±28 px a pass: slow, but enough to see it move

// Tilt: degrees of tilt for the full shift (more is clamped), the most the layer moves (px, either
// way), how quickly it follows (a share of the gap a frame), and how quickly a held angle becomes
// the new level (so a kid holding the iPad at a slant sees it settle back to the middle).
export const TILT = { maxDeg: 18, px: 12, smooth: 0.1, recenter: 0.006, minPx: 0.05 };

const r1 = (n) => Math.round(n * 10) / 10;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The device's tilt as screen axes, in degrees (x: right side down is +, y: top toward you is +),
// whichever way the screen is turned (screen.orientation.angle). beta and gamma are the event's.
export function axes(beta, gamma, angle = 0) {
  const a = ((Math.round(angle / 90) * 90) % 360 + 360) % 360;
  if (a === 90) return { x: beta, y: -gamma };
  if (a === 270) return { x: -beta, y: gamma };
  if (a === 180) return { x: -gamma, y: -beta };
  return { x: gamma, y: beta };
}

// One frame of tilt: the level (base) eases toward the device's angle (raw), the target is how far
// from level it is (-1 to 1 each way, clamped), and the shown value (cur) eases toward the target.
// Returns the new { base, cur, target }. recenter 0 keeps the level fixed (the desktop simulation).
export function tiltStep({ base, cur }, raw, opts = TILT) {
  const k = opts.recenter, b = { x: base.x + (raw.x - base.x) * k, y: base.y + (raw.y - base.y) * k };
  const t = { x: clamp((raw.x - b.x) / opts.maxDeg, -1, 1), y: clamp((raw.y - b.y) / opts.maxDeg, -1, 1) };
  const c = { x: cur.x + (t.x - cur.x) * opts.smooth, y: cur.y + (t.y - cur.y) * opts.smooth };
  return { base: b, cur: c, target: t };
}

// The layer's shift for a tilt (cur, -1 to 1): against the tilt, as if looking past the panels into
// the distance. Rounded to 0.1 px.
export const shift = (cur, opts = TILT) => ({ x: r1(-cur.x * opts.px) || 0, y: r1(-cur.y * opts.px) || 0 });

// Whether a new shift is worth writing (it's moved at least minPx), so a still device writes nothing.
export const moved = (a, b, minPx = TILT.minPx) => !a || Math.abs(a.x - b.x) >= minPx || Math.abs(a.y - b.y) >= minPx;

// The map's far layer for a stratum (map.js farSvg, for a stratum with no levels: FAR_EXTRA tall),
// as a picture on its own: the map's blur filter (#mblur, in its sprite) copied in, so the browser
// draws it once as an image and the drift only moves it.
export const FAR_H = Math.round(0 * PARALLAX + FAR_EXTRA);
const BLUR = /<filter id="mblur"[\s\S]*?<\/filter>/.exec(SPRITE_DEFS)[0];
export function farArt(id) {
  return farSvg({ id, h: 0 }).replace(/^<svg class="map-far-svg" ([^>]*)>/, `<svg xmlns="http://www.w3.org/2000/svg" $1 preserveAspectRatio="xMidYMin slice"><defs>${BLUR}</defs>`);
}
export const farUrl = (id) => `url("data:image/svg+xml,${encodeURIComponent(farArt(id))}")`;
