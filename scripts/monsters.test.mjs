// Monster art and data: every monster draws, and the roster matches the rules in CLAUDE.md.
import assert from "node:assert/strict";
import { MON, NEW_MON, RETIRED, ANCHOR, LOOKS, svg, allLooks, BOSS_FORMS, bossForm, goldify, GOLDS, DK } from "../js/monsters.js";
import { WINGS } from "../js/wings.js";
import { TRAITS, traitOf } from "../js/traits.js";
import { spokenLines, monsterName, monsterCleared, monsterWon } from "../js/lines.js";

assert.equal(new Set(MON.map((m) => m.n)).size, MON.length, "every monster has its own name");
assert.deepEqual(MON.filter((m) => m.boss).map((m) => m.n).sort(), ["Judo Judy", "Make-Ten Golem", "Shoutandcomma", "Sigma Rex", "The Centipede", "The Denominator"], "one boss per Wing");
for (const m of MON) {
  assert.ok(["+", "-", "×", "÷", "¢", "○", "=", "Σ", "▦", "/", "⌚", "…", "◇", "R", "▥", "ℓ", "mix"].includes(m.op), m.n);
  assert.ok(m.hits >= 3 && m.quip && m.c, m.n);
  const s = svg(m);
  assert.ok(s.startsWith("<svg") && s.endsWith("</svg>"), m.n);
  assert.ok(s.includes(`aria-label="${m.n}"`), m.n);
  assert.ok(!/<text\b/.test(s), `${m.n} uses shapes, not fonts`);
}
// The new monsters, drawn but not in the game yet: the same checks, numbers that are numbers,
// and anchors so looks can dress them later.
const KIT = ["crown", "bow", "lashes", "blush", "mustache", "glasses", "monocle", "sunglasses", "eyepatch", "bandana", "tophat", "nightcap", "headband", "lids", "spiral", "sparkles", "scarf", "bowtie", "medal", "eyeblack", "visor", "antenna", "skyline", "mini"];
assert.equal(new Set([...MON, ...NEW_MON].map((m) => m.n)).size, MON.length + NEW_MON.length, "new monsters have their own names");
for (const m of NEW_MON) {
  assert.ok(m.sym && m.stratum && m.trait && m.trait.icon && m.trait.name && m.trait.text, m.n);
  assert.ok(m.hits >= 3 && m.quip && /^#[0-9a-f]{6}$/.test(m.c), m.n);
  const s = svg(m);
  assert.ok(s.startsWith("<svg") && s.endsWith("</svg>") && s.includes(`aria-label="${m.n}"`), m.n);
  assert.ok(!/<text\b/.test(s), `${m.n} uses shapes, not fonts`);
  assert.ok(!/NaN|undefined/.test(s), `${m.n} draws with real numbers`);
  const a = ANCHOR[m.n];
  assert.ok(a && a.eyes.length && a.mouth && a.top && a.neck && a.ground, `${m.n} has anchors for looks`);
  assert.ok(!/NaN|undefined/.test(svg({ ...m, base: m.n, look: KIT })), `${m.n} can wear every look`);
}
assert.equal(new Set(NEW_MON.map((m) => m.c)).size, NEW_MON.length, "each new monster has its own color");
// Judo Judy, the Balance Hall's boss: drawn with real numbers, anchored, a boss with no looks.
const judy = MON.find((m) => m.n === "Judo Judy");
assert.ok(judy && judy.boss && judy.op === "+" && judy.sym === "⇄", "Judo Judy is a boss of turnarounds");
assert.ok(!/NaN|undefined/.test(svg(judy)), "Judo Judy draws with real numbers");
const ja = ANCHOR["Judo Judy"];
assert.ok(ja && ja.eyes.length === 2 && ja.mouth && ja.top && ja.neck && ja.ground, "Judo Judy has anchors");
assert.ok(!LOOKS["Judo Judy"], "bosses have no looks");
assert.ok(!/\b(she|her|hers|he|him|his)\b/i.test(judy.quip), "Judo Judy's lines use the name, never a pronoun");
// The six new monsters in the game (M5 step 3): in MON with a symbol, a stratum for the gallery,
// anchors and four looks each; batch 1's two (time and patterns), and Polly-Gon (shapes). NEW_MON
// holds the next ones drawn, for the prototype page: Rulerpillar (measuring length). Batch 3's
// Graphzilla (charts) is in the game.
const SIX = ["Pipsqueak", "Doublet", "Triceraplus", "Margot-Rythm", "Squaresquatch", "Halfling", "Tick-Tockus", "Slimelipsis", "Polly-Gon", "Quarterjack", "Dotty", "Boomainder", "Graphzilla", "Rulerpillar"];
// NEW_MON now holds the Parenthesis Pyramid's (5th grade, DESIGN.md §4.7) drawn ahead of the game:
// Parenthesaurus (chapter 5). Its boss, Shoutandcomma, is in the game.
const PYRAMID = ["Parenthesaurus"];
assert.deepEqual(NEW_MON.map((m) => m.n), PYRAMID, "NEW_MON is the Pyramid's monsters, drawn ahead of the game");
{
  const sc = MON.find((m) => m.n === "Shoutandcomma");
  assert.ok(sc && sc.boss && sc.stratum === "pyramid" && !LOOKS[sc.n], "Shoutandcomma, the Pyramid's boss, is in the game, with no looks");
  assert.ok(!/\b(she|her|hers|he|him|his|its|they|their)\b/i.test(sc.quip), "Shoutandcomma's beaten line uses no pronoun");
}
for (const m of NEW_MON) {
  assert.equal(m.stratum, "pyramid", `${m.n} is the Pyramid's`);
  assert.ok(!/\b(she|her|hers|he|him|his|its|they|their)\b/i.test(m.quip), `${m.n}'s beaten line uses no pronoun`);
  if (m.boss) { assert.ok(!LOOKS[m.n], `${m.n} is a boss, with no looks`); continue; }
  assert.equal(LOOKS[m.n].length, 4, `${m.n} has four looks`);
  for (const [name, kit, who] of LOOKS[m.n]) {
    assert.ok(name && kit.length && kit.every((k) => KIT.includes(k)) && [undefined, "he", "she"].includes(who), `${m.n}: ${name}`);
    const s = svg({ ...m, n: name, base: m.n, look: kit });
    assert.ok(!/NaN|undefined/.test(s) && !/<text\b/.test(s), `${name} draws`);
  }
}
for (const n of SIX) {
  const m = MON.find((x) => x.n === n);
  assert.ok(m && m.sym && m.stratum && !m.trait && !m.boss, `${n} is in the game, its trait in traits.js`);
  assert.equal(LOOKS[n].length, n === "Graphzilla" ? 5 : 4, `${n} has four looks (Graphzilla, the chart kaiju, five)`);
  for (const [name, kit, who] of LOOKS[n]) {
    assert.ok(name && kit.length && kit.every((k) => KIT.includes(k) || k === "metal") && [undefined, "he", "she"].includes(who), `${n}: ${name}`);
    const s = svg({ ...m, n: name, base: n, look: kit });
    assert.ok(!/NaN|undefined/.test(s) && !/<text\b/.test(s), `${name} draws`);
  }
  assert.ok(!/\b(she|her|hers|he|him|his|its|they|their)\b/i.test(m.quip), `${n}'s beaten line uses no pronoun`);
}
assert.equal(new Set(Object.values(LOOKS).flat().map((l) => l[0])).size, Object.values(LOOKS).flat().length, "every look has its own name");
// Tick-Tockus is the clock: it shows the time it's given (m.at), its hands where they belong,
// and its looks keep the face clear: only things on the case (the top, the bottom, all round).
{
  const tt = MON.find((m) => m.n === "Tick-Tockus");
  assert.ok(svg(tt).includes('class="clock"') === false && svg(tt).includes("rotate("), "the clock's hands are drawn");
  assert.notEqual(svg({ ...tt, at: { h: 3, m: 0 } }), svg({ ...tt, at: { h: 9, m: 45 } }), "it shows the time asked");
  const FACE = ["lashes", "blush", "mustache", "glasses", "monocle", "sunglasses", "eyepatch", "lids", "spiral", "headband"];
  for (const [name, kit] of LOOKS["Tick-Tockus"]) assert.ok(!kit.some((k) => FACE.includes(k)), `${name} keeps the clock's face clear`);
}
// Quarterjack is a football player whose jersey shows the problem's fraction (m.frac, monsters.js
// jerseyFrac), drawn from strokes, never text; ¼ with none. Its helmet is its hat, so its looks
// wear none.
{
  const { jerseyFrac } = await import("../js/monsters.js");
  const { fractionFact, fracCompareFact } = await import("../js/third.js");
  const { fracOpFact } = await import("../js/fourth.js");
  const qj = MON.find((m) => m.n === "Quarterjack");
  const plain = svg(qj), a = svg({ ...qj, frac: { n: 3, d: 8 } }), b = svg({ ...qj, frac: { n: 11, d: 12 } });
  assert.ok(plain !== a && a !== b && !/<text\b|NaN|undefined/.test(a + b), "the jersey shows the fraction it's given");
  assert.equal(svg({ ...qj, frac: { n: 1, d: 4 } }), plain, "with none, the jersey is ¼");
  assert.deepEqual(jerseyFrac(fractionFact(1, 2, 4)), { n: 1, d: 2 });
  assert.deepEqual(jerseyFrac(fractionFact(1, 1, 4)), { n: "□", d: 4 }, "1 = □/4 shows □/4");
  assert.deepEqual(jerseyFrac(fracOpFact("ƒ3/8+2/8")), { n: 3, d: 8 });
  assert.deepEqual(jerseyFrac(fracOpFact("ƒ2 1/8+3/8")), { n: 1, d: 8 });
  assert.deepEqual(jerseyFrac(fracOpFact("ƒ3×2/5")), { n: 2, d: 5 });
  assert.deepEqual(jerseyFrac(fracOpFact("ƒ5/8=1/8+2/8")), { n: 5, d: 8 });
  assert.deepEqual(jerseyFrac(fracCompareFact("2/3", "3/4")), { n: 2, d: 3 });
  assert.equal(jerseyFrac({ op: "+", x: 3, y: 4, ans: 7 }), null);
  assert.ok(!/<text\b/.test(svg({ ...qj, frac: { n: "□", d: 4 } })));
  const HATS = ["crown", "bow", "tophat", "nightcap", "bandana", "headband"];
  for (const [name, kit] of LOOKS.Quarterjack) assert.ok(!kit.some((k) => HATS.includes(k)), `${name} wears no hat over the helmet`);
}
// Retired monsters: out of every Wing, still drawable for the gallery.
assert.deepEqual(RETIRED.map((m) => m.n), ["The Unknown"]);
for (const m of RETIRED) {
  assert.ok(m.retired && !MON.some((x) => x.n === m.n), `${m.n} is out of the game`);
  assert.ok(!WINGS.some((w) => w.pool.includes(m.n) || w.boss === m.n || w.floors.includes(m.n)), `${m.n} is in no Wing`);
  const s = svg(m);
  assert.ok(s.startsWith("<svg") && s.endsWith("</svg>") && !/NaN|undefined/.test(s), m.n);
  assert.ok(m.trait && m.sym && m.stratum, `${m.n} keeps what the gallery shows`);
}
// Boss forms (DESIGN.md §14.2): every boss has a mega form (crowned, with a second trait) and a
// Legend form (in gold, with the same second trait), each drawing with real numbers and no text,
// with a name of its own, and its name, beaten and won lines recorded in the "bosses" sprite.
{
  const bosses = MON.filter((m) => m.boss), forms = bosses.flatMap((m) => ["mega", "legend"].map((f) => bossForm(m, f)));
  assert.deepEqual(Object.keys(BOSS_FORMS).sort(), [...bosses, ...NEW_MON.filter((m) => m.boss)].map((m) => m.n).sort(), "every boss has its forms (the Pyramid's, drawn ahead, too)");
  const all = [...MON, ...NEW_MON, ...RETIRED, ...allLooks(), ...forms].map((m) => m.n);
  assert.equal(new Set(all).size, all.length, "every form has its own name");
  const lines = new Map(spokenLines().map((l) => [l.kind + ":" + l.text, l]));
  for (const f of forms) {
    const boss = MON.find((m) => m.n === f.base);
    assert.ok(f && f.boss && ["mega", "legend"].includes(f.form) && f.n !== boss.n && f.quip, `${f.n} is a form of ${boss.n}`);
    const s = svg(f);
    assert.ok(s.startsWith("<svg") && s.endsWith("</svg>") && s.includes(`aria-label="${f.n}"`), f.n);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${f.n} draws with real numbers`);
    assert.ok(!/<text\b/.test(s), `${f.n} uses shapes, not fonts`);
    assert.ok(s.includes(DK), `${f.n} keeps its dark outlines`);
    assert.deepEqual(traitOf(f), traitOf(boss), `${f.n} keeps ${boss.n}'s trait`);
    if (f.form === "mega") {
      assert.ok(/^(Mega|The Mega)/.test(f.n), `${f.n} says it's the mega form`);
      const t = f.trait2;
      assert.ok(t && t.icon && t.name && t.text && t.name !== traitOf(boss).name, `${f.n} has a second trait`);
      // Another boss's trait keeps its icon; a new one has a name of its own.
      const same = Object.values(TRAITS).find((x) => x.name === t.name);
      assert.ok(!same || same.icon === t.icon, `${f.n}: ${t.name}`);
    } else {
      // The Legend fights with its mega form's second trait (DESIGN.md §14.2).
      assert.ok(/^Golden /.test(f.n), `${f.n} is the golden form`);
      assert.deepEqual(f.trait2, bossForm(boss, "mega").trait2, `${f.n} keeps its mega trait`);
      assert.ok(s.includes('id="bf-gold"') && s.includes("url(#bf-gold)"), `${f.n} is in gold`);
      // Gold only: no color of the boss's own is left but the outlines and eye whites.
      const left = [...new Set(goldify(boss.d(boss.c)).match(/#[0-9a-f]{6}\b/gi) || [])].filter((c) => c.toLowerCase() !== DK && c.toLowerCase() !== "#ffffff");
      assert.ok(left.every((c) => GOLDS.includes(c.toLowerCase())), `${f.n}: only golds (${left})`);
    }
    for (const id of ["m:" + monsterName(f), "p:" + monsterCleared(f), "p:" + monsterWon(f)]) {
      const l = lines.get(id);
      assert.ok(l && l.sprite === "bosses" && l.group === "Boss forms", `${id} is recorded in the bosses sprite`);
    }
    assert.ok(!/\b(she|her|hers|he|him|his)\b/i.test(f.quip), `${f.n}'s beaten line uses no he or she`);
  }
  assert.equal(new Set(forms.map((f) => f.n)).size, 12);
  assert.equal(bossForm(MON.find((m) => m.n === "Plusquito"), "mega"), null, "only bosses have forms");
}
// The Pyramid's boss: its mega form (powering up too) and its Legend in gold, each with real
// numbers, no text and its outlines.
{
  const boss = MON.find((m) => m.n === "Shoutandcomma");
  assert.equal(boss.n, "Shoutandcomma");
  const forms = [bossForm(boss, "power", 1), bossForm(boss, "power", 2), bossForm(boss, "mega"), bossForm(boss, "legend")];
  for (const f of forms) {
    const s = svg(f);
    assert.ok(s.startsWith("<svg") && s.endsWith("</svg>") && !/NaN|undefined|Infinity|<text\b/.test(s) && s.includes(DK), f.n + " " + f.form);
    assert.ok(!/\b(she|her|hers|he|him|his)\b/i.test(f.quip), `${f.n}'s beaten line uses no he or she`);
  }
  const [, , mega, gold] = forms;
  assert.ok(/^The Mega/.test(mega.n) && mega.trait2 && mega.trait2.name !== TRAITS[boss.n].name, "The Megamummy has a second trait");
  assert.ok(/^Golden /.test(gold.n) && svg(gold).includes("url(#bf-gold)"), "the golden form is in gold");
  assert.deepEqual(gold.trait2, mega.trait2, "the Legend keeps its mega trait");
  const left = [...new Set(goldify(boss.d(boss.c)).match(/#[0-9a-f]{6}\b/gi) || [])].filter((c) => c.toLowerCase() !== DK && c.toLowerCase() !== "#ffffff");
  assert.ok(left.every((c) => GOLDS.includes(c.toLowerCase())), `Golden Shoutandcomma: only golds (${left})`);
  assert.notEqual(svg(forms[0]), svg(forms[1]), "it powers up in stages");
  // Its comma, and its look once unwrapped at half HP: no wraps on its body, its eyes out of the gap.
  assert.ok(boss.d(boss.c).includes("M104 170 Q126 170"), "Shoutandcomma has its comma");
  const open = bossForm(boss, "unwrapped");
  assert.ok(open && open.n === boss.n && open.c !== boss.c, "it has an unwrapped look under its own name");
  assert.ok(!svg(open).includes("M104 170 Q126 170"), "unwrapped, its comma is just a dot");
  const os = svg(open);
  assert.ok(!/NaN|undefined|<text\b/.test(os) && os !== svg(boss) && !os.includes('width="60" height="24"'), "unwrapped: no eye gap in the wrappings");
}
console.log("✓ monsters");
