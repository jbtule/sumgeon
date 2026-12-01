// Telling time (Tick-Tockus, DESIGN.md §4.1): an analog clock and its problems. A prototype for
// the review page (review/proto/); nothing in the game reads it yet, and it has no fact keys.
// No DOM: the drawings are SVG strings, so the tests run in Node.
//
// Missouri Learning Standards: 1st grade tells time to the hour and half hour, 2nd grade to the
// nearest 5 minutes, 3rd grade to the minute. Every answer is a whole number on the number pad:
// the hour, or the minutes past it.
//
// The look (picked on the review page, 2026-11-25): the clock is Tick-Tockus itself, its
// tentacles behind the case; school-style handwritten numbers (an open 4, a 1 that's one line, as
// on a classroom clock) and straight arrow hands, coral short and blue long. opt.numbers "bungee"
// and opt.hands "tentacle" are kept only for comparing (the page's ?numbers=bungee, ?hands=tentacle).
import { spoken } from "./problems.js";
import { HANDWRITING } from "./handwriting.js";

const DK = "#0c171c", CREAM = "#f3efe4", GOLD = "#ffc93c";
// The clock's own colors: Tick-Tockus's pink rim, a coral short (hour) hand and a blue long
// (minute) hand, as on a classroom clock. The hint's words name them by length, not color.
export const CLOCK_COLORS = { rim: "#e8679f", hour: "#ff5a4e", minute: "#2f86e0" };

// The levels, in teaching order, with the grade and the stratum Tick-Tockus visits for it.
export const CLOCK_LEVELS = [
  { id: "hours", name: "Hours", grade: "1st", stratum: "hall" },
  { id: "half", name: "Half hours", grade: "1st", stratum: "hall" },
  { id: "five", name: "5 minutes", grade: "2nd", stratum: "mines" },
  { id: "minute", name: "The minute", grade: "3rd", stratum: "tower" }
];
export const clockLevel = (id) => CLOCK_LEVELS.find((l) => l.id === id) || CLOCK_LEVELS[0];

// Where the hands point, in degrees clockwise from the 12. The hour hand moves as the minutes
// pass: half a degree a minute, so it's halfway between two numbers at :30.
export function handAngles(h, m) {
  return { hour: (h % 12) * 30 + m * 0.5, minute: m * 6 };
}

const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
const hours = () => Array.from({ length: 12 }, (_, i) => i + 1);
const nextHour = (h) => h % 12 + 1;

// A problem: { level, h, m, ask: "hour" | "minutes", ans }. rnd is Math.random or a seeded one.
// - hours: the time on the hour, "What hour is it?" (the hour).
// - half: half past, asking the minutes (30) or the hour ("half past what?"), and some on the
//   hour so :00 and :30 are told apart.
// - five: 5 to 55 minutes past ("How many minutes past three?").
// - minute: any minute but the fives (37), so it isn't the 5-minute level again.
export function clockProblem(level, rnd = Math.random) {
  const h = pick(hours(), rnd);
  if (level === "hours") return { level, h, m: 0, ask: "hour", ans: h };
  if (level === "half") {
    const r = rnd();
    if (r < 0.2) return { level, h, m: 0, ask: "hour", ans: h };
    return r < 0.6 ? { level, h, m: 30, ask: "hour", ans: h } : { level, h, m: 30, ask: "minutes", ans: 30 };
  }
  if (level === "five") { const m = 5 * (1 + Math.floor(rnd() * 11)); return { level, h, m, ask: "minutes", ans: m }; }
  const ms = Array.from({ length: 59 }, (_, i) => i + 1).filter((m) => m % 5);
  const m = pick(ms, rnd);
  return { level: "minute", h, m, ask: "minutes", ans: m };
}

// Every problem a level can ask, for the tests.
export function allClockProblems(level) {
  const out = [];
  for (const h of hours()) {
    if (level === "hours") out.push({ level, h, m: 0, ask: "hour", ans: h });
    else if (level === "half") out.push({ level, h, m: 0, ask: "hour", ans: h }, { level, h, m: 30, ask: "hour", ans: h }, { level, h, m: 30, ask: "minutes", ans: 30 });
    else if (level === "five") for (let m = 5; m < 60; m += 5) out.push({ level, h, m, ask: "minutes", ans: m });
    else for (let m = 1; m < 60; m++) if (m % 5) out.push({ level, h, m, ask: "minutes", ans: m });
  }
  return out;
}

// The question on screen, in words for a grown-up or a reader.
export function clockQuestion(p) {
  if (p.ask === "hour") return p.m === 30 ? "Half past what?" : "What hour is it?";
  return `How many minutes past ${p.h}?`;
}
// The problem line, in parts: text, with null where the answer goes ("□ o'clock", "half past □",
// "3:□"). Reading the digital form under the clock is the 1st grade standard too.
export function clockLine(p) {
  if (p.ask === "hour") return p.m === 30 ? ["half past ", null] : [null, " o'clock"];
  return [`${p.h}:`, null];
}
// What the voice says. The time is always asked first, like the classroom's "What time is it?".
export function spokenClock(p) {
  if (p.ask === "hour") return p.m === 30 ? "What time is it? Half past what?" : "What hour is it?";
  return `What time is it? How many minutes past ${spoken(p.h)}?`;
}
// Said after a miss: "It's three o'clock.", "It's half past three.", "It's three thirty-seven."
export function spokenTime(h, m) {
  if (!m) return `It's ${spoken(h)} o'clock.`;
  if (m === 30) return `It's half past ${spoken(h)}.`;
  return `It's ${spoken(h)} ${m < 10 ? "oh " + spoken(m) : spoken(m)}.`;
}
// The time as a clock shows it: "3:05".
export const digital = (h, m) => `${h}:${String(m).padStart(2, "0")}`;

/* ---------- the drawing ---------- */
// A 240 × 240 box: the center, the rim (Tick-Tockus's pink, its middle at RIM), the cream face,
// the minute ticks, the numbers, and the hands. The 5s labels of the hint sit on the rim.
export const CLOCK = { size: 240, c: 120, rim: 104, face: 93, num: 66, hourLen: 52, minLen: 84 };
const f1 = (n) => Math.round(n * 10) / 10;
// A point at angle a (degrees clockwise from the 12) and radius r.
export function clockPoint(a, r) {
  const t = (a - 90) * Math.PI / 180;
  return [f1(CLOCK.c + r * Math.cos(t)), f1(CLOCK.c + r * Math.sin(t))];
}

// A number on the face, in the Bungee font or in school-style handwriting (js/handwriting.js),
// whose 4 is open and whose 1 is one line. size is the font size; handwriting is drawn as tall as
// Bungee's capitals (about 0.72 of it), its digits side by side with a small gap.
const SPAN = HANDWRITING.map((strokes) => { const xs = strokes.flat().map(([x]) => x); return [Math.min(...xs), Math.max(...xs)]; });
function numeral(n, x, y, style, size) {
  if (style === "bungee") {
    return `<text x="${x}" y="${y}" dy=".36em" text-anchor="middle" font-family="Bungee, sans-serif" font-size="${size}" fill="${DK}">${n}</text>`;
  }
  const ds = String(n).split("").map(Number), k = size * 0.72 / 88, gap = 22;
  const total = ds.reduce((t, d, i) => t + SPAN[d][1] - SPAN[d][0] + (i ? gap : 0), 0);
  let left = -total / 2;
  return ds.map((d) => {
    const ox = x + (left - SPAN[d][0]) * k, oy = y - 50 * k;
    left += SPAN[d][1] - SPAN[d][0] + gap;
    const path = HANDWRITING[d].map((s) => "M" + s.map(([px, py]) => `${f1(ox + px * k)} ${f1(oy + py * k)}`).join(" L")).join(" ");
    return `<path d="${path}" fill="none" stroke="${DK}" stroke-width="${f1(size * 0.16)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join("");
}

// A hand pointing up from the center, then turned to angle a: a tapered bar with an arrow tip,
// outlined in the house style (dark edge, color, white sheen).
function hand(a, len, w, color, glow) {
  const c = CLOCK.c, tail = 12, head = w * 1.7, neck = len - w * 1.9;
  const d = `M${c - w / 2} ${c + tail} L${c - w / 2} ${c - neck} L${c - head / 2} ${c - neck} L${c} ${c - len} L${c + head / 2} ${c - neck} L${c + w / 2} ${c - neck} L${c + w / 2} ${c + tail} Z`;
  return `<g transform="rotate(${f1(a)} ${c} ${c})">`
    + (glow ? `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="16" stroke-linejoin="round" opacity=".55"/>` : "")
    + `<path d="${d}" fill="${DK}" stroke="${DK}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="${color}"/><path d="${d}" fill="url(#clocksh)"/></g>`;
}
// A tapered band along a centerline (points), w0 wide at the start and w1 at the end, with a
// round end: a tentacle, or a tentacle hand. Returns path markup for solid-style drawing.
function ribbon(pts, w0, w1) {
  const L = [], R = [], n = pts.length - 1;
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len, w = (w0 + (w1 - w0) * i / n) / 2;
    L.push(`${f1(x + nx * w)} ${f1(y + ny * w)}`); R.push(`${f1(x - nx * w)} ${f1(y - ny * w)}`);
  });
  const [tx, ty] = pts[n];
  return `<path d="M${L.join(" L")} L${R.reverse().join(" L")} Z"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(w1 / 2)}"/>`;
}
const outline = (shape, color, w = 8) => `<g fill="${DK}" stroke="${DK}" stroke-width="${w}" stroke-linejoin="round">${shape}</g><g fill="${color}">${shape}</g><g fill="url(#clocksh)">${shape}</g>`;
// A curling centerline, turtle style: from (x, y) heading h (radians, 0 right, π/2 down), len
// long. The bend k (per unit) eases from k0 to k1 over the last part (from t0), so the tip curls.
function curl(x, y, h, len, k0, k1, t0 = 0.4, n = 36) {
  const pts = [[x, y]], ds = len / n;
  for (let i = 1; i <= n; i++) {
    const t = i / n, e = Math.max(0, (t - t0) / (1 - t0));
    h += (k0 + (k1 - k0) * e * e) * ds;
    x += Math.cos(h) * ds; y += Math.sin(h) * ds;
    pts.push([x, y]);
  }
  return pts;
}
// Tick-Tockus's tentacles: three a side, coming out from behind the bottom of the case (so they
// never cover the face, its numbers or ticks, and the hint's rim labels are drawn over them). One
// hugs the rim up the side, one curls out sideways, one curls down below. reach: how far they can
// go beyond the case, in drawing units, { side, below } (the page measures the room it has); they
// shrink to fit.
export const TENTACLE = "#e8679f";
function tentacles(reach = {}) {
  const side = Math.max(18, Math.min(80, reach.side ?? 60)), below = Math.max(12, Math.min(60, reach.below ?? 36));
  const c = CLOCK.c, rad = (a) => (a - 90) * Math.PI / 180;
  // [angle on the case (clockwise from the 12), how far, bend along, bend at the tip, width]
  const LEFT = [
    // Hugs the rim: out at about 8 o'clock, round the case upward, the tip curling out.
    { a: 236, len: 60 + side * 1.1, k0: 0.008, k1: -0.12, t0: 0.6, w: 18, turn: 0.75 },
    // Out to the side and curling up.
    { a: 214, len: 30 + side * 1.2, k0: 0, k1: 0.11, t0: 0.3, w: 18, turn: 0.55 },
    // Down below, curling out.
    { a: 196, len: 22 + below * 1.2, k0: 0, k1: 0.14, t0: 0.25, w: 16, turn: -0.15 }
  ];
  let s = "";
  for (const t of LEFT) {
    for (const dir of [1, -1]) {
      // Start inside the case so the root is hidden behind it, heading out along the radius (and
      // turned by `turn`, toward the 12 for the one that hugs the rim).
      const a = dir === 1 ? t.a : 360 - t.a, [x0, y0] = clockPoint(a, CLOCK.rim - 14);
      const h = rad(a) + dir * t.turn;
      // Shortened until it stays inside the room it has (its width included).
      let len = t.len, pts;
      for (let i = 0; i < 16; i++) {
        pts = curl(x0, y0, h, len, dir * t.k0, dir * t.k1, t.t0);
        const xs = pts.map(([x]) => x), out = Math.max(-Math.min(...xs), Math.max(...xs) - CLOCK.size), low = Math.max(...pts.map(([, y]) => y)) - CLOCK.size;
        if (out + t.w / 2 <= side && low + t.w / 2 <= below) break;
        len *= 0.9;
      }
      s += outline(ribbon(pts, t.w, 7), TENTACLE, 7);
      // A few suckers on the underside of the outer half.
      s += pts.filter((_, i) => i > 14 && i % 6 === 3).map(([x, y], i, arr) => {
        const k = pts.indexOf(arr[i]), [px, py] = pts[k - 1], [qx, qy] = pts[k + 1] || pts[k];
        const len = Math.hypot(qx - px, qy - py) || 1, off = (t.w - (t.w - 6) * k / pts.length) * 0.22;
        return `<circle cx="${f1(x - dir * (qy - py) / len * off)}" cy="${f1(y + dir * (qx - px) / len * off)}" r="2.6" fill="#ffd0e3" stroke="${DK}" stroke-width="1.2"/>`;
      }).join("");
    }
  }
  return s;
}
// A tentacle hand: from just behind the center to its rounded tip at angle a, tapering, with a
// gentle S-bend in the middle that straightens out before the tip, so the tip lies exactly on the
// radius and points straight along it. A sucker or two near the tip.
function tentacleHand(a, len, w0, w1, color, glow, bend) {
  const c = CLOCK.c, n = 30, tail = 10, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = c + tail - (len + tail - w1 / 2) * t;
    pts.push([c + bend * Math.sin(Math.PI * t) * (1 - t) * (1 - t), y]);
  }
  const shape = ribbon(pts, w0, w1);
  const sucker = (t) => { const [x, y] = pts[Math.round(t * n)]; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w1 * 0.22)}" fill="#ffffffb0" stroke="${DK}" stroke-width="1"/>`; };
  return `<g transform="rotate(${f1(a)} ${c} ${c})">`
    + (glow ? `<g fill="none" stroke="${GOLD}" stroke-width="10" stroke-linejoin="round" opacity=".6">${shape}</g>` : "")
    + outline(shape, color, 7) + sucker(0.72) + sucker(0.86) + `</g>`;
}
// A small gold pill on the rim at minute m, holding a label (the hint's count by 5s).
function pill(m, label, strong, out) {
  const [x, y] = clockPoint(m * 6, CLOCK.rim + (out ? 25 : 0)), r = String(label).length > 1 ? 14 : 12;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${strong ? GOLD : DK}" stroke="${strong ? DK : GOLD}" stroke-width="2.5"/>`
    + `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="${String(label).length > 1 ? 13 : 15}" fill="${strong ? DK : GOLD}">${label}</text>`;
}
// The minute hand's path from minute a (the 12 by default) to minute b, as a wedge of the face.
function sweep(b, a = 0) {
  if (b <= a) return "";
  const c = CLOCK.c, r = CLOCK.face - 2, [x0, y0] = clockPoint(a * 6, r), [x, y] = clockPoint(b * 6, r), big = b - a > 30 ? 1 : 0;
  return `<path d="M${c} ${c} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x} ${y} Z" fill="${CLOCK_COLORS.minute}" opacity=".15"/>`
    + `<path d="M${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x} ${y}" fill="none" stroke="${CLOCK_COLORS.minute}" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>`;
}

// A digital clock's readout ("1:00", "12:30") in seven-segment digits, centered at cx, cy, digits
// dh tall: its segments green with a glow. Drawn from shapes
// (no font), like every monster.
const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
export const DIGI = { lit: "#7fdc8a", screen: "#0c171c" };
export function sevenSeg(text, cx, cy, dh) {
  // Each digit in a box w × dh: vertical bars just inside its sides, horizontal bars meeting them
  // with pointed ends, a hairline apart (k), and a clear gap between digits.
  const t = dh * 0.15, w = dh * 0.56, gap = dh * 0.2, colon = dh * 0.16, k = dh * 0.025, f = (v) => v.toFixed(1);
  const width = [...text].reduce((s, ch) => s + (ch === ":" ? colon : w) + gap, -gap);
  let x = cx - width / 2, lit = "";
  const top = cy - dh / 2, mid = cy, bot = cy + dh / 2;
  const hz = (x0, y) => { const L = x0 + t / 2 + k, R = x0 + w - t / 2 - k; return `<path d="M${f(L)} ${f(y)} L${f(L + t / 2)} ${f(y - t / 2)} L${f(R - t / 2)} ${f(y - t / 2)} L${f(R)} ${f(y)} L${f(R - t / 2)} ${f(y + t / 2)} L${f(L + t / 2)} ${f(y + t / 2)}Z"/>`; };
  const vt = (xc, y0, y1) => { const A = y0 + k, B = y1 - k; return `<path d="M${f(xc)} ${f(A)} L${f(xc + t / 2)} ${f(A + t / 2)} L${f(xc + t / 2)} ${f(B - t / 2)} L${f(xc)} ${f(B)} L${f(xc - t / 2)} ${f(B - t / 2)} L${f(xc - t / 2)} ${f(A + t / 2)}Z"/>`; };
  for (const ch of text) {
    if (ch === ":") {
      const r = t * 0.55, xx = x + colon / 2;
      lit += `<circle cx="${f(xx)}" cy="${f(mid - dh * 0.2)}" r="${f(r)}"/><circle cx="${f(xx)}" cy="${f(mid + dh * 0.2)}" r="${f(r)}"/>`;
      x += colon + gap; continue;
    }
    const on = SEG[ch] || "", l = x + t / 2, r = x + w - t / 2, yt = top + t / 2, yb = bot - t / 2;
    const segs = { a: hz(x, yt), g: hz(x, mid), d: hz(x, yb), f: vt(l, yt, mid), b: vt(r, yt, mid), e: vt(l, mid, yb), c: vt(r, mid, yb) };
    for (const kk of on) lit += segs[kk];
    x += w + gap;
  }
  // (The unlit segments aren't drawn: beside a lone 1 they made a faint ghost 8 a pre-reader could
  // read as a digit.)
  return `<g fill="${DIGI.lit}" style="filter:drop-shadow(0 0 3px ${DIGI.lit}99)">${lit}</g>`;
}

// The clock at h:m. opt.numbers: "hand" (default, handwritten) or "bungee"; opt.hint: a hint layer from
// clockHint ({ ring: [hour numbers to ring], glow: "hour", fives: last 5s label, ask: the label
// at the hand, ones: [minute ticks to light] }); opt.label: the aria label. The clock is
// Tick-Tockus: its tentacles reach out past the 240 × 240 drawing (shown with overflow visible) as
// far as opt.reach allows; opt.monster false draws a plain clock. opt.hands: "arrow" or "tentacle".
export function clockSvg(h, m, opt = {}) {
  const { c, rim, face, num } = CLOCK, { hour, minute } = handAngles(h, m), hint = opt.hint || {};
  let s = `<defs><linearGradient id="clocksh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  // Tick-Tockus's tentacles, behind the case (opt.monster false leaves a plain clock).
  if (opt.monster !== false) s += tentacles(opt.reach);
  // Two little bells on top, like an alarm clock (and Tick-Tockus's ears).
  const bell = (a) => { const [x, y] = clockPoint(a, rim + 4); return `<circle cx="${x}" cy="${y}" r="15"/>`; };
  s += `<g fill="${DK}" stroke="${DK}" stroke-width="9">${bell(-38)}${bell(38)}</g><g fill="${GOLD}">${bell(-38)}${bell(38)}</g><g fill="url(#clocksh)">${bell(-38)}${bell(38)}</g>`;
  // The rim and face.
  s += `<circle cx="${c}" cy="${c}" r="${rim + 8}" fill="${DK}" stroke="${DK}" stroke-width="9"/><circle cx="${c}" cy="${c}" r="${rim + 8}" fill="${CLOCK_COLORS.rim}"/><circle cx="${c}" cy="${c}" r="${rim + 8}" fill="url(#clocksh)"/>`;
  // opt.digital: a digital clock's face, the time in seven-segment digits on a dark screen, and
  // nothing else (drawing the hands: the kid reads the digital time on Tick-Tockus and draws it).
  if (opt.digital) {
    s += `<circle cx="${c}" cy="${c}" r="${face}" fill="${DIGI.screen}" stroke="${DK}" stroke-width="4"/>`;
    s += sevenSeg(digital(h, m), c, c, h >= 10 ? 50 : 60);
    return `<svg viewBox="0 0 ${CLOCK.size} ${CLOCK.size}" class="clock" role="img" aria-label="${opt.label || "A digital clock showing " + digital(h, m)}">${s}</svg>`;
  }
  s += `<circle cx="${c}" cy="${c}" r="${face}" fill="${CREAM}" stroke="${DK}" stroke-width="4"/>`;
  if (hint.fives != null || hint.ask) s += sweep(m);
  // Elapsed time's sweep, from one minute to another (hint.from, hint.to).
  if (hint.from != null) s += sweep(hint.to, hint.from);
  // The ticks: a short one each minute, a long one at each number.
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0, lit = (hint.ones || []).includes(i);
    const [x0, y0] = clockPoint(i * 6, big || lit ? face - 13 : face - 8), [x1, y1] = clockPoint(i * 6, face - 2);
    s += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${lit ? CLOCK_COLORS.hour : DK}" stroke-width="${lit ? 5 : big ? 4 : 2}" stroke-linecap="round"/>`;
  }
  // Ringed numbers (the hour hint) go behind the numbers.
  for (const n of hint.ring || []) { const [x, y] = clockPoint(n * 30, num); s += `<circle cx="${x}" cy="${y}" r="17" fill="${GOLD}" opacity=".55" stroke="${GOLD}" stroke-width="3"/>`; }
  for (let n = 1; n <= 12; n++) { const [x, y] = clockPoint(n * 30, num); s += numeral(n, x, y, opt.numbers, n > 9 && opt.numbers === "bungee" ? 22 : 25); }
  // The hands: the long minute hand under the short hour hand, so the hour is never hidden.
  // opt.hands: "arrow" (straight, an arrow tip) or "tentacle" (tapered, a gentle bend, a round tip
  // on the exact minute).
  if (opt.noHands) { /* drawing the hands: the face only */ }
  else if (opt.hands === "tentacle") {
    s += tentacleHand(minute, CLOCK.minLen, 11, 6, CLOCK_COLORS.minute, hint.glow === "minute", 7);
    s += tentacleHand(hour, CLOCK.hourLen, 17, 10, CLOCK_COLORS.hour, hint.glow === "hour", -5);
  } else {
    // A faint earlier time (elapsed time's start), under the hands that tell the time now.
    if (hint.ghost) { const g = handAngles(hint.ghost.h, hint.ghost.m); s += `<g opacity=".3" class="ghost">${hand(g.minute, CLOCK.minLen, 7, CLOCK_COLORS.minute)}${hand(g.hour, CLOCK.hourLen, 12, CLOCK_COLORS.hour)}</g>`; }
    s += hand(minute, CLOCK.minLen, 7, CLOCK_COLORS.minute, hint.glow === "minute");
    s += hand(hour, CLOCK.hourLen, 12, CLOCK_COLORS.hour, hint.glow === "hour");
  }
  s += `<circle cx="${c}" cy="${c}" r="8" fill="${GOLD}" stroke="${DK}" stroke-width="3.5"/>`;
  // The hint's count by 5s, on the rim.
  if (hint.fives != null) for (let k = 5; k <= hint.fives; k += 5) s += pill(k, k, false);
  // Before answering, the 5s still to count show "?" all the way to the long hand (hint.rest:
  // the last 5 to mark), so the child keeps counting where the labels stop.
  if (hint.rest) for (let k = (hint.fives || 0) + 5; k <= hint.rest; k += 5) s += pill(k, "?", false);
  // The label at the minute hand moves out past the rim when it would sit on a 5s label (37 by
  // 35); the page lets the drawing spill out of its box.
  if (hint.ask) s += pill(m, hint.ask, true, m % 5 !== 0 && hint.fives >= 5);
  // Elapsed time's count by 5s along the sweep (hint.labels: [{ m, text }]), and small gold dots
  // on the 5s still to count (hint.dots: [minutes]).
  for (const d of hint.dots || []) { const [x, y] = clockPoint(d * 6, CLOCK.rim); s += `<circle cx="${x}" cy="${y}" r="4.5" fill="${GOLD}" stroke="${DK}" stroke-width="2"/>`; }
  for (const l of hint.labels || []) s += pill(l.m % 60, l.text, !!l.strong).replace("<text ", '<text class="lab5" ');
  return `<svg viewBox="0 0 ${CLOCK.size} ${CLOCK.size}" class="clock" role="img" aria-label="${opt.label || "A clock showing " + digital(h, m)}">${s}</svg>`;
}

/* ---------- the hint ---------- */
// { layer (for clockSvg's opt.hint), say }. Before answering (worked false) it shows how to read
// the clock without giving the answer; the worked one (after a miss) finishes it.
// - The hour: the short hand glows; worked, the number it points to is ringed.
// - Half past, the hour: the short hand is between two numbers, just past the hour.
// - Minutes: the minute hand's path from the 12, counted by 5s on the rim; to the minute, by 5s
//   to the last five, then the little ticks one at a time.
export function clockHint(p, worked) {
  const { h, m } = p;
  if (p.ask === "hour" && m === 30) {
    return worked
      ? { layer: { glow: "hour", ring: [h] }, say: `The short hand is between ${h} and ${nextHour(h)}. It just passed the ${h}: half past ${h}.` }
      : { layer: { glow: "hour", ring: [h, nextHour(h)] }, say: `The long hand is on the 6: half past. The short hand just passed the hour.` };
  }
  if (p.ask === "hour") {
    return worked
      ? { layer: { glow: "hour", ring: [h] }, say: `The short hand points to the ${h}. It's ${h} o'clock.` }
      : { layer: { glow: "hour" }, say: "The short hand shows the hour. The long hand is on the 12: o'clock!" };
  }
  const five = m - m % 5, ones = m % 5;
  const tick = Array.from({ length: ones }, (_, i) => five + i + 1);
  // Before answering, only the first half of the 5s are labeled (35: "5, 10, 15, …"), so the
  // count is started but never finished: the rest of the sweep shows the way to the long hand.
  const half = 5 * Math.floor(five / 10), started = half ? `${fivesList(half)}, … ` : "";
  if (!ones) {
    return worked
      ? { layer: { glow: "minute", fives: m }, say: `Count by 5s from the 12: ${fivesList(m)}. ${m} minutes past ${h}.` }
      : { layer: { glow: "minute", fives: half, rest: m - 5, ask: "?" }, say: `Count by 5s from the 12 to the long hand: ${started}?` };
  }
  if (worked) return { layer: { glow: "minute", fives: five, ones: tick, ask: m }, say: five ? `By 5s to ${five}, then ${ones} more: ${five} + ${ones} = ${m}.` : `Count the little ticks from the 12 by 1s: ${tick.join(", ")}. ${m} minute${m === 1 ? "" : "s"} past ${p.h}.` };
  return { layer: { glow: "minute", fives: half, rest: five, ask: "?" }, say: five ? `Count by 5s from the top: ${started}then the little ticks by 1s to the long hand.` : "Count the little ticks from the top by 1s." };
}
const fivesList = (to) => { const out = []; for (let k = 5; k <= to; k += 5) out.push(k); return out.join(", "); };

/* ---------- elapsed time (3rd grade, 3.GM.B.5–6: elapsed time, adding minutes) ---------- */
// - long: two clocks, the start and the end, "How many minutes?" (under an hour). Level A stays
//   in the hour in 5s; B crosses the hour in 5s; C crosses or not, to the minute.
// - add: "It's 3:15. What time is it 20 minutes later?" A stays in the hour, answered in the
//   "3:□" slot (minutes only); B crosses it, answered "□:□□" in two slots, the hour, then
//   (Hit! reads "Minutes ›") the minutes.
// The hint is 3rd grade's open number line: jumps from the start to a friendly time (the next
// quarter hour, or the hour), then on to the end.
export const ELAPSED_LEVELS = [
  { id: "longA", name: "How long? in the hour", grade: "3rd", stratum: "tower" },
  { id: "longB", name: "How long? across the hour", grade: "3rd", stratum: "tower" },
  { id: "longC", name: "How long? to the minute", grade: "3rd", stratum: "tower" },
  { id: "addA", name: "Minutes later, in the hour", grade: "3rd", stratum: "tower" },
  { id: "addB", name: "Minutes later, across the hour", grade: "3rd", stratum: "tower" }
];
export const isElapsed = (id) => ELAPSED_LEVELS.some((l) => l.id === id);
// Minutes since 12:00, and back.
const toMin = (h, m) => (h % 12) * 60 + m;
export const fromMin = (t) => { const x = ((t % 720) + 720) % 720; return { h: Math.floor(x / 60) || 12, m: x % 60 }; };
export function elapsedProblem(id, rnd = Math.random) {
  const h = 1 + Math.floor(rnd() * 12);
  for (;;) {
    if (id === "longA" || id === "addA") {
      const m0 = 5 * Math.floor(rnd() * 11), d = 5 * (2 + Math.floor(rnd() * 10));
      if (m0 + d > 55) continue;
      return id === "longA" ? { kind: "long", h, m: m0, h2: h, m2: m0 + d, d, ans: d } : { kind: "add", h, m: m0, d, h2: h, m2: m0 + d, ans: m0 + d };
    }
    if (id === "longB" || id === "addB") {
      const m0 = 30 + 5 * Math.floor(rnd() * 6), d = 5 * (1 + Math.floor(rnd() * 11)), end = fromMin(toMin(h, m0) + d);
      if (m0 + d <= 60 || d >= 60) continue;
      return id === "longB" ? { kind: "long", h, m: m0, h2: end.h, m2: end.m, d, ans: d } : { kind: "add", cross: true, h, m: m0, d, h2: end.h, m2: end.m, ans: [end.h, end.m] };
    }
    // To the minute: any start, 6 to 59 minutes, crossing the hour or not.
    const m0 = Math.floor(rnd() * 60), d = 6 + Math.floor(rnd() * 54), end = fromMin(toMin(h, m0) + d);
    if (d % 5 === 0 && m0 % 5 === 0) continue;
    return { kind: "long", h, m: m0, h2: end.h, m2: end.m, d, ans: d };
  }
}
// "three ten", "three o'clock", "three oh five".
export const timeWords = (h, m) => (!m ? `${spoken(h)} o'clock` : `${spoken(h)} ${m < 10 ? "oh " + spoken(m) : spoken(m)}`);
export function spokenElapsed(p) {
  if (p.kind === "long") return `It starts at ${timeWords(p.h, p.m)} and ends at ${timeWords(p.h2, p.m2)}. How many minutes?`;
  return `It's ${timeWords(p.h, p.m)}. What time is it ${spoken(p.d)} minutes later?`;
}
export const spokenElapsedAnswer = (p) => (p.kind === "long" ? `${spoken(p.d)[0].toUpperCase() + spoken(p.d).slice(1)} minutes.` : `It's ${timeWords(p.h2, p.m2)}.`);
// The stops on the open number line, in minutes since 12:00: the start, a friendly time (the
// next quarter hour, and the hour when it's crossed), the end. There are always two jumps or
// more, so the first never shows the whole answer.
export function elapsedStops(p) {
  const a = toMin(p.h, p.m), b = a + p.d, stops = [a];
  const q = Math.ceil((a + 1) / 15) * 15, hour = Math.ceil((a + 1) / 60) * 60;
  if (a % 15 && q < b) stops.push(q);
  if (hour < b && !stops.includes(hour)) stops.push(hour);
  if (stops.length === 1) stops.push(a + 15 < b ? a + 15 : a + 5 < b ? a + 5 : a + 1);
  stops.push(b);
  return stops;
}
const hm = (t) => { const { h, m } = fromMin(t); return digital(h, m); };
// The words: before answering, the first jump and "then to 3:45?" (or "then 20 more?"); worked,
// every jump and the sum.
// Within one hour in 5s (longA, addA) the hint is drawn around the clock instead: the minute
// hand's sweep from the start to the end, counted by 5s on the rim. Before answering only the
// first half of the 5s are labeled (and adding, the sweep stops there too), never the total.
export const inHour = (p) => !p.cross && p.h2 === p.h && p.m % 5 === 0 && p.d % 5 === 0;
const faceNumber = (m) => (m % 60 ? (m % 60) / 5 : 12);
export const sweepCounted = (p, worked) => (worked ? p.d / 5 : Math.max(1, Math.floor(p.d / 10)));
export function sweepLayer(p, worked) {
  const n = p.d / 5, k = sweepCounted(p, worked);
  const labels = Array.from({ length: k }, (_, i) => ({ m: p.m + 5 * (i + 1), text: 5 * (i + 1), strong: worked && i === n - 1 }));
  const dots = Array.from({ length: n - k }, (_, i) => p.m + 5 * (k + i + 1));
  if (p.kind === "add" && !worked) return { from: p.m, to: p.m + 5 * k, labels };
  return { from: p.m, to: p.m + p.d, labels, dots, ghost: { h: p.h, m: p.m } };
}
export function elapsedHint(p, worked) {
  const s = elapsedStops(p), jumps = s.slice(1).map((t, i) => t - s[i]);
  if (inHour(p)) {
    const counts = Array.from({ length: sweepCounted(p, worked) }, (_, i) => 5 * (i + 1)).join(", ");
    if (p.kind === "long") return { say: worked ? `From the ${faceNumber(p.m)} to the ${faceNumber(p.m2)}: ${counts}. ${p.d} minutes.` : `From the ${faceNumber(p.m)} to the ${faceNumber(p.m2)}: ${counts}, … How many minutes?` };
    return { say: worked ? `From the ${faceNumber(p.m)}: ${counts}. The long hand lands on the ${faceNumber(p.m2)}: ${digital(p.h2, p.m2)}.` : `From the ${faceNumber(p.m)}, count ${p.d} minutes by 5s: ${counts}, … Where does the long hand land?` };
  }
  if (p.kind === "long") {
    if (!worked) return { say: `${hm(s[0])} → ${hm(s[1])} is ${jumps[0]}, then to ${hm(s[s.length - 1])}?` };
    return { say: `${s.slice(1).map((t, i) => `${hm(s[i])} → ${hm(t)} is ${jumps[i]}`).join(", ")}. ${jumps.join(" + ")} = ${p.d} minutes.` };
  }
  if (!worked) return { say: `${hm(s[0])} + ${jumps[0]} is ${hm(s[1])}. Then the rest of the ${p.d} minutes: ?` };
  return { say: `${hm(s[0])} + ${jumps.join(" + ")} = ${hm(s[s.length - 1])}.` };
}
// The picture. long: the two clocks side by side with their times under them, an arrow between;
// add: the start clock and its time. With the hint: within the hour, one big clock with the sweep
// (above); across the hour or to the minute, the open number line under them (3.MD.1): a hop for
// each jump, labeled with its minutes, the stops' times under the line; before answering only
// the first hop is labeled, the end time shown (long) or "?" (add), the rest "?".
export function elapsedSvg(p, opt = {}) {
  const W = 300, C = 118, gold = "#ffc93c", ink = "#f3efe4", line = 26;
  const clockAt = (h, m, x) => clockSvg(h, m, { monster: false }).replace('<svg viewBox="0 0 240 240"', `<svg x="${x}" y="0" width="${C}" height="${C}" viewBox="-6 -6 252 252"`);
  const label = (x, t) => `<text x="${x + C / 2}" y="${C + 22}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="20" fill="${ink}">${t}</text>`;
  let s = "";
  // Within the hour, the hint is one big clock: the start's hands faint, the end's solid (adding:
  // the start's, until it's worked), the sweep between counted by 5s on the rim.
  if (opt.hint && inHour(p)) {
    const B = 190, show = p.kind === "add" && !opt.worked ? [p.h, p.m] : [p.h2, p.m2];
    s += clockSvg(show[0], show[1], { monster: false, hint: sweepLayer(p, opt.worked) }).replace('<svg viewBox="0 0 240 240"', `<svg x="${(W - B) / 2}" y="0" width="${B}" height="${B}" viewBox="-14 -14 268 268"`);
    const caption = p.kind === "long" ? `${digital(p.h, p.m)} → ${digital(p.h2, p.m2)}` : `${digital(p.h, p.m)} + ${p.d} min`;
    s += `<text x="${W / 2}" y="${B + 24}" text-anchor="middle" font-family="Bungee, sans-serif" font-size="20" fill="${ink}">${caption}</text>`;
    return `<svg viewBox="0 0 ${W} ${B + 32}" class="elapsed" role="img" aria-label="${caption}">${s}</svg>`;
  }
  if (p.kind === "long") {
    s += clockAt(p.h, p.m, 8) + label(8, digital(p.h, p.m)) + clockAt(p.h2, p.m2, W - C - 8) + label(W - C - 8, digital(p.h2, p.m2));
    s += `<path d="M${W / 2 - 14} ${C / 2} H${W / 2 + 12} M${W / 2 + 4} ${C / 2 - 8} L${W / 2 + 13} ${C / 2} L${W / 2 + 4} ${C / 2 + 8}" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    s += clockAt(p.h, p.m, (W - C) / 2) + label((W - C) / 2, digital(p.h, p.m));
  }
  let H = C + 32;
  if (opt.hint) {
    const st = elapsedStops(p), y = H + 58, x0 = 18, x1 = W - 18, span = st[st.length - 1] - st[0];
    const X = (t) => x0 + (x1 - x0) * (t - st[0]) / span;
    s += `<line x1="${x0 - 6}" y1="${y}" x2="${x1 + 6}" y2="${y}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    st.forEach((t, i) => {
      const last = i === st.length - 1, hide = last && p.kind === "add" && !opt.worked;
      s += `<line x1="${X(t)}" y1="${y - 7}" x2="${X(t)}" y2="${y + 7}" stroke="${ink}" stroke-width="2.5"/><text x="${X(t)}" y="${y + 22}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="${ink}" class="stop">${hide ? "?" : hm(t)}</text>`;
      if (i) {
        const a = X(st[i - 1]), b = X(t), m = (a + b) / 2, show = opt.worked || i === 1;
        s += `<path d="M${a + 2} ${y - 6} Q${m} ${y - line - 14} ${b - 2} ${y - 6}" fill="none" stroke="${i === 1 ? gold : "#8eeae4"}" stroke-width="2.5"/>`;
        s += `<text x="${m}" y="${y - line - 10}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="${i === 1 ? gold : "#8eeae4"}" class="jump">${show ? "+" + (t - st[i - 1]) : "?"}</text>`;
      }
    });
    H = y + 30;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="elapsed" role="img" aria-label="${p.kind === "long" ? `from ${digital(p.h, p.m)} to ${digital(p.h2, p.m2)}` : `${digital(p.h, p.m)}, ${p.d} minutes later`}">${s}</svg>`;
}
// The question on screen, in parts with null for each slot.
export function elapsedLine(p) {
  if (p.kind === "long") return ["Minutes: ", null];
  if (p.cross) return [null, ":", null];
  return [`${p.h2}:`, null];
}
// A whole time is typed in two slots, "□:□□": the hour, then (Hit!, "Minutes ›") the minutes.
// readTime reads them as the page checks them: "7" and "05" (or "5") are 7:05.
export const readTime = (hour, minutes) => ({ h: Number(hour), m: Number(minutes) });

/* ---------- the game's facts (Tick-Tockus's strands, learn.js timeH, timeM, timeT) ----------
   Fixed samples, so 70% of a level can be learned and every problem is recorded. Keys:
   - "⌚h3": what hour is it? (3 o'clock, the hour typed); "⌚h3:30": half past what? (the hour).
   - "⌚t3:30": the whole time, typed in two slots, "□:□□": the hour, then the minutes.
   - "⌚m3:35": how many minutes past 3? ("3:□").
   - "⌚e3:10,3:45": how long, from 3:10 to 3:45? (the minutes).
   - "⌚a3:15,20": what time is it 20 minutes later? In the hour, the minutes ("3:□"); across
     it, the whole time in two slots.
   A fact: { op: "⌚", set (its level), kind, h, m, ask, ans, slots?, key, q }, and for elapsed
   time h2, m2, d (and cross when it crosses the hour). ans is a whole number, the damage: the
   hour or the minutes asked; with two slots (slots: [hour, minutes]), the minutes, or the hour
   on the hour. q is the problem in text (for the tests and grown-ups). */
const pad2 = (m) => String(m).padStart(2, "0");
export function clockFact(set, kind, h, m, extra = {}) {
  const base = { op: "⌚", set, kind, h, m };
  // Drawing the hands for a digital time (touch screens): its ans is replaced by the strand's
  // typical hit in a fight, as a drawn shape's is (learn.js drawHit).
  if (kind === "draw") return Object.assign(base, { draw: true, ans: m || h, key: "⌚d" + digital(h, m), q: `Draw ${digital(h, m)}` });
  if (kind === "hour") return Object.assign(base, { ask: "hour", ans: h, key: "⌚h" + h + (m ? ":" + pad2(m) : ""), q: m ? "half past □" : "□ o'clock" });
  if (kind === "time") return Object.assign(base, { ask: "time", ans: m || h, slots: [h, m], key: "⌚t" + digital(h, m), q: "□:□□" });
  if (kind === "minutes") return Object.assign(base, { ask: "minutes", ans: m, key: "⌚m" + digital(h, m), q: `${h}:□` });
  const d = extra.d, end = fromMin(toMin(h, m) + d), cross = end.h !== h;
  const f = Object.assign(base, { h2: end.h, m2: end.m, d });
  if (kind === "long") return Object.assign(f, { ans: d, key: "⌚e" + digital(h, m) + "," + digital(end.h, end.m), q: `${digital(h, m)} → ${digital(end.h, end.m)}` });
  return Object.assign(f, cross ? { cross: true, ans: end.m || end.h, slots: [end.h, end.m] } : { ans: end.m },
    { key: "⌚a" + digital(h, m) + "," + d, q: `${digital(h, m)} + ${d} min` });
}
export function clockFactOf(key) {
  const t = key[1], rest = key.slice(2);
  const hm = (s) => { const [h, m] = s.split(":").map(Number); return [h, m || 0]; };
  if (t === "h") { const [h, m] = hm(rest); return clockFact(m ? "half" : "hours", "hour", h, m); }
  if (t === "d") { const [h, m] = hm(rest); return clockFact(m ? "half" : "hours", "draw", h, m); }
  if (t === "t") { const [h, m] = hm(rest); return clockFact(m % 30 ? "fivetime" : "half", "time", h, m); }
  if (t === "m") { const [h, m] = hm(rest); return clockFact(m % 5 ? "minute" : "five", "minutes", h, m); }
  const [a, b] = rest.split(","), [h, m] = hm(a);
  if (t === "e") { const [h2, m2] = hm(b), d = ((toMin(h2, m2) - toMin(h, m)) % 720 + 720) % 720; return clockFact(m + d > 60 ? "longB" : "longA", "long", h, m, { d }); }
  const d = Number(b);
  return clockFact(m + d > 60 ? "addB" : "addA", "add", h, m, { d });
}
// A fixed shuffle (a small LCG, as three.js), so a sample never changes between builds.
function shuffled(list, seed) {
  let s = seed;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
// The levels, in teaching order, with the stratum each belongs to (learn.js makes one strand
// per stratum from them).
export const TIME_LEVELS = [
  { id: "hours", name: "Hours", stratum: "hall" },
  { id: "half", name: "Half hours", stratum: "hall" },
  { id: "five", name: "5 minutes", stratum: "mines" },
  { id: "fivetime", name: "What time is it? (5 minutes)", stratum: "mines" },
  { id: "minute", name: "To the minute", stratum: "tower" },
  { id: "longA", name: "How long? In the hour", stratum: "tower" },
  { id: "addA", name: "Minutes later, in the hour", stratum: "tower" },
  { id: "longB", name: "How long? Across the hour", stratum: "tower" },
  { id: "addB", name: "Minutes later, across the hour", stratum: "tower" }
];
let factCache = null;
export function clockFacts() {
  if (factCache) return factCache;
  const H = hours(), out = [];
  // 1st grade: every hour (12); half past, asking the hour (12), and the whole time, half past
  // and on the hour (24).
  for (const h of H) out.push(clockFact("hours", "hour", h, 0));
  for (const h of H) out.push(clockFact("half", "hour", h, 30), clockFact("half", "time", h, 30), clockFact("half", "time", h, 0));
  // 2nd grade: each 5 minutes from :05 to :55 at three hours (33), and the whole time at two
  // (20; half past is 1st grade's).
  const fives = Array.from({ length: 11 }, (_, i) => 5 * (i + 1));
  fives.forEach((m, i) => shuffled(H, 31 + i).slice(0, 3).forEach((h) => out.push(clockFact("five", "minutes", h, m))));
  fives.filter((m) => m !== 30).forEach((m, i) => shuffled(H, 71 + i).slice(0, 2).forEach((h) => out.push(clockFact("fivetime", "time", h, m))));
  // 3rd grade: 20 times to the minute (never a five), then 16 of each kind of elapsed time.
  const odd = [];
  for (const h of H) for (let m = 1; m < 60; m++) if (m % 5) odd.push([h, m]);
  shuffled(odd, 4241).slice(0, 20).forEach(([h, m]) => out.push(clockFact("minute", "minutes", h, m)));
  const sample = (set, kind, ok, seed) => {
    const all = [];
    for (const h of H) for (let m = 0; m < 60; m += 5) for (let d = 5; d < 60; d += 5) if (ok(m, d)) all.push([h, m, d]);
    shuffled(all, seed).slice(0, 16).forEach(([h, m, d]) => out.push(clockFact(set, kind, h, m, { d })));
  };
  // In the hour: 10 to 55 minutes, ending by :55. Across it: from :30 on, ending past the hour.
  const inside = (m, d) => d >= 10 && m + d <= 55, across = (m, d) => m >= 30 && m + d > 60;
  sample("longA", "long", inside, 101); sample("addA", "add", inside, 202);
  sample("longB", "long", across, 303); sample("addB", "add", across, 404);
  // 1st grade's digital to analog: draw the hands for 6 hours and 8 half pasts (a third or less of
  // each level, so a mouse or a keyboard, which never draws, can still learn it).
  shuffled(H, 911).slice(0, 6).forEach((h) => out.push(clockFact("hours", "draw", h, 0)));
  shuffled(H, 912).slice(0, 8).forEach((h) => out.push(clockFact("half", "draw", h, 30)));
  return (factCache = out);
}
// The problem line in parts (text, with null for each slot): "□ o'clock", "half past □",
// "□:□□", "3:□", "Minutes: □".
export function clockFactLine(f) {
  if (f.kind === "time") return [null, ":", null];
  if (f.kind === "long" || f.kind === "add") return elapsedLine(f);
  return clockLine(f);
}
// What the voice says: "What hour is it?", "What time is it? Half past what?", "What time is
// it?", "What time is it? How many minutes past three?", and elapsed time's.
export function spokenClockFact(f) {
  if (f.kind === "draw") return `Draw the hands for ${timeWords(f.h, f.m)}!`;
  if (f.kind === "time") return "What time is it?";
  if (f.kind === "long" || f.kind === "add") return spokenElapsed(f);
  return spokenClock(f);
}
// Said after a miss: "It's three o'clock.", "It's half past three." (asked "half past what?"),
// "It's three thirty." (the whole time), "It's three thirty-seven.", "Thirty-five minutes."
export function spokenClockAnswer(f) {
  if (f.kind === "long" || f.kind === "add") return spokenElapsedAnswer(f);
  if (f.kind === "time") return `It's ${timeWords(f.h, f.m)}.`;
  return spokenTime(f.h, f.m);
}
// The answer as shown: "3 o'clock", "half past 3", "3:30", "35 minutes".
export function clockAnswer(f) {
  if (f.kind === "hour") return f.m ? `half past ${f.h}` : `${f.h} o'clock`;
  if (f.kind === "long") return `${f.d} minutes`;
  if (f.kind === "add") return digital(f.h2, f.m2);
  return digital(f.h, f.m);
}
// The whole time's hint (two slots): the short hand for the hour, then the long hand counted by
// 5s from the 12, stopping short before answering.
export function timeHint(f, worked) {
  const { h, m } = f;
  if (!m) {
    return worked
      ? { layer: { glow: "hour", ring: [h] }, say: `The short hand points to the ${h}. The long hand is on the 12. It's ${digital(h, m)}.` }
      : { layer: { glow: "hour" }, say: "The short hand shows the hour. The long hand is on the 12: o'clock!" };
  }
  if (worked) return { layer: { glow: "minute", ring: [h], fives: m }, say: `The short hand just passed the ${h}. Count by 5s: ${fivesList(m)}. It's ${digital(h, m)}.` };
  // Half past (1st grade: hours and half hours) is the long hand on the 6, not a count by 5s,
  // which is 2nd grade's.
  if (m === 30) return { layer: { glow: "minute" }, say: "The short hand shows the hour. The long hand is on the 6: half past. Half an hour is how many minutes?" };
  // Before answering only the first half of the 5s are labeled, as clockHint does, so the count
  // is started but not finished (it used to stop one short: 5, 10, 15, 20, 25, ?).
  const half = 5 * Math.floor((m - m % 5) / 10);
  return { layer: { glow: "minute", fives: half, rest: m - 5, ask: "?" }, say: `The short hand shows the hour. Count by 5s from the 12 to the long hand: ${half ? fivesList(half) + ", … " : ""}?` };
}
// The hint for any clock fact: { layer (for the clock, when it's drawn on one), say }.
export function clockFactHint(f, worked) {
  if (f.kind === "draw") return { layer: worked ? { glow: "minute" } : {}, say: handsHint(f, worked).say };
  if (f.kind === "long" || f.kind === "add") return elapsedHint(f, worked);
  if (f.kind === "time") return timeHint(f, worked);
  return clockHint(f, worked);
}

/* ---------- Tick-Tockus as a monster ----------
   The fight's drawing (monsters.js): the clock with its tentacles, fitted into the monsters'
   200 × 200 frame, showing the time asked (at: { h, m, layer }; 10:10 when there's none, as
   clocks in shop windows do). The face stays clear: a look's extras go on the case. */
export const MON_CLOCK = { s: 0.6, cx: 100, cy: 94 };
export function clockMonster(c, at) {
  const t = at || { h: 10, m: 10 }, { s, cx, cy } = MON_CLOCK;
  const inner = clockSvg(t.h, t.m, { hint: t.layer, reach: { side: 50, below: 40 }, label: "Tick-Tockus", digital: !!t.digital })
    .replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").split(TENTACLE).join(c);
  return `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-CLOCK.c} ${-CLOCK.c})">${inner}</g>`;
}

/* ---------- drawing the hands (1st grade, 1.GM.C.8: "tell and write time ... using analog and
   digital clocks") ----------
   A digital time ("3:30") and a clock face with no hands on the drawing pad (touch screens, like
   drawing a shape): the kid draws the two hands from the middle. Keys "⌚d3:00", "⌚d3:30".
   judgeHands reads each stroke as a hand: how far its far end reaches from the middle (the longer
   is the minute hand), and which way it points. Right: the minute hand at the 12 (on the hour) or
   the 6 (half past), the hour hand at the hour, or between it and the next at half past (pointing
   straight at the 3 for 3:30 is the classic slip, and counts as wrong). Two hands clearly read
   but wrong: wrong. One hand, or two the same length: try again. */
// The face on a pad w × h (CSS px): its middle and radius, the numbers at num.
export function clockGuide(w, h) { const r = Math.min(w, h) * 0.45; return { cx: w / 2, cy: h / 2, r, num: r * 0.78 }; }
export const HAND_MINUTE = 25, HAND_HOUR = 13, HAND_SAME = 0.85;
const angleDiff = (a, b) => { const d = Math.abs(((a - b) % 360) + 360) % 360; return Math.min(d, 360 - d); };
// Each stroke as a hand: its far end from the middle ({ len, angle } in clock degrees, 0 at the 12).
function handsOf(strokes, g) {
  const out = [];
  for (const st of strokes) {
    let far = null, dist = -1;
    for (const [x, y] of st) { const d = Math.hypot(x - g.cx, y - g.cy); if (d > dist) { dist = d; far = [x, y]; } }
    if (!far || dist < g.r * 0.22) continue;
    out.push({ len: dist, angle: ((Math.atan2(far[0] - g.cx, -(far[1] - g.cy)) * 180) / Math.PI + 360) % 360 });
  }
  return out.sort((a, b) => b.len - a.len).slice(0, 2);
}
// { outcome: "right" | "wrong" | "retry", why: "two" | "same", read: { h, m } (what the hands show,
// when wrong) }.
export function judgeHands(strokes, g, h, m) {
  const hs = handsOf(strokes, g);
  if (hs.length < 2) return { outcome: "retry", why: "two" };
  const [min, hr] = hs;
  if (hr.len > min.len * HAND_SAME) return { outcome: "retry", why: "same" };
  const okMin = angleDiff(min.angle, m * 6) <= HAND_MINUTE, okHr = angleDiff(hr.angle, (h % 12) * 30 + m * 0.5) <= HAND_HOUR;
  if (okMin && okHr) return { outcome: "right" };
  const rm = Math.round(min.angle / 30) % 12 * 5, rh = Math.round(((hr.angle - rm * 0.5) + 360) % 360 / 30) % 12 || 12;
  return { outcome: "wrong", read: { h: rh, m: rm } };
}
// The hands as drawn lines (for showing the right ones over the drawing): [[x, y], [x, y]] × 2.
export function handSegments(g, h, m) {
  const at = (deg, len) => [g.cx + Math.sin((deg * Math.PI) / 180) * len, g.cy - Math.cos((deg * Math.PI) / 180) * len];
  return [[[g.cx, g.cy], at(m * 6, g.r * 0.8)], [[g.cx, g.cy], at((h % 12) * 30 + m * 0.5, g.r * 0.5)]];
}
// The hint: the rule, in the guide's words, never where the hands go; worked, the time read off.
export function handsHint(p, worked) {
  if (worked) return { say: p.m ? `It's ${digital(p.h, p.m)}, half past ${p.h}: the long hand points to the 6, the short hand just past the ${p.h}.` : `It's ${p.h} o'clock: the long hand points to the 12, the short hand to the ${p.h}.` };
  return { say: p.m ? "Half past: the long hand points to the 6. The short hand is just past the hour." : "On the hour, the long hand points to the 12. The short hand points to the hour." };
}
