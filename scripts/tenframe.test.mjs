// The ten-frame pad (tenframe.js, learn.js tenFrameable): which problems get it, the counters'
// colors for two and three numbers, filling in order, taking back from the end of a color group,
// no count anywhere, and its phrase.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BANDS, pool, factOf, tenFrameable, scratchable } from "../js/learn.js";
import { missingOf } from "../js/missing.js";
import * as TF from "../js/tenframe.js";
import { PHRASE, spokenLines } from "../js/lines.js";

// Which facts.
for (const k of ["□+7,3", "□+1,9", "□+10,4", "+10,4", "+5,9", "+8,7", "+8,8", "+6,6", "+7,8", "+9,9", "+4,6", "□+8,5", "Σ4,6,3", "Σ1,9,2", "-13,4", "-11,2", "-14,5"])
  assert.ok(tenFrameable(k), `${k} gets the ten frames`);
for (const k of ["□+4,2", "+3,4", "+2,2", "+13,4", "+15,27", "-15,3", "-14,10", "-16,8", "-12,8", "-17,15", "-7,3", "×3,4", "Σ23,14,31", "Σ23,14,31,12", "M4,7", "+0,10", "□-13,5", "⁙d4"])
  assert.ok(!tenFrameable(k), `${k} doesn't`);
// Turned around and with a number hidden (Quizard), the same.
assert.ok(tenFrameable(missingOf(factOf("+5,9"), "x")) && tenFrameable(missingOf(factOf("+5,9"), "y")));
assert.ok(!tenFrameable(missingOf(factOf("-13,4"), "y")), "a take-away with a number hidden isn't filled up");
// Pipsqueak's dice are counted by sight.
assert.ok(!tenFrameable({ ...factOf("+4,6"), dice: true }));
// Never both pads: the chalkboard's written work and the ten frames don't overlap.
for (const b of Object.keys(BANDS)) for (const f of pool(b)) assert.ok(!(tenFrameable(f.key) && scratchable(f.key, b)), `${b}: ${f.key} both`);
// The Cellar and the Hall have them, the Tower none.
const count = (b) => pool(b).filter((f) => tenFrameable(f.key)).length;
assert.ok(count("kinder") > 15, `kinder: ${count("kinder")}`);
assert.ok(count("first") > 30, `first: ${count("first")}`);
assert.equal(count("third"), 0);
// Every ten-frame problem fits on the two frames, and its numbers make sense as groups.
for (const b of ["kinder", "first"]) for (const f of pool(b)) {
  if (!tenFrameable(f.key)) continue;
  const p = factOf(f.key), g = TF.groupsOf(p).filter(Number.isFinite);
  assert.ok(g.reduce((a, n) => a + n, 0) <= TF.SQUARES, f.key);
}

// Two numbers: 9 + 5 is 9 gold, then 5 coral, in reading order, the first frame first.
const p95 = { op: "+", x: 9, y: 5, ans: 14 };
assert.deepEqual(TF.groupsOf(p95), [9, 5]);
let s = TF.fresh(TF.groupsOf(p95));
assert.deepEqual(TF.cells(s), Array(20).fill(-1), "starts empty");
// A tap anywhere empty fills the next square in order.
assert.equal(TF.tap(s, 17), "fill");
assert.deepEqual(TF.cells(s).slice(0, 2), [0, -1]);
for (let i = 1; i < 14; i++) TF.tap(s, 19);
assert.deepEqual(TF.cells(s), [...Array(9).fill(0), ...Array(5).fill(1), ...Array(6).fill(-1)], "9 gold, 5 coral");
// More than the numbers: the last color carries on.
TF.tap(s, 19);
assert.equal(TF.cells(s)[14], 1);
// Taking back: a tap on a counter takes one from the end of its color group; the later ones slide
// back so the counters stay together.
assert.equal(TF.tap(s, 14), "take");
assert.equal(TF.cells(s)[14], -1);
assert.equal(TF.tap(s, 2), "take");
assert.deepEqual(TF.cells(s), [...Array(8).fill(0), ...Array(5).fill(1), ...Array(7).fill(-1)], "one gold gone, coral slid back");
// The next counter fills the gold group back up first.
TF.tap(s, 19);
assert.deepEqual(TF.cells(s), [...Array(9).fill(0), ...Array(5).fill(1), ...Array(6).fill(-1)]);
// Clear empties both frames.
TF.clear(s);
assert.equal(TF.total(s), 0);
// Full: no more room.
s = TF.fresh([10, 10]);
for (let i = 0; i < 20; i++) assert.equal(TF.tap(s, 19), "fill");
assert.equal(TF.total(s), 20);
assert.equal(TF.cells(s)[19], 1);
TF.tap(s, 19); assert.equal(TF.total(s), 19, "a tap on a counter still takes it back when full");
TF.tap(s, 19); assert.equal(TF.total(s), 20, "and an empty one fills it again");

// Three numbers: gold, coral, teal.
const p3 = factOf("Σ4,6,3");
assert.deepEqual(TF.groupsOf(p3), [4, 6, 3]);
s = TF.fresh(TF.groupsOf(p3));
for (let i = 0; i < 13; i++) TF.tap(s, 19);
assert.deepEqual(TF.cells(s).slice(0, 13), [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2]);
// Taking a coral back: teal slides back.
TF.tap(s, 5);
assert.deepEqual(TF.cells(s).slice(0, 13), [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, -1]);

// A hidden addend: 7 + □ = 10 is 7 gold, then coral on to the rest.
const pm = factOf("□+7,3");
assert.deepEqual(TF.groupsOf(pm), [7, Infinity]);
s = TF.fresh(TF.groupsOf(pm));
for (let i = 0; i < 10; i++) TF.tap(s, 19);
assert.deepEqual(TF.cells(s).slice(0, 10), [0, 0, 0, 0, 0, 0, 0, 1, 1, 1]);
// □ + 4 = 14 (Quizard): the 4 shown first.
assert.deepEqual(TF.groupsOf(missingOf({ op: "+", x: 10, y: 4, ans: 14, q: "10 + 4", key: "+4,10" }, "x")).slice(0, 1), [4]);
// Back to 10: 13 − 4 fills 13, then four taps take them away from the end.
s = TF.fresh(TF.groupsOf(factOf("-13,4")));
assert.deepEqual(s.groups, [13]);
for (let i = 0; i < 13; i++) TF.tap(s, 19);
for (let i = 0; i < 4; i++) TF.tap(s, 0);
assert.deepEqual(TF.cells(s), [...Array(9).fill(0), ...Array(11).fill(-1)]);

// No count anywhere: the squares' names say only where and what color, never a number of counters.
s = TF.fresh([9, 5]);
for (let i = 0; i < 14; i++) TF.tap(s, 19);
assert.equal(TF.squareLabel(s, 2), "Square 3 of the first frame, gold counter");
assert.equal(TF.squareLabel(s, 19), "Square 10 of the second frame, empty");
for (let i = 0; i < 20; i++) assert.ok(!/\b(14|total|in all|you have)\b/i.test(TF.squareLabel(s, i)), TF.squareLabel(s, i));
// The pad's markup and code in app.js show no total either.
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pad = html.slice(html.indexOf('id="tenPad"'), html.indexOf("</div></div>", html.indexOf('id="tenPad"')));
assert.ok(pad.length > 0 && !/\d/.test(pad.replace(/id="[^"]*"/g, "")), "no numbers in the pad's markup");
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const code = app.slice(app.indexOf("function framesOpen"), app.indexOf("$(\"tfClose\")"));
assert.ok(!/TF\.total\(scratch\.tf\)\s*[^-;]*(textContent|innerHTML|say\()/.test(code), "the pad never writes or says its total");
assert.ok(!/textContent|setMsg|say\(/.test(code), "the pad writes no text and says nothing");

// The phrase: recorded (a spoken line), short, in the explanations' sprite.
assert.equal(PHRASE.tenFrameHow, "Tap the pencil to use ten frames!");
assert.ok(PHRASE.tenFrameHow.split(/\s+/).length <= 12);
assert.ok(spokenLines().some((l) => l.text === PHRASE.tenFrameHow), "tenFrameHow is a spoken (recorded) line");

console.log("tenframe ok");
