// The prototype page (review/proto/): new kinds of problem to try on a phone before they're in the
// game, laid out like the game's problem area: the monster's box with the picture, the problem,
// the number pad and Hit! (or the spell pad, to draw), a 💡 hint, and Next. Nothing is saved or
// learned; the only thing kept (in localStorage, "sumgeon:proto") is which kind and level were
// picked and the clock's look. The voice is the device's (speechSynthesis), since these lines
// aren't recorded yet.
//
// Each kind is an entry in TYPES: its levels, its monster, how to make a problem, draw it, hint it
// and say it. An answer is one or more slots typed in order (dollars and cents are two), or a
// drawing (shapes).
import { NEW_MON, MON as GAME_MON, svg } from "../../js/monsters.js";
import { CLOCK_LEVELS, ELAPSED_LEVELS, isElapsed, elapsedProblem, elapsedSvg, elapsedLine, elapsedHint, spokenElapsed, spokenElapsedAnswer, clockProblem, clockLine, clockQuestion, spokenClock, spokenTime, clockSvg, clockHint, digital } from "../../js/clock.js";
import { PATTERN_LEVELS, patternProblem, spokenPattern, spokenPatternAnswer, patternSvg, patternHint, ODD_LEVELS, isOddEven, oddEvenProblem, oddEvenSvg, oddEvenHint, spokenOddEven } from "../../js/patterns.js";
import { TF_LEVELS, tfProblem, tfSvg, tiltOf, tfHint, spokenTF, spokenTFAnswer, fixParts } from "../../js/truefalse.js";
import { LINE_LEVELS, lineProblem, lineSvg, lineHint, spokenLine, spokenLineAnswer } from "../../js/numberline.js";
import { PV_LEVELS, pvProblem, pvSvg, pvLine, pvHint, spokenPV, spokenPVAnswer } from "../../js/placevalue.js";
import { DOLLAR_LEVELS, dollarProblem, dollarSvg, dollarHint, spokenDollars, sayMoney } from "../../js/dollars.js";
import { LENGTH_LEVELS, lengthProblem, lengthFactOf, lengthSvg, lengthLine, lengthHint, lengthRight, spokenLength, spokenLengthAnswer, keysOf, KEYS, UNITS } from "../../js/length.js";
import { CHART_LEVELS, chartProblem, chartFactOf, chartSvg, chartLine, chartHint, spokenChart, spokenChartAnswer, chartQuestion, platesOf } from "../../js/charts.js";
import { typeDecimal, decimalRight, fracRight, keys3, key3Of, gridSvg, snapPoint, pointRight, DEC_KEYS, GRID_BOX } from "../../js/keypads.js";
import { SHAPE_LEVELS, shapeLevel, isDraw, countProblem, countSvg, countHint, spokenCount, spokenDraw, readShape, judgeShape, cleanShape, article, CORNERS, COUNT_LINE } from "../../js/shapes.js";

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const monster = (n) => NEW_MON.find((m) => m.n === n) || GAME_MON.find((m) => m.n === n);
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];

// 5th grade's new ways to answer (js/keypads.js; DESIGN.md §4.7), on sample problems: the questions
// come with the Pyramid's levels. Its monsters are drawn (NEW_MON) and its wall is the Pyramid's.
const FIFTH_LEVELS = [
  { id: "dec", name: "The . key: adding decimals", grade: "5th" }, { id: "frac", name: "A fraction typed whole", grade: "5th" },
  { id: "mixed", name: "A mixed number typed whole", grade: "5th" }, { id: "bigger", name: "Bigger, smaller or the same?", grade: "5th" },
  { id: "asn", name: "Always, sometimes or never?", grade: "5th" }, { id: "plot", name: "Plot a point (tap it)", grade: "5th" }, { id: "read", name: "Read a point", grade: "5th" }
];
const ASN = [["A fraction times a whole number less than 1 is smaller than the whole number.", "A"], ["A square is a rectangle.", "A"], ["A rectangle is a square.", "S"],
  ["Multiplying by a number bigger than 1 makes it smaller.", "N"], ["The product of two fractions is less than 1.", "S"], ["A triangle has two right angles.", "N"]];
const ri = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1));
const fracHTML = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
function fifthProblem(lv, rnd) {
  if (lv.id === "dec") { const a = ri(11, 99, rnd) / 10, b = ri(5, 95, rnd) / 100; return { kind: "dec", dec: true, a, b, ans: Math.round((a + b) * 100) / 100 }; }
  if (lv.id === "frac") { const [n1, d1] = pick([[1, 2], [2, 3], [3, 4], [1, 3]], rnd), [n2, d2] = pick([[3, 4], [2, 5], [1, 2], [5, 6]], rnd); return { kind: "frac", n1, d1, n2, d2, frac: { n: n1 * n2, d: d1 * d2 }, ans: [n1 * n2, d1 * d2] }; }
  if (lv.id === "mixed") { const w1 = ri(1, 3, rnd), w2 = ri(1, 3, rnd), d = pick([4, 6, 8], rnd), n1 = ri(1, d - 1, rnd), n2 = ri(1, d - 1, rnd), t = n1 + n2; return { kind: "mixed", w1, w2, d, n1, n2, frac: { w: w1 + w2 + Math.floor(t / d), n: t % d, d }, ans: [w1 + w2 + Math.floor(t / d), t % d, d] }; }
  if (lv.id === "bigger") { const [n, d] = pick([[3, 4], [5, 4], [2, 2], [1, 3], [7, 5], [4, 4]], rnd), w = pick([8, 12, 20], rnd); return { kind: "bigger", choices: "BSE", n, d, w, sym: n > d ? "B" : n < d ? "S" : "E", ans: [n > d ? "B" : n < d ? "S" : "E"] }; }
  if (lv.id === "asn") { const [say, k] = pick(ASN, rnd); return { kind: "asn", choices: "ASN", say, sym: k, ans: [k] }; }
  const pt = { x: ri(1, 9, rnd), y: ri(1, 9, rnd) };
  return lv.id === "plot" ? { kind: "plot", grid: 10, point: pt, ans: ["pt"] } : { kind: "read", point: pt, ans: [pt.x, pt.y] };
}
const keyWord3 = (p, k) => (keys3(p.choices).find((x) => x[0] === k) || [k, k])[1];
/* ---------- the kinds ---------- */
// slot(i) draws answer slot i (a glowing ?, filling as it's typed); st is the problem's state.
const TYPES = {
  clock: {
    // Telling time on Tick-Tockus himself; elapsed time (kind "long" or "add") on two plain clocks
    // (or one), with the open number line as the hint.
    icon: "🕒", label: "Time", mon: "Tick-Tockus", big: true, levels: [...CLOCK_LEVELS, ...ELAPSED_LEVELS],
    problem: (lv, rnd) => (isElapsed(lv.id) ? elapsedProblem(lv.id, rnd) : clockProblem(lv.id, rnd)),
    picture: (p, st) => (p.kind ? elapsedSvg(p, { hint: !!st.hint, worked: st.worked })
      : clockSvg(p.h, p.m, { numbers: view.numbers, hands: view.hands, hint: st.hint && st.hint.layer, reach: reach() })),
    line: (p, slot) => { let i = 0; return (p.kind ? elapsedLine(p) : clockLine(p)).map((part) => (part === null ? slot(i++) : esc(part))).join(""); },
    question: (p) => (p.kind ? spokenElapsed(p) : clockQuestion(p)),
    words: (p) => p.kind === "long",
    shown: (p, i) => (p.kind === "add" ? (p.cross ? (i ? String(p.m2).padStart(2, "0") : p.h2) : String(p.ans).padStart(2, "0")) : p.kind ? p.ans : p.ask === "minutes" ? String(p.ans).padStart(2, "0") : p.ans),
    // Two slots name what's being entered: "Hour ✓", then "Minutes!" (which answers).
    nextLabel: "Hour ✓", lastLabel: "Minutes!", nextSay: "Now the minutes!",
    hint: (p, worked) => (p.kind ? elapsedHint(p, worked) : clockHint(p, worked)),
    spoken: (p) => (p.kind ? spokenElapsed(p) : spokenClock(p)),
    missed: (p) => (p.kind ? spokenElapsedAnswer(p) : spokenTime(p.h, p.m)),
    answer: (p) => (p.kind === "long" ? `${p.d} minutes` : p.kind === "add" ? digital(p.h2, p.m2) : digital(p.h, p.m))
  },
  pattern: {
    icon: "🫧", label: "Patterns", mon: "Slimelipsis", big: true, levels: [...PATTERN_LEVELS, ...ODD_LEVELS],
    problem: (lv, rnd) => (isOddEven(lv.id) ? oddEvenProblem(lv.id, rnd) : patternProblem(lv.id, rnd)),
    picture: (p, st) => (p.kind === "oddeven" ? oddEvenSvg(p, { hint: !!st.hint, worked: st.hint && st.worked })
      : patternSvg(p, { typed: st.typed[0], state: st.done, hops: st.hint && st.hint.hops })),
    line: (p, slot) => (p.kind === "oddeven" ? `${cap(p.ask)} numbers: ${slot(0)}` : p.blank === p.nums.length - 1 ? "What comes next?" : "What's missing?"), words: true,
    hint: (p, worked) => (p.kind === "oddeven" ? oddEvenHint(p, worked) : patternHint(p, worked)),
    spoken: (p) => (p.kind === "oddeven" ? spokenOddEven(p) : spokenPattern(p)),
    missed: (p) => (p.kind === "oddeven" ? `It's ${p.ans}.` : spokenPatternAnswer(p)), answer: (p) => p.ans
  },
  shape: {
    icon: "🔷", label: "Shapes", mon: null, monLabel: "Shape monster (to design)", levels: SHAPE_LEVELS, stratum: () => "hall",
    draw: (lv) => isDraw(lv.id),
    problem: (lv, rnd) => (isDraw(lv.id) ? { draw: true, shape: pick(lv.shapes, rnd), strict: !!lv.strict, ans: null } : countProblem(lv.id, rnd)),
    picture: (p, st) => (p.draw ? `<div class="pp-ask">Draw ${article(p.shape)}<b>${p.shape}</b></div>` : countSvg(p, { hint: !!st.hint, worked: st.hint && st.worked })),
    line: (p, slot) => (p.draw ? "Draw it, then tap Cast!" : `${COUNT_LINE[p.kind]}: ${slot(0)}`), words: true,
    hint: (p, worked) => (p.draw ? { say: `${cap(article(p.shape))}${p.shape} has ${CORNERS[p.shape] ? `${CORNERS[p.shape]} sides and ${CORNERS[p.shape]} corners` : "no corners: it's round all the way"}.` } : countHint(p, worked)),
    spoken: (p) => (p.draw ? spokenDraw(p.shape) : spokenCount(p)),
    missed: (p) => `It's ${p.ans}.`, answer: (p) => p.ans
  },
  truefalse: {
    icon: "⚖️", label: "True or false", mon: "Equal Twins", levels: TF_LEVELS, stratum: () => "hall",
    problem: (lv, rnd) => tfProblem(lv.id, rnd),
    // After an answer the scale shows what's true, swinging from where it was (still with reduced
    // motion): true or false settles level or tips; fix it, right, swings level with the number in;
    // a miss first weighs the typed number, then the worked hint puts the right one in.
    picture: (p, st) => {
      const from = still() ? null : S.fromTilt;
      if (p.kind === "tf") return S.done ? tfSvg(p, { done: true, worked: st.worked, from }) : tfSvg(p, { hint: !!st.hint });
      if (S.done === "right") return tfSvg(p, { value: p.ans, from });
      if (S.done === "wrong" && S.fixStage === "typed") return tfSvg(p, { value: Number(S.typed[0]), from });
      return tfSvg(p, { hint: !!st.hint, worked: st.hint && st.worked, from: S.done ? from : null });
    },
    // True or false: answered on the True and False keys (pad "tf"). Fix it: the false equation,
    // its wrong number struck through, then the □.
    pad: (p) => (p.kind === "tf" ? (S.done ? "tfnext" : "tf") : "num"),
    // Fix it shows the whole false equation for a second ("10 = 1 + 7"), then the wrong number is
    // crossed out and lifts above its place, small and red, and the "?" takes its place, so the
    // line always reads as one equation ("? = 1 + 7"). With reduced motion it starts swapped.
    line: (p, slot) => {
      if (p.kind === "tf") return `True or false? ${slot(0)}`;
      const wrong = p.eq[p.eq.fix][p.eq[p.eq.fix].length - 1];
      return fixParts(p).map((x) => (x !== null ? esc(x) : S.swapped ? `<span class="fixslot${S.done ? " settled" : ""}"><s class="was">${wrong}</s>${slot(0)}</span>` : `<span class="fixslot pre">${wrong}</span>`)).join("");
    },
    shown: (p) => (p.kind === "tf" ? (p.ans === "T" ? "True" : "False") : p.ans),
    typedShown: (v) => (v === "T" ? "True" : v === "F" ? "False" : v),
    words: (p) => p.kind === "tf",
    hint: tfHint, spoken: spokenTF, missed: spokenTFAnswer,
    answer: (p) => (p.kind === "tf" ? (p.ans === "T" ? "true" : "false") : p.ans)
  },
  numberline: {
    icon: "½", label: "Number line", mon: "Halfling", levels: LINE_LEVELS, stratum: () => "tower",
    problem: (lv, rnd) => lineProblem(lv.id, rnd),
    picture: (p, st) => lineSvg(p, { hint: !!st.hint, worked: st.hint && st.worked }),
    // "□/4", stacked like the Tower's fractions; or "Equal parts: □".
    line: (p, slot) => (p.kind === "parts" ? `Equal parts: ${slot(0)}` : `<span class="frac"><span>${slot(0)}</span><span>${p.d}</span></span>`),
    words: (p) => p.kind === "parts",
    hint: lineHint, spoken: spokenLine, missed: spokenLineAnswer,
    answer: (p) => (p.kind === "parts" ? p.d : `${p.n}/${p.d}`)
  },
  placevalue: {
    icon: "🧱", label: "Place value", mon: "Haberhasher", levels: PV_LEVELS,
    problem: (lv, rnd) => pvProblem(lv.id, rnd),
    picture: (p, st) => pvSvg(p, { hint: !!st.hint, worked: st.hint && st.worked }),
    line: (p, slot) => pvLine(p).map((x) => (x === null ? slot(0) : esc(x))).join(""),
    words: (p) => p.kind !== "expanded",
    hint: pvHint, spoken: spokenPV, missed: spokenPVAnswer, answer: (p) => p.ans
  },
  chart: {
    // Reading charts (Graphzilla): its grade's kind of chart in each stratum (1st to 5th grade).
    // The chart is the picture; Graphzilla's back plates echo its data (platesOf).
    icon: "📊", label: "Charts", mon: "Graphzilla", levels: CHART_LEVELS,
    problem: (lv, rnd) => chartProblem(lv.id, rnd),
    picture: (p, st) => chartSvg(p, { hint: !!st.hint, worked: st.worked }),
    plates: platesOf,
    line: (p, slot) => chartLine(p).map((x) => (x === null ? slot(0) : esc(x))).join(""), words: true,
    question: chartQuestion,
    hint: chartHint, spoken: spokenChart, missed: spokenChartAnswer, answer: (p) => p.ans
  },
  dollars: {
    icon: "💵", label: "Dollars", mon: "Trollar", levels: DOLLAR_LEVELS,
    problem: (lv, rnd) => dollarProblem(lv.id, rnd),
    picture: (p, st) => dollarSvg(p, { hint: !!st.hint, worked: st.worked }),
    // Dollars and cents are two slots, typed in order: "$□ and □¢" (2nd grade writes $ and ¢
    // apart; money as a decimal, $3.25, waits for 4th grade).
    line: (p, slot) => (p.kind === "bills" ? `$${slot(0)}` : `$${slot(0)} <small>and</small> ${slot(1)}¢`),
    shown: (p, i) => (p.kind === "bills" ? p.ans : p.ans[i]),
    nextLabel: "Dollars ✓", lastLabel: "Cents!", nextSay: "Now the cents!",
    hint: dollarHint, spoken: spokenDollars,
    missed: (p) => (p.kind === "bills" ? sayMoney(p.ans) : sayMoney(p.ans[0], p.ans[1])),
    answer: (p) => (p.kind === "bills" ? `$${p.ans}` : `$${p.ans[0]} and ${p.ans[1]}¢`)
  },
  fifth: {
    icon: "5️⃣", label: "5th grade input", mon: "Quiltimus", levels: FIFTH_LEVELS, stratum: () => "pyramid",
    problem: fifthProblem,
    picture: (p) => (p.kind === "read" ? gridSvg(10, { point: p.point, label: "A point on the plane" }) : p.kind === "plot" ? `<div class="pp-ask">Put a dot at<b>(${p.point.x}, ${p.point.y})</b></div>`
      : p.kind === "bigger" ? `<div class="pp-ask">${fracHTML(p.n, p.d)} × ${p.w}<b>bigger or smaller than ${p.w}?</b></div>` : p.kind === "asn" ? `<div class="pp-ask"><b>${esc(p.say)}</b></div>` : ""),
    pad: (p) => (S.done && (p.choices || p.grid) ? "tfnext" : p.grid ? "grid:" + p.grid : p.choices ? "tri:" + p.choices : p.dec ? "dec" : "num"),
    line: (p, slot) => (p.kind === "dec" ? `${p.a} + ${p.b} = ${slot(0)}` : p.kind === "frac" ? `${fracHTML(p.n1, p.d1)} × ${fracHTML(p.n2, p.d2)} = ${fracHTML(slot(0), slot(1))}`
      : p.kind === "mixed" ? `${p.w1} ${fracHTML(p.n1, p.d)} + ${p.w2} ${fracHTML(p.n2, p.d)} = ${slot(0)} ${fracHTML(slot(1), slot(2))}` : p.kind === "read" ? `(${slot(0)}, ${slot(1)})`
      : p.kind === "plot" ? "Tap the plane, then Hit!" : `It's: ${slot(0)}`),
    words: (p) => ["bigger", "asn", "plot"].includes(p.kind),
    shown: (p, i) => (p.choices ? keyWord3(p, p.sym) : p.kind === "plot" ? "✓" : [].concat(p.ans)[i]),
    typedShown: (v) => v,
    nextLabel: "Next ✓", lastLabel: "Hit!",
    right: (p, typed) => (p.kind === "dec" ? decimalRight(typed[0], p.ans) : p.frac ? fracRight(typed, p.frac) : p.choices ? typed[0] === p.sym : p.kind === "plot" ? pointRight(S.point, p.point) : typed.every((v, i) => Number(v) === p.ans[i])),
    hint: (p, worked) => ({ say: p.kind === "dec" ? "Line up the points: tenths under tenths." : p.frac ? "Any fraction the same size counts: 6/8 is the same as 3/4." : p.kind === "bigger" ? "Is the fraction more than 1, less than 1, or exactly 1?" : p.kind === "asn" ? "Try a few examples. Does it work every time?" : "Go across the x first, then up the y." }),
    spoken: (p) => (p.kind === "dec" ? `${p.a} plus ${p.b}` : p.kind === "bigger" ? `Is ${p.n} ${p.d}ths times ${p.w} bigger, smaller, or the same as ${p.w}?` : p.kind === "asn" ? `${p.say} Always, sometimes, or never?` : p.kind === "plot" ? `Put a dot at ${p.point.x}, ${p.point.y}.` : p.kind === "read" ? "Where is the point?" : "Type the fraction, top then bottom."),
    missed: (p) => `It's ${p.choices ? keyWord3(p, p.sym) : p.kind === "plot" ? `at ${p.point.x}, ${p.point.y}` : [].concat(p.ans).join(" ")}.`,
    answer: (p) => (p.choices ? keyWord3(p, p.sym) : p.kind === "plot" || p.kind === "read" ? `(${p.point.x}, ${p.point.y})` : p.kind === "dec" ? p.ans : p.kind === "frac" ? `${p.ans[0]}/${p.ans[1]}` : `${p.ans[0]} ${p.ans[1]}/${p.ans[2]}`)
  },
  length: {
    // Measuring length (js/length.js), with Rulerpillar: the thing drawn against what measures it.
    // Longer or shorter, yes or no, more or fewer: two big keys (as true or false); the rest typed.
    icon: "📏", label: "Length", mon: "Rulerpillar", levels: LENGTH_LEVELS,
    problem: (lv, rnd) => lengthProblem(lv.id, rnd),
    picture: (p, st) => lengthSvg(p, { hint: !!st.hint, worked: !!(st.hint && st.worked) }),
    line: (p, slot) => {
      const words = !!keysOf(p) || p.kind === "units";
      let i = 0;
      return lengthLine(p).map((x) => (x === null ? slot(i++) : words ? esc(x) : `<small>${esc(x.trim())}</small>`)).join(words ? "" : " ");
    },
    words: (p) => !!keysOf(p) || p.kind === "units",
    pad: (p) => (keysOf(p) ? (S.done ? "tfnext" : "ab:" + keysOf(p).map((k) => k[0]).join("")) : "num"),
    keys: (p) => keysOf(p),
    // An estimate within 1 inch (2 centimeters) is right, and shows what was typed.
    right: (p, typed) => lengthRight(p, typed),
    shown: (p, i) => (keysOf(p) ? keyWord(p.ans) : p.kind === "estimate" && S.done === "right" ? S.typed[0] : [].concat(p.ans)[i]),
    typedShown: (v) => keyWord(v),
    hint: lengthHint, spoken: spokenLength, missed: spokenLengthAnswer,
    answer: (p) => (p.kind === "order" ? `${p.ans === "Y" ? "" : "not "}the ${p.most}` : p.kind === "gaps" ? `${p.ans === "Y" ? "" : "not "}measured right` : keysOf(p) ? keyWord(p.ans).toLowerCase() : p.kind === "estimate" ? `about ${p.ans} ${UNITS[p.unit].ab}`
      : p.kind === "units" ? `${p.ans} ${UNITS[p.unit].many}` : `${p.ans} ${UNITS[p.unit].ab}`)
  }
};
// The two keys' words (L is Longer).
const keyWord = (v) => (Object.values(KEYS).flat().find((k) => k[0] === v) || [v, v])[1];
// The keys' pictures: a long bar and a short one, a tick and a cross, many little bars and one.
const KEY_ICON = { L: "▬▬▬", S: "▬", Y: "✓", N: "✗", M: "▮▮▮▮", F: "▮" };
const cap = (t) => t[0].toUpperCase() + t.slice(1);

/* ---------- what's picked ---------- */
const STORE = "sumgeon:proto";
// The clock's look is picked (js/clock.js): handwritten numbers and arrow hands. ?numbers=bungee
// and ?hands=tentacle still show the others, for comparing; they aren't kept.
const view = { type: "clock", clock: "hours", pattern: "ones", shape: "drawK", dollars: "bills" };
try { Object.assign(view, JSON.parse(localStorage.getItem(STORE)) || {}); } catch (e) { /* defaults */ }
Object.assign(view, { numbers: "hand", hands: "arrow" });
if (!TYPES[view.type]) view.type = "clock";
const keep = () => { try { localStorage.setItem(STORE, JSON.stringify(view)); } catch (e) { /* this visit only */ } };
// ?type=pattern&level=twos&numbers=hand opens straight to one (for screenshots and links).
const q = new URLSearchParams(location.search);
if (TYPES[q.get("type")]) view.type = q.get("type");
if (q.get("level")) view[view.type] = q.get("level");
if (q.get("numbers")) view.numbers = q.get("numbers") === "hand" ? "hand" : "bungee";
if (q.get("hands")) view.hands = q.get("hands") === "tentacle" ? "tentacle" : "arrow";
// Charts: ?grade=3 opens that grade's first kind of chart (or ?level=sbar3 a kind); ?q=m asks that
// question first (n, m, f, t, a; at, gt, mo, ra, me; to; v, c); ?chart=<key> asks that fact.
if (view.type === "chart" && q.get("grade") && !q.get("level")) {
  const lv = CHART_LEVELS.find((l) => l.grade.startsWith(q.get("grade")));
  if (lv) view.chart = lv.id;
}
// ?seed=<n> makes the problems the same each time (for screenshots).
let seed = Number(q.get("seed")) || 0;
const rnd = seed ? () => ((seed = (seed * 9301 + 49297) % 233280) / 233280) : Math.random;
const T = () => TYPES[view.type];
const level = () => T().levels.find((l) => l.id === view[view.type]) || T().levels[0];

// The problem now: { p, typed: [one string per slot], at: the slot being typed, done: null |
// "right" | "wrong", hint: null | "hint" | "worked", note: words after a drawing is read }.
let S = null;

/* ---------- the voice ---------- */
const synth = window.speechSynthesis;
function say(text) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  synth.speak(u);
}

/* ---------- drawing ---------- */
function drawChrome() {
  const t = T(), lv = level(), stratum = t.stratum ? t.stratum(lv) : lv.stratum || "hall";
  document.body.dataset.stratum = stratum;
  $("box").style.setProperty("--wall", `var(--wall-${stratum})`);
  const m = t.mon && monster(t.mon);
  // The clock is Tick-Tockus itself, so it isn't drawn small too; a kind with no monster drawn yet
  // shows a placeholder name.
  $("mon").innerHTML = m && !t.big ? svg(m) : "";
  $("mon").hidden = !m || t.big;
  $("mName").textContent = m ? m.n : t.monLabel;
  $("mName").classList.toggle("placeholder", !m);
  $("types").innerHTML = Object.entries(TYPES).map(([id, x]) => `<button type="button" data-type="${id}" aria-pressed="${id === view.type}" aria-label="${x.label}" title="${x.label}">${x.icon}</button>`).join("");
  $("level").innerHTML = t.levels.map((l) => `<option value="${l.id}"${l.id === lv.id ? " selected" : ""}>${esc(l.name)} · ${l.grade}</option>`).join("");
}
// How far Tick-Tockus's tentacles can reach past the case, in the clock's drawing units, from the
// room the picture has beside and under the clock (its size comes from the CSS).
function reach() {
  const pic = $("pic"), cs = getComputedStyle(pic);
  const w = pic.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const h = pic.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const s = Math.min(pic.clientWidth / 1.36, h), unit = s / 240;
  if (!(unit > 0)) return undefined;
  return { side: ((w - s) / 2 + 4) / unit, below: ((h - s) / 2 + 4) / unit };
}

// Answer slot i: a glowing "?" that fills as it's typed (the one being typed glows), gold when
// right, coral when wrong.
function slot(i) {
  const t = T(), shown = t.shown ? t.shown(S.p, i) : [].concat(S.p.ans)[i];
  const typed = S.typed[i], cls = S.done ? S.done : typed ? "typed" : "", now = !S.done && S.typed.length > 1 ? (i === S.at ? " now" : i > S.at && !typed ? " wait" : "") : "";
  return `<span class="blank ${cls}${now}">${S.done ? shown : (typed && t.typedShown ? t.typedShown(typed) : typed) || "?"}</span>`;
}
function hintNow() { return S.hint ? T().hint(S.p, S.hint === "worked") : null; }
function draw() {
  const t = T(), p = S.p, worked = S.hint === "worked", hint = hintNow();
  const st = { typed: S.typed, done: S.done, hint, worked };
  $("pic").innerHTML = t.picture(p, st);
  // Graphzilla's back plates show the problem's data.
  if (t.plates) $("mon").innerHTML = svg({ ...monster(t.mon), plates: t.plates(p) });
  $("prob").className = "prob" + ((typeof t.words === "function" ? t.words(p) : t.words) ? " words" : "");
  $("prob").innerHTML = t.line(p, slot);
  // A long line ("1 hundred + 17 tens + 6 ones = □") gets smaller and may wrap.
  $("prob").classList.toggle("long", $("prob").textContent.length > 22);
  if (t.question) $("prob").setAttribute("aria-label", t.question(p)); else $("prob").removeAttribute("aria-label");
  // The line under the box: ✓ Right!, or Oops with the answer and the worked hint, or the hint.
  // An equation in the words doesn't break across lines ("50 + 2 = ?").
  const words = hint ? esc(hint.say.replace(/ ([=+−]) /g, " $1 ")) : "";
  const head = S.note ? `<b>${S.note}</b>` : S.done === "right" ? `<b><span class="tick">✓</span>Right!</b>` : S.done === "wrong" ? `<b>Oops! It's ${esc(t.answer(p))}.</b>` : "";
  $("hint").hidden = !hint && !head;
  $("hint").className = "pp-hint" + (worked || S.done === "wrong" ? " worked" : S.done === "right" ? " good" : "");
  $("hint").innerHTML = head + words;
  $("said").textContent = t.spoken(p);
  padUI(p.draw ? "spell" : t.pad ? t.pad(p) : "num");
  const go = $("pad").querySelector('[data-k="go"]');
  if (go) {
    go.textContent = S.done ? "Next ›" : p.draw ? "Cast!" : S.at < S.typed.length - 1 ? t.nextLabel || "Next ›" : S.typed.length > 1 && t.lastLabel ? t.lastLabel : "Hit!";
    go.classList.toggle("next", !!S.done);
    go.classList.toggle("longkey", go.textContent.length > 6);
    go.setAttribute("aria-label", S.done ? "Next problem" : p.draw ? "Cast the drawing" : "Attack");
  }
  document.querySelector(".pp").classList.toggle("drawing", !!p.draw);
  // Again now the hint line has settled the room left, so the tentacles fit it.
  if (view.type === "clock") $("pic").innerHTML = t.picture(p, st);
  if (p.draw) paint();
  if (p.grid && $("plane")) $("plane").innerHTML = gridSvg(p.grid, { point: S.point, answer: S.done ? p.point : null });
}
let resized = 0;
addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(() => S && draw(), 100); });

/* ---------- the pads ---------- */
// The number pad, or the spell pad to draw on (as the game's, app.js padUI("spell")): a glowing
// pad with Clear and Cast in the number pad's place.
function padUI(mode) {
  const pad = $("pad");
  if (pad.dataset.mode === mode) return;
  pad.dataset.mode = mode;
  pad.classList.toggle("spell", mode === "spell");
  pad.classList.toggle("tfpad", mode === "tf" || mode === "tfnext" || mode.startsWith("ab:") || mode.startsWith("tri:"));
  pad.classList.toggle("tripad", mode.startsWith("tri:")); pad.classList.toggle("decpad", mode === "dec"); pad.classList.toggle("gridpad", mode.startsWith("grid:"));
  // 5th grade's (keypads.js, as app.js draws them): the . key, three keys, the coordinate plane.
  if (mode === "dec") {
    pad.innerHTML = DEC_KEYS.map((k) => `<button type="button" data-k="${k}" class="${k === "go" ? "go" : k === "del" ? "del" : k === "." ? "dot" : ""}" aria-label="${k === "del" ? "Delete" : k === "go" ? "Attack" : k === "." ? "Point" : k}">${k === "del" ? "⌫" : k === "go" ? "Hit!" : k}</button>`).join("");
    return;
  }
  if (mode.startsWith("tri:")) {
    pad.innerHTML = keys3(mode.slice(4)).map(([k, word, mark, tone]) => `<button type="button" data-k="${k}" class="tfk k3 ${tone}" aria-label="${word}"><b>${mark}</b>${word}</button>`).join("");
    return;
  }
  if (mode.startsWith("grid:")) {
    pad.innerHTML = `<div class="planebox" id="plane"></div><button type="button" data-k="clear" class="del">Clear</button><button type="button" data-k="go" class="go">Hit!</button>`;
    return;
  }
  // Two keys of the kind's own (Longer and Shorter, Yes and No, More and Fewer), like True and False.
  if (mode.startsWith("ab:")) {
    pad.innerHTML = T().keys(S.p).map(([k, word]) => `<button type="button" data-k="${k}" class="tfk ${k === "Y" ? "yes" : k === "N" ? "no" : "ab"}" aria-label="${word}"><b>${KEY_ICON[k]}</b>${word}</button>`).join("");
    return;
  }
  // True or false: two big keys filling the pad, so nothing moves; after the answer, one gold
  // Next › in their place.
  if (mode === "tf") {
    pad.innerHTML = `<button type="button" data-k="T" class="tfk yes" aria-label="True"><b>✓</b>True</button><button type="button" data-k="F" class="tfk no" aria-label="False"><b>✗</b>False</button>`;
    return;
  }
  if (mode === "tfnext") {
    pad.innerHTML = `<button type="button" data-k="go" class="go next tfnext" aria-label="Next problem">Next ›</button>`;
    return;
  }
  if (mode === "spell") {
    pad.innerHTML = `<canvas id="sigil" class="sigil" aria-label="Draw here"></canvas><button type="button" data-k="clear" class="del">Clear</button><button type="button" data-k="go" class="go">Cast!</button>`;
    const c = $("sigil");
    c.onpointerdown = (e) => { if (S.done) return; e.preventDefault(); c.setPointerCapture(e.pointerId); drawing = [point(e)]; strokes.push(drawing); paint(); };
    c.onpointermove = (e) => { if (!drawing) return; drawing.push(point(e)); paint(); };
    c.onpointerup = c.onpointercancel = () => { drawing = null; };
    return;
  }
  pad.innerHTML = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "go"].map((k) =>
    `<button type="button" data-k="${k}" class="${k === "go" ? "go" : k === "del" ? "del" : ""}" aria-label="${k === "del" ? "Delete" : k === "go" ? "Attack" : k}">${k === "del" ? "⌫" : k === "go" ? "Hit!" : k}</button>`).join("");
}
let strokes = [], drawing = null, overlay = null;
function point(e) { const r = $("sigil").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
// The strokes glowing gold; after a read, dimmed under the clean shape (overlay) glowing green.
function paint() {
  const c = $("sigil");
  if (!c) return;
  const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, r.width, r.height);
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "#fff1b8"; g.shadowColor = "#ffc93c"; g.shadowBlur = 16;
  g.globalAlpha = overlay ? 0.35 : 1;
  const line = (s) => { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (s.length === 1) g.lineTo(s[0][0] + 0.5, s[0][1]); g.stroke(); };
  strokes.forEach(line);
  g.globalAlpha = 1;
  if (overlay) { g.strokeStyle = "#e8ffe9"; g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.lineWidth = 7; overlay.forEach(line); }
}
// Cast: read the drawing knowing the shape asked (shapes.js judgeShape), as a spell is read.
function cast() {
  const p = S.p, r = readShape(strokes, { strict: p.strict }), j = judgeShape(r, p.shape, p.strict);
  const pts = strokes.flat(), xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]);
  const c = $("sigil").getBoundingClientRect();
  // The clean shape goes over the drawing, or in the middle of the pad if the drawing is tiny.
  const box = pts.length > 1 && Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) > 40
    ? { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }
    : { x: c.width * 0.3, y: c.height * 0.15, w: c.width * 0.4, h: c.height * 0.7 };
  S.read = r && { shape: r.shape, clear: r.clear, fit: r.fit, margin: r.margin, corners: r.corners, aspect: r.aspect, outcome: j.outcome };
  if (j.outcome === "retry") {
    strokes = []; S.tries = (S.tries || 0) + 1;
    S.note = "Hmm, I can't tell. Try again!";
    say("Try again!");
    draw();
    return;
  }
  // The clean shape: shaped like theirs when it counted, the plain one when it was another shape.
  // A good drawing stays as it is, as a good spell does.
  overlay = j.outcome === "hit" ? null : cleanShape(j.outcome === "wrong" ? null : r, p.shape, box);
  if (j.outcome === "wrong") {
    S.done = "wrong"; S.hint = "hint";
    S.note = `Oops! That looks like ${article(r.shape)}${r.shape}.`;
    say(`Oops! That looks like ${article(r.shape)}${r.shape}. Here's ${article(p.shape)}${p.shape}.`);
  } else {
    S.done = "right";
    S.note = j.outcome === "hit" ? `✓ ${cap(article(p.shape))}${p.shape}!` : `✓ ${cap(article(p.shape))}${p.shape}! Here's a neat one.`;
    say(j.outcome === "hit" ? `${cap(article(p.shape))}${p.shape}!` : `${cap(article(p.shape))}${p.shape}! Here's a neat one.`);
  }
  draw();
}

/* ---------- play ---------- */
let spoke = false; // the voice waits for the first tap (iOS only speaks inside one)
const slotTold = {}; // how often "Now the minutes!" (or cents) has been said on this page
function next(speak) {
  const t = T(), lv = level();
  let p;
  // Not the same problem twice in a row.
  for (let i = 0; i < 8; i++) {
    p = t.problem(lv, rnd);
    if (!S || JSON.stringify(p) !== JSON.stringify(S.p)) break;
  }
  // ?time=3:37 shows that time first (asking the minutes, or the hour on the hour); ?shape=hexagon
  // asks for that shape first.
  const tm = !S && view.type === "clock" && !p.kind && /^(\d{1,2}):(\d\d)$/.exec(q.get("time") || "");
  if (tm) { const h = Number(tm[1]), m = Number(tm[2]); p = { level: lv.id, h, m, ask: m && q.get("ask") !== "hour" ? "minutes" : "hour", ans: m && q.get("ask") !== "hour" ? m : h }; }
  if (!S && p.draw && q.get("shape")) p.shape = q.get("shape");
  if (!S && view.type === "chart" && q.get("chart")) p = chartFactOf(q.get("chart"));
  else if (!S && view.type === "chart" && q.get("q")) for (let i = 0; i < 200 && p.ask.k !== q.get("q"); i++) p = t.problem(lv, rnd);
  // ?frac=5/8 puts the number line's dot there first.
  const fr = !S && view.type === "numberline" && p.kind === "where" && /^(\d+)\/(\d+)$/.exec(q.get("frac") || "");
  if (fr) { p.n = Number(fr[1]); p.d = Number(fr[2]); p.ans = p.n; }
  // ?fact=<key> (URL-encoded, e.g. a length fact) puts that fact first.
  if (!S && view.type === "length" && q.get("fact") && lengthFactOf(q.get("fact"))) p = lengthFactOf(q.get("fact"));
  S = { p, typed: Array.from({ length: [].concat(p.ans).length }, () => ""), at: 0, done: null, hint: null, note: "" };
  strokes = []; drawing = null; overlay = null;
  // Fix it: the swap, after a second (at once with reduced motion, or once anything's typed).
  if (p.kind === "fix") {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, me = S;
    S.swapped = still;
    if (!still) setTimeout(() => { if (S === me && !S.swapped) { S.swapped = true; draw(); } }, 1000);
  }
  draw();
  if (speak) say(t.spoken(p));
}
function press(k) {
  if (S.done) { if (k === "go") next(true); return; }
  // 5th grade's: the plane (Clear, Hit! once a dot is placed), the . key.
  if (S.p.grid) { if (k === "clear") { S.point = null; draw(); } else if (k === "go" && S.point) answer(); return; }
  if (S.p.dec && k !== "go") { S.typed[0] = typeDecimal(S.typed[0], k); draw(); return; }
  if (S.p.choices) k = key3Of(S.p.choices, k) || k;
  if (S.p.kind === "fix" && !S.swapped) S.swapped = true;
  if (S.p.draw) {
    if (k === "clear") { strokes = []; S.note = ""; draw(); }
    else if (k === "go" && strokes.length) cast();
    return;
  }
  const cur = S.typed[S.at], tf = $("pad").dataset.mode === "tf" || $("pad").dataset.mode.startsWith("ab:") || $("pad").dataset.mode.startsWith("tri:");
  // True or false: a tap answers at once, after a brief press on the key (no Hit!, no delete).
  if (tf) {
    if (!$("pad").querySelector(`[data-k="${k}"]`)) return;
    S.typed[S.at] = k;
    const key = $("pad").querySelector(`[data-k="${k}"]`);
    if (key) key.classList.add("pressed");
    $("pad").classList.add("locked");
    setTimeout(() => { $("pad").classList.remove("locked"); answer(); }, 160);
    return;
  }
  if (/^[0-9]$/.test(k)) { if (cur.length < 4) S.typed[S.at] = (cur === "0" ? "" : cur) + k; }
  else if (k === "del") { if (cur) S.typed[S.at] = cur.slice(0, -1); else if (S.at) S.at--; }
  else if (k === "go") {
    if (!cur) return;
    // More than one slot (dollars, then cents; an hour, then minutes): Hit! moves on to the next
    // one first, and delete in an empty slot goes back to the one before.
    if (S.at < S.typed.length - 1) {
      S.at++; draw();
      // The first couple of times, the voice says the second slot's turn ("Now the minutes!").
      const t = T();
      if (t.nextSay && (slotTold[t.nextSay] = (slotTold[t.nextSay] || 0) + 1) <= 2) say(t.nextSay);
      return;
    }
    answer();
    return;
  }
  draw();
}
function answer() {
  const ans = [].concat(S.p.ans), p = S.p;
  // Where the scale was, so it can swing from there (true or false: tipped only if the hint was open).
  if (p.kind === "tf") S.fromTilt = S.hint ? tiltOf(p.eq) : 0;
  if (p.kind === "fix") S.fromTilt = tiltOf(p.eq);
  const t = T(), right = t.right ? t.right(p, S.typed) : ans.every((a, i) => (typeof a === "string" ? S.typed[i] === a : Number(S.typed[i]) === a));
  if (right) { S.done = "right"; S.hint = null; }
  else {
    S.done = "wrong"; S.hint = "worked"; say("Oops! " + T().missed(p));
    // Fix it, missed: first the scale weighs the typed number, then the right one goes in.
    if (p.kind === "fix" && !still()) {
      S.fixStage = "typed";
      const me = S, typedEq = { ...p.eq, [p.eq.fix]: p.eq[p.eq.fix].slice(0, -1).concat(Number(S.typed[0])) };
      setTimeout(() => { if (S === me) { S.fixStage = "worked"; S.fromTilt = tiltOf(typedEq); draw(); } }, 1400);
    }
  }
  draw();
}
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- wiring ---------- */
$("pad").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) press(b.dataset.k); });
document.addEventListener("keydown", (e) => {
  if (e.target.closest && e.target.closest("select")) return;
  if (/^[0-9]$/.test(e.key)) press(e.key);
  else if (e.key === "Backspace") press("del");
  else if (e.key === "Enter") { e.preventDefault(); press("go"); }
  else if (e.key === "?") toggleHint();
  // True or false on a keyboard: T and F.
  // Length's two keys: L and S, Y and N, M and F.
  else if (/^[tflsynm]$/i.test(e.key)) press(e.key.toUpperCase());
  // 5th grade's: the point, and Bigger, Same, Always, Never (S is Smaller or Sometimes, above).
  else if (e.key === "." || e.key === "=") press(e.key);
  else if (/^[bean]$/i.test(e.key)) press(e.key.toUpperCase());
});
function toggleHint() {
  if (S.done) return;
  S.hint = S.hint ? null : "hint";
  draw();
}
$("hintBtn").addEventListener("click", toggleHint);
$("sayBtn").addEventListener("click", () => say(T().spoken(S.p)));
$("types").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.type === view.type) return;
  view.type = b.dataset.type; keep(); drawChrome(); next(spoke);
});
$("level").addEventListener("change", () => { view[view.type] = $("level").value; keep(); drawChrome(); next(spoke); });
// After the first tap anywhere, new problems are read aloud as they appear, as the game reads coin
// and comparing problems for a pre-reader.
document.addEventListener("pointerdown", () => { spoke = true; }, { once: true, capture: true });
// The coordinate plane: a tap puts the dot on the nearest crossing (keypads.js snapPoint).
$("pad").addEventListener("pointerdown", (e) => {
  const el = e.target.closest && e.target.closest("#plane svg");
  if (!el || !S || S.done || !S.p.grid) return;
  const r = el.getBoundingClientRect(), k = GRID_BOX / r.width, pt = snapPoint(S.p.grid, (e.clientX - r.left) * k, (e.clientY - r.top) * k);
  if (pt) { e.preventDefault(); S.point = pt; S.typed[0] = "pt"; draw(); }
});
// For checking the reader from a test: the last read.
window.protoState = () => S;

drawChrome();
next(false);
