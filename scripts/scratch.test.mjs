// The scratch pad's ✏️ (learn.js scratchable): 4th grade's paper-work problems, any + or − with a
// three-digit number (regrouping or not), any other + or − of numbers of 10 or more that regroups,
// and sums of several numbers of 10 or more; never 10 or 100 more or less (mental), a one-digit
// fact, nor a two-digit + or − that doesn't regroup.
import assert from "node:assert/strict";
import { BANDS, SCRATCH_SETS, scratchable, scratchFrame, keyOf, pool, factOf } from "../js/learn.js";
import { regroups } from "../js/traits.js";

const forge = BANDS.fourth.facts();
for (const set of SCRATCH_SETS) assert.ok(forge.some((f) => f.set === set), `no 4th grade facts in set ${set}`);
// Every fact of the Forge's paper-work sets.
for (const f of forge) if (SCRATCH_SETS.includes(f.set)) assert.ok(scratchable(keyOf(f)), `${keyOf(f)} (${f.set})`);
assert.ok(scratchable("÷1288,8"));
// Regrouping + and − of numbers of 10 or more: yes; without regrouping, or a one-digit number: no.
assert.ok(scratchable("+15,27"));
assert.ok(scratchable("-52,28"));
assert.ok(scratchable("+287,359"));
assert.ok(!scratchable("+14,23"));
assert.ok(!scratchable("-69,26"));
assert.ok(!scratchable("+7,8"));
assert.ok(!scratchable("-15,7"));
// Three-digit: with or without regrouping (2.NBT.B.8), but never 10 or 100 more or less (2.NBT.B.10).
assert.ok(scratchable("+157,831") && scratchable("-821,511"), "within 1000 without regrouping");
assert.ok(!scratchable("+345,10") && !scratchable("+395,10") && !scratchable("-405,10") && !scratchable("+345,100") && !scratchable("-462,100"), "10 or 100 more or less: mental");
assert.ok(!scratchable("+34,10") && !scratchable("-34,10"), "10 more or less of a two-digit number");
assert.ok(scratchable("-100,77"), "100 − 77 isn't 100 less: it regroups across the zeros");
assert.ok(!scratchable("×7,8"));
assert.ok(!scratchable("÷56,8"));
// Several two-digit numbers (Triceraplus in the Mines), but not three one-digit ones.
assert.ok(scratchable("Σ23,14,31"));
assert.ok(!scratchable("Σ4,6,3"));
// Every band: what it says agrees with the rule.
for (const b of Object.keys(BANDS)) for (const f of pool(b)) {
  const p = factOf(f.key);
  const pm = p.op === "+" || p.op === "-", ten = (n) => n === 10 || n === 100, tenOr100 = pm && (p.op === "+" ? ten(p.x) || ten(p.y) : ten(p.y));
  const want = pm && tenOr100 ? false : pm && Math.max(p.x, p.y) >= 100 ? true : pm && Math.min(p.x, p.y) >= 10 ? regroups(p) : p.op === "Σ" ? p.nums.every((n) => n >= 10) : b === "fourth" && forge.some((g) => keyOf(g) === f.key && SCRATCH_SETS.includes(g.set));
  if (b === "fourth" && scratchable(f.key) && !want) continue; // a paper-work set's own fact
  assert.equal(scratchable(f.key), want, `${b}: ${f.key}`);
}
// The Mines have some, the Cellar none.
assert.ok(pool("second").some((f) => scratchable(f.key)));
assert.ok(!pool("kinder").some((f) => scratchable(f.key)));
assert.ok(!scratchable(""));
assert.ok(!scratchable(undefined));
console.log("scratch ok");

// The area model's frame on the board: × one digit and two-digit × two-digit only, its sides cut by
// place (884 × 6 as 800 | 80 | 4 by 6, either way round), never for anything else.
assert.deepEqual(scratchFrame(factOf("×884,6")), { cols: [800, 80, 4], rows: [6] });
assert.deepEqual(scratchFrame(factOf("×6,884")), { cols: [800, 80, 4], rows: [6] });
assert.deepEqual(scratchFrame(factOf("×24,39")), { cols: [30, 9], rows: [20, 4] });
for (const f of forge) {
  const fr = scratchFrame(factOf(keyOf(f)));
  assert.equal(!!fr, f.set === "x1" || f.set === "x2", keyOf(f));
  if (fr) assert.equal(fr.cols.reduce((a, b) => a + b) * fr.rows.reduce((a, b) => a + b), f.ans, keyOf(f));
}
for (const band of ["kinder", "first", "second", "third"]) for (const p of pool(band)) assert.equal(scratchFrame(factOf(p.key)), null, p.key);
console.log("✓ the scratch pad's area-model frame");
