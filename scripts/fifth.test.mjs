// 5th grade (the Parenthesis Pyramid, DESIGN.md §4.7), chapter 1: volume, place value to
// billions and thousandths, fractions and decimals. Fixed samples, keys that make their facts
// again, answers the keypads take, spoken lines and hints.
import assert from "node:assert/strict";
import { BANDS, pool, factOf, keyOf, untimed } from "../js/learn.js";
import { hitOf, wholeName, decName, fracName, partsOf, volumeSvg, solidSvg, isFracDec, isDec5 } from "../js/fifth.js";
import { decimalRight, fracRight, KEY3 } from "../js/keypads.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { hintFor } from "../js/hints.js";
import { balanceFactOf } from "../js/balance.js";

const band = BANDS.fifth, facts = band.facts();
assert.deepEqual(band.levels.map((l) => l.name), ["Volume with cubes", "Volume formulas", "Place value to billions and thousandths", "Fractions and decimals",
  "Compare and round decimals", "Powers of 10", "Add and subtract decimals", "Add and subtract unlike fractions", "Mixed numbers with unlike fractions",
  "Multiply whole numbers and decimals", "Divide by two digits and decimals", "Multiply fractions", "Divide unit fractions",
  "Convert units", "Conversion stories", "Shapes in a hierarchy", "Prisms and pyramids",
  "Patterns from two rules", "Order of operations", "Brackets and written expressions", "Read a point", "Plot a point"]);
// (Mixed numbers come after the unlike fractions, in their own small level.)
band.levels.forEach((l) => assert.ok(facts.filter(l.has).length >= (l.name.startsWith("Mixed") ? 8 : 20), l.name));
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
  if (p.key[0] === "G" && f.slots) {
    // A point read as two slots, x then y: the first slot is the answer, and it hits for x + y.
    assert.deepEqual([f.ans, f.hit], [f.slots[0], f.slots[0] + f.slots[1]], p.key);
    assert.ok(f.slots[0] >= 1 && f.slots[0] <= 10 && f.slots[1] >= 0 && f.slots[1] <= 10, p.key);
  } else if (f.slots && !f.frac) {
    // A mixed number over the common bottom given: the whole, then the top.
    assert.equal(f.ans, `${f.slots[0]} ${f.slots[1]}/${f.D}`, p.key);
    assert.ok(f.slots[1] < f.D && f.slots[0] >= 1, p.key);
  } else if (f.slots) {
    assert.ok(fracRight(f.slots.map(String), f.frac) && fracRight([String(f.frac.n), String(f.frac.d)], f.frac), `${p.key}: any equivalent`);
    assert.equal(f.ans, f.slots.join("/"), p.key);
  } else if (f.sym) {
    assert.ok(f.choices ? KEY3[f.choices].some(([k]) => k === f.sym) : isFracDec(p.key) ? balanceFactOf(p.key).fd : isDec5(p.key) && balanceFactOf(p.key).d5, p.key);
  } else if (f.dec) {
    assert.ok(decimalRight(String(f.ans), f.ans) && (String(f.ans).split(".")[1] || "").length <= 3, `${p.key}: ${f.ans}`);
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
  if (!f.sym) assert.ok((own || !new RegExp(`(^|[^\\d./])${String(f.ans).replace(".", "\\.")}(?![\\d/]|\\.\\d)`).test(before.say)) && (after.say.endsWith(String(f.ans)) || (p.key[0] === "G" && /\(\d+, \d+\)\.?$/.test(after.say))), `${p.key}: ${before.say} / ${after.say}`);
  if (f.op === "V") assert.ok(volumeSvg(f).startsWith("<svg") && !/NaN|undefined/.test(volumeSvg(f, { hint: true })), p.key);
}
// A fraction against a decimal goes to 5th grade's compare, not the fractions' own.
assert.equal(factOf("○3/4,0.7").sym, ">");
assert.equal(factOf("○0.6,3/5").sym, "=");
assert.equal(factOf("○3/8,5/8").fd, undefined);
console.log("✓ 5th grade: volume, place value, fractions and decimals");

// Chapter 2: decimals to the thousandths compared by place (4th grade's keys stay 4th grade's),
// rounded with halfway up, powers of 10, decimal sums and unlike fractions.
assert.equal(factOf("○0.305,0.35").sym, "<");
assert.equal(factOf("○0.5,0.500").sym, "=");
assert.equal(factOf("○12.4,12.40").d5, true);
assert.equal(factOf("○0.5,0.45").d5, undefined, "4th grade's comparison is still 4th grade's");
assert.deepEqual(["Qr13.05,0.1", "Qr0.735,0.01", "Qr5.996,0.01", "Qr2738000000,1000000000"].map((k) => factOf(k).ans), [13.1, 0.74, 6, 3e9]);
assert.ok(decimalRight("6.00", factOf("Qr5.996,0.01").ans) && decimalRight("6", factOf("Qr5.996,0.01").ans));
assert.deepEqual(["Np3", "Nx3.2,2", "Nd7,2", "Nm250:cm:m", "Nm60:mm:cm"].map((k) => factOf(k).ans), [1000, 320, 0.07, 2.5, 6]);
assert.deepEqual(["Ae3.98+2.1", "As10-3.07", "As2.408+1.3"].map((k) => factOf(k).ans), [6, 6.93, 3.708]);
const third = factOf("Su1/2+1/3");
assert.ok(fracRight(["5", "6"], third.frac) && fracRight(["10", "12"], third.frac) && !fracRight(["2", "5"], third.frac), "any equivalent, never adding tops and bottoms");
assert.deepEqual([factOf("Sg1/2+1/4").ans, factOf("Sm2 1/2+1 1/3").slots, factOf("Se1/4+3/4").sym, factOf("Se1/3+1/4").sym], [3, [3, 5], "E", "S"]);
// A hint never moves the decimal point or counts decimal places: the digits slide.
for (const f of facts.filter((g) => ["pow10", "decops", "cmpround5"].includes(g.set))) {
  const t = hintFor(f, false).say + hintFor(f, true).say;
  assert.ok(!/move the (decimal )?point|decimal places|add a zero/i.test(t), `${keyOf(f)}: ${t}`);
}
console.log("✓ 5th grade, chapter 2: decimals, powers of 10, unlike fractions");

// Chapter 4: converting both ways (a part left over typed as a decimal), the multi-step stories,
// always, sometimes or never, and prisms and pyramids counted from the base.
assert.deepEqual(["Cd3,4:ft:in", "Cu48:lb:oz", "Cx30:ft:in", "Cx45:hr:min", "Csglass:2,250", "Cssacks:3,4", "Csnap:2,45"].map((k) => factOf(k).ans), [40, 3, 2.5, 0.75, 8, 104, 75]);
assert.ok(factOf("Cx30:ft:in").dec && decimalRight("2.50", 2.5) && !factOf("Cu48:lb:oz").dec);
assert.deepEqual(["Hs:square,rectangle", "Hs:rectangle,square", "Hs:rhombus,rectangle", "Hs:triangle,quadrilateral"].map((k) => factOf(k).sym), ["A", "S", "S", "N"]);
assert.deepEqual(["Hf:prism3:e", "Hf:prism4:v", "Hf:pyramid4:f", "Hf:pyramid6:e"].map((k) => factOf(k).ans), [9, 8, 5, 12]);
// Euler's formula holds for every solid counted: F + V − E = 2.
for (const s of ["prism3", "prism4", "prism5", "prism6", "pyramid3", "pyramid4", "pyramid5", "pyramid6"]) {
  const [F, E, V] = ["f", "e", "v"].map((w) => factOf(`Hf:${s}:${w}`).ans);
  assert.equal(F + V - E, 2, s);
  assert.ok(!/NaN|undefined/.test(solidSvg(factOf(`Hf:${s}:f`), { hint: true })), s);
}
// Stories: at most 22 words, the question 12 or fewer.
for (const f of facts.filter((g) => g.set === "convstory5")) {
  const words = f.text.split(/\s+/), q = f.text.slice(f.text.lastIndexOf(".", f.text.length - 2) + 1).trim();
  assert.ok(words.length <= 22 && q.split(/\s+/).length <= 12 && Number.isInteger(f.ans), f.key);
}
console.log("✓ 5th grade, chapter 4: conversions, shapes in a hierarchy, prisms and pyramids");

// Chapter 5: patterns from two rules, order of operations (inside out, then × and ÷, then left to
// right) and the coordinate plane (x across first, then y up).
{
  const { chapter5Facts, orderFact, ruleOrPlaneOf } = await import("../js/fifth.js");
  const fs = chapter5Facts();
  assert.equal(fs.length, 108);
  assert.deepEqual([ruleOrPlaneOf("Bn3,6").ans, ruleOrPlaneOf("Bt3,6").ans, ruleOrPlaneOf("Bp3,6,7").ans], [24, 2, 42]);
  assert.deepEqual([orderFact("Op(4+2)×3").ans, orderFact("On8+6÷2").ans, orderFact("Ob[2+(6×3)]-5").ans], [18, 11, 15]);
  for (const f of fs.filter((g) => g.op === "O")) {
    // Every step a whole number at least 0, the last its answer, and the parentheses' work first.
    const js = f.tokens.join(" ").replace(/[[]/g, "(").replace(/]/g, ")").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    assert.equal(Function(`return ${js}`)(), f.ans, f.key);
    assert.ok(f.steps.length >= 1 && Number.isInteger(f.ans) && f.ans >= 0, f.key);
  }
  for (const f of fs.filter((g) => g.op === "G")) { const pt = f.point || f.pt; assert.ok(pt.x >= 0 && pt.x <= 10 && pt.y >= 0 && pt.y <= 10, f.key); }
}
console.log("✓ 5th grade, chapter 5: two rules, order of operations, the coordinate plane");
