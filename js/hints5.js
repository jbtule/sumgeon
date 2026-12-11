// 5th grade's hints (the Parenthesis Pyramid, DESIGN.md §4.7), in the school's 5th grade guide's
// models: volume by layers, then the formulas; a place-value chart to billions and thousandths;
// a hundred grid for fractions and decimals. As every hint does, before answering it shows the
// way and at most its first step, never the answer; worked (after a miss), every step.
// hints.js hands it 5th grade's facts (isFifthHint) before 4th grade's, whose fraction comparisons
// would take a fraction against a decimal.
import { C, svg, txt, fitted, grid } from "./hints4.js";
import { volumeSvg, placeOf, shown } from "./fifth.js";

export const isFifthHint = (f) => "VNQ".includes(f.op) || (f.op === "○" && !!f.fd);
const pl = (n, one) => `${n} ${n === 1 ? one : one + "s"}`;

export function fifthHint(f, worked) {
  if (f.op === "V") return volumeHint(f, worked);
  if (f.op === "N") return f.kind === "w" ? wordHint(f, worked) : f.kind === "e" ? expandedHint(f, worked) : timesHint(f, worked);
  if (f.op === "Q") return f.kind === "d" ? toDecimalHint(f, worked) : toFractionHint(f, worked);
  return compareHint(f, worked);
}

/* ---------- volume (5.GM.B.4–5) ---------- */
const VOL_WHY = {
  c: "Volume: how many unit cubes fill the box. Count one layer (its rows of cubes), then count the layers, the way the guide builds the formula: a layer is the base, and the layers are the height.",
  l: "Volume by layers: the bottom layer is length × width cubes, and the box is that many layers high. Layers lead to the formula V = l × w × h.",
  f: "The formula V = l × w × h: the base (l × w) times the height. Multiply two edges first, then the third.",
  b: "V = B × h: B is the base's area, so the volume is the base times the height, however the base is shaped.",
  m: "A missing edge: multiply the two edges you know, then ask what times that makes the volume. Division undoes the multiplying."
};
function volumeHint(f, worked) {
  const end = worked ? f.ans : "?", lay = f.l * f.w;
  let say;
  if (f.kind === "c") say = worked ? `Bottom layer: ${f.l} × ${f.w} = ${lay}. ${pl(f.h, "layer")}: ${lay} × ${f.h} = ${f.ans}. Unit cubes = ${f.ans}` : `Count the bottom layer: ${f.l} rows of ${f.w}. Then count the layers. Unit cubes = ?`;
  else if (f.kind === "l") say = `Bottom layer: ${f.l} × ${f.w} = ${lay}. ${worked ? `${f.h} layers: ${lay} × ${f.h} = ${f.ans}.` : "How many layers?"} V = ${end}`;
  else if (f.kind === "f") say = worked ? `V = l × w × h. ${f.l} × ${f.w} = ${lay}, then ${lay} × ${f.h} = ${f.ans}. V = ${f.ans}` : `V = l × w × h. First ${f.l} × ${f.w} = ${lay}. Then times the height. V = ?`;
  else if (f.kind === "b") say = `V = B × h: the base times the height. ${f.base} × ${f.h} = ${end}`;
  else say = `V = l × w × h. ${f.l} × ${f.w} = ${lay}, so ${lay} × □ = ${f.vol}. ${worked ? `${f.vol} ÷ ${lay} = ${f.ans}. ` : ""}□ = ${end}`;
  return { model: fitted(volumeSvg(f, { hint: true, worked }), 80, "the box, with the hint on it"), say, grownups: VOL_WHY[f.kind] };
}

/* ---------- place value to billions and thousandths (5.NBT.A.1–3) ---------- */
// A place-value chart: the places from the number's biggest to its smallest, the digits filled
// in once worked (before answering, empty: writing them is what's asked).
const SHORT = { billions: "B", "hundred millions": "HM", "ten millions": "TM", millions: "M", "hundred thousands": "HTh", "ten thousands": "TTh", thousands: "Th", hundreds: "H", tens: "T", ones: "O", tenths: "t", hundredths: "h", thousandths: "th" };
const WHOLE = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions", "billions"], FRAC = ["tenths", "hundredths", "thousandths"];
function chartSvg(num, { fill = false, mark = -1, label }) {
  const [w, d = ""] = String(num).split("."), cols = WHOLE.slice(0, w.length).reverse().concat(FRAC.slice(0, d.length)), digits = [...w, ...d];
  const cw = 26, W = cols.length * cw + (d ? 8 : 0) + 8;
  let s = "";
  cols.forEach((c, i) => {
    const x = 4 + i * cw + (d && i >= w.length ? 8 : 0);
    s += `<rect x="${x}" y="4" width="${cw - 2}" height="44" rx="3" fill="${i === mark ? C.b : "none"}" fill-opacity="${i === mark ? 0.25 : 0}" stroke="${i === mark ? C.b : C.line}" stroke-width="${i === mark ? 2 : 1}"/>`;
    s += txt(x + cw / 2 - 1, 17, SHORT[c], 9, C.muted);
    if (fill) s += txt(x + cw / 2 - 1, 40, digits[i], 16, C.a);
  });
  if (d) s += `<circle cx="${4 + w.length * cw + 3}" cy="40" r="2.6" fill="${C.ink}"/>`;
  return svg(W, 52, s, label);
}
const PV_WHY = {
  w: "Number names: read each period (billions, millions, thousands, then the rest) and write its digits, with zeros in the places it skips. \"And\" is the decimal point: the last word names the smallest place (thousandths: three places after the point).",
  e: "Expanded form: each digit times its place. 35.072 = 30 + 5 + 0.07 + 0.002: a digit's place gives it its worth.",
  t: "Each place is worth ten times the place to its right (and a tenth of the place to its left). Count the places between the two digits: one place is ten times, two is a hundred times."
};
function wordHint(f, worked) {
  const dec = f.dec, places = dec ? f.num.split(".")[1].length : 0;
  const how = dec ? `"And" is the point. ${FRAC[places - 1][0].toUpperCase() + FRAC[places - 1].slice(1)}: ${pl(places, "place")} after the point. Fill the chart.` : "Write each period's digits, then 0s in the places it skips.";
  return { model: chartSvg(f.num, { fill: worked, label: worked ? `a place-value chart holding ${f.num}` : "an empty place-value chart" }), say: worked ? `${how} Number = ${f.num}` : `${how} Number = ?`, grownups: PV_WHY.w };
}
function expandedHint(f, worked) {
  const [w, d = ""] = String(f.num).split("."), place = placeOf(f.ans);
  const col = place.endsWith("ths") ? w.length + FRAC.indexOf(place) : w.length - 1 - WHOLE.indexOf(place);
  const digit = [...w, ...d][col], unit = place.endsWith("ths") ? shown(1 / 10 ** (FRAC.indexOf(place) + 1)) : 10 ** WHOLE.indexOf(place);
  const say = worked ? `The ${digit} is in the ${place} place: ${digit} × ${unit} = ${f.ans}. Missing part = ${f.ans}` : `The □ is the ${place} place. Which digit is there? What is it worth? Missing part = ?`;
  return { model: chartSvg(f.num, { fill: true, mark: col, label: `${shown(f.num)} in a place-value chart` }), say, grownups: PV_WHY.e };
}
function timesHint(f, worked) {
  const n = Math.round(Math.log10(f.ans));
  const say = worked ? `${pl(n, "place")} to the left: ${n === 1 ? "10" : n === 2 ? "10 × 10 = 100" : "10 × 10 × 10 = 1000"} times. □ = ${f.ans}` : `Each place to the left is worth ten times as much. How many places from ${f.b} to ${f.a}? □ = ?`;
  return { model: chartSvg(f.b, { fill: true, label: `${f.b} in a place-value chart` }), say, grownups: PV_WHY.t };
}

/* ---------- fractions and decimals (5.NF.A) ---------- */
const FD_WHY = {
  d: "A fraction as a decimal: make the bottom 10 or 100 with an equivalent fraction (3/4 = 75/100), then write the tenths or hundredths after the point. On a hundred grid, 3/4 shades 75 of the 100 squares.",
  f: "A decimal as a fraction: the places after the point name the bottom (tenths are 10, hundredths 100), the digits the top: 0.6 is 6/10. Any equivalent fraction counts; simplest is 3/5.",
  c: "Comparing a fraction and a decimal: write both as hundredths (or both as decimals), then compare: 3/4 is 75 hundredths, more than 0.7's 70."
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const hundredths = (t) => (String(t).includes("/") ? (([n, d]) => (n * 100) / d)(String(t).split("/").map(Number)) : Math.round(Number(t) * 100));
function toDecimalHint(f, worked) {
  const k = 100 / f.d, ten = f.d === 10 ? 1 : 10 % f.d === 0 && f.d !== 1 ? 10 / f.d : 0, cells = Math.round(f.ans * 100);
  const grid1 = grid(worked ? cells : 0, 8, C.a) + txt(110, 26, `${f.n}/${f.d}`, 16, C.a) + txt(110, 50, worked ? String(f.ans) : "?", 16, C.b);
  let say;
  if (f.d === 10) say = worked ? `${f.n}/10 is ${pl(f.n, "tenth")}: 1 place after the point. Decimal = ${f.ans}` : `${f.n}/10 is tenths: 1 place after the point. Decimal = ?`;
  else if (ten) say = worked ? `Make the bottom 10: ${f.d} × ${ten} = 10, so ${f.n}/${f.d} = ${f.n * ten}/10. Decimal = ${f.ans}` : `Make the bottom 10: ${f.d} × ${ten} = 10. Do the same to the top. Decimal = ?`;
  else say = worked ? `Make the bottom 100: ${f.d} × ${k} = 100, so ${f.n}/${f.d} = ${f.n * k}/100. Decimal = ${f.ans}` : `Make the bottom 100: ${f.d} × ${k} = 100. Do the same to the top. Decimal = ?`;
  return { model: svg(140, 68, grid1, `${f.n}/${f.d} on a hundred grid`), say, grownups: FD_WHY.d };
}
function toFractionHint(f, worked) {
  const places = f.num.split(".")[1].length, den = 10 ** places, top = Math.round(Number(f.num) * den), g = gcd(top, den);
  const unit = places === 1 ? "tenths" : "hundredths";
  const say = worked ? `${f.num} is ${top} ${unit}: ${top}/${den}${g > 1 ? ` = ${top / g}/${den / g}` : ""}. Fraction = ${f.ans}` : `${places === 1 ? "1 place after the point: tenths" : "2 places after the point: hundredths"}. Write the digits over ${den}. Fraction = ?`;
  const s = grid(Math.round(Number(f.num) * 100), 8, C.a) + txt(110, 26, f.num, 16, C.a) + txt(110, 50, worked ? f.ans : "?", 16, C.b);
  return { model: svg(140, 68, s, `${f.num} on a hundred grid`), say, grownups: FD_WHY.f };
}
function compareHint(f, worked) {
  const a = hundredths(f.l), b = hundredths(f.r);
  let s = grid(a, 8, C.a) + grid(b, 96, C.b) + txt(38, 76, f.l, 12, C.a) + txt(126, 76, f.r, 12, C.b);
  if (worked && f.sym !== "=") s += `<rect x="${f.sym === "<" ? 92 : 4}" y="0" width="68" height="68" rx="6" fill="none" stroke="${C.a}" stroke-width="3"/>`;
  const as = (t, h) => (String(t).includes("/") ? `${t} is ${h}/100` : `${t} is ${h} hundredths`);
  const say = worked ? `Both as hundredths: ${as(f.l, a)}, ${as(f.r, b)}. ${f.l} ${f.sym} ${f.r}` : `Write both as hundredths. ${String(f.l).includes("/") ? f.l : f.r} is how many hundredths? Which grid shades more? ${f.l} ? ${f.r}`;
  return { model: svg(164, 82, s, `${f.l} and ${f.r} on hundred grids`), say, grownups: FD_WHY.c };
}
