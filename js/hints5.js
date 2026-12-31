// 5th grade's hints (the Parenthesis Pyramid, DESIGN.md §4.7), in the school's 5th grade guide's
// models: volume by layers, then the formulas; a place-value chart to billions and thousandths;
// a hundred grid for fractions and decimals. As every hint does, before answering it shows the
// way and at most its first step, never the answer; worked (after a miss), every step.
// hints.js hands it 5th grade's facts (isFifthHint) before 4th grade's, whose fraction comparisons
// would take a fraction against a decimal.
import { C, svg, txt, fitted, grid, areaModelHint, partialHint, stepsSvg } from "./hints4.js";
import { volumeSvg, placeOf, shown, SUP, CONV_STORIES, solidSvg, rulesSvg, exprText } from "./fifth.js";
import { gridSvg, gridXY } from "./keypads.js";
import { UNITS as CONV } from "./fourth.js";
import { categorySvg, ATTR_WORDS, SIDES, article } from "./shapes.js";

export const isFifthHint = (f) => "VNQASXYTUCHBOG".includes(f.op) || (f.op === "○" && (!!f.fd || !!f.d5));
const pl = (n, one) => `${n} ${n === 1 ? one : one + "s"}`;

export function fifthHint(f, worked) {
  if (f.op === "V") return volumeHint(f, worked);
  if (f.op === "N" && f.kind === "p") return powHint(f, worked);
  if (f.op === "N" && "xdm".includes(f.kind)) return slideHint(f, worked);
  if (f.op === "Q" && f.kind === "r") return round5Hint(f, worked);
  if (f.op === "A") return f.kind === "e" ? estimateHint(f, worked) : decSumHint(f, worked);
  if (f.op === "S") return f.kind === "e" ? benchHint(f, worked) : unlikeHint(f, worked);
  if (f.op === "X") return mul5Hint(f, worked);
  if (f.op === "Y") return div5Hint(f, worked);
  if (f.op === "T") return f.kind === "s" ? scaleHint(f, worked) : f.kind === "o" ? ofHint(f, worked) : f.kind === "w" ? groupsHint(f, worked) : areaFracHint(f, worked);
  if (f.op === "U") return f.kind === "w" ? howManyHint(f, worked) : shareHint(f, worked);
  if (f.op === "C") return convHint(f, worked);
  if (f.op === "H") return f.kind === "s" ? hierHint(f, worked) : solidHint(f, worked);
  if (f.op === "B") return rulesHint(f, worked);
  if (f.op === "O") return orderHint(f, worked);
  if (f.op === "G") return f.kind === "t" ? pairHint(f, worked) : planeHint(f, worked);
  if (f.op === "○" && f.d5) return cmp5Hint(f, worked);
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

/* ---------- chapter 2 (5.NBT.A.2–4, 5.NBT.B.7, 5.NF.B.6) ---------- */
// No shortcut that gets the answer without the idea: no "move the decimal point", "count the
// decimal places" or "add a zero"; digits slide places in a chart, an empty place is 0, and
// unlike fractions are recut on their bars.
const PLACE_SHORT = { 1: "O", 10: "T", 100: "H", 1000: "Th" }, DEC_SHORT = ["t", "h", "th"];
const DEC_NAMES = ["tenths", "hundredths", "thousandths"], WHOLE_NAMES = ["ones", "tens", "hundreds", "thousands"];
// Numbers in place-value columns, lined up at the point: [{ cols, rows: [[digit or ""]] }].
function columns(nums) {
  const W = Math.max(...nums.map((t) => String(t).split(".")[0].length)), D = Math.max(...nums.map((t) => (String(t).split(".")[1] || "").length));
  const rows = nums.map((t) => { const [w, d = ""] = String(t).split("."); return [...Array(W - w.length).fill(""), ...w, ...d, ...Array(D - d.length).fill("")]; });
  return { W, D, rows };
}
// The chart: each column headed by its place, the point between the ones and the tenths. mark: a
// column outlined in coral; empty: an empty place drawn as a dashed box (it's a 0).
function placeChart({ W, D, rows }, { mark = -1, colors = [C.a, C.b, C.b], empty = true, line = -1 } = {}) {
  const cw = 24, rh = 24, x0 = 6, n = W + D, gap = D ? 8 : 0, X = (i) => x0 + i * cw + (i >= W ? gap : 0), Wd = X(n - 1) + cw + 6;
  let s = "";
  for (let i = 0; i < n; i++) {
    const head = i < W ? PLACE_SHORT[10 ** (W - 1 - i)] : DEC_SHORT[i - W];
    s += txt(X(i) + cw / 2 - 1, 13, head, 9, C.muted);
    if (i === mark) s += `<rect x="${X(i)}" y="2" width="${cw - 2}" height="${18 + rows.length * rh}" rx="3" fill="${C.b}" fill-opacity=".2" stroke="${C.b}" stroke-width="2"/>`;
    rows.forEach((r, j) => {
      const y = 18 + j * rh;
      if (r[i] !== "" && r[i] != null) s += txt(X(i) + cw / 2 - 1, y + 18, r[i], 16, colors[j] || C.a);
      else if (empty && i >= W && j !== line) s += `<rect x="${X(i) + 3}" y="${y + 3}" width="${cw - 8}" height="${rh - 6}" rx="2" fill="none" stroke="${C.line}" stroke-dasharray="3 2"/>`;
    });
  }
  if (line >= 0) s += `<line x1="${x0}" y1="${18 + line * rh - 1}" x2="${Wd - 4}" y2="${18 + line * rh - 1}" stroke="${C.ink}" stroke-width="2"/>`;
  if (D) rows.forEach((r, j) => { if (j !== line || r.some((c) => c !== "")) s += `<circle cx="${X(W) - gap / 2}" cy="${18 + j * rh + 18}" r="2.4" fill="${C.ink}"/>`; });
  return { s, w: Wd, h: 22 + rows.length * rh };
}
const placeName = (W, i) => (i < W ? WHOLE_NAMES[W - 1 - i] : DEC_NAMES[i - W]);

// Comparing decimals (0.305 ○ 0.35): both in one chart lined up at the point, the place that
// decides outlined; an empty place is 0, so a longer decimal isn't bigger.
function cmp5Hint(f, worked) {
  const c = columns([f.l, f.r]), digit = (r, i) => Number(r[i] || 0), at = c.rows[0].findIndex((_, i) => digit(c.rows[0], i) !== digit(c.rows[1], i));
  const same = at < 0 ? [] : c.rows[0].slice(0, at).map((_, i) => placeName(c.W, i)).filter((p, i) => c.rows[0][i] !== "" || c.rows[1][i] !== "");
  const { s, w, h } = placeChart(c, { mark: at, colors: [C.a, C.b] });
  const lead = "Line up the points. An empty place is a 0.";
  let say;
  if (at < 0) say = worked ? `${lead} Every place matches. ${f.l} = ${f.r}` : `${lead} Compare each place from the left. ${f.l} ? ${f.r}`;
  else {
    const where = `${same.length ? `Same ${same.length > 1 ? same.slice(0, -1).join(", ") + " and " + same[same.length - 1] : same[0]}. ` : ""}Then the ${placeName(c.W, at)}: ${digit(c.rows[0], at)} and ${digit(c.rows[1], at)}.`;
    say = `${lead} ${where} ${f.l} ${worked ? f.sym : "?"} ${f.r}`;
  }
  return { model: svg(w, h, s, `${f.l} and ${f.r} in a place-value chart`), say,
    grownups: "Comparing decimals: line them up at the point and compare from the left, place by place. An empty place is a 0, so 0.35 (35 hundredths, 350 thousandths) is more than 0.305: longer isn't bigger." };
}

// Rounding (4.68 ≈ □, nearest tenth): the Tower's number line, a place further.
const fix = (v, p) => (p > 0 ? v.toFixed(p) : shown(String(Math.round(v))));
function round5Hint(f, worked) {
  const u = Math.round(Number(f.to) * 1000), n = Math.round(Number(f.num) * 1000), lo = Math.floor(n / u) * u, hi = lo + u, mid = lo + u / 2;
  const p = Math.max(0, -Math.round(Math.log10(Number(f.to)))), L = fix(lo / 1000, p), H = fix(hi / 1000, p), M = Number.isInteger(mid / 1000) ? shown(String(mid / 1000)) : (mid / 1000).toFixed(p + 1), N = shown(f.num);
  const x = (v) => 24 + ((v - lo) / u) * 200;
  let s = `<line x1="8" y1="40" x2="240" y2="40" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>`;
  for (const [v, t, col] of [[lo, L, C.ink], [mid, M, C.muted], [hi, H, C.ink]]) s += `<line x1="${x(v)}" y1="33" x2="${x(v)}" y2="47" stroke="${col}" stroke-width="2.5"/>` + txt(x(v), 64, t, t.length > 8 ? 9 : 12, col);
  s += `<circle cx="${x(n)}" cy="40" r="6" fill="${C.b}"/>` + txt(x(n), 22, N, N.length > 8 ? 10 : 13, C.b);
  const where = n === mid ? "is halfway, and halfway rounds up" : n > mid ? "is past halfway" : "is before halfway";
  const say = worked ? `${N} is between ${L} and ${H}. Halfway is ${M}, and ${N} ${where}. □ = ${f.ans}`
    : n === mid ? `Find the ${f.place}s on each side. ${N} is exactly halfway. Which way does halfway round? □ = ?` : `Find the ${f.place}s on each side. Halfway is ${M}. Is ${N} before or past halfway? □ = ?`;
  return { model: svg(248, 70, s, `${N} on a number line between ${f.place}s`), say,
    grownups: "Rounding on a number line, as in 3rd and 4th grade, a place further: find the two tenths (or hundredths, or millions) the number sits between and which it's closer to. Halfway rounds up." };
}

// Powers of 10: 10³ as 10 × 10 × 10; × 10² and ÷ 10² as each digit sliding places in the chart,
// the first slide drawn; metric units as powers of 10.
const tens = (e) => Array(e).fill("10").join(" × ");
function powHint(f, worked) {
  const s = txt(6, 30, `10${SUP[f.e]}`, 20, C.a, "start") + (f.e > 1 ? txt(56, 30, `= ${tens(f.e)}`, 14, C.ink, "start") : "");
  let say;
  if (f.e === 1) say = `The little 1 says how many tens are multiplied: just one. □ = ${worked ? f.ans : "?"}`;
  else if (worked) say = `10${SUP[f.e]} is ${f.e} tens multiplied: ${tens(f.e)} = ${f.ans}. □ = ${f.ans}`;
  else say = `10${SUP[f.e]} is ${f.e} tens multiplied: ${tens(f.e)}. ${f.e > 2 ? `${tens(f.e - 1)} = ${10 ** (f.e - 1)}. Then × 10 once more. ` : ""}□ = ?`;
  return { model: svg(64 + f.e * 30, 40, s, `10 to the power ${f.e}, as tens multiplied`), say,
    grownups: "A power of 10: the exponent says how many 10s are multiplied. 10³ = 10 × 10 × 10 = 1,000: a 1 and three zeros, because each × 10 moves the 1 a place to the left." };
}
// The digits after one slide: × 10 or ÷ 10, as a written number.
const slid = (t, times) => { const v = Math.round(Number(t) * 1000) * (times ? 10 : 1) / (times ? 1 : 10) / 1000; return String(Math.round(v * 10000) / 10000); };
function slideHint(f, worked) {
  const times = f.kind === "x" || (f.kind === "m" && f.per > 1), e = f.kind === "m" ? Math.round(Math.abs(Math.log10(f.per))) : f.e, num = f.num;
  const first = slid(num, times), rows = worked ? [num, String(f.ans)] : e > 1 ? [num, first] : [num];
  const { s, w, h } = placeChart(columns(rows), { empty: false });
  const way = times ? "left" : "right", worth = times ? "ten times as much" : "a tenth as much";
  const unit = f.kind === "m" ? (times ? `1 ${f.from} is ${f.per} ${f.to}: × 10${SUP[e]}. ` : `${Math.round(1 / f.per)} ${f.from} make 1 ${f.to}: ÷ 10${SUP[e]}. `) : "";
  const slides = e === 1 ? `Each digit slides 1 place ${way}, to a place worth ${worth}.` : `Each digit slides ${e} places ${way}, one place for each 10.`;
  const say = worked ? `${unit}${slides} ${shown(num)} becomes ${shown(String(f.ans))}. □ = ${f.ans}`
    : `${unit}${slides}${e > 1 ? ` First slide: ${shown(num)} becomes ${shown(first)}.` : ""} □ = ?`;
  return { model: svg(Math.max(w, 60), h, s, `${shown(num)} in a place-value chart${!worked && e > 1 ? ", and after one slide" : ""}`), say,
    grownups: "Multiplying by 10 makes each digit worth ten times as much, so every digit moves one place to the left (dividing, one place to the right); 10² is two places. The decimal point doesn't move: the digits do. Metric units are powers of 10 apart (1 m = 100 cm = 10² cm)." };
}

// Adding and subtracting decimals: an estimate first, then stacked with the places lined up (an
// empty place a dashed box: it's 0), the first column worked.
function estimateHint(f, worked) {
  const sign = f.sub ? "−" : "+";
  let s = txt(40, 20, f.a, 15, C.a) + txt(40, 46, `≈ ${f.ra}`, 15, C.ink) + txt(80, 20, sign, 15, C.ink) + txt(124, 20, f.b, 15, C.b);
  if (worked) s += txt(124, 46, `≈ ${f.rb}`, 15, C.ink);
  const say = worked ? `${f.a} is about ${f.ra}, ${f.b} is about ${f.rb}. ${f.ra} ${sign} ${f.rb} = ${f.ans}. Estimate = ${f.ans}`
    : `Round each to the nearest whole number: ${f.a} is about ${f.ra}. Then ${f.b}. Estimate = ?`;
  return { model: svg(168, 54, s, `${f.a} ${sign} ${f.b}, each rounded`), say,
    grownups: "Estimating first: round each decimal to a whole number and add or take away. 3.98 + 2.1 is about 4 + 2 = 6, so the sum's point goes after the 6: it's how a 5th grader checks where the point goes, without a rule about counting places." };
}
function decSumHint(f, worked) {
  const sign = f.sub ? "−" : "+", c = columns([f.a, f.b]), n = c.W + c.D, last = n - 1, d = (j) => Number(c.rows[j][last] || 0);
  const ra = Math.round(Number(f.a)), rb = Math.round(Number(f.b)), est = f.sub ? ra - rb : ra + rb;
  const ok = !f.sub || d(0) >= d(1), firstDigit = f.sub ? d(0) - d(1) : (d(0) + d(1)) % 10, place = DEC_NAMES[c.D - 1] || "ones";
  const full = columns([f.a, f.b, Number(f.ans).toFixed(c.D)]), W = full.W;
  const rows = worked ? full.rows : [...columns([f.a, f.b, "0".repeat(W)]).rows.slice(0, 2), Array(W + c.D).fill("").map((_, i) => (i === W + c.D - 1 && ok ? String(firstDigit) : ""))];
  const { s, w, h } = placeChart({ W, D: c.D, rows }, { line: 2, colors: [C.a, C.b, C.ink] });
  const cap = place[0].toUpperCase() + place.slice(1);
  const lone = c.rows.findIndex((r) => r[last] === ""), only = lone < 0 ? null : [f.a, f.b][1 - lone];
  const step = only && (!f.sub || lone === 1) ? `${cap}: only ${only} has any: ${firstDigit}.` : !ok ? `${cap}: ${d(0)} − ${d(1)}: not enough, so regroup from the left first.` : f.sub ? `${cap}: ${d(0)} − ${d(1)} = ${firstDigit}.` : d(0) + d(1) >= 10 ? `${cap}: ${d(0)} + ${d(1)} = ${d(0) + d(1)}: carry 1 to the left.` : `${cap}: ${d(0)} + ${d(1)} = ${firstDigit}.`;
  const say = worked ? `About ${ra} ${sign} ${rb} = ${est}. Line up the points, then ${f.sub ? "take away" : "add"} each place from the right. ${f.sub ? "Difference" : "Sum"} = ${f.ans}`
    : `About ${ra} ${sign} ${rb}. Line up the points: an empty place is 0. ${step} Then the next place. ${f.sub ? "Difference" : "Sum"} = ?`;
  return { model: svg(Math.max(w, 100), h, s, `${f.a} ${sign} ${f.b}, lined up at the point`), say,
    grownups: "Adding and subtracting decimals: estimate first (3.45 + 2.8 is about 3 + 3), then line up the places, tenths under tenths, and add or take away each place from the right, regrouping as with whole numbers. An empty place is 0 (2.8 is 2 and 8 tenths, no hundredths)." };
}

// Unlike fractions (5.NF.B.6): fraction bars of one whole, each cut into its own parts and shaded;
// recut (dashed) into the common parts, nothing counted. More or less than 1: the bigger one's gap
// to 1, against the other.
const FR_NAME = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths", 15: "fifteenths", 20: "twentieths", 24: "twenty-fourths" };
function bar(y, F, color, { recut = 0, label, gap = false } = {}) {
  const x0 = 46, W = 160, pw = W / F.d;
  let s = txt(x0 - 6, y + 15, label || `${F.n}/${F.d}`, 12, color, "end");
  s += `<rect x="${x0}" y="${y}" width="${W}" height="20" fill="none" stroke="${C.ink}" stroke-width="1.8"/>`;
  s += `<rect x="${x0}" y="${y}" width="${pw * F.n}" height="20" fill="${color}" fill-opacity=".55"/>`;
  if (gap) s += `<rect x="${x0 + pw * F.n}" y="${y - 2}" width="${W - pw * F.n}" height="24" fill="none" stroke="${C.b}" stroke-width="2" stroke-dasharray="4 3"/>`;
  for (let i = 1; i < F.d; i++) s += `<line x1="${x0 + i * pw}" y1="${y}" x2="${x0 + i * pw}" y2="${y + 20}" stroke="${C.ink}" stroke-width="1.4"/>`;
  if (recut && recut !== F.d) for (let i = 1; i < recut; i++) s += `<line x1="${x0 + (i * W) / recut}" y1="${y}" x2="${x0 + (i * W) / recut}" y2="${y + 20}" stroke="${C.ink}" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 2"/>`;
  return s;
}
const fr = (F) => `${F.n}/${F.d}`;
function benchHint(f, worked) {
  const [big, small] = f.l.n / f.l.d >= f.r.n / f.r.d ? [f.l, f.r] : [f.r, f.l], gap = { n: big.d - big.n, d: big.d };
  const cmp = small.n * gap.d - gap.n * small.d, word = cmp > 0 ? "more than" : cmp < 0 ? "less than" : "the same as";
  const result = f.sym === "B" ? "bigger than 1" : f.sym === "S" ? "smaller than 1" : "exactly 1";
  const s = bar(4, big, C.a, { gap: true }) + bar(34, small, C.b);
  const say = worked ? `${fr(big)} is ${fr(gap)} short of 1, and ${fr(small)} is ${word} ${fr(gap)}: ${f.expr} is ${result}.`
    : `${fr(big)} is ${fr(gap)} short of 1. Is ${fr(small)} more or less than ${fr(gap)}?`;
  return { model: svg(212, 58, s, `${fr(big)} and ${fr(small)} on fraction bars`), say,
    grownups: "Estimating with benchmarks before adding: how far is the bigger fraction from 1, and is the other more or less than that? 3/4 is 1/4 short of 1, and 1/2 is more than 1/4, so 1/2 + 3/4 is more than 1. It checks the sum before it's worked out." };
}
function unlikeHint(f, worked) {
  const D = f.D, L = f.l, R = f.r, k = (F) => D / F.d, Lf = { n: L.n * k(L), d: D }, Rf = { n: R.n * k(R), d: D };
  const names = L.d === R.d ? FR_NAME[L.d] : `${cap1(FR_NAME[L.d])} and ${FR_NAME[R.d]}`;
  const cut = L.d === D ? `Cut the ${FR_NAME[R.d]} into ${FR_NAME[D]}` : R.d === D ? `Cut the ${FR_NAME[L.d]} into ${FR_NAME[D]}` : `Cut both into ${FR_NAME[D]}`;
  const sign = f.sub ? "−" : "+", mixed = f.kind === "m";
  const s = bar(4, L, C.a, { recut: D, label: mixed ? `${L.w} ${fr(L)}` : fr(L) }) + bar(34, R, C.b, { recut: D, label: mixed ? `${R.w} ${fr(R)}` : fr(R) });
  const ask = f.kind === "g" ? `${cap1(FR_NAME[D])} = ` : mixed ? "Mixed number = " : "Fraction = ";
  const end = f.kind === "g" ? f.T : f.ans;
  let say;
  if (worked) {
    const parts = `${[L, R].map((F, i) => (F.d === D ? "" : `${fr(F)} is ${fr([Lf, Rf][i])}`)).filter(Boolean).join(", ")}. ${fr(Lf)} ${sign} ${fr(Rf)} = ${f.kind === "m" ? f.num : f.T}/${D}.`;
    say = `${mixed ? `Wholes: ${L.w} ${sign} ${R.w} = ${f.whole}. ` : ""}${parts} ${ask}${end}`;
  } else say = `${mixed ? `${f.sub ? "Take away" : "Add"} the wholes, then the fractions. ` : ""}${names} aren't the same size. ${cut}, then ${f.sub ? "take away" : "add"}. ${ask}?`;
  return { model: svg(212, 58, s, `${fr(L)} and ${fr(R)} on fraction bars${worked ? "" : `, cut again into ${FR_NAME[D]}`}`), say,
    grownups: "Adding unlike fractions: halves and thirds aren't the same size, so they can't be added as they are. Cut both into the same size of piece (sixths: 1/2 is 3/6, 1/3 is 2/6), then add the pieces. On fraction bars the recut is something a kid can see, not a rule for the denominators." };
}
const cap1 = (t) => t[0].toUpperCase() + t.slice(1);


/* ---------- chapter 3 (5.NBT.B.5–7, 5.NF.B.4–7) ---------- */
// Multiplying and dividing: whole numbers on the Forge's area model and partial quotients; decimals
// as tenths and hundredths ("0.3 is 3 tenths"), never by counting the places after the point;
// tenths × tenths on a hundred grid, one shaded each way.
const UNIT_OF = ["ones", "tenths", "hundredths", "thousandths"], UNIT1 = ["one", "tenth", "hundredth", "thousandth"];
const decPlaces = (t) => (String(t).split(".")[1] || "").length;
// A decimal as a count of its smallest place: "0.3" → [3, "tenths"], "2.45" → [245, "hundredths"].
const asUnits = (t, p = decPlaces(t)) => [Math.round(Number(t) * 10 ** p), UNIT_OF[p]];
const unitSay = (t, p) => { const [n, u] = asUnits(t, p); return `${shown(t)} is ${n} ${n === 1 ? UNIT1[UNIT_OF.indexOf(u)] : u}`; };
function mul5Hint(f, worked) {
  if (f.kind === "w") return areaModelHint({ op: "×", x: f.x, y: f.y, ans: f.ans }, worked);
  const pa = decPlaces(f.a), pb = decPlaces(f.b), [na] = asUnits(f.a), [nb] = asUnits(f.b), U = UNIT_OF[pa + pb], end = worked ? f.ans : "?";
  // Tenths by tenths under 1 (0.3 × 0.4): a hundred grid, 3 tenths shaded one way and 4 the other;
  // the overlap is hundredths, counted once worked.
  if (f.kind === "t" && pa === 1 && pb === 1 && f.x < 1 && f.y < 1) {
    let s = "";
    for (let i = 0; i < 100; i++) {
      const c = Math.floor(i / 10), r = i % 10, inA = c < na, inB = r >= 10 - nb;
      const fill = worked && inA && inB ? C.b : inA ? C.a : inB ? C.b : "none", op = worked && inA && inB ? 0.9 : 0.35;
      s += `<rect x="${8 + c * 6}" y="${4 + r * 6}" width="6" height="6" fill="${fill}" fill-opacity="${op}" stroke="${C.line}" stroke-width=".6"/>`;
    }
    s += `<rect x="8" y="4" width="60" height="60" fill="none" stroke="${C.ink}" stroke-width="1.5"/>` + txt(110, 26, `${f.a} × ${f.b}`, 13, C.a) + txt(110, 50, worked ? String(f.ans) : "?", 15, C.b);
    const say = worked ? `Shade ${na} tenths one way and ${nb} tenths the other. They overlap in ${na * nb} hundredths. Product = ${f.ans}`
      : `Shade ${na} columns and ${nb} rows of the hundred grid. Each square is a hundredth. How many squares overlap? Product = ?`;
    return { model: svg(150, 68, s, `${f.a} times ${f.b} on a hundred grid`), say,
      grownups: "Tenths times tenths on a hundred grid: 0.3 is 3 of the 10 columns, 0.4 is 4 of the 10 rows, and where they overlap is the product, 12 of the 100 squares: 0.12. A tenth of a tenth is a hundredth, which is why the product is in hundredths." };
  }
  // Otherwise in units: 0.3 × 4 is 3 tenths, 4 times; 1.5 × 0.3 is 15 tenths × 3 tenths, and a
  // tenth of a tenth is a hundredth. An estimate first, so the size is checked.
  const est = Math.round(f.x) * Math.round(f.y);
  const first = pb ? `${unitSay(f.a)} and ${unitSay(f.b)}. A ${UNIT1[pa]} of a ${UNIT1[pb]} is a ${UNIT1[pa + pb]}.` : `${unitSay(f.a)}. ${f.b} times ${na} ${UNIT_OF[pa]}.`;
  const say = worked ? `${first} ${na} × ${nb} = ${na * nb} ${U}. Product = ${f.ans}`
    : `${first} Multiply ${na} × ${nb}: how many ${U}? ${est ? `It's about ${Math.round(f.x)} × ${Math.round(f.y)}. ` : ""}Product = ?`;
  const s = txt(8, 20, `${f.a} = ${na} ${UNIT_OF[pa]}`, 12, C.a, "start") + (pb ? txt(8, 40, `${f.b} = ${nb} ${UNIT_OF[pb]}`, 12, C.b, "start") : txt(8, 40, `× ${f.b}`, 12, C.b, "start")) + txt(8, 60, worked ? `${na * nb} ${U}` : `? ${U}`, 12, C.ink, "start");
  return { model: svg(170, 66, s, `${f.a} times ${f.b}, in ${U}`), say,
    grownups: "Multiplying decimals with place value: 0.3 × 4 is 3 tenths four times, 12 tenths, 1.2; 1.5 × 0.3 is 15 tenths times 3 tenths, and a tenth of a tenth is a hundredth, so 45 hundredths. An estimate (about 2 × 0.3) checks where the point goes, without a rule about counting decimal places." };
}
function div5Hint(f, worked) {
  if (f.kind === "w") {
    const h = partialHint({ op: "÷", x: f.x, y: f.y, ans: f.ans }, worked);
    return Object.assign(h, { grownups: "Dividing by a two-digit number with partial quotients: take away a friendly number of groups (24 × 30 = 720), see what's left, then take away more groups and add up how many. On the area model, it's the missing side of a rectangle." });
  }
  const end = worked ? f.ans : "?";
  let say, s;
  if (f.kind === "d") {
    const [n, u] = asUnits(f.a);
    say = worked ? `${unitSay(f.a)}. Shared among ${f.b}: ${n / f.b} ${u} each. Quotient = ${f.ans}` : `${unitSay(f.a)}. Share them among ${f.b}: how many ${u} each? Quotient = ?`;
    s = txt(8, 22, `${f.a} is ${n} ${u}`, 13, C.a, "start") + txt(8, 46, `shared by ${f.b}: ${worked ? n / f.b : "?"} ${u} each`, 13, C.b, "start");
  } else if (Number.isInteger(f.x)) {
    // A whole number by a decimal (6 ÷ 0.5): how many fit in 1 whole, then in all the wholes.
    const per = Math.round(1 / f.y);
    say = worked ? `${per} of ${f.b} make 1 whole. ${f.a} wholes: ${f.a} × ${per} = ${f.ans}. Quotient = ${f.ans}` : `How many ${f.b}s make 1 whole? Then in ${f.a} wholes? Quotient = ?`;
    s = "";
    const w = 150 / f.x;
    for (let i = 0; i < f.x; i++) {
      s += `<rect x="${8 + i * w}" y="10" width="${w - 2}" height="22" fill="${C.a}" fill-opacity=".2" stroke="${C.ink}" stroke-width="1.5"/>`;
      if (!i || worked) for (let j = 1; j < per; j++) s += `<line x1="${8 + i * w + (j * (w - 2)) / per}" y1="10" x2="${8 + i * w + (j * (w - 2)) / per}" y2="32" stroke="${C.b}" stroke-width="1.4"/>`;
    }
    s += txt(8, 50, `${f.a} wholes, cut into ${f.b}s`, 11, C.muted, "start");
  } else {
    // A decimal by a decimal (1.2 ÷ 0.3): both in tenths, 12 tenths ÷ 3 tenths.
    const p = Math.max(decPlaces(f.a), decPlaces(f.b)), [na, u] = asUnits(f.a, p), [nb] = asUnits(f.b, p);
    say = worked ? `${unitSay(f.a, p)} and ${unitSay(f.b, p)}. ${na} ÷ ${nb} = ${f.ans}. Quotient = ${f.ans}` : `${unitSay(f.a, p)} and ${unitSay(f.b, p)}. How many ${nb}s in ${na}? Quotient = ?`;
    s = txt(8, 22, `${f.a} = ${na} ${u}`, 13, C.a, "start") + txt(8, 46, `${f.b} = ${nb} ${u}`, 13, C.b, "start");
  }
  return { model: svg(170, 56, s, `${f.a} divided by ${f.b}`), say: say.replace(/\s+/g, " "),
    grownups: "Dividing decimals with place value: 4.8 is 48 tenths, shared by 4 is 12 tenths (1.2); 6 ÷ 0.5 asks how many halves fit in 6 (two in each whole, so 12). Same-size units make it a whole-number division, without a rule about moving the point." };
}

// Multiplying fractions (5.NF.B.4–5): scaling first, before any multiplying; a whole times a
// fraction as equal groups; a fraction of a number as equal groups taken; a fraction times a
// fraction on the guide's area model (a square cut both ways, the overlap counted).
function fbar(x, y, w, F, color, { shade = F.n, dash = false } = {}) {
  const pw = w / F.d;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="18" fill="none" stroke="${C.ink}" stroke-width="1.6"${dash ? ' stroke-dasharray="4 3"' : ""}/>`;
  s += `<rect x="${x}" y="${y}" width="${pw * Math.min(shade, F.d)}" height="18" fill="${color}" fill-opacity=".55"/>`;
  for (let i = 1; i < F.d; i++) s += `<line x1="${x + i * pw}" y1="${y}" x2="${x + i * pw}" y2="${y + 18}" stroke="${C.ink}" stroke-width="1.1"/>`;
  return s;
}
function scaleHint(f, worked) {
  const { n, d } = f.F, cmp = n > d ? "more than" : n < d ? "less than" : "the same as";
  const W = 90, s = txt(40, 16, "1", 12, C.ink, "end") + fbar(46, 4, W, { n: d, d }, C.muted) + txt(40, 42, `${n}/${d}`, 12, C.a, "end")
    + fbar(46, 30, W, { n: Math.min(n, d), d }, C.a) + (n > d ? fbar(46 + W + 4, 30, W, { n: n - d, d }, C.a, { dash: true }) : "");
  const result = f.sym === "B" ? `bigger than ${f.w}` : f.sym === "S" ? `smaller than ${f.w}` : `the same as ${f.w}`;
  const say = worked ? `${n}/${d} is ${cmp} 1, so ${f.w} × ${n}/${d} is ${result}.` : `${f.w} × 1 = ${f.w}. Is ${n}/${d} more or less than 1?`;
  return { model: svg(n > d ? 240 : 146, 52, s, `1 whole and ${n}/${d} on fraction bars`), say,
    grownups: "Multiplying as scaling (5.NF.B.5): times a fraction less than 1 makes a number smaller, more than 1 bigger, and equal to 1 (4/4) the same. Comparing the fraction to 1 tells the size of the product before multiplying." };
}
function groupsHint(f, worked) {
  const { A, B } = f, k = A.n, W = Math.min(46, 200 / k);
  let s = "";
  for (let i = 0; i < k; i++) s += fbar(4 + i * (W + 4), 6, W, B, i ? C.b : C.a);
  const add = Array(k).fill(`${B.n}/${B.d}`).join(" + ");
  const say = worked ? `${k} groups of ${B.n}/${B.d}: ${add} = ${k * B.n}/${B.d}. Fraction = ${f.ans}` : `${k} groups of ${B.n}/${B.d}: ${add}. How many ${FR_NAME[B.d]} in all? Fraction = ?`;
  return { model: svg(8 + k * (W + 4), 30, s, `${k} groups of ${B.n}/${B.d}`), say,
    grownups: "A whole number times a fraction as equal groups: 4 × 2/3 is four groups of 2/3, 8 thirds in all. The pieces stay thirds; only how many changes. Any equivalent fraction counts (8/3 or 16/6)." };
}
function ofHint(f, worked) {
  // The groups side by side, each a column of dots in its own ring; the first gold before answering,
  // the groups taken gold once worked.
  const { n, d } = f.F, each = f.w / d, R = 6, gw = 2 * R + 8, W = d * gw;
  let s = "";
  for (let g = 0; g < d; g++) {
    const x = 4 + g * gw, on = worked ? g < n : g === 0;
    s += `<rect x="${x}" y="2" width="${gw - 4}" height="${each * (2 * R + 2) + 4}" rx="6" fill="none" stroke="${on ? C.a : C.line}" stroke-width="1.5"/>`;
    for (let i = 0; i < each; i++) s += `<circle cx="${x + (gw - 4) / 2}" cy="${4 + i * (2 * R + 2) + R + 1}" r="${R - 1}" fill="${on ? C.a : "none"}" stroke="${C.ink}" stroke-width="1.2"/>`;
  }
  const H = each * (2 * R + 2) + 8;
  const say = worked ? `Cut ${f.w} into ${d} equal groups: ${f.w} ÷ ${d} = ${each} in each. ${n} groups: ${n} × ${each} = ${f.ans}. □ = ${f.ans}`
    : `Cut ${f.w} into ${d} equal groups: ${f.w} ÷ ${d} = ${each} in each. Then take ${n} of the groups. □ = ?`;
  return { model: svg(W + 8, H, s, `${f.w} in ${d} equal groups`), say,
    grownups: "A fraction of a number: 2/3 of 12 is 12 cut into 3 equal groups (4 in each) and 2 of them taken, 8. It's the same as 2/3 × 12, which the guide builds toward." };
}
function areaFracHint(f, worked) {
  const { A, B } = f, S = 72, cw = S / A.d, rh = S / B.d;
  let s = "";
  for (let c = 0; c < A.d; c++) for (let r = 0; r < B.d; r++) {
    const inA = c < A.n, inB = r < B.n, both = inA && inB;
    const fill = both && worked ? C.b : inA ? C.a : inB ? C.b : "none", op = both && worked ? 0.95 : 0.3;
    s += `<rect x="${8 + c * cw}" y="${4 + r * rh}" width="${cw}" height="${rh}" fill="${fill}" fill-opacity="${op}" stroke="${C.ink}" stroke-width="1"/>`;
  }
  s += `<rect x="8" y="4" width="${S}" height="${S}" fill="none" stroke="${C.ink}" stroke-width="2"/>` + txt(8 + (A.n * cw) / 2, S + 16, `${A.n}/${A.d}`, 11, C.a) + txt(S + 12, 4 + (B.n * rh) / 2 + 4, `${B.n}/${B.d}`, 11, C.b, "start");
  const pieces = A.d * B.d;
  const say = worked ? `Cut a square into ${A.d} by ${B.d}: ${pieces} pieces. ${A.n} × ${B.n} = ${A.n * B.n} of them overlap: ${A.n * B.n}/${pieces}. Fraction = ${f.ans}`
    : `Cut a square into ${A.d} columns and ${B.d} rows: each piece is 1/${pieces}. Shade ${A.n}/${A.d} one way and ${B.n}/${B.d} the other. How many pieces overlap? Fraction = ?`;
  return { model: svg(S + 44, S + 22, s, `a unit square cut ${A.d} by ${B.d}, ${A.n}/${A.d} shaded one way and ${B.n}/${B.d} the other`), say,
    grownups: "A fraction times a fraction on the area model (5.NF.B.4): a unit square cut into columns for one fraction and rows for the other; the overlap is the product. 1/2 × 3/4 overlaps in 3 of the 8 pieces: 3/8. Any equivalent fraction counts." };
}

// Dividing unit fractions (5.NF.B.7): a tape diagram, each whole cut into the unit's pieces, the
// first whole's counted; sharing a unit fraction, the piece cut again.
function howManyHint(f, worked) {
  const { w, d } = f, W = Math.min(56, 220 / w);
  let s = "";
  for (let i = 0; i < w; i++) {
    s += `<rect x="${4 + i * (W + 3)}" y="6" width="${W}" height="20" fill="${C.a}" fill-opacity="${!i || worked ? 0.35 : 0.1}" stroke="${C.ink}" stroke-width="1.5"/>`;
    for (let j = 1; j < d; j++) s += `<line x1="${4 + i * (W + 3) + (j * W) / d}" y1="6" x2="${4 + i * (W + 3) + (j * W) / d}" y2="26" stroke="${C.ink}" stroke-width="1" stroke-dasharray="${!i || worked ? "" : "2 2"}"/>`;
  }
  const say = worked ? `Each whole has ${d} ${FR_NAME[d]}. ${w} wholes: ${w} × ${d} = ${f.ans}. □ = ${f.ans}` : `How many 1/${d}s fit in 1 whole? Count them in the first. Then ${w} wholes. □ = ?`;
  return { model: svg(8 + w * (W + 3), 32, s, `${w} wholes, each cut into ${FR_NAME[d]}`), say,
    grownups: "Dividing a whole number by a unit fraction: 4 ÷ 1/3 asks how many thirds are in 4. Each whole has 3 thirds, so 4 wholes have 12. A tape diagram shows it, without \"keep, change, flip\" (6th grade)." };
}
function shareHint(f, worked) {
  const { F, k } = f, W = 200, pw = W / F.d;
  let s = fbar(6, 6, W, F, C.a);
  for (let j = 1; j < k; j++) s += `<line x1="${6 + (j * pw) / k}" y1="6" x2="${6 + (j * pw) / k}" y2="24" stroke="${C.b}" stroke-width="1.6"/>`;
  if (worked) for (let i = 1; i < F.d; i++) for (let j = 1; j < k; j++) s += `<line x1="${6 + i * pw + (j * pw) / k}" y1="6" x2="${6 + i * pw + (j * pw) / k}" y2="24" stroke="${C.b}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
  const say = worked ? `Cut each 1/${F.d} into ${k}: the whole has ${F.d} × ${k} = ${F.d * k} parts. Each gets 1 part. Fraction = ${f.ans}`
    : `Cut the 1/${F.d} into ${k} equal parts. Cut every 1/${F.d} the same way: how many parts make the whole? Fraction = ?`;
  return { model: svg(W + 12, 30, s, `1/${F.d} of a bar, cut into ${k} parts`), say,
    grownups: "A unit fraction shared by a whole number: 1/2 ÷ 4 is half a bar shared by 4. Cut the half into 4 parts and each half the same way: the whole has 8 parts, so each share is 1/8." };
}

/* ---------- chapter 4: converting units (5.GM.D.8–9) ---------- */
// The Forge's table of the two units (1 ft = 12 in, 2 ft = 24 in, …), counted partway; a part
// left over as a fraction of the bigger unit, then its decimal; a story changed to one unit first.
function convTable(big, small, rows, label) {
  let s = txt(44, 14, big, 12, C.a) + txt(120, 14, small, 12, C.b) + `<line x1="6" y1="20" x2="160" y2="20" stroke="${C.line}" stroke-width="1.5"/><line x1="82" y1="4" x2="82" y2="${24 + rows.length * 16}" stroke="${C.line}" stroke-width="1.5"/>`;
  rows.forEach(([a, b], i) => { const y = 36 + i * 16; s += txt(44, y, a, 13, a === "?" ? C.b : C.ink) + txt(120, y, b, 13, b === "?" ? C.b : C.ink); });
  return svg(166, 30 + rows.length * 16, s, label);
}
const CONV_WHY = "Converting units (5.GM.D.8): a bigger unit is several smaller ones (1 ft = 12 in), so a table of the two shows it: to the smaller unit multiply, to the bigger one divide (how many 12s in 48?). A part left over is a fraction of the bigger unit, then a decimal (6 in is 1/2 ft, 0.5).";
const fracOf = (r, per) => { const g = ((a, b) => { while (b) [a, b] = [b, a % b]; return a; })(r, per); return `${r / g}/${per / g}`; };
function convHint(f, worked) {
  const U = CONV[f.pair], B = U[5], S = U[6], one = `1 ${B === "days" ? "day" : B} = ${f.per} ${S}`;
  const Bw = cap1(U[2]), Sw = cap1(U[4]), an = (w) => (/^[aeiou]|^hour/.test(w) ? "an " : "a ") + w;
  if (f.kind === "s") return storyConvHint(f, worked);
  if (f.kind === "d") {
    const A = f.a * f.per;
    return { model: convTable(B, S, [[1, f.per], [f.a, worked ? A : "?"]], `a table: ${U[2]} and ${U[4]}`), grownups: CONV_WHY,
      say: worked ? `${one}. ${f.a} × ${f.per} = ${A}. ${A} + ${f.b} = ${f.ans}` : `${one}. Change the ${U[2]} first: ${f.a} × ${f.per}. Then add the ${f.b} ${f.b === 1 ? U[3] : U[4]}. ${Sw} = ?` };
  }
  const k = Math.floor(f.ans), part = f.n - k * f.per;
  if (f.kind === "u") {
    const show = worked ? k : Math.min(Math.max(1, Math.floor(k / 2)), k - 1), rows = [];
    for (let j = 1; j <= show; j++) rows.push([j, j * f.per]);
    if (!worked) rows.push(["?", f.n]);
    const list = rows.slice(0, show).map((r) => r[1]).join(", ");
    return { model: convTable(B, S, rows, `a table: ${U[2]} and ${U[4]}`), grownups: CONV_WHY,
      say: worked ? `${one}. ${f.n} ÷ ${f.per} = ${f.ans}. ${Bw} = ${f.ans}` : `${one}. How many ${f.per}s make ${f.n}? ${list}, … ${Bw} = ?` };
  }
  // A part of the bigger unit left: as a fraction, then a decimal.
  const rows = k ? [[1, f.per], [k, k * f.per], ["?", f.n]] : [[1, f.per], ["?", f.n]];
  if (worked) rows[rows.length - 1][0] = f.ans;
  const fr = fracOf(part, f.per);
  return { model: convTable(B, S, rows, `a table: ${U[2]} and ${U[4]}`), grownups: CONV_WHY,
    say: worked ? `${one}. ${k ? `${k * f.per} ${S} = ${k} ${k === 1 ? U[1] : U[2]}, and ` : ""}${part} ${S} is ${fr} of ${an(U[1])}. ${fr} = ${f.ans - k}. ${Bw} = ${f.ans}`
      : `${one}. How many whole ${U[2]} in ${f.n} ${S}? What part of ${an(U[1])} is left? Write it as a decimal. ${Bw} = ?` };
}
function storyConvHint(f, worked) {
  const U = CONV[f.pair], B = U[2], S = U[4], unit = CONV_STORIES[f.id].unit, W = cap1(unit);
  const first = `1 ${U[1]} = ${f.per} ${S}, so ${f.a} ${f.a === 1 ? U[1] : B} = ${f.A} ${S}`;
  const model = convTable(U[5], U[6], [[1, f.per], [f.a, f.A]], `a table: ${B} and ${S}`);
  const grownups = "A multi-step conversion problem (5.GM.D.9): change the bigger unit to the smaller one first, so both amounts are in one unit, then solve: divide to share it out, take away to compare.";
  if (f.then === "+×2") return { model, grownups, say: worked ? `1 ${U[1]} = ${f.per} ${S}. One sack: ${f.a} × ${f.per} + ${f.b} = ${f.A + f.b}. Two sacks: ${f.A + f.b} × 2 = ${f.ans}. ${W} = ${f.ans}` : `1 ${U[1]} = ${f.per} ${S}. One sack: ${f.a} × ${f.per} + ${f.b} ${S}. Then 2 sacks. ${W} = ?` };
  const step = f.then === "÷" ? `${f.A} ÷ ${f.b}` : `${f.A} − ${f.b}`;
  return { model, grownups, say: worked ? `${first}. ${step} = ${f.ans}. ${W} = ${f.ans}` : `Change to one unit first: ${first}. Then ${f.then === "÷" ? `how many ${f.b}s in ${f.A}?` : `take away ${f.b}.`} ${W} = ?` };
}

/* ---------- chapter 4: shapes in a hierarchy, prisms and pyramids (5.GM.A.3) ---------- */
// Always, sometimes or never: the attribute the category needs, marked on it (shapes.js
// categorySvg), "Does every rhombus? Could some?"; worked, the word and why.
const NEEDS = { rectangle: ["corners"], rhombus: ["sides"], square: ["corners", "sides"], quadrilateral: [] };
const HAS = { square: ["corners", "sides"], rectangle: ["corners"], rhombus: ["sides"], quadrilateral: [] };
const NEED_WORDS = { corners: "its corners are all square", sides: "its 4 sides are all the same length" };
function hierHint(f, worked) {
  const { subj, cat, sym } = f, S = cap1(article(subj)) + subj, model = fitted(categorySvg({ kind: "is", subj, cat }, { hint: true, worked }), 110, `${article(subj)}${subj} and ${article(cat)}${cat}`);
  const grownups = "Shapes in a hierarchy (5.GM.A.3): a category's attributes belong to every shape under it. Every square has 4 square corners, so it's always a rectangle; a rectangle is a square only when its sides are equal too, so sometimes; a triangle has 3 sides, so never a quadrilateral.";
  if (!worked) return { model, grownups, say: `${ATTR_WORDS[cat]} Does every ${subj}? Could some?` };
  if (sym === "A") return { model, grownups, say: cat === "quadrilateral" ? `Always. ${S} has 4 sides.` : cat === "rectangle" ? `Always. ${S} has 4 square corners.` : `Always. ${S}'s 4 sides are all the same length.` };
  if (sym === "N") return { model, grownups, say: `Never. ${S} has ${SIDES[subj]} sides, and ${article(cat)}${cat} has 4.` };
  const missing = NEEDS[cat].filter((a) => !HAS[subj].includes(a)).map((a) => NEED_WORDS[a]).join(" and ");
  return { model, grownups, say: `Sometimes. ${S} is ${article(cat)}${cat} only when ${missing}.` };
}
function solidHint(f, worked) {
  const { n, prism, what, ans } = f, W = { f: "Faces", e: "Edges", v: "Vertices" }[what];
  const model = fitted(solidSvg(f, { hint: true }), 120, `${article(f.name)}${f.name}`);
  const grownups = "Prisms and pyramids (the 3D solids): a prism has two matching bases and a side face for each side of a base; a pyramid one base and a triangle up to its point from each side. Counting from the base keeps track of the faces, edges and vertices at the back.";
  let say;
  if (what === "f") say = prism ? (worked ? `2 bases, and ${n} side faces: 2 + ${n} = ${ans}. ${W} = ${ans}` : `2 bases, top and bottom, each with ${n} sides. Then one face for each side of a base. ${W} = ?`)
    : (worked ? `1 base, and ${n} faces up to the point: 1 + ${n} = ${ans}. ${W} = ${ans}` : `1 base with ${n} sides. Then one face up from each side to the point. ${W} = ?`);
  else if (what === "e") say = prism ? (worked ? `${n} on the bottom, ${n} on the top, ${n} going up: ${n} + ${n} + ${n} = ${ans}. ${W} = ${ans}` : `The bottom base has ${n} edges, and the top the same. Then one edge up from each corner. ${W} = ?`)
    : (worked ? `${n} around the base, ${n} up to the point: ${n} + ${n} = ${ans}. ${W} = ${ans}` : `The base has ${n} edges. Then one edge from each corner up to the point. ${W} = ?`);
  else say = prism ? (worked ? `${n} on the bottom, ${n} on the top: ${n} + ${n} = ${ans}. ${W} = ${ans}` : `Count the corners of the bottom base. The top has the same. ${W} = ?`)
    : (worked ? `${n} around the base, and the point: ${n} + 1 = ${ans}. ${W} = ${ans}` : `Count the corners of the base. Then the point on top. ${W} = ?`);
  return { model, grownups, say };
}

/* ---------- patterns from two rules (5.RA.A) ---------- */
// Both rows, each hop labeled with its rule, the pairs lined up (a dashed line from each A to its
// B), as the guide's tables do. Before answering, the rule to use and the step to take; worked,
// every step and how the pairs are related.
const RULES_WHY = "Two patterns from two rules (5.RA.A): both start at 0, each adds its own amount. Lined up as pairs, every B is the same number of times its A, so knowing one A gives its B.";
function rulesHint(f, worked) {
  const model = fitted(rulesSvg(f, { hint: true, worked }), 110, "the two patterns, each hop labeled");
  const end = worked ? f.ans : "?", times = f.b / f.a, B3 = f.B[f.B.length - 1];
  let say;
  if (f.kind === "n") say = `Row B adds ${f.b} each time: ${f.B.join(", ")}, … ${worked ? `${B3} + ${f.b} = ${f.ans}. ` : ""}Next in B = ${end}`;
  else if (f.kind === "t") say = worked ? `${f.A[1]} × ${f.ans} = ${f.B[1]}. ${f.A[2]} × ${f.ans} = ${f.B[2]}. Every pair: each B is ${f.ans} times its A. □ = ${f.ans}` : `Line up a pair: A is ${f.A[1]} and B is ${f.B[1]}. ${f.A[1]} × □ = ${f.B[1]}. □ = ?`;
  else say = worked ? `${f.B[1]} is ${times} times ${f.A[1]}: each B is ${times} times its A. ${f.atA} × ${times} = ${f.ans}. B = ${f.ans}` : `Line up the pairs: each B is how many times its A? Do the same to ${f.atA}. B = ?`;
  return { model, say, grownups: RULES_WHY };
}

/* ---------- order of operations (5.RA.B) ---------- */
// The first step underlined with what it makes under it (3rd and 4th grade's two-step drawing,
// hints4.js stepsSvg), and what's left to do under that. Before answering, only the first step
// is worked; worked, each step in turn. Never a rule to memorize (no "PEMDAS"): parentheses
// first, inside out; then times and divide; then plus and minus, left to right.
const ORDER_WHY = "Order of operations (5.RA.B): work inside parentheses and brackets first, the innermost first; then multiply and divide, left to right; then add and subtract, left to right. A written phrase (\"3 times the sum of 4 and 5\") is written as an expression first: the sum goes in parentheses.";
const SGN = { "+": "+", "-": "−", "×": "×", "÷": "÷" };
const stepText = (st) => `${st.a} ${SGN[st.o]} ${st.b}`;
function orderHint(f, worked) {
  const [s0] = f.steps, end = worked ? f.ans : "?", rest = exprText(s0.tokens);
  // Why this step comes first: it's in a group, or it's a times or divide.
  const inGroup = f.tokens.slice(0, s0.at).reduce((d, t) => d + ("([".includes(t) ? 1 : ")]".includes(t) ? -1 : 0), 0) > 0;
  const why = inGroup ? (f.kind === "b" ? "Inside out: " : "Parentheses first: ") : "×÷".includes(s0.o) ? "Times and divide first: " : "Left to right: ";
  const lead = f.text ? `Write it: ${f.expr}. ` : "";
  const say = worked
    ? `${lead}${why}${stepText(s0)} = ${s0.v}. ${f.steps.slice(1).map((st) => `Then ${stepText(st)} = ${st.v}`).join(". ")}`
    : `${lead}${why}${stepText(s0)} = ${s0.v}. Then ${rest} = ?`;
  return { model: stepsSvg(f.expr, stepText(s0), s0.v, rest, end, worked), say, grownups: ORDER_WHY };
}

/* ---------- the coordinate plane (5.GM.C) ---------- */
// The plane with the way there drawn on it: from 0 across the x-axis, then up. Before answering,
// reading a point draws no move (reading the axis is what's asked); plotting one draws the first
// move, across, labeled; worked, both moves and the point.
const PLANE_WHY = "The coordinate plane (5.GM.C): a point's pair is how far across from 0 (x, along the bottom), then how far up (y). Across first, then up, the way the guide says it.";
function planeModel(f, moves, label) {
  const n = f.grid || 10, base = gridSvg(n, { point: f.kind === "r" || moves === 2 ? { x: f.x, y: f.y } : null, label });
  const [x0, y0] = gridXY(n, 0, 0), [x1] = gridXY(n, f.x, 0), [, y1] = gridXY(n, f.x, f.y), r = (v) => Math.round(v * 10) / 10;
  let over = "";
  if (moves >= 1) over += `<path d="M${r(x0)} ${r(y0)} H${r(x1)}" stroke="#ffc93c" stroke-width="5" stroke-linecap="round"/><path d="M${r(x1 + 1)} ${r(y0)} l-9 -6 v12z" fill="#ffc93c"/>`;
  if (moves >= 2) over += `<path d="M${r(x1)} ${r(y0)} V${r(y1 + 6)}" stroke="#ff8a6e" stroke-width="5" stroke-linecap="round"/><path d="M${r(x1)} ${r(y1 + 2)} l-6 9 h12z" fill="#ff8a6e"/>`;
  return fitted(base.replace("</svg>", over + "</svg>"), 150, label);
}
function planeHint(f, worked) {
  if (f.kind === "r") {
    const say = worked ? `Across ${f.x} from 0, then up ${f.y}. The point is (${f.x}, ${f.y}).` : "Start at 0. Go across until you're under the dot: how far is x? Then go up to the dot: how far is y?";
    return { model: planeModel(f, worked ? 2 : 0, "the plane, the way to the dot drawn"), say, grownups: PLANE_WHY };
  }
  const say = worked ? `Across ${f.x} from 0, then up ${f.y}. The point is (${f.x}, ${f.y}).` : `Start at 0. Go across ${f.x} first. Then go up ${f.y}. Where are you?`;
  return { model: planeModel(f, worked ? 2 : 1, "the plane, the first move drawn"), say, grownups: PLANE_WHY };
}
// The next pair from two rules, plotted: the rules once more, then across A and up B.
function pairHint(f, worked) {
  const n = f.A.length, lastA = f.A[n - 1], lastB = f.B[n - 1];
  const say = worked ? `The next A is ${lastA} + ${f.a} = ${f.x}, the next B is ${lastB} + ${f.b} = ${f.y}. Across ${f.x}, up ${f.y}: the point is (${f.x}, ${f.y}).`
    : `Add each rule once more: A adds ${f.a}, B adds ${f.b}. Then go across A and up B. Where's the point?`;
  return { model: fitted(rulesSvg(f, { hint: true, worked }), 110, "the two patterns, each hop labeled"), say, grownups: PLANE_WHY + " " + RULES_WHY };
}
