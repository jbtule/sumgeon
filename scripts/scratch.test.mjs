// The scratch pad's ✏️ (learn.js scratchable): 4th grade's paper-work problems, any + or − with a
// three-digit number (regrouping or not), any other + or − of numbers of 10 or more that regroups,
// and sums of several numbers of 10 or more, and the kinds the guides have drawn or written (lengths
// within 100, areas, charts over 20, time across the hour, bills and coins, 4th grade's money,
// area, angles, factors, unlike fractions and units); never 10 or 100 more or less, whole tens or
// taking away within 20 (mental), a one-digit fact, nor a two-digit + or − that doesn't regroup
// (but in the Hall, two-digit adding is worked).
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
// The curriculum audit (2026-12): taking away within 20 and whole tens are mental.
for (let y = 11; y <= 19; y++) assert.ok(!scratchable("-20," + y), `20 − ${y}`);
assert.ok(!scratchable("+30,70") && !scratchable("-100,20") && !scratchable("-70,30"), "whole tens: mental");
// Drawn or written in the guides: lengths within 100, areas, charts, time across the hour, bills
// and coins, and 4th grade's money, area, angles, factors, unlike fractions and units by 16 or 24.
assert.ok(scratchable("ℓ+:in:29,18") && !scratchable("ℓ+:in:4,6"), "lengths within 100");
assert.ok(scratchable("▭d3,5,2") && scratchable("▭Ptri:3,4,5") && scratchable("▭c6,2,4,4:a") && !scratchable("▭a7,2"), "area");
assert.ok(scratchable("⌚e9:35,10:25") && scratchable("⌚a7:45,45") && !scratchable("⌚e8:05,8:45") && !scratchable("⌚a8:05,20"), "time across the hour");
assert.ok(scratchable("$20,10+0,0,0,1") && !scratchable("$20,10,1,1"), "bills and coins");
assert.ok(scratchable("D3.25+1.40") && scratchable("▭q30,6") && scratchable("∠a90,35") && scratchable("F96,4") && !scratchable("F72,8"), "4th grade");
assert.ok(scratchable("○2/3,3/4") && !scratchable("○3/8,5/8"), "unlike fractions only");
for (const f of forge) if (f.op === "u") assert.equal(scratchable(keyOf(f)), ![10, 100, 1000, 60].includes(f.per), keyOf(f));
// 1st grade's two-digit adding without regrouping, in the Hall only (the Mines share the key).
assert.ok(scratchable("+14,23", "first") && !scratchable("+14,23", "second") && !scratchable("+14,23"));
// Every band: what it says agrees with the rule.
for (const b of Object.keys(BANDS)) for (const f of pool(b)) {
  const p = factOf(f.key);
  const pm = p.op === "+" || p.op === "-", ten = (n) => n === 10 || n === 100, tenOr100 = pm && (p.op === "+" ? ten(p.x) || ten(p.y) : ten(p.y));
  const mental = pm && (tenOr100 || (p.x % 10 === 0 && p.y % 10 === 0) || (p.op === "-" && p.x <= 20));
  const want = mental ? false : pm && Math.max(p.x, p.y) >= 100 ? true : pm && Math.min(p.x, p.y) >= 10 ? regroups(p) : p.op === "Σ" ? p.nums.every((n) => n >= 10)
    : p.op === "ℓ" ? p.kind === "addsub" && Math.max(p.a, p.b) >= 20 : p.op === "▭" && "dPc".includes(p.kind) ? true
    : p.op === "E" ? true : p.op === "W" ? p.grade === 2 : p.op === "▥" ? ["t", "to", "m", "f"].includes(p.ask.k) && p.ans > 20 : p.op === "⌚" ? (p.kind === "long" || p.kind === "add") && p.h2 !== p.h : p.op === "$" ? p.kind === "mixed"
    : b === "fifth" ? (p.op === "A" && p.kind === "s") || (p.op === "S" && "um".includes(p.kind)) || p.op === "X" || p.op === "Y" || (p.op === "C" && p.kind === "s") || (p.op === "O" && (p.steps.length >= 3 || p.kind === "w"))
    : b === "fourth" && forge.some((g) => keyOf(g) === f.key && SCRATCH_SETS.includes(g.set));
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
