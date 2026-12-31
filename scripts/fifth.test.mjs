// 5th grade (the Parenthesis Pyramid, DESIGN.md §4.7), chapter 1: volume, place value to
// billions and thousandths, fractions and decimals. Fixed samples, keys that make their facts
// again, answers the keypads take, spoken lines and hints.
import assert from "node:assert/strict";
import { BANDS, pool, factOf, keyOf, untimed } from "../js/learn.js";
import { hitOf, wholeName, decName, fracName, partsOf, volumeSvg, isFracDec } from "../js/fifth.js";
import { decimalRight, fracRight } from "../js/keypads.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { hintFor } from "../js/hints.js";
import { balanceFactOf } from "../js/balance.js";

const band = BANDS.fifth, facts = band.facts();
assert.deepEqual(band.levels.map((l) => l.name), ["Volume with cubes", "Volume formulas", "Place value to billions and thousandths", "Fractions and decimals"]);
band.levels.forEach((l) => assert.ok(facts.filter(l.has).length >= 20, l.name));
assert.deepEqual(BANDS.fifth.facts().map(keyOf), facts.map(keyOf));
assert.equal(new Set(facts.map(keyOf)).size, facts.length, "no key twice");

// Names, as the guide writes them.
assert.equal(wholeName(2000450000), "two billion, four hundred fifty thousand");
assert.equal(decName("4.025"), "four and twenty-five thousandths");
assert.equal(decName("0.36"), "thirty-six hundredths");
assert.equal(fracName(3, 4), "three fourths");
assert.deepEqual(partsOf("35.072"), [30, 5, 0.07, 0.002]);
// What a problem hits for: a decimal its hundredths, a big number its thousands or millions.
assert.deepEqual([hitOf(0.75), hitOf(0.004), hitOf(45), hitOf(45312), hitOf(2000450000)], [75, 1, 45, 45, 2000]);

for (const p of pool("fifth")) {
  const f = factOf(p.key);
  assert.equal(keyOf(f), p.key, p.key);
  // A whole number, a decimal the . key types (to the thousandths), or a fraction in two slots.
  if (f.slots) {
    assert.ok(fracRight(f.slots.map(String), f.frac) && fracRight([String(f.frac.n), String(f.frac.d)], f.frac), `${p.key}: any equivalent`);
    assert.equal(f.ans, f.slots.join("/"), p.key);
  } else if (f.sym) {
    assert.ok(isFracDec(p.key) && balanceFactOf(p.key).fd, p.key);
  } else if (f.dec) {
    assert.ok(decimalRight(String(f.ans), f.ans) && String(f.ans).split(".")[1].length <= 3, `${p.key}: ${f.ans}`);
  } else assert.ok(Number.isInteger(f.ans) && f.ans > 0 && String(f.ans).length <= 10, `${p.key}: ${f.ans}`);
  assert.ok(Number.isInteger(p.hit ?? p.ans) && (p.hit ?? p.ans) >= 1, `${p.key}: hits for a whole number`);
  // Read aloud and answered, with no digits or symbols the voice would stumble on.
  const q = spokenProblem(f), a = spokenFact(f);
  assert.ok(q && a && !/undefined|NaN|[□<>]/.test(q + a), `${p.key}: ${q} / ${a}`);
  // Slow by nature (counting cubes, reading a chart, written work): placed when right.
  assert.ok(untimed("fifth", p.key, f) || f.sym, p.key);
  // The hint never shows the answer before answering, and says it after.
  const before = hintFor(f, false), after = hintFor(f, true);
  const own = (p.key.match(/[\d.]+/g) || []).map(Number).includes(Number(f.ans));
  if (!f.sym) assert.ok((own || !new RegExp(`(^|[^\\d.])${String(f.ans).replace(".", "\\.")}($|[^\\d])`).test(before.say)) && after.say.endsWith(String(f.ans)), `${p.key}: ${before.say} / ${after.say}`);
  if (f.op === "V") assert.ok(volumeSvg(f).startsWith("<svg") && !/NaN|undefined/.test(volumeSvg(f, { hint: true })), p.key);
}
// A fraction against a decimal goes to 5th grade's compare, not the fractions' own.
assert.equal(factOf("○3/4,0.7").sym, ">");
assert.equal(factOf("○0.6,3/5").sym, "=");
assert.equal(factOf("○3/8,5/8").fd, undefined);
console.log("✓ 5th grade: volume, place value, fractions and decimals");
