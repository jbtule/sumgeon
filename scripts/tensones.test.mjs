// 1st grade's tens and ones (js/placevalue.js pvFacts1, the Balance Hall): a two-digit number from
// its blocks, "34 is □ tens and □ ones" in two slots, and a multiple of 10 taken from a two-digit
// number (js/twodigit.js).
import assert from "node:assert/strict";
import { pvFacts, pvFacts1, pvFactOf, pvSvg, pvLine, blockCounts } from "../js/placevalue.js";
import { BANDS, pool, factOf, untimed } from "../js/learn.js";
import { hintFor } from "../js/hints.js";
import { spoken, spokenProblem, spokenFact } from "../js/problems.js";
import { PATHS } from "../js/wings.js";
import { asks } from "../js/traits.js";
import { MON } from "../js/monsters.js";

const fs = pvFacts1();
assert.equal(new Set(fs.map((f) => f.key)).size, 36, "36 facts, each once");
assert.deepEqual([fs.filter((f) => f.set === "blocks2").length, fs.filter((f) => f.set === "split2").length], [16, 20]);
const shared = new Set(pvFacts().map((f) => f.key));
for (const f of fs) {
  const g = factOf(f.key);
  assert.ok(f.ans >= 11 && f.ans <= 99 && f.ans === f.t * 10 + f.o && !f.h && g.ans === f.ans && g.set === f.set && !shared.has(f.key), f.key);
  // The blocks drawn are the number's, with no hundreds column.
  assert.deepEqual(blockCounts(pvSvg(f)), { flats: 0, rods: f.t, cubes: f.o }, f.key);
  assert.ok(!pvSvg(f).includes("hundreds") && untimed("first", f.key, f), f.key);
  // The cubes stay under the column's label.
  for (const m of pvSvg(f).matchAll(/y="(-?[\d.]+)"[^>]*class="cube"/g)) assert.ok(Number(m[1]) >= 0, `${f.key}: a cube over the label`);
  const asked = spokenProblem(f), said = spokenFact(f), n = spoken(f.ans);
  assert.ok(asked.endsWith("?") && said.toLowerCase().startsWith(n) && !/undefined|\d/.test(asked + said), `${f.key}: ${asked} ${said}`);
  if (f.kind === "split") {
    assert.deepEqual(f.slots, [f.t, f.o]);
    assert.deepEqual(pvLine(f), [`${f.ans} is `, null, " tens and ", null, " ones"]);
    assert.ok(f.t > 1 && f.o !== 1, `${f.key}: "tens" and "ones" read right`);
  } else assert.equal(asked, "What number do the blocks show?", "the voice doesn't count them");
  // Before answering, the counts are the kid's.
  const before = hintFor(f, false), after = hintFor(f, true);
  const labels = [...before.model.matchAll(/>([^<]+)<\/text>/g)].map((m) => m[1]).join(" | ");
  assert.ok(before.say.endsWith("?") && !/\d/.test(labels), `${f.key}: ${before.say} ${labels}`);
  assert.ok(!new RegExp(`\\b${f.ans}\\b`).test(before.say) && new RegExp(`\\b${f.ans}\\b`).test(after.say), `${f.key}: ${after.say}`);
}
assert.equal(hintFor(pvFactOf("#s34"), true).say, "34 is 3 tens and 4 ones.");
assert.equal(hintFor(pvFactOf("#b13"), true).say, "1 ten and 3 ones: 10 + 3 = 13");
assert.equal(spokenFact(pvFactOf("#s40")), "Forty is four tens and zero ones.");
assert.ok(fs.some((f) => f.key === "#b13") && fs.some((f) => f.key === "#s34"), "the guide's 13 and 34");

// In the Hall, first in its Add and subtract tens step (no new step); 2nd grade's level is its own.
const step = PATHS.hall.find((s) => s.name === "Add and subtract tens"), lv = (i) => BANDS.first.levels[i].name;
assert.deepEqual(step.parts.map(([, L]) => lv(L)), ["Tens and ones", "Add and subtract tens"]);
assert.ok(step.monsters.includes("Haberhasher"));
assert.equal(pool("first").filter((f) => lv(f.level) === "Tens and ones").length, 36);
assert.equal(pool("second").filter((f) => /^#[bs]\d\d$/.test(f.key)).length, 0);
assert.ok(pool("first").some((f) => /^-\d[1-9],[2-9]0$/.test(f.key) && lv(f.level) === "Add and subtract tens"), "34 − 20's kind");
const mon = (n) => MON.find((m) => m.n === n);
assert.ok(asks(mon("Haberhasher"))("#", "#s34") && asks(mon("Judo Judy"))("#", "#s34") && !asks(mon("Quizard"))("#", "#s34"));
console.log("✓ tens and ones (1st grade): facts, blocks, slots, hints, words");
