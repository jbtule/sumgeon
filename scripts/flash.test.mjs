// The dot flash (K, K.NS.B.8): facts and keys, the strand's levels, Pipsqueak, the drawing
// (shown, hidden, grouped), hints that never give the count early, and the voice.
import assert from "node:assert/strict";
import { flashFacts, flashFactOf, flashSvg, flashHint, FLASH_LEVELS, FLASH_DOTS_MS, spokenFlashAnswer, COUNT_LEVELS, isCount, countedTo, FLASH_ASKS, COUNT_ASKS, nextAsk, spokenFlash } from "../js/flash.js";
import { BANDS, pool, factOf } from "../js/learn.js";
import { asks, flashOf, isDice } from "../js/traits.js";
import { MON } from "../js/monsters.js";
import { WINGS, bandOf } from "../js/wings.js";
import { hintFor } from "../js/hints.js";
import { spokenProblem, spokenFact } from "../js/problems.js";
import { PHRASE, spokenLines, DICE_ASKS } from "../js/lines.js";

// (Counting a set, Pipsqueak's "How many?", is checked at the end.)
const fs = flashFacts().filter((f) => !f.count), counts = flashFacts().filter((f) => f.count);
assert.equal(fs.length, 22);
assert.equal(new Set(fs.map((f) => f.key)).size, fs.length);
for (const f of fs) {
  // 1 to 5 dots, the groups adding up to the count, and the key round-trips.
  assert.ok(f.ans >= 1 && f.ans <= 5 && f.groups.reduce((t, n) => t + n, 0) === f.ans, f.key);
  assert.deepEqual(factOf(f.key), f);
  assert.equal(f.op, "⁙");
  // Every group is smaller than the count (so the hint never says it), except a lone dot.
  assert.ok(f.ans === 1 || f.groups.every((n) => n < f.ans), f.key);
}
assert.deepEqual(["⁙d4", "⁙f3", "⁙o3,2", "⁙s2,2,1"].map((k) => [flashFactOf(k).ans, flashFactOf(k).groups]), [[4, [2, 2]], [3, [2, 1]], [5, [3, 2]], [5, [2, 2, 1]]]);
assert.ok(FLASH_DOTS_MS >= 1000 && FLASH_DOTS_MS <= 2000, "a brief look");
// Dice and five-frames to 3, then to 5, then any way.
assert.ok(FLASH_LEVELS[0].keys.every((k) => /^⁙[df]/.test(k) && flashFactOf(k).ans <= 3));
assert.ok(FLASH_LEVELS[1].keys.every((k) => /^⁙[df]/.test(k) && flashFactOf(k).ans > 3));
assert.ok(FLASH_LEVELS[2].keys.every((k) => /^⁙[os]/.test(k)));
console.log("✓ dot flash: facts and keys");

// Pipsqueak's strand in the Cellar: the flash, then his dice sums (the band's keys, within 10).
const cellar = WINGS.find((w) => w.id === "cellar"), mon = (n) => MON.find((m) => m.n === n);
assert.equal(bandOf(cellar, mon("Pipsqueak")), "flashK");
const B = BANDS.flashK;
assert.ok(B.strand);
assert.deepEqual(B.levels.map((l) => l.name), ["How many dots? To 3", "How many dots? To 5", "Dots any way", "How many? To 10", "Dice sums", "How many? To 20"]);
const p = pool("flashK"), sums = p.filter((f) => f.level === 4);
assert.equal(p.filter((f) => f.op === "⁙").length, 22 + 25);
assert.ok(sums.length === 19 && sums.every((f) => isDice(f.op, f.key) && f.ans <= 10), "dice sums within 10");
assert.ok(sums.every((f) => pool("kinder").some((k) => k.key === f.key)), "the same keys as the band's");
assert.ok(p.every((f) => asks(mon("Pipsqueak"))(f.op, f.key)), "Pipsqueak asks all of it");
for (const n of ["Plusquito", "Minustaur", "Chompers", "Make-Ten Golem", "Quizard", "Trollar"]) assert.ok(!asks(mon(n))("⁙", "⁙d4"), n);
// A flash fact isn't a dice sum: it stays dots, not two dice.
assert.equal(flashOf(mon("Pipsqueak"), factOf("⁙d4")), null);
assert.ok(flashOf(mon("Pipsqueak"), factOf("+3,5", () => 0)).dice);
// Not the Cellar's band: no one's open levels change.
assert.ok(!pool("kinder").some((f) => f.op === "⁙"));
console.log("✓ dot flash: Pipsqueak's strand");

// The drawing: the dots, then face down (no dots at all), then grouped by color.
for (const f of fs) {
  const shown = flashSvg(f), hidden = flashSvg(f, { hidden: true }), grouped = flashSvg(f, { hint: true });
  const dots = (s) => (s.match(/<circle /g) || []).length;
  assert.equal(dots(shown), f.ans, f.key);
  assert.equal(dots(hidden), 0, f.key);
  assert.ok(dots(grouped) >= f.ans, f.key);
  // Nothing in the drawing or its label says the count.
  for (const s of [shown, hidden, grouped]) assert.ok(!/\d/.test((s.match(/aria-label="([^"]*)"/) || [])[1]) && !new RegExp(`>${f.ans}<`).test(s), f.key);
  // Grouped, each group its own color.
  const colors = new Set([...grouped.matchAll(/<circle [^>]*fill="(#[0-9a-f]+)"/g)].map((m) => m[1]));
  assert.equal(colors.size, f.kind === "o" ? 2 : f.groups.length, f.key);
}
console.log("✓ dot flash: the drawing");

// Hints: the groups, never the count, before answering; the count after.
for (const f of fs) {
  const b = hintFor(f, false), w = hintFor(f, true);
  assert.ok(b.model.startsWith("<svg") && b.grownups, f.key);
  assert.ok(!new RegExp(`\\b${f.ans}\\b`).test(b.say) && b.say.endsWith("?"), `${f.key}: ${b.say}`);
  assert.ok(new RegExp(`\\b${f.ans}\\b`).test(w.say), `${f.key}: ${w.say}`);
}
assert.equal(flashHint(flashFactOf("⁙d4"), false).say, "2 and 2 make ?");
assert.equal(flashHint(flashFactOf("⁙d4"), true).say, "2 and 2 make 4.");
assert.equal(flashHint(flashFactOf("⁙d1"), false).say, "Touch the dot. How many?");
console.log("✓ dot flash: hints");

// The voice: "How many dots?" (the first time, "Look quick! How many dots?"), and the groups after a miss.
assert.equal(spokenProblem(flashFactOf("⁙f3")), "How many dots?");
assert.equal(PHRASE.flashHow, "Look quick! How many dots?");
assert.equal(spokenFact(flashFactOf("⁙d4")), "Two and two make four.");
assert.equal(spokenFlashAnswer(flashFactOf("⁙d1")), "One dot.");
assert.equal(spokenFact(flashFactOf("⁙s2,2,1")), "Two and two and one make five.");
const lines = spokenLines(), said = (t) => lines.some((l) => l.text === t);
assert.ok(said("How many dots?") && said(PHRASE.flashHow) && fs.every((f) => said(spokenFact(f))));
assert.ok(lines.filter((l) => l.group === "Dot flash").length === FLASH_ASKS.length + COUNT_ASKS.length + new Set(fs.concat(counts).map(spokenFact)).size);
// The question is said in a few short ways, every one recorded, picked so two in a row never match.
for (const t of FLASH_ASKS.concat(COUNT_ASKS, DICE_ASKS)) { assert.ok(said(t), t); assert.ok(t.split(/\s+/).length <= 6, t); }
assert.equal(new Set(FLASH_ASKS).size, FLASH_ASKS.length);
assert.equal(spokenFlash({ ...flashFactOf("⁙f3"), way: 2 }), FLASH_ASKS[2]);
assert.equal(spokenFlash({ ...flashFactOf("⁙t7"), way: 1 }), COUNT_ASKS[1]);
{
  let last = null, r = 1;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, hit = new Set();
  for (let k = 0; k < 500; k++) { const i = nextAsk(FLASH_ASKS.length, last, rnd); assert.ok(i >= 0 && i < FLASH_ASKS.length && i !== last); hit.add(i); last = i; }
  assert.equal(hit.size, FLASH_ASKS.length);
}
console.log("✓ dot flash: spoken, in varied ways");

// Counting a set (K.NS.B: Pipsqueak's "How many?"): 6 to 10 on a ten-frame, in a row and
// scattered, then 11 to 20 on two ten-frames. Not a flash: the counters stay up.
assert.equal(counts.length, 25);
assert.deepEqual(COUNT_LEVELS.map((l) => l.keys.length), [15, 10]);
for (const f of counts) {
  assert.ok(isCount(f) && f.count && f.op === "⁙", f.key);
  assert.deepEqual(factOf(f.key), f);
  assert.ok(f.ans >= 6 && f.ans <= 20 && f.ans === f.n, f.key);
  assert.ok(f.kind === "t" || f.ans <= 10, `${f.key}: a row or scattered to 10`);
  // A teen is 10 and some more; the rest one group.
  assert.deepEqual(f.groups, f.ans > 10 ? [10, f.ans - 10] : [f.ans], f.key);
  assert.ok(p.some((x) => x.key === f.key) && asks(mon("Pipsqueak"))(f.op, f.key), f.key);
  // The drawing: one gold counter for each, and nothing says the count before answering; worked,
  // every counter numbered.
  const plain = flashSvg(f), hinted = flashSvg(f, { hint: true }), worked = flashSvg(f, { hint: true, worked: true });
  const counters = (s) => (s.match(/<circle [^>]*fill="#ffc93c"/g) || []).length;
  assert.equal(counters(plain), f.ans, f.key);
  assert.equal(counters(hinted), f.ans, f.key);
  for (const s of [plain, hinted]) {
    const texts = [...s.matchAll(/>(\d+)</g)].map((m) => Number(m[1]));
    assert.ok(!texts.includes(f.ans) && !/\d/.test((s.match(/aria-label="([^"]*)"/) || [])[1]), `${f.key}: ${texts}`);
  }
  assert.ok(new RegExp(`>${f.ans}<`).test(worked), `${f.key}: worked, counted to the end`);
  if (f.kind !== "t") assert.equal([...hinted.matchAll(/>(\d+)</g)].length, countedTo(f), `${f.key}: counted partway`);
  // Hints: before, a question with no count (and no "10" for a full frame of 10); after, the count.
  const b = hintFor(f, false), w = hintFor(f, true);
  assert.ok(b.say.endsWith("?") && !new RegExp(`\\b${f.ans}\\b`).test(b.say), `${f.key}: ${b.say}`);
  assert.ok(new RegExp(`\\b${f.ans}\\b`).test(w.say), `${f.key}: ${w.say}`);
  // The voice: "How many?", and the count after a miss ("Ten and four make fourteen.").
  assert.equal(spokenProblem(f), "How many?");
  assert.ok(said(spokenFact(f)), f.key);
}
assert.equal(flashHint(flashFactOf("⁙t14"), false).say, "A full frame is 10. Count on from 10. 10 and how many more?");
assert.equal(flashHint(flashFactOf("⁙t10"), false).say, "The top row is 5. Count on from 5. How many?");
assert.equal(flashHint(flashFactOf("⁙r8"), false).say, "Touch each one and count: 1, 2, 3, 4, … How many?");
assert.equal(spokenFact(flashFactOf("⁙t14")), "Ten and four make fourteen.");
assert.equal(spokenFact(flashFactOf("⁙x7")), "Seven dots.");
assert.ok(said("How many?"));
console.log("✓ counting a set");
