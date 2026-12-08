// Finding shapes (findshapes.js, Polly-Gon in the Cellar): shapes any way turned, solid shapes,
// and above, below, next to. The answers, the drawings (nothing on top of anything, a square turned
// 45° still a square, colors that never give the kind away, each thing in its place), the hints (no
// answer before answering, short enough for a phone) and the lines.
import assert from "node:assert/strict";
import { FIND_LEVELS, findFactOf, countedOf, MANY, SOLIDS, SCENES, TABLE, SOLID, findSvg, findHint, findCounted, spokenFind, spokenFindAnswer, findSquawk } from "../js/findshapes.js";
import { shapeFactOf, SHAPE_STRANDS, isDrawKey, squawkLine, sayShapes } from "../js/shapes.js";
import { hintFor } from "../js/hints.js";
import { pool } from "../js/learn.js";
import { spokenLines } from "../js/lines.js";
import { spokenProblem, spokenFact } from "../js/problems.js";

const KEYS = FIND_LEVELS.flatMap((l) => l.keys);
const ANS = { "◇many:tri:a": 3, "◇many:sq:b": 3, "◇many:circle:b": 2, "◇many:hex:c": 2, "◇many:rect:c": 2, "◇many:tri:d": 4, "◇many:circle:e": 3,
  "◇solid:sphere:a": 2, "◇solid:all:a": 5, "◇solid:cone:b": 2, "◇solid:cyl:b": 2, "◇solid:cube:c": 3, "◇solid:sphere:d": 3, "◇solid:all:d": 5, "◇solid:cone:e": 3, "◇solid:cube:e": 2,
  "◇pos:a:star:above": 3, "◇pos:a:ball:below": 2, "◇pos:a:star:beside": 2, "◇pos:b:ball:above": 2, "◇pos:b:star:below": 3, "◇pos:b:ball:beside": 3, "◇pos:c:star:above": 2, "◇pos:c:star:below": 2, "◇pos:c:ball:beside": 2 };
assert.deepEqual(KEYS.slice().sort(), Object.keys(ANS).sort());
assert.deepEqual(FIND_LEVELS.map((l) => l.keys.length), [7, 9, 9]);
// Mostly naming the solids; "how many solid shapes?" at most 3 times.
assert.ok(KEYS.filter((k) => k.startsWith("◇solid:all:")).length <= 3);
const names = SHAPE_STRANDS.shapesK.map((l) => l.name);
for (const l of FIND_LEVELS) assert.ok(names.includes(l.name), l.name);
for (const key of KEYS) {
  const f = shapeFactOf(key);
  assert.deepEqual(f, findFactOf(key));
  assert.equal(f.ans, ANS[key], key);
  assert.ok(f.ans >= 2 && f.ans <= 6 && !isDrawKey(key) && !f.draw && !f.shape, key);
  assert.ok(pool("shapesK").some((x) => x.key === key), `${key} is in the Cellar's shapes strand`);
  assert.match(f.q, /^[A-Z][a-z ]+ = □$/, key);
}

/* ---------- the drawings ---------- */
const reach = (q) => q.z * 1.2; // a shape's size from its middle, at most (a triangle's corners, a rectangle's ends)
for (const [what, sets] of [["many", MANY], ["solid", SOLIDS]]) {
  for (const [id, set] of Object.entries(sets)) {
    assert.ok(set.length >= 5 && set.length <= 8, `${what} ${id}`);
    for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) {
      const a = set[i], b = set[j];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= reach(a) + reach(b) - 2, `${what} ${id}: ${i} and ${j} touch`);
    }
    // In the box (300 × 150, with its margin).
    for (const q of set) assert.ok(q.x - reach(q) >= -8 && q.x + reach(q) <= 308 && q.y - reach(q) >= -10 && q.y + reach(q) <= 158, `${what} ${id}: ${q.s} out of the box`);
  }
}
// Shapes of every size and turn: each set has at least two sizes, something turned, and a square
// turned 45° counts as a square ("How many squares?" in set b counts it).
for (const set of Object.values(MANY)) assert.ok(new Set(set.map((q) => q.z)).size >= 2 && set.some((q) => q.t % 90));
assert.ok(countedOf(findFactOf("◇many:sq:b")).some((q) => q.t === 45), "a square on its corner is a square");
assert.ok(MANY.a.some((q) => q.s === "tri" && q.t === 180), "a triangle on its tip");
// "How many rectangles?" is never asked where a square is (a square is a rectangle too).
for (const key of KEYS.filter((k) => /^◇many:rect:/.test(k))) assert.ok(!MANY[key.split(":")[2]].some((q) => q.s === "sq"), key);
// Colors never give the kind away: in each asked set, the asked kind's pieces aren't all one color
// that nothing else has.
for (const key of KEYS.filter((k) => !k.startsWith("◇pos:"))) {
  const f = findFactOf(key), svg = findSvg(f), colors = [...svg.matchAll(/<g fill="(#[0-9a-f]{6})">/g)].map((m) => m[1]);
  if (f.kind === "many") assert.ok(new Set(colors).size >= 4, `${key}: mixed colors`);
}
// The solids look solid (shaded), and the flat shapes among them don't (one even color, no sheen).
{
  const svg = findSvg(findFactOf("◇solid:all:a"));
  assert.ok(svg.includes("url(#fball)") && svg.includes("url(#fside)"));
  assert.ok(!/url\(#fsh\)/.test(svg), "the flat ones are flat");
  assert.equal(Object.keys(SOLID).length, 4);
}
// Above, below and next to: each thing where it says.
const T = TABLE;
for (const [id, scene] of Object.entries(SCENES)) {
  for (const q of scene) {
    if (q.w === "above") assert.ok(q.y < T.top - 12 && q.x > T.x0 && q.x < T.x1, `${id}: ${q.s} above`);
    if (q.w === "below") assert.ok(q.y > T.top + 18 && q.y < T.ground && q.x > T.x0 + 22 && q.x < T.x1 - 22, `${id}: ${q.s} below`);
    if (q.w === "beside") assert.ok((q.x < T.x0 - 14 || q.x > T.x1 + 14) && q.y > T.top, `${id}: ${q.s} next to`);
  }
  for (let i = 0; i < scene.length; i++) for (let j = i + 1; j < scene.length; j++) assert.ok(Math.hypot(scene[i].x - scene[j].x, scene[i].y - scene[j].y) >= 24, `${id}: ${i} and ${j} touch`);
}
for (const key of KEYS) for (const o of [{}, { hint: true }, { worked: true }]) assert.ok(!/NaN|undefined/.test(findSvg(findFactOf(key), o)), key);

/* ---------- the hints ---------- */
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
for (const key of KEYS) {
  const f = findFactOf(key), b = hintFor(f, false), w = hintFor(f, true);
  assert.ok(b.say.endsWith("How many?"), `${key}: ${b.say}`);
  const shown = [b.say, ...texts(b.model), (b.model.match(/aria-label="([^"]*)"/g) || []).join(" ")].join(" | ");
  assert.ok(!(shown.match(/\d+/g) || []).map(Number).includes(f.ans), `${key}: the answer shows before answering: ${shown}`);
  assert.deepEqual(texts(findSvg(f, { hint: true })), Array.from({ length: findCounted(f.ans, false) }, (_, i) => String(i + 1)), `${key}: the first ringed, never the last`);
  assert.deepEqual(texts(findSvg(f, { worked: true })), Array.from({ length: f.ans }, (_, i) => String(i + 1)));
  assert.deepEqual(texts(findSvg(f)), [], "nothing counted without the hint");
  assert.ok(new RegExp(`\\b${f.ans}\\b`).test(w.say), `${key}: ${w.say}`);
  for (const h of [b, w]) { const [, vw, vh] = h.model.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number); assert.ok(vh <= 160 && (vh <= 80 || vh <= vw * 1.2), `${key}: ${vw} × ${vh}`); }
}
assert.equal(findHint(findFactOf("◇many:tri:a"), false).say, "A triangle has three sides. Find them! How many?");
assert.equal(findHint(findFactOf("◇solid:all:a"), false).say, "A solid shape you can hold. A flat one is like paper. Find the solid ones! How many?");
assert.ok(findSvg(findFactOf("◇pos:a:star:above"), { hint: true }).includes('fill="#f3efe4"'), "an arrow the way the word goes");
for (let n = 1; n <= 8; n++) assert.ok(findCounted(n, false) < n);

/* ---------- the lines ---------- */
const words = (t) => t.split(/\s+/).length, lines = spokenLines();
for (const key of KEYS) {
  const f = findFactOf(key);
  assert.equal(spokenProblem(f), sayShapes(spokenFind(f))); assert.equal(spokenFact(f), sayShapes(spokenFindAnswer(f)));
  for (const t of [spokenProblem(f), spokenFact(f)]) assert.ok(words(t) <= 12 && !/\d|undefined/.test(t) && lines.some((l) => l.kind === "q" && l.text === t), t);
  assert.ok(lines.some((l) => l.kind === "m" && l.text === squawkLine(f)) && squawkLine(f) === sayShapes(findSquawk(f)), key);
}
assert.equal(spokenFind(findFactOf("◇solid:sphere:a")), "How many spheres? A sphere is round like a ball.");
assert.equal(spokenFind(findFactOf("◇pos:a:star:above")), "How many stars are above the table?");
assert.equal(spokenFindAnswer(findFactOf("◇pos:b:ball:beside")), "Three balls are next to the table.");
console.log(`✓ finding shapes (${KEYS.length} facts): any way turned, solids, above, below, next to`);
