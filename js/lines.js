// Every line the game says, in one place: app.js takes its words from here, and the audio
// build (scripts/audio/build.mjs) records exactly these. No DOM, runs in Node.
// Kinds: "p" phrase, "m" monster line, "q" problem, "h" a hero's quip, said in its own voice
// (see speech.js).
import { MON, allLooks, bossForm } from "./monsters.js";
import { HEROES } from "./heroes.js";
import { WINGS, PATHS, cursedMonster } from "./wings.js";
import { facts, spokenProblem, spokenFact, spoken } from "./problems.js";
import { missingOf, spokenMissing, canHide, secondHidden } from "./missing.js";
import { coinFacts, makeFacts } from "./coins.js";
import { twoDigitFacts, TWO_LEVELS } from "./twodigit.js";
import { balanceFacts, moreFacts, moreFact, lessFacts, lessFact, compare1000Facts } from "./balance.js";
import { timesTens, fractionFacts, roundFacts, rectFacts, fracCompareFacts, twoStepFacts } from "./third.js";
import { storyFacts } from "./stories.js";
import { threeFacts, sumFacts } from "./three.js";
import { arrayFacts } from "./arrays.js";
import { clockFacts, TIME_LEVELS } from "./clock.js";
import { patternFacts, PATTERN_GAME_LEVELS } from "./patterns.js";
import { tfFacts } from "./truefalse.js";
import { lineFacts } from "./numberline.js";
import { pvFacts, pvFacts1 } from "./placevalue.js";
import { dollarFacts } from "./dollars.js";
import { shapeFacts, squawkLine } from "./shapes.js";
import { fillAskLine } from "./compose.js";
import { flashFacts, flashFactOf, FLASH_ASKS, COUNT_ASKS, asksOf } from "./flash.js";
import { chartFacts } from "./charts.js";
import { lengthGameFacts } from "./length.js";
import { traitOf, TRAITS_IN } from "./traits.js";
import { bigCompareFacts, roundFacts4, addSub4, times10s, timesOne, timesTwo, divideOne, remFacts, exprFacts, factorFacts, equivFacts4, fracCompare4, fracOpFacts, fracTimesFacts, decimalFacts, decCompareFacts, unitFacts, rect4Facts, primeFacts, moneyFacts } from "./fourth.js";
import { volumeFacts, placeFacts5, fracDecFacts, chapter2Facts, chapter3Facts, chapter4Facts, chapter5Facts } from "./fifth.js";
import { angleFacts, shapeAngleFacts } from "./angles.js";
import { FRIENDLY, CHARGE_AT, friendly } from "./charge.js";
import { QUIPS, FINALS, CRIT, TEAM_LINES, TEAM_NUMBERS, CAPTAIN_LINES, captainNames } from "./moments.js";
import { fewest, ITEMS } from "./loot.js";
import { clothesById, CLOTHES } from "./clothes.js";
import { PLUSHIES, plushById, heroOfPlush } from "./plushie.js";
import { allPrices, allTotals, MANY } from "./shop.js";
import { coinWords } from "./coins.js";
import { BANDS, pool, factOf, pathBands } from "./learn.js";
import { spokenLines as achievementLines, cardLines } from "./achievements.js";

export var PHRASE = {
  enter: "Now entering the Sumgeon!",
  // Instructions for a player who can't read yet (app.js says each where it's needed, and the
  // ones that explain only the first time or first few: app.js `once`). Short and kid-simple.
  hitHow: "Tap your answer, then tap Hit!",
  pickGrade: "What grade are you in?",
  pickHero: "Pick your hero!",
  heroFirst: "Tap a hero first!",
  stratumFirst: "Tap a stratum first!", // Enter with more than one stratum open and none tapped yet
  cmpHow: "Tap the sign whose mouth opens to the greater side!",
  cmpSame: "Both sides the same? Tap equal!",
  spellHow: "Draw your answer with your finger, then tap Cast!",
  spellAgain: "Try again!",
  spellPad: "Use the numbers this time.",
  // A spell or a shape that ran off the pad and couldn't count: no heart lost, draw it again.
  drawEdge: "Try again! Stay inside the box.",
  // A whole time is typed in two slots (Tick-Tockus): the hour, then the minutes.
  nowMinutes: "Now the minutes!",
  // Bills and coins (Trollar) are typed the same way: the dollars, then the cents.
  nowCents: "Now the cents!",
  nowOnes: "Now the ones!",
  // 4th grade (the Fraction Forge) the same way: a remainder after the quotient, a mixed
  // number's numerator after its whole (fourth.js).
  nowRemainder: "Now the remainder!",
  nowNumerator: "Now the numerator!",
  nowDenominator: "Now the denominator, the bottom number!",
  nowY: "Now the y: how far up?",
  // True or false (the Equal Twins): the two big keys, the first couple of times.
  tfHow: "Is it true? Tap True or False!",
  // Measuring length (Rulerpillar): its two big keys, the first couple of times.
  longerHow: "Tap Longer or Shorter!",
  yesNoHow: "Tap Yes or No!",
  moreFewerHow: "Tap More or Fewer!",
  // Prime or composite (4th grade), the first couple of times.
  primeHow: "Only one rectangle? Prime! More than one? Composite!",
  // Drawing a shape (Polly-Gon), the first few times; and when a drawing can't be read twice,
  // a counting problem takes its place.
  drawHow: "Draw the shape with your finger, then tap Cast!",
  cutHow: "Draw straight lines to cut it, then tap Cast!",
  handsHow: "Draw the long hand and the short hand, then tap Cast!",
  handsSame: "Try again! Make the short hand shorter.",
  handsTwo: "Try again! Draw both hands from the middle.",
  cutSame: "Try again! Make the parts the same size.",
  cutStraight: "Try again! Draw straight lines.",
  countInstead: "Let's count instead!",
  // The dot flash (Pipsqueak): the first time, before "How many dots?" is said by itself.
  flashHow: "Look quick! How many dots?",
  // A new fact's 💡 pulses after a while with nothing typed (app.js hintNudge); the first 3 times.
  hintNudge: "Stuck? Tap the light bulb!",
  // The scratch pad (app.js): the first time it's opened, on a 4th grade paper-work problem.
  scratchHow: "Use the chalkboard to work it out!",
  // The ten-frame pad (app.js): the first make-10 or crossing-10 problem a player meets, as the ✏️ nudges.
  tenFrameHow: "Tap the pencil to use ten frames!",
  // Filling an outline with shapes (Polly-Gon, compose.js), the first 3 times.
  fillHow: "Tap inside the shape to put a piece in!",
  // Making an amount with coins (Trollar, 2nd grade): the first few times.
  makeHow: "Tap coins to make the amount, then tap Make!",
  // An answer typed ones first (a stacked problem, or anything on Margot-Rythm's floor), the first 3 times.
  onesFirst: "Start with the ones!",
  // Marking regrouping on stacked problems with two-digit numbers or bigger (twodigit.js markable), the first time each.
  carryHow: "Tap above a column to carry a one!",
  regroupHow: "Tap a digit to regroup it!",
  // A tap on a 0 that has nothing to give yet (regrouping goes one place at a time), the first 2 times.
  regroupEmpty: "Nothing to regroup yet. Look to the left!",
  // Pipsqueak's dice sums: read as they appear and by 🔊 (a pre-reader can't read the dots as
  // "3 + 5"); the first 2 times, how.
  diceAll: "How many dots in all?",
  // …and its other ways (DICE_ASKS, below), so it isn't the same line each time.
  diceAll2: "How many dots on both dice?",
  diceAll3: "How many dots altogether?",
  diceAll4: "Both dice! How many dots?",
  diceHow: "Count the dots on both dice!",
  deeper: "Go deeper for tougher monsters!",
  paused: "Paused. Tap the big button to keep fighting.",
  // A run the app lost in the background, offered on the start screen (app.js keepGoing).
  keepGoing: "Keep going? Tap the big button!",
  exitSure: "Tap again to leave the dungeon.",
  // Events: a charged problem (Minustaur), a miss on one, the curse's cracks, a floor cleared.
  charged: "Lightning problem!",
  chargedMiss: "Lightning! You lost two hearts.",
  // Quarterjack's fourth down (every 4th problem on its floor): a right answer is a touchdown.
  fourthDown: "Fourth down!",
  // Halfling's scaling question in the Pyramid (every 3rd problem on its floor, traits.js scaleAt).
  scaleIt: "Scale it! Bigger or smaller?",
  // Timesaur's armored problem (every 3rd on its floor): a right answer hits for half.
  armored: "Armored problem!",
  // A countdown at half HP (traits.js atHalf, COUNTDOWN): the Megapede curls up, a second wind
  // armors up, for the next three right hits; and as it ends.
  curled: "It curled up! The next three hits do half damage.",
  armorUp: "Second wind! Armor up for three hits!",
  uncurled: "It uncurled!",
  armorOff: "The armor is off!",
  // The Super Charge (charge.js): a problem whose answers run far bigger than the floor's finds
  // the monster braced; the first Super Charge ever, why (chargeLine says each one).
  braced: "The monster braces!",
  // A boss's Guard held a big hit back (app.js BOSS_GUARD), the first 2 times.
  guarded: "Guarded! A boss takes at least three hits.",
  // A monster taken from full HP to nothing in one hit, said first with an echo (app.js).
  // Spelled for the voice: Kokoro says "Insta-banish" in-STAH; "Inst a" is IN-stuh (espeak:
  // ˈɪnst ə bˈænɪʃ). The pop shows "Insta-banish!" (app.js).
  banish: "Inst a banish!",
  chargeHow: "Small numbers get a super charge to hit big monsters!",
  crackTwo: "Two more to go!",
  heart: "You found a heart!",
  nextBoss: "Next: the boss!",
  boss: "Boss floor!",
  crits: "Critical hits!",
  oops: "Oops!",
  crack: "The curse is cracking!",
  skip: "You already know these. Skipping ahead!",
  unlocked: "New stratum unlocked!",
  spell: "Cast a spell!",
  spellFail: "Incantation failed!",
  // Chapters and mega bosses (DESIGN.md §4.3, §14.2): in the descent and as a mega boss arrives;
  // the boss powering up on the two depths before; Mega Judy's big throw (⚡ Black Belt) and a miss
  // on one; and a mega boss beaten opening the next chapter.
  megaAhead: "Mega boss ahead!",
  stronger: "I'm getting stronger!",
  bigThrow: "Big throw!",
  bigThrowMiss: "Big throw! You lost two hearts.",
  // The Megamummy's (🌪️ Sandstorm) the same way, and Shoutandcomma unwrapping at half HP (🏺 Unwrap).
  sandstorm: "Sandstorm!",
  sandstormMiss: "Sandstorm! You lost two hearts.",
  unwrapped: "It unwrapped! Now, place value.",
  chapter: "A new chapter is open!",
  // The Legend boss (DESIGN.md §14.2): in the descent and as it arrives, and on its win card.
  // Its exam, the first times; lost (the score too low, or out of hearts), and the trial depths
  // before it comes again (wings.js TRIAL_NEAR, TRIAL).
  legendAwaits: "A legend awaits!",
  legend: "Legend!",
  legendExam: "Answer every kind of problem to beat the Legend!",
  legendNoHints: "It's a test: no light bulb. Show what you know!",
  legendNotYet: "Not yet! Come back stronger.",
  legendTrial3: "Train three more depths, then face the Legend again!",
  legendTrial5: "Train five more depths, then face the Legend again!",
  // The Legendary Rift, where a beaten Legend can be faced again: in its descent, and a new best.
  rift: "The Legendary Rift!",
  riftBest: "A new best!",
  win: "You cleared the Sumgeon!"
};
// Pipsqueak's dice question, in its ways: app.js picks one, never the same twice in a row.
export var DICE_ASKS = [PHRASE.diceAll, PHRASE.diceAll2, PHRASE.diceAll3, PHRASE.diceAll4];
export function diceAsk(p) { return DICE_ASKS[((p && p.way) | 0) % DICE_ASKS.length]; }
// Names spelled the way the voice should say them. The screen keeps the real spelling.
//   "Twodini" (a Houdini pun) is too-DEE-nee; Kokoro reads it TOO-dih-nee, and "Toodini" comes
//   out right (checked with its espeak phonemes).
//   "Jr." and "Mr." are said in full, not letter by letter.
//   "Plusington" (Kokoro: PLOOS-ington) is "Plussington"; "Chompette" (chum-PET) is
//   "Chomp-ette"; "Nine-ja" is "Nineja" (NINE-juh, ending like "ninja"; "Nine-jah" was NINE-JAH, espeak nˈaɪndʒˈɑː, and "Nine-ja" alone nine-YAH).
//   The Momotaur plushie is MOH-moh-TOR: "Momotaur" reads MAH-muh-tor (espeak mˈɑmətˌɔɹ), and
//   "Momo-taur" mˈOmOtˈɔɹ.
//   Sevenstein's "Six, seven" gets pauses for its sing-song, in his monster line and his quip.
//   The quips' other names and puns read right as written ("Bon appe-eight" is bahn uh-PEH-EIGHT,
//   "Zeroic" zee-ROH-ic, "Abraca-double", "Four-ward"; checked with Kokoro's espeak phonemes).
var SAY_AS = [[/\bTwodini\b/g, "Toodini"], [/\bJr\./g, "Junior"], [/\bMr\./g, "Mister"],
  [/\bPlusington\b/g, "Plussington"], [/\bChompette\b/g, "Chomp-ette"], [/\bNine-ja\b/g, "Nineja"], [/\bMomotaur\b/g, "Momo-taur"],
  [/Six, seven, gone\./g, "Six... seven! Gone."], [/^Six, seven!$/g, "Six... seven!"],
  // APP-AH-eight (ˈæp ˈɑ ˈAt): "Bon appa-eight!" was ˈæpə, which ran together into "app" (2026-11-28).
  [/\bBon appe-eight!/g, "Bon app-ah eight!"],
  // Margot-Rythm rhymes with "algorithm": MAR-go-rith-um, the t silent, and so is plain "Margot"
  // in its looks' names (Glitchy Margot).
  [/\bMargot-Rythm\b/g, "Margo-rithm"], [/\bMargot\b/g, "Margo"],
  // Triceraplus is stressed like triceratops, try-SAIR-uh-plus. Kokoro reads "Triceraplus" as
  // try-ser-AP-lus and "Tricera-plus" as TRY-ser-uh-PLUS; "Trisaira-plus" is tɹaɪsˈeɪɹəplˈʌs (and
  // SAY-ruh and SAIR-uh sound alike in American English). Its looks Triceracool and Tricera-tot
  // the same way.
  // "bows" (bending, the bosses' and Doublet's beaten lines) is BOZE to Kokoro, as in bow and arrow;
  // "bowse" is baʊz, rhyming with cows.
  [/\bbows\b/g, "bowse"],
  [/\bTriceraplus\b/g, "Trisaira-plus"], [/\bTriceracool\b/g, "Trisaira-cool"], [/\bTricera-tot\b/g, "Trisaira-tot"],
  // The plushie Tricerafluff, the same way.
  [/\bTricerafluff\b/g, "Trisaira-fluff"],
  // Graphzilla's look Bar-oness Graphzilla is a bar chart pun, written with its hyphen and said as
  // the plain word.
  [/\bBar-oness\b/g, "Baroness"]];
export function sayAs(t) { return SAY_AS.reduce(function (s, r) { return s.replace(r[0], r[1]); }, t); }
// A Hero Moment's quip (moments.js), as the voice says it.
export function quipLine(q) { return sayAs(q); }
export function monsterName(m) { return sayAs(m.n + "!"); }
// Graphzilla (and its looks) arrives as the chart kaiju, in place of its plain name line:
// "Graphzilla, the chart kaiju, rises from the data!" ("kaiju" is kˈIʤu to Kokoro, as it should be).
export const isKaiju = (m) => (m.base || m.n) === "Graphzilla";
export function kaijuLine(m) { return sayAs(m.n + ", the chart kaiju, rises from the data!"); }
// What a monster says as it arrives on its floor: its name, or the kaiju's line.
export function monsterArrives(m) { return isKaiju(m) ? kaijuLine(m) : monsterName(m); }
export function monsterCleared(m) { return sayAs(m.n + " " + m.quip); }
export function monsterWon(m) { return sayAs(m.n + " won this round."); }
export function heroName(h) { return sayAs(h.n + "!"); }
export function heroJoins(h) { return sayAs(h.n + " joins your team!"); }
// Losing all your hearts curses the hero who led the run: "Oh no! Twodini was cursed! Pick a new hero."
export function heroCursed(h) { return sayAs("Oh no! " + h.n + " was cursed! Pick a new hero."); }
// What a hero does, said after their name when picked: "Your twos hit harder."
// "a two", "an eight".
function aDigit(d) { return (d === 8 ? "an " : "a ") + spoken(d); }
// The rescue floor, after "Cursed Twodini!": "Beat the curse to set Twodini free!"
export function heroRescue(h) { return sayAs("Beat the curse to set " + h.n + " free!"); }
// The curse's second crack (heroes.js CURSE_HITS is 3): "One more, and Twodini is free!"
export function heroAlmost(h) { return sayAs("One more, and " + h.n + " is free!"); }
// A hero freed: what they do now. "Answers with a two bring Twodini in to help!"
export function heroHelps(h) { return sayAs("Answers with " + aDigit(h.d) + " bring " + h.n + " in to help!"); }

// What each monster trait (traits.js) means, said after the monster's name the first times you
// meet it. Cursed digits (Lucky Number) say their digit: "Answers with a four hit double!"
export var TRAIT_LINE = {
  "Charge": "Watch out for lightning! A miss costs two hearts.",
  "Armor": "Armor! Every third problem, hits do half damage.",
  "Split": "Halfway down, this monster splits in two!",
  "Mystery": "Find the missing number!",
  "Toll": "Count the coins to pay the toll!",
  "Tens and ones": "Big numbers! Think tens and ones.",
  "Big Bite": "The bigger number is your hit!",
  "Balance": "Make both sides the same!",
  "Flip": "Watch out! Judo Judy flips your problem. Same answer!",
  "Stripes": "Lots of fives and tens!",
  "Ten Smash": "A ten or more in the problem smashes for double!",
  "Second wind": "Halfway down, it armors up for three hits!",
  "Hundred Legs": "A hundred legs! A hundred or more in the problem hits double!",
  "Flash": "Count the dots on the dice!",
  "Doubles": "Doubles! Look for two of the same.",
  "Three horns": "Three numbers! Find two that make ten.",
  "Carry the One": "Regroup in just one place, and you hit double!",
  "Arrays": "Count the rows! Every row is the same.",
  "Halves": "Fractions! Find the one that's the same size.",
  "Tick Tock": "What time is it? Read the clock!",
  "What's Next": "What comes next? Count the pattern!",
  "Chart Stomp": "Read the chart! Count along it.",
  "Inch by Inch": "How long is it? The longest is your hit!",
  "Fourth Down": "Every fourth problem, a right answer scores a touchdown!",
  "On the Dot": "Answers that end in zero hit double!",
  "Leftovers": "Leftovers! The remainder hits too.",
  "Heavy Metal": "Heavy metal! A thousand or more in the problem hits double!",
  "Unwrap": "Halfway down, it unwraps! Then place value.",
  "Grouped": "Parentheses in the problem? It hits double!"
};
// The ones that differ in a stratum (traits.js TRAITS_IN).
var TRAIT_LINES_IN = Object.values(TRAITS_IN).flatMap(function (w) { return Object.values(w); }).map(function (t) { return t.say; }).filter(Boolean);
// A mega boss's second trait (traits.js mega), said after its name the first times you meet it.
export var TRAIT2_LINE = {
  "Make-Ten Golem": "Halfway down, it armors up for three hits!",
  "Judo Judy": "Big throws! Every fourth problem, a miss costs two hearts.",
  "The Centipede": "Halfway down, it curls up for three hits!",
  "Sigma Rex": "Watch out! It flips your times facts. Same answer!",
  "The Denominator": "Overload! Every fourth problem, a miss costs two hearts.",
  "Shoutandcomma": "Sandstorms! Every fourth problem, a miss costs two hearts."
};
export function trait2Line(m) { return (m && m.trait2 && TRAIT2_LINE[m.base || m.n]) || null; }
// Polly-Gon's squawk before each problem (shapes.js squawkLine): "Squawk! Polly
// want a triangle!", in its monster sprite.
export function squawk(p) { return squawkLine(p); }
// Once an outline is full (compose.js): "How many triangles did it take?", in its monster sprite.
export function fillAsk(p) { return fillAskLine(p); }
export function luckyLine(d) { return "Answers with " + aDigit(d) + " hit double!"; }
// The line for monster m's trait, or null (Plusquito has none).
export function traitLine(m, stratum) {
  var t = traitOf(m, stratum);
  if (!t) return null;
  return m.cursed != null ? luckyLine(m.cursed) : t.say || TRAIT_LINE[t.name];
}
// What the voice says to ask a problem: "three plus what is seven" for a missing number, or the
// problem itself (problems.js spokenProblem).
export function askLine(p) { return p.fact ? spokenMissing(p) : spokenProblem(p); }
// One short bark when a hit does something special (app.js says at most one per hit).
export var BARK = {
  level: "New level!",
  power: "Power hit!",
  double: "Double damage!",
  touchdown: "Touchdown!",
  half: "Half damage!",
  split: "Split in two!",
  // The Legend's second winds (app.js LEGEND_WINDS), in turn, so a long exam doesn't say the
  // same one again and again ("Second wind!" is the first, and Sigma Rex's half-HP bark).
  windNotYet: "Won't fall yet!",
  windShake: "Shakes it off!",
  windFast: "Not so fast!",
  windFeet: "Back up again!",
  windOver: "Not over yet!",
  windRise: "Rises again!",
  second: "Second wind!"
};
// A run won: a depth of the stratum cleared, not the whole stratum (it goes deeper). The card's
// heading names the depth too (app.js); the voice, recorded once per stratum, doesn't.
export function wingCleared(w) { return "You cleared a depth of " + w.name.replace(/^The /, "the ") + "!"; }
// A monster arriving as its step of the path opens (DESIGN.md §4.3), said on the floor-cleared or
// end card: "A new monster appears in the Mines: Squaresquatch!" One per monster per stratum it
// arrives in, in the monster's own sprite.
var SHORT = { cellar: "the Cellar", hall: "the Hall", mines: "the Mines", tower: "the Tower", forge: "the Forge", pyramid: "the Pyramid" };
export function newMonsterLine(m, w) { return sayAs("A new monster appears in " + SHORT[w.id] + ": " + (m.base || m.n) + "!"); }
// Every monster that arrives with a step, per stratum: [{ m, w }].
export function arrivals() {
  var out = [];
  WINGS.forEach(function (w) {
    var seen = {};
    PATHS[w.id].forEach(function (s) { s.monsters.forEach(function (n) { if (!seen[n]) { seen[n] = 1; out.push({ m: MON.find(function (x) { return x.n === n; }), w: w }); } }); });
  });
  return out;
}
export function wingOpened(w) { return w.name + " is open!"; }
// The stratum, said as you enter it (after "Now entering the Sumgeon!", before the depth): "The
// Balance Hall stratum!", so the word is heard. Its own clip, so the depths stay one line each.
export function wingEnter(w) { return w.name + " stratum!"; }
// A spell drawn backwards (sigil.js): "Your three is facing backwards. It faces this way." The
// screen adds an arrow. For the digits whose mirror image looks different.
export var REVERSIBLE = [1, 2, 3, 4, 5, 6, 7, 9];
export function reversedLine(d) { return "Your " + spoken(d) + " is facing backwards. It faces this way."; }
// A spell that was right but hard to read (sigil.js judge): "Here's how to write a four.", as
// the school-style digit (handwriting.js) is drawn over it. For every digit.
export function howToWriteLine(d) { return "Here's how to write " + aDigit(d) + "."; }
// "Depth two!", said as a run starts below depth 1. Recorded to depth 100, in one audio sprite
// ("depths"), so a deep run's line plays at once from memory.
export var DEPTH_MAX_SPOKEN = 100;
export function depthLine(d) { return "Depth " + spoken(d) + "!"; }
// "Super charge, times one hundred!", as a Super Charged problem appears (charge.js), the first few
// times for each N; recorded for every N a charge can be (chargeLines).
export function chargeLine(n) { return "Super charge, times " + spoken(n) + "!"; }
export function chargeLines() { var least = friendly(CHARGE_AT); return FRIENDLY.filter(function (n) { return n >= least; }); }

// The bosses' mega and Legend forms, as monsters (monsters.js bossForm): Mega-Ten Golem, Golden
// Golem, and so on. Drawn and recorded, not in the game yet (DESIGN.md §14.2).
export function bossForms() {
  return MON.filter(function (m) { return m.boss; }).flatMap(function (m) { return [bossForm(m, "mega"), bossForm(m, "legend")]; }).filter(Boolean);
}

// The groups the listen check (review/listen/) plays lines in.
// Chests, money and items (loot.js, DESIGN.md §6.3). In their own audio sprite, "loot", with the
// money found in chests (moneyLine, under a dollar).
export var LOOT = {
  chest: "A treasure chest!",
  chestHow: "Answer the lock to open it!",
  chestOpen: "The lock popped open!",
  chestJam: "The lock jammed!",
  chestAgain: "Try another lock!",
  chestShut: "Still locked. Maybe next time!",
  // After a mega boss (DESIGN.md §4.3): a big chest, with more coins or two items.
  bigChest: "A big treasure chest!",
  // After the Legend (loot.js legendLoot): dollars (said as the amount, purseLine) and one of every
  // item, or two of every item before money.
  legendChest: "A legendary treasure chest!",
  legendItems2: "Two of every item!",
  purseEmpty: "Your purse is empty. Open chests to find coins!",
  itemsEmpty: "No items yet. Open chests to find some!",
  itemsHow: "Tap an item to put it in a slot.",
  itemsClear: "Tap a slot to take it out.",
  heartsFull: "Your hearts are full!",
  shieldBlock: "Your shield blocked it!"
};
// Each item: its name (found, or tapped on the inventory card), what it does (the first time it's
// found or used, and on the inventory card), and what's said when it's used.
export var ITEM_LINE = {
  pie: { name: "A pie!", what: "Pie heals one heart!", use: "Yum! One heart back!" },
  shield: { name: "A shield!", what: "The shield blocks one miss!", use: "Shield up!" },
  totem: { name: "A Times Two Totem!", what: "The totem makes your next hit double!", use: "Double power!" },
  magnet: { name: "A Hero Magnet!", what: "The magnet calls a hero on your next hit!", use: "Hero Magnet on!" }
};
export function itemName(id) { return ITEM_LINE[id].name; }
export function itemWhat(id) { return ITEM_LINE[id].what; }
export function itemUse(id) { return ITEM_LINE[id].use; }
// Money, counted the fewest coins: "Two dimes and three pennies. Twenty-three cents!" (found in a
// chest, and the purse under a dollar). "pennies" is said "penny's", as in the coin problems.
function capital(t) { return t[0].toUpperCase() + t.slice(1); }
function cents(c) { return spoken(c) + (c === 1 ? " cent" : " cents"); }
export function moneyLine(c) {
  return capital(coinWords(fewest(c)).replace(/\bpennies\b/g, "penny's")) + ". " + capital(cents(c)) + "!";
}
// The purse, said aloud: the coins under a dollar (moneyLine), the total past it ("Two dollars and
// five cents!"). Recorded to PURSE_MAX_SPOKEN; more than that is said by the device voice.
export var PURSE_MAX_SPOKEN = 500;
export function purseLine(c) {
  if (c < 100) return moneyLine(c);
  var b = Math.floor(c / 100), r = c % 100;
  return capital(spoken(b)) + (b === 1 ? " dollar" : " dollars") + (r ? " and " + cents(r) : "") + "!";
}

// Clothing (clothes.js, DESIGN.md §6.3): a piece's name, said when it's found in a chest, bought,
// or tapped in the wardrobe: "A party hat!", "An eye patch!", "Bunny ears!" (no "a" for a pair).
// Every piece, the special ones too (achievements' badges, crowns and the cape): they're said when
// tapped in the wardrobe, as their own: "The Counting Cellar Champion badge!". In the "clothes"
// sprite.
var PAIRS = { glasses: true, sunglasses: true, starglasses: true, bunnyears: true };
// How a piece's name is said, where Kokoro says it wrong: "bandana" is ban-DAH-na to it (espeak
// bændˈɑːnə), and "bandanna", the other spelling, ban-DAN-a (bændˈænə). "Monocle" is MAH-noh-kul
// to it (mˈɑnOkᵊl); "monacle" is MAH-nuh-kul (mˈɑnəkᵊl).
var PIECE_SAY = { bandana: "Bandanna", monocle: "Monacle" };
function pieceWords(id) { var p = clothesById[id], n = PIECE_SAY[id] || p.name; return n[0] + n.slice(1).toLowerCase(); }
export function clothingName(id) {
  if (clothesById[id].tier === "special") return "The " + clothesById[id].name + "!";
  var w = pieceWords(id), low = w[0].toLowerCase() + w.slice(1);
  return PAIRS[id] ? w + "!" : (/^[aeiou]/i.test(w) ? "An " : "A ") + low + "!";
}
// Plushies (plushie.js): a plushie's name, said when it's found in a chest or tapped in the shop
// ("A Momotaur plushie!"), and whose favorite it is ("It's High Five's favorite!"). In the "loot"
// sprite; their prices are in "shop" (priceLine).
export function plushName(id) { var n = plushById[id].name; return sayAs((/^[aeiou]/i.test(n) ? "An " : "A ") + n + " plushie!"); }
export function plushFavLine(id) { var d = heroOfPlush(id); return sayAs("It's " + HEROES[d].n + "'s favorite!"); }
// Trollar's shop: what he says, in the "shop" sprite with the prices. Short, for a pre-reader.
export var SHOP = {
  hello: "Welcome to my shop!",
  hi: "Hello again! What will it be?",
  pick: "Tap something to buy it!",
  how: "Tap coins to pay Trollar!",
  need: "You need more coins. Open chests to find some!",
  enough: "That's enough! Tap Buy!",
  exact: "Exact change!",
  thanks: "Thank you! Come again!",
  inItems: "It's in your items!",
  inItemsMany: "They're in your items!",
  howMany: "How many? Tap a number!",
  putOn: "Put it on?",
  allClothes: "You have all my clothes!",
  wardrobeHow: "Tap something to put it on your captain!",
  wardrobeEmpty: "No clothes yet. Open chests or visit Trollar's shop!"
};
// "The pie costs thirty-five cents.", "The sunglasses cost a quarter." is said in cents too, so
// the number matches the tag. thing: { kind: "item" | "clothing", id }.
var ITEM_THE = { pie: "The pie", shield: "The shield", totem: "The Times Two Totem", magnet: "The Hero Magnet" };
export function priceLine(thing, c) {
  var what = thing.kind === "item" ? ITEM_THE[thing.id] : thing.kind === "plush" ? "The " + sayAs(plushById[thing.id].name) + " plushie" : "The " + pieceWords(thing.id).toLowerCase();
  return what + (thing.kind === "clothing" && PAIRS[thing.id] ? " cost " : " costs ") + cents(c) + ".";
}
// More than one item (shop.js MANY): "Three pies cost one hundred five cents.", or in dollars once
// bills are shown ("Three pies cost one dollar and five cents."), as the total is written.
var ITEM_MANY = { pie: "pies", shield: "shields", totem: "totems", magnet: "Hero Magnets" };
function amount(c, dollars) {
  if (!dollars || c < 100) return cents(c);
  var b = Math.floor(c / 100), r = c % 100;
  return spoken(b) + (b === 1 ? " dollar" : " dollars") + (r ? " and " + cents(r) : "");
}
export function manyLine(thing, n, c, dollars) {
  if (n === 1) return priceLine(thing, c);
  return capital(spoken(n)) + " " + ITEM_MANY[thing.id] + " cost " + amount(c * n, dollars) + ".";
}
// A count the purse can't pay for: the most it can ("You have enough coins for two.").
export function affordLine(n) { return "You have enough coins for " + spoken(n) + "."; }
// Change from Trollar: "Here's ten cents back!" (always under a dollar: shop.js pay).
export function changeLine(c) { return "Here's " + cents(c) + " back!"; }
// An achievement card's line k (achievements.js cardLines): "New achievement!", its title, what it
// took and its reward, as the voice says it (a hero's name through SAY_AS: "Quip Fan: Toodini!").
export function achievementLine(a, k) { return sayAs(cardLines(a)[k]); }

// Spoken hints (2026-12): a pre-reader can't read a hint's words, so opening 💡 says its strategy
// in a short line (app.js openHint). One line per strategy, never a number from the problem, so it
// can't say the answer, and every one recorded (the "hints" sprite, the listen check's "Hints").
// hintTalk(f, h) picks it from the fact and its hint before answering (hints.js hintFor(f, false)),
// written for the Counting Cellar's and the Balance Hall's kinds (K and 1st grade). The same
// strategy in a later grade (the Mines' tens and ones) is said too; a kind with no line (×, 4th
// grade's) gets null and stays silent. scripts/hinttalk.test.mjs checks every K and 1st fact has one.
export var HINT_TALK = {
  put: "Put both groups together. How many in all?",
  fullTen: "A full ten frame is ten. Count on from ten.",
  keepTen: "Keep the ten. Put the ones together.",
  make10: "Make a ten first. Then add the rest.",
  doubles: "It's a double! The two fives make ten. Then the rest.",
  nearDouble: "Use a double you know. Then add one more.",
  takeAway: "Take them away. How many are left?",
  crossOut: "Cross them out. How many are left?",
  emptySpaces: "How many more make ten? Count the empty spaces.",
  bond: "The whole is made of parts. Find the missing part.",
  countOnTen: "Count on from the full frame. How many more?",
  backTo10: "Go back to ten first. Then take away the rest.",
  thinkAdd: "Think addition. Count up from the smaller number.",
  takeTen: "Take away the full ten. What's left?",
  fromOnes: "Take from the ones. The ten stays.",
  doubleSub: "Which double makes it? Use your doubles.",
  fromOneTen: "Take from one ten. The other ten stays.",
  missingSub: "Turn it around. Take the part away from the whole.",
  missingWhole: "Find the whole. Put both parts together.",
  missingTen: "A full frame and some more. How many in the full frame?",
  countUp: "Count up from the number you know.",
  compare: "Line them up. The mouth opens to the bigger number.",
  compareTens: "Compare the tens first. The mouth opens to the bigger number.",
  balance: "Both sides are the same. Work out the side you know.",
  addTens: "Think in tens. Add the tens like ones.",
  subTens: "Think in tens. Take away the tens like ones.",
  onesFirst: "Add the ones first. Then the tens.",
  tensOnes: "How many tens? How many ones?",
  tensThenOnes: "Add the tens. Then add the ones.",
  crossTen: "Cross out a ten. How many are left?",
  trueFalse: "Work out each side. Same on both sides? It's true.",
  fixIt: "Both sides must be the same. Find the number that fixes it.",
  more: "Line them up. The longer row is more.",
  less: "Line them up. The row with fewer runs out first.",
  equalRows: "Line them up. Neither row runs out first.",
  dotTouch: "Touch the dot. How many?",
  dotGroups: "Find the groups you know. Put them together.",
  topRow: "The top row is five. Count on from five.",
  countEach: "Touch each one and count.",
  findQuarter: "A quarter is big and silver. Look for both sides!",
  findDime: "A dime is small and silver. Look for both sides!",
  findNickel: "A nickel is thick and silver. Look for both sides!",
  findPenny: "A penny is small and brown. Look for both sides!",
  isQuarter: "This is a quarter. A quarter is big and silver.",
  isDime: "This is a dime. A dime is small and silver.",
  isNickel: "This is a nickel. A nickel is thick and silver.",
  isPenny: "This is a penny. A penny is small and brown.",
  three: "Find two numbers that make ten. Then add the one left.",
  countOn: "Count on. What comes next?",
  byFives: "Count on by fives. What comes next?",
  byTens: "Count on by tens. What comes next?",
  countBack: "Count back. What comes next?",
  rods: "Each rod is a ten. Count the rods, then the cubes.",
  nextTen: "After a nine comes the next ten.",
  beforeTen: "What comes just before the ten?",
  oClock: "The short hand shows the hour. The long hand points straight up.",
  halfPast: "Half past: the long hand points straight down.",
  drawHour: "On the hour, the long hand points straight up.",
  drawCircle: "A circle has no corners. Go round and round.",
  drawDots: "Make a dot for each corner. Then join them with straight lines.",
  countSides: "Count each side, going round.",
  countCorners: "Count each corner, going round.",
  circleSides: "A circle is round. Does it have a straight side?",
  circleCorners: "A corner is where two sides meet. Look round the circle.",
  findShape: "Find every one, big or small, any way it's turned.",
  sphere: "A sphere is round like a ball.",
  cone: "A cone is like an ice cream cone.",
  cylinder: "A cylinder is like a can.",
  cube: "A cube is like a block.",
  solids: "Solid shapes aren't flat. You can hold them.",
  above: "Above is up, over the table.",
  below: "Below is under the table.",
  nextTo: "Next to is at the side of the table.",
  countShapes: "Touch each shape and count.",
  fill: "Keep filling it up. Count the pieces.",
  countParts: "Count the parts.",
  halves: "Halves are two equal parts. One straight line through the middle!",
  fourths: "Fourths are four equal parts. Cut through the middle, then across!",
  whichCube: "Look for flat square faces and pointy corners.",
  whichCylinder: "Look for a flat circle at each end.",
  whichCone: "Look for a point and one flat circle.",
  whichSphere: "Look for one that's round all over.",
  flatFaces: "A flat face is flat like a table. Turn it to see.",
  ends: "Line up the ends. Which one goes past?",
  string: "The string is the same both times. Check each against it.",
  units: "Count each one, end to end.",
  gaps: "Start at the end. No gaps, no overlaps.",
  tallies: "Count each mark or picture. Touch them as you count.",
  extra: "Line them up. Count the extra.",
  longest: "Find the longest row. Count it.",
  // Story problems (stories.js), K and 1st grade: what the story does, by its first words.
  storyAdd: "More come in. Put them all together.",
  storyTotal: "Put the two groups together. How many in all?",
  storyTake: "Some go away. Take them away.",
  storyPart: "You know the whole and one part. Take that part away.",
  storyCompare: "Line them up. How many extra?",
  storyCountUp: "Count up from the start to the end.",
  storyTook: "Take away to find how many went."
};
var K1 = { kinder: 1, first: 1, more: 1, flashK: 1, coinsK: 1, coinsH: 1, three: 1, patK: 1, patH: 1, timeH: 1, shapesK: 1, shapesH: 1, lengthK: 1, lengthH: 1, chartsH: 1 };
// The bands whose facts hintTalk speaks for (learn.js BANDS keys): the Cellar's and the Hall's.
export var HINT_TALK_BANDS = Object.keys(K1);
var COIN = { quarter: "Quarter", dime: "Dime", nickel: "Nickel", penny: "Penny" };
var BY = { 5: "byFives", 10: "byTens" };
var SOLID = { sphere: "sphere", cone: "cone", cylinder: "cylinder", cube: "cube" };
// [ops, the hint's words before answering, the line's key, or a function of the match]
var TALK_RULES = [
  ["+", /^Put together/, "put"],
  ["+", /^\d+ and some more:/, "fullTen"],
  ["+", /^\d+ is 10 \+ \d+\./, "keepTen"],
  ["+", /^Make 10:/, "make10"],
  ["+", /^Doubles:/, "doubles"],
  ["+", /^Doubles plus one/, "nearDouble"],
  ["+", /Count the empty spaces/, "emptySpaces"],
  ["+", /^\d+ is \d+ and how many more/, "bond"],
  ["+", /^\d+ is \d+ and some more\. Count on from/, "countOnTen"],
  ["+", /^Count up from/, "countUp"],
  ["+", /is a full frame and \d+ more/, "missingTen"],
  ["+", /^\d+ tens? \+ \d+ tens?\./, "addTens"],
  ["+", /^Add the ones first/, "onesFirst"],
  ["+", /^How many tens\? How many ones\?/, "tensOnes"],
  ["+", /^(Tens and ones:|Add the tens, then the ones)/, "tensThenOnes"],
  ["-", /^Take away \d+\./, "takeAway"],
  ["-", /^Cross out \d+\. How many are left/, "crossOut"],
  ["-", /^Cross out \d+ tens?\./, "crossTen"],
  ["-", /^Back to 10 first/, "backTo10"],
  ["-", /^Think addition/, "thinkAdd"],
  ["-", /is a full ten and some more/, "takeTen"],
  ["-", /^Take \d+ from the \d+\. The \d+ stays/, "fromOnes"],
  ["-", /^Doubles: which double/, "doubleSub"],
  ["-", /^\d+ is \d+ and \d+\. Take \d+ from one/, "fromOneTen"],
  ["-", /^\d+ − □ = \d+ →/, "missingSub"],
  ["-", /^□ − \d+ = \d+ →/, "missingWhole"],
  ["-", /^\d+ tens? take away \d+ tens?\./, "subTens"],
  ["○", /^Compare the tens first/, "compareTens"],
  ["○", /^Line them up\. The mouth opens/, "compare"],
  ["=", /^Both sides are the same/, "balance"],
  ["✓", /./, "trueFalse"],
  ["✎", /./, "fixIt"],
  ["more less", /They're equal/, "equalRows"],
  ["more", /./, "more"],
  ["less", /./, "less"],
  ["⁙", /^Touch the dot/, "dotTouch"],
  ["⁙", /^The top row is/, "topRow"],
  ["⁙", /^A full frame is/, "fullTen"],
  ["⁙", /^Touch each one/, "countEach"],
  ["⁙", / make \?$/, "dotGroups"],
  ["¢", /^A (quarter|dime|nickel|penny) is .*Look for both sides/, function (m) { return "find" + COIN[m[1]]; }],
  ["¢", /^This is an? (quarter|dime|nickel|penny)\./, function (m) { return "is" + COIN[m[1]]; }],
  ["Σ", /^Find two that make 10/, "three"],
  ["#", /^Each rod is 1 ten/, "rods"],
  ["…", /^Count on by (\d+)s/, function (m) { return BY[m[1]]; }],
  ["…", /comes just before it/, "beforeTen"],
  ["…", /comes the next ten/, "nextTen"],
  ["…", /^Count on:/, "countOn"],
  ["…", /^Count back:/, "countBack"],
  ["⌚", /o'clock!$/, "oClock"],
  ["⌚", /half past/i, "halfPast"],
  ["⌚", /^On the hour/, "drawHour"],
  ["◇", /^A circle has no corners\. Go round/, "drawCircle"],
  ["◇", /Make \d+ dots, then join/, "drawDots"],
  ["◇", /^Count each side/, "countSides"],
  ["◇", /^Count each corner/, "countCorners"],
  ["◇", /^A circle is round all the way/, "circleSides"],
  ["◇", /^A corner is where two sides meet/, "circleCorners"],
  ["◇", /^A (sphere|cone|cylinder|cube) is .*Find them/, function (m) { return SOLID[m[1]]; }],
  ["◇", /^A solid shape you can hold/, "solids"],
  ["◇", /Find them! How many\?$/, "findShape"],
  ["◇", /^Above is up/, "above"],
  ["◇", /^Below is under/, "below"],
  ["◇", /^Next to is at the side/, "nextTo"],
  ["◇", /^Count the parts/, "countParts"],
  ["◇", /^Count (every shape|the \w+): /, "countShapes"],
  ["◇", /Keep filling/, "fill"],
  ["◇", /^Halves are/, "halves"],
  ["◇", /^Fourths are/, "fourths"],
  ["◇", /flat faces, all squares/, "whichCube"],
  ["◇", /flat circle at each end/, "whichCylinder"],
  ["◇", /with a point/, "whichCone"],
  ["◇", /round all over/, "whichSphere"],
  ["◇", /(A flat face is flat|Is any part flat)/, "flatFaces"],
  ["ℓ", /^The ends line up|^Line up the ends/, "ends"],
  ["ℓ", /^The string is the same/, "string"],
  ["ℓ", /^Count the (cubes|paper clips)/, "units"],
  ["ℓ", /^Start at the end/, "gaps"],
  ["▥", /^Line them up\. Count the extra/, "extra"],
  ["▥", /^Find the longest row/, "longest"],
  ["▥", /^Count (the tallies|each mark|the \w+)/, "tallies"],
  ["W", /^More come in/, "storyAdd"],
  ["W", /^Put the two groups together/, "storyTotal"],
  ["W", /^Some go away/, "storyTake"],
  ["W", /^You know the whole/, "storyPart"],
  ["W", /^Line them up/, "storyCompare"],
  ["W", /^Count up from the start/, "storyCountUp"],
  ["W", /^Take away to find/, "storyTook"]
];
// The spoken line for a fact's hint, or null: f, the fact asked (its band, f.band when it has
// one, isn't needed: the rules go by the hint's own words); h, hintFor(f, false).
export function hintTalk(f, h) {
  if (!f || !h || typeof h.say !== "string") return null;
  for (var i = 0; i < TALK_RULES.length; i++) {
    var r = TALK_RULES[i];
    if (r[0].split(" ").indexOf(f.op) < 0) continue;
    var m = h.say.match(r[1]);
    if (!m) continue;
    var k = typeof r[2] === "function" ? r[2](m) : r[2];
    return HINT_TALK[k] || null;
  }
  return null;
}

// [{ kind, text }], each once.
// The groups the listen check (review/listen/) plays lines in.
export var GROUPS = ["Phrases", "Monsters & heroes", "Add & subtract", "Times & divide", "Missing numbers", "Which is more", "Coins", "Two-digit", "Three-digit", "Balance Hall", "Compare to 1000", "Three numbers", "Up to four numbers", "Arrays", "Time", "Patterns", "True or false", "Place value", "Dollars", "Number line", "Charts", "Length", "Shapes", "Fractions", "Compare fractions", "Rounding", "Area & perimeter", "Two-step problems", "Story problems", "Dot flash", "Big numbers", "Big × and ÷", "Remainders", "Steps & factors", "Word problems", "Fraction work", "Decimals", "Angles & shapes", "Measurement", "Prime or composite", "Volume", "Place value to billions", "Fractions & decimals", "Decimals compared & rounded", "Powers of 10", "Decimal sums", "Unlike fractions", "Multiply & divide decimals", "Fraction × and ÷", "Conversions", "Shapes & solids", "Two rules", "Order of operations", "Coordinate plane", "Hero quips", "Team-ups", "Captain lines", "Boss forms", "Chests & items", "Money", "Shop", "Clothing", "Plushies", "Achievements", "Hints"];

// [{ kind, text, group, sprite? }], each once.
export function spokenLines() {
  var out = [];
  function add(kind, text, group, sprite) { var l = { kind: kind, text: text, group: group }; if (sprite) l.sprite = sprite; out.push(l); }
  Object.keys(PHRASE).forEach(function (k) { add("p", PHRASE[k], "Phrases"); });
  // Spoken hints, in a sprite of their own (always loaded: a 💡 can open on any floor).
  Object.keys(HINT_TALK).forEach(function (k) { add("p", HINT_TALK[k], "Hints", "hints"); });
  // The monster and hero lines also go in one audio sprite, "names" (scripts/audio/build.mjs).
  var S = "names", N = "Monsters & heroes";
  MON.concat(allLooks()).forEach(function (m) {
    add("m", monsterName(m), N, S);
    if (isKaiju(m)) add("m", kaijuLine(m), N, S);
    add("p", monsterCleared(m), N, S); // a boss's is said on the win, before the stratum cleared
    add("p", monsterWon(m), N, S);
  });
  // The bosses' mega and Legend forms: each one's name, beaten and won lines, in a small sprite
  // of their own, "bosses", since only one form comes up in a run.
  bossForms().forEach(function (m) {
    add("m", monsterName(m), "Boss forms", "bosses");
    add("p", monsterCleared(m), "Boss forms", "bosses");
    add("p", monsterWon(m), "Boss forms", "bosses");
  });
  arrivals().forEach(function (a) { add("p", newMonsterLine(a.m, a.w), N, S); });
  HEROES.forEach(function (h) {
    add("m", heroName(h), N, S);
    add("m", monsterName(cursedMonster(h.d)), N, S);
    add("p", heroJoins(h), N, S);
    add("p", heroCursed(h), N, S);
    add("p", heroRescue(h), N, S);
    add("p", heroAlmost(h), N, S);
    add("p", heroHelps(h), N, S);
    add("p", luckyLine(h.d), "Phrases");
  });
  Object.keys(TRAIT_LINE).forEach(function (k) { add("p", TRAIT_LINE[k], "Phrases"); });
  TRAIT_LINES_IN.forEach(function (t) { add("p", t, "Phrases"); });
  Object.keys(TRAIT2_LINE).forEach(function (k) { add("p", TRAIT2_LINE[k], "Phrases"); });
  Object.keys(BARK).forEach(function (k) { add("p", BARK[k], "Phrases"); });
  for (var d = 2; d <= DEPTH_MAX_SPOKEN; d++) add("p", depthLine(d), "Phrases", "depths");
  chargeLines().forEach(function (n) { add("p", chargeLine(n), "Phrases"); });
  REVERSIBLE.forEach(function (n) { add("p", reversedLine(n), "Phrases"); });
  for (var w = 0; w <= 9; w++) add("p", howToWriteLine(w), "Phrases");
  WINGS.forEach(function (w, i) {
    add("p", wingCleared(w), "Phrases");
    if (i) add("p", wingOpened(w), "Phrases");
    add("p", wingEnter(w), "Phrases");
  });
  facts().forEach(function (f) {
    var g = f.op === "+" || f.op === "-" ? "Add & subtract" : "Times & divide";
    add("q", spokenProblem(f), g);
    add("q", spokenFact(f), g);
    // Missing-number problems (Quizard): "three plus what is seven", hiding either number. Not
    // for a zero in × or ÷ (0 × □ = 0 has every answer).
    if (!canHide(f)) return;
    add("q", spokenMissing(missingOf(f, "x")), "Missing numbers");
    add("q", spokenMissing(missingOf(f, "y")), "Missing numbers");
  });
  // × tens (3rd grade): "four times thirty", either order.
  timesTens().forEach(function (f) {
    [f, { op: "×", x: f.y, y: f.x, ans: f.ans }].forEach(function (g) { add("q", spokenProblem(g), "Times & divide"); add("q", spokenFact(g), "Times & divide"); });
  });
  // Which is more (K): "Which is more, seven or four?", either order, and "Seven is more than four."
  moreFacts().forEach(function (f) {
    [f, moreFact(f.y, f.x)].forEach(function (g) { add("q", spokenProblem(g), "Which is more"); add("q", spokenFact(g), "Which is more"); });
  });
  // Which is less (K), and two the same: "Which is less, seven or four?", "Four is less than seven.",
  // "Five and five are equal."
  lessFacts().forEach(function (f) {
    [f, lessFact(f.y, f.x)].forEach(function (g) { add("q", spokenProblem(g), "Which is more"); add("q", spokenFact(g), "Which is more"); });
  });
  // 1st grade's three numbers (Triceraplus), 2nd grade's arrays (Squaresquatch), and 3rd grade's
  // fractions, rounding, and area and perimeter.
  // 3rd grade's two steps with n: "Four times six plus five equals n. What is n?", the stories read
  // whole ("A knight has three bags of eight gems. …"), and "n is twenty-nine.", "Seventeen gems are
  // left."
  [[threeFacts, "Three numbers"], [arrayFacts, "Arrays"], [fractionFacts, "Fractions"], [roundFacts, "Rounding"], [rectFacts, "Area & perimeter"], [twoStepFacts, "Two-step problems"],
    [function () { return storyFacts(0).concat(storyFacts(1), storyFacts(2)); }, "Story problems"]].forEach(function (set) {
    set[0]().forEach(function (f) { add("q", spokenProblem(f), set[1]); add("q", spokenFact(f), set[1]); });
  });
  // Time (Tick-Tockus) and patterns (Slimelipsis), asked and answered, each in a small audio
  // sprite for its strand ("time-h", "time-m", "time-t"; "pat-k", "pat-h", "pat-m"), since a
  // fight asks them one after another. A line two strands share is in the first one's.
  var SPRITE_AT = { cellar: "k", hall: "h", mines: "m", tower: "t", forge: "f", pyramid: "p" };
  var stratumOf = function (list, set) { return list.find(function (l) { return l.id === set; }).stratum; };
  clockFacts().forEach(function (f) { var sp = "time-" + SPRITE_AT[stratumOf(TIME_LEVELS, f.set)]; add("q", spokenProblem(f), "Time", sp); add("q", spokenFact(f), "Time", sp); });
  patternFacts().forEach(function (f) { var sp = "pat-" + SPRITE_AT[stratumOf(PATTERN_GAME_LEVELS, f.set)]; add("q", spokenProblem(f), "Patterns", sp); add("q", spokenFact(f), "Patterns", sp); });
  // Batch 2: true or false and fix it (the Equal Twins), place value (Haberhasher), dollars
  // (Trollar) and the fraction number line (Halfling), asked and answered. Their sprites go by
  // band and level (spriteFor), like every problem's.
  [[tfFacts, "True or false"], [pvFacts, "Place value"], [pvFacts1, "Place value"], [dollarFacts, "Dollars"], [lineFacts, "Number line"]].forEach(function (set) {
    set[0]().forEach(function (f) { add("q", spokenProblem(f), set[1]); add("q", spokenFact(f), set[1]); });
  });
  // Batch 3: reading charts (Graphzilla), asked and answered: the ones a stratum's strand asks (5th
  // grade's line graphs, for the Parenthesis Pyramid, aren't in the game yet). Their sprites go by
  // band and level (spriteFor).
  var inGame = {};
  Object.keys(BANDS).forEach(function (b) { if (/^charts/.test(b)) pool(b).forEach(function (f) { inGame[f.key] = true; }); });
  chartFacts().filter(function (f) { return inGame[f.key]; }).forEach(function (f) { add("q", spokenProblem(f), "Charts"); add("q", spokenFact(f), "Charts"); });
  // Measuring length (Rulerpillar): "Is the pencil longer or shorter than the crayon?", "How many
  // inches long is the snake?", and the answer said whole.
  lengthGameFacts().forEach(function (f) { add("q", spokenProblem(f), "Length"); add("q", spokenFact(f), "Length"); });
  // Shapes (Polly-Gon): "Draw a triangle!", "How many sides does this hexagon have?", and what the
  // shape is or how many after a miss; and its squawks, in its monster sprite ("names").
  shapeFacts().forEach(function (f) { add("q", spokenProblem(f), "Shapes"); add("q", spokenFact(f), "Shapes"); add("m", squawk(f), "Shapes", "names"); if (f.kind === "fill") add("m", fillAsk(f), "Shapes", "names"); });
  // The dot flash (Pipsqueak in the Cellar): "How many dots?", and "Two and two make four."
  FLASH_ASKS.forEach(function (t) { add("q", t, "Dot flash"); });
  COUNT_ASKS.forEach(function (t) { add("q", t, "Dot flash"); }); // counting a set: "How many?"
  flashFacts().forEach(function (f) { add("q", spokenFact(f), "Dot flash"); });
  // Coins (Trollar): "two dimes and three pennies. How many cents?", and the answer.
  coinFacts().concat(makeFacts()).forEach(function (f) { add("q", spokenProblem(f), "Coins"); add("q", spokenFact(f), "Coins"); });
  // The two-digit problems (Haberhasher): "thirty-eight plus twenty-five", and "… is sixty-three";
  // and adding and subtracting within 1000 (the Mines, and Margot-Rythm in the Tower).
  twoDigitFacts().forEach(function (f) {
    var fs = [f], g3 = TWO_LEVELS[f.lv].three ? "Three-digit" : "Two-digit";
    if (f.op === "+" && f.x !== f.y) fs.push({ op: "+", x: f.y, y: f.x, ans: f.ans }); // either order can come up
    fs.forEach(function (g) { add("q", spokenProblem(g), g3); add("q", spokenFact(g), g3); });
  });
  // 2nd grade's missing addends: "four hundred fifty-six plus what is eight hundred".
  secondHidden().forEach(function (f) { add("q", spokenMissing(f), "Missing numbers"); add("q", spokenFact(f.fact), "Missing numbers"); });
  // Comparing three-digit numbers (Chompers in the Mines): "Compare three hundred forty-five and
  // three hundred fifty-four.", and adding up to four two-digit numbers (Triceraplus there).
  compare1000Facts().forEach(function (f) { add("q", spokenProblem(f), "Compare to 1000"); add("q", spokenFact(f), "Compare to 1000"); });
  // Comparing fractions (Chompers and Halfling in the Tower): "Compare three eighths and five
  // eighths.", "three eighths is less than five eighths".
  fracCompareFacts().forEach(function (f) { add("q", spokenProblem(f), "Compare fractions"); add("q", spokenFact(f), "Compare fractions"); });
  sumFacts().forEach(function (f) { add("q", spokenProblem(f), "Up to four numbers"); add("q", spokenFact(f), "Up to four numbers"); });
  // The Balance Hall: "Compare three plus four and eight.", "three plus four is less than eight".
  balanceFacts().forEach(function (f) { add("q", spokenProblem(f), "Balance Hall"); add("q", spokenFact(f), "Balance Hall"); });
  // 4th grade (the Fraction Forge, fourth.js and angles.js), asked and answered, a sum or a product
  // either way round. Their sprites go by band and level (spriteFor), like every problem's.
  var turn = function (f) { return (f.op === "+" || f.op === "×") && f.x !== f.y ? [f, { op: f.op, x: f.y, y: f.x, ans: f.ans }] : [f]; };
  [[bigCompareFacts, "Big numbers"], [roundFacts4, "Rounding"], [addSub4, "Big numbers"], [times10s, "Big × and ÷"], [timesOne, "Big × and ÷"], [timesTwo, "Big × and ÷"], [divideOne, "Big × and ÷"],
    [remFacts, "Remainders"], [exprFacts, "Steps & factors"], [factorFacts, "Steps & factors"], [equivFacts4, "Fractions"], [fracCompare4, "Compare fractions"], [fracOpFacts, "Fraction work"],
    [fracTimesFacts, "Fraction work"], [decimalFacts, "Decimals"], [decCompareFacts, "Decimals"], [angleFacts, "Angles & shapes"], [shapeAngleFacts, "Angles & shapes"], [rect4Facts, "Area & perimeter"], [unitFacts, "Measurement"], [primeFacts, "Prime or composite"], [moneyFacts, "Money"],
    [function () { return storyFacts(4); }, "Word problems"]].forEach(function (set) {
    set[0]().forEach(function (f) { turn(f).forEach(function (g) { add("q", spokenProblem(g), set[1]); add("q", spokenFact(g), set[1]); }); });
  });
  // 5th grade (the Parenthesis Pyramid, fifth.js), asked and answered.
  var ch5 = function (ops) { return function () { return chapter5Facts().filter(function (f) { return ops.indexOf(f.op) >= 0; }); }; };
  var ch4 = function (sets) { return function () { return chapter4Facts().filter(function (f) { return sets.indexOf(f.set) >= 0; }); }; };
  var ch3 = function (sets) { return function () { return chapter3Facts().filter(function (f) { return sets.indexOf(f.set) >= 0; }); }; };
  var ch2 = function (sets) { return function () { return chapter2Facts().filter(function (f) { return sets.indexOf(f.set) >= 0; }); }; };
  [[volumeFacts, "Volume"], [placeFacts5, "Place value to billions"], [fracDecFacts, "Fractions & decimals"], [ch2(["cmpround5"]), "Decimals compared & rounded"],
    [ch2(["pow10"]), "Powers of 10"], [ch2(["decops"]), "Decimal sums"], [ch2(["unlike", "unlikemix"]), "Unlike fractions"],
    [ch3(["mul5", "div5"]), "Multiply & divide decimals"], [ch3(["fracmul", "fracdiv"]), "Fraction × and ÷"],
    [ch4(["conv5", "convstory5"]), "Conversions"], [ch4(["hier5", "solids5"]), "Shapes & solids"],
    [ch5(["B"]), "Two rules"], [ch5(["O"]), "Order of operations"], [ch5(["G"]), "Coordinate plane"]].forEach(function (set) {
    set[0]().forEach(function (f) { add("q", spokenProblem(f), set[1]); add("q", spokenFact(f), set[1]); });
  });
  // Hero Moments (moments.js): every hero's quips, and the two for the big moments.
  Object.keys(QUIPS).forEach(function (d) { QUIPS[d].forEach(function (q) { add("h", quipLine(q), "Hero quips"); }); });
  FINALS.forEach((q) => add("h", quipLine(q), "Hero quips"));
  add("h", quipLine(CRIT), "Hero quips");
  // Team-ups (two heroes at once): the general lines, and the lines for their own numbers.
  TEAM_LINES.concat(Object.values(TEAM_NUMBERS)).forEach((q) => add("h", quipLine(q), "Team-ups"));
  // Captain lines, in the quip voice: the shared ones (in fights, moments.js), then each
  // hero's four name lines, said on picking a captain ("Captain Toodini, reporting for duty!").
  CAPTAIN_LINES.forEach((q) => add("h", quipLine(q), "Captain lines"));
  HEROES.forEach((h) => captainNames(h.d).forEach((q) => add("h", quipLine(q), "Captain lines")));
  // Chests, money and items, in the "loot" sprite; the purse's dollar amounts as single clips.
  Object.keys(LOOT).forEach(function (k) { add("p", LOOT[k], "Chests & items", "loot"); });
  ITEMS.forEach(function (i) { [itemName, itemWhat, itemUse].forEach(function (f) { add("p", f(i.id), "Chests & items", "loot"); }); });
  for (var c = 1; c < 100; c++) add("p", moneyLine(c), "Money", "loot");
  for (c = 100; c <= PURSE_MAX_SPOKEN; c++) add("p", purseLine(c), "Money");
  // Trollar's shop, in the "shop" sprite: what he says and every price (K's and the older ones');
  // his change, 1–99¢, in "change"; clothing names in "clothes".
  Object.keys(SHOP).forEach(function (k) { add("p", SHOP[k], "Shop", "shop"); });
  allPrices().forEach(function (t) { add("p", priceLine(t, t.c), "Shop", "shop"); });
  for (c = 1; c < 100; c++) add("p", changeLine(c), "Shop", "change");
  // More than one item: each total, in cents and (past a dollar) in dollars; and the most a purse
  // can pay for.
  allTotals().forEach(function (t) { [false, true].forEach(function (d) { add("p", manyLine(t, t.n, t.c, d), "Shop", "shop"); }); });
  for (c = 1; c < MANY; c++) add("p", affordLine(c), "Shop", "shop");
  CLOTHES.forEach(function (p) { add("p", clothingName(p.id), "Clothing", "clothes"); });
  // Plushies: each one's name and whose favorite it is, in the "loot" sprite (found in a chest,
  // tapped in the shop or on the start scene's hero card).
  PLUSHIES.forEach(function (p) { add("p", plushName(p.id), "Plushies", "loot"); add("p", plushFavLine(p.id), "Plushies", "loot"); });
  // Achievement cards (achievements.js, DESIGN.md §14): "New achievement!", each one's title,
  // what it took and its reward, in their own sprite, "achievements".
  achievementLines().forEach(function (t) { add("p", sayAs(t), "Achievements", "achievements"); });
  var seen = {};
  return packSprites(out.filter(function (l) { var k = l.kind + ":" + l.text; if (seen[k]) return false; seen[k] = true; return true; }));
}

/* ---------- audio sprites (DESIGN.md §12 M5) ----------
   Every line is in one small sprite: a file of related lines that speech.js decodes with Web
   Audio when it can be needed. spriteFor(line) names its sprite's family by rule, here only, so
   new lines fall in without a field of their own; a family longer than SPRITE_MAX_S is cut into
   parts ("q-third-1-mul.2"), a fact's lines kept together. A line's `sprite` field (the lines
   added with one: "names", "bosses", "depths", "loot") is where its family starts from; `file`
   is the sprite it's in. */
// About 3.5 minutes of speech a sprite: about 20 MB decoded at 24 kHz, and well under Cloudflare's
// 25 MiB a file as a 64k mp3 (about 1.7 MB). Estimated from the text: about 14 characters a
// second, and the 0.3 s gap between lines (scripts/audio/build.mjs).
export var SPRITE_MAX_S = 210, CHARS_PER_S = 14, SPRITE_GAP_S = 0.3;
export function estSeconds(text) { return text.length / CHARS_PER_S + SPRITE_GAP_S; }
// Loaded whenever the game has a voice (after the first tap), in any stratum. The purse's dollar
// amounts ("purse") and every problem and monster sprite wait for a run that needs them
// (runSprites).
export var ALWAYS = ["phrases-start", "phrases-fight", "phrases-explain", "heroes", "quips", "captains", "bosses", "loot", "money", "depths", "shop", "change", "clothes", "achievements", "hints"];
var slug = function (t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
var KIND = { "+": "add", "-": "sub", "×": "mul", "÷": "div", "□": "bonds", "○": "cmp", "=": "bal", "¢": "coins", "M": "more", "L": "less", "/": "frac", "≈": "round", "▭": "rect", "Σ": "three", "▦": "arrays", "✓": "tf", "✎": "fix", "↔": "line", "#": "pv", "$": "dollars", "◇": "shapes", "⁙": "flash", "▥": "charts", "ℓ": "length", "R": "rem", "E": "steps", "F": "factors", "ƒ": "fracops", "d": "dec", "u": "units", "∠": "angles", "P": "prime", "D": "money4", "W": "story", "V": "volume", "N": "pv5", "Q": "fracdec" };
var memo = null;
function index() {
  if (memo) return memo;
  var names = {}, phrases = {}, q = {}, uses = {};
  // A monster's lines (and its looks') in a sprite of its own, "m-minustaur", loaded by the strata
  // it's in; the heroes' (and the cursed digits') in "heroes", which every stratum can need.
  MON.concat(allLooks()).forEach(function (m) { [monsterName(m), monsterArrives(m), monsterCleared(m), monsterWon(m)].forEach(function (t) { names[t] = names[t] || "m-" + slug(m.base || m.n); }); });
  arrivals().forEach(function (a) { names[newMonsterLine(a.m, a.w)] = "m-" + slug(a.m.n); });
  HEROES.forEach(function (h) { [heroName(h), monsterName(cursedMonster(h.d)), heroJoins(h), heroCursed(h), heroRescue(h), heroAlmost(h), heroHelps(h)].forEach(function (t) { names[t] = "heroes"; }); });
  // Polly-Gon's squawks are only said on its floor, so they're in its sprite.
  shapeFacts().forEach(function (f) { names[squawk(f)] = "m-polly-gon"; if (f.kind === "fill") names[fillAsk(f)] = "m-polly-gon"; });
  // Phrases by when they're said: the start screen and a run's end, explanations, and the fight.
  [PHRASE.enter, PHRASE.pickGrade, PHRASE.pickHero, PHRASE.keepGoing, PHRASE.heroFirst, PHRASE.stratumFirst, PHRASE.deeper, PHRASE.exitSure, PHRASE.unlocked, PHRASE.win, PHRASE.legend, PHRASE.legendNotYet, PHRASE.legendTrial3, PHRASE.legendTrial5, PHRASE.rift, PHRASE.riftBest]
    .concat(WINGS.map(wingCleared), WINGS.map(wingOpened), WINGS.map(wingEnter)).forEach(function (t) { phrases[t] = "phrases-start"; });
  [PHRASE.hitHow, PHRASE.cmpHow, PHRASE.cmpSame, PHRASE.spellHow, PHRASE.paused, PHRASE.tfHow, PHRASE.longerHow, PHRASE.yesNoHow, PHRASE.moreFewerHow, PHRASE.drawHow, PHRASE.flashHow, PHRASE.hintNudge, PHRASE.scratchHow, PHRASE.tenFrameHow, PHRASE.fillHow, PHRASE.makeHow, PHRASE.diceHow, PHRASE.onesFirst, PHRASE.carryHow, PHRASE.regroupHow, PHRASE.regroupEmpty, PHRASE.chargeHow, PHRASE.guarded, PHRASE.legendExam, PHRASE.legendNoHints]
    .concat(Object.values(TRAIT_LINE), TRAIT_LINES_IN, Object.values(TRAIT2_LINE), HEROES.map(function (h) { return luckyLine(h.d); }), REVERSIBLE.map(reversedLine), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(howToWriteLine))
    .forEach(function (t) { phrases[t] = "phrases-explain"; });
  // Problems: every line a band can say, found from its facts the way the game asks them (both
  // turnarounds; a number hidden for the facts that can hide one), in the first band and level
  // that has it: "q-kinder-2-add", and "q-kinder-2-add-missing" for the same facts with a number
  // hidden (asked of reviews, and all of Quizard's). uses[band][level] = the families it can say.
  Object.keys(BANDS).forEach(function (band) {
    uses[band] = [];
    pool(band).forEach(function (f) {
      var fam = "q-" + band + "-" + (f.level + 1) + "-" + (KIND[f.key[0]] || slug(f.op)), mine = uses[band][f.level] = uses[band][f.level] || {};
      problemLines(f.key).forEach(function (l) {
        var e = q[l[0]] = q[l[0]] || { family: fam + (l[1] ? "-missing" : ""), unit: band + " " + f.key };
        mine[e.family] = true;
      });
    });
  });
  return (memo = { names: names, phrases: phrases, q: q, uses: uses });
}
// The lines a fact can be said with: [text, a missing-number line?].
function problemLines(key) {
  var out = [], seen = {};
  [0, 0.9].forEach(function (r) {
    var v = factOf(key, function () { return r; });
    if (seen[v.q]) return;
    seen[v.q] = true;
    out.push([askLine(v), false], [spokenFact(v.fact || v), false]);
    // The dot flash's question is said in a few ways (FLASH_ASKS, COUNT_ASKS): all in its sprite.
    if (v.op === "⁙") asksOf(v).forEach(function (t) { out.push([t, false]); });
    if (!v.blank && "+-×÷".includes(v.op) && canHide(v)) ["x", "y"].forEach(function (b) { out.push([spokenMissing(missingOf(v, b)), true]); });
  });
  return out;
}
// The family of a line's sprite.
export function spriteFor(l) {
  var I = index();
  if (l.kind === "h") return l.group === "Captain lines" ? "captains" : "quips";
  if (l.sprite === "names") return I.names[l.text] || "names";
  if (l.sprite === "loot") return l.group === "Money" ? "money" : "loot";
  // A problem's lines go by its band and level, even when they were given a sprite name of their
  // own (batch 1's "time-h", "pat-k"…), so a run loads them with the rest of its stratum.
  if (l.kind === "q" && I.q[l.text]) return I.q[l.text].family;
  if (l.sprite) return l.sprite;
  if (l.kind === "q") return "q-" + slug(l.group);
  if (l.group === "Money") return "purse";
  if (l.group === "Phrases") return I.phrases[l.text] || "phrases-fight";
  return slug(l.group);
}
// Gives every line its `file`: its family, or a part of it when the family is too long.
function packSprites(lines) {
  var I = index(), fams = {};
  lines.forEach(function (l) {
    var f = spriteFor(l), fam = fams[f] = fams[f] || { s: 0, units: {}, order: [] };
    var u = l.kind === "q" && I.q[l.text] ? I.q[l.text].unit : l.kind + ":" + l.text;
    if (!fam.units[u]) { fam.units[u] = []; fam.order.push(u); }
    fam.units[u].push(l);
    fam.s += estSeconds(l.text);
  });
  Object.keys(fams).forEach(function (f) {
    var fam = fams[f], parts = Math.ceil(fam.s / SPRITE_MAX_S), per = fam.s / parts, part = 1, at = 0;
    fam.order.forEach(function (u) {
      var s = fam.units[u].reduce(function (a, l) { return a + estSeconds(l.text); }, 0);
      if (part < parts && at + s / 2 > per * part) part++;
      at += s;
      fam.units[u].forEach(function (l) { l.file = parts > 1 ? f + "." + part : f; });
    });
  });
  return lines;
}
// The sprite families a run in a stratum (wings.js WINGS) can need, besides ALWAYS: its monsters'
// lines and the problems of every band its path asks (wings.js PATHS: its band, its strands, and
// the earlier grades' facts it reviews). upto (optional): { band: the last level to load }, so a
// run loads the levels its chapter reaches, not a grade's every fact.
export function runSprites(wing, upto) {
  var I = index(), out = {};
  wing.pool.concat(wing.floors, [wing.boss]).forEach(function (n) { if (n !== "rescue" && n !== "pool") out["m-" + slug(n)] = true; });
  [wing.band].concat(Object.values(wing.strands || {}), pathBands(PATHS[wing.id])).forEach(function (band) {
    var top = upto && upto[band] != null ? upto[band] : Infinity;
    (I.uses[band] || []).forEach(function (fams, level) { if (fams && level <= top) Object.assign(out, fams); });
  });
  return Object.keys(out);
}
// A sprite file's family: "q-third-1-mul.2" is in "q-third-1-mul".
export function familyOf(file) { return file.replace(/\.\d+$/, ""); }

