// Place value with base-ten blocks (2nd grade, 2.NBT.A.1–4, Missouri Learning Standards), for the
// Crystal Mines: in the game (the Mines' band) and on the review page (review/proto/). And 1st
// grade's tens and ones (1.NBT.A, 1.NBT.B.2), for the Balance Hall, on the same mat: two-digit
// numbers from blocks ("#b34", the Mines' key with no hundreds), and "34 is □ tens and □ ones"
// ("#s34", typed in two slots). pvFacts1, below.
// No DOM: runs in Node.
//
// The school's guide teaches "How many tens are in 120? (12)", "34 tens and 3 ones is 343",
// "1 hundred + 14 tens + 5 ones = 245" and "376 is 37 tens and 6 ones". The odd splits read
// confusingly as text, so the blocks are always drawn, and the levels go from plain to odd:
// - blocks: flats, rods and cubes drawn, "□" (3 flats, 4 rods, 5 cubes is 345; zeros sometimes).
// - expanded: "200 + 40 + 5 = □", the blocks under each part.
// - tens: "How many tens in 120?" (12), 1 flat and 2 rods drawn.
// - odd: "34 tens and 3 ones = □" (343), 34 rods in rows of ten; "1 hundred + 14 tens + 5 ones".
// The blocks are drawn as the hints' (js/hints.js blocks(): rods marked in tens of cubes), but bigger,
// outlined and on a place-value mat, so they read on any wall.
import { spoken } from "./problems.js";

const f1 = (n) => Math.round(n * 10) / 10;
const r = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

export const PV_LEVELS = [
  { id: "blocks", name: "Blocks to a number", grade: "2nd", stratum: "mines" },
  { id: "expanded", name: "Expanded form", grade: "2nd", stratum: "mines" },
  { id: "tens", name: "How many tens?", grade: "2nd", stratum: "mines" },
  { id: "odd", name: "Odd splits", grade: "2nd", stratum: "mines" }
];

// A problem: { kind, h, t, o (the blocks drawn: flats, rods, cubes), ans, form }.
export function pvProblem(id, rnd = Math.random) {
  if (id === "tens") { const h = r(rnd, 1, 3), t = r(rnd, 0, 9); return { kind: "tens", h, t, o: 0, ans: h * 10 + t }; }
  if (id === "odd") {
    // "34 tens and 3 ones" (10 to 39 tens) or "1 hundred + 14 tens + 5 ones" (10 to 19 tens).
    if (rnd() < 0.5) { const t = r(rnd, 10, 39), o = r(rnd, 0, 9); return { kind: "odd", form: "tens", h: 0, t, o, ans: t * 10 + o }; }
    const h = r(rnd, 1, 2), t = r(rnd, 10, 19), o = r(rnd, 0, 9);
    return { kind: "odd", form: "hundred", h, t, o, ans: h * 100 + t * 10 + o };
  }
  // A zero in the tens or the ones now and then (305, 340), never both (400 would be all flats).
  const h = r(rnd, 1, 9), z = rnd();
  const t = z < 0.15 ? 0 : r(rnd, 1, 9), o = z > 0.85 ? 0 : r(rnd, t ? 0 : 1, 9);
  return { kind: id === "expanded" ? "expanded" : "blocks", h, t, o, ans: h * 100 + t * 10 + o };
}

// 1st grade's, under 100: no hundreds on the mat.
const twoDigit = (p) => (p.kind === "blocks" || p.kind === "split") && !p.h;

// The question, as written on screen (the slot is null).
export function pvLine(p) {
  if (p.kind === "expanded") return [[p.h * 100, p.t * 10, p.o].filter((v) => v).join(" + ") + " = ", null];
  if (p.kind === "split") return [`${p.ans} is `, null, " tens and ", null, " ones"];
  if (p.kind === "tens") return [`Tens in ${p.h * 100 + p.t * 10}: `, null];
  if (p.kind === "odd" && p.form === "tens") return [`${p.t} tens and ${p.o} one${p.o === 1 ? "" : "s"} = `, null];
  if (p.kind === "odd") return [`${p.h} hundred${p.h > 1 ? "s" : ""} + ${p.t} tens + ${p.o} one${p.o === 1 ? "" : "s"} = `, null];
  return ["What number? ", null];
}
// "Three hundreds, four tens and five ones. What number?"; "How many tens in one hundred
// twenty?"; "Thirty-four tens and three ones is what number?"
const unit = (n, one, many) => `${spoken(n)} ${n === 1 ? one : many}`;
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function partsWords(h, t, o) {
  const parts = [h && unit(h, "hundred", "hundreds"), t && unit(t, "ten", "tens"), o && unit(o, "one", "ones")].filter(Boolean);
  return parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0];
}
export function spokenPV(p) {
  if (p.kind === "tens") return `How many tens in ${spoken(p.h * 100 + p.t * 10)}?`;
  if (p.kind === "expanded") return `${cap([p.h * 100, p.t * 10, p.o].filter((v) => v).map(spoken).join(" plus "))} equals what?`;
  if (p.kind === "odd") return `${cap(partsWords(p.h, p.t, p.o))} is what number?`;
  if (p.kind === "split") return `${cap(spoken(p.ans))} is how many tens and how many ones?`;
  // 1st grade's: counting the blocks is the skill, so the voice doesn't count them.
  if (twoDigit(p)) return "What number do the blocks show?";
  return `${cap(partsWords(p.h, p.t, p.o))}. What number?`;
}
// "Thirty-four is three tens and four ones."
export const spokenPVAnswer = (p) => (twoDigit(p) ? `${cap(spoken(p.ans))} is ${unit(p.t, "ten", "tens")} and ${unit(p.o, "one", "ones")}.` : p.kind === "tens" ? `${cap(spoken(p.ans))} tens.` : `It's ${spoken(p.ans)}.`);


/* ---------- the blocks, on a place-value mat ---------- */
// The blocks sit on a mat in the game's own look (a dark panel like the hint box: the stratum's
// --panel, a --line border, rounded corners) with three columns (hundreds | tens | ones, labels in
// --muted, dividers in --line), as in class, so they read at a glance whatever the wall. Classic
// base-ten colors stay bright: flats and rods blue, cubes orange, each with a dark outline, a light
// edge and a sheen, a little apart so 2 cubes read as 2. Values in chalk; the hint's in gold.
const DK = "#0c171c", BLUE = "#3fa6e8", ORANGE = "#ff8a3c";
const PANEL = "var(--panel, #1a313a)", LINE = "var(--line, #2a4852)", MUTED = "var(--muted, #a9bec1)", CHALK = "var(--ink, #f3efe4)", HINT = "var(--gold, #ffc93c)";
const SHEEN = `<linearGradient id="pvsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
const block = (x, y, w, h, fill, cls) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${DK}" stroke-width="2" class="${cls}"/><rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${w - 2}" height="${h - 2}" rx="1.5" fill="url(#pvsh)" stroke="#ffffff66" stroke-width="1"/>`;
const CUBE = 14, ROD_W = 11, ROD_H = 60, FLAT = 60;
const cube = (x, y) => block(x, y, CUBE, CUBE, ORANGE, "cube");
function rod(x, y) {
  let s = block(x, y, ROD_W, ROD_H, BLUE, "rod");
  for (let k = 1; k < 10; k++) s += `<line x1="${f1(x)}" y1="${f1(y + k * 6)}" x2="${f1(x + ROD_W)}" y2="${f1(y + k * 6)}" stroke="${DK}" stroke-width=".9" opacity=".55"/>`;
  return s;
}
function flat(x, y) {
  let s = block(x, y, FLAT, FLAT, BLUE, "flat");
  for (let k = 1; k < 10; k++) s += `<line x1="${f1(x + k * 6)}" y1="${f1(y)}" x2="${f1(x + k * 6)}" y2="${f1(y + FLAT)}" stroke="${DK}" stroke-width=".7" opacity=".45"/><line x1="${f1(x)}" y1="${f1(y + k * 6)}" x2="${f1(x + FLAT)}" y2="${f1(y + k * 6)}" stroke="${DK}" stroke-width=".7" opacity=".45"/>`;
  return s;
}
// A group: n flats in rows of 3; n rods in groups of ten (two groups to a row, a gap between), so
// tens of tens show before any hint (opt.tight: a group only as wide as its rods, 1st grade's); n
// cubes in pairs, stacked up, 4 apart, and in threes past 6 (four rows ran into the column's
// label). Each { s, w, h }.
function flats(n) {
  const per = 3;
  let s = "";
  for (let i = 0; i < n; i++) s += flat((i % per) * (FLAT + 6), Math.floor(i / per) * (FLAT + 6));
  return { s, w: n ? Math.min(n, per) * (FLAT + 6) - 6 : 0, h: n ? Math.ceil(n / per) * (FLAT + 6) - 6 : 0 };
}
function rods(n, opt = {}) {
  let s = "";
  const groups = Math.ceil(n / 10), perRow = n > 10 ? 2 : 1, step = ROD_W + 3, gw = 10 * step - 3, gh = ROD_H;
  for (let g = 0; g < groups; g++) {
    const gx = (g % perRow) * (gw + 12), gy = Math.floor(g / perRow) * (gh + 16), k = Math.min(10, n - g * 10);
    // The hint rings each full ten of tens as a hundred: rods slide together into a flat outline.
    if (opt.ringTens && k === 10) s += `<rect x="${f1(gx - 4)}" y="${f1(gy - 4)}" width="${gw + 8}" height="${gh + 8}" rx="5" fill="none" stroke="${HINT}" stroke-width="3" stroke-dasharray="6 4"/>` + `<text x="${f1(gx + gw / 2)}" y="${f1(gy + gh + 14)}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="${HINT}">100</text>`;
    for (let i = 0; i < k; i++) s += rod(gx + i * step, gy);
  }
  const rowsUsed = Math.ceil(groups / perRow);
  return { s, w: !n ? 0 : opt.tight && n <= 10 ? n * step - 3 : Math.min(groups, perRow) * (gw + 12) - 12, h: n ? rowsUsed * (gh + 16) - 16 : 0 };
}
function cubes(n) {
  const per = n > 6 ? 3 : Math.min(n, 2);
  let s = "";
  for (let i = 0; i < n; i++) s += cube((i % per) * (CUBE + 4), ROD_H - CUBE - Math.floor(i / per) * (CUBE + 4));
  return { s, w: n ? per * (CUBE + 4) - 4 : 0, h: n ? ROD_H : 0 };
}

// The picture: a mat with three columns (hundreds | tens | ones), each column's blocks standing
// on the same floor, its label at the top; under each, its value with the hint (or, for expanded
// form, always). opt.hint and opt.worked shape the hint:
// - tens: each flat shown as its ten rods in the tens column, ringed as hundreds, counted.
// - odd: each ten rods ringed as a hundred.
export function pvSvg(p, opt = {}) {
  const hint = !!opt.hint;
  const tensHint = p.kind === "tens" && hint;
  const cols = [
    { name: "hundreds", g: tensHint ? flats(0) : flats(p.h), label: p.h && !tensHint ? `${p.h * 100}` : "" },
    { name: "tens", g: tensHint ? rods(p.h * 10 + p.t, { ringTens: true }) : rods(p.t, { ringTens: p.kind === "odd" && hint, tight: twoDigit(p) }),
      label: tensHint ? (opt.worked ? `${p.h * 10 + p.t} tens` : "? tens") : p.kind === "odd" && hint ? `${p.t} tens` : p.t ? `${p.t * 10}` : "" },
    { name: "ones", g: cubes(p.o), label: p.o ? `${p.o}` : "" }
  ];
  // Blocks to a number: counting the blocks is the skill, so before answering only the hundreds
  // are labeled (the tens and ones "?"): 600, 80 and 3 under the mat were the answer read off.
  // "34 is □ tens and □ ones": "? tens" and "? ones" under them, the counts once worked.
  if (p.kind === "split") { cols[1].label = `${opt.worked ? p.t : "?"} ten${opt.worked && p.t === 1 ? "" : "s"}`; cols[2].label = `${opt.worked ? p.o : "?"} one${opt.worked && p.o === 1 ? "" : "s"}`; }
  if (twoDigit(p)) cols.shift();
  if (p.kind === "blocks" && hint && !opt.worked) for (const c of cols) if (c.label && c.name !== "hundreds") c.label = "?";
  const showLabels = hint || p.kind === "expanded";
  const pad = 12, top = 24, inner = Math.max(ROD_H, ...cols.map((c) => c.g.h)), bottom = showLabels ? 26 : 10;
  let x = 0, s = "";
  cols.forEach((c, i) => {
    const w = Math.max(c.name === "ones" ? 44 : 64, c.g.w) + pad * 2;
    if (i) s += `<line x1="${f1(x)}" y1="6" x2="${f1(x)}" y2="${f1(top + inner + bottom - 6)}" stroke="${LINE}" stroke-width="2"/>`;
    s += `<text x="${f1(x + w / 2)}" y="16" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="11" fill="${MUTED}">${c.name}</text>`;
    s += `<g transform="translate(${f1(x + (w - c.g.w) / 2)} ${f1(top + inner - c.g.h)})">${c.g.s}</g>`;
    if (showLabels && c.label) s += `<text x="${f1(x + w / 2)}" y="${f1(top + inner + 19)}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="${hint ? HINT : CHALK}">${c.label}</text>`;
    x += w;
  });
  const W = x, H = top + inner + bottom;
  const mat = `<rect x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="14" fill="${PANEL}" stroke="${LINE}" stroke-width="3"/>`;
  return `<svg viewBox="-6 -6 ${f1(W + 12)} ${f1(H + 12)}" class="pv" role="img" aria-label="${p.kind === "split" ? `base-ten blocks for ${p.ans}` : `${twoDigit(p) ? "" : `${p.h} hundreds, `}${p.t} tens, ${p.o} ones`}"><defs>${SHEEN}</defs>${mat}${s}</svg>`;
}
// The hint's words. Before answering they stop at "?".
export function pvHint(p, worked) {
  const end = worked ? p.ans : "?";
  const place = (h, t, o) => `${h} hundred${h === 1 ? "" : "s"}, ${t} ten${t === 1 ? "" : "s"}, ${o} one${o === 1 ? "" : "s"}`;
  // 1st grade's tens and ones: a rod is a ten. Before answering, how to count them, the tens only
  // started.
  if (twoDigit(p)) {
    const both = `${p.t} ten${p.t === 1 ? "" : "s"} and ${p.o} one${p.o === 1 ? "" : "s"}`;
    if (p.kind === "split") return { say: worked ? `${p.ans} is ${both}.` : "Each rod is 1 ten. Each cube is 1 one. How many rods? How many cubes?" };
    return { say: worked ? `${both}: ${p.o ? `${p.t * 10} + ${p.o} = ` : ""}${p.ans}` : `Each rod is 1 ten. Count the rods by 10s: 10, … Then the cubes by 1s. Number = ?` };
  }
  // Tens in a number: each hundred is 10 tens. Before answering, more than one hundred is counted
  // by 10s only partway ("10, …"), since "2 hundreds are 20 tens" would be the answer for 200.
  if (p.kind === "tens") {
    if (worked) return { say: `${p.h === 1 ? "1 hundred is" : `${p.h} hundreds are`} ${p.h * 10} tens.${p.t ? ` ${p.h * 10} + ${p.t} = ${p.ans} tens` : ""}` };
    // One hundred: "1 hundred is 10 tens. 10 + 7 = ?" left one step, so the 10 is a question.
    if (p.h === 1) return { say: `How many tens make 1 hundred?${p.t ? ` Then ${p.t} more ten${p.t === 1 ? "" : "s"}.` : ""} ?` };
    return { say: `Each hundred is 10 tens. Count the tens by 10s: 10, …${p.t ? ` then ${p.t} more.` : ""} ?` };
  }
  if (p.kind === "odd") {
    const H = p.h + Math.floor(p.t / 10), T = p.t % 10;
    // Before answering, how to regroup, not the regrouped number (2 hundreds, 0 tens, 0 ones is 200).
    if (!worked) return { say: `Every 10 tens make a hundred. How many hundreds in ${p.t} tens? Then the rest. ${p.h ? `${p.h} hundred${p.h === 1 ? "" : "s"}, ` : ""}${p.t} tens, ${p.o} one${p.o === 1 ? "" : "s"} = ?` };
    return { say: `Every 10 tens make a hundred: ${p.t} tens is ${Math.floor(p.t / 10)} hundred${Math.floor(p.t / 10) === 1 ? "" : "s"} and ${T} ten${T === 1 ? "" : "s"}. ${place(H, T, p.o)} = ${end}` };
  }
  if (p.kind === "expanded") return { say: `Each part is a place: ${place(p.h, p.t, p.o)} = ${end}` };
  // A place with nothing in it adds nothing: 807 is 800 + 7. Before answering, how to count the
  // blocks, with the hundreds started.
  if (!worked && (p.t || p.o)) return { say: `Count the hundreds by 100s${p.h ? `: ${p.h * 100}` : ""}. Then the tens by 10s, then the ones. Number = ?` };
  return { say: `${[p.h * 100, p.t * 10, p.o].filter((v) => v).join(" + ")} = ${end}` };
}

/* ---------- the game's facts (Haberhasher, in the Mines' band: learn.js BANDS.second) ----------
   Fixed samples, so 70% of a level can be learned and every problem is recorded. Keys:
   - "#b345": blocks to a number; "#e345": expanded form (200 + 40 + 5 = □).
   - "#t120": how many tens in 120?
   - "#o34,3": 34 tens and 3 ones; "#o1,14,5": 1 hundred + 14 tens + 5 ones.
   - "#b34", "#s34": 1st grade's, under 100 (sets "blocks2" and "split2"): blocks to a number, and
     34 is □ tens and □ ones (slots: [tens, ones]).
   A fact: { op: "#", set, kind, form?, h, t, o, ans, key, q }. The answer, and the damage, is the
   number (or the tens). */
export function pvFact(kind, h, t, o, form) {
  const p = { op: "#", set: kind, kind, h, t, o, ans: kind === "tens" ? h * 10 + t : h * 100 + t * 10 + o };
  if (kind === "odd") p.form = form || (h ? "hundred" : "tens");
  p.key = "#" + kind[0] + (kind === "tens" ? h * 100 + t * 10 : kind === "odd" ? (p.form === "tens" ? `${t},${o}` : `${h},${t},${o}`) : p.ans);
  if (twoDigit(p)) p.set = kind + "2";
  if (kind === "split") Object.assign(p, { slots: [t, o], slotNames: ["Tens", "Ones"], slotMax: [1, 1], slotSay: "nowOnes" });
  p.q = pvLine(p).map((x) => (x === null ? "□" : x)).join("");
  return p;
}
export function pvFactOf(key) {
  const k = key[1], rest = key.slice(2);
  const kind = { b: "blocks", e: "expanded", t: "tens", o: "odd", s: "split" }[k];
  if (kind === "odd") { const v = rest.split(",").map(Number); return v.length === 2 ? pvFact("odd", 0, v[0], v[1], "tens") : pvFact("odd", v[0], v[1], v[2], "hundred"); }
  const n = Number(rest);
  return pvFact(kind, Math.floor(n / 100), Math.floor(n / 10) % 10, kind === "tens" ? 0 : n % 10);
}
// The levels the game asks, in the school's order (2nd grade, place value before three-digit
// work): three-digit numbers as blocks and in expanded form, then tens in a number and the odd
// splits (composing and decomposing in more than one way).
export const PV_GAME_LEVELS = [
  { name: "Hundreds, tens and ones", sets: ["blocks", "expanded"] },
  { name: "Tens in a number", sets: ["tens", "odd"] }
];
const PV_SIZES = { blocks: 20, expanded: 20, tens: 16, odd: 20 };
function seeded(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }
let factCache = null;
export function pvFacts() {
  if (factCache) return factCache;
  const out = [], seen = new Set();
  for (const lv of PV_LEVELS) {
    const rnd = seeded({ blocks: 11, expanded: 22, tens: 33, odd: 44 }[lv.id]);
    for (let n = 0, guard = 0; n < PV_SIZES[lv.id] && guard < 5000; guard++) {
      const p = pvProblem(lv.id, rnd), f = pvFact(lv.id, p.h, p.t, p.o, p.form);
      // Not 100 as 10 tens: any hint for it would say the answer.
      if (f.key === "#t100") continue;
      if (seen.has(f.key)) continue;
      seen.add(f.key); out.push(f); n++;
    }
  }
  return (factCache = out);
}

// 1st grade's tens and ones (the guide's "Understand two-digit numbers are composed of tens and
// ones", "13 is 1 ten and 3 ones"): 16 numbers from blocks, the teens too, and 20 to say as tens and
// ones (two tens or more and never 1 one, so "tens" and "ones" read right), a few whole tens in each.
const TWO_BLOCKS = [13, 17, 11, 25, 42, 36, 58, 64, 71, 83, 97, 29, 30, 60, 46, 85];
const TWO_SPLIT = [34, 27, 52, 45, 63, 78, 86, 92, 39, 24, 56, 68, 73, 87, 95, 40, 70, 20, 48, 59];
let firstCache = null;
export function pvFacts1() {
  const of = (kind) => (n) => pvFact(kind, 0, Math.floor(n / 10), n % 10);
  return firstCache || (firstCache = TWO_BLOCKS.map(of("blocks")).concat(TWO_SPLIT.map(of("split"))));
}

// The blocks a picture draws, for the tests: { flats, rods, cubes }.
export const blockCounts = (svg) => ({ flats: (svg.match(/class="flat"/g) || []).length, rods: (svg.match(/class="rod"/g) || []).length, cubes: (svg.match(/class="cube"/g) || []).length });
