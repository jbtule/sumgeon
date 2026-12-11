// Story problems for K to 2nd grade (js/stories.js): dungeon stories read aloud, each grade's
// kinds and number range, keys that round-trip, and a hint that never gives the answer first.
import assert from "node:assert/strict";
import { storyFacts, storyFactOf, isStory, STORIES, spokenStory, spokenStoryAnswer } from "../js/stories.js";
import { factOf, BANDS, pool } from "../js/learn.js";
import { hintFor } from "../js/hints.js";
import { spoken, spokenProblem, spokenFact } from "../js/problems.js";
import { PATHS } from "../js/wings.js";
import { asks } from "../js/traits.js";
import { MON } from "../js/monsters.js";

const words = (t) => t.split(/\s+/).filter(Boolean).length;
const MAX = [10, 20, 100];
for (const grade of [0, 1, 2]) {
  const fs = storyFacts(grade), ids = Object.keys(STORIES).filter((id) => STORIES[id].grade === grade);
  assert.equal(fs.length, ids.length * 2, `grade ${grade}: two of each story`);
  assert.deepEqual([...new Set(fs.map((f) => f.story))].sort(), ids.sort());
  for (const f of fs) {
    assert.ok(isStory(f.key) && factOf(f.key).ans === f.ans && storyFactOf(f.key).text === f.text, f.key);
    assert.ok(Number.isInteger(f.ans) && f.ans >= 1 && f.ans <= MAX[grade] && !f.nums.includes(f.ans), `${f.key}: ${f.ans}`);
    assert.ok(f.nums.every((n) => n >= (grade ? 1 : 2) && n <= MAX[grade]), `${f.key}: numbers within ${MAX[grade]}`);
    if (grade === 2) assert.ok(f.nums.some((n) => n >= 10), `${f.key}: two-digit`);
    // The □'s number sentence is true.
    const sum = Function(`return ${f.q.replace("□", f.ans).replace(/−/g, "-").replace(" = ", "===")}`)();
    assert.ok(sum, `${f.key}: ${f.q}`);
    // Short, spoken whole, and no "1 potions".
    const said = spokenProblem(f);
    assert.ok(words(f.text) <= 17 && said === spokenStory(f, spoken) && !/\d/.test(said) && !/\b1 [a-z]+s\b/.test(f.text), `${f.key}: ${f.text}`);
    assert.ok(spokenFact(f) === spokenStoryAnswer(f, spoken) && spokenFact(f).toLowerCase().includes(spoken(f.ans)), `${f.key}: ${spokenFact(f)}`);
    // The hint: the answer only once answered.
    const before = hintFor(f, false), after = hintFor(f, true);
    assert.ok(before.say.endsWith("= ?") && after.say.endsWith(`= ${f.ans}`), `${f.key}: ${before.say} / ${after.say}`);
    if (grade) assert.ok(before.model.includes(">?<") && !before.model.includes(`>${f.ans}<`) && after.model.includes(`>${f.ans}<`), `${f.key}: the bar model's ?`);
    if (f.eq.two) assert.ok(before.say.startsWith(`Two steps. First ${f.eq.step1[0]}`), `${f.key}: ${before.say}`);
  }
}
assert.equal(storyFactOf("Wka:5,3").ans, 8);
assert.equal(storyFactOf("Wfb:7,11").ans, 4);
assert.equal(storyFactOf("Wta:28,19,7").ans, 40);
assert.equal(storyFactOf("Wzz:1,2"), null);

// In each band and its stratum's path: the Cellar's Within 10, the Hall's Crossing 10 and the
// Mines' Two-digit add and subtract.
const inPath = (wing, band, name) => PATHS[wing].find((s) => s.name === name).parts.some(([b, L]) => b === band && pool(band).some((f) => f.level === L && f.op === "W"));
assert.ok(inPath("cellar", "kinder", "Within 10") && inPath("hall", "first", "Crossing 10") && inPath("mines", "second", "Two-digit add and subtract"));
for (const [band, n] of [["kinder", 12], ["first", 16], ["second", 18]]) assert.equal(pool(band).filter((f) => f.op === "W").length, n, band);
assert.ok(!BANDS.third.facts().some((f) => f.op === "W"), "3rd grade keeps its own stories");
// The step's monsters ask them; Quizard (who hides a number) never does.
const mon = (n) => MON.find((m) => m.n === n);
assert.ok(asks(mon("Plusquito"))("W") && asks(mon("Minustaur"))("W") && asks(mon("Haberhasher"))("W") && !asks(mon("Quizard"))("W"));
console.log(`✓ story problems: ${[0, 1, 2].map((g) => storyFacts(g).length).join(", ")} for K, 1st and 2nd`);
