// The Parenthesis Pyramid's new ways to answer (5th grade, DESIGN.md §4.7; decided with Jay
// 2026-12-10), as rules with no DOM (scripts/keypads.test.mjs). app.js draws them in the number
// pad's place; review/proto/ tries them. A problem asks for one by its fields:
// - p.dec: a decimal answer, typed on the number pad with a . key (the Pyramid only). Right when
//   it's the same number: 0.50 for 0.5 is right, as on paper.
// - p.frac ({ w, n, d }, with p.slots): a fraction typed whole, the top then the bottom (a mixed
//   number's whole first), each slot its own. Any equivalent fraction is right (2/4 for 1/2)
//   unless p.simplest; a mixed number's fraction part is less than 1.
// - p.choices ("BSE", "ASN"): three big keys in the pad's place, Bigger / Smaller / Same (does
//   multiplying by this fraction make it bigger?) or Always / Sometimes / Never; p.sym is the key.
// - p.grid (its size, 10 at most) and p.point ({ x, y }): the coordinate plane in the pad's
//   place; a tap puts a dot on the nearest point where two lines cross, Hit! answers. Reading a
//   point's pair is two slots, (□, □), the slots the game already has.

/* ---------- the . key ---------- */
export const DEC_PLACES = 3, DEC_MAX = 8; // to the thousandths; eight digits at most
// The decimal pad: the digits, the . key and delete in three columns, Hit! a tall key beside them.
export const DEC_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del", "go"];
// The input after key k: one point at most (a leading point gets its 0: ".5" is "0.5"), no more
// than DEC_PLACES after it, DEC_MAX digits in all, and no leading zeros ("07" is "7").
export function typeDecimal(input, k, { places = DEC_PLACES, max = DEC_MAX } = {}) {
  if (k === "del") return input === "0." ? "" : input.slice(0, -1);
  if (k === ".") return input.includes(".") ? input : (input || "0") + ".";
  if (!/^[0-9]$/.test(k)) return input;
  const frac = input.split(".")[1];
  if (frac != null && frac.length >= places) return input;
  if (input.replace(".", "").length >= max) return input;
  return input === "0" ? k : input + k;
}
// What was typed, as a number (null for nothing, or a lone ".").
export function decimalOf(input) {
  return /^(\d+\.?\d*|\.\d+)$/.test(input || "") ? Number(input) : null;
}
// Right when it's the same number as the answer.
export function decimalRight(input, ans) {
  const v = decimalOf(input);
  return v != null && Math.abs(v - ans) < 1e-9;
}

/* ---------- fractions typed whole ---------- */
// A fraction's slots: [top, bottom], or [whole, top, bottom] for a mixed number.
export const fracSlotNames = (f) => (f.w != null ? ["Whole", "Top", "Bottom"] : ["Top", "Bottom"]);
// The typed slots (strings) as { w, n, d }, or null while one is empty.
export function fracOf(vals, mixed) {
  if (vals.some((v) => v === "" || v == null)) return null;
  const [w, n, d] = mixed ? vals.map(Number) : [0, ...vals.map(Number)];
  return { w, n, d };
}
// Right: the same amount (any equivalent), with a bottom that isn't 0, and for a mixed number a
// fraction part less than 1. With simplest, it must be in lowest terms too.
export function fracRight(vals, ans, { simplest = false } = {}) {
  const mixed = ans.w != null, t = fracOf(vals, mixed);
  if (!t || !(t.d > 0)) return false;
  if (mixed && t.n >= t.d) return false;
  const a = { w: ans.w || 0, n: ans.n, d: ans.d };
  if ((t.w * t.d + t.n) * a.d !== (a.w * a.d + a.n) * t.d) return false;
  return !simplest || gcd(t.n, t.d) === 1 || t.n === 0;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/* ---------- three keys ---------- */
// Each set's keys: [id (also its keyboard key), word, mark, tone (its color: styles.css .k3)].
// Bigger and Smaller aren't good or bad, so they're teal and violet; Always and Never are True's
// green and False's red.
export const KEY3 = {
  BSE: [["B", "Bigger", "▲", "up"], ["S", "Smaller", "▼", "down"], ["E", "Same", "=", "same"]],
  ASN: [["A", "Always", "✓", "yes"], ["S", "Sometimes", "~", "same"], ["N", "Never", "✗", "no"]]
};
export const keys3 = (choices) => KEY3[choices] || [];
// A key typed on a keyboard: its letter (either case), or = for Same.
export function key3Of(choices, key) {
  const k = key === "=" ? "E" : String(key || "").toUpperCase();
  return keys3(choices).some(([id]) => id === k) ? k : null;
}

/* ---------- the coordinate plane ---------- */
// The plane's drawing, in a box GRID_BOX across: n squares each way from the origin at the bottom
// left, the axes numbered, x across and y up (5.GM.C: the first quadrant).
export const GRID_BOX = 240, GRID_PAD = 26;
const cell = (n) => (GRID_BOX - GRID_PAD - 10) / n;
// Where point (x, y) is in the box.
export function gridXY(n, x, y) {
  const c = cell(n);
  return [GRID_PAD + x * c, GRID_BOX - GRID_PAD - y * c];
}
// A tap at (px, py) in the box (its own units): the nearest point where two lines cross, on the
// plane (clamped to it), or null when the tap is well off it.
export function snapPoint(n, px, py) {
  const c = cell(n), x = Math.round((px - GRID_PAD) / c), y = Math.round((GRID_BOX - GRID_PAD - py) / c);
  if (x < -1 || y < -1 || x > n + 1 || y > n + 1) return null;
  return { x: Math.max(0, Math.min(n, x)), y: Math.max(0, Math.min(n, y)) };
}
export const pointRight = (pt, ans) => !!pt && pt.x === ans.x && pt.y === ans.y;
// The plane: faint squares, the axes in chalk with their numbers, the dot placed (gold), and once
// answered the right point (ringed in green) when it's somewhere else. o: { point, answer, label }.
export function gridSvg(n, { point = null, answer = null, label = "The coordinate plane" } = {}) {
  const c = cell(n), [x0, y0] = gridXY(n, 0, 0), [x1, y1] = gridXY(n, n, n), r1 = (v) => Math.round(v * 10) / 10;
  let s = "";
  for (let i = 0; i <= n; i++) {
    const [x] = gridXY(n, i, 0), [, y] = gridXY(n, 0, i);
    s += `<path d="M${r1(x)} ${r1(y1)} V${r1(y0)} M${r1(x0)} ${r1(y)} H${r1(x1)}" stroke="#45d6e6" stroke-width="1" opacity="${i ? 0.28 : 0}"/>`;
    s += `<text x="${r1(x)}" y="${r1(y0 + 15)}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="10" fill="#f3efe4">${i}</text>`;
    if (i) s += `<text x="${r1(x0 - 8)}" y="${r1(y + 3.5)}" text-anchor="end" font-family="Bungee, sans-serif" font-size="10" fill="#f3efe4">${i}</text>`;
  }
  // The axes, with arrows, and their names.
  s += `<path d="M${r1(x0)} ${r1(y0)} H${r1(x1 + 6)} M${r1(x0)} ${r1(y0)} V${r1(y1 - 6)}" stroke="#f3efe4" stroke-width="2.5" stroke-linecap="round"/>`;
  s += `<path d="M${r1(x1 + 8)} ${r1(y0)} l-6 -4 v8z M${r1(x0)} ${r1(y1 - 8)} l-4 6 h8z" fill="#f3efe4"/>`;
  s += `<text x="${r1(x1 + 6)}" y="${r1(y0 - 6)}" font-family="Nunito, sans-serif" font-weight="900" font-size="11" fill="#ffc93c" text-anchor="end">x</text><text x="${r1(x0 + 6)}" y="${r1(y1 - 2)}" font-family="Nunito, sans-serif" font-weight="900" font-size="11" fill="#ffc93c">y</text>`;
  const dot = (p, fill, ring) => { const [x, y] = gridXY(n, p.x, p.y); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(5, c * 0.28))}" fill="${fill}" stroke="#0c171c" stroke-width="2.5"/>` + (ring ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(9, c * 0.45))}" fill="none" stroke="${ring}" stroke-width="3"/>` : ""); };
  if (answer && !pointRight(point, answer)) s += dot(answer, "#7fdc8a", "#7fdc8a");
  if (point) s += dot(point, answer ? (pointRight(point, answer) ? "#7fdc8a" : "#ff5a4e") : "#ffc93c");
  return `<svg class="plane" viewBox="0 0 ${GRID_BOX} ${GRID_BOX}" role="img" aria-label="${label}">${s}</svg>`;
}
