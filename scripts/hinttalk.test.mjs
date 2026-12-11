// Spoken hints (lines.js hintTalk): every K and 1st grade fact's hint, and each with a number
// hidden, has a short spoken strategy line that's recorded and never says a number, so it can't
// give the answer away.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hintFor } from "../js/hints.js";
import { pool, factOf } from "../js/learn.js";
import { missingOf, canHide } from "../js/missing.js";
import { hintTalk, HINT_TALK, HINT_TALK_BANDS, spokenLines, GROUPS, ALWAYS } from "../js/lines.js";

const NUMBER_WORDS = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/i;
const WORD_OF = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

// Each line: short enough for a pre-reader, no digits, recorded in the "hints" sprite.
const lines = spokenLines();
for (const [k, t] of Object.entries(HINT_TALK)) {
  assert.ok(t.split(/\s+/).length <= 12, `${k}: too long to say to a kindergartner: ${t}`);
  assert.ok(!/\d/.test(t), `${k}: a spoken hint says no number: ${t}`);
  const l = lines.find((x) => x.kind === "p" && x.text === t);
  assert.ok(l && /^hints(\.\d+)?$/.test(l.file) && l.group === "Hints", `${k} is recorded in the hints sprite`);
}
assert.ok(GROUPS.includes("Hints") && ALWAYS.includes("hints"), "the listen check has them, and they're always loaded");

const used = new Set();
// The answer isn't said: a line names a number only as a word the strategy needs (ten, five,
// two, four), never the answer itself.
const check = (key, f) => {
  const h = hintFor(f, false), t = hintTalk(f, h);
  assert.ok(t, `${key}: no spoken hint for "${h.say}"`);
  used.add(t);
  // (A drawing, cut or drawn hands, has nothing typed: "Halves are two equal parts" is the how.)
  if (typeof f.ans === "number" && f.ans <= 20 && !/^(◇(cut|draw)|⌚d)/.test(key) && NUMBER_WORDS.test(t)) {
    assert.ok(!new RegExp(`\\b${WORD_OF[f.ans]}\\b`, "i").test(t), `${key}: "${t}" says the answer, ${f.ans}`);
  }
};
for (const band of HINT_TALK_BANDS) {
  for (const p of pool(band)) {
    const f = factOf(p.key, () => 0.9);
    check(p.key, f);
    // Quizard and the reviews hide a number in K and 1st grade's sums and differences.
    if ((band === "kinder" || band === "first") && !f.blank && canHide(f) && (f.op === "+" || f.op === "-")) {
      for (const b of ["x", "y"]) check(`${p.key} (${b} hidden)`, missingOf(f, b));
    }
  }
}
for (const [k, t] of Object.entries(HINT_TALK)) assert.ok(used.has(t), `HINT_TALK.${k} is never said`);

// The strategy lines match the classroom's strategies.
const talk = (f) => hintTalk(f, hintFor(f, false));
assert.equal(talk({ op: "+", x: 8, y: 5, ans: 13 }), HINT_TALK.make10);
assert.equal(talk({ op: "-", x: 13, y: 4, ans: 9 }), HINT_TALK.backTo10);
assert.equal(talk({ op: "-", x: 12, y: 8, ans: 4 }), HINT_TALK.thinkAdd);
assert.equal(talk({ op: "+", x: 7, y: 7, ans: 14 }), HINT_TALK.doubles);
assert.equal(talk({ op: "+", x: 6, y: 7, ans: 13 }), HINT_TALK.nearDouble);
// Kinds with no line stay silent (older players read): × and 4th grade's.
assert.equal(talk({ op: "×", x: 6, y: 7, ans: 42 }), null);
assert.equal(hintTalk(null, null), null);

// The game says it as the hint opens, cutting off what was being said, while the problem's up.
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const open = app.slice(app.indexOf("function openHint"), app.indexOf("function fitHint"));
assert.ok(/if \(hintTalk\(f, h\)\) say\("p", hintTalk\(f, h\), true, \(\) => G\.cur === cur\);/.test(open), "openHint says the strategy");
console.log("hinttalk: ok");
