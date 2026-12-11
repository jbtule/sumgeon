// 5th grade's hints (the Parenthesis Pyramid, DESIGN.md §4.7), in the school's 5th grade guide's
// models: volume by layers, then the formulas; a place-value chart to billions and thousandths;
// a hundred grid for fractions and decimals. As every hint does, before answering it shows the
// way and at most its first step, never the answer; worked (after a miss), every step.
// hints.js hands it 5th grade's facts (isFifthHint) before 4th grade's, whose fraction comparisons
// would take a fraction against a decimal.
import { C, svg, txt, fitted, grid } from "./hints4.js";
import { volumeSvg, placeOf, shown, SUP } from "./fifth.js";

export const isFifthHint = (f) => "VNQAS".includes(f.op) || (f.op === "○" && (!!f.fd || !!f.d5));
const pl = (n, one) => `${n} ${n === 1 ? one : one + "s"}`;

export function fifthHint(f, worked) {
  if (f.op === "V") return volumeHint(f, worked);
  if (f.op === "N" && f.kind === "p") return powHint(f, worked);
  if (f.op === "N" && "xdm".includes(f.kind)) return slideHint(f, worked);
  if (f.op === "Q" && f.kind === "r") return round5Hint(f, worked);
  if (f.op === "A") return f.kind === "e" ? estimateHint(f, worked) : decSumHint(f, worked);
  if (f.op === "S") return f.kind === "e" ? benchHint(f, worked) : unlikeHint(f, worked);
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
