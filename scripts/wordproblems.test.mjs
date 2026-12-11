// 4th grade's word problems (js/stories.js, grade 4; hints in js/hints4.js wordHint): times as
// many, two steps with all four operations, a remainder to interpret, and a measurement changed
// to the smaller unit first. Short, read aloud, answered on the pad, in the Forge's path, and a
// hint that works only the first step.
import assert from "node:assert/strict";
import { storyFacts, storyFactOf, STORIES, spokenStory, spokenStoryAnswer } from "../js/stories.js";
import { factOf, BANDS, pool, scratchable, fluentFor } from "../js/learn.js";
import { hintFor } from "../js/hints.js";
import { spoken, spokenProblem, spokenFact } from "../js/problems.js";
import { PATHS } from "../js/wings.js";
import { asks } from "../js/traits.js";
import { MON } from "../js/monsters.js";

const words = (t) => t.split(/\s+/).filter(Boolean).length;
const fs = storyFacts(4), ids = Object.keys(STORIES).filter((id) => STORIES[id].grade === 4);
assert.equal(fs.length, ids.reduce((n, id) => n + (STORIES[id].set === "story4" ? 2 : 3), 0), "two of each story, three of the remainder and measurement ones");
const sets = { story4: 0, storyR: 0, storyU: 0 };
for (const f of fs) {
  const st = STORIES[f.story];
  sets[f.set]++;
  assert.ok(factOf(f.key).ans === f.ans && storyFactOf(f.key).text === f.text, f.key);
  assert.ok(Number.isInteger(f.ans) && f.ans >= 2 && f.ans < 1000 && !f.nums.includes(f.ans), `${f.key}: ${f.ans}`);
  // Short: at most 22 words, the question at most 12; read whole, no digits said.
  const question = f.text.split(/(?<=[.!])\s+/).pop();
  assert.ok(words(f.text) <= 22 && words(question) <= 12 && question.endsWith("?"), `${f.key}: ${f.text}`);
  const said = spokenProblem(f);
  assert.ok(said === spokenStory(f, spoken) && !/\d/.test(said), `${f.key}: ${said}`);
  assert.ok(spokenFact(f) === spokenStoryAnswer(f, spoken) && spokenFact(f).toLowerCase().includes(spoken(f.ans)), `${f.key}: ${spokenFact(f)}`);
  // The answer each kind asks for.
  const [a, b, c] = f.nums;
  const want = { times: a * b, timesOf: a / b, howTimes: a / b, "×-": a * b - c, "×+": a * b + c, "-×": a - b * c, "+÷": (a + b) / c, "×÷": (a * b) / c,
    up: Math.ceil(a / b), down: Math.floor(a / b), left: a % b, "conv-": a * st.per - b, "conv+": a * st.per + b }[st.kind];
  assert.equal(f.ans, want, f.key);
  if (st.kind === "up" || st.kind === "down" || st.kind === "left") assert.ok(a % b > 0 && Math.floor(a / b) >= 3 && Math.ceil(a / b) <= 10, `${f.key}: a remainder, 3 to 10 groups`);
  if (st.kind === "conv+") assert.ok(b < st.per, `${f.key}: fewer minutes than an hour`);
  if (st.kind === "conv-") assert.ok(b % st.per > 0, `${f.key}: not a whole ${st.big[0]}`);
  // Written work: the scratch pad.
  assert.ok(scratchable(f, "fourth"), `${f.key}: scratchable`);
  // The hint: the first step at most before answering, never the answer; worked, the answer.
  const before = hintFor(f, false), after = hintFor(f, true);
  assert.ok(before.model.startsWith("<svg") && before.grownups, f.key);
  assert.ok(before.say.endsWith("= ?") && after.say.endsWith(`= ${f.ans}`), `${f.key}: ${before.say} / ${after.say}`);
  const text = before.say + " " + [...before.model.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]).join(" ");
  assert.ok(!new RegExp(`(^|[^\\d])${f.ans}([^\\d]|$)`).test(text), `${f.key}: the answer shows before answering: ${text}`);
  if (f.eq.two) {
    const [x, , y] = f.eq.step1;
    assert.ok(before.say.includes(`${x} ${f.eq.step1[1]} ${y} = ${f.eq.first}`), `${f.key}: the first step worked: ${before.say}`);
    if (f.eq.conv) assert.ok(before.say.startsWith(`1 ${st.big[0]} is ${st.per} ${st.small}.`), `${f.key}: ${before.say}`);
    else assert.ok(before.say.startsWith("Write it: ") && before.say.includes("= n."), `${f.key}: ${before.say}`);
  }
  if (f.eq.rem) assert.ok(!before.say.includes(" R ") && after.say.includes(`${f.eq.quo} R ${f.eq.r}`), `${f.key}: ${before.say}`);
}
assert.deepEqual(sets, { story4: 16, storyR: 18, storyU: 15 });
assert.equal(storyFactOf("Wua:3,20").ans, 16, "3 ft − 20 in = 16 in");
assert.equal(storyFactOf("Wpc:238,7,19").ans, 105, "the product first: 238 − 7 × 19");
assert.equal(storyFactOf("Wpd:24,60,7").ans, 12, "the sum first: (24 + 60) ÷ 7");
assert.equal(storyFactOf("Wra:34,8").ans, 5, "round up: a boat for the 2 left");
assert.equal(storyFactOf("Wrc:46,8").ans, 5, "drop it: only full bags");
assert.equal(storyFactOf("Wre:28,5").ans, 3, "the remainder is the answer");

// Levels in the Forge's band, in its path's steps: the multi-step problems (with the remainder
// stories) and measurement; fluent times for a story heard, then worked on paper.
const lv = (name) => BANDS.fourth.levels.find((l) => l.name === name);
assert.ok(lv("Word problems").fluentMs === 24000 && lv("Remainder stories").fluentMs === 18000 && lv("Measurement stories").fluentMs === 20000);
const inStep = (name, level) => PATHS.forge.find((s) => s.name === name).parts.some(([b, L]) => b === "fourth" && BANDS.fourth.levels[L].name === level);
assert.ok(inStep("Multi-step problems", "Word problems") && inStep("Multi-step problems", "Remainder stories") && inStep("Measurement", "Measurement stories"));
assert.equal(PATHS.forge.length, 21, "no new step: no path version to convert");
for (const f of pool("fourth").filter((p) => p.op === "W")) assert.ok(BANDS.fourth.levels[f.level].name.match(/Word problems|Remainder stories|Measurement stories/), f.key);
assert.equal(pool("fourth").filter((p) => p.op === "W").length, 49);
assert.ok(fluentFor("fourth", "Wpa:8,23,90", 94) >= 24000);
// The steps' monsters ask them: Divvy and Timesaur everything, Boomainder the remainder stories,
// Rulerpillar the measurement ones and Tick-Tockus the hours and minutes; Quizard (who hides a number) never.
const mon = (n) => MON.find((m) => m.n === n), ask = (n, k) => asks(mon(n))("W", k);
assert.ok(ask("Divvy", "Wpa:8,23,90") && ask("Timesaur", "Wga:22,6") && ask("Boomainder", "Wra:34,8") && !ask("Boomainder", "Wpa:8,23,90"));
assert.ok(ask("Rulerpillar", "Wua:4,40") && !ask("Rulerpillar", "Wub:2,15") && ask("Tick-Tockus", "Wub:2,15") && !ask("Tick-Tockus", "Wua:4,40") && !ask("Tick-Tockus", "Wra:34,8") && !ask("Quizard", "Wpa:8,23,90"));
console.log(`✓ word problems: ${fs.length} for 4th grade (${Object.entries(sets).map(([k, v]) => k + " " + v).join(", ")})`);
