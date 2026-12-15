// 5th grade (DESIGN.md §4.7, the Parenthesis Pyramid): the school's 5th grade guide, in its order.
// Chapter 1 here: volume (counting unit cubes, layers, the formulas, a missing edge), place value to
// billions and thousandths (number names, expanded form, ten times as much) and fractions and
// decimals (3/4 = 0.75, 0.6 = 3/5, 3/4 ○ 0.7). Fixed samples with stable keys, as fourth.js has, so
// 70% of a level can be learned and every problem is recorded. Decimals are typed with the . key and
// fractions typed whole (keypads.js: p.dec, p.frac with two slots). A decimal or a fraction hits
// for its value × 100 (DESIGN.md §4.7), a big whole number for its millions or thousands (as
// Chompers bites off a million's thousands), the Super Charge evening the scale. No DOM: runs in
// Node for the tests; app.js draws volumeSvg.
import { spoken } from "./problems.js";
import { commas, UNITS as CONV } from "./fourth.js";
import { isEvery, SIDES, article } from "./shapes.js";

const cap = (t) => t[0].toUpperCase() + t.slice(1);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// A decimal without floating-point dust (0.1 + 0.2), to the thousandths.
const r3 = (n) => Math.round(n * 1000) / 1000;
const tag = (f, set) => Object.assign(f, { set });
// What a problem hits for: a decimal or fraction its value × 100, a whole number itself, a big
// one its thousands (from 10,000) or its millions (from ten million). At least 1.
export function hitOf(n) {
  if (!Number.isInteger(n)) return Math.max(1, Math.round(n * 100));
  if (n >= 1e7) return Math.max(1, Math.floor(n / 1e6));
  if (n >= 1e4) return Math.max(1, Math.floor(n / 1000));
  return Math.max(1, n);
}

/* ---------- number names (5.NBT.A.3: "read, write and compare decimals to the thousandths") ---------- */
// "two billion, four hundred fifty thousand", as the guide writes number names: a comma after
// each period.
export function wholeName(n) {
  if (n < 1000) return spoken(n);
  const out = [];
  for (const [p, name] of [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"]]) {
    const k = Math.floor(n / p) % 1000;
    if (k) out.push(spoken(k) + " " + name);
  }
  if (n % 1000) out.push(spoken(n % 1000));
  return out.join(", ");
}
const PLACE_NAME = ["tenth", "hundredth", "thousandth"];
// "four and twenty-five thousandths", "thirty-six hundredths", "seven tenths": the decimal part
// named by its last place.
export function decName(t) {
  const [w, f] = String(t).split(".");
  if (!f) return wholeName(Number(w));
  const n = Number(f), unit = PLACE_NAME[f.length - 1] + (n === 1 ? "" : "s"), part = spoken(n) + " " + unit;
  return Number(w) ? wholeName(Number(w)) + " and " + part : part;
}
// A number's name, whole or decimal.
export const numName = (n) => decName(String(n));
// A fraction's name, with the denominators 5th grade uses: "nine twentieths", "three twenty-fifths".
const UNITS = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 5: ["fifth", "fifths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"],
  10: ["tenth", "tenths"], 12: ["twelfth", "twelfths"], 20: ["twentieth", "twentieths"], 25: ["twenty-fifth", "twenty-fifths"], 50: ["fiftieth", "fiftieths"],
  15: ["fifteenth", "fifteenths"], 24: ["twenty-fourth", "twenty-fourths"],
  100: ["hundredth", "hundredths"], 1000: ["thousandth", "thousandths"] };
export const fracName = (n, d) => spoken(n) + " " + UNITS[d][n === 1 ? 0 : 1];
const fracNameOf = (t) => { const [n, d] = t.split("/").map(Number); return fracName(n, d); };
// A side of a comparison, named: "3/4" or "0.7".
const sideName = (t) => (t.includes("/") ? fracNameOf(t) : decName(t));
const valueOf = (t) => (t.includes("/") ? t.split("/").map(Number).reduce((a, b) => a / b) : Number(t));

/* ---------- volume (5.GM.B.4–5) ---------- */
// Keys:
//   "Vc3,2,2"  count a box's unit cubes (3 long, 2 deep, 2 high), every cube drawn;
//   "Vl4,3,5"  layers: the bottom layer 4 by 3 and 5 layers (the guide's "layers" way);
//   "Vf6,4,3:cm" the formula: only the box's edges, labeled with their lengths;
//   "Vb24,5:ft" V = B × h: the base's area and the height;
//   "Vm60,5,3:in" a missing edge: the volume, and two edges.
export function volFact(key) {
  const [body, unit = ""] = key.slice(2).split(":"), kind = key[1], n = body.split(",").map(Number);
  const f = { op: "V", kind, key, unit };
  if (kind === "b") Object.assign(f, { base: n[0], h: n[1], ans: n[0] * n[1] });
  else if (kind === "m") Object.assign(f, { vol: n[0], l: n[1], w: n[2], ans: n[0] / (n[1] * n[2]) });
  else Object.assign(f, { l: n[0], w: n[1], h: n[2], ans: n[0] * n[1] * n[2] });
  const cubic = unit ? `cubic ${unit}` : "cubes";
  f.q = kind === "c" ? "Unit cubes = □" : kind === "m" ? `${f.l} × ${f.w} × □ = ${f.vol}` : `V = □ ${cubic}`;
  f.line = kind === "c" ? ["Unit cubes = ", null] : kind === "m" ? [`${f.l} × ${f.w} × `, null, ` = ${f.vol}`] : ["V = ", null, " " + (kind === "l" ? "cubes" : cubic)];
  return f;
}
const VOL = {
  cubes: [[2, 2, 2], [3, 2, 2], [3, 2, 1], [4, 2, 2], [3, 3, 2], [2, 2, 3], [4, 3, 1], [3, 2, 3], [4, 2, 3], [3, 3, 3], [5, 2, 2], [4, 3, 2]],
  layers: [[4, 3, 5], [5, 2, 4], [3, 3, 6], [6, 2, 3], [4, 4, 3], [5, 3, 4], [6, 3, 2], [3, 2, 7], [5, 4, 3], [6, 4, 2]],
  formula: [[6, 4, 3], [8, 2, 5], [7, 3, 4], [5, 5, 4], [9, 2, 3], [10, 4, 2], [6, 6, 3], [8, 5, 2], [7, 4, 5], [12, 3, 2], [9, 5, 4], [10, 6, 3]],
  base: [[24, 5], [18, 4], [30, 3], [16, 6], [36, 2], [20, 7], [12, 9], [45, 2]],
  missing: [[60, 5, 3], [72, 4, 6], [48, 4, 2], [90, 5, 6], [84, 7, 3], [100, 5, 4], [96, 8, 2], [70, 7, 2]]
};
const UNIT_CYCLE = ["cm", "in", "ft", "m"];
let volCache = null;
export function volumeFacts() {
  if (volCache) return volCache;
  const out = [];
  VOL.cubes.forEach((d) => out.push(tag(volFact("Vc" + d.join(",")), "volcubes")));
  VOL.layers.forEach((d) => out.push(tag(volFact("Vl" + d.join(",")), "volcubes")));
  VOL.formula.forEach((d, i) => out.push(tag(volFact("Vf" + d.join(",") + ":" + UNIT_CYCLE[i % 4]), "volformula")));
  VOL.base.forEach((d, i) => out.push(tag(volFact("Vb" + d.join(",") + ":" + UNIT_CYCLE[(i + 1) % 4]), "volformula")));
  VOL.missing.forEach((d, i) => out.push(tag(volFact("Vm" + d.join(",") + ":" + UNIT_CYCLE[(i + 2) % 4]), "volformula")));
  return (volCache = out);
}
const UNIT_WORD = { cm: ["centimeter", "centimeters"], in: ["inch", "inches"], ft: ["foot", "feet"], m: ["meter", "meters"] };
const cubicWords = (n, u) => `${spoken(n)} cubic ${UNIT_WORD[u][1]}`;

// The box, in an oblique drawing: its front (l by h), its top (l by w) and its right side (w by h).
// Counting kinds ("c", "l") show every cube; the bottom layer shaded coral with the hint, or on
// "l" from the start with its edges labeled. The formula kinds show only the edges, labeled; "b"
// the base shaded with its area; "m" a "?" on the missing edge. o: { hint, worked }.
const INK = "#0c171c", FRONT = "#e8b44c", TOP = "#ffd77a", SIDE = "#b9822e", LAYER = "#ff8a6e", LAYER_TOP = "#ffb3a0", LAYER_SIDE = "#d8634c", BLANKF = "#2a4f5b";
export function volumeSvg(p, { hint = false } = {}) {
  const dims = p.kind === "b" ? [p.base >= 30 ? 6 : 4, p.base >= 30 ? Math.round(p.base / 6) || 1 : Math.max(1, Math.round(p.base / 4)), p.h] : p.kind === "m" ? [p.l, p.w, Math.round(p.ans)] : [p.l, p.w, p.h];
  const [L, Wd, H] = dims, unit = Math.min(30, 170 / (L + Wd * 0.55), 120 / (H + Wd * 0.45));
  const dx = 0.55 * unit, dy = 0.45 * unit, ox = 26, oy = 16 + Wd * dy + H * unit;
  const P = (x, y, z) => [ox + x * unit + y * dx, oy - z * unit - y * dy];
  const pt = (a) => a.map((v) => Math.round(v * 10) / 10).join(" ");
  const poly = (pts, fill, sw = 2) => `<path d="M${pts.map(pt).join(" L")}Z" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const line = (a, b, op = 0.55) => `<path d="M${pt(a)} L${pt(b)}" stroke="${INK}" stroke-width="1.1" opacity="${op}"/>`;
  const cubes = p.kind === "c" || p.kind === "l", layer = p.kind === "l" || (p.kind === "c" && hint), shadeBase = p.kind === "b";
  let s = "";
  // Faces, back to front: top, right side, front. With a layer shaded, its band on the front and side.
  s += poly([P(0, 0, H), P(L, 0, H), P(L, Wd, H), P(0, Wd, H)], H === 1 && layer ? LAYER_TOP : TOP);
  s += poly([P(L, 0, 0), P(L, Wd, 0), P(L, Wd, H), P(L, 0, H)], SIDE);
  s += poly([P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H)], FRONT);
  if (layer) {
    s += poly([P(L, 0, 0), P(L, Wd, 0), P(L, Wd, 1), P(L, 0, 1)], LAYER_SIDE, 1.5);
    s += poly([P(0, 0, 0), P(L, 0, 0), P(L, 0, 1), P(0, 0, 1)], LAYER, 1.5);
  }
  if (shadeBase) s += `<path d="M${pt(P(0, 0, 0))} L${pt(P(L, 0, 0))} L${pt(P(L, Wd, 0))}" fill="none" stroke="${LAYER}" stroke-width="3.5" stroke-dasharray="5 3"/>`;
  if (cubes) {
    for (let x = 1; x < L; x++) { s += line(P(x, 0, 0), P(x, 0, H)) + line(P(x, 0, H), P(x, Wd, H)); }
    for (let z = 1; z < H; z++) { s += line(P(0, 0, z), P(L, 0, z)) + line(P(L, 0, z), P(L, Wd, z)); }
    for (let y = 1; y < Wd; y++) { s += line(P(0, y, H), P(L, y, H)) + line(P(L, y, 0), P(L, y, H)); }
  }
  // The outline again over the cube lines.
  s += `<path d="M${pt(P(0, 0, 0))} L${pt(P(L, 0, 0))} L${pt(P(L, Wd, 0))} L${pt(P(L, Wd, H))} L${pt(P(0, Wd, H))} L${pt(P(0, 0, H))}Z M${pt(P(0, 0, H))} L${pt(P(L, 0, H))} L${pt(P(L, Wd, H))} M${pt(P(L, 0, H))} L${pt(P(L, 0, 0))}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const label = (x, y, t, anchor = "middle", color = "#f3efe4") => `<text x="${Math.round(x)}" y="${Math.round(y)}" text-anchor="${anchor}" font-family="Bungee, sans-serif" font-size="13" fill="${color}" stroke="${INK}" stroke-width="3" paint-order="stroke">${t}</text>`;
  const u = p.unit ? " " + p.unit : "";
  const [fx, fy] = P(L / 2, 0, 0), [sx, sy] = P(L, Wd / 2, 0), [hx, hy] = P(L, Wd, H / 2);
  if (p.kind === "l") s += label(fx, fy + 17, L) + label(sx + 10, sy + 12, Wd, "start") + label(hx + 8, hy + 4, `${H} layers`, "start");
  if (p.kind === "f") s += label(fx, fy + 17, L + u) + label(sx + 10, sy + 12, Wd + u, "start") + label(hx + 8, hy + 4, H + u, "start");
  if (p.kind === "b") { const [bx, by] = P(L / 2, Wd / 2, 0); s += label(bx, by + 30, `B = ${p.base} sq${u}`, "middle", "#ffb3a0") + label(hx + 8, hy + 4, `h = ${p.h}${u}`, "start"); }
  if (p.kind === "m") s += label(fx, fy + 17, p.l + u) + label(sx + 10, sy + 12, p.w + u, "start") + label(hx + 8, hy + 4, "?", "start", "#ffc93c");
  const [, top] = P(0, Wd, H), w = Math.round(P(L, Wd, 0)[0] + (p.kind === "l" || p.kind === "b" || p.kind === "f" || p.kind === "m" ? 78 : 14)), h = Math.round(oy + 34 - Math.min(0, top));
  const aria = p.kind === "c" ? `A box of unit cubes, ${L} long, ${Wd} deep and ${H} high` : p.kind === "l" ? `A box of cubes: a bottom layer ${L} by ${Wd}, ${H} layers` : p.kind === "b" ? `A box: its base ${p.base} square ${p.unit}, its height ${p.h} ${p.unit}` : p.kind === "m" ? `A box ${p.l} by ${p.w} by an edge to find` : `A box ${L} by ${Wd} by ${H} ${p.unit}`;
  return `<svg class="volume" viewBox="0 0 ${w} ${h}" role="img" aria-label="${aria}">${s}</svg>`;
}

/* ---------- place value to billions and thousandths (5.NBT.A.1–3) ---------- */
// Keys:
//   "Nw4.025"      a number name ("four and twenty-five thousandths"), typed in standard form;
//   "Ne35.072,2"   expanded form with one part hidden (35.072 = 30 + 5 + □ + 0.002: the part at 2);
//   "Nt0.4,0.04"   the 4 in 0.4 is □ times the 4 in 0.04 (5.NBT.A.2: each place is ten times the next).
// The parts of a number, biggest first, zeros left out: 35.072 → [30, 5, 0.07, 0.002].
export function partsOf(t) {
  const [w, f = ""] = String(t).split("."), out = [];
  [...w].forEach((c, i) => { if (c !== "0") out.push(Number(c) * 10 ** (w.length - 1 - i)); });
  [...f].forEach((c, i) => { if (c !== "0") out.push(r3(Number(c) / 10 ** (i + 1))); });
  return out;
}
// A part's place name: 300000 → "hundred thousands", 0.07 → "hundredths".
const PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions", "billions"];
export function placeOf(v) {
  if (v < 1) return ["tenths", "hundredths", "thousandths"][Math.round(-Math.log10(v / Number(String(v).replace(/0\.0*/, "")[0]))) - 1];
  return PLACES[String(Math.round(v)).length - 1];
}
// A number on screen: commas in the whole part from 10,000, the decimal as written.
export const shown = (t) => { const [w, f] = String(t).split("."); return commas(Number(w)) + (f != null ? "." + f : ""); };
export function pvFact(key) {
  const kind = key[1], body = key.slice(2);
  if ("pxdm".includes(kind)) return pow10Fact(key);
  if (kind === "w") {
    const ans = Number(body), dec = body.includes(".");
    return { op: "N", kind, key, text: decName(body), num: body, ans, dec, hit: hitOf(ans), q: decName(body) + " = □", story: true, parts: ["= ", null] };
  }
  if (kind === "e") {
    const [num, at] = body.split(","), parts = partsOf(num), i = Number(at), ans = parts[i];
    const line = parts.map((v, j) => (j === i ? "□" : shown(v)));
    return { op: "N", kind, key, num, at: i, terms: parts, ans, dec: !Number.isInteger(ans), hit: hitOf(ans), q: `${shown(num)} = ${line.join(" + ")}`,
      parts: [`${shown(num)} = ${line.slice(0, i).map((x) => x + " + ").join("")}`, null, line.slice(i + 1).map((x) => " + " + x).join("")] };
  }
  const [a, b] = body.split(","), digit = a.replace(/[0.]/g, "")[0], ans = Math.round(Number(a) / Number(b));
  return { op: "N", kind: "t", key, a, b, digit, ans, q: `The ${digit} in ${a} is □ times the ${digit} in ${b}`, story: true, text: `The ${digit} in ${shown(a)} is how many times the ${digit} in ${shown(b)}?`, parts: [null, " times"] };
}
const NAMES = ["3040000", "2000450000", "15600000", "908000012", "6030500", "40000700", "4.025", "0.36", "12.7", "3.408", "0.009", "20.05", "7.31", "0.602"];
const EXPANDED = [["35.072", 2], ["4.38", 1], ["206.5", 2], ["0.913", 2], ["7.046", 2], ["52.18", 0], ["4306200", 1], ["80.27", 1], ["1.904", 2], ["630.05", 1]];
const TIMES = [["0.4", "0.04"], ["0.6", "0.006"], ["3", "0.3"], ["70", "0.7"], ["500", "5"], ["0.2", "0.002"], ["8", "0.008"], ["60", "6"]];
let pvCache = null;
export function placeFacts5() {
  if (pvCache) return pvCache;
  return (pvCache = NAMES.map((n) => tag(pvFact("Nw" + n), "pv5"))
    .concat(EXPANDED.map(([n, i]) => tag(pvFact("Ne" + n + "," + i), "pv5")), TIMES.map(([a, b]) => tag(pvFact("Nt" + a + "," + b), "pv5"))));
}

/* ---------- fractions and decimals (5.NF.A: "convert between fractions and decimals") ---------- */
// Keys:
//   "Qd3/4"     3/4 = □, typed as a decimal (0.75); denominators that divide 100;
//   "Qf0.6"     0.6 = □/□, a fraction typed whole (any equivalent counts; the Oops card shows 3/5);
//   "○3/4,0.7"  compare a fraction with a decimal (< = >), as written; a comparison key, so
//               balance.js sends it here.
export const isFracDec = (key) => /^○(\d+\/\d+,\d*\.\d+|\d*\.\d+,\d+\/\d+)$/.test(String(key));
export function cmpFact(l, r) {
  const a = valueOf(l), b = valueOf(r), sym = Math.abs(a - b) < 1e-9 ? "=" : a < b ? "<" : ">";
  return { op: "○", l, r, sym, fd: true, frac: true, ans: hitOf(Math.max(a, b)), q: `${l} □ ${r}`, key: `○${l},${r}` };
}
export const cmpFactOf = (key) => { const [l, r] = key.slice(1).split(","); return cmpFact(l, r); };
export function fdFact(key) {
  if (key[0] === "○") return cmpFactOf(key);
  const kind = key[1], body = key.slice(2);
  if (kind === "r") return roundFact5(key);
  if (kind === "d") {
    const [n, d] = body.split("/").map(Number), ans = r3(n / d);
    return { op: "Q", kind, key, n, d, ans, dec: true, hit: hitOf(ans), q: `${n}/${d} = □`, parts: [`${n}/${d} = `, null] };
  }
  const places = body.split(".")[1].length, den = 10 ** places, num = Math.round(Number(body) * den), g = gcd(num, den);
  return { op: "Q", kind: "f", key, dec: false, num: body, frac: { n: num, d: den }, slots: [num / g, den / g], slotNames: ["Top", "Bottom"], slotMax: [3, 4], slotSay: "nowDenominator",
    ans: `${num / g}/${den / g}`, hit: hitOf(Number(body)), q: `${body} = □/□` };
}
const TO_DEC = [[3, 4], [1, 2], [2, 5], [7, 10], [1, 4], [3, 5], [9, 20], [3, 25], [1, 50], [17, 20], [4, 5], [11, 25]];
const TO_FRAC = ["0.6", "0.25", "0.8", "0.75", "0.4", "0.05", "0.12", "0.9", "0.35", "0.5"];
const COMPARE = [["3/4", "0.7"], ["0.4", "2/5"], ["1/2", "0.45"], ["0.3", "1/4"], ["4/5", "0.85"], ["0.6", "3/5"], ["7/10", "0.07"], ["0.25", "1/5"], ["9/20", "0.5"], ["0.12", "3/25"]];
let fdCache = null;
export function fracDecFacts() {
  if (fdCache) return fdCache;
  return (fdCache = TO_DEC.map(([n, d]) => tag(fdFact(`Qd${n}/${d}`), "fracdec"))
    .concat(TO_FRAC.map((t) => tag(fdFact("Qf" + t), "fracdec")), COMPARE.map(([l, r]) => tag(cmpFact(l, r), "fracdec"))));
}

/* ---------- chapter 2: decimals compared and rounded, powers of 10, decimal and fraction sums ---------- */
// What a fraction hits for: its value × 100, whole or not (1/4 + 3/4 hits for 100). Every other
// answer hits as chapter 1's do (hitOf: a decimal its hundredths, a whole number itself).
const hitD = (n) => Math.max(1, Math.round(n * 100));
const thou = (t) => Math.round(Number(t) * 1000);

// Comparing decimals to the thousandths (5.NBT.A.3b): "○0.305,0.35", < = >, as written. Pairs
// built on "longer isn't bigger" (the guide's own always, sometimes, never). A key with a
// thousandths side or a whole part is 5th grade's; 4th grade's (○0.5,0.45) are tenths and
// hundredths under 1, so none moves. balance.js sends these here.
export const isDec5 = (key) => {
  const m = /^○(\d*\.\d+),(\d*\.\d+)$/.exec(String(key));
  return !!m && [m[1], m[2]].some((t) => t.split(".")[1].length === 3 || Number(t.split(".")[0]) >= 1);
};
export function decCmp5(l, r) {
  const a = thou(l), b = thou(r), sym = a < b ? "<" : a > b ? ">" : "=";
  return { op: "○", l, r, sym, d5: true, ans: hitOf(Math.max(a, b) / 1000), q: `${l} □ ${r}`, key: `○${l},${r}` };
}
export const decCmp5Of = (key) => { const [l, r] = key.slice(1).split(","); return decCmp5(l, r); };
const CMP5 = [["0.305", "0.35"], ["4.68", "4.7"], ["2.09", "2.1"], ["0.5", "0.500"], ["3.142", "3.14"], ["7.08", "7.008"],
  ["0.62", "0.618"], ["12.4", "12.40"], ["5.01", "5.1"], ["0.9", "0.899"], ["8.375", "8.38"], ["1.25", "1.205"]];

// Rounding decimals (5.NBT.A.4), and big numbers to any place: "Qr4.68,0.1" (4.68 ≈ □, to the
// nearest tenth). Halfway rounds up, as in the Tower.
export const PLACE_TO = { "0.01": "hundredth", "0.1": "tenth", "1": "whole number", "1000000": "million", "1000000000": "billion" };
function roundFact5(key) {
  const [n, to] = key.slice(2).split(","), u = thou(to), ans = (Math.floor((thou(n) + u / 2) / u) * u) / 1000, dec = Number(to) < 1;
  return { op: "Q", kind: "r", key, num: n, to, place: PLACE_TO[to], ans, dec, hit: hitOf(ans), q: `${shown(n)} ≈ □`,
    parts: [`${shown(n)} ≈ `, null], under: `nearest ${PLACE_TO[to]}` };
}
const ROUND5 = [["4.68", "0.1"], ["2.349", "0.01"], ["7.5", "1"], ["0.462", "0.1"], ["13.05", "0.1"], ["5.996", "0.01"],
  ["0.735", "0.01"], ["9.81", "1"], ["6.274", "0.1"], ["3.15", "0.1"], ["2738000000", "1000000000"], ["46581000", "1000000"]];

// Powers of 10 (5.NBT.A.2): "Np3" 10³ = □; "Nx3.2,2" 3.2 × 10² = □; "Nd450,2" 450 ÷ 10² = □;
// "Nm5:m:cm" 5 m = □ cm (metric units, each a power of 10). Shown with a raised exponent (the
// line's "10^3" is drawn as one, app.js partsHTML); decimals typed with the . key.
export const SUP = { 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶" };
export const METRIC = { m: { cm: 100, mm: 1000 }, km: { m: 1000 }, cm: { m: 0.01, mm: 10 }, mm: { cm: 0.1 }, kg: { g: 1000 }, g: { kg: 0.001 }, L: { mL: 1000 }, mL: { L: 0.001 } };
export const METRIC_WORD = { m: "meters", cm: "centimeters", mm: "millimeters", km: "kilometers", g: "grams", kg: "kilograms", L: "liters", mL: "milliliters" };
function pow10Fact(key) {
  const kind = key[1], body = key.slice(2);
  if (kind === "p") { const e = Number(body), ans = 10 ** e; return { op: "N", kind, key, e, ans, dec: false, hit: hitOf(ans), q: `10${SUP[e]} = □`, parts: [`10^${e} = `, null] }; }
  if (kind === "m") {
    const [n, from, to] = body.split(":"), per = METRIC[from][to], ans = r3(Number(n) * per);
    return { op: "N", kind, key, num: n, from, to, per, ans, dec: true, units: true, hit: hitOf(ans), q: `${n} ${from} = □ ${to}`, parts: [`${n} ${from} = `, null, ` ${to}`] };
  }
  const [n, e0] = body.split(","), e = Number(e0), times = kind === "x", ans = r3(times ? Number(n) * 10 ** e : Number(n) / 10 ** e), sign = times ? "×" : "÷";
  return { op: "N", kind, key, num: n, e, ans, dec: true, hit: hitOf(ans), q: `${shown(n)} ${sign} 10${SUP[e]} = □`, parts: [`${shown(n)} ${sign} 10^${e} = `, null] };
}
const POW = [1, 2, 3, 4, 5, 6];
const TIMES10 = [["3.2", 2], ["0.45", 1], ["7", 3], ["0.06", 2], ["1.25", 3], ["48", 2], ["0.8", 1], ["2.06", 2]];
const DIV10 = [["450", 2], ["36", 1], ["7", 2], ["2500", 3], ["93", 1], ["604", 2]];
const METRIC_SAMPLES = ["5:m:cm", "3.5:kg:g", "250:cm:m", "2:L:mL", "4500:g:kg", "1.2:km:m", "60:mm:cm", "750:mL:L"];

// Adding and subtracting decimals (5.NBT.B.7): "Ae3.98+2.1" estimated first, in whole numbers
// (3.98 + 2.1 is about 4 + 2); then "As3.45+2.8", "As10-3.07", to the hundredths (one to the
// thousandths), typed with the . key.
export function decOpFact(key) {
  const kind = key[1], m = key.slice(2).match(/^([\d.]+)([+-])([\d.]+)$/), a = m[1], b = m[3], sub = m[2] === "-", sign = sub ? "−" : "+";
  const exact = r3(sub ? Number(a) - Number(b) : Number(a) + Number(b)), qt = `${a} ${sign} ${b}`;
  if (kind === "e") {
    const ra = Math.round(Number(a)), rb = Math.round(Number(b)), ans = sub ? ra - rb : ra + rb;
    return { op: "A", kind, key, a, b, sub, ra, rb, exact, ans, dec: false, hit: hitOf(ans), q: `${qt} ≈ □`, parts: [`${qt} ≈ `, null], under: "about, in whole numbers" };
  }
  return { op: "A", kind: "s", key, a, b, sub, ans: exact, dec: true, hit: hitOf(exact), q: `${qt} = □`, parts: [`${qt} = `, null] };
}
const ESTIMATE = ["3.98+2.1", "7.2-2.95", "5.09+3.8", "12.6-4.3", "1.95+6.48", "9.7-0.92"];
const DECSUMS = ["3.45+2.8", "0.6+0.75", "12.5+3.68", "4.09+2.3", "7.25+1.75", "1.36+0.8", "2.408+1.3",
  "10-3.07", "5.6-2.35", "8.2-0.75", "4-1.6", "6.05-2.8", "3.5-1.25", "9.04-3.6"];

// Adding and subtracting unlike fractions (5.NF.B.6, ★): "Se1/2+3/4" bigger or smaller than 1?
// (the Bigger, Smaller and Same keys); "Sg1/2+1/4" with the common bottom given, □/4; "Su1/2+1/3"
// both typed, □/□ (any equivalent); "Sm2 1/2+1 1/3" mixed numbers, the whole and the top over the
// common bottom given (□ □/6). Never borrowing a whole, and the fraction parts make less than 1.
const lcm = (a, b) => (a * b) / gcd(a, b);
const readF = (t) => { const m = t.trim().match(/^(?:(\d+) )?(\d+)\/(\d+)$/); return { w: Number(m[1] || 0), n: Number(m[2]), d: Number(m[3]), t: t.trim() }; };
export function fracSumFact(key) {
  const kind = key[1], m = key.slice(2).match(/^(.+?)([+-])(.+)$/), L = readF(m[1]), R = readF(m[3]), sub = m[2] === "-";
  const D = lcm(L.d, R.d), lt = (L.w * L.d + L.n) * (D / L.d), rt = (R.w * R.d + R.n) * (D / R.d), T = sub ? lt - rt : lt + rt;
  const qt = `${L.t} ${sub ? "−" : "+"} ${R.t}`, f = { op: "S", kind, key, l: L, r: R, sub, D, T, hit: hitD(T / D), expr: qt };
  if (kind === "e") return Object.assign(f, { sym: T > D ? "B" : T < D ? "S" : "E", choices: "BSE", ans: f.hit, q: `${qt} ○ 1`, ask: "Bigger or smaller than 1?" });
  if (kind === "g") return Object.assign(f, { ans: T, q: `${qt} = □/${D}`, parts: [`${qt} = `, null, `/${D}`] });
  if (kind === "m") {
    const whole = Math.floor(T / D), num = T % D;
    return Object.assign(f, { whole, num, ans: `${whole} ${num}/${D}`, slots: [whole, num], slotNames: ["Whole", "Numerator"], slotMax: [2, 2], slotSay: "nowNumerator",
      q: `${qt} = □ □/${D}`, parts: [`${qt} = `, null, " ", null, `/${D}`] });
  }
  const g = gcd(T, D);
  return Object.assign(f, { frac: { n: T, d: D }, slots: [T / g, D / g], slotNames: ["Top", "Bottom"], slotMax: [2, 2], slotSay: "nowDenominator",
    ans: `${T / g}/${D / g}`, lhs: qt, q: `${qt} = □/□` });
}
const BENCH = ["1/2+3/4", "1/3+1/4", "2/3+1/2", "3/8+1/2", "5/6+1/3", "1/4+3/4"];
const GIVEN = ["1/2+1/4", "1/3+1/6", "3/4-1/2", "2/5+3/10", "5/6-1/3", "1/2+3/8", "7/10-1/2", "3/4+1/8"];
const UNLIKE = ["1/2+1/3", "2/3-1/4", "1/4+2/5", "3/4-2/3", "1/3+1/5", "5/6-1/4", "2/5+1/3", "1/2-1/5", "1/6+3/4", "3/8+1/3"];
const MIXED = ["2 1/2+1 1/3", "1 1/4+2 1/3", "3 2/3-1 1/2", "4 3/4-2 1/3", "1 1/2+1 1/4", "3 1/5+1 1/2", "6 7/8-3 1/2", "2 2/3+3 1/4"];

let ch2Cache = null;
export function chapter2Facts() {
  if (ch2Cache) return ch2Cache;
  return (ch2Cache = CMP5.map(([l, r]) => tag(decCmp5(l, r), "cmpround5"))
    .concat(ROUND5.map(([n, to]) => tag(roundFact5(`Qr${n},${to}`), "cmpround5")),
      POW.map((e) => tag(pow10Fact("Np" + e), "pow10")), TIMES10.map(([n, e]) => tag(pow10Fact(`Nx${n},${e}`), "pow10")),
      DIV10.map(([n, e]) => tag(pow10Fact(`Nd${n},${e}`), "pow10")), METRIC_SAMPLES.map((t) => tag(pow10Fact("Nm" + t), "pow10")),
      ESTIMATE.map((t) => tag(decOpFact("Ae" + t), "decops")), DECSUMS.map((t) => tag(decOpFact("As" + t), "decops")),
      BENCH.map((t) => tag(fracSumFact("Se" + t), "unlike")), GIVEN.map((t) => tag(fracSumFact("Sg" + t), "unlike")),
      UNLIKE.map((t) => tag(fracSumFact("Su" + t), "unlike")), MIXED.map((t) => tag(fracSumFact("Sm" + t), "unlikemix"))));
}

/* ---------- chapter 3: multiplying and dividing (5.NBT.B.5–7, 5.NF.B.4–7) ---------- */
// Multiplying (5.NBT.B.5, 5.NBT.B.7): "Xw324,26" a whole number by a two-digit one (the area
// model, worked on paper); "Xd0.3,4" a decimal by a whole number; "Xt0.3,0.4" a decimal by a
// decimal (tenths by tenths, on a hundred grid). Decimals typed with the . key.
export function mulFact(key) {
  const kind = key[1], [a, b] = key.slice(2).split(","), x = Number(a), y = Number(b), ans = r3(x * y);
  return { op: "X", kind, key, a, b, x, y, ans, dec: kind !== "w", hit: hitOf(ans), q: `${shown(a)} × ${shown(b)} = □`, parts: [`${shown(a)} × ${shown(b)} = `, null] };
}
// Dividing (5.NBT.B.6–7): "Yw864,24" by a two-digit number (partial quotients), "Yd4.8,4" a decimal
// by a whole number, "Yu6,0.5" by a decimal (how many 0.5s in 6?). Never a remainder.
export function divFact(key) {
  const kind = key[1], [a, b] = key.slice(2).split(","), x = Number(a), y = Number(b), ans = r3(x / y);
  return { op: "Y", kind, key, a, b, x, y, ans, dec: kind !== "w", hit: hitOf(ans), q: `${shown(a)} ÷ ${shown(b)} = □`, parts: [`${shown(a)} ÷ ${shown(b)} = `, null] };
}
const MUL_WHOLE = [[324, 26], [156, 43], [408, 35], [527, 18], [263, 47], [719, 24], [1205, 32], [2316, 14], [1047, 63], [3125, 28]];
const MUL_DEC = [["0.3", 4], ["0.6", 7], ["1.2", 3], ["2.5", 4], ["0.08", 6], ["3.4", 5], ["0.25", 8], ["4.6", 2]];
const MUL_TENTHS = [["0.3", "0.4"], ["0.5", "0.7"], ["0.2", "0.6"], ["0.8", "0.9"], ["1.5", "0.3"], ["2.4", "0.5"], ["0.06", "0.4"], ["1.2", "1.1"]];
const DIV_WHOLE = [[864, 24], [672, 32], [945, 45], [1088, 34], [736, 23], [1625, 25], [2142, 42], [918, 27], [1296, 36], [3744, 52]];
const DIV_DEC = [["4.8", 4], ["6.3", 3], ["7.5", 5], ["0.84", 2], ["9.6", 6], ["2.45", 5], ["5.6", 7], ["3.24", 4]];
const DIV_BY = [[6, "0.5"], [3, "0.1"], [2, "0.25"], [4, "0.2"], ["1.2", "0.3"], ["1.5", "0.5"]];

// Multiplying fractions (5.NF.B.4–5, ★): "Ts5,3/4" scaling, is 5 × 3/4 bigger or smaller than 5?
// (the Bigger, Smaller and Same keys, before any multiplying); "Tw4,2/3" a whole times a fraction,
// typed whole (any equivalent); "To2/3,12" a fraction of a whole number; "Tf1/2,3/4" a fraction
// times a fraction, typed whole, on the guide's area model.
const readFr = (t) => { const [n, d] = t.split("/").map(Number); return { n, d }; };
export function fracMulFact(key) {
  const kind = key[1], [p, q] = key.slice(2).split(",");
  if (kind === "s") {
    const w = Number(p), F = readFr(q), v = (w * F.n) / F.d, expr = `${w} × ${q}`;
    return { op: "T", kind, key, w, F, expr, than: w, sym: F.n > F.d ? "B" : F.n < F.d ? "S" : "E", choices: "BSE", ans: hitD(v), hit: hitD(v), q: `${expr} ○ ${w}`, ask: `Bigger or smaller than ${w}?` };
  }
  if (kind === "o") {
    const F = readFr(p), w = Number(q), ans = (w * F.n) / F.d;
    return { op: "T", kind, key, w, F, ans, dec: false, hit: hitOf(ans), q: `${p} of ${w} = □`, parts: [`${p} of ${w} = `, null] };
  }
  // A whole times a fraction, or a fraction times a fraction: the product typed whole, the Oops card
  // showing it simplest.
  const A = kind === "w" ? { n: Number(p), d: 1 } : readFr(p), B = readFr(q), n = A.n * B.n, d = A.d * B.d, g = gcd(n, d), lhs = `${p} × ${q}`;
  return { op: "T", kind, key, A, B, lhs, frac: { n, d }, slots: [n / g, d / g], slotNames: ["Top", "Bottom"], slotMax: [2, 2], slotSay: "nowDenominator",
    ans: `${n / g}/${d / g}`, hit: hitD(n / d), q: `${lhs} = □/□` };
}
const SCALE = [[5, "3/4"], [8, "5/4"], [6, "2/3"], [4, "3/2"], [10, "4/4"], [9, "1/3"], [7, "6/5"], [12, "3/3"]];
const WHOLE_TIMES = [[4, "2/3"], [3, "3/4"], [2, "5/6"], [6, "3/8"], [5, "3/4"], [3, "2/5"], [7, "1/3"], [4, "5/8"]];
const OF = [["2/3", 12], ["3/4", 20], ["2/5", 15], ["5/6", 18], ["3/8", 24], ["5/8", 16], ["4/5", 25], ["3/10", 40]];
const FRAC_TIMES = [["1/2", "3/4"], ["2/3", "1/4"], ["3/5", "1/2"], ["2/3", "3/4"], ["1/3", "2/5"], ["3/4", "4/5"], ["5/6", "1/2"], ["3/8", "2/3"], ["2/5", "3/4"], ["4/5", "1/2"]];

// Dividing unit fractions (5.NF.B.7): "Uw4,3" a whole by a unit fraction (4 ÷ 1/3: how many 1/3s
// in 4?); "Uf1/2,4" a unit fraction shared by a whole (1/2 ÷ 4), typed whole.
export function fracDivFact(key) {
  const kind = key[1], [p, q] = key.slice(2).split(",");
  if (kind === "w") { const w = Number(p), d = Number(q), ans = w * d; return { op: "U", kind, key, w, d, ans, dec: false, hit: hitOf(ans), q: `${w} ÷ 1/${d} = □`, parts: [`${w} ÷ 1/${d} = `, null] }; }
  const F = readFr(p), k = Number(q), lhs = `${p} ÷ ${k}`;
  return { op: "U", kind, key, F, k, lhs, frac: { n: 1, d: F.d * k }, slots: [1, F.d * k], slotNames: ["Top", "Bottom"], slotMax: [2, 2], slotSay: "nowDenominator",
    ans: `1/${F.d * k}`, hit: hitD(1 / (F.d * k)), q: `${lhs} = □/□` };
}
const HOW_MANY = [[4, 3], [2, 5], [3, 4], [5, 2], [6, 3], [2, 8], [3, 6], [4, 5], [5, 3], [3, 8]];
const SHARED = [["1/2", 4], ["1/3", 2], ["1/4", 2], ["1/5", 2], ["1/2", 3], ["1/3", 4], ["1/4", 5], ["1/2", 6], ["1/5", 3], ["1/6", 2]];

let ch3Cache = null;
export function chapter3Facts() {
  if (ch3Cache) return ch3Cache;
  return (ch3Cache = MUL_WHOLE.map(([a, b]) => tag(mulFact(`Xw${a},${b}`), "mul5"))
    .concat(MUL_DEC.map(([a, b]) => tag(mulFact(`Xd${a},${b}`), "mul5")), MUL_TENTHS.map(([a, b]) => tag(mulFact(`Xt${a},${b}`), "mul5")),
      DIV_WHOLE.map(([a, b]) => tag(divFact(`Yw${a},${b}`), "div5")), DIV_DEC.map(([a, b]) => tag(divFact(`Yd${a},${b}`), "div5")), DIV_BY.map(([a, b]) => tag(divFact(`Yu${a},${b}`), "div5")),
      SCALE.map(([w, f]) => tag(fracMulFact(`Ts${w},${f}`), "fracmul")), WHOLE_TIMES.map(([w, f]) => tag(fracMulFact(`Tw${w},${f}`), "fracmul")),
      OF.map(([f, w]) => tag(fracMulFact(`To${f},${w}`), "fracmul")), FRAC_TIMES.map(([a, b]) => tag(fracMulFact(`Tf${a},${b}`), "fracmul")),
      HOW_MANY.map(([w, d]) => tag(fracDivFact(`Uw${w},${d}`), "fracdiv")), SHARED.map(([f, k]) => tag(fracDivFact(`Uf${f},${k}`), "fracdiv"))));
}

/* ---------- chapter 4: conversions, shapes in a hierarchy (5.GM.D.8–9, 5.GM.A.3) ---------- */
// Converting within one system (5.GM.D.8, ★), the guide's tables (4th grade's, fourth.js UNITS):
//   "Cd3,4:ft:in"  3 ft 4 in = □ in, a bigger unit and some of the smaller changed to the smaller;
//   "Cu48:lb:oz"   48 oz = □ lb, a smaller unit to a bigger one, a whole number of them;
//   "Cx30:ft:in"   30 in = □ ft, the same with a part left, typed as a decimal (2.5) with the . key.
// Time (hours, minutes, seconds, days and weeks) is Tick-Tockus's to ask, the rest Rulerpillar's
// (traits.js), as in the Forge.
const convWord = (pair, n, small) => { const U = CONV[pair]; return small ? (n === 1 ? U[3] : U[4]) : n === 1 ? U[1] : U[2]; };
export function convFact(key) {
  const kind = key[1], [nums, big, small] = key.slice(2).split(":"), pair = `${big}:${small}`, U = CONV[pair], per = U[0];
  if (kind === "d") {
    const [a, b] = nums.split(",").map(Number), ans = a * per + b;
    return { op: "C", kind, key, a, b, pair, per, big, small, ans, hit: hitOf(ans), q: `${a} ${U[5]} ${b} ${U[6]} = □ ${U[6]}`, parts: [`${a} ${U[5]} ${b} ${U[6]} = `, null, ` ${U[6]}`] };
  }
  const n = Number(nums), ans = r3(n / per);
  return { op: "C", kind, key, n, pair, per, big, small, ans, dec: kind === "x", hit: hitOf(ans), q: `${n} ${U[6]} = □ ${U[5]}`, parts: [`${n} ${U[6]} = `, null, ` ${U[5]}`] };
}
const CONV_DOWN = [[3, 4, "ft:in"], [2, 9, "ft:in"], [4, 2, "yd:ft"], [5, 6, "lb:oz"], [2, 3, "gal:qt"], [3, 1, "qt:pt"], [2, 15, "hr:min"], [4, 30, "min:s"], [3, 5, "day:hr"], [2, 4, "wk:day"]];
const CONV_UP = [[48, "lb:oz"], [36, "ft:in"], [24, "gal:qt"], [180, "hr:min"], [21, "yd:ft"], [72, "day:hr"], [300, "min:s"], [35, "wk:day"]];
const CONV_PART = [[30, "ft:in"], [18, "ft:in"], [6, "gal:qt"], [90, "hr:min"], [20, "lb:oz"], [45, "hr:min"], [5, "qt:pt"], [36, "day:hr"]];

// Multi-step conversion stories (5.GM.D.9, the guide's "2 liters into 250 mL glasses"): change the
// bigger unit first, then one more step. "Csglass:2,250". Two of each story; at most 22 words.
export const CONV_STORIES = {
  glass: { pair: "L:mL", unit: "glasses", text: (a, b) => `A jug holds ${a} liters of juice. Each glass holds ${b} mL. How many glasses can it fill?`, then: "÷" },
  rope: { pair: "ft:in", unit: "pieces", text: (a, b) => `A rope is ${a} feet long. It's cut into pieces ${b} inches long. How many pieces?`, then: "÷" },
  coins: { pair: "lb:oz", unit: "coins", text: (a, b) => `A bag of gold coins weighs ${a} pounds. Each coin weighs ${b} ounces. How many coins?`, then: "÷" },
  potion: { pair: "gal:qt", unit: "bottles", text: (a, b) => `A cauldron holds ${a} gallons of potion. Each bottle holds ${b} quarts. How many bottles?`, then: "÷" },
  ribbon: { pair: "m:cm", unit: "pieces", text: (a, b) => `A ribbon is ${a} meters long. It's cut into pieces ${b} cm long. How many pieces?`, then: "÷" },
  laps: { pair: "km:m", unit: "laps", text: (a, b) => `A knight runs laps of ${b} meters. How many laps make ${a} kilometers?`, then: "÷" },
  torch: { pair: "hr:min", unit: "torches", text: (a, b) => `A torch burns for ${b} minutes. How many torches burn one after another for ${a} hours?`, then: "÷", time: true },
  sacks: { pair: "lb:oz", unit: "ounces", text: (a, b) => `A sack holds ${a} pounds ${b} ounces of flour. How many ounces are in 2 sacks?`, then: "+×2" },
  fence: { pair: "yd:ft", unit: "boards", text: (a, b) => `A fence is ${a} yards long. Each board covers ${b} feet. How many boards?`, then: "÷" },
  nap: { pair: "hr:min", unit: "minutes", text: (a, b) => `A dragon naps ${a} hours. A bat naps ${b} minutes. How many more minutes does the dragon nap?`, then: "−", time: true }
};
const STORY_NUMS = { glass: [[2, 250], [3, 500]], rope: [[6, 8], [5, 10]], coins: [[3, 2], [2, 4]], potion: [[3, 2], [5, 4]], ribbon: [[3, 25], [2, 40]],
  laps: [[2, 400], [3, 250]], torch: [[3, 20], [2, 15]], sacks: [[3, 4], [2, 8]], fence: [[8, 4], [10, 5]], nap: [[2, 45], [3, 100]] };
export const isTimeStory = (key) => /^Cs(torch|nap):/.test(String(key));
export function convStoryFact(key) {
  const [id, nums] = key.slice(2).split(":"), [a, b] = nums.split(",").map(Number), S = CONV_STORIES[id], U = CONV[S.pair], A = a * U[0];
  const ans = S.then === "÷" ? A / b : S.then === "−" ? A - b : (A + b) * 2;
  return { op: "C", kind: "s", key, id, a, b, pair: S.pair, per: U[0], A, then: S.then, story: true, text: S.text(a, b), ans, hit: hitOf(ans), q: `${S.text(a, b)} □ ${S.unit}`, parts: [null, ` ${S.unit}`] };
}

// Shapes in a hierarchy (5.GM.A.3): "Hs:square,rectangle", a square is a rectangle: always,
// sometimes or never? (the guide's form, on the three keys). Always when every one is (shapes.js
// isEvery); never when none can be (a different number of sides); sometimes otherwise.
export function hierFact(key) {
  const [subj, cat] = key.slice(3).split(","), sym = isEvery(subj, cat) ? "A" : SIDES[subj] !== SIDES[cat] ? "N" : "S";
  const expr = `${cap(article(subj))}${subj} is ${article(cat)}${cat}.`;
  return { op: "H", kind: "s", key, subj, cat, sym, choices: "ASN", expr, ask: "Always, sometimes or never?", ans: 4, hit: 4, q: `${expr} □` };
}
const HIER = [["square", "rectangle"], ["rectangle", "square"], ["square", "rhombus"], ["rhombus", "square"], ["rhombus", "rectangle"], ["rectangle", "rhombus"],
  ["square", "quadrilateral"], ["rectangle", "quadrilateral"], ["rhombus", "quadrilateral"], ["quadrilateral", "rectangle"], ["quadrilateral", "square"], ["quadrilateral", "rhombus"],
  ["triangle", "quadrilateral"], ["pentagon", "quadrilateral"], ["hexagon", "rectangle"], ["triangle", "rhombus"], ["pentagon", "square"], ["hexagon", "quadrilateral"], ["hexagon", "square"], ["triangle", "rectangle"]];
// Prisms and pyramids (the 3D solids): faces, edges and vertices, "Hf:prism4:e". A prism's bases
// are n-gons: n + 2 faces, 3n edges, 2n vertices; a pyramid's base: n + 1 faces, 2n edges, n + 1
// vertices. Drawn by solidSvg, the edges at the back dashed.
export const SOLID_NAMES = { prism3: "triangular prism", prism4: "rectangular prism", prism5: "pentagonal prism", prism6: "hexagonal prism",
  pyramid3: "triangular pyramid", pyramid4: "square pyramid", pyramid5: "pentagonal pyramid", pyramid6: "hexagonal pyramid" };
export const COUNT_WORD = { f: "faces", e: "edges", v: "vertices" };
export function solidCount(solid, what) {
  const n = Number(solid.slice(-1)), prism = solid.startsWith("prism");
  return { f: prism ? n + 2 : n + 1, e: prism ? 3 * n : 2 * n, v: prism ? 2 * n : n + 1 }[what];
}
export function solidFact(key) {
  const [, solid, what] = key.split(":"), n = Number(solid.slice(-1)), ans = solidCount(solid, what), word = COUNT_WORD[what];
  return { op: "H", kind: "f", key, solid, what, n, prism: solid.startsWith("prism"), name: SOLID_NAMES[solid], ans, hit: ans, q: `${cap(word)} = □`, line: [`${cap(word)} = `, null] };
}
const SOLID_ASKS = [["prism3", "f"], ["prism3", "e"], ["prism3", "v"], ["prism4", "e"], ["prism4", "v"], ["prism5", "f"], ["prism5", "e"], ["prism6", "v"],
  ["pyramid3", "f"], ["pyramid3", "e"], ["pyramid4", "f"], ["pyramid4", "e"], ["pyramid4", "v"], ["pyramid5", "e"], ["pyramid6", "f"], ["pyramid6", "v"],
  ["prism4", "f"], ["prism6", "e"], ["pyramid5", "v"], ["pyramid3", "v"]];
export const hierFactOf = (key) => (key[1] === "s" ? hierFact(key) : solidFact(key));

// A prism or a pyramid, its base an n-gon seen from a little above: the base's corners on a flat
// ellipse, a prism's top the same raised, a pyramid's point over the middle. An edge at the back is
// dashed. hint: the bases (or the base) gold, for counting faces; the corners dotted for vertices.
const SINK = "#0c171c", FACE = "#5cc8ff", BASE = "#ffc93c", EDGE = "#f3efe4";
export function solidSvg(p, { hint = false } = {}) {
  const n = p.n, W = 240, Hh = 200, cx = 120, rx = 86, ry = 26, top = 46, bot = 150;
  const turn = n === 4 ? Math.PI / 4 : n === 3 ? Math.PI / 2 : Math.PI / 2;
  const base = Array.from({ length: n }, (_, i) => { const t = turn + (2 * Math.PI * i) / n; return [cx + rx * Math.cos(t), bot + ry * Math.sin(t), Math.sin(t)]; });
  const up = p.prism ? base.map(([x, y, z]) => [x, y - (bot - top), z]) : null, apex = [cx, top - 14];
  const P = ([x, y]) => `${f1(x)} ${f1(y)}`;
  const seg = (a, b, back) => `<path d="M${P(a)} L${P(b)}" stroke="${EDGE}" stroke-width="3.5" stroke-linecap="round"${back ? ' stroke-dasharray="7 7" opacity=".55"' : ""}/>`;
  // An edge is at the back when its middle is behind (both ends behind, or a vertical edge at a back corner).
  const back = (a, b) => (a[2] + b[2]) / 2 < -0.05;
  let fill = "", edges = "";
  // The silhouette, filled: the front of the solid.
  const outline = p.prism ? base.filter((q) => q[2] >= -0.05).concat(up.filter((q) => q[2] >= -0.05).reverse()) : base.filter((q) => q[2] >= -0.05).concat([apex]);
  const hull = (pts) => { const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]); return pts.slice().sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0])); };
  fill += `<path d="M${hull(outline.concat(p.prism ? up : [])).map(P).join(" L")} Z" fill="${FACE}" fill-opacity=".28"/>`;
  if (hint && p.what === "f") {
    fill += `<path d="M${base.map(P).join(" L")} Z" fill="${BASE}" fill-opacity=".45"/>`;
    if (p.prism) fill += `<path d="M${up.map(P).join(" L")} Z" fill="${BASE}" fill-opacity=".45"/>`;
  }
  for (let i = 0; i < n; i++) {
    const a = base[i], b = base[(i + 1) % n];
    edges += seg(a, b, back(a, b));
    if (p.prism) { edges += seg(up[i], up[(i + 1) % n], false); edges += seg(a, up[i], a[2] < -0.05); }
    else edges += seg(a, apex, a[2] < -0.05);
  }
  let dots = "";
  if (hint && p.what === "v") for (const q of base.concat(p.prism ? up : [apex])) dots += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6" fill="${BASE}" stroke="${SINK}" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${W} ${Hh}" class="shape solid5" role="img" aria-label="${article(p.name)}${p.name}">${fill}${edges}${dots}<text x="${cx}" y="${Hh - 8}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="17" fill="${EDGE}" opacity=".8">${p.name}</text></svg>`;
}
const f1 = (n) => Math.round(n * 10) / 10;

let ch4Cache = null;
export function chapter4Facts() {
  if (ch4Cache) return ch4Cache;
  return (ch4Cache = CONV_DOWN.map(([a, b, pr]) => tag(convFact(`Cd${a},${b}:${pr}`), "conv5"))
    .concat(CONV_UP.map(([n, pr]) => tag(convFact(`Cu${n}:${pr}`), "conv5")), CONV_PART.map(([n, pr]) => tag(convFact(`Cx${n}:${pr}`), "conv5")),
      Object.entries(STORY_NUMS).flatMap(([id, sets]) => sets.map(([a, b]) => tag(convStoryFact(`Cs${id}:${a},${b}`), "convstory5"))),
      HIER.map(([s, c]) => tag(hierFact(`Hs:${s},${c}`), "hier5")), SOLID_ASKS.map(([s, w]) => tag(solidFact(`Hf:${s}:${w}`), "solids5"))));
}
export const convFactOf = (key) => (key[1] === "s" ? convStoryFact(key) : convFact(key));

/* ---------- chapter 5: patterns, order of operations, the coordinate plane ---------- */
// Patterns from two rules (5.RA.A, ★): two rows that start at 0, "Rule A: add 3", "Rule B: add
// 6", lined up in pairs (the guide's table). "Bn3,6" the next in row B; "Bt3,6" each B is how
// many times its A; "Bp3,6,7" when A is 21, B is □ (the 7th step). B's step is always a multiple
// of A's, so every pair has the same relation. Shown columns: SHOW_STEPS (0 to 3).
export const SHOW_STEPS = 4;
export function ruleFact(key) {
  const kind = key[1], [a, b, k] = key.slice(2).split(",").map(Number);
  const A = Array.from({ length: SHOW_STEPS }, (_, i) => i * a), B = A.map((v) => (v / a) * b);
  const base = { op: "B", kind, key, a, b, A, B, rows: `A: ${A.join(", ")}  B: ${B.join(", ")}` };
  if (kind === "n") { const ans = SHOW_STEPS * b; return Object.assign(base, { nextA: SHOW_STEPS * a, ans, hit: ans, q: `${base.rows} next ${SHOW_STEPS * a}: □`, line: ["Next in B = ", null] }); }
  if (kind === "t") { const ans = b / a; return Object.assign(base, { ans, hit: ans, q: `${base.rows} □`, line: ["Each B is ", null, " times its A"] }); }
  const ans = k * b; return Object.assign(base, { k, atA: k * a, ans, hit: ans, q: `${base.rows} ${k * a} □`, line: [`When A is ${k * a}, B = `, null] });
}
const RULE_NEXT = [[2, 4], [3, 6], [3, 9], [4, 8], [5, 10], [2, 6], [4, 12], [6, 12]];
const RULE_TIMES = [[2, 6], [3, 12], [4, 8], [5, 15], [3, 9], [2, 8], [6, 18], [5, 20]];
const RULE_PAIR = [[3, 6, 7], [2, 6, 9], [4, 8, 6], [5, 15, 8], [2, 8, 10], [3, 9, 12], [6, 12, 5], [4, 16, 7]];

// Order of operations (5.RA.B.3–4, ★): "Op(4+2)×3" parentheses, "On3+4×2" none (× and ÷ first,
// then + and − left to right), "Ob[2+(6×3)]-5" brackets, inside out; and written phrases
// ("Ows:3,4,5" 3 times the sum of 4 and 5), written as an expression, then worked. Every step a
// whole number, never below 0. Shown with − for -, worked one step at a time (opSteps).
const OPS = { "+": (x, y) => x + y, "-": (x, y) => x - y, "×": (x, y) => x * y, "÷": (x, y) => x / y };
const OPEN = "([", CLOSE = ")]";
export const tokensOf = (t) => t.match(/\d+|[-+×÷()[\]]/g).map((x) => (/\d/.test(x) ? Number(x) : x));
const SHOW = { "-": "−" };
export function exprText(tk) {
  let s = "";
  tk.forEach((x, i) => { const prev = tk[i - 1]; s += (i && !OPEN.includes(prev) && !CLOSE.includes(x) ? " " : "") + (SHOW[x] || x); });
  return s;
}
// The next step: inside the innermost group first, × and ÷ before + and −, left to right.
// Returns { at: index of a, a, o, b, v, tokens after it }, with a group left holding one number
// unwrapped.
export function nextStep(tk) {
  let lo = 0, hi = tk.length;
  for (let i = 0; i < tk.length; i++) if (OPEN.includes(tk[i])) { const j = tk.findIndex((x, n) => n > i && (OPEN.includes(x) || CLOSE.includes(x))); if (CLOSE.includes(tk[j])) { lo = i + 1; hi = j; break; } }
  let at = -1;
  for (let i = lo + 1; i < hi; i += 2) if (tk[i] === "×" || tk[i] === "÷") { at = i - 1; break; }
  if (at < 0) at = lo;
  const a = tk[at], o = tk[at + 1], b = tk[at + 2], v = OPS[o](a, b);
  let out = tk.slice(0, at).concat([v], tk.slice(at + 3));
  // A group down to one number loses its brackets.
  for (let i = 1; i < out.length - 1; i++) if (OPEN.includes(out[i - 1]) && CLOSE.includes(out[i + 1]) && typeof out[i] === "number") { out = out.slice(0, i - 1).concat([out[i]], out.slice(i + 2)); break; }
  return { at, a, o, b, v, tokens: out };
}
export function opSteps(tk) {
  const steps = [];
  while (tk.length > 1) { const s = nextStep(tk); steps.push(s); tk = s.tokens; }
  return steps;
}
export const OP_WORDS = {
  s: { text: (a, b, c) => `${a} times the sum of ${b} and ${c}`, expr: (a, b, c) => `${a}×(${b}+${c})` },
  d: { text: (a, b, c) => `the difference of ${a} and ${b}, divided by ${c}`, expr: (a, b, c) => `(${a}-${b})÷${c}` },
  t: { text: (a, b) => `twice the sum of ${a} and ${b}`, expr: (a, b) => `2×(${a}+${b})` },
  a: { text: (a, b, c) => `add ${a} and ${b}, then multiply by ${c}`, expr: (a, b, c) => `(${a}+${b})×${c}` },
  m: { text: (a, b, c) => `${a} more than ${b} times ${c}`, expr: (a, b, c) => `${b}×${c}+${a}` }
};
export function orderFact(key) {
  const kind = key[1];
  let src = key.slice(2), text = null;
  if (kind === "w") { const [id, nums] = src.split(":"), n = nums.split(",").map(Number); text = OP_WORDS[id].text(...n); src = OP_WORDS[id].expr(...n); }
  const tk = tokensOf(src), steps = opSteps(tk), ans = steps[steps.length - 1].v, expr = exprText(tk);
  const f = { op: "O", kind, key, tokens: tk, expr, steps, ans, hit: hitOf(ans), grouped: /[([]/.test(src), q: `${text ? cap(text) + ": " : ""}${expr} = □` };
  if (text) return Object.assign(f, { wid: key.slice(2).split(":")[0], text: cap(text) + ".", story: true, q: `${cap(text)}. □`, parts: ["= ", null] });
  return Object.assign(f, { parts: [expr + " = ", null] });
}
const ORDER_P = ["(4+2)×3", "3×(5+4)", "(12-4)÷2", "20-(3+5)", "(7+8)÷5", "6×(9-4)", "18÷(3+3)", "(6+4)×(5-2)", "2×(3+4)+5", "(15-3)÷4+6", "8+(9-3)×2", "(10-4)×(2+1)"];
const ORDER_N = ["3+4×2", "20-6÷2", "5×3+4", "18÷3-2", "7+8÷4", "9-2×3", "4+6×3-5", "24÷4+3×2", "10-12÷4", "6×5-4×3", "2+3×3+1", "30-5×4+2"];
const ORDER_B = ["[2+(6×3)]-5", "[(8-2)×3]÷2", "4×[3+(10-6)]", "[20-(4×3)]+7", "3×[(5+3)-4]", "[(12÷4)+5]×3", "30-[2×(3+6)]", "[(9+7)÷4]×5", "[(6+4)×2]-8", "5×[(7-3)+2]"];
const ORDER_W = [["s", 3, 4, 5], ["s", 4, 6, 2], ["d", 20, 8, 4], ["d", 30, 9, 3], ["t", 6, 7], ["t", 9, 5], ["a", 8, 7, 2], ["a", 5, 6, 3], ["m", 5, 3, 4], ["m", 7, 6, 2]];

// The coordinate plane, the first quadrant (5.GM.C), on a 10 × 10 grid (keypads.js gridSvg):
// "Gr3,5" read a point, (□, □) typed in two slots, x then y; "Gp3,5" plot one by a tap; "Gt1,2:4"
// two rules' pairs as points (5.GM.C.2 with 5.RA.A.2): the next pair, plotted. A point hits for
// x + y.
export const PLANE = 10;
export function planeFact(key) {
  const kind = key[1];
  if (kind === "t") {
    const [ab, k] = key.slice(2).split(":"), [a, b] = ab.split(",").map(Number), steps = Number(k);
    const A = Array.from({ length: steps }, (_, i) => i * a), B = A.map((v) => (v / a) * b), x = steps * a, y = steps * b;
    return { op: "G", kind, key, a, b, A, B, steps, x, y, grid: PLANE, point: { x, y }, ans: x, hit: x + y, q: `A: ${A.join(", ")}  B: ${B.join(", ")}  Plot the next pair (A, B).` };
  }
  const [x, y] = key.slice(2).split(",").map(Number);
  if (kind === "p") return { op: "G", kind, key, x, y, grid: PLANE, point: { x, y }, ans: x, hit: x + y, q: `Put a dot at (${x}, ${y}).` };
  return { op: "G", kind, key, x, y, pt: { x, y }, ans: x, hit: x + y, slots: [x, y], slotNames: ["x", "y"], slotMax: [2, 2], slotSay: "nowY", parts: ["(", null, ", ", null, ")"], q: "(□, □)" };
}
const READ_PTS = [[3, 5], [7, 2], [4, 9], [8, 6], [1, 4], [6, 1], [5, 8], [9, 3], [2, 7], [10, 5], [6, 10], [3, 3], [2, 2], [7, 8], [4, 6], [9, 9], [1, 8], [8, 1], [5, 4], [10, 2]];
const PLOT_PTS = [[2, 6], [5, 3], [8, 7], [4, 1], [1, 9], [7, 4], [9, 9], [3, 8], [6, 2], [10, 6], [5, 10], [4, 4]];
const PLANE_RULES = [[1, 2, 4], [2, 1, 4], [1, 3, 3], [3, 1, 3], [1, 2, 5], [2, 3, 3], [3, 2, 3], [2, 1, 5]];
export const ruleOrPlaneOf = (key) => (key[0] === "B" ? ruleFact(key) : planeFact(key));

// The two rules' table: a row for each rule, its numbers lined up in pairs, a column past them for
// what's asked (□). hint: hops labeled with each rule's step, and the pairs joined; worked: the
// answer in the □.
export function rulesSvg(p, { hint = false, worked = false } = {}) {
  const ask = p.op === "B" ? p.kind : "g", n = p.A.length, cw = 34, x0 = 74, W = x0 + (n + (ask === "p" ? 2 : 1)) * cw + 6, Hh = hint ? 108 : 84;
  const y1 = hint ? 34 : 26, y2 = y1 + 40, T = (x, y, t, c = EDGE, sz = 16, w = 900) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="${sz}" font-weight="${w}" fill="${c}">${t}</text>`;
  let s = `<text x="6" y="${y1 + 5}" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="${BASE}">A: +${p.a}</text><text x="6" y="${y2 + 5}" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="#ff8a6e">B: +${p.b}</text>`;
  const cx = (i) => x0 + i * cw + cw / 2;
  for (let i = 0; i < n; i++) {
    s += `<rect x="${f1(cx(i) - 15)}" y="${y1 - 15}" width="30" height="26" rx="6" fill="#1a313a" stroke="${BASE}" stroke-width="1.5"/>` + T(cx(i), y1 + 5, p.A[i]);
    s += `<rect x="${f1(cx(i) - 15)}" y="${y2 - 15}" width="30" height="26" rx="6" fill="#1a313a" stroke="#ff8a6e" stroke-width="1.5"/>` + T(cx(i), y2 + 5, p.B[i]);
    if (hint) {
      s += `<path d="M${f1(cx(i))} ${y1 + 11} V${y2 - 15}" stroke="${EDGE}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".5"/>`;
      if (i) s += `<path d="M${f1(cx(i - 1) + 6)} ${y1 - 16} Q${f1(cx(i) - cw / 2)} ${y1 - 30} ${f1(cx(i) - 6)} ${y1 - 16}" fill="none" stroke="${BASE}" stroke-width="1.5"/>` + T(cx(i) - cw / 2, y1 - 22, "+" + p.a, BASE, 9)
        + `<path d="M${f1(cx(i - 1) + 6)} ${y2 + 12} Q${f1(cx(i) - cw / 2)} ${y2 + 26} ${f1(cx(i) - 6)} ${y2 + 12}" fill="none" stroke="#ff8a6e" stroke-width="1.5"/>` + T(cx(i) - cw / 2, y2 + 30, "+" + p.b, "#ff8a6e", 9);
    }
  }
  // What's asked, past the pairs.
  const box = (i, y, t, c) => `<rect x="${f1(cx(i) - 15)}" y="${y - 15}" width="30" height="26" rx="6" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/>` + T(cx(i), y + 5, t, c);
  if (ask === "n") s += box(n, y1, p.nextA, BASE) + box(n, y2, worked ? p.ans : "?", "#7fdc8a");
  else if (ask === "p") s += T(cx(n), y1 + 5, "…", EDGE) + T(cx(n), y2 + 5, "…", EDGE) + box(n + 1, y1, p.atA, BASE) + box(n + 1, y2, worked ? p.ans : "?", "#7fdc8a");
  else if (ask === "g") s += box(n, y1, worked ? p.x : "?", BASE) + box(n, y2, worked ? p.y : "?", "#7fdc8a");
  return `<svg viewBox="0 0 ${W} ${Hh}" class="rules5" role="img" aria-label="Two patterns: rule A adds ${p.a}, rule B adds ${p.b}">${s}</svg>`;
}

let ch5Cache = null;
export function chapter5Facts() {
  if (ch5Cache) return ch5Cache;
  return (ch5Cache = RULE_NEXT.map(([a, b]) => tag(ruleFact(`Bn${a},${b}`), "rules5"))
    .concat(RULE_TIMES.map(([a, b]) => tag(ruleFact(`Bt${a},${b}`), "rules5")), RULE_PAIR.map(([a, b, k]) => tag(ruleFact(`Bp${a},${b},${k}`), "rules5")),
      ORDER_P.map((e) => tag(orderFact("Op" + e), "order5")), ORDER_N.map((e) => tag(orderFact("On" + e), "order5")),
      ORDER_B.map((e) => tag(orderFact("Ob" + e), "brackets5")), ORDER_W.map(([id, ...n]) => tag(orderFact(`Ow${id}:${n.join(",")}`), "brackets5")),
      READ_PTS.map(([x, y]) => tag(planeFact(`Gr${x},${y}`), "read5")), PLOT_PTS.map(([x, y]) => tag(planeFact(`Gp${x},${y}`), "plot5g")),
      PLANE_RULES.map(([a, b, k]) => tag(planeFact(`Gt${a},${b}:${k}`), "plot5g"))));
}

/* ---------- spoken ---------- */
// The decimals in place-value names (the guide's number names), numbers in words.
const CMPW = { "<": "is less than", ">": "is greater than", "=": "is equal to" };
const ORD = { 1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth" };
// A story read aloud: its numbers in words, its units' short names said whole.
const storySay = (t) => t.replace(/\d+/g, (n) => spoken(Number(n))).replace(/ mL\b/g, " milliliters").replace(/ cm\b/g, " centimeters");
const powName = (e) => `ten to the ${ORD[e]} power`;
const fSay = (F) => (F.w ? `${spoken(F.w)} and ${fracName(F.n, F.d)}` : fracName(F.n, F.d));
const plusSay = (sub) => (sub ? "minus" : "plus");
// An expression read aloud, its groups named: "open parenthesis, four plus two, close parenthesis, times three".
const SAY_TOKEN = { "+": "plus", "-": "minus", "×": "times", "÷": "divided by", "(": "open parenthesis,", ")": "close parenthesis,", "[": "open bracket,", "]": "close bracket," };
const exprSay = (tk) => tk.map((x) => (typeof x === "number" ? spoken(x) : SAY_TOKEN[x])).join(" ").replace(/ (close (parenthesis|bracket))/g, ", $1").replace(/,+/g, ",").replace(/,$/, "");
export function spokenFifth(p) {
  if (p.op === "V") {
    if (p.kind === "c") return "How many unit cubes make this box?";
    if (p.kind === "l") return `${cap(spoken(p.l))} by ${spoken(p.w)} in the bottom layer, ${spoken(p.h)} layers. What is the volume?`;
    if (p.kind === "f") return `A box is ${spoken(p.l)} by ${spoken(p.w)} by ${spoken(p.h)} ${UNIT_WORD[p.unit][1]}. What is its volume?`;
    if (p.kind === "b") return `The base is ${spoken(p.base)} square ${UNIT_WORD[p.unit][1]}. The height is ${spoken(p.h)}. What is the volume?`;
    return `The volume is ${spoken(p.vol)}. ${cap(spoken(p.l))} times ${spoken(p.w)} times what equals ${spoken(p.vol)}?`;
  }
  if (p.op === "N") {
    if (p.kind === "p") return `What is ${powName(p.e)}?`;
    if (p.kind === "x" || p.kind === "d") return `What is ${numName(p.num)} ${p.kind === "x" ? "times" : "divided by"} ${powName(p.e)}?`;
    if (p.kind === "m") return `${cap(numName(p.num))} ${METRIC_WORD[p.from]} is how many ${METRIC_WORD[p.to]}?`;
    if (p.kind === "w") return `${cap(p.text)}. Write the number.`;
    if (p.kind === "e") return `${cap(numName(p.num))} equals ${p.terms.map((v, j) => (j === p.at ? "what" : numName(v))).join(" plus ")}?`;
    return `The ${spoken(Number(p.digit))} in ${numName(p.a)} is how many times the ${spoken(Number(p.digit))} in ${numName(p.b)}?`;
  }
  if (p.op === "Q" && p.kind === "r") return `Round ${decName(p.num)} to the nearest ${p.place}.`;
  if (p.op === "Q") return p.kind === "d" ? `${cap(fracName(p.n, p.d))} equals what decimal?` : `${cap(decName(p.num))} equals what fraction?`;
  if (p.op === "○" && (p.fd || p.d5)) return `Compare ${sideName(p.l)} and ${sideName(p.r)}.`;
  if (p.op === "A") return p.kind === "e" ? `Estimate in whole numbers: ${decName(p.a)} ${plusSay(p.sub)} ${decName(p.b)}.` : `What is ${decName(p.a)} ${plusSay(p.sub)} ${decName(p.b)}?`;
  if (p.op === "S") {
    const e = `${fSay(p.l)} ${plusSay(p.sub)} ${fSay(p.r)}`;
    if (p.kind === "e") return `Is ${e} bigger or smaller than one?`;
    if (p.kind === "g") return `${cap(e)} equals how many ${UNITS[p.D][1]}?`;
    return `What is ${e}?`;
  }
  if (p.op === "X" || p.op === "Y") return `What is ${numName(p.a)} ${p.op === "X" ? "times" : "divided by"} ${numName(p.b)}?`;
  if (p.op === "T") {
    if (p.kind === "s") return `Is ${spoken(p.w)} times ${fracName(p.F.n, p.F.d)} bigger or smaller than ${spoken(p.w)}?`;
    if (p.kind === "o") return `What is ${fracName(p.F.n, p.F.d)} of ${spoken(p.w)}?`;
    return `What is ${p.kind === "w" ? spoken(p.A.n) : fracName(p.A.n, p.A.d)} times ${fracName(p.B.n, p.B.d)}?`;
  }
  if (p.op === "U") return p.kind === "w" ? `How many ${UNITS[p.d][1]} are in ${spoken(p.w)}?` : `${cap(fracName(1, p.F.d))} is shared equally by ${spoken(p.k)}. What fraction does each get?`;
  if (p.op === "C") {
    if (p.kind === "s") return storySay(p.text);
    if (p.kind === "d") return `${cap(spoken(p.a))} ${convWord(p.pair, p.a)} ${spoken(p.b)} ${convWord(p.pair, p.b, true)} equals how many ${convWord(p.pair, 2, true)}?`;
    return `${cap(spoken(p.n))} ${convWord(p.pair, p.n, true)} equals how many ${convWord(p.pair, 2)}?${p.kind === "x" ? " Write it as a decimal." : ""}`;
  }
  if (p.op === "H") return p.kind === "s" ? `${p.expr} Always, sometimes, or never?` : `How many ${COUNT_WORD[p.what]} does this ${p.name} have?`;
  if (p.op === "B") {
    const rules = `Rule A adds ${spoken(p.a)}. Rule B adds ${spoken(p.b)}. Both start at zero.`;
    if (p.kind === "n") return `${rules} What comes next in B?`;
    if (p.kind === "t") return `${rules} Each B is how many times its A?`;
    return `${rules} When A is ${spoken(p.atA)}, what is B?`;
  }
  if (p.op === "O") return p.text ? `${cap(storySay(p.text))} What is its value?` : `What is ${exprSay(p.tokens)}?`;
  if (p.op === "G") {
    if (p.kind === "r") return "What point is the dot on? The x first, then the y.";
    if (p.kind === "p") return `Put a dot at ${spoken(p.x)}, ${spoken(p.y)}.`;
    return `Rule A adds ${spoken(p.a)}. Rule B adds ${spoken(p.b)}. Plot the next pair.`;
  }
  return null;
}
export function spokenFifthAnswer(p) {
  if (p.op === "V") {
    if (p.kind === "c") return `The box is ${spoken(p.ans)} unit cubes.`;
    if (p.kind === "l") return `The volume is ${spoken(p.ans)} cubes.`;
    if (p.kind === "m") return `${cap(spoken(p.l))} times ${spoken(p.w)} times ${spoken(p.ans)} equals ${spoken(p.vol)}.`;
    return `The volume is ${cubicWords(p.ans, p.unit)}.`;
  }
  if (p.op === "N") {
    if (p.kind === "p") return `${cap(powName(p.e))} is ${numName(p.ans)}.`;
    if (p.kind === "x" || p.kind === "d") return `${cap(numName(p.num))} ${p.kind === "x" ? "times" : "divided by"} ${powName(p.e)} is ${numName(p.ans)}.`;
    if (p.kind === "m") return `${cap(numName(p.num))} ${METRIC_WORD[p.from]} is ${numName(p.ans)} ${METRIC_WORD[p.to]}.`;
    if (p.kind === "w") return p.dec ? `${cap(p.text)} is written ${String(p.num).split(".")[0] === "0" ? "zero" : wholeName(Math.floor(p.ans))} point ${p.num.split(".")[1].split("").map((c) => spoken(Number(c))).join(" ")}.` : `${cap(p.text)} has ${spoken(p.num.length)} digits: ${[...p.num].map((c) => spoken(Number(c))).join(", ")}.`;
    if (p.kind === "e") return `The missing part is ${numName(p.ans)}.`;
    return `It's ${spoken(p.ans)} times as much.`;
  }
  if (p.op === "Q" && p.kind === "r") return `${cap(decName(p.num))} rounds to ${numName(p.ans)}.`;
  if (p.op === "Q") return p.kind === "d" ? `${cap(fracName(p.n, p.d))} is ${numName(p.ans)}.` : `${cap(decName(p.num))} is ${fracNameOf(p.ans)}.`;
  if (p.op === "○" && (p.fd || p.d5)) return `${sideName(p.l)} ${CMPW[p.sym]} ${sideName(p.r)}`;
  if (p.op === "A") return p.kind === "e" ? `About ${spoken(p.ra)} ${plusSay(p.sub)} ${spoken(p.rb)}: about ${spoken(p.ans)}.` : `${cap(decName(p.a))} ${plusSay(p.sub)} ${decName(p.b)} is ${numName(p.ans)}.`;
  if (p.op === "S") {
    const e = `${fSay(p.l)} ${plusSay(p.sub)} ${fSay(p.r)}`;
    if (p.kind === "e") return `${cap(e)} is ${p.sym === "B" ? "bigger than one" : p.sym === "S" ? "smaller than one" : "exactly one"}.`;
    if (p.kind === "g") return `${cap(e)} is ${fracName(p.T, p.D)}.`;
    if (p.kind === "m") return `${cap(e)} is ${fSay({ w: p.whole, n: p.num, d: p.D })}.`;
    return `${cap(e)} is ${fracNameOf(p.ans)}.`;
  }
  if (p.op === "X" || p.op === "Y") return `${cap(numName(p.a))} ${p.op === "X" ? "times" : "divided by"} ${numName(p.b)} is ${numName(p.ans)}.`;
  if (p.op === "T") {
    if (p.kind === "s") return `${cap(spoken(p.w))} times ${fracName(p.F.n, p.F.d)} is ${p.sym === "B" ? "bigger than" : p.sym === "S" ? "smaller than" : "the same as"} ${spoken(p.w)}.`;
    if (p.kind === "o") return `${cap(fracName(p.F.n, p.F.d))} of ${spoken(p.w)} is ${spoken(p.ans)}.`;
    return `${cap(p.kind === "w" ? spoken(p.A.n) : fracName(p.A.n, p.A.d))} times ${fracName(p.B.n, p.B.d)} is ${fracNameOf(p.ans)}.`;
  }
  if (p.op === "U") return p.kind === "w" ? `There are ${spoken(p.ans)} ${UNITS[p.d][1]} in ${spoken(p.w)}.` : `Each gets ${fracNameOf(p.ans)}.`;
  if (p.op === "C") {
    if (p.kind === "s") return `${cap(spoken(p.ans))} ${CONV_STORIES[p.id].unit}.`;
    if (p.kind === "d") return `${cap(spoken(p.a))} ${convWord(p.pair, p.a)} ${spoken(p.b)} ${convWord(p.pair, p.b, true)} is ${spoken(p.ans)} ${convWord(p.pair, p.ans, true)}.`;
    return `${cap(spoken(p.n))} ${convWord(p.pair, p.n, true)} is ${p.dec ? decName(String(p.ans)) + " " + convWord(p.pair, 2) : spoken(p.ans) + " " + convWord(p.pair, p.ans)}.`;
  }
  if (p.op === "H") {
    if (p.kind === "s") return `${cap(article(p.subj))}${p.subj} is ${{ A: "always", S: "sometimes", N: "never" }[p.sym]} ${article(p.cat)}${p.cat}.`;
    return `${cap(article(p.name))}${p.name} has ${spoken(p.ans)} ${COUNT_WORD[p.what]}.`;
  }
  if (p.op === "B") {
    if (p.kind === "n") return `Next in B is ${spoken(p.ans)}.`;
    if (p.kind === "t") return `Each B is ${spoken(p.ans)} times its A.`;
    return `When A is ${spoken(p.atA)}, B is ${spoken(p.ans)}.`;
  }
  if (p.op === "O") return p.text ? `${cap(storySay(p.text.slice(0, -1)))}${p.wid === "a" ? ": that makes" : " is"} ${spoken(p.ans)}.` : `${cap(exprSay(p.tokens))} equals ${spoken(p.ans)}.`;
  if (p.op === "G") return p.kind === "t" ? `The next pair is ${spoken(p.x)}, ${spoken(p.y)}.` : `The point is ${spoken(p.x)}, ${spoken(p.y)}.`;
  return null;
}
