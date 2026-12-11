// Making an amount with coins (2nd grade, 2.GM.D.13; Trollar in the Mines): the facts, their keys
// and levels, judging any coins that make the amount, the spoken lines and the hint.
import assert from "node:assert/strict";
import { makeFacts, makeFact, makes, worth, fewestOf, MAKE_SETS, MAKE_LEVELS, MAKE_MAX, useWords, coinFacts } from "../js/coins.js";
import { pool, factOf, BANDS } from "../js/learn.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { hintFor } from "../js/hints.js";
import { PATHS } from "../js/wings.js";

const fs = makeFacts();
assert.equal(fs.length, 28);
assert.equal(new Set(fs.map((f) => f.key)).size, fs.length, "each once");
// Keys are stable: ¢m<amount>:<coins in the tray>, and read back the same.
assert.equal(makeFact(47, "qdnp").key, "¢m47:qdnp");
for (const f of fs) {
  assert.deepEqual(factOf(f.key), f, f.key);
  assert.ok(/^¢m\d+:(dp|dnp|qdnp)$/.test(f.key), f.key);
  // Under a dollar, never a key another coin fact uses.
  assert.ok(f.amt > 0 && f.amt < 100 && f.ans === f.amt, f.key);
  // One right way: the fewest coins in the tray, at most 8, so a kid's own way fits the counter.
  const n = Object.values(f.coins).reduce((a, b) => a + b, 0);
  assert.ok(makes(f, f.coins) && n <= 8, f.key);
  assert.ok(Object.keys(f.coins).every((k) => !f.coins[k] || f.use.includes(k)), f.key);
}
assert.ok(!coinFacts().some((f) => f.key.startsWith("¢m")), "counting keys untouched");
assert.deepEqual(fewestOf(47, "qdnp"), { q: 1, d: 2, n: 0, p: 2 });
assert.deepEqual(fewestOf(47, "dp"), { q: 0, d: 4, n: 0, p: 7 });

// Judging: any coins that make the amount are right; more, fewer, or a coin not in the tray isn't.
const f47 = factOf("¢m47:qdnp"), f43 = factOf("¢m43:dp");
assert.ok(makes(f47, { q: 1, d: 2, n: 0, p: 2 }));
assert.ok(makes(f47, { q: 0, d: 4, n: 1, p: 2 }), "another way");
assert.ok(makes(f47, { q: 1, d: 0, n: 4, p: 2 }), "and another");
assert.ok(makes(f47, { q: 0, d: 0, n: 0, p: 47 }), "even all pennies (the counter holds MAKE_MAX)");
assert.ok(!makes(f47, { q: 2, d: 0, n: 0, p: 0 }), "50¢ is too much");
assert.ok(!makes(f47, { q: 1, d: 2, n: 0, p: 1 }), "46¢ is short");
assert.ok(!makes(f43, { q: 1, d: 1, n: 1, p: 3 }), "a quarter isn't in the dimes-and-pennies tray");
assert.equal(worth({ q: 1, d: 2, n: 1, p: 3 }), 53);
assert.ok(MAKE_MAX >= 13, "the dimes-and-pennies way of 52¢ fits");

// The levels: the last three of the Mines' coins strand, in the Money step, in order.
const pc = pool("coins"), names = BANDS.coins.levels.map((l) => l.name);
assert.deepEqual(names.slice(-3), MAKE_LEVELS.map((l) => l.name));
assert.deepEqual(MAKE_SETS.map((s) => pc.filter((p) => p.key.startsWith("¢m") && p.key.endsWith(":" + s.use)).length), [8, 8, 12]);
assert.ok(pc.filter((p) => p.key.startsWith("¢m")).every((p) => p.level >= names.length - 3), "after counting and dollars");
const money = PATHS.mines.find((s) => s.name === "Money");
assert.ok(money.priority && MAKE_LEVELS.every((l) => money.parts.some(([b, i]) => b === "coins" && names[i] === l.name)), "in the Mines' Money step, a priority");

// Spoken: read aloud as it appears (a pre-reader), and one right way after a miss.
assert.equal(spokenProblem(f47), "Make forty-seven cents with coins.");
assert.equal(spokenProblem(f43), "Make forty-three cents with dimes and penny's.");
assert.equal(spokenProblem(factOf("¢m27:dnp")), "Make twenty-seven cents with dimes, nickels and penny's.");
assert.equal(spokenFact(f47), "Forty-seven cents: one quarter, two dimes and two penny's.");
assert.equal(useWords("dnp"), "dimes, nickels and pennies");
for (const f of fs) assert.ok(spokenProblem(f).split(" ").length <= 12, spokenProblem(f));

// The hint: the biggest coins counted on partway, never the whole way, before answering; one
// right way after.
for (const f of fs) {
  const before = hintFor(f, false), after = hintFor(f, true), n = Object.values(f.coins).reduce((a, b) => a + b, 0);
  const drawn = (before.model.match(/stroke="#0c171c" stroke-width="3"/g) || []).length;
  assert.ok(drawn < n, `${f.key}: ${drawn} of ${n} coins before answering`);
  assert.ok(before.say.startsWith("Biggest coin first") && before.say.endsWith("Which coins next?"), before.say);
  assert.ok(!before.model.includes(`>${f.amt}<`), `${f.key}: the count never reaches the amount before answering`);
  assert.ok(after.say.endsWith(`make ${f.amt}¢.`) && after.model.includes(`>${f.amt}<`), after.say);
}
assert.equal(hintFor(f47, false).say, "Biggest coin first: a quarter is 25¢. Count on to 47¢: 25, 35, … Which coins next?");
assert.equal(hintFor(f47, true).say, "One way: 25, 35, 45, 46, 47. One quarter, two dimes and two pennies make 47¢.");
console.log("✓ making an amount with coins");
