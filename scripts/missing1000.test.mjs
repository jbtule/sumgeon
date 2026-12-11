// 2nd grade's missing addends (missing.js secondHidden, 2.NBT.B.9): the samples, their levels and
// steps, who asks them, and the count-up hint.
import assert from "node:assert/strict";
import { secondHidden } from "../js/missing.js";
import { BANDS, pool, factOf, scratchable, fluentFor } from "../js/learn.js";
import { PATHS, WINGS } from "../js/wings.js";
import { hintFor } from "../js/hints.js";
import { asks } from "../js/traits.js";
import { MON } from "../js/monsters.js";

const fs = secondHidden(), of = (set) => fs.filter((f) => f.set === set);
assert.deepEqual([of("miss100").length, of("miss1000").length], [12, 24]);
assert.equal(new Set(fs.map((f) => f.key)).size, 36, "each once");
for (const k of ["□+287,359", "□-403,158"]) assert.ok(fs.some((f) => f.key === k), `${k}: the guide's own sums, the other way round`);
for (const f of fs) {
  const { x, y, ans } = f.fact, top = f.set === "miss100" ? 100 : 1000;
  assert.equal(ans, f.op === "+" ? x + y : x - y, f.key);
  assert.ok(f.ans === y && y >= 11 && y % 100 !== 0 && Math.max(x, ans) <= top, f.key);
  const g = factOf(f.key);
  assert.deepEqual([g.q, g.ans], [f.q, f.ans], `${f.key} reads back`);
  // The hint counts up by jumps that add up to the answer, and only the first is worked before.
  const before = hintFor(f, false), after = hintFor(f, true);
  const [from, to] = f.op === "+" ? [x, ans] : [ans, x];
  assert.ok(before.say.includes(`Count up from ${from}: +`) && before.say.includes(`then on to ${to}.`) && before.say.endsWith("□ = ?"), before.say);
  const jumps = after.say.match(/: ([\d +]+) = (\d+)\. □/);
  assert.equal(jumps[1].split(" + ").reduce((a, b) => a + Number(b), 0), f.ans, after.say);
  assert.equal((before.model.match(/\+\?</g) || []).length, jumps[1].split(" + ").length - 1, `${f.key}: every jump but the first is "+?"`);
  if (f.set === "miss1000") assert.ok(scratchable(g, "second"), f.key);
}
// In the Mines' band, in its two ★ steps, after taking away.
const lv = (name) => BANDS.second.levels.findIndex((l) => l.name === name);
for (const [name, step, set] of [["Missing addends within 100", "Two-digit add and subtract", "miss100"], ["Missing addends within 1000", "Add and subtract within 1000", "miss1000"]]) {
  assert.deepEqual(pool("second").filter((f) => f.level === lv(name)).map((f) => f.key).sort(), of(set).map((f) => f.key).sort(), name);
  const s = PATHS.mines.find((p) => p.name === step);
  assert.ok(s.priority && s.parts.some(([b, L]) => b === "second" && L === lv(name)), step);
}
assert.equal(fluentFor("second", "□+287,359", 359), 12000);
// Haberhasher and the boss ask them; Margot-Rythm, who always stacks, doesn't.
const m = (n) => MON.find((x) => x.n === n), mines = WINGS.find((w) => w.id === "mines");
assert.deepEqual(mines.pool.concat([mines.boss]).filter((n) => asks(m(n))("+", "□+287,359")), ["Haberhasher", "The Centipede"]);
console.log("✓ missing addends to 1000");
