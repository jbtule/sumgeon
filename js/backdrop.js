// The fight's backdrop (CLAUDE.md "Fight backdrops and frosted glass", ?glass): behind the whole
// fight, the stratum's far layer from the 🗺️ map (map.js farSvg, its own art and blur), drifting
// slowly. This module has the picture and the drift's numbers; no DOM (styles.css draws it, drifts
// it and the frosted glass).
import { farSvg, SPRITE_DEFS, PARALLAX, FAR_EXTRA } from "./map.js";

// The drift (styles.css @keyframes fightdrift): how far the layer travels, end to end, and how long
// a pass takes.
export const DRIFT = { px: 56, s: 28 }; // ±28 px a pass: slow, but enough to see it move

// The map's far layer for a stratum (map.js farSvg, for a stratum with no levels: FAR_EXTRA tall),
// as a picture on its own: the map's blur filter (#mblur, in its sprite) copied in, so the browser
// draws it once as an image and the drift only moves it.
export const FAR_H = Math.round(0 * PARALLAX + FAR_EXTRA);
const BLUR = /<filter id="mblur"[\s\S]*?<\/filter>/.exec(SPRITE_DEFS)[0];
export function farArt(id) {
  return farSvg({ id, h: 0 }).replace(/^<svg class="map-far-svg" ([^>]*)>/, `<svg xmlns="http://www.w3.org/2000/svg" $1 preserveAspectRatio="xMidYMin slice"><defs>${BLUR}</defs>`);
}
export const farUrl = (id) => `url("data:image/svg+xml,${encodeURIComponent(farArt(id))}")`;
