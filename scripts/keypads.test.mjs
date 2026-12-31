// The Pyramid's new ways to answer (js/keypads.js): the . key, fractions typed whole, three keys
// and the coordinate plane.
import assert from "node:assert/strict";
import { typeDecimal, decimalOf, decimalRight, DEC_KEYS, fracRight, fracOf, fracSlotNames, KEY3, keys3, key3Of, snapPoint, gridXY, gridSvg, pointRight, GRID_BOX } from "../js/keypads.js";

const typed = (keys) => keys.reduce((s, k) => typeDecimal(s, k), "");
// The . key: one point, a leading point gets its 0, to the thousandths, no leading zeros.
assert.equal(typed([..."4.25"]), "4.25");
assert.equal(typed([".", "5"]), "0.5", "a leading point gets its 0");
assert.equal(typed([..."1.2.3"]), "1.23", "one point at most");
assert.equal(typed([..."0.1234"]), "0.123", "to the thousandths");
assert.equal(typed([..."07"]), "7", "no leading zeros");
assert.equal(typed([..."0.07"]), "0.07");
assert.equal(typed([..."123456789"]), "12345678", "eight digits at most");
assert.equal(typed([..."4.2", "del", "del"]), "4");
assert.equal(typed([".", "del"]), "", "a lone 0. goes in one delete");
assert.equal(typeDecimal("4", "x"), "4");
assert.deepEqual(DEC_KEYS.filter((k) => /^\d$/.test(k)).length, 10);
assert.ok(DEC_KEYS.includes(".") && DEC_KEYS.includes("del") && DEC_KEYS.at(-1) === "go");
assert.equal(decimalOf(""), null); assert.equal(decimalOf("."), null); assert.equal(decimalOf("3."), 3); assert.equal(decimalOf("0.305"), 0.305);
assert.ok(decimalRight("0.5", 0.5) && decimalRight("0.50", 0.5) && decimalRight("4.680", 4.68), "the same number is right, trailing zeros too");
assert.ok(decimalRight("0.3", 0.1 + 0.2), "float sums compare by value");
assert.ok(!decimalRight("0.05", 0.5) && !decimalRight("", 0) && !decimalRight(".", 0));

// Fractions typed whole: any equivalent is right, unless simplest; a mixed number's part under 1.
assert.deepEqual(fracSlotNames({ n: 1, d: 2 }), ["Top", "Bottom"]);
assert.deepEqual(fracSlotNames({ w: 2, n: 1, d: 2 }), ["Whole", "Top", "Bottom"]);
assert.equal(fracOf(["3", ""], false), null);
assert.ok(fracRight(["3", "4"], { n: 3, d: 4 }));
assert.ok(fracRight(["6", "8"], { n: 3, d: 4 }), "an equivalent fraction is right");
assert.ok(!fracRight(["6", "8"], { n: 3, d: 4 }, { simplest: true }), "unless simplest is asked");
assert.ok(!fracRight(["3", "5"], { n: 3, d: 4 }) && !fracRight(["3", "0"], { n: 3, d: 4 }), "a different amount, or a bottom of 0, is wrong");
assert.ok(fracRight(["7", "4"], { n: 7, d: 4 }), "an improper fraction");
assert.ok(fracRight(["2", "2", "4"], { w: 2, n: 1, d: 2 }), "a mixed number, its part equivalent");
assert.ok(!fracRight(["1", "6", "4"], { w: 2, n: 1, d: 2 }), "a mixed number's fraction part is less than 1");
assert.ok(!fracRight(["2", "1", "3"], { w: 2, n: 1, d: 2 }));
assert.ok(fracRight(["0", "1"], { n: 0, d: 5 }), "0 over anything is 0");

// Three keys: each set's three, its keyboard letters (= for Same).
for (const [set, ks] of Object.entries(KEY3)) {
  assert.equal(ks.length, 3, set); assert.equal(new Set(ks.map((k) => k[0])).size, 3, set);
  for (const [id, word, mark, tone] of ks) { assert.ok(word && mark && tone && id.length === 1, set); assert.equal(key3Of(set, id.toLowerCase()), id); }
}
assert.equal(key3Of("BSE", "="), "E"); assert.equal(key3Of("BSE", "x"), null); assert.equal(key3Of("ASN", "s"), "S");
assert.deepEqual(keys3("nope"), []);

// The coordinate plane: a tap snaps to the nearest point, on the plane; drawn with no NaN.
for (const n of [5, 8, 10]) {
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) {
    const [px, py] = gridXY(n, x, y);
    assert.deepEqual(snapPoint(n, px + 3, py - 3), { x, y }, `${n}: (${x}, ${y})`);
    assert.ok(px > 0 && px < GRID_BOX && py > 0 && py < GRID_BOX);
  }
  assert.deepEqual(snapPoint(n, -2, GRID_BOX + 2), { x: 0, y: 0 }, "a tap just off the plane comes onto it");
  assert.equal(snapPoint(n, -400, 0), null, "a tap well off it is nothing");
  const s = gridSvg(n, { point: { x: 2, y: 3 }, answer: { x: 3, y: 2 } });
  assert.ok(s.startsWith("<svg") && !/NaN|undefined/.test(s) && s.includes("#7fdc8a") && s.includes("#ff5a4e"));
}
assert.ok(pointRight({ x: 3, y: 2 }, { x: 3, y: 2 }) && !pointRight({ x: 2, y: 3 }, { x: 3, y: 2 }) && !pointRight(null, { x: 0, y: 0 }));
assert.ok(!gridSvg(10).includes("<circle"), "nothing placed, no dot");
console.log("✓ keypads");
