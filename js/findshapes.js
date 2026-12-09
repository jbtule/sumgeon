// Finding shapes (kindergarten, Missouri K.GM.C: "Analyze squares, circles, triangles,
// rectangles, hexagons, cubes, cones, cylinders and spheres"; K.GM.C.6, identifying shapes whatever
// their orientation or size; K.GM.C.7, describing where things are: above, below, next to).
// Polly-Gon's, in the Cellar's shapes strand (shapes.js SHAPE_STRANDS.shapesK). No DOM, no imports
// (shapes.js imports it, and problems.js imports shapes.js): scripts/findshapes.test.mjs.
//
// Three kinds of problem, all counted and typed on the number pad:
// - Find the shape ("◇many:tri:a"): 5 to 8 flat shapes of every size, turned any way (a triangle
//   on its tip, a square turned 45°, which is still a square, never "a diamond"), in mixed colors
//   so the color never gives the kind away. "How many triangles?"
// - Solid shapes ("◇solid:cube:c"): solids drawn shaded to look round or boxy (a cube like a block,
//   a sphere like a ball, a cone like an ice cream cone, a cylinder like a can) among flat shapes.
//   Mostly naming them, "How many spheres? A sphere is round like a ball."; a few "How many solid
//   shapes?".
// - Where is it? ("◇pos:a:star:above"): stars and balls above, below and next to a table. "How many
//   stars are above the table?" In front of and behind are left out: in a flat drawing they need
//   one thing to hide part of another, which a kindergartner reads as "on" or "next to".

const DK = "#0c171c", GOLD = "#ffc93c", CREAM = "#f3efe4";
const f1 = (n) => Math.round(n * 10) / 10;
const rad = (d) => d * Math.PI / 180;
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const spoken = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n];
const sheen = `<defs><linearGradient id="fsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>`
  + `<linearGradient id="fside" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>`
  + `<radialGradient id="fball" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>`;
// Colors handed out in turn, never by kind (a color must never tell a triangle from a square).
const MIX = ["#7fdc8a", "#5cc8ff", "#ff9a5c", "#b58cff", "#ffd75e", "#ff6b6b", "#5c8cff", "#8eeae4"];

export const NAMES = {
  tri: ["triangle", "triangles"], sq: ["square", "squares"], rect: ["rectangle", "rectangles"], circle: ["circle", "circles"], hex: ["hexagon", "hexagons"],
  cube: ["cube", "cubes"], sphere: ["sphere", "spheres"], cone: ["cone", "cones"], cyl: ["cylinder", "cylinders"], all: ["solid shape", "solid shapes"],
  star: ["star", "stars"], ball: ["ball", "balls"]
};
export const SOLID = { cube: true, sphere: true, cone: true, cyl: true };

/* ---------- find the shape: the sets ---------- */
// An item: [kind, cx, cy, size, turn°]. A box of 300 × 150: two rows, four places a row.
const g = (c, r) => [42 + 72 * c, 40 + 72 * r];
const it = (s, [x, y], z, t = 0) => ({ s, x, y, z, t });
export const MANY = {
  a: [it("tri", g(0, 0), 24), it("sq", g(1, 0), 22, 45), it("circle", g(2, 0), 20), it("tri", g(3, 0), 18, 180),
    it("rect", g(0, 1), 22, 20), it("tri", g(1, 1), 28, 95), it("hex", g(2, 1), 22, 10)],
  b: [it("sq", g(0, 0), 15), it("tri", g(1, 0), 22, 30), it("sq", g(2, 0), 27, 45), it("circle", g(3, 0), 24),
    it("sq", g(0, 1), 22, 15), it("rect", g(1, 1), 24), it("hex", g(2, 1), 20, 0), it("circle", g(3, 1), 13)],
  c: [it("hex", g(0, 0), 26), it("tri", g(1, 0), 22, 200), it("hex", g(2, 0), 16, 30), it("rect", g(3, 0), 24, 90),
    it("circle", g(0, 1), 18), it("rect", g(1, 1), 22, -30)],
  d: [it("tri", g(0, 0), 26), it("tri", g(1, 0), 16, 60), it("circle", g(2, 0), 22), it("tri", g(3, 0), 28, 150),
    it("sq", g(0, 1), 22, 30), it("tri", g(1, 1), 22, -20), it("hex", g(2, 1), 24)],
  e: [it("circle", g(0, 0), 14), it("circle", g(1, 0), 24), it("sq", g(2, 0), 22, 45), it("circle", g(3, 0), 18), it("tri", g(1, 1), 24, 0)]
};
// Solid shapes among flat ones.
export const SOLIDS = {
  a: [it("cube", g(0, 0), 24), it("circle", g(1, 0), 22), it("sphere", g(2, 0), 24), it("cone", g(3, 0), 26),
    it("sq", g(0, 1), 22), it("sphere", g(1, 1), 18), it("cyl", g(2, 1), 24), it("tri", g(3, 1), 24, 0)],
  b: [it("cyl", g(0, 0), 22), it("cone", g(1, 0), 24), it("tri", g(2, 0), 24, 180), it("cyl", g(3, 0), 26),
    it("sphere", g(0, 1), 22), it("cone", g(1, 1), 20), it("rect", g(2, 1), 24)],
  c: [it("cube", g(0, 0), 26), it("cube", g(1, 0), 18), it("circle", g(2, 0), 22), it("sphere", g(3, 0), 22),
    it("cube", g(0, 1), 22), it("hex", g(1, 1), 22), it("cyl", g(2, 1), 22), it("circle", g(3, 1), 16)],
  d: [it("sphere", g(0, 0), 24), it("circle", g(1, 0), 24), it("sphere", g(2, 0), 16), it("sq", g(3, 0), 22),
    it("cone", g(0, 1), 24), it("sphere", g(1, 1), 22), it("cube", g(2, 1), 22)],
  e: [it("cone", g(0, 0), 22), it("cube", g(1, 0), 22), it("cyl", g(2, 0), 22), it("cone", g(3, 0), 18),
    it("sq", g(0, 1), 22, 0), it("cube", g(1, 1), 18), it("cone", g(2, 1), 26), it("sphere", g(3, 1), 20)]
};
const MANY_FACTS = [["tri", "a"], ["sq", "b"], ["circle", "b"], ["hex", "c"], ["rect", "c"], ["tri", "d"], ["circle", "e"]];
const SOLID_FACTS = [["sphere", "a"], ["all", "a"], ["cone", "b"], ["cyl", "b"], ["cube", "c"], ["sphere", "d"], ["all", "d"], ["cone", "e"], ["cube", "e"]];

/* ---------- where is it? the scenes ---------- */
// A table (its top 70–190 across, at 92; legs to the ground at 160), and stars and balls: above it
// (over the top), below it (between its legs) and next to it (on the ground at either side).
export const TABLE = { x0: 70, x1: 190, top: 92, ground: 160 };
const o = (s, w, x, y) => ({ s, w, x, y });
export const SCENES = {
  a: [o("star", "above", 96, 42), o("star", "above", 132, 60), o("star", "above", 166, 34), o("ball", "above", 132, 22),
    o("ball", "below", 112, 142), o("ball", "below", 148, 142), o("star", "below", 130, 118),
    o("star", "beside", 32, 140), o("star", "beside", 228, 140), o("ball", "beside", 228, 112)],
  b: [o("ball", "above", 104, 58), o("ball", "above", 156, 58), o("star", "above", 130, 28),
    o("star", "below", 104, 142), o("star", "below", 130, 116), o("star", "below", 156, 142), o("ball", "below", 130, 148),
    o("ball", "beside", 30, 142), o("ball", "beside", 30, 114), o("ball", "beside", 230, 142), o("star", "beside", 230, 112)],
  c: [o("star", "above", 110, 50), o("star", "above", 152, 40), o("ball", "above", 130, 72),
    o("star", "below", 112, 142), o("star", "below", 148, 142), o("ball", "below", 130, 120),
    o("ball", "beside", 30, 142), o("ball", "beside", 230, 142), o("star", "beside", 30, 112)]
};
const POS_FACTS = [["a", "star", "above"], ["a", "ball", "below"], ["a", "star", "beside"], ["b", "ball", "above"], ["b", "star", "below"], ["b", "ball", "beside"],
  ["c", "star", "above"], ["c", "star", "below"], ["c", "ball", "beside"]];
const WHERE = { above: "above", below: "below", beside: "next to" };

/* ---------- the facts ---------- */
export const FIND_LEVELS = [
  { name: "Find the shape", keys: MANY_FACTS.map(([a, s]) => `◇many:${a}:${s}`) },
  { name: "Solid shapes", keys: SOLID_FACTS.map(([a, s]) => `◇solid:${a}:${s}`) },
  { name: "Above, below, next to", keys: POS_FACTS.map(([s, ob, w]) => `◇pos:${s}:${ob}:${w}`) }
];
export const FIND_KINDS = ["many", "solid", "pos"];
export const isFindKey = (key) => /^◇(many|solid|pos):/.test(String(key));
// The things a question counts, in order (left to right, then the next row; a scene top to bottom).
export function countedOf(p) {
  if (p.kind === "pos") return SCENES[p.set].filter((q) => q.s === p.obj && q.w === p.where);
  const set = (p.kind === "many" ? MANY : SOLIDS)[p.set];
  return set.filter((q) => (p.ask === "all" ? SOLID[q.s] : q.s === p.ask));
}
// { op: "◇", kind, key, set, ask (or obj and where), ans, q }.
export function findFactOf(key) {
  const [kind, a, b, c] = key.slice(1).split(":"), base = { op: "◇", kind, key };
  if (kind === "pos") { const f = Object.assign(base, { set: a, obj: b, where: c }); return Object.assign(f, { ans: countedOf(f).length, q: `${cap(NAMES[b][1])} = □` }); }
  const f = Object.assign(base, { ask: a, set: b });
  return Object.assign(f, { ans: countedOf(f).length, q: `${cap(NAMES[a][1])} = □` });
}

/* ---------- what's said ---------- */
// "How many triangles?", "How many spheres? A sphere is round like a ball.", "How many solid
// shapes? Solid shapes aren't flat.", "How many stars are above the table?"; after a miss,
// "There are three triangles.", "There are two spheres.", "Three stars are above the table."
const LIKE = { cube: "A cube is shaped like a block.", sphere: "A sphere is round like a ball.", cone: "A cone is shaped like an ice cream cone.", cyl: "A cylinder is shaped like a can.", all: "Solid shapes aren't flat. You can hold them." };
export function spokenFind(p) {
  if (p.kind === "pos") return `How many ${NAMES[p.obj][1]} are ${WHERE[p.where]} the table?`;
  if (p.kind === "solid") return `How many ${NAMES[p.ask][1]}? ${LIKE[p.ask]}`;
  return `How many ${NAMES[p.ask][1]}?`;
}
export function spokenFindAnswer(p) {
  const what = NAMES[p.kind === "pos" ? p.obj : p.ask][p.ans === 1 ? 0 : 1];
  if (p.kind === "pos") return `${cap(spoken(p.ans))} ${what} ${p.ans === 1 ? "is" : "are"} ${WHERE[p.where]} the table.`;
  return `There ${p.ans === 1 ? "is" : "are"} ${spoken(p.ans)} ${what}.`;
}
export const findSquawk = (p) => (p.kind === "pos" ? "Squawk! Where is it?" : p.kind === "solid" ? "Squawk! Solid shapes!" : "Squawk! Find them all!");

/* ---------- the drawings ---------- */
const d = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L")} Z`;
const turned = (pts, x, y, t) => { const a = rad(t), c = Math.cos(a), s = Math.sin(a); return pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };
const reg = (n, z) => Array.from({ length: n }, (_, i) => { const a = rad(-90 + i * 360 / n); return [z * Math.cos(a), z * Math.sin(a)]; });
// A flat shape's outline (its points, or null for a circle).
function flatPts(q) {
  if (q.s === "tri") return turned(reg(3, q.z * 1.15), q.x, q.y + q.z * 0.15, q.t);
  if (q.s === "sq") return turned([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [u * q.z * 0.85, v * q.z * 0.85]), q.x, q.y, q.t);
  if (q.s === "rect") return turned([[-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5]].map(([u, v]) => [u * q.z * 1.1, v * q.z * 1.1]), q.x, q.y, q.t);
  if (q.s === "hex") return turned(reg(6, q.z), q.x, q.y, q.t + 30);
  return null;
}
const flatShape = (q) => { const p = flatPts(q); return p ? `<path d="${d(p)}"/>` : `<circle cx="${q.x}" cy="${q.y}" r="${f1(q.z * 0.92)}"/>`; };
// The house style (a dark outline, the color, a sheen), or for a flat shape among solids, flat:
// one even color, so only the solids look round or boxy.
const house = (shape, color, flat) => `<g fill="${DK}" stroke="${DK}" stroke-width="6" stroke-linejoin="round">${shape}</g><g fill="${color}">${shape}</g>${flat ? "" : `<g fill="url(#fsh)">${shape}</g>`}`;
const shade = (hexc, k) => "#" + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(hexc.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
const line = (pth, fill) => `<path d="${pth}" fill="${fill}" stroke="${DK}" stroke-width="4" stroke-linejoin="round"/>`;
// A solid, shaded: a cube's three faces lit, dark and between; a sphere's round light; a cone and a
// cylinder lit from the left, with their round ends as ellipses.
function solidShape(q, color) {
  const { x, y, z } = q;
  if (q.s === "cube") {
    const s = z * 1.2, k = z * 0.45, x0 = x - s / 2 - k / 3, y0 = y - s / 2 + k / 2;
    return line(`M${f1(x0)} ${f1(y0)} L${f1(x0 + k)} ${f1(y0 - k)} L${f1(x0 + s + k)} ${f1(y0 - k)} L${f1(x0 + s)} ${f1(y0)} Z`, shade(color, 1.25))
      + line(`M${f1(x0 + s)} ${f1(y0)} L${f1(x0 + s + k)} ${f1(y0 - k)} L${f1(x0 + s + k)} ${f1(y0 + s - k)} L${f1(x0 + s)} ${f1(y0 + s)} Z`, shade(color, 0.7))
      + line(`M${f1(x0)} ${f1(y0)} h${f1(s)} v${f1(s)} h${f1(-s)} Z`, color);
  }
  if (q.s === "sphere") return `<circle cx="${x}" cy="${y}" r="${f1(z)}" fill="${color}" stroke="${DK}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${f1(z)}" fill="url(#fball)"/>`;
  const rx = z * 0.78, ry = z * 0.26, top = y - z, bot = y + z * 0.75;
  if (q.s === "cone") {
    const body = `M${f1(x)} ${f1(top)} L${f1(x - rx)} ${f1(bot)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(x + rx)} ${f1(bot)} Z`;
    return line(body, color) + `<path d="${body}" fill="url(#fside)"/>`;
  }
  const body = `M${f1(x - rx)} ${f1(top + ry)} L${f1(x - rx)} ${f1(bot)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(x + rx)} ${f1(bot)} L${f1(x + rx)} ${f1(top + ry)} Z`;
  return line(body, color) + `<path d="${body}" fill="url(#fside)"/>` + `<ellipse cx="${x}" cy="${f1(top + ry)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${shade(color, 1.25)}" stroke="${DK}" stroke-width="4"/>`;
}
function star(x, y, r = 13) {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = rad(-90 + i * 36), k = i % 2 ? r * 0.45 : r; return [x + k * Math.cos(a), y + k * Math.sin(a)]; });
  return house(`<path d="${d(pts)}"/>`, "#ffd75e");
}
const ball = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff6b6b" stroke="${DK}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#fball)"/>`;
function badge(x, y, label, strong) {
  return `<g pointer-events="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="${strong ? GOLD : DK}" stroke="${GOLD}" stroke-width="2.5"/><text x="${f1(x)}" y="${f1(y)}" dy=".35em" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="${strong ? DK : GOLD}">${label}</text></g>`;
}
// How many the hint rings before answering: about half (the first of 2 or 3, two of 4 or 5), never
// the last; worked, all of them.
export const findCounted = (n, worked) => (worked ? n : Math.floor(n / 2));
// An arrow from (x, y) toward (dx, dy), for where "above", "below" and "next to" look.
const arrow = (x, y, dx, dy) => {
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ex = x + dx, ey = y + dy, h = 9;
  return `<path d="M${f1(x)} ${f1(y)} L${f1(ex - ux * h)} ${f1(ey - uy * h)}" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/><path d="M${f1(ex)} ${f1(ey)} L${f1(ex - ux * h * 1.6 - uy * h)} ${f1(ey - uy * h * 1.6 + ux * h)} L${f1(ex - ux * h * 1.6 + uy * h)} ${f1(ey - uy * h * 1.6 - ux * h)} Z" fill="${CREAM}"/>`;
};

// The picture. opt.hint: the first few of the asked kind ringed in gold and numbered
// (findCounted), and for a position its direction as arrows from the table; opt.worked: all of them.
export function findSvg(p, opt = {}) {
  const show = opt.hint || opt.worked, list = countedOf(p), upto = findCounted(list.length, opt.worked);
  let s = "", W = 300, H = 150;
  if (p.kind === "pos") {
    W = 260; H = 170;
    const T = TABLE;
    s += `<path d="M-6 ${T.ground} H${W + 6}" stroke="${CREAM}" stroke-opacity=".35" stroke-width="3"/>`;
    s += house(`<rect x="${T.x0 + 8}" y="${T.top + 6}" width="10" height="${T.ground - T.top - 6}"/><rect x="${T.x1 - 18}" y="${T.top + 6}" width="10" height="${T.ground - T.top - 6}"/>`, "#8a5a32", true);
    s += house(`<rect x="${T.x0}" y="${T.top}" width="${T.x1 - T.x0}" height="12" rx="3"/>`, "#b07a48");
    for (const q of SCENES[p.set]) s += q.s === "star" ? star(q.x, q.y) : ball(q.x, q.y);
    if (show) {
      // Clear of the stars and balls: up from the table's left end, down just inside its left leg.
      if (p.where === "above") s += arrow(T.x0 - 2, T.top - 4, 0, -44);
      else if (p.where === "below") s += arrow(T.x0 + 23, T.top + 16, 0, 34);
      else s += arrow(T.x0 - 4, T.top + 40, -26, 0) + arrow(T.x1 + 4, T.top + 40, 26, 0);
    }
  } else {
    const set = (p.kind === "many" ? MANY : SOLIDS)[p.set];
    set.forEach((q, i) => { s += SOLID[q.s] ? solidShape(q, MIX[i % MIX.length]) : house(flatShape(q), MIX[i % MIX.length], p.kind === "solid"); });
  }
  if (show) list.slice(0, upto).forEach((q, i) => {
    const r = p.kind === "pos" ? 18 : q.z * 1.25 + 4;
    s += `<circle cx="${q.x}" cy="${q.y}" r="${f1(r)}" fill="none" stroke="${GOLD}" stroke-width="3.5" pointer-events="none"/>` + badge(q.x + r * 0.75, q.y - r * 0.75, i + 1, opt.worked && i === list.length - 1);
  });
  const label = p.kind === "pos" ? "stars and balls round a table" : p.kind === "solid" ? "shapes, some flat and some solid" : "shapes of every size, turned every way";
  return `<svg viewBox="-8 -10 ${W + 16} ${H + 18}" class="shape compose find${p.kind}" role="img" aria-label="${label}">${sheen}${s}</svg>`;
}

/* ---------- the hints ---------- */
// Before answering, what the shape (or word) is, and the first few ringed: "A triangle has three
// sides. Find them! How many?"; worked, counted: "Count the triangles: 1, 2, 3. There are 3
// triangles." The sides are said in words, so a hint's numbers are only its count.
const LOOK = { tri: "A triangle has three sides. Find them!", sq: "A square has four sides, all the same. Turned, it's still a square. Find them!",
  rect: "A rectangle has two long sides and two short sides. Find them!", circle: "A circle is round, with no corners. Find them!", hex: "A hexagon has six sides. Find them!",
  cube: "A cube is like a block. Find them!", sphere: "A sphere is round like a ball. Find them!", cone: "A cone is like an ice cream cone. Find them!", cyl: "A cylinder is like a can. Find them!",
  all: "A solid shape you can hold. A flat one is like paper. Find the solid ones!" };
const WHERE_LOOK = { above: "Above is up, over the table.", below: "Below is under the table.", beside: "Next to is at the side of the table." };
export function findHint(p, worked) {
  const what = NAMES[p.kind === "pos" ? p.obj : p.ask][1], n = p.ans;
  if (worked) {
    const nums = Array.from({ length: n }, (_, i) => i + 1).join(", ");
    return { say: p.kind === "pos" ? `Count the ${what} ${WHERE[p.where]} the table: ${nums}. ${n} ${what}.` : `Count the ${what}: ${nums}. There are ${n} ${what}.` };
  }
  if (p.kind === "pos") return { say: `${WHERE_LOOK[p.where]} Count the ${what} there. How many?` };
  return { say: `${LOOK[p.ask]} How many?` };
}
