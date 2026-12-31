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
import { commas } from "./fourth.js";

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

/* ---------- spoken ---------- */
// The decimals in place-value names (the guide's number names), numbers in words.
const CMPW = { "<": "is less than", ">": "is greater than", "=": "is equal to" };
export function spokenFifth(p) {
  if (p.op === "V") {
    if (p.kind === "c") return "How many unit cubes make this box?";
    if (p.kind === "l") return `${cap(spoken(p.l))} by ${spoken(p.w)} in the bottom layer, ${spoken(p.h)} layers. What is the volume?`;
    if (p.kind === "f") return `A box is ${spoken(p.l)} by ${spoken(p.w)} by ${spoken(p.h)} ${UNIT_WORD[p.unit][1]}. What is its volume?`;
    if (p.kind === "b") return `The base is ${spoken(p.base)} square ${UNIT_WORD[p.unit][1]}. The height is ${spoken(p.h)}. What is the volume?`;
    return `The volume is ${spoken(p.vol)}. ${cap(spoken(p.l))} times ${spoken(p.w)} times what equals ${spoken(p.vol)}?`;
  }
  if (p.op === "N") {
    if (p.kind === "w") return `${cap(p.text)}. Write the number.`;
    if (p.kind === "e") return `${cap(numName(p.num))} equals ${p.terms.map((v, j) => (j === p.at ? "what" : numName(v))).join(" plus ")}?`;
    return `The ${spoken(Number(p.digit))} in ${numName(p.a)} is how many times the ${spoken(Number(p.digit))} in ${numName(p.b)}?`;
  }
  if (p.op === "Q") return p.kind === "d" ? `${cap(fracName(p.n, p.d))} equals what decimal?` : `${cap(decName(p.num))} equals what fraction?`;
  if (p.op === "○" && p.fd) return `Compare ${sideName(p.l)} and ${sideName(p.r)}.`;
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
    if (p.kind === "w") return p.dec ? `${cap(p.text)} is written ${String(p.num).split(".")[0] === "0" ? "zero" : wholeName(Math.floor(p.ans))} point ${p.num.split(".")[1].split("").map((c) => spoken(Number(c))).join(" ")}.` : `${cap(p.text)} has ${spoken(p.num.length)} digits: ${[...p.num].map((c) => spoken(Number(c))).join(", ")}.`;
    if (p.kind === "e") return `The missing part is ${numName(p.ans)}.`;
    return `It's ${spoken(p.ans)} times as much.`;
  }
  if (p.op === "Q") return p.kind === "d" ? `${cap(fracName(p.n, p.d))} is ${numName(p.ans)}.` : `${cap(decName(p.num))} is ${fracNameOf(p.ans)}.`;
  if (p.op === "○" && p.fd) return `${sideName(p.l)} ${CMPW[p.sym]} ${sideName(p.r)}`;
  return null;
}
