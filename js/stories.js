/* ---------- story problems for K to 2nd grade (dungeon stories, read aloud) ----------
   Each grade's guide has story problems: kindergarten adds and takes away within 10 (K.OA.A.1–2:
   add to, take from, put together), 1st grade every kind within 20 (1.OA.A.1: add to and take
   from with the result or the change unknown, put together and take apart, compare: how many
   more, how many fewer), and 2nd grade one- and two-step problems within 100 (2.OA.A.1, taught
   in September). 3rd grade's two-step stories are third.js's (op "E", "n = □").
   A story shows over its answer line, "□ bats", and is read aloud as it appears (a kindergartner
   can't read it). It's answered on the number pad and hits for the answer, like any problem.
   Keys: "W" + the story's id + ":" + its numbers, "Wka:5,3" (5 bats, 3 more fly in), "Wta:25,18,9".
   A fact: { op: "W", key, story, grade, set, nums, a, b, c, ans, text, parts, q, eq }: eq is the
   problem it makes, for the hint ({ op, x, y } or a □ to find: { op, x, y, blank }), or for a
   two-step story its two steps. No DOM: runs in Node (scripts/stories.test.mjs). */

// The kinds of story, as the guides name them: what's asked, as a number sentence of a, b (and c).
// join: a + b = □ (add to); total: a + b = □ (put together); sep: a − b = □ (take from);
// part: a − b = □ (take apart: a in all, b of one kind); cmp: a − b = □ (how many more, or fewer);
// change: a + □ = b (add to, the change unknown); took: a − □ = b (take from, the change unknown);
// and two steps: a + b − c, a − b − c, a + b + c, a − b + c.
const KINDS = {
  join: { ans: (a, b) => a + b, eq: (a, b) => ({ op: "+", x: a, y: b }), q: (a, b) => `${a} + ${b} = □` },
  total: { ans: (a, b) => a + b, eq: (a, b) => ({ op: "+", x: a, y: b }), q: (a, b) => `${a} + ${b} = □` },
  sep: { ans: (a, b) => a - b, eq: (a, b) => ({ op: "-", x: a, y: b }), q: (a, b) => `${a} − ${b} = □` },
  part: { ans: (a, b) => a - b, eq: (a, b) => ({ op: "-", x: a, y: b }), q: (a, b) => `${a} − ${b} = □` },
  cmp: { ans: (a, b) => a - b, eq: (a, b) => ({ op: "-", x: a, y: b }), q: (a, b) => `${a} − ${b} = □` },
  change: { ans: (a, b) => b - a, eq: (a, b) => ({ op: "+", x: a, y: b - a, blank: "y" }), q: (a, b) => `${a} + □ = ${b}` },
  took: { ans: (a, b) => a - b, eq: (a, b) => ({ op: "-", x: a, y: a - b, blank: "y" }), q: (a, b) => `${a} − □ = ${b}` },
  "+-": { two: ["+", "-"] }, "--": { two: ["-", "-"] }, "++": { two: ["+", "+"] }, "-+": { two: ["-", "+"] }
};
const SIGN = { "+": "+", "-": "−" };
const apply = (x, op, y) => (op === "+" ? x + y : x - y);

// The stories: their kind, the text with {a} {b} {c} ({A} to start a sentence), what's said
// after a miss ({n}, the answer), the answer line's unit ("□ bats"), and the hint's first words.
// Short, about 16 words at most, each a moment of a dungeon. Ids are short: they're in every
// saved record's keys.
export const STORIES = {
  // Kindergarten, within 10.
  ka: { grade: 0, kind: "join", text: "{A} bats sleep in a cave. {B} more fly in. How many bats now?", answer: "{N} bats now.", unit: "bats" },
  kb: { grade: 0, kind: "sep", text: "{A} gems are in a chest. A troll takes {b}. How many gems are left?", answer: "{N} gems are left.", unit: "gems" },
  kc: { grade: 0, kind: "total", text: "A knight has {a} red potions and {b} blue potions. How many potions in all?", answer: "{N} potions in all.", unit: "potions" },
  kd: { grade: 0, kind: "sep", text: "{A} slimes sit on a rock. {B} hop away. How many slimes are left?", answer: "{N} slimes are left.", unit: "slimes" },
  ke: { grade: 0, kind: "join", text: "A dragon has {a} coins. It finds {b} more. How many coins now?", answer: "The dragon has {n} coins now.", unit: "coins" },
  kf: { grade: 0, kind: "total", text: "{A} big keys and {b} small keys hang on a hook. How many keys in all?", answer: "{N} keys in all.", unit: "keys" },
  // 1st grade, within 20: every kind.
  fa: { grade: 1, kind: "join", text: "{A} bats hang in a cave. {B} more fly in. How many bats now?", answer: "{N} bats now.", unit: "bats" },
  fb: { grade: 1, kind: "change", text: "{A} bats hang in a cave. More fly in. Now there are {b}. How many flew in?", answer: "{N} bats flew in.", unit: "bats" },
  fc: { grade: 1, kind: "sep", text: "A troll has {a} gems. It drops {b} in the river. How many gems are left?", answer: "{N} gems are left.", unit: "gems" },
  fd: { grade: 1, kind: "took", text: "A troll has {a} gems. It drops some. Now it has {b}. How many did it drop?", answer: "The troll dropped {n} gems.", unit: "gems" },
  fe: { grade: 1, kind: "total", text: "{A} green slimes and {b} purple slimes ooze in. How many slimes in all?", answer: "{N} slimes in all.", unit: "slimes" },
  ff: { grade: 1, kind: "part", text: "{A} potions are on a shelf. {B} are red. The rest are blue. How many are blue?", answer: "{N} potions are blue.", unit: "potions" },
  fg: { grade: 1, kind: "cmp", text: "The dragon has {a} coins. The goblin has {b}. How many more coins does the dragon have?", answer: "The dragon has {n} more coins.", unit: "more coins" },
  fh: { grade: 1, kind: "cmp", text: "A knight has {a} keys. A wizard has {b}. How many fewer keys does the wizard have?", answer: "The wizard has {n} fewer keys.", unit: "fewer keys" },
  // 2nd grade, within 100: one step...
  sa: { grade: 2, kind: "join", text: "A dragon has {a} coins. It finds {b} more. How many coins now?", answer: "The dragon has {n} coins now.", unit: "coins" },
  sb: { grade: 2, kind: "sep", text: "{A} bats live in a cave. {B} fly away. How many bats are left?", answer: "{N} bats are left.", unit: "bats" },
  sc: { grade: 2, kind: "change", text: "A knight has {a} gems. She finds more. Now she has {b}. How many did she find?", answer: "She found {n} gems.", unit: "gems" },
  sd: { grade: 2, kind: "part", text: "{A} torches line a hall. {B} are lit. How many are not lit?", answer: "{N} torches are not lit.", unit: "torches" },
  se: { grade: 2, kind: "cmp", text: "The giant has {a} rocks. The troll has {b}. How many more rocks does the giant have?", answer: "The giant has {n} more rocks.", unit: "more rocks" },
  // ...and two steps.
  ta: { grade: 2, kind: "+-", text: "A dragon has {a} coins. It finds {b} more, then spends {c}. How many coins now?", answer: "The dragon has {n} coins now.", unit: "coins" },
  tb: { grade: 2, kind: "--", text: "{A} slimes are in a pit. {B} ooze out, then {c} more. How many slimes are left?", answer: "{N} slimes are left.", unit: "slimes" },
  tc: { grade: 2, kind: "++", text: "A knight finds {a} gems, then {b}, then {c} more. How many gems in all?", answer: "{N} gems in all.", unit: "gems" },
  td: { grade: 2, kind: "-+", text: "{A} bats sleep in a cave. {B} fly out. {C} fly back in. How many bats now?", answer: "{N} bats now.", unit: "bats" }
};

// The answer and number sentence of a story's numbers.
function worked(st, nums) {
  const k = KINDS[st.kind], [a, b, c] = nums;
  if (!k.two) return { ans: k.ans(a, b), q: k.q(a, b), eq: k.eq(a, b) };
  const [o1, o2] = k.two, first = apply(a, o1, b), ans = apply(first, o2, c);
  return { ans, q: `${a} ${SIGN[o1]} ${b} ${SIGN[o2]} ${c} = □`, eq: { two: true, step1: [a, o1, b], first, step2: [first, o2, c] } };
}
export const isStory = (key) => /^W[a-z]+:/.test(String(key));
export function storyFactOf(key) {
  const [id, list] = String(key).slice(1).split(":"), st = STORIES[id];
  if (!st || !list) return null;
  const nums = list.split(",").map(Number), [a, b, c] = nums, w = worked(st, nums);
  const f = { op: "W", key, story: id, grade: st.grade, set: KINDS[st.kind].two ? "story2" : "story", nums, a, b, c, ans: w.ans, q: w.q, eq: w.eq };
  f.text = fill(st.text, f);
  f.parts = [null, " " + st.unit];
  return f;
}
// A template filled: digits on screen, words (spoken) for the voice; {A} starts a sentence.
function fill(tpl, f, words) {
  const v = { a: f.a, b: f.b, c: f.c, n: f.ans };
  return tpl.replace(/\{([a-zA-Z])\}/g, (_, k) => {
    const n = v[k.toLowerCase()];
    if (!words) return String(n);
    const w = words(n);
    return k !== k.toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w;
  });
}
// The story read whole ("Five bats sleep in a cave. Three more fly in. How many bats now?"), and
// after a miss its answer ("Eight bats now.").
export const spokenStory = (f, spoken) => fill(STORIES[f.story].text, f, spoken);
export const spokenStoryAnswer = (f, spoken) => fill(STORIES[f.story].answer, f, spoken);

// The fixed samples, seeded, so every story is recorded and its record kept. grade: 0, 1 or 2.
const cache = {};
export function storyFacts(grade) {
  if (cache[grade]) return cache[grade];
  let s = 4409 + grade * 31;
  const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, d = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const keys = [], seen = new Set();
  // A whole answer of 1 or more, never one of the numbers shown (there's a step to take).
  const add = (id, nums) => {
    const key = `W${id}:${nums.join(",")}`, w = worked(STORIES[id], nums);
    if (seen.has(key) || w.ans < 1 || nums.includes(w.ans) || (w.eq.two && (w.eq.first < 1 || w.eq.first > 100))) return false;
    seen.add(key); keys.push(key); return true;
  };
  const twice = (id, make) => { for (let k = 0, tries = 0; k < 2 && tries < 999; tries++) if (add(id, make())) k++; };
  const ids = Object.keys(STORIES).filter((id) => STORIES[id].grade === grade);
  for (const id of ids) {
    const kind = STORIES[id].kind;
    // Kindergarten: never 1 of a thing ("1 blue potions"), the answer within 10.
    if (grade === 0) twice(id, () => { if (kind === "sep") { const a = d(4, 10); return [a, d(2, a - 2)]; } const a = d(2, 7); return [a, d(2, Math.min(5, 10 - a))]; });
    // 1st grade: the teens, some crossing 10; the change unknown and comparing within 20.
    else if (grade === 1) twice(id, () => {
      if (kind === "join" || kind === "total") { const a = d(5, 12); return [a, d(3, Math.min(9, 20 - a))]; }
      if (kind === "change") { const a = d(4, 11); return [a, d(a + 3, Math.min(20, a + 9))]; }
      // Taking away from a teen, a one-digit number (the Hall leaves a teen take away a teen out).
      if (kind === "took") { const a = d(11, 19); return [a, d(Math.max(2, a - 9), a - 3)]; }
      const a = d(11, 19); return [a, d(3, 9)];
    });
    // 2nd grade: two-digit numbers within 100.
    else twice(id, () => {
      if (kind === "join") { const a = d(18, 64); return [a, d(12, Math.min(35, 99 - a))]; }
      if (kind === "change") { const a = d(15, 50); return [a, d(a + 12, Math.min(99, a + 45))]; }
      if (kind === "sep" || kind === "part" || kind === "cmp") { const a = d(35, 95); return [a, d(12, a - 11)]; }
      if (kind === "+-") { const a = d(15, 45), b = d(11, 30); return [a, b, d(5, Math.min(30, a + b - 6))]; }
      if (kind === "--") { const a = d(45, 95), b = d(10, 25); return [a, b, d(5, Math.min(25, a - b - 6))]; }
      if (kind === "++") { const a = d(11, 35), b = d(11, 30); return [a, b, d(5, Math.min(25, 99 - a - b))]; }
      const a = d(35, 90), b = d(10, 25); return [a, b, d(5, Math.min(25, 99 - (a - b)))];
    });
  }
  return (cache[grade] = keys.map(storyFactOf));
}

/* ---------- the hint ----------
   The story turned into the number sentence it makes, then that problem's own hint (the classroom
   strategy: ten-frames, make 10, counting up for the change unknown, tens and ones), so the hint
   is the one the kid already knows. Kindergarten keeps that drawing (ten-frames); from 1st grade
   the drawing is a bar model (a tape diagram): the whole and its parts, or two bars compared, the
   number to find a dashed "?" until answered. Two steps work the first step only before
   answering, as 3rd grade's do: "First 25 + 18 = 43. Then 43 − 9 = ?". hintFor is passed in
   (hints.js), so the two modules don't import each other. */
const C = { a: "var(--gold)", b: "var(--coral)", c: "#8eeae4", line: "var(--hint-line)", ink: "var(--ink)" };
const SCALE = 1.5, r1 = (n) => Math.round(n * 10) / 10;
const LEAD = {
  join: "More come in: add.", total: "Put the two groups together: add.", sep: "Some go away: take away.",
  part: "You know the whole and one part. Take that part away.", cmp: "Line them up. Take the smaller from the bigger.",
  change: "Count up from the start to the end.", took: "Take away to find how many it dropped."
};
export function storyHint(f, done, hintFor) {
  const st = STORIES[f.story], end = done ? f.ans : "?";
  let say;
  if (f.eq.two) {
    const [x1, p1, y1] = f.eq.step1, [x2, p2, y2] = f.eq.step2;
    say = `Two steps. First ${x1} ${SIGN[p1]} ${y1} = ${f.eq.first}. Then ${x2} ${SIGN[p2]} ${y2} = ${end}`;
  } else {
    const e = f.eq, base = { op: e.op, x: e.x, y: e.y, ans: e.op === "+" ? e.x + e.y : e.x - e.y };
    const inner = e.blank ? hintFor(missing(base, e.blank), done) : hintFor(base, done);
    say = `${LEAD[st.kind]} ${inner.say}`;
    if (f.grade === 0) return { model: inner.model, say, grownups: GROWNUPS };
  }
  return { model: barModel(f, done), say, grownups: GROWNUPS };
}
const GROWNUPS = "Story problems: kids act the story out, or draw it, then write the number sentence it makes and solve that. From 1st grade, a bar model (a tape diagram) shows the whole and its parts, or two amounts lined up to compare; the bar with the ? is the number to find. Two-step stories are worked a step at a time.";
// A □ problem's own fields (missing.js missingOf, without importing it into a module the hints use).
function missing(f, blank) {
  const q = `${f.x} ${SIGN[f.op]} □ = ${f.ans}`, inverse = f.op === "+" ? { op: "-", x: f.ans, y: f.x, ans: f.y } : { op: "-", x: f.x, y: f.ans, ans: f.y };
  return { op: f.op, x: f.x, y: f.y, ans: f.y, q, blank, fact: f, inverse };
}
// The bar model's rows, each a list of [value, label, color, dashed]: the top row's length is the
// whole, and each row is cut in proportion to its parts.
function rowsOf(f, done) {
  const st = STORIES[f.story], ans = done ? String(f.ans) : "?", { a, b, c } = f, q = (v) => [v, ans, "none", true];
  switch (st.kind) {
    case "join": case "total": return [[q(a + b)], [[a, a, C.a], [b, b, C.b]]];
    case "sep": case "part": return [[[a, a, C.a]], [[b, b, C.b], q(a - b)]];
    case "cmp": return [[[a, a, C.a]], [[b, b, C.b], q(a - b)]];
    case "change": return [[[b, b, C.a]], [[a, a, C.b], q(b - a)]];
    case "took": return [[[a, a, C.a]], [q(a - b), [b, b, C.b]]];
    case "+-": return [[[a, a, C.a], [b, b, C.b]], [[c, c, C.c], q(a + b - c)]];
    case "--": return [[[a, a, C.a]], [[b, b, C.b], [c, c, C.c], q(a - b - c)]];
    case "++": return [[q(a + b + c)], [[a, a, C.a], [b, b, C.b], [c, c, C.c]]];
    default: return [[[a - b, a - b, C.a], [c, c, C.c]], [q(a - b + c)]]; // a − b + c: what stayed and what came back
  }
}
function barModel(f, done) {
  const rows = rowsOf(f, done), W = 240, H = 30, GAP = 10, MIN = 30, x0 = 6;
  const total = Math.max(...rows.map((row) => row.reduce((t, s) => t + s[0], 0)));
  let s = "";
  rows.forEach((row, i) => {
    // Each part in proportion, none too thin to hold its number; the row then scaled back to its
    // share of W.
    const sum = row.reduce((t, p) => t + p[0], 0), ws = row.map((p) => Math.max(MIN, (p[0] / total) * W)), k = ((sum / total) * W) / ws.reduce((t, v) => t + v, 0);
    let x = x0;
    row.forEach((p, j) => {
      const w = ws[j] * k, y = 4 + i * (H + GAP), [, label, color, dashed] = p;
      s += `<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="${H}" rx="4" fill="${color}" fill-opacity="${color === "none" ? 0 : 0.35}" stroke="${dashed ? C.ink : C.line}" stroke-width="2"${dashed ? ' stroke-dasharray="5 4"' : ""}/>`;
      s += `<text x="${r1(x + w / 2)}" y="${y + H / 2 + 6}" text-anchor="middle" fill="${C.ink}" font-size="16" font-weight="900">${label}</text>`;
      x += w;
    });
  });
  const h = 8 + rows.length * H + (rows.length - 1) * GAP, w = W + 2 * x0;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w * SCALE}" height="${h * SCALE}" role="img" aria-label="a bar model of the story">${s}</svg>`;
}
