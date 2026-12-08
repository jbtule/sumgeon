// The Balance Hall: comparing and balancing problems, their keys, words and hints.
import assert from "node:assert/strict";
import { balanceFacts, balanceFactOf, compareFact, balanceFact, BALANCE_SETS, moreFacts, moreFact, lessFacts, lessFact } from "../js/balance.js";
import { pool, choose, factOf, BANDS } from "../js/learn.js";
import { asks } from "../js/traits.js";
import { MON } from "../js/monsters.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { hintFor } from "../js/hints.js";

const fs = balanceFacts();
assert.equal(fs.length, 120);
for (const f of fs) {
  const g = balanceFactOf(f.key);
  assert.ok(g.q === f.q && g.ans === f.ans && g.sym === f.sym, f.key);
  assert.ok(f.ans >= 1, `${f.key}: damage is at least 1`);
}
assert.ok(fs.some((f) => f.sym === "=") && fs.some((f) => f.sym === "<") && fs.some((f) => f.sym === ">"));
// The sets go in 1st grade's band (the Balance Hall), each in the level that teaches it, and
// Chompers and the Twins each have their kind from the first level.
assert.equal(BALANCE_SETS.length, 5);
const hall = pool("first").filter((f) => f.op === "○" || f.op === "=");
assert.equal(hall.length, 120, "every comparing and balancing fact is in the Hall");
const lvl = (name) => BANDS.first.levels.findIndex((l) => l.name === name);
// Comparing is its own level of the Hall's path (Chompers), balancing is the equal sign's.
assert.ok(hall.filter((f) => f.op === "○").every((f) => f.level === lvl("Compare with < = >")));
assert.ok(hall.filter((f) => f.op === "=").every((f) => f.level === lvl("The equal sign")));
const mon = (n) => MON.find((m) => m.n === n);
for (let i = 0; i < 50; i++) {
  assert.equal(choose("first", {}, { now: 0, asks: asks(mon("Chompers")) })[0], "○", "Chompers only compares");
  // The Twins balance, and say whether an equation is true (true or false, then fix it).
  assert.ok("=✓✎".includes(choose("first", {}, { now: 0, asks: asks(mon("Equal Twins")) })[0]), "the Twins only balance");
  assert.ok(!"○=".includes(choose("first", {}, { now: 0, asks: asks(mon("Minustaur")) })[0]), "Minustaur never compares");
}

// Which is more (K): two numbers to 10, the answer the bigger one; four pairs the same (equal,
// answered by typing the number).
const more = moreFacts();
assert.equal(more.length, 45 + 4);
assert.ok(more.every((f) => f.ans === Math.max(f.x, f.y) && f.ans <= 10));
assert.deepEqual(more.filter((f) => f.x === f.y).map((f) => f.key), ["M4,4", "M6,6", "M8,8", "M10,10"]);
// Which is less: the smaller typed (key L4,7), hitting for the bigger (Chompers eats it).
const less = lessFacts(), l74 = lessFact(7, 4);
assert.equal(less.length, 10 + 15 + 4, "every pair to 5, a sample to 10 (the close ones too), four equal");
assert.ok([6, 7, 8, 9, 10].every((b) => less.some((f) => f.hit === b && f.ans === b - 1)));
assert.ok(less.every((f) => f.ans === Math.min(f.x, f.y) && f.hit === Math.max(f.x, f.y) && f.key === `L${f.ans},${f.hit}`));
assert.deepEqual([l74.q, l74.ans, l74.key], ["7 or 4", 4, "L4,7"]);
assert.deepEqual([factOf("L4,7", () => 0.9).q, factOf("L4,7", () => 0.1).q], ["4 or 7", "7 or 4"]);
assert.equal(factOf("L4,7").op, "less");
assert.equal(spokenProblem(l74), "Which is less, seven or four?");
assert.equal(spokenFact(l74), "Four is less than seven.");
assert.equal(spokenFact(lessFact(5, 5)), "Five and five are equal.");
assert.equal(spokenFact(moreFact(6, 6)), "Six and six are equal.");
assert.equal(hintFor(l74, false).say, "Line them up: the one with fewer runs out first. Less = ?");
assert.equal(hintFor(moreFact(6, 6), false).say, "Line them up: neither row runs out first. They're equal. More = ?");
// The levels: more, then less, to 5 (no equal pairs), then each to 10.
assert.deepEqual(BANDS.more.levels.map((l) => l.name), ["Which is more, to 5", "Which is less, to 5", "Which is more, to 10", "Which is less, to 10"]);
assert.ok(pool("more").filter((f) => f.level < 2).every((f) => !/^.(\d+),\1$/.test(f.key) && (f.hit ?? f.ans) <= 5));
assert.ok(pool("more").filter((f) => f.level === 1 || f.level === 3).every((f) => f.op === "less"));
const m74 = moreFact(7, 4);
assert.deepEqual([m74.q, m74.ans, m74.key], ["7 or 4", 7, "M4,7"]);
assert.deepEqual([factOf("M4,7", () => 0.9).q, factOf("M4,7", () => 0.1).q], ["4 or 7", "7 or 4"]);
assert.equal(spokenProblem(m74), "Which is more, seven or four?");
assert.equal(spokenFact(moreFact(4, 7)), "Seven is more than four.");
assert.equal(hintFor(m74, true).say, "Line them up: the longer row is more. More = 7");
assert.ok(pool("more").filter((f) => f.level === 0).every((f) => f.ans <= 5));

const c = compareFact("3 + 4", "8"), b = balanceFact("3 + 4", "□ + 5");
assert.deepEqual([c.sym, c.ans, c.q, c.key], ["<", 8, "3 + 4 □ 8", "○3+4,8"]);
assert.deepEqual([b.ans, b.q, b.key], [2, "3 + 4 = □ + 5", "=3+4,□+5"]);
assert.equal(balanceFact("7", "□ + 2").ans, 5);
assert.equal(balanceFact("□ + 2", "7").ans, 5);
assert.equal(spokenProblem(c), "Compare three plus four and eight.");
assert.equal(spokenFact(c), "three plus four is less than eight");
assert.equal(spokenProblem(b), "three plus four equals what plus five");
assert.equal(spokenFact(b), "three plus four equals two plus five");
assert.equal(hintFor(c, true).say, "3 + 4 is 7. Line them up. The mouth opens to the bigger number. 3 + 4 < 8");
assert.equal(hintFor(b, false).say, "Both sides are the same. Work out the side you know: 3 + 4. Then what makes □ + 5 match? □ = ?");
assert.equal(hintFor(b, true).say, "Both sides are the same. 3 + 4 = 7, so □ + 5 = 7. 7 − 5 = 2");
assert.match(hintFor(compareFact("43", "34"), false).say, /^Compare the tens first\. The mouth opens to the bigger number\. 43 \? 34$/);
console.log("✓ balance");
