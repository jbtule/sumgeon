// 3rd grade's two-step problems with a letter for the unknown (3.RA.D.9, js/third.js): fixed
// facts whose keys round-trip, two steps within 100 with × and ÷ in the tables, spoken lines short
// enough to hear, hints that do one step and stop, and their place in the Tower's path.
import assert from "node:assert/strict";
import { twoStepFacts, twoStepFact, isTwoStep, STORIES } from "../js/third.js";
import { exprFacts } from "../js/fourth.js";
import { BANDS, pool, factOf, scratchable } from "../js/learn.js";
import { PATHS } from "../js/wings.js";
import { hintFor } from "../js/hints.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { spokenLines } from "../js/lines.js";

const facts = twoStepFacts(), words = (t) => t.split(/\s+/).filter(Boolean).length;
assert.equal(facts.length, 38);
assert.equal(new Set(facts.map((f) => f.key)).size, facts.length, "each fact once");
assert.equal(facts.filter((f) => f.story).length, 14, "two stories of each kind");
assert.deepEqual([...new Set(facts.filter((f) => f.story).map((f) => f.story))].sort(), Object.keys(STORIES).sort());
// Never one of 4th grade's keys, which mean something else.
const fourth = new Set(exprFacts().map((f) => f.key));
for (const f of facts) {
  assert.ok(isTwoStep(f.key) && !fourth.has(f.key), f.key);
  assert.ok(!isTwoStep(f.key.replace(/=n$|^En=/, "E")) || f.story, `${f.key}: 4th grade's form isn't a two-step key`);
  const g = factOf(f.key);
  assert.equal(g.key, f.key, "the key round-trips");
  assert.equal(g.ans, f.ans);
  // Two steps within 100, × and ÷ within the tables, a whole answer of 2 or more that isn't a
  // number shown or the first step.
  assert.ok(Number.isInteger(f.first) && Number.isInteger(f.ans) && f.ans >= 2 && f.ans <= 100 && f.first <= 100, `${f.key}: ${f.first}, ${f.ans}`);
  assert.ok(f.ans !== f.first && ![f.a, f.b, f.c].includes(f.ans), f.key);
  for (const [x, op, y] of [f.step1, f.step2]) {
    if (op === "×") assert.ok(x <= 10 && y <= 10, `${f.key}: × within the tables`);
    if (op === "÷") assert.ok(y <= 10 && x / y <= 10 && x % y === 0, `${f.key}: ÷ within the tables`);
  }
  // The × or ÷ is the first step wherever it is.
  if (/[×÷]/.test(f.o2) && !/[×÷]/.test(f.o1)) assert.deepEqual(f.step1, [f.b, f.o2, f.c]);
  else assert.deepEqual(f.step1, [f.a, f.o1, f.b]);
  // The screen: an equation with n, or a story over "n = □".
  assert.ok(/(^n = |= n$)/.test(f.q), f.q);
  assert.ok(f.story ? f.parts.join("") === "n = " && /\d/.test(f.text) : f.parts.map((x) => (x === null ? "n" : x)).join("") === f.q && f.parts.includes(null) && f.blankAs === "n", f.key);
  // Spoken in words, short: a story's question is its last sentence, 12 words at most, and a story
  // about 20 words in all.
  const said = spokenProblem(f), answer = spokenFact(f);
  assert.ok(!/\d/.test(said + answer), `${f.key}: ${said} / ${answer}`);
  if (f.story) {
    const q = said.split(/(?<=[.?]) /).pop();
    assert.ok(q.endsWith("?") && words(q) <= 12 && words(said) <= 22, `${f.key}: ${said}`);
  } else assert.ok(said.endsWith("What is n?") && words(said) <= 16, said);
  // Hints: the first step done, the second left to do.
  const before = hintFor(f, false), after = hintFor(f, true);
  assert.ok(before.say.includes(`First ${f.step1[0]} ${{ "-": "−" }[f.step1[1]] || f.step1[1]} ${f.step1[2]} = ${f.first}`) && before.say.endsWith(" = ?"), `${f.key}: ${before.say}`);
  assert.ok(!new RegExp(`(^|[^\\d])${f.ans}([^\\d]|$)`).test(before.say + before.model.replace(/<[^>]*>/g, " ")), `${f.key}: the hint gives ${f.ans} away`);
  assert.ok(after.say.endsWith(`= ${f.ans}`), after.say);
  assert.ok(/height="(\d+(\.\d+)?)"/.test(before.model) && Number(before.model.match(/height="([\d.]+)"/)[1]) <= 140, "short enough for a phone's hint");
  // Worked on paper: the scratch pad.
  assert.ok(scratchable(f), `${f.key}: scratchable`);
}
assert.equal(twoStepFact("En=30-3×7").ans, 9);
assert.equal(twoStepFact("E4×6+5=n").ans, 29);
assert.equal(spokenProblem(factOf("Esgems:3×8-5")), "A knight has three bags of eight gems. She spends five. How many gems are left?");
assert.equal(spokenFact(factOf("Esgems:3×8-5")), "Nineteen gems are left.");
assert.equal(hintFor(factOf("Esgems:3×8-5"), false).say, "Write it: 3 × 8 − 5 = n. First 3 × 8 = 24 gems. Then 24 − 5 = ?");
assert.equal(hintFor(factOf("En=30-3×7"), false).say, "First 3 × 7 = 21. Then 30 − 21 = ?");
// Recorded: every line said is in the plan.
const plan = new Set(spokenLines().map((l) => l.kind + ":" + l.text));
for (const f of facts) for (const t of [spokenProblem(f), spokenFact(f)]) assert.ok(plan.has("q:" + t), t);

// In the Tower: two levels of the band, after division, a ★ step of the path after Division, in
// chapter 2, asked by Divvy and Timesaur.
const names = BANDS.third.levels.map((l) => l.name);
assert.deepEqual(names.slice(names.indexOf("÷ 7, 8 and 9"), names.indexOf("÷ 7, 8 and 9") + 4), ["÷ 7, 8 and 9", "Two steps with n", "Two-step stories", "× tens"]);
assert.equal(pool("third").filter((f) => f.op === "E").length, 38);
const path = PATHS.tower, i = path.findIndex((s) => s.name === "Two-step problems");
assert.ok(i > 0 && path[i - 1].name === "Division" && path[i].priority && path[i].chapter === 2 && path[i].monsters.includes("Divvy"), "after Division, ★, chapter 2");
console.log(`✓ two-step problems: ${facts.length} facts, ${facts.filter((f) => f.story).length} stories`);
