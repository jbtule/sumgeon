// Fractions on a number line, for Halfling (3rd grade, 3.NF.A.2: a fraction as a point on the
// number line, 0 to 1 split into b equal parts). In the game (the Tower's band) and on the review page
// (review/proto/). No DOM: runs in Node.
//
// Answers are whole numbers typed, as in the Tower's other fractions (1/2 = □/4):
// - where: a dot on a tick, "□/4": the denominator shown, type the numerator.
// - parts: how many equal parts from 0 to 1: type the denominator (3.NF.A.2a).
// - past 1: the line runs 0 to 2, with fractions past 1 (5/4) and whole numbers as fractions
//   (4/4 at the 1).
import { fractionWords } from "./third.js";
import { shadeSvg } from "./shapes.js";
import { spoken } from "./problems.js";

const DK = "#0c171c", GOLD = "#ffc93c", INK = "#f3efe4", MUTED = "#a9bec1", CORAL = "#ff5a4e";
const f1 = (n) => Math.round(n * 100) / 100;

export const LINE_LEVELS = [
  { id: "where", name: "Where's the dot? 0 to 1", grade: "3rd" },
  { id: "parts", name: "How many equal parts?", grade: "3rd" },
  { id: "past1", name: "Where's the dot? 0 to 2", grade: "3rd" }
];
export const DENOMS = [2, 3, 4, 6, 8];
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
// A problem: { kind, d, n (the dot's numerator), wholes (1 or 2), ans }.
export function lineProblem(id, rnd = Math.random) {
  if (id === "parts") { const d = pick(DENOMS, rnd); return { kind: "parts", d, n: 1 + Math.floor(rnd() * (d - 1)), wholes: 1, ans: d }; }
  if (id === "past1") {
    // Fractions past 1, and now and then a whole number as a fraction (4/4 at the 1, 8/4 at the 2).
    const d = pick([2, 3, 4], rnd), r = rnd();
    const n = r < 0.2 ? d * (rnd() < 0.5 ? 1 : 2) : d + 1 + Math.floor(rnd() * (d - 1));
    return { kind: "where", d, n, wholes: 2, ans: n };
  }
  const d = pick(DENOMS, rnd), n = 1 + Math.floor(rnd() * (d - 1));
  return { kind: "where", d, n, wholes: 1, ans: n };
}
export const spokenLine = (p) => (p.kind === "shade" ? spokenShade() : p.kind === "parts" ? "How many equal parts from zero to one?" : `Where is the dot? What ${fractionWords(2, p.d, spoken).replace(/^two /, "")}?`);
export const sayFraction = (n, d) => fractionWords(n, d, spoken);
export const spokenLineAnswer = (p) => (p.kind === "shade" ? spokenShadeAnswer(p) : p.kind === "parts" ? `${cap(spoken(p.d))} equal parts.` : `It's ${sayFraction(p.n, p.d)}.`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);

// The line: W wide in the drawing, from 0 to wholes, a tick at every 1/d, 0, 1 (and 2) labeled.
export const LINE = { x0: 24, w: 312, y: 70 };
export const tickX = (p, k) => LINE.x0 + (LINE.w * k) / (p.d * p.wholes);
// A fraction label, stacked: numerator over a bar over the denominator.
function frac(x, y, top, bottom, color, size = 13) {
  return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="${size}" fill="${color}" class="lab">${top}</text>`
    + `<line x1="${f1(x - 7)}" y1="${f1(y + 3)}" x2="${f1(x + 7)}" y2="${f1(y + 3)}" stroke="${color}" stroke-width="1.8"/>`
    + `<text x="${f1(x)}" y="${f1(y + 15)}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="${size}" fill="${color}" class="lab">${bottom}</text>`;
}
// opt.hint: where, hops from 0 along each tick to the dot, each labeled (1/4, 2/4 …) and the
// last "?/4" until worked; parts, each part numbered (the last "?").
export function lineSvg(p, opt = {}) {
  const { x0, w, y } = LINE, total = p.d * p.wholes;
  let s = "";
  // Parts, shaded one by one in the hint (for "how many parts").
  // Before answering it never counts to the end: with an even count, up to the halfway tick (ringed);
  // with an odd one, just the first part. Worked, every part.
  if (opt.hint && p.kind === "parts") {
    const upto = opt.worked ? total : total % 2 ? 1 : total / 2;
    for (let k = 0; k < upto; k++) {
      const a = tickX(p, k), b = tickX(p, k + 1);
      s += `<rect x="${f1(a + 2)}" y="${y - 12}" width="${f1(b - a - 4)}" height="24" rx="6" fill="${k % 2 ? CORAL : GOLD}" opacity=".35"/>`;
      s += `<text x="${f1((a + b) / 2)}" y="${y - 22}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="${GOLD}" class="lab">${k + 1}</text>`;
    }
    if (!opt.worked && total % 2 === 0) s += `<circle cx="${f1(tickX(p, total / 2))}" cy="${y}" r="15" fill="none" stroke="${GOLD}" stroke-width="3"/><text x="${f1(tickX(p, total / 2))}" y="${y + 36}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="${GOLD}" class="lab">half</text>`;
    if (!opt.worked && total % 2) s += `<text x="${f1((tickX(p, 1) + tickX(p, 2)) / 2)}" y="${y - 22}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="${GOLD}" class="lab">…</text>`;
  }
  // The chalk line, with an end cap each side.
  s += `<line x1="${x0 - 12}" y1="${y}" x2="${x0 + w + 12}" y2="${y}" stroke="${DK}" stroke-width="11" stroke-linecap="round"/><line x1="${x0 - 12}" y1="${y}" x2="${x0 + w + 12}" y2="${y}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  for (let k = 0; k <= total; k++) {
    const x = tickX(p, k), whole = k % p.d === 0;
    s += `<line x1="${f1(x)}" y1="${y - (whole ? 16 : 11)}" x2="${f1(x)}" y2="${y + (whole ? 16 : 11)}" stroke="${DK}" stroke-width="${whole ? 7 : 5}" stroke-linecap="round" class="tick"/><line x1="${f1(x)}" y1="${y - (whole ? 14 : 9)}" x2="${f1(x)}" y2="${y + (whole ? 14 : 9)}" stroke="${INK}" stroke-width="${whole ? 3.5 : 2.5}" stroke-linecap="round"/>`;
    if (whole) s += `<text x="${f1(x)}" y="${y + 36}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="18" fill="${INK}" class="lab">${k / p.d}</text>`;
  }
  // Hops from 0 to the dot. Before answering only the first half are counted (hopsCounted); the
  // rest are drawn, fainter and unlabeled, with "?" over the last. Worked, every hop is counted.
  if (opt.hint && p.kind === "where") {
    const upto = hopsCounted(p, opt.worked);
    for (let k = 1; k <= p.n; k++) {
      const a = tickX(p, k - 1), b = tickX(p, k), m = (a + b) / 2, last = k === p.n, counted = k <= upto;
      s += `<path d="M${f1(a + 2)} ${y - 8} Q${f1(m)} ${y - 30} ${f1(b - 2)} ${y - 8}" fill="none" stroke="${last ? GOLD : "#8eeae4"}" stroke-width="2.5" stroke-linecap="round"${counted || last ? "" : ' opacity=".5"'}/>`;
      if (counted || last) s += frac(m, y - 52, counted ? k : "?", p.d, last ? GOLD : "#8eeae4", total > 8 ? 11 : 13);
    }
  }
  // The dot, on its tick.
  if (p.kind === "where") {
    const x = tickX(p, p.n);
    s += `<circle cx="${f1(x)}" cy="${y}" r="10" fill="${GOLD}" stroke="${DK}" stroke-width="3"/><circle cx="${f1(x - 3)}" cy="${y - 3}" r="3" fill="#fff" opacity=".7"/>`;
  }
  return `<svg viewBox="0 0 ${x0 * 2 + w} ${y + 46}" class="nl" role="img" aria-label="a number line from 0 to ${p.wholes} in ${p.kind === "parts" ? "equal parts" : `${p.d * p.wholes} parts, a dot on one`}">${s}</svg>`;
}
export function lineHint(p, worked) {
  if (p.kind === "shade") return shadeHint(p, worked);
  if (p.kind === "parts") {
    const count = (n) => Array.from({ length: n }, (_, i) => i + 1).join(", ");
    if (worked) return { say: `${count(p.d)}. ${p.d} equal parts: ${fractionWords(2, p.d, spoken).replace(/^two /, "")}.` };
    return { say: p.d % 2 ? "Each part is the same size. 1, …" : `${count(p.d / 2)}. That's half the line. How many parts in all?` };
  }
  const unit = `1/${p.d}`, upto = hopsCounted(p, worked), counted = Array.from({ length: upto }, (_, i) => `${i + 1}/${p.d}`);
  if (worked) return { say: `Each jump is ${unit}. Count the jumps from 0 to the dot: ${counted.join(", ")}` + (p.n % p.d === 0 ? `, which is ${p.n / p.d}` : "") };
  return { say: `Each jump is ${unit}. Count the jumps from 0 to the dot: ${counted.length ? counted.join(", ") + ", … " : ""}?/${p.d}` };
}
// How many hops to the dot the hint counts: before answering, about half of them (none for 1 or
// 2, where any count is the answer); worked, all of them.
export const hopsCounted = (p, worked) => (worked ? p.n : p.n <= 2 ? 0 : Math.floor(p.n / 2));

/* ---------- the game's facts (Halfling, in the Tower's fractions: learn.js BANDS.third) ----------
   Fixed samples, every one there is: where's the dot from 0 to 1 (□/2 … □/8, 18), how many equal
   parts (5), and from 0 to 2 (past 1, and the wholes as fractions: 4/4, 8/4; 12). Keys:
   - "↔3/4": the dot at 3/4 on a line from 0 to 1; "↔5/4,2": on a line from 0 to 2.
   - "↔p4": how many equal parts from 0 to 1?
   A fact: { op: "↔", set, kind: "where" or "parts", d, n, wholes, ans, key, q }. The answer, and
   the damage, is the numerator (or the number of parts). */
export function lineFact(set, kind, d, n, wholes) {
  if (kind === "parts") return { op: "↔", set, kind, d, n: 1, wholes: 1, ans: d, key: "↔p" + d, q: "Equal parts: □" };
  return { op: "↔", set, kind, d, n, wholes, ans: n, key: "↔" + n + "/" + d + (wholes > 1 ? ",2" : ""), q: "□/" + d };
}
export function lineFactOf(key) {
  if (key[1] === "s") { const m = /^↔s(\d+)\/(\d+):([cr])$/.exec(key); return shadeFact(Number(m[1]), Number(m[2]), m[3]); }
  if (key[1] === "p") return lineFact("parts", "parts", Number(key.slice(2)), 1, 1);
  const [fr, w] = key.slice(1).split(","), [n, d] = fr.split("/").map(Number);
  return w ? lineFact("past1", "where", d, n, 2) : lineFact("where", "where", d, n, 1);
}

/* ---------- fractions of a shape (3.NF.A.2: a/b is a parts of size 1/b) ----------
   The 3rd grade guide's first fractions topic, "Understand What a Fraction Is": "I can partition
   a shape into equal parts and correctly identify the numerator and denominator". A circle or a
   rectangle in d equal parts, k of them shaded: "What fraction is shaded?", typed in two slots,
   the numerator then the denominator, stacked. Keys "↔s3/4:c" (a circle) and "↔s3/4:r" (a
   rectangle, cut down for 2–4 parts, in 2 rows for 6 and 8). It hits for the numerator. */
export function shadeFact(k, d, shape) {
  const whole = shape === "c" ? "circle" : "rectangle", cut = whole === "circle" ? "slices" : d > 4 ? "grid" : "down";
  return { op: "↔", set: "shade", kind: "shade", d, n: k, k, wholes: 1, whole, cut, ans: k, slots: [k, d], slotNames: ["Top", "Bottom"], slotMax: [1, 1], slotSay: "nowDenominator",
    key: `↔s${k}/${d}:${shape}`, q: "□/□" };
}
export const shadeSvgOf = (p, opt = {}) => shadeSvg(p.whole, p.d, p.cut, p.k, opt);
export const spokenShade = () => "What fraction is shaded?";
export const spokenShadeAnswer = (p) => `${cap(sayFraction(p.k, p.d))} is shaded.`;
// The hint: what each number counts, in words (the guide's "the numerator as the pieces being
// considered, the denominator as the pieces that make the whole"); worked, both counted.
export function shadeHint(p, worked) {
  if (worked) return { say: `${p.d} equal parts in all: the bottom is ${p.d}. ${p.k} shaded: the top is ${p.k}. It's ${p.k}/${p.d}.` };
  return { say: "Count all the equal parts: that's the bottom number. Count the shaded parts: that's the top. What fraction?" };
}
// Every one: 1 to d − 1 shaded of 2, 3, 4, 6 and 8 equal parts (18), circles and rectangles in turn.
function shadeFacts() {
  const out = [];
  for (const d of DENOMS) for (let k = 1; k < d; k++) out.push(shadeFact(k, d, (k + d) % 2 ? "c" : "r"));
  return out;
}

let factCache = null;
export function lineFacts() {
  if (factCache) return factCache;
  const out = [];
  for (const d of DENOMS) for (let n = 1; n < d; n++) out.push(lineFact("where", "where", d, n, 1));
  for (const d of DENOMS) out.push(lineFact("parts", "parts", d, 1, 1));
  for (const d of [2, 3, 4]) for (let n = d; n <= 2 * d; n++) out.push(lineFact("past1", "where", d, n, 2));
  out.push(...shadeFacts());
  return (factCache = out);
}
