// Building with shapes (compose.js, Polly-Gon in the Cellar): the facts and their answers, the
// tilings (exact: the pieces fill the outline with no gaps and no overlaps, each the piece shown),
// the pictures (pieces side by side, never one on another), the hints (no answer before
// answering, short enough for a phone), and the lines.
import assert from "node:assert/strict";
import { COMPOSE_KEYS, composeFactOf, OUTLINES, PICTURES, PIECE, counted, picSvg, fillSvg, composeHint, piecesCounted, spokenCompose, spokenComposeAnswer, fillAskLine, tilingOf } from "../js/compose.js";
import { shapeFactOf, SHAPE_STRANDS, isDrawKey } from "../js/shapes.js";
import { hintFor } from "../js/hints.js";
import { pool, BANDS } from "../js/learn.js";
import { spokenLines, PHRASE } from "../js/lines.js";

/* ---------- geometry ---------- */
const area = (pts) => Math.abs(pts.reduce((t, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return t + x * v - u * y; }, 0)) / 2;
const ccw = (pts) => (pts.reduce((t, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return t + x * v - u * y; }, 0) > 0 ? pts : pts.slice().reverse());
// The overlap of two convex polygons (Sutherland–Hodgman), as an area.
function overlap(a, b) {
  let out = ccw(a);
  const clip = ccw(b);
  for (let i = 0; i < clip.length && out.length; i++) {
    const [p, q] = [clip[i], clip[(i + 1) % clip.length]];
    const side = ([x, y]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    const cut = (s, e) => { const t = side(s) / (side(s) - side(e)); return [s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]; };
    const inp = out; out = [];
    inp.forEach((e, j) => {
      const s = inp[(j - 1 + inp.length) % inp.length];
      if (side(e) >= -1e-9) { if (side(s) < -1e-9) out.push(cut(s, e)); out.push(e); } else if (side(s) >= -1e-9) out.push(cut(s, e));
    });
  }
  return out.length > 2 ? area(out) : 0;
}
const sidesOf = (pts) => pts.map((p, i) => Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1])).sort((x, y) => x - y);
const anglesOf = (pts) => pts.map((b, i) => { const a = pts[(i - 1 + pts.length) % pts.length], c = pts[(i + 1) % pts.length]; const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.round(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI); }).sort((x, y) => x - y);
const close = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
const SIDES = { tri: 3, sq: 4, rect: 4, rhom: 4, trap: 4, hex: 6 };

/* ---------- the facts ---------- */
assert.ok(COMPOSE_KEYS.length >= 16 && COMPOSE_KEYS.length <= 24, String(COMPOSE_KEYS.length));
assert.equal(new Set(COMPOSE_KEYS).size, COMPOSE_KEYS.length, "keys are unique");
const level = SHAPE_STRANDS.shapesK.find((l) => l.name === "Building with shapes");
assert.deepEqual(level.keys, COMPOSE_KEYS, "a level of the Cellar's shapes strand");
const ANS = { "◇pic:house:sq": 2, "◇pic:house:all": 4, "◇pic:rocket:tri": 4, "◇pic:rocket:all": 5, "◇pic:fish:circle": 3, "◇pic:fish:all": 6, "◇pic:tree:tri": 6,
  "◇pic:cat:tri": 2, "◇pic:cat:all": 5, "◇pic:truck:circle": 3, "◇pic:truck:all": 5, "◇pic:boat:tri": 3, "◇pic:boat:all": 5,
  "◇fill:hex:tri": 6, "◇fill:hex:rhom": 3, "◇fill:hex:trap": 2, "◇fill:sq:tri": 2, "◇fill:rect:sq": 2, "◇fill:bigsq:sq": 4, "◇fill:bigtri:tri": 4, "◇fill:trap:tri": 3, "◇fill:rhom:tri": 2 };
assert.deepEqual(Object.keys(ANS).sort(), COMPOSE_KEYS.slice().sort());
for (const key of COMPOSE_KEYS) {
  const f = shapeFactOf(key);
  assert.deepEqual(f, composeFactOf(key), key);
  assert.equal(f.op, "◇"); assert.equal(f.key, key);
  assert.equal(f.ans, ANS[key], key);
  assert.ok(f.ans >= 2 && f.ans <= 6, `${key}: a kindergartner's count`);
  assert.ok(!isDrawKey(key) && !f.draw && !f.shape, `${key} is counted on the number pad, on any screen`);
  assert.match(f.q, /^[A-Z][a-z]+ = □$/, key);
  const kp = pool("shapesK").find((x) => x.key === key);
  assert.ok(kp && kp.level === 5, `${key} is in the Cellar's shapes strand, its last level`);
}

/* ---------- the tilings ---------- */
for (const [out, o] of Object.entries(OUTLINES)) {
  for (const [kind, tiles] of Object.entries(o.tilings)) {
    const total = area(o.pts), first = tiles[0];
    // Every piece is the piece shown beside it (the first spot's): the same sides and angles.
    for (const t of tiles) {
      assert.equal(t.length, SIDES[kind], `${out}:${kind}`);
      assert.ok(close(sidesOf(t), sidesOf(first)) && close(anglesOf(t), anglesOf(first)), `${out}:${kind}: every piece is the same piece`);
      // Inside the outline (it's convex): no part of it sticks out.
      assert.ok(Math.abs(overlap(t, o.pts) - area(t)) < 1e-6, `${out}:${kind}: a piece is inside the outline`);
    }
    // No two overlap, and together they fill it.
    for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) assert.ok(overlap(tiles[i], tiles[j]) < 1e-6, `${out}:${kind}: pieces ${i} and ${j} overlap`);
    assert.ok(Math.abs(tiles.reduce((t, p) => t + area(p), 0) - total) < 1e-6, `${out}:${kind}: the pieces fill it`);
    // Each next piece touches one already in (they sit together as they're placed).
    for (let i = 1; i < tiles.length; i++) assert.ok(tiles.slice(0, i).some((t) => t.some((a) => tiles[i].some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6))), `${out}:${kind}: piece ${i} touches one before it`);
  }
}
// The class's tilings: a hexagon from 6 triangles, 3 rhombuses or 2 trapezoids.
assert.deepEqual(["tri", "rhom", "trap"].map((k) => OUTLINES.hex.tilings[k].length), [6, 3, 2]);
// The same triangle everywhere it's a pattern-block triangle (side 70).
for (const o of ["hex", "bigtri", "trap", "rhom"]) assert.ok(close(sidesOf(OUTLINES[o].tilings.tri[0]), [70, 70, 70]), o);

/* ---------- the pictures ---------- */
const polyOf = (q) => (q.c ? Array.from({ length: 32 }, (_, i) => [q.c[0] + q.c[2] * Math.cos(i * Math.PI / 16), q.c[1] + q.c[2] * Math.sin(i * Math.PI / 16)]) : q.pts);
for (const [id, pic] of Object.entries(PICTURES)) {
  // Side by side, never one on another (a circle is checked as a 32-gon inside it: a little room
  // to spare at a touch).
  for (let i = 0; i < pic.pieces.length; i++) for (let j = i + 1; j < pic.pieces.length; j++) assert.ok(overlap(polyOf(pic.pieces[i]), polyOf(pic.pieces[j])) < 0.5, `${id}: pieces ${i} and ${j} overlap`);
  for (const q of pic.pieces) assert.ok(PIECE[q.s], `${id}: ${q.s}`);
  const svg = picSvg({ pic: id, ask: "all" });
  assert.ok(svg.startsWith("<svg") && !/NaN|undefined/.test(svg), id);
}
// A picture's count is its pieces of that kind.
assert.equal(counted(composeFactOf("◇pic:rocket:tri")).length, 4);
assert.equal(counted(composeFactOf("◇pic:fish:all")).length, PICTURES.fish.pieces.length);
// "How many rectangles?" is never asked of a picture with a square in it (a square is a
// rectangle too), nor "how many squares?" where a long rectangle could be mistaken for one.
for (const key of COMPOSE_KEYS.filter((k) => k.startsWith("◇pic:"))) assert.ok(!/:rect$/.test(key), key);

/* ---------- the drawings ---------- */
for (const key of COMPOSE_KEYS.filter((k) => k.startsWith("◇fill:"))) {
  const f = composeFactOf(key);
  for (let n = 0; n <= f.ans; n++) {
    const s = fillSvg(f, { n, tap: true });
    assert.equal((s.match(/data-fill="take"/g) || []).length, n, `${key}: ${n} pieces in`);
    assert.equal(s.includes('class="fl-edge full"'), n === f.ans, `${key}: full glows`);
    assert.ok(s.includes('data-fill="add"') && s.includes('data-fill="clear"') && !/NaN|undefined/.test(s), key);
    // Nothing on the board counts: no numbers (the kid counts).
    assert.ok(!/<text[^>]*>\d/.test(s), `${key}: no numbers on the board`);
  }
  assert.ok(!fillSvg(f, { n: 99 }).includes("NaN") && (fillSvg(f, { n: 99 }).match(/<g fill="#0c171c" stroke/g) || []).length === f.ans + 1, "never more pieces than spots");
}

/* ---------- the hints ---------- */
const texts = (svg) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
for (const key of COMPOSE_KEYS) {
  const f = composeFactOf(key), b = hintFor(f, false), w = hintFor(f, true);
  // Before answering: a question, and the answer nowhere: not the words, the drawing's numbers or
  // its label.
  assert.ok(b.say.endsWith("?"), `${key}: ${b.say}`);
  const shown = [b.say, ...texts(b.model), (b.model.match(/aria-label="([^"]*)"/g) || []).join(" ")].join(" | ");
  assert.ok(!(shown.match(/\d+/g) || []).map(Number).includes(f.ans), `${key}: the answer shows before answering: ${shown}`);
  // Worked: the answer said.
  assert.ok(new RegExp(`\\b${f.ans}\\b`).test(w.say), `${key}: ${w.say}`);
  // Short enough for a phone's hint (as hints.test checks every hint).
  for (const h of [b, w]) { const [, vw, vh] = h.model.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number); assert.ok(vh <= 160 && (vh <= 80 || vh <= vw * 1.2), `${key}: ${vw} × ${vh}`); }
  assert.ok(b.grownups && w.grownups, key);
}
// A picture's hint counts the asked kind partway, numbered, never to the end; worked, all of them.
{
  const f = composeFactOf("◇pic:rocket:tri");
  assert.equal(composeHint(f, false).say, "Count the triangles: 1, 2, … How many triangles?");
  assert.equal(composeHint(f, true).say, "Count the triangles: 1, 2, 3, 4. The rocket has 4 triangles.");
  assert.deepEqual(texts(picSvg(f, { hint: true })), ["1", "2"]);
  assert.deepEqual(texts(picSvg(f, { worked: true })), ["1", "2", "3", "4"]);
  assert.deepEqual(texts(picSvg(f)), [], "no numbers without the hint");
  assert.equal(composeHint(composeFactOf("◇pic:house:all"), false).say, "Count every shape: 1, 2, … How many shapes?");
  for (let n = 1; n <= 8; n++) assert.ok(piecesCounted(n, false) < n && piecesCounted(n, true) === n);
}
// A fill's hint puts the first piece in and says to keep filling.
{
  const f = composeFactOf("◇fill:hex:tri");
  assert.equal(composeHint(f, false).say, "One triangle is in. Keep filling. How many?");
  assert.equal(composeHint(f, true).say, "Count the pieces: 1, 2, 3, 4, 5, 6. It took 6 triangles.");
  assert.equal((hintFor(f, false).model.match(/<g fill="#0c171c" stroke/g) || []).length, 2, "one piece in, and the piece beside it");
}

/* ---------- the lines ---------- */
const words = (t) => t.split(/\s+/).length;
const lines = spokenLines(), has = (kind, t) => lines.some((l) => l.kind === kind && l.text === t);
for (const key of COMPOSE_KEYS) {
  const f = composeFactOf(key);
  for (const t of [spokenCompose(f), spokenComposeAnswer(f)]) assert.ok(words(t) <= 12 && !/\d|undefined/.test(t), t);
  assert.ok(has("q", spokenCompose(f).replace(/exagon/g, "exa-gon")) && has("q", spokenComposeAnswer(f).replace(/exagon/g, "exa-gon")), key);
  if (f.kind === "fill") assert.ok(has("m", fillAskLine(f)) && words(fillAskLine(f)) <= 12, fillAskLine(f));
}
assert.ok(has("p", PHRASE.fillHow) && words(PHRASE.fillHow) <= 12);
assert.equal(spokenCompose(composeFactOf("◇pic:rocket:tri")), "This rocket is made of shapes. How many triangles?");
assert.equal(fillAskLine(composeFactOf("◇fill:hex:rhom")), "How many rhombuses did it take?");
assert.ok(BANDS.shapesK.levels.some((l) => l.name === "Building with shapes"));
assert.deepEqual(tilingOf(composeFactOf("◇fill:hex:trap")), OUTLINES.hex.tilings.trap);
console.log(`✓ building with shapes (${COMPOSE_KEYS.length} facts)`);
