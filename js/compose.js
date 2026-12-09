// Building with shapes (kindergarten, K.GM.C.10: "Compose simple shapes to form larger shapes";
// the class's lesson: "compose shapes from two or more 2D shapes; describe shapes composed of two
// or more shapes"). Polly-Gon's, in the Cellar's shapes strand (shapes.js SHAPE_STRANDS.shapesK,
// "Building with shapes"). No DOM: runs in Node (scripts/compose.test.mjs).
//
// Two kinds of problem, both answered on the number pad:
// - A picture made of shapes ("◇pic:rocket:tri"): "This rocket is made of shapes. How many
//   triangles?" (or "How many shapes in all?"). Each piece its own color with a dark outline, side
//   by side as pattern blocks lie, never one on another, and never a bigger shape of the same kind
//   made by its pieces (4 triangles can make a big triangle: a kid would count 5).
// - Fill the outline ("◇fill:hex:tri"): a big outline and the piece to use beside it. A tap inside
//   the outline puts a piece in the next open spot of a fixed tiling; a tap on a placed piece takes
//   the last one away; Clear starts over (app.js fillTap). Full, the outline glows and the voice asks
//   "How many triangles did it take?" (fillAsk); the question is on screen from the start, so a kid
//   can count however they like. The pieces only help: the answer is typed, and recorded like any.
// No imports: shapes.js imports this, and problems.js imports shapes.js (a cycle here would leave
// COMPOSE_KEYS unset while shapes.js builds its strands). The counts are 2 to 6, said in words.
const spoken = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n];

const DK = "#0c171c", GOLD = "#ffc93c", CREAM = "#f3efe4";
const f1 = (n) => Math.round(n * 10) / 10;
const R3 = Math.sqrt(3) / 2;
const cap = (t) => t[0].toUpperCase() + t.slice(1);

/* ---------- the pieces ---------- */
// Each piece's name (one, and more than one) and its color, as pattern blocks have them: the
// triangle green, the square orange, the rhombus blue, the trapezoid red, the hexagon yellow.
export const PIECE = {
  tri: { one: "triangle", many: "triangles", color: "#7fdc8a" },
  sq: { one: "square", many: "squares", color: "#ff9a5c" },
  rect: { one: "rectangle", many: "rectangles", color: "#5cc8ff" },
  circle: { one: "circle", many: "circles", color: "#b58cff" },
  hex: { one: "hexagon", many: "hexagons", color: "#ffd75e" },
  rhom: { one: "rhombus", many: "rhombuses", color: "#5c8cff" },
  trap: { one: "trapezoid", many: "trapezoids", color: "#ff6b6b" }
};
// A piece: { s: kind, pts } (a polygon's corners) or { s: "circle", c: [cx, cy, r] }.
const P = (s, pts) => ({ s, pts });
const box = (s, x, y, w, h = w) => P(s, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const circle = (cx, cy, r) => ({ s: "circle", c: [cx, cy, r] });

/* ---------- the pictures ---------- */
// In reading order (top to bottom, left to right), which is the order the hint counts them in.
const TH = 50 * R3; // a tree's triangles: side 50
export const PICTURES = {
  house: { name: "house", pieces: [P("tri", [[20, 90], [100, 20], [180, 90]]), box("sq", 20, 90, 60), box("rect", 80, 90, 40, 60), box("sq", 120, 90, 60)] },
  rocket: { name: "rocket", pieces: [P("tri", [[70, 40], [100, 0], [130, 40]]), box("rect", 70, 40, 60, 80),
    P("tri", [[70, 70], [70, 120], [28, 120]]), P("tri", [[130, 70], [172, 120], [130, 120]]), P("tri", [[80, 120], [120, 120], [100, 156]])] },
  fish: { name: "fish", pieces: [circle(38, 14, 8), circle(22, 36, 10), P("tri", [[60, 57], [86, 22], [110, 57]]), circle(30, 64, 7),
    P("hex", [[35, 100], [60, 57], [110, 57], [135, 100], [110, 143], [60, 143]]), P("tri", [[135, 100], [180, 64], [180, 136]])] },
  // Six triangles in rows of 1, 2 and 3, touching only at their corners (the gaps between them
  // show, so they never read as one big triangle), on a trunk.
  tree: { name: "tree", pieces: [...[0, 1, 2].flatMap((k) => Array.from({ length: k + 1 }, (_, j) => { const x = 100 - 25 * k + 50 * j, y = 10 + TH * k; return P("tri", [[x, y], [x + 25, y + TH], [x - 25, y + TH]]); })),
    box("rect", 88, 10 + 3 * TH, 24, 40)] },
  cat: { name: "cat", pieces: [P("tri", [[30, 50], [34, 16], [58, 50]]), P("tri", [[62, 50], [86, 16], [90, 50]]), box("rect", 168, 30, 12, 50), box("sq", 30, 50, 60), box("rect", 90, 80, 90, 60)] },
  truck: { name: "truck", pieces: [box("rect", 10, 50, 110, 70), box("sq", 120, 70, 50), circle(40, 136, 16), circle(90, 136, 16), circle(145, 136, 16)] },
  boat: { name: "boat", pieces: [P("tri", [[105, 28], [130, 37], [105, 46]]), box("rect", 95, 28, 10, 102), P("tri", [[95, 40], [95, 122], [40, 122]]), P("tri", [[105, 52], [150, 122], [105, 122]]),
    P("trap", [[20, 130], [180, 130], [150, 168], [50, 168]])] }
};
// The questions: [picture, what's counted ("all" for every shape)].
const PIC_FACTS = [["house", "sq"], ["house", "all"], ["rocket", "tri"], ["rocket", "all"], ["fish", "circle"], ["fish", "all"], ["tree", "tri"],
  ["cat", "tri"], ["cat", "all"], ["truck", "circle"], ["truck", "all"], ["boat", "tri"], ["boat", "all"]];
// The pieces a question counts, in order.
export const counted = (p) => PICTURES[p.pic].pieces.filter((q) => p.ask === "all" || q.s === p.ask);

/* ---------- the outlines to fill ---------- */
// Each outline's name, its corners, and its tilings: the pieces in the order they're placed, so
// a tap always fills the next open spot and they sit together. The triangles have sides of 70.
const T = 70, th = T * R3;
const O = [70, th], A = [0, th], B = [35, 0], C = [105, 0], D = [140, th], E = [105, 2 * th], F = [35, 2 * th];
export const OUTLINES = {
  hex: { name: "hexagon", pts: [A, B, C, D, E, F], tilings: {
    tri: [[O, B, C], [O, C, D], [O, D, E], [O, E, F], [O, F, A], [O, A, B]],
    rhom: [[B, C, D, O], [D, E, F, O], [F, A, B, O]],
    trap: [[A, B, C, D], [D, E, F, A]] } },
  bigtri: { name: "big triangle", pts: [[70, 0], [140, 2 * th], [0, 2 * th]], tilings: {
    tri: [[[70, 0], [105, th], [35, th]], [[35, th], [70, 2 * th], [0, 2 * th]], [[35, th], [105, th], [70, 2 * th]], [[105, th], [140, 2 * th], [70, 2 * th]]] } },
  trap: { name: "trapezoid", pts: [[0, th], [35, 0], [105, 0], [140, th]], tilings: {
    tri: [[[0, th], [35, 0], [70, th]], [[35, 0], [105, 0], [70, th]], [[70, th], [105, 0], [140, th]]] } },
  rhom: { name: "rhombus", pts: [[0, th], [35, 0], [105, 0], [70, th]], tilings: {
    tri: [[[0, th], [35, 0], [70, th]], [[35, 0], [105, 0], [70, th]]] } },
  sq: { name: "square", pts: [[0, 0], [120, 0], [120, 120], [0, 120]], tilings: {
    tri: [[[0, 0], [120, 0], [120, 120]], [[0, 0], [120, 120], [0, 120]]] } },
  bigsq: { name: "big square", pts: [[0, 0], [140, 0], [140, 140], [0, 140]], tilings: {
    sq: [[0, 0], [70, 0], [0, 70], [70, 70]].map(([x, y]) => box("sq", x, y, 70).pts) } },
  rect: { name: "rectangle", pts: [[0, 0], [160, 0], [160, 80], [0, 80]], tilings: {
    sq: [box("sq", 0, 0, 80).pts, box("sq", 80, 0, 80).pts] } }
};
const FILL_FACTS = [["hex", "tri"], ["hex", "rhom"], ["hex", "trap"], ["sq", "tri"], ["rect", "sq"], ["bigsq", "sq"], ["bigtri", "tri"], ["trap", "tri"], ["rhom", "tri"]];
export const tilingOf = (p) => OUTLINES[p.out].tilings[p.piece];

/* ---------- the facts ---------- */
export const COMPOSE_KEYS = [...PIC_FACTS.map(([pic, ask]) => `◇pic:${pic}:${ask}`), ...FILL_FACTS.map(([out, piece]) => `◇fill:${out}:${piece}`)];
export const isComposeKey = (key) => /^◇(pic|fill):/.test(String(key));
// A fact from its key: { op: "◇", kind: "pic", pic, ask, ans, q } or { op: "◇", kind: "fill", out,
// piece, ans, q }. The line on screen: "Triangles = □", "Shapes = □".
export function composeFactOf(key) {
  const [kind, a, b] = key.slice(1).split(":"), base = { op: "◇", kind, key };
  if (kind === "pic") {
    const f = Object.assign(base, { pic: a, ask: b });
    return Object.assign(f, { ans: counted(f).length, q: `${b === "all" ? "Shapes" : cap(PIECE[b].many)} = □` });
  }
  return Object.assign(base, { out: a, piece: b, ans: OUTLINES[a].tilings[b].length, q: `${cap(PIECE[b].many)} = □` });
}

/* ---------- what's said ---------- */
// Asked: "This rocket is made of shapes. How many triangles?", "… How many shapes in all?",
// "Fill the hexagon with triangles. How many will it take?"; once it's full, "How many triangles
// did it take?"; after a miss, "The rocket has four triangles.", "The rocket is made of six
// shapes.", "It took six triangles to fill the hexagon."
const what = (p) => (p.kind === "pic" ? (p.ask === "all" ? "shapes" : PIECE[p.ask].many) : PIECE[p.piece].many);
export function spokenCompose(p) {
  if (p.kind === "pic") return `This ${PICTURES[p.pic].name} is made of shapes. How many ${p.ask === "all" ? "shapes in all" : what(p)}?`;
  return `Fill the ${OUTLINES[p.out].name} with ${what(p)}. How many will it take?`;
}
export function spokenComposeAnswer(p) {
  if (p.kind === "pic") return p.ask === "all" ? `The ${PICTURES[p.pic].name} is made of ${spoken(p.ans)} shapes.` : `The ${PICTURES[p.pic].name} has ${spoken(p.ans)} ${what(p)}.`;
  return `It took ${spoken(p.ans)} ${what(p)} to fill the ${OUTLINES[p.out].name}.`;
}
export const fillAskLine = (p) => `How many ${what(p)} did it take?`;
export const composeSquawk = (p) => (p.kind === "pic" ? "Squawk! Pretty picture!" : "Squawk! Fill it up!");

/* ---------- the drawings ---------- */
const sheen = `<defs><linearGradient id="cpsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
const d = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L")} Z`;
const shapeOf = (q) => (q.c ? `<circle cx="${q.c[0]}" cy="${q.c[1]}" r="${q.c[2]}"/>` : `<path d="${d(q.pts)}"/>`);
// A piece in the house style: a dark outline, its color, a sheen. attrs go on its group (a tap
// target's data-fill).
const piece = (q, attrs = "", w = 7) => `<g${attrs}><g fill="${DK}" stroke="${DK}" stroke-width="${w}" stroke-linejoin="round">${shapeOf(q)}</g><g fill="${PIECE[q.s].color}">${shapeOf(q)}</g><g fill="url(#cpsh)">${shapeOf(q)}</g></g>`;
export const centerOf = (q) => (q.c ? [q.c[0], q.c[1]] : [q.pts.reduce((t, v) => t + v[0], 0) / q.pts.length, q.pts.reduce((t, v) => t + v[1], 0) / q.pts.length]);
function badge(x, y, label, strong) {
  return `<g pointer-events="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="12" fill="${strong ? GOLD : DK}" stroke="${GOLD}" stroke-width="2.5"/><text x="${f1(x)}" y="${f1(y)}" dy=".35em" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="${strong ? DK : GOLD}">${label}</text></g>`;
}
function bounds(qs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const q of qs) for (const [x, y] of q.c ? [[q.c[0] - q.c[2], q.c[1] - q.c[2]], [q.c[0] + q.c[2], q.c[1] + q.c[2]]] : q.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
// How many the hint counts before answering: about half (none of 1, the first of 2 or 3), so it
// never counts to the end; worked, all of them (as shapes.js partsCounted).
export const piecesCounted = (n, worked) => (worked ? n : Math.floor(n / 2));

// A picture made of shapes. opt.hint: the asked kind's pieces ringed in gold and numbered, partway
// (piecesCounted); opt.worked: all of them.
export function picSvg(p, opt = {}) {
  const pic = PICTURES[p.pic], [x0, y0, x1, y1] = bounds(pic.pieces), pad = 14;
  let s = pic.pieces.map((q) => piece(q)).join("");
  if (opt.hint || opt.worked) {
    const list = counted(p), upto = piecesCounted(list.length, opt.worked);
    list.slice(0, upto).forEach((q, i) => {
      s += `<g fill="none" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round" pointer-events="none">${shapeOf(q)}</g>`;
      const [cx, cy] = centerOf(q);
      s += badge(cx, cy, i + 1, opt.worked && i === list.length - 1);
    });
  }
  return `<svg viewBox="${f1(x0 - pad)} ${f1(y0 - pad)} ${f1(x1 - x0 + 2 * pad)} ${f1(y1 - y0 + 2 * pad)}" class="shape compose" role="img" aria-label="a ${pic.name} made of shapes">${sheen}${s}</svg>`;
}

// The outline to fill, with n pieces in it, and the piece to use beside it. opt.n: pieces placed;
// opt.tap: the pieces and the outline are tap targets (data-fill "take" and "add"), and Clear is
// drawn under the sample piece; opt.worked: every piece in, numbered; opt.pop: the piece just
// placed pops in (not with reduced motion: app.js leaves it off).
export const FILL_GAP = 26, SAMPLE = 64;
export function fillSvg(p, opt = {}) {
  const o = OUTLINES[p.out], tiles = o.tilings[p.piece], N = tiles.length;
  const n = Math.max(0, Math.min(N, opt.worked ? N : opt.n || 0)), full = n === N;
  const [, , W, H] = bounds([{ pts: o.pts }]);
  const tap = !!opt.tap, pad = 12;
  // The outline: a dark well with a dashed chalk edge to tap into; full, a gold glowing edge.
  let s = `<path d="${d(o.pts)}" class="fl-well" fill="${DK}" fill-opacity=".45"${tap ? ' data-fill="add" role="button" aria-label="Put in a ' + PIECE[p.piece].one + '"' : ""}/>`;
  tiles.slice(0, n).forEach((pts, i) => { s += piece(P(p.piece, pts), (tap ? ' data-fill="take"' : "") + (opt.pop && i === n - 1 ? ' class="fl-pop"' : "")); });
  s += full
    ? `<path d="${d(o.pts)}" class="fl-edge full" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round" pointer-events="none"/>`
    : `<path d="${d(o.pts)}" class="fl-edge" fill="none" stroke="${CREAM}" stroke-width="4" stroke-dasharray="9 8" stroke-linejoin="round" opacity=".85" pointer-events="none"/>`;
  if (opt.worked) tiles.forEach((pts, i) => { const [cx, cy] = centerOf({ pts }); s += badge(cx, cy, i + 1, i === N - 1); });
  // The piece to use, beside the outline, scaled to fit SAMPLE across (the same piece as the first
  // spot), and Clear under it; the outline and this column centered on each other.
  const one = tiles[0], [px0, py0, px1, py1] = bounds([{ pts: one }]), k = Math.min(1, SAMPLE / Math.max(px1 - px0, py1 - py0));
  const sh = (py1 - py0) * k, colH = sh + (tap ? 16 + 38 : 0), tall = Math.max(H, colH), oy = (tall - H) / 2;
  const sx = W + FILL_GAP + (SAMPLE - (px1 - px0) * k) / 2, sy = (tall - colH) / 2;
  const pts = one.map(([x, y]) => [sx + (x - px0) * k, sy + (y - py0) * k]);
  s = (oy ? `<g transform="translate(0 ${f1(oy)})">${s}</g>` : s) + `<g class="fl-sample" pointer-events="none">${piece(P(p.piece, pts), "", 5)}</g>`;
  if (tap) {
    const cy = sy + sh + 16;
    s += `<g data-fill="clear" class="fl-clear" role="button" aria-label="Clear"><rect x="${W + FILL_GAP - 4}" y="${f1(cy)}" width="${SAMPLE + 8}" height="38" rx="19" fill="${DK}" stroke="${CREAM}" stroke-opacity=".5" stroke-width="2"/><text x="${f1(W + FILL_GAP + SAMPLE / 2)}" y="${f1(cy + 19)}" dy=".35em" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="16" fill="${CREAM}" pointer-events="none">Clear</text></g>`;
  }
  const label = `a ${o.name} to fill with ${PIECE[p.piece].many}`;
  return `<svg viewBox="${-pad} ${-pad} ${f1(W + FILL_GAP + SAMPLE + 2 * pad + 4)} ${f1(tall + 2 * pad)}" class="shape compose fill${full ? " full" : ""}" role="${tap ? "group" : "img"}" aria-label="${label}">${sheen}${s}</svg>`;
}

/* ---------- the hints ---------- */
// A picture: point at the asked kind one by one, partway ("Count the triangles: 1, 2, … How many
// triangles?"), never to the end; worked, all of them. A fill: the first piece put in ("One
// triangle is in. Keep filling. How many?"); worked, every piece in, numbered.
export function composeHint(p, worked) {
  if (p.kind === "pic") {
    const n = p.ans, upto = piecesCounted(n, worked), nums = Array.from({ length: upto }, (_, i) => i + 1).join(", ");
    const lead = p.ask === "all" ? "Count every shape" : `Count the ${what(p)}`;
    if (worked) return { say: `${lead}: ${nums}. ${p.ask === "all" ? `The ${PICTURES[p.pic].name} is made of ${n} shapes.` : `The ${PICTURES[p.pic].name} has ${n} ${what(p)}.`}` };
    return { say: `${lead}${upto ? `: ${nums}, …` : "."} How many ${what(p)}?` };
  }
  if (worked) return { say: `Count the pieces: ${Array.from({ length: p.ans }, (_, i) => i + 1).join(", ")}. It took ${p.ans} ${what(p)}.` };
  return { say: `One ${PIECE[p.piece].one} is in. Keep filling. How many?` };
}
