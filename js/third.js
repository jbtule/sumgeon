// 3rd grade past the tables (DESIGN.md §4.1, the Tables Tower): × tens (4 × 30), fractions as a
// hidden whole number (1/2 = □/4), rounding to the nearest 10 and 100, and the area and perimeter
// of a drawn rectangle. Every answer is a whole number typed on the number pad, so nothing needs
// new keys. Each set is a fixed sample, so 70% of a level can be learned and every problem is
// recorded. No DOM: runs in Node for the tests.

// A fixed shuffle (a small LCG), so the samples never change between builds.
function sample(list, n, seed) {
  let s = seed;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

/* ---------- × tens (3.NBT.A.3) ----------
   A one-digit number times a multiple of 10 from 20 to 90: 4 × 30 is 4 × 3 tens, 12 tens, 120.
   Plain × facts, keyed like the tables ("×4,30"). */
export function timesTens() {
  const all = [];
  for (let a = 2; a <= 9; a++) for (let t = 2; t <= 9; t++) all.push({ op: "×", x: a, y: t * 10, ans: a * t * 10, q: a + " × " + t * 10 });
  return sample(all, 32, 3301);
}

/* ---------- fractions (3.NF.A) ----------
   A fraction equal to another with a number hidden: 1/2 = □/4 (2), 2/4 = □/2 (1), and wholes,
   1 = □/4 (4). The answer and the damage are the hidden numerator. Key "/a,b,d" is a/b = □/d,
   with b = 1 for a whole number. Denominators 2, 3, 4, 6 and 8, as 3rd grade uses. */
export function fractionFact(a, b, d) {
  const ans = (a * d) / b;
  return { op: "/", a, b, d, ans, q: (b === 1 ? a : a + "/" + b) + " = □/" + d, key: "/" + a + "," + b + "," + d };
}
export function fractionFactOf(key) {
  const [a, b, d] = key.slice(1).split(",").map(Number);
  return fractionFact(a, b, d);
}
export function fractionFacts() {
  const out = [];
  // Wholes: how many fourths make 1? 2?
  for (const d of [2, 3, 4, 6, 8]) out.push(fractionFact(1, 1, d));
  for (const d of [2, 3, 4]) out.push(fractionFact(2, 1, d));
  // Equal fractions, both ways: 1/2 = □/4 and 2/4 = □/2.
  const pairs = [[2, 4], [2, 6], [2, 8], [3, 6], [4, 8]];
  for (const [b, d] of pairs) for (let a = 1; a < b; a++) { out.push(fractionFact(a, b, d)); out.push(fractionFact((a * d) / b, d, b)); }
  return out;
}
// "one half", "three fourths", "two", for the voice.
// (4th grade adds fifths, ninths, tenths, twelfths and hundredths: fourth.js.)
const UNIT = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 5: ["fifth", "fifths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"],
  9: ["ninth", "ninths"], 10: ["tenth", "tenths"], 12: ["twelfth", "twelfths"], 100: ["hundredth", "hundredths"] };
export function fractionWords(n, d, spoken) {
  if (d === 1) return spoken(n);
  return spoken(n) + " " + UNIT[d][n === 1 ? 0 : 1];
}
export const unitName = (d) => UNIT[d][1];

/* ---------- rounding (3.NBT.A.1) ----------
   Round a number to the nearest 10 or 100: 47 ≈ □ (50). Halfway rounds up. Key "≈47,10". */
export function roundFact(n, to) {
  const ans = Math.floor((n + to / 2) / to) * to;
  return { op: "≈", n, to, ans, q: n + " ≈ □", key: "≈" + n + "," + to };
}
export function roundFactOf(key) {
  const [n, to] = key.slice(1).split(",").map(Number);
  return roundFact(n, to);
}
export function roundFacts() {
  const tens = [], hundreds = [];
  for (let n = 11; n <= 99; n++) if (n % 10) tens.push(roundFact(n, 10));
  for (let n = 101; n <= 999; n++) if (n % 100 && n % 10) hundreds.push(roundFact(n, 100));
  // A few halfway numbers on purpose (45, 350), since that's the rule to learn.
  const halves = [roundFact(45, 10), roundFact(65, 10), roundFact(250, 100), roundFact(750, 100)];
  const keys = new Set(halves.map((f) => f.key));
  return halves.concat(sample(tens, 20, 4421).filter((f) => !keys.has(f.key)), sample(hundreds, 20, 5531).filter((f) => !keys.has(f.key)));
}

/* ---------- area and perimeter (3.MD.C–D) ----------
   A rectangle drawn with its sides labeled: its area (count the squares, or rows × columns) or
   its perimeter (all four sides). Key "▭a4,3" or "▭p4,3": the kind, the width and the height. */
// 4th grade (fourth.js) adds a missing side: from the area, "▭s48,6" (the area is 48, one side 6,
// so the other is 8), or from the perimeter, "▭q30,6" (the other is 9). w is the side to find.
export function rectFact(kind, w, h) {
  if (kind === "s") return { op: "▭", kind, w, h, ans: w, area: w * h, q: "Side = □", key: "▭s" + w * h + "," + h };
  if (kind === "q") return { op: "▭", kind, w, h, ans: w, per: 2 * (w + h), q: "Side = □", key: "▭q" + 2 * (w + h) + "," + h };
  const ans = kind === "a" ? w * h : 2 * (w + h);
  return { op: "▭", kind, w, h, ans, q: (kind === "a" ? "Area" : "Perimeter") + " = □", key: "▭" + kind + w + "," + h };
}
export function rectFactOf(key) {
  if ("dPc".includes(key[1])) return areaMoreOf(key);
  const [a, b] = key.slice(2).split(",").map(Number);
  if (key[1] === "s") return rectFact("s", a / b, b);
  if (key[1] === "q") return rectFact("q", a / 2 - b, b);
  return rectFact(key[1], a, b);
}
export function rectFacts() {
  const area = [], per = [];
  for (let w = 2; w <= 7; w++) for (let h = 2; h <= w; h++) area.push(rectFact("a", w, h));
  for (let w = 2; w <= 9; w++) for (let h = 1; h <= w; h++) per.push(rectFact("p", w, h));
  return sample(area, 16, 6661).concat(sample(per, 16, 7771), areaMoreFacts());
}

/* ---------- more area and perimeter (the guide's priority standards 3.GM.C–D) ----------
   - Add areas (3.GM.C.14, "Add Areas"): "▭d4,5,2", a 4 by 7 rectangle split into 4 by 5 and 4 by
     2, "Area = □" (28): the break-apart the times tables use.
   - A side from the area (3.GM.C.13): 4th grade's "▭s12,3" (rectFact "s"), with small numbers.
   - The perimeter of a polygon (3.GM.D.15): "▭Ptri:3,4,5", every side labeled, added; quad, pent,
     hex, and "▭PL:6,5,2,3", an L: a 6 by 5 rectangle with a 2 by 3 corner cut away (its six sides
     are 4, 3, 2, 2, 6, 5, adding up to the same as the whole rectangle's 22).
   - Same perimeter, different area, on graph paper (3.GM.D.16): "▭c6,2,4,4:a", a 6 by 2 and a 4
     by 4, both perimeter 16: how much more area has the bigger one (4)? ":p": the same area, how
     much longer a perimeter. The squares are there to count, as the guide tiles them; the answer
     is the difference, a number to type.
   Every answer is a whole number; it hits for it. */
const POLY = { tri: "triangle", quad: "quadrilateral", pent: "pentagon", hex: "hexagon", L: "shape" };
export function areaMoreOf(key) {
  const t = key[1];
  if (t === "d") { const [h, a, b] = key.slice(2).split(",").map(Number); return { op: "▭", kind: "d", h, a, b, w: a + b, ans: h * (a + b), q: "Area = □", key }; }
  if (t === "P") {
    const [shape, list] = key.slice(2).split(":"), n = list.split(",").map(Number);
    // An L's six sides, going round from the top left: the top, the cut's side down, its bottom
    // across, the rest of the right side, the bottom, the left.
    const sides = shape === "L" ? [n[0] - n[2], n[3], n[2], n[1] - n[3], n[0], n[1]] : n;
    return { op: "▭", kind: "P", shape, name: POLY[shape], sides, dims: shape === "L" ? n : null, ans: sides.reduce((x, y) => x + y, 0), q: "Perimeter = □", key };
  }
  const [dims, ask] = key.slice(2).split(":"), [w1, h1, w2, h2] = dims.split(",").map(Number);
  const A = [w1 * h1, w2 * h2], P = [2 * (w1 + h1), 2 * (w2 + h2)], same = ask === "a" ? P[0] : A[0], diff = ask === "a" ? Math.abs(A[0] - A[1]) : Math.abs(P[0] - P[1]);
  return { op: "▭", kind: "c", ask, rects: [[w1, h1], [w2, h2]], areas: A, pers: P, same, ans: diff, q: ask === "a" ? "More area = □" : "Longer perimeter = □", key };
}
const AREA_MORE = [
  // Add areas: one side split at 5 (or 10), each part an easy fact.
  ..."3,5,2 4,5,2 4,5,3 6,5,3 7,5,2 3,5,4 5,5,3 6,5,4 7,5,3 4,10,3 4,10,2 6,10,3".split(" ").map((x) => "▭d" + x),
  // A side from the area.
  ..."12,3 10,2 20,4 24,3 14,2 24,6 27,3 25,5 32,4 18,6".split(" ").map((x) => "▭s" + x),
  // Polygons' perimeters.
  "▭Ptri:3,4,5", "▭Ptri:5,5,5", "▭Ptri:6,4,7", "▭Ptri:8,5,6", "▭Pquad:3,5,3,7", "▭Pquad:4,6,5,8", "▭Ppent:3,3,3,3,3", "▭Ppent:4,5,3,5,4",
  "▭Phex:2,2,2,2,2,2", "▭Phex:4,3,5,4,3,5", "▭PL:6,5,2,3", "▭PL:8,6,3,4", "▭PL:7,4,4,2",
  // Same perimeter, different areas; same area, different perimeters.
  ..."6,2,4,4 5,1,3,3 7,1,4,4 5,3,4,4 6,1,5,2 5,2,4,3 7,2,5,4 8,1,5,4 6,3,5,4 6,2,5,3".split(" ").map((x) => `▭c${x}:a`),
  ..."6,2,4,3 8,2,4,4 6,1,3,2 9,1,3,3 8,1,4,2 10,2,5,4".split(" ").map((x) => `▭c${x}:p`)
];
export function areaMoreFacts() { return AREA_MORE.map(rectFactOf); }
export const isAreaMore = (f) => f.op === "▭" && "dPcs".includes(f.kind);

// Spoken: asked and answered.
export function spokenAreaMore(f, spoken) {
  if (f.kind === "d") return `The rectangle is split in two. What is the area of the whole rectangle?`;
  if (f.kind === "P") return f.shape === "L" ? "What is the perimeter of this shape?" : `What is the perimeter of this ${f.name}?`;
  return f.ask === "a" ? `Both rectangles have a perimeter of ${spoken(f.same)}. How much more area does the bigger one have?` : `Both rectangles have an area of ${spoken(f.same)}. How much longer is the bigger perimeter?`;
}
export function spokenAreaMoreAnswer(f, spoken) {
  if (f.kind === "d") return `${cap(spoken(f.h))} times ${spoken(f.a)} is ${spoken(f.h * f.a)}, and ${spoken(f.h)} times ${spoken(f.b)} is ${spoken(f.h * f.b)}. The area is ${spoken(f.ans)}.`;
  if (f.kind === "P") return `The perimeter is ${spoken(f.ans)}.`;
  const [big, small] = f.ask === "a" ? [Math.max(...f.areas), Math.min(...f.areas)] : [Math.max(...f.pers), Math.min(...f.pers)];
  return `${cap(spoken(big))} minus ${spoken(small)} is ${spoken(f.ans)}.`;
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// The hint: add areas works its first part; a perimeter, every side to add ("= ?"); graph paper
// says how (count or multiply each, then take away). Worked, everything.
export function areaMoreHint(f, worked) {
  if (f.kind === "d") return { say: worked ? `${f.h} × ${f.a} = ${f.h * f.a}. ${f.h} × ${f.b} = ${f.h * f.b}. ${f.h * f.a} + ${f.h * f.b} = ${f.ans}` : `Find each part: ${f.h} × ${f.a} = ${f.h * f.a}. Then ${f.h} × ${f.b}, and add the two parts. Area = ?` };
  if (f.kind === "P") return { say: `Add every side${f.shape === "L" ? ", all the way around" : ""}: ${f.sides.join(" + ")} = ${worked ? f.ans : "?"}` };
  const what = f.ask === "a" ? f.areas : f.pers, lo = what.indexOf(Math.min(...what)), [w, h] = f.rects[lo], [W, H] = f.rects[1 - lo];
  const one = (w2, h2) => (f.ask === "a" ? `${h2} × ${w2} = ${w2 * h2}` : `${w2} + ${h2} + ${w2} + ${h2} = ${2 * (w2 + h2)}`);
  if (worked) return { say: `${one(W, H)}. ${one(w, h)}. ${Math.max(...what)} − ${Math.min(...what)} = ${f.ans}` };
  // Before answering, the strategy only: the rectangles' own numbers (a side of 2, an area of 6)
  // can be the answer.
  return { say: f.ask === "a" ? "Count each one's squares, or rows × columns. Take the smaller from the bigger. More area = ?" : "Add each one's sides, all the way round. Take the shorter from the longer. Longer perimeter = ?" };
}

// The pictures. Add areas: the rectangle to scale on its squares, its two parts gold and coral, a
// dashed line between, the sides labeled. A polygon: its outline, each side labeled. Graph paper:
// two rectangles on a grid, gold and coral, to count.
const INK = "var(--ink, #f3efe4)", GOLD = "#ffc93c", CORAL = "#ff8a7f", txt = (x, y, t, c = INK, size = 15) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Nunito,sans-serif" font-size="${size}" font-weight="900">${t}</text>`;
const r1 = (n) => Math.round(n * 10) / 10;
export function areaMoreSvg(f, opt = {}) {
  if (f.kind === "d") {
    const u = Math.min(20, Math.floor(190 / f.w)), x0 = 26, y0 = 8, W = f.w * u, H = f.h * u;
    let s = `<rect x="${x0}" y="${y0}" width="${f.a * u}" height="${H}" fill="${GOLD}" fill-opacity=".35"/><rect x="${x0 + f.a * u}" y="${y0}" width="${f.b * u}" height="${H}" fill="${CORAL}" fill-opacity=".35"/>`;
    for (let i = 1; i < f.w; i++) if (i !== f.a) s += `<line x1="${x0 + i * u}" y1="${y0}" x2="${x0 + i * u}" y2="${y0 + H}" stroke="${INK}" stroke-opacity=".35" stroke-width="1.2"/>`;
    for (let i = 1; i < f.h; i++) s += `<line x1="${x0}" y1="${y0 + i * u}" x2="${x0 + W}" y2="${y0 + i * u}" stroke="${INK}" stroke-opacity=".35" stroke-width="1.2"/>`;
    s += `<line x1="${x0 + f.a * u}" y1="${y0 - 4}" x2="${x0 + f.a * u}" y2="${y0 + H + 4}" stroke="${INK}" stroke-width="3" stroke-dasharray="5 4"/><rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    s += txt(x0 + f.a * u / 2, y0 + H + 18, f.a, GOLD) + txt(x0 + f.a * u + f.b * u / 2, y0 + H + 18, f.b, CORAL) + txt(x0 - 13, y0 + H / 2 + 5, f.h);
    const vw = x0 + W + 10, vh = y0 + H + 24;
    return `<svg class="rectfig" viewBox="0 0 ${vw} ${vh}" width="${Math.round(vw * 1.15)}" height="${Math.round(vh * 1.15)}" role="img" aria-label="a rectangle ${f.h} by ${f.w}, split into ${f.h} by ${f.a} and ${f.h} by ${f.b}">${s}</svg>`;
  }
  if (f.kind === "P") {
    let pts;
    if (f.shape === "L") {
      // To scale: the outer w by h, the cut corner (cw by ch) at the top right.
      const [w, h, cw, ch] = f.dims, u = Math.min(18, Math.floor(150 / Math.max(w, h)));
      pts = [[0, 0], [(w - cw) * u, 0], [(w - cw) * u, ch * u], [w * u, ch * u], [w * u, h * u], [0, h * u]];
      return polySvg(pts, f.sides, "an L-shaped figure with its sides labeled");
    }
    const n = f.sides.length, R = 70, rot = { 3: -90, 4: -45, 5: -90, 6: 0 }[n], squash = n === 4 ? [[0, 0], [130, 0], [110, 70], [20, 70]] : null;
    pts = squash || Array.from({ length: n }, (_, i) => { const a = ((rot + i * 360 / n) * Math.PI) / 180; return [R + R * Math.cos(a), R + R * Math.sin(a)]; });
    return polySvg(pts, f.sides, `a ${f.name} with its sides labeled`);
  }
  // Graph paper.
  const [[w1, h1], [w2, h2]] = f.rects, u = Math.min(16, Math.floor(260 / (w1 + w2 + 4))), cols = w1 + w2 + 3, rows = Math.max(h1, h2) + 2;
  let s = "";
  for (let c = 0; c <= cols; c++) s += `<line x1="${c * u}" y1="0" x2="${c * u}" y2="${rows * u}" stroke="#5cc8ff" stroke-opacity=".3" stroke-width="1"/>`;
  for (let r = 0; r <= rows; r++) s += `<line x1="0" y1="${r * u}" x2="${cols * u}" y2="${r * u}" stroke="#5cc8ff" stroke-opacity=".3" stroke-width="1"/>`;
  const box = (x, y, w, h, c) => `<rect x="${x * u}" y="${y * u}" width="${w * u}" height="${h * u}" fill="${c}" fill-opacity=".45" stroke="${c}" stroke-width="3"/>`;
  s += box(1, rows - 1 - h1, w1, h1, GOLD) + box(w1 + 2, rows - 1 - h2, w2, h2, CORAL);
  return `<svg class="rectfig gridpaper" viewBox="-2 -2 ${cols * u + 4} ${rows * u + 4}" width="${Math.round((cols * u + 4) * 1.15)}" height="${Math.round((rows * u + 4) * 1.15)}" role="img" aria-label="two rectangles on graph paper, ${w1} by ${h1} and ${w2} by ${h2}">${s}</svg>`;
}
// A polygon, each side labeled just outside its middle.
function polySvg(pts, labels, aria) {
  const n = pts.length, pad = 22, turn = pts.reduce((t, a, i) => { const b = pts[(i + 1) % n]; return t + a[0] * b[1] - b[0] * a[1]; }, 0);
  let s = `<path d="M${pts.map(([x, y]) => `${r1(x + pad)} ${r1(y + pad)}`).join(" L")} Z" fill="${GOLD}" fill-opacity=".3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[1] - a[1], dy = a[0] - b[0], L = Math.hypot(dx, dy) || 1;
    // The outward normal, from which way round the outline goes (the middle would put an L's
    // inside corner's labels inside it).
    const sgn = turn > 0 ? 1 : -1;
    s += txt(r1(mx + pad + (sgn * dx / L) * 13), r1(my + pad + (sgn * dy / L) * 13 + 5), labels[i]);
  });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), vw = Math.max(...xs) + pad * 2, vh = Math.max(...ys) + pad * 2;
  return `<svg class="rectfig" viewBox="0 0 ${r1(vw)} ${r1(vh)}" width="${Math.round(vw * 1.15)}" height="${Math.round(vh * 1.15)}" role="img" aria-label="${aria}">${s}</svg>`;
}
// The rectangle, drawn: unit squares for area (to count), the sides labeled for both. The
// problem shows it with "Area = □"; the hint draws it again.
// For a perimeter all four sides are labeled; opt.grid draws the squares on a perimeter too.
export function rectSvg(f, opt) {
  opt = opt || {};
  // 4th grade's rectangles are bigger and use the formula: past 9 a side (or a side to find) no
  // squares to count, drawn to fit rather than to scale. A missing side is labeled "?" (the
  // number once worked), with the area or perimeter written inside.
  const per = f.kind === "p" || f.kind === "q", miss = f.kind === "s" || f.kind === "q", formula = miss || Math.max(f.w, f.h) > 9;
  const u = Math.min(22, Math.floor(150 / Math.max(f.w, f.h)));
  const W = formula ? 150 : f.w * u, H = formula ? Math.round(30 + 60 * Math.min(1, f.h / f.w)) : f.h * u, x0 = 26, y0 = per ? 22 : 6, ink = "var(--ink, #f3efe4)";
  let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="#ffc93c33" stroke="${ink}" stroke-width="3"/>`;
  if (miss) {
    const lab = (x, y, t, c, size) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Nunito,sans-serif" font-size="${size || 15}" font-weight="900">${t}</text>`;
    const wl = opt.worked ? f.w : "?", coral = "var(--coral, #ff5a4e)";
    s += lab(x0 + W / 2, y0 + H / 2 + 5, f.kind === "s" ? "Area " + f.area : "Perimeter " + f.per, "var(--gold, #ffc93c)", 14);
    s += lab(x0 + W / 2, y0 + H + 18, wl, coral) + lab(x0 - 13, y0 + H / 2 + 5, f.h, ink);
    if (per) s += lab(x0 + W / 2, y0 - 7, wl, coral) + lab(x0 + W + 13, y0 + H / 2 + 5, f.h, ink);
    const vw = x0 + W + (per ? 26 : 8), vh = y0 + H + 24;
    return `<svg class="rectfig" viewBox="0 0 ${vw} ${vh}" width="${Math.round(vw * 1.2)}" height="${Math.round(vh * 1.2)}" role="img" aria-label="a rectangle with a side to find">${s}</svg>`;
  }
  if (!formula && (!per || opt.grid)) {
    for (let i = 1; i < f.w; i++) s += `<line x1="${x0 + i * u}" y1="${y0}" x2="${x0 + i * u}" y2="${y0 + H}" stroke="${ink}" stroke-opacity=".45" stroke-width="1.5"/>`;
    for (let i = 1; i < f.h; i++) s += `<line x1="${x0}" y1="${y0 + i * u}" x2="${x0 + W}" y2="${y0 + i * u}" stroke="${ink}" stroke-opacity=".45" stroke-width="1.5"/>`;
  }
  const label = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" font-family="Nunito,sans-serif" font-size="15" font-weight="900">${t}</text>`;
  s += label(x0 + W / 2, y0 + H + 18, f.w) + label(x0 - 13, y0 + H / 2 + 5, f.h);
  if (per) s += label(x0 + W / 2, y0 - 7, f.w) + label(x0 + W + 13, y0 + H / 2 + 5, f.h);
  const vw = x0 + W + (per ? 26 : 8), vh = y0 + H + 24;
  return `<svg class="rectfig" viewBox="0 0 ${vw} ${vh}" width="${Math.round(vw * 1.2)}" height="${Math.round(vh * 1.2)}" role="img" aria-label="a rectangle ${f.w} by ${f.h}">${s}</svg>`;
}

/* ---------- comparing fractions (3.NF.A.3d; Missouri 3.NF.A.6) ----------
   Two fractions with the same denominator (3/8 ○ 5/8: same size pieces, more pieces is more) or
   the same numerator (2/3 ○ 2/6: same number of pieces, bigger pieces is more), answered on the
   < = > keys as every comparison is: Chompers, visiting the Tables Tower, eats the bigger fraction
   (and Halfling, who asks fractions, asks them too). A few are equal, equal fractions from the
   level before (2/4 ○ 1/2), so = is sometimes the answer. Denominators 2, 3, 4, 6 and 8.
   The fact: { op: "○", l: "3/8", r: "5/8", sym, ans, q: "3/8 □ 5/8", key: "○3/8,5/8", frac: "den",
   "num" or "eq" }. A comparison hits for its bigger number; for fractions that's the bigger
   fraction's numerator, its pieces (as the Tower's other fractions hit for a numerator). */
export function fracCompareFact(l, r) {
  const [ln, ld] = l.split("/").map(Number), [rn, rd] = r.split("/").map(Number), a = ln * rd, b = rn * ld;
  const sym = a < b ? "<" : a > b ? ">" : "=";
  return { op: "○", l, r, sym, ans: sym === "<" ? rn : sym === ">" ? ln : Math.max(ln, rn), q: l + " □ " + r, key: "○" + l + "," + r,
    frac: ld === rd ? "den" : ln === rn ? "num" : "eq" };
}
export const isFracCompare = (key) => String(key)[0] === "○" && String(key).includes("/");
export function fracCompareFactOf(key) {
  const [l, r] = key.slice(1).split(",");
  return fracCompareFact(l, r);
}
let fcCache = null;
export function fracCompareFacts() {
  if (fcCache) return fcCache;
  const D = [2, 3, 4, 6, 8], den = [], num = [];
  // Same denominator: two different numerators under it (1/4 ○ 3/4).
  for (const d of D) for (let a = 1; a < d; a++) for (let b = a + 1; b < d; b++) den.push([a + "/" + d, b + "/" + d]);
  // Same numerator: two different denominators, the numerator less than both (1/2 ○ 1/3, 2/3 ○ 2/6).
  for (let n = 1; n <= 3; n++) for (const d of D) for (const e of D) if (d < e && n < d) num.push([n + "/" + d, n + "/" + e]);
  // A fixed sample, either order (the bigger on the left or the right).
  let s = 6203;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = (list, k, seed) => sample(list, k, seed).map(([x, y]) => (r() < 0.5 ? [x, y] : [y, x]));
  // Equal: equal fractions from the level before, so = is the answer now and then.
  const eq = [["2/4", "1/2"], ["1/3", "2/6"], ["3/4", "6/8"], ["4/6", "2/3"]];
  return (fcCache = pick(den, 10, 8807).concat(pick(num, 10, 9901), eq).map(([x, y]) => fracCompareFact(x, y)));
}

/* ---------- two-step problems with a letter (3.RA.D.9, a priority standard) ----------
   The guide's "Write and solve two-step problems involving variables using any of the four
   operations", after its multiplication and division topics ("Solve Two-Step Word Problems Using
   the Four Operations"). Two steps within 100, × and ÷ within the tables, the unknown a letter, n:
   - an equation, n on either side: "4 × 6 + 5 = n", "n = 30 − 3 × 7", "n = 36 ÷ 4 + 8",
     "n = 45 + 27 − 19". The × or ÷ is the first step wherever it is (no parentheses), else left
     to right;
   - a short story problem, read aloud (the screen shows it too): "A knight has 3 bags of 8 gems.
     She spends 5. How many gems are left?", answered "n = □".
   Keys (the problem as written, - for −): "E4×6+5=n" (n on the right), "En=30-3×7" (n on the
   left), "Esgems:3×8-5" (story "gems" with its numbers). 4th grade's (fourth.js exprFact) never
   end "=n" or start "n=" or "s", so the two never meet. A fact: { op: "E", grade3: true, a, o1, b,
   o2, c, step1: [x, op, y], first, step2: [x, op, y], ans, expr, eq, at, story, q, parts, key }. */
const SIGN3 = { "+": "+", "-": "−", "×": "×", "÷": "÷" };
const apply3 = (a, op, b) => ({ "+": a + b, "-": a - b, "×": a * b, "÷": a / b })[op];
const strong = (op) => op === "×" || op === "÷";
// The stories (dungeon things, as the charts use): the text with {a} {b} {c} (capitalized, {A},
// to start a sentence), its operations, and what's said after a miss. Each read in about 6 s.
export const STORIES = {
  gems: { ops: "×-", text: "A knight has {a} bags of {b} gems. She spends {c}. How many gems are left?", answer: "{N} gems are left.", unit: "gems" },
  potions: { ops: "×+", text: "{A} shelves hold {b} potions each. {C} more are on the floor. How many potions in all?", answer: "{N} potions in all.", unit: "potions" },
  bats: { ops: "÷+", text: "{A} bats hang in {b} equal rows. {C} more join each row. How many bats in a row now?", answer: "{N} bats in a row now.", unit: "bats" },
  keys: { ops: "÷-", text: "{A} keys are shared equally in {b} chests. A troll takes {c} from one. How many are left in it?", answer: "{N} keys are left in it.", unit: "keys" },
  coins: { ops: "+×", text: "Sam has {a} coins. He finds {b} piles of {c} coins. How many coins now?", answer: "Sam has {n} coins now.", unit: "coins" },
  torches: { ops: "-×", text: "A dragon has {a} torches. It gives {b} friends {c} torches each. How many are left?", answer: "{N} torches are left.", unit: "torches" },
  slimes: { ops: "+-", text: "{A} slimes are in a cave. {B} more ooze in, then {c} ooze out. How many are left?", answer: "{N} slimes are left.", unit: "slimes" }
};
// Parsed: [a, o1, b, o2, c] from "30-3×7".
const parse3 = (t) => { const m = /^(\d+)([+\-×÷])(\d+)([+\-×÷])(\d+)$/.exec(t); return m && [+m[1], m[2], +m[3], m[4], +m[5]]; };
// The two steps of a, o1, b, o2, c: the × or ÷ first, wherever it is; else left to right.
function steps3(a, o1, b, o2, c) {
  const right = strong(o2) && !strong(o1);
  const step1 = right ? [b, o2, c] : [a, o1, b], first = apply3(...step1);
  const step2 = right ? [a, o1, first] : [first, o2, c];
  return { step1, first, step2, ans: apply3(...step2) };
}
export const isTwoStep = (key) => { const k = String(key), t = k.slice(1); return k[0] === "E" && (t.startsWith("n=") || t.endsWith("=n") || /^s[a-z]+:/.test(t)); };
export function twoStepFact(key) {
  const t = key.slice(1);
  let story = null, at = "r", body;
  if (t[0] === "s") [story, body] = t.slice(1).split(":");
  else if (t.startsWith("n=")) { at = "l"; body = t.slice(2); }
  else body = t.slice(0, -2);
  const [a, o1, b, o2, c] = parse3(body);
  const expr = `${a} ${SIGN3[o1]} ${b} ${SIGN3[o2]} ${c}`, eq = at === "l" ? `n = ${expr}` : `${expr} = n`;
  const f = Object.assign({ op: "E", grade3: true, a, o1, b, o2, c }, steps3(a, o1, b, o2, c), { expr, eq, at, story, q: eq, key });
  // A story shows over its line, "n = □"; the Oops card and the progress page show the equation it
  // makes (q). An equation is its own line with the n itself the answer box ("4 × 6 + 5 = [n]",
  // `blankAs`: the box shows n until a digit is typed). Until 2026-12-31 it was "4 × 6 + 5 = n,
  // n = □", which named the answer n and then asked for it (the user: the letter did nothing).
  if (story) { f.text = fill3(STORIES[story].text, f); f.parts = ["n = ", null]; }
  else { f.parts = at === "l" ? [null, " = " + expr] : [expr + " = ", null]; f.blankAs = "n"; }
  return f;
}
// A template filled: digits on screen, words (spoken) for the voice; {A} starts a sentence.
function fill3(tpl, f, words) {
  const v = { a: f.a, b: f.b, c: f.c, n: f.ans };
  return tpl.replace(/\{([a-zA-Z])\}/g, (_, k) => {
    const n = v[k.toLowerCase()];
    if (!words) return String(n);
    const w = words(n);
    return k !== k.toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w;
  });
}
const OPW3 = { "+": "plus", "-": "minus", "×": "times", "÷": "divided by" };
// "Four times six plus five equals n. What is n?", "n equals thirty minus three times seven. What
// is n?", or the story, read whole.
export function spokenTwoStep(f, spoken) {
  if (f.story) return fill3(STORIES[f.story].text, f, spoken);
  const e = `${spoken(f.a)} ${OPW3[f.o1]} ${spoken(f.b)} ${OPW3[f.o2]} ${spoken(f.c)}`;
  return f.at === "l" ? `n equals ${e}. What is n?` : `${e[0].toUpperCase() + e.slice(1)} equals n. What is n?`;
}
// After a miss: "n is twenty-nine.", or the story's answer, "Nineteen gems are left."
export function spokenTwoStepAnswer(f, spoken) {
  return f.story ? fill3(STORIES[f.story].answer, f, spoken) : `n is ${spoken(f.ans)}.`;
}
let twoCache = null;
export function twoStepFacts() {
  if (twoCache) return twoCache;
  let s = 3907;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, d = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const keys = [], seen = new Set();
  // Within 100, a whole answer of 2 or more, never the first step's (there's a step to take), and
  // none of the numbers shown.
  const ok = (body) => {
    const [a, o1, b, o2, c] = parse3(body), x = steps3(a, o1, b, o2, c);
    return Number.isInteger(x.first) && Number.isInteger(x.ans) && x.ans >= 2 && x.ans <= 100 && x.first <= 100 && x.ans !== x.first && ![a, b, c].includes(x.ans);
  };
  const add = (k, body) => { if (seen.has(k) || !ok(body)) return false; seen.add(k); keys.push(k); return true; };
  const times = (count, make) => { for (let k = 0, tries = 0; k < count && tries < 999; tries++) if (make()) k++; };
  // Equations (24): × then + or −, ÷ then + or −, and n on the left: a number + or − a product,
  // and + then −.
  times(4, () => { const body = `${d(2, 9)}×${d(3, 9)}+${d(2, 19)}`; return add(`E${body}=n`, body); });
  times(4, () => { const a = d(3, 9), b = d(3, 9), body = `${a}×${b}-${d(2, Math.min(19, a * b - 3))}`; return add(`E${body}=n`, body); });
  times(4, () => { const b = d(2, 9), body = `${b * d(3, 9)}÷${b}+${d(2, 12)}`; return add(r() < 0.5 ? `En=${body}` : `E${body}=n`, body); });
  times(3, () => { const b = d(2, 9), q = d(4, 10), body = `${b * q}÷${b}-${d(1, q - 2)}`; return add(`E${body}=n`, body); });
  times(3, () => { const a = d(3, 9), b = d(3, 9), body = `${d(a * b + 2, Math.max(a * b + 2, 60))}-${a}×${b}`; return add(`En=${body}`, body); });
  times(3, () => { const body = `${d(5, 40)}+${d(2, 6)}×${d(3, 9)}`; return add(`En=${body}`, body); });
  times(3, () => { const a = d(15, 60), b = d(11, 39), body = `${a}+${b}-${d(5, Math.min(a + b - 5, 49))}`; return add(`En=${body}`, body); });
  // Stories (14): two of each.
  const tell = (id, make) => times(2, () => { const body = make(); return add(`Es${id}:${body}`, body); });
  tell("gems", () => { const a = d(3, 6), b = d(4, 9); return `${a}×${b}-${d(3, Math.min(15, a * b - 3))}`; });
  tell("potions", () => `${d(3, 6)}×${d(4, 8)}+${d(3, 12)}`);
  tell("bats", () => { const b = d(3, 6); return `${b * d(4, 8)}÷${b}+${d(2, 6)}`; });
  tell("keys", () => { const b = d(3, 6), q = d(5, 9); return `${b * q}÷${b}-${d(2, q - 2)}`; });
  tell("coins", () => `${d(6, 25)}+${d(3, 5)}×${d(4, 9)}`);
  tell("torches", () => { const b = d(3, 5), c = d(3, 6); return `${d(b * c + 4, 50)}-${b}×${c}`; });
  tell("slimes", () => { const a = d(12, 40), b = d(6, 20); return `${a}+${b}-${d(4, Math.min(a + b - 4, 30))}`; });
  return (twoCache = keys.map((k) => Object.assign(twoStepFact(k), { set: k[1] === "s" ? "story3" : "steps3" })));
}
