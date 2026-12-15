// The learning engine (DESIGN.md §5): bands and their levels, per-fact mastery records, and
// choosing each problem on purpose. No DOM: runs in Node for the tests.
//
// A fact record: { b: box 0–4, n: times seen, c: right, ms: average answer time, t: last seen,
//   top: 1 once it has been mastered (box 4) and dropped out of it since; see topBox }.
//   Right and unhinted moves a fact up a box (two when fast, from box 1 on); a miss sends it to
//   box 0; a hinted answer changes nothing, so mastery needs solves without help.
import { facts } from "./problems.js";
import { coinFacts, coinFactOf, COIN_LEVELS, makeFacts, MAKE_LEVELS } from "./coins.js";
import { twoDigitFacts, twoLevel } from "./twodigit.js";
import { balanceFacts, balanceFactOf, inSet, moreFacts, lessFacts, moreFactOf, MORE_LEVELS, compare1000Facts } from "./balance.js";
import { hiddenFactOf, kinderHidden, firstHidden, secondHidden, canHide } from "./missing.js";
import { timesTens, fractionFacts, fractionFactOf, roundFacts, roundFactOf, rectFacts, rectFactOf, fracCompareFacts, twoStepFacts } from "./third.js";
import { threeFacts, threeFactOf, sumFacts, SUM_LEVELS } from "./three.js";
import { arrayFacts, arrayFactOf, ARRAY_LEVELS } from "./arrays.js";
import { clockFacts, clockFactOf, TIME_LEVELS } from "./clock.js";
import { patternFacts, patternFactOf, oddEvenFactOf, PATTERN_GAME_LEVELS } from "./patterns.js";
import { tfFacts, tfFactOf } from "./truefalse.js";
import { lineFacts, lineFactOf } from "./numberline.js";
import { pvFacts, pvFacts1, pvFactOf, PV_GAME_LEVELS } from "./placevalue.js";
import { dollarFacts, dollarFactOf, DOLLAR_GAME_LEVELS } from "./dollars.js";
import { shapeFacts, shapeFactOf, SHAPE_STRANDS, isDrawKey } from "./shapes.js";
import { flashFacts, flashFactOf, FLASH_LEVELS, COUNT_LEVELS } from "./flash.js";
import { chartFacts, chartFactOf, CHART_LEVELS } from "./charts.js";
import { lengthGameFacts, lengthGameFactOf, LENGTH_LEVELS } from "./length.js";
import { asks as asksOf, regroups } from "./traits.js";
import { storyFacts, storyFactOf } from "./stories.js";
import { bigCompareFacts, roundFacts4, addSub4, times10s, timesOne, timesTwo, divideOne, remFacts, remFactOf, exprFacts, exprFact, factorFacts, factorFactOf,
  equivFacts4, fracCompare4, fracOpFacts, fracTimesFacts, fracOpFact, decimalFacts, decFact, decCompareFacts, unitFacts, unitFact, rect4Facts,
  primeFacts, primeFactOf, moneyFacts, moneyFact } from "./fourth.js";
import { volumeFacts, placeFacts5, fracDecFacts, chapter2Facts, chapter3Facts, chapter4Facts, chapter5Facts, convFactOf, hierFactOf, ruleOrPlaneOf, orderFact, volFact, pvFact, fdFact, decOpFact, fracSumFact, mulFact, divFact, fracMulFact, fracDivFact } from "./fifth.js";
import { angleFacts, shapeAngleFacts, angleFact } from "./angles.js";

// One band per grade, K to 3rd (DESIGN.md §2, §4.1), each the facts of one stratum, with its
// levels in the order the school teaches them (Missouri Learning Standards and the school's
// curriculum guides). Which levels are open comes from the stratum's path (wings.js PATHS, DESIGN.md
// §4.3): its steps are these levels, opened a few at a time (openSteps, below).
// Strands are small bands a stratum gives one monster (Trollar's coins, Chompers' "which is
// more?" in the Cellar), asked on its floor, with their own levels. A band's levels are in its
// path's order, so skipping ahead (tiers) climbs the path.
const plain = (f) => !f.blank;
const within = (n) => (f) => plain(f) && ((f.op === "+" && f.ans <= n) || (f.op === "-" && f.x <= n));
const teen = (f) => plain(f) && ((f.op === "+" && (f.x === 10 || f.y === 10) && f.ans <= 20) || (f.op === "-" && f.x > 10 && f.x <= 20 && f.ans === 10));
// A double or near double (8 + 8, 7 + 8; 16 − 8, 15 − 7): Doublet's, 1st grade.
const nearDouble = (f) => plain(f) && ((f.op === "+" && Math.abs(f.x - f.y) <= 1) || (f.op === "-" && Math.abs(f.x - 2 * f.y) <= 1));
// Crossing 10: the ones make more than a ten (8 + 5, 13 + 9), or taking away needs to break one
// (13 − 4, 20 − 1). 9 + 1 and 13 + 7 only reach it.
const crosses = (f) => (f.op === "+" ? (f.x % 10) + (f.y % 10) > 10 : f.x > 10 && f.y % 10 > f.x % 10);
const times = (set) => (f) => f.op === "×" && (set.includes(f.x) || set.includes(f.y)) && f.x <= 10 && f.y <= 10;
const divide = (set) => (f) => f.op === "÷" && set.includes(f.y) && f.ans <= 10;
const tens = (f) => f.op === "×" && Math.max(f.x, f.y) >= 20;
const is = (op) => (f) => f.op === op;
const any = (...tests) => (f) => tests.some((t) => t(f));
const hidden = (f) => !!f.blank;
// A set of batch 2's facts (true or false, the number line, place value): its set's id.
const inTF = (...sets) => (f) => (f.op === "✓" || f.op === "✎") && sets.includes(f.set);
const onLine = (...sets) => (f) => f.op === "↔" && sets.includes(f.set);

export const BANDS = {
  // The Counting Cellar.
  kinder: {
    label: "Kindergarten", grade: 0, hearts: 7, fluentMs: 4000,
    facts: () => facts().concat(kinderHidden(), storyFacts(0)),
    levels: [
      { name: "Within 5, with zero", has: within(5) },
      { name: "Within 10", has: within(10) },
      // Story problems (stories.js), read aloud: adding and taking away within 10 (K.OA.A.1–2),
      // in the path's Within 10 step.
      { name: "Story problems", has: (f) => f.op === "W", fluentMs: 8000 },
      // In a K class's order (2026-12-07, wings.js PATHS.cellar): 10 and some more (with the teens
      // counted on two ten-frames), then make 10 and number bonds. The same facts in each.
      { name: "10 and some more", has: any(teen, (f) => hidden(f) && f.x === 10) },
      { name: "Make 10 and number bonds", has: (f) => hidden(f) && f.fact.ans <= 10 }
    ]
  },
  // The Balance Hall, in the order of its path (wings.js PATHS): within 20, crossing 10, doubles,
  // the equal sign, comparing, then tens.
  first: {
    label: "1st grade", grade: 1, hearts: 7, fluentMs: 4000,
    facts: () => facts().concat(balanceFacts(), firstHidden(), twoDigitFacts(), tfFacts(), storyFacts(1), pvFacts1()),
    levels: [
      // Within 10 and 10 and some more (10 + 6, 16 − 6) are the Cellar's: here, the rest of the
      // teens (13 + 4, 17 − 5; a teen take away a teen, 17 − 12, is left out to keep the level short).
      { name: "Within 20, not crossing 10", has: (f) => within(20)(f) && !within(10)(f) && !teen(f) && !crosses(f) && !(f.op === "-" && f.y > 10) },
      { name: "Crossing 10", has: (f) => within(20)(f) && crosses(f) && !nearDouble(f) && !hidden(f) },
      // The unknown addend (1.RA.A.4: 8 + □ = 13, 13 − □ = 5), with crossing 10 in the path (the
      // guide has it before the teens' other work); until 2026-12 part of the equal sign.
      { name: "Unknown addends", has: hidden },
      // Story problems within 20 (1.OA.A.1): adding to and taking from (the result or the change
      // unknown), putting together and taking apart, comparing. In the path's Crossing 10 step.
      { name: "Story problems", has: (f) => f.op === "W", fluentMs: 10000 },
      // Doubles and near doubles (Doublet, 1.RA.B.1): 8 + 8, 16 − 8, 7 + 8, 15 − 7.
      { name: "Doubles and near doubles", has: (f) => within(20)(f) && crosses(f) && nearDouble(f) },
      // The equal sign (1.OA.D.7): true or false and fix it (the Equal Twins), balancing both
      // sides (and Quizard's missing numbers).
      { name: "The equal sign", has: any(inSet("The other side"), inSet("Balance both sides"), inTF("tf10", "tf20", "fix10", "fix20")) },
      // Comparing with < = > (Chompers, 1.NBT.B.3): to 10, sums, then two-digit numbers.
      { name: "Compare with < = >", has: any(inSet("Compare to 10"), inSet("Compare sums"), inSet("Compare to 100")) },
      // Tens and ones (1.NBT.A, ★): a two-digit number from its blocks, and "34 is □ tens and □
      // ones" (placevalue.js pvFacts1), before adding and subtracting with them.
      { name: "Tens and ones", has: (f) => f.op === "#", fluentMs: 6000 },
      { name: "Add and subtract tens", has: twoLevel("Add tens", "Subtract tens", "10 more", "10 less", "Add tens to a number", "Subtract tens from a number") },
      // Two-digit plus one-digit, then two-digit plus two-digit (1.NBT.C.4), without regrouping and
      // then with it: moved here from the Mines' first levels (DESIGN.md §4.3, the Hall's step 9).
      // The same facts and keys, so what's learned here counts in the Mines, which keeps them for
      // 2nd grade's fluency within 100.
      { name: "Add two-digit numbers", has: twoLevel("Add ones", "Add tens and ones") },
      { name: "Add two-digit numbers, regrouping", has: twoLevel("Add and regroup") }
    ]
  },
  // The Crystal Mines: two-digit ± within 100, adding and subtracting mixed, then regrouping,
  // then place value to 1000 with base-ten blocks (Haberhasher), then 10 and 100 more or less
  // within 1000, then adding and subtracting within 1000 (2.NBT.B.7: adding without regrouping,
  // then with it, then subtracting the same way): the school's order (two-digit work, then
  // three-digit numbers, then three-digit work).
  second: {
    label: "2nd grade", grade: 2, hearts: 5, fluentMs: 6000, facts: () => twoDigitFacts().concat(secondHidden(), pvFacts(), storyFacts(2)),
    levels: [
      { name: "Add and subtract, no regrouping", has: twoLevel("Add ones", "Add tens and ones", "Subtract, no regrouping") },
      { name: "Add and subtract, regrouping", has: twoLevel("Add and regroup", "Subtract and regroup") },
      // Missing addends (2.NBT.B.9, ★; missing.js secondHidden): 38 + □ = 62, counted up.
      { name: "Missing addends within 100", has: (f) => f.set === "miss100", fluentMs: 8000 },
      // Story problems within 100, one step and then two (2.OA.A.1, taught in September with the
      // two-digit work): in the path's Two-digit add and subtract step.
      { name: "Story problems", has: (f) => f.op === "W" && f.set === "story", fluentMs: 12000 },
      { name: "Two-step story problems", has: (f) => f.op === "W" && f.set === "story2", fluentMs: 18000 },
      ...PV_GAME_LEVELS.map((l) => ({ name: l.name, has: (f) => f.op === "#" && l.sets.includes(f.set) })),
      { name: "10 and 100 more or less", has: twoLevel("10 more, 10 less to 1000", "100 more, 100 less") },
      // Three-digit work takes longer than the band's 6 s (fluentMs: the base before the digits).
      { name: "Add within 1000", has: twoLevel("Add within 1000"), fluentMs: 8000 },
      { name: "Add within 1000, regrouping", has: twoLevel("Add and regroup within 1000"), fluentMs: 10000 },
      { name: "Subtract within 1000", has: twoLevel("Subtract within 1000"), fluentMs: 8000 },
      { name: "Subtract within 1000, regrouping", has: twoLevel("Subtract and regroup within 1000"), fluentMs: 10000 },
      // The same standard past 100 (456 + □ = 800, 403 − □ = 245), after taking away.
      { name: "Missing addends within 1000", has: (f) => f.set === "miss1000", fluentMs: 10000 }
    ]
  },
  // The Tables Tower, in a 3rd grade class's order (2026-12-05), as its path goes: rounding (with
  // adding and subtracting within 1000, Margot-Rythm's addT strand), all of × before ÷, × tens,
  // area and perimeter, then fractions. (Until 2026-12-05: × and ÷, × tens and rounding,
  // fractions, then area and perimeter.)
  third: {
    label: "3rd grade", grade: 3, hearts: 5, fluentMs: 4000,
    facts: () => facts().concat(timesTens(), fractionFacts(), roundFacts(), rectFacts(), lineFacts(), fracCompareFacts(), twoStepFacts()),
    levels: [
      { name: "Rounding", has: is("≈") },
      { name: "× 0, 1, 2, 5 and 10", has: times([0, 1, 2, 5, 10]) },
      { name: "× 3, 4 and 6", has: times([3, 4, 6]) },
      { name: "× 7, 8 and 9", has: times([7, 8, 9]) },
      { name: "÷ 1, 2, 5 and 10", has: divide([1, 2, 5, 10]) },
      { name: "÷ 3, 4 and 6", has: divide([3, 4, 6]) },
      { name: "÷ 7, 8 and 9", has: divide([7, 8, 9]) },
      // Two steps with a letter for the unknown (3.RA.D.9, a priority standard; third.js
      // twoStepFacts): equations ("4 × 6 + 5 = n", "n = 30 − 3 × 7"), then short story problems,
      // read aloud. Two steps take longer than a fact, and a story has to be heard first.
      { name: "Two steps with n", has: (f) => f.op === "E" && f.set === "steps3", fluentMs: 12000 },
      { name: "Two-step stories", has: (f) => f.op === "E" && f.set === "story3", fluentMs: 20000 },
      { name: "× tens", has: tens },
      // Perimeter adds four sides: longer than a table fact.
      { name: "Area and perimeter", has: (f) => f.op === "▭" && (f.kind === "a" || f.kind === "p"), fluentMs: 8000 },
      // The guide's priority standards past a rectangle's area and perimeter (third.js
      // areaMoreFacts): add areas, a side from the area, any polygon's perimeter, and the same
      // perimeter with different areas on graph paper.
      { name: "More area and perimeter", has: (f) => f.op === "▭" && "dPcs".includes(f.kind), fluentMs: 10000 },
      // Fractions (3.NF.A): on a number line first (where's the dot, how many equal parts;
      // Halfling), then equal fractions, with the line from 0 to 2 (past 1, and 4/4 = 1) as
      // whole numbers as fractions.
      // The guide's first fractions topic, "Understand What a Fraction Is" (3.NF.A.2): some
      // parts of a shape shaded, the fraction typed top and bottom (numberline.js shadeFact).
      { name: "Fractions of a shape", has: onLine("shade") },
      { name: "Fractions on a number line", has: onLine("where", "parts") },
      { name: "Equal fractions", has: any(is("/"), onLine("past1")) },
      // Comparing fractions (3.NF.A.3d, a priority standard): Chompers visiting the Tower, and
      // Halfling, on the < = > keys. The Tower's only comparisons.
      { name: "Compare fractions", has: is("○") }
      // × and ÷ 11 and 12 aren't asked (2026-11-29; wings.js PATHS.tower says why): their facts
      // are in no level, so not in the pool, and their records stay.
    ]
  },
  // The Fraction Forge (DESIGN.md §4.4): 4th grade, in the order of the school's 4th grade guide:
  // numbers to a million (comparing, rounding, adding and subtracting), multiplying and dividing,
  // multi-step problems and factors, fractions, decimals, then geometry and measurement. Fixed
  // samples (fourth.js, angles.js); every answer a whole number, a remainder or a mixed number in
  // two slots. Its answers are long and worked in steps: fluent at 8 s (and a second a digit), and
  // the levels worked on paper have their own time (fluentMs, the base before the digits): a
  // 5-digit sum in columns, 1,526 × 4 or 936 ÷ 3 about 20 s, 27 × 23 about 30 s.
  fourth: {
    label: "4th grade", grade: 4, hearts: 5, fluentMs: 8000,
    facts: () => bigCompareFacts().concat(roundFacts4(), addSub4(), times10s(), timesOne(), timesTwo(), divideOne(), remFacts(), exprFacts(), factorFacts(),
      equivFacts4(), fracCompare4(), fracOpFacts(), fracTimesFacts(), decimalFacts(), decCompareFacts(), angleFacts(), shapeAngleFacts(), rect4Facts(), unitFacts(), primeFacts(), moneyFacts(), storyFacts(4)),
    levels: [
      ["Compare to a million", "cmp1m"], ["Round to any place", "round4"], ["Add and subtract to a million", "addsub4", 16000],
      ["× 10, 100 and 1000", "x10"], ["Multiply by one digit", "x1", 16000, 3], ["Two-digit × two-digit", "x2", 27000],
      ["Divide by one digit", "div1", 18000, 3], ["Remainders", "rem", 18000], ["Multi-step and variables", "expr", 15000],
      // Word problems (stories.js, read aloud; 4.RA.A.1–3, the guide's "Solve multi-step word
      // problems including variables and remainders"): times as many and two steps with the four
      // operations, then a remainder to interpret. A story is heard first, then worked a step at
      // a time on paper.
      ["Word problems", "story4", 24000], ["Remainder stories", "storyR", 18000],
      ["Factors and multiples", "factors"], ["Prime or composite", "prime"],
      ["Equivalent fractions", "equiv4"], ["Compare fractions", "cmpfrac"], ["Add and subtract fractions", "fracops", 12000], ["A fraction times a whole", "fractimes"],
      ["Tenths and hundredths", "dec"], ["Compare decimals", "cmpdec"],
      ["Angles", "angles"], ["Classify shapes", "classify"], ["Area and perimeter", "rect4", 12000], ["Measurement", "units"],
      // Measurement word problems (4.GM.C.7, ★): change to the smaller unit, then add or take away
      // (3 ft − 20 in = □ in).
      ["Measurement stories", "storyU", 20000], ["Money with a decimal point", "money4", 15000]
    ].map(([name, set, fluentMs, effort]) => Object.assign({ name, has: (f) => f.set === set }, fluentMs ? { fluentMs } : {}, effort ? { effort } : {}))
  },
  // The Parenthesis Pyramid (DESIGN.md §4.7): 5th grade, in the order of the school's 5th grade
  // guide. Chapter 1 so far (fifth.js): volume (unit cubes, then the formulas), place value to
  // billions and thousandths, and fractions and decimals changed into each other and compared.
  // Decimals are typed with the . key (keypads.js), fractions whole in two slots. Asked in the
  // Parenthesis Pyramid (wings.js), its path's chapter 1.
  fifth: {
    label: "5th grade", grade: 5, hearts: 5, fluentMs: 8000,
    facts: () => volumeFacts().concat(placeFacts5(), fracDecFacts(), chapter2Facts(), chapter3Facts(), chapter4Facts(), chapter5Facts()),
    levels: [
      ["Volume with cubes", "volcubes"], ["Volume formulas", "volformula", 12000],
      ["Place value to billions and thousandths", "pv5", 12000], ["Fractions and decimals", "fracdec", 10000],
      // Chapter 2 (5.NBT.A.2–4, 5.NBT.B.7, 5.NF.B.6): decimals compared and rounded, powers of 10,
      // adding and subtracting decimals, then unlike fractions and mixed numbers.
      ["Compare and round decimals", "cmpround5", 10000], ["Powers of 10", "pow10", 10000], ["Add and subtract decimals", "decops", 15000],
      ["Add and subtract unlike fractions", "unlike", 15000], ["Mixed numbers with unlike fractions", "unlikemix", 20000],
      // Chapter 3 (5.NBT.B.5–7, 5.NF.B.4–7): multiplying and dividing whole numbers and decimals
      // (written work, as the Forge's two-digit × two-digit), then multiplying fractions and
      // dividing unit fractions.
      ["Multiply whole numbers and decimals", "mul5", 27000, 3], ["Divide by two digits and decimals", "div5", 27000, 3],
      ["Multiply fractions", "fracmul", 15000], ["Divide unit fractions", "fracdiv", 12000],
      // Chapter 4 (5.GM.D.8–9, 5.GM.A.3): converting units both ways and the multi-step stories,
      // then shapes in a hierarchy (always, sometimes or never) and prisms and pyramids counted.
      // Its line plots (5.DS.A.2) are Graphzilla's strand, chartsP.
      ["Convert units", "conv5", 12000], ["Conversion stories", "convstory5", 25000, 2],
      ["Shapes in a hierarchy", "hier5"], ["Prisms and pyramids", "solids5", 10000],
      // Chapter 5 (5.RA.A–B, 5.GM.C): patterns from two rules, order of operations (parentheses,
      // then brackets and written phrases), and the coordinate plane (reading a point, then
      // plotting one, the two rules' pairs too). Its line graphs are Graphzilla's (chartsP).
      ["Patterns from two rules", "rules5", 10000], ["Order of operations", "order5", 12000], ["Brackets and written expressions", "brackets5", 15000],
      ["Read a point", "read5", 8000], ["Plot a point", "plot5g", 10000]
    ].map(([name, set, fluentMs, effort]) => Object.assign({ name, has: (f) => f.set === set }, fluentMs ? { fluentMs } : {}, effort ? { effort } : {}))
  },
  // Coins in the Cellar (K): find the coin, and what each is worth.
  coinsK: { label: "Coins", strand: true, hearts: 7, fluentMs: 5000, facts: coinFacts, levels: COIN_LEVELS.slice(0, 2) },
  // Coin values in the Hall (1st grade, 1.GM.C.9: each coin's worth): Trollar visits with the
  // Cellar's "each coin" (the same keys, so what was learned there counts here).
  coinsH: { label: "Coin values", strand: true, hearts: 7, fluentMs: 5000, facts: coinFacts, levels: [COIN_LEVELS[1]] },
  // Counting coins in the Mines (2nd grade; 1st grade's counting comes along).
  // Then dollars (2.GM.D.12): bills alone, then bills and coins, typed as dollars and cents.
  // Then making an amount with coins (2.GM.D.13, coins.js MAKE_LEVELS): dimes and pennies, nickels
  // too, then any coins, put on Trollar's counter. Last, as the guide has it after counting.
  coins: { label: "Counting coins", strand: true, hearts: 5, fluentMs: 5000, facts: () => coinFacts().concat(dollarFacts(), makeFacts()),
    levels: COIN_LEVELS.slice(2).map((l) => ({ name: l.name, has: (f) => f.op === "¢" && !f.find && !f.make && !COIN_LEVELS[1].has(f) && l.has(f) }))
      .concat(DOLLAR_GAME_LEVELS.map((l) => ({ name: l.name, has: (f) => f.op === "$" && f.set === l.set })), MAKE_LEVELS) },
  // The dot flash (K.NS.B.8): Pipsqueak in the Cellar. How many dots at a glance, on dice and
  // five-frames to 3, then to 5, then dominoes and small groups; then his dice sums (3 + 5 as two
  // dice: the band's facts, the same keys, within 10), the numbers after the dots, as the K
  // guide's subitizing leads into adding. A strand (like which is more), so it doesn't hold up
  // the Cellar's 60% and nobody's open levels change; fluent at 5 s.
  flashK: { label: "Dot flash", strand: true, hearts: 7, fluentMs: 5000,
    facts: () => flashFacts().concat(facts().filter((f) => f.op === "+" && f.x >= 1 && f.x <= 6 && f.y >= 1 && f.y <= 6 && f.ans <= 10)),
    // Then counting a set (K.NS.B, flash.js COUNT_LEVELS): 6 to 10 before the dice sums, 11 to 20
    // after them, with the teens (the path's order).
    levels: FLASH_LEVELS.concat(COUNT_LEVELS[0]).map((l) => ({ name: l.name, has: (f) => l.keys.includes(f.key) }))
      .concat([{ name: "Dice sums", has: is("+") }, { name: COUNT_LEVELS[1].name, has: (f) => COUNT_LEVELS[1].keys.includes(f.key) }]) },
  // Which is more, and which is less (K): Chompers in the Cellar.
  more: { label: "Which is more", strand: true, hearts: 7, fluentMs: 4000, facts: () => moreFacts().concat(lessFacts()), levels: MORE_LEVELS },
  // Three numbers (1st grade): Triceraplus in the Hall, 4 + 3 + 6 with a ten to find. A second more
  // than the Hall's time, for reading three numbers.
  three: { label: "Three numbers", strand: true, hearts: 7, fluentMs: 5000, facts: threeFacts, levels: [{ name: "Three numbers", has: is("Σ") }] },
  // Comparing three-digit numbers (2nd grade, 2.NBT.A.4): Chompers in the Mines, "345 ○ 354".
  cmpM: { label: "Compare to 1000", strand: true, hearts: 5, fluentMs: 6000, facts: compare1000Facts, levels: [{ name: "Compare three-digit numbers", has: is("○") }] },
  // Adding up to four two-digit numbers (2nd grade, 2.NBT.B.7): Triceraplus visiting the Mines,
  // three numbers, then four. Reading and adding four numbers takes a while: 9 s.
  sumsM: { label: "Up to four numbers", strand: true, hearts: 5, fluentMs: 9000, facts: sumFacts, levels: SUM_LEVELS.map((l) => ({ name: l.name, has: (f) => f.op === "Σ" && f.set === l.n })) },
  // 3rd grade's fluency adding and subtracting within 1000 (3.NBT.A.2, a priority standard):
  // Margot-Rythm in the Tables Tower, the first step of its path with rounding. The Mines'
  // three-digit facts (the same keys, so what was learned there counts here), adding, then
  // subtracting.
  addT: { label: "Add and subtract to 1000", strand: true, hearts: 5, fluentMs: 6000, facts: twoDigitFacts,
    levels: [{ name: "Add within 1000", has: twoLevel("Add within 1000", "Add and regroup within 1000"), fluentMs: 10000 }, { name: "Subtract within 1000", has: twoLevel("Subtract within 1000", "Subtract and regroup within 1000"), fluentMs: 10000 }] },
  // Arrays (2nd grade): Squaresquatch in the Mines, rows of dots added as equal rows.
  arrays: { label: "Arrays", strand: true, hearts: 5, fluentMs: 6000, facts: arrayFacts, levels: ARRAY_LEVELS },
  // Telling time (Tick-Tockus, js/clock.js), a strand in each stratum it visits: hours and half
  // hours in the Hall (1st grade), 5 minutes in the Mines (2nd), the minute and elapsed time in
  // the Tower (3rd). Reading a clock takes longer than a sum, so a second or more extra.
  timeH: { label: "Time: hours", strand: true, hearts: 7, fluentMs: 6000, facts: clockFacts, levels: levelsOf(TIME_LEVELS, "hall") },
  timeM: { label: "Time: 5 minutes", strand: true, hearts: 5, fluentMs: 7000, facts: clockFacts, levels: levelsOf(TIME_LEVELS, "mines") },
  timeT: { label: "Time: minutes", strand: true, hearts: 5, fluentMs: 8000, facts: clockFacts, levels: levelsOf(TIME_LEVELS, "tower") },
  // What comes next (Slimelipsis, js/patterns.js): counting on and back in the Cellar (K), to 120
  // and by 5s in the Hall (1st), by 2s and 100s, what's missing, and odd and even in the Mines (2nd).
  patK: { label: "Patterns: count on", strand: true, hearts: 7, fluentMs: 5000, facts: patternFacts, levels: levelsOf(PATTERN_GAME_LEVELS, "cellar", ["ones", "back", "tens", "decades"]) },
  patH: { label: "Patterns: to 120", strand: true, hearts: 7, fluentMs: 5000, facts: patternFacts, levels: levelsOf(PATTERN_GAME_LEVELS, "hall") },
  // Patterns from a rule (4th grade, 4.RA.C): Slimelipsis visiting the Fraction Forge.
  patF: { label: "Patterns: rules", strand: true, hearts: 5, fluentMs: 6000, facts: patternFacts, levels: levelsOf(PATTERN_GAME_LEVELS, "forge") },
  patM: { label: "Patterns: skip counting", strand: true, hearts: 5, fluentMs: 6000, facts: patternFacts, levels: levelsOf(PATTERN_GAME_LEVELS, "mines", ["hundreds", "middle", "twos", "oddeven20", "oddeven100"]) },
  // Shapes (Polly-Gon, js/shapes.js), a strand in each stratum: drawing and naming circles,
  // squares, triangles, rectangles and hexagons, their sides and corners, in the Cellar (K);
  // sides and corners whatever the shape, then halves and fourths, in the Hall (1st); sides,
  // corners and a cube's faces, equal shares, and rows and columns of squares in the Mines (2nd);
  // quadrilaterals and unit fractions in the Tower (3rd, strict: its square and rectangle are told
  // apart more closely). Drawing a shape takes longer than tapping a number: 6 s (7 s in the
  // Mines, where the squares in all are counted by rows).
  shapesK: { label: "Shapes", strand: true, hearts: 7, fluentMs: 6000, facts: shapeFacts, levels: shapeLevels("shapesK") },
  shapesH: { label: "Shapes: halves and fourths", strand: true, hearts: 7, fluentMs: 6000, facts: shapeFacts, levels: shapeLevels("shapesH") },
  shapesM: { label: "Shapes: equal shares", strand: true, hearts: 5, fluentMs: 7000, facts: shapeFacts, levels: shapeLevels("shapesM") },
  // (Its shape categories count right angles with 4th grade's keys, angles.js "∠R:…".)
  shapesT: { label: "Shapes: quadrilaterals", strand: true, hearts: 5, fluentMs: 6000, strict: true, facts: () => shapeFacts().concat(shapeAngleFacts()), levels: shapeLevels("shapesT") },
  // Reading charts (Graphzilla, js/charts.js, batch 3), a strand in each stratum of its grade: tally
  // charts and picture charts in the Hall (1st grade), picture graphs and bar graphs in the Mines
  // (2nd), scaled ones in the Tower (3rd), frequency tables, line plots and graphs by 10s in the
  // Forge (4th). Reading a chart and counting along it takes longer than a fact from memory.
  chartsH: { label: "Charts: tally and picture", strand: true, hearts: 7, fluentMs: 7000, facts: chartFacts, levels: levelsOf(CHART_LEVELS, "hall") },
  chartsM: { label: "Charts: bar graphs", strand: true, hearts: 5, fluentMs: 7000, facts: chartFacts, levels: levelsOf(CHART_LEVELS, "mines") },
  chartsT: { label: "Charts: scaled graphs, line plots", strand: true, hearts: 5, fluentMs: 8000, facts: chartFacts, levels: levelsOf(CHART_LEVELS, "tower") },
  chartsF: { label: "Charts: line plots", strand: true, hearts: 5, fluentMs: 9000, facts: chartFacts, levels: levelsOf(CHART_LEVELS, "forge") },
  // The Pyramid's (5th grade): line plots in halves and fourths of an inch, the median and the
  // outlier (5.DS.A.2, ★, chapter 4). Its line graphs come with chapter 5.
  chartsP: { label: "Charts: line plots and graphs", strand: true, hearts: 5, fluentMs: 9000, facts: chartFacts, levels: levelsOf(CHART_LEVELS, "pyramid") },
  // Measuring length (Rulerpillar, js/length.js, batch 3), a strand in each stratum of its grade:
  // longer or shorter in the Cellar (K); the longest and shortest, a string, cubes and paper clips,
  // measured right? in the Hall (1st, a priority standard); rulers and tapes, not from 0, more or
  // fewer units, estimating, how much longer, adding and subtracting lengths in the Mines (2nd,
  // priority standards). Reading a ruler takes a moment longer than a fact from memory.
  lengthK: { label: "Length: longer or shorter", strand: true, hearts: 7, fluentMs: 5000, facts: lengthGameFacts, levels: levelsOf(LENGTH_LEVELS, "cellar") },
  lengthH: { label: "Length: units", strand: true, hearts: 7, fluentMs: 6000, facts: lengthGameFacts, levels: levelsOf(LENGTH_LEVELS, "hall") },
  lengthM: { label: "Length: rulers", strand: true, hearts: 5, fluentMs: 7000, facts: lengthGameFacts, levels: levelsOf(LENGTH_LEVELS, "mines") }
};
// A shape strand's levels (shapes.js SHAPE_STRANDS), each holding its keys.
function shapeLevels(strand) { return SHAPE_STRANDS[strand].map((l) => ({ name: l.name, has: (f) => l.keys.includes(f.key) })); }
// What a drawn shape hits for (app.js; shapes.js): the strand's typical answer, the mean of its
// counting facts' answers (4 in the Cellar and the Hall, 6 in the Mines, 5 in the Tower), so a
// drawing is neither a weak nor a big hit and a fight lasts the same; a shape's sides would make a
// circle (none) a wasted turn and a hexagon worth twice a triangle.
const hitCache = {};
export function drawHit(bandKey) {
  if (hitCache[bandKey]) return hitCache[bandKey];
  const counts = pool(bandKey).filter((f) => !isDrawKey(f.key));
  return (hitCache[bandKey] = Math.max(1, Math.round(counts.reduce((t, f) => t + f.ans, 0) / (counts.length || 1))));
}
// A strand's levels from a module's level list (TIME_LEVELS, PATTERN_GAME_LEVELS): the ones for
// one stratum, each holding the facts of its set; in `order` (their ids) when the path takes them
// in another order than the list.
function levelsOf(list, stratum, order) {
  const ls = list.filter((l) => l.stratum === stratum);
  if (order) ls.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return ls.map((l) => ({ name: l.name, has: (f) => f.set === l.id }));
}
// A tier counts as known for skipping ahead (frontier) at this share learned.
export const TIER_KNOWN = 0.7;
const BOX_MAX = 4;
// Review spacing by box: a box-3 fact comes back after 10 minutes, box 4 after a day.
const DUE_MS = { 3: 10 * 60e3, 4: 24 * 3600e3 };

// One key per fact. Turnarounds share a key for + and × (3 + 4 is 4 + 3); − and ÷ don't. Facts
// that carry a key of their own (coins, comparing, balancing, □ facts, fractions, rounding,
// rectangles) keep it.
export function keyOf(f) {
  if (f.key && !"+-×÷".includes(f.key[0])) return f.key;
  if (f.op === "+" || f.op === "×") return f.op + Math.min(f.x, f.y) + "," + Math.max(f.x, f.y);
  return f.op + f.x + "," + f.y;
}
// The scratch pad (app.js): the kinds of problem worked on paper in class get a ✏️ by the problem
// that turns the monster's box (or a chest's lock card) into a chalkboard. This one function
// decides, so it's easy to tune:
// - 4th grade's paper-work sets (fourth.js): adding and subtracting to a million, × one digit,
//   two-digit × two-digit, dividing by one digit, remainders, and multi-step problems;
// - any + or − with a three-digit number (100 or more), regrouping or not: 2nd grade's guide asks
//   for three-digit adding and subtracting "with and without regrouping using at least one
//   strategy" and to "justify answers by ... drawn, or written means" (2.NBT.B.8, a priority
//   standard; 2026-11-29: 157 + 831 had no ✏️);
// - any + or − of two numbers of 10 or more that regroups in some place (traits.js regroups, the
//   same test as Margot-Rythm's Carry the One), in any band: the Hall's two-digit adding with
//   regrouping;
// - but never 10 or 100 more or less (345 + 100, 405 − 10): the guide has those done mentally
//   (2.NBT.B.10), even when they regroup (395 + 10);
// - sums of several numbers of 10 or more (Triceraplus in the Mines), stacked or not.
// Never a one-digit fact, nor a two-digit + or − that doesn't regroup (fluency within 100,
// 2.NBT.B.6). p: a problem, or a fact's key.
// The curriculum audit (2026-12) added, as the guides have them drawn or written:
// - lengths within 100 (ℓ adding, taking away and "how much longer?" with a length of 20 or more);
// - area: adding areas (▭d), the perimeter of an L-shape or a polygon (▭P), comparing two
//   rectangles (▭c);
// - a chart's total or difference over 20;
// - elapsed time across the hour (how long, and minutes later);
// - bills and coins ($ with both);
// - 4th grade: money with a decimal point (money4), area and perimeter (rect4), angles that add up
//   (∠a), factors past the tables (a quotient over 10), comparing unlike fractions (cmpfrac), and
//   converting units by 16 or 24 and the like (not × 10, 100, 1000 or 60);
// - 1st grade (band "first" only, keys shared with the Mines): two-digit + two-digit without
//   regrouping.
// And took away: 20 − 11 … 20 − 19 (taking away within 20 is done mentally: only a bigger number
// over 20), and + or − of two multiples of ten (70 + 30, 100 − 20: 7 tens and 3 tens).
export const SCRATCH_SETS = ["addsub4", "x1", "x2", "div1", "rem", "expr", "money4", "rect4", "cmpfrac"];
let scratchCache = null;
const SCRATCH_ASKS = ["t", "to", "m", "f"]; // a chart's total, more and fewer
export function scratchable(p, band) {
  if (typeof p === "string") p = p ? factOf(p) : null;
  if (!p) return false;
  if (!scratchCache) scratchCache = new Set(BANDS.fourth.facts().filter((f) => SCRATCH_SETS.includes(f.set)
    || (f.op === "F" && f.ans > 10) || (f.op === "u" && ![10, 100, 1000, 60].includes(f.per)) || (f.op === "∠" && f.kind === "add")).map(keyOf));
  if (p.key && scratchCache.has(p.key)) return true;
  // 3rd grade's two steps with n (third.js): written down, a step at a time.
  if (p.op === "E") return true;
  // 5th grade's decimal sums (lined up at the point) and unlike fractions (a common bottom found).
  if ((p.op === "A" && p.kind === "s") || (p.op === "S" && (p.kind === "u" || p.kind === "m"))) return true;
  // and its multiplying and dividing (an area model, partial quotients, tenths worked out).
  if (p.op === "X" || p.op === "Y" || (p.op === "C" && p.kind === "s")) return true;
  // Order of operations with three steps or more, or brackets: written down a step at a time.
  if (p.op === "O" && (p.steps.length >= 3 || p.kind === "w")) return true;
  // 2nd grade's story problems (stories.js), worked in two-digit numbers, and 4th grade's word
  // problems, written as an equation and worked a step at a time.
  if (p.op === "W") return p.grade === 2 || p.grade === 4;
  if (p.op === "Σ") return Array.isArray(p.nums) && p.nums.length > 1 && p.nums.every((n) => n >= 10);
  if (p.op === "ℓ") return p.kind === "addsub" && Math.max(p.a, p.b) >= 20;
  if (p.op === "▭") return "dPc".includes(p.kind);
  if (p.op === "▥") return !!p.ask && SCRATCH_ASKS.includes(p.ask.k) && p.ans > 20;
  if (p.op === "⌚") return (p.kind === "long" || p.kind === "add") && p.h2 !== p.h;
  if (p.op === "$") return p.kind === "mixed";
  if (p.op !== "+" && p.op !== "-") return false;
  // 10 or 100 more or less, mental: adding 10 or 100 (either addend), or taking 10 or 100 away (not
  // 100 − 77, which regroups across the zeros).
  const ten = (n) => n === 10 || n === 100;
  if (p.op === "+" ? ten(p.x) || ten(p.y) : ten(p.y)) return false;
  if (p.x % 10 === 0 && p.y % 10 === 0) return false; // whole tens: mental
  if (p.op === "-" && p.x <= 20) return false; // within 20: mental
  if (Math.max(p.x, p.y) >= 100) return true; // within 1000: worked, regrouping or not
  if (band === "first" && p.op === "+" && Math.min(p.x, p.y) >= 10 && Math.max(p.x, p.y) < 100) return true;
  return Math.min(p.x, p.y) >= 10 && regroups(p);
}
// The ten-frame pad (tenframe.js, app.js): the problems worked on two ten-frames in class get a ✏️
// that opens the frames instead of the chalkboard. A rule of its own, apart from scratchable's
// written work (they never overlap):
// - adding two numbers of 1 to 10 that make 10 or more, up to 20: K's make 10 (7 + □ = 10) and 10
//   and some more (10 + 4, 10 + □ = 14), and K and 1st grade's sums that cross 10 (9 + 5, 8 + 7),
//   doubles and near doubles past 10 (8 + 8, 7 + 8), 1st grade's unknown addends (8 + □ = 13), and
//   any of these with a number hidden (Quizard);
// - three one-digit numbers (1st grade's 4 + 6 + 3);
// - the teen take-aways counted back through 10 (13 − 4: back 3 to 10, then 1 more), the hint's
//   "back to 10" kind: not a double (16 − 8) nor close numbers (12 − 8, thought of as adding), and
//   not when the ones are enough (15 − 3).
// Never Pipsqueak's dice (counted by sight). p: a problem, or a fact's key.
export function tenFrameable(p) {
  if (typeof p === "string") p = p ? factOf(p) : null;
  if (!p || p.dice) return false;
  const one = (n) => Number.isInteger(n) && n >= 1 && n <= 9;
  if (p.op === "Σ") return Array.isArray(p.nums) && p.nums.length === 3 && p.nums.every(one) && p.ans <= 20;
  if (p.blank && p.op === "-") return false;
  const f = p.blank ? p.fact : p;
  if (!f || !Number.isInteger(f.x) || !Number.isInteger(f.y)) return false;
  if (p.op === "+") return f.x >= 1 && f.y >= 1 && f.x <= 10 && f.y <= 10 && f.ans >= 10;
  if (p.op === "-") {
    const { x, y } = f, more = x - 10, ans = x - y;
    return x > 10 && x < 20 && one(y) && y > more && ans > y;
  }
  return false;
}
// The scratch pad's frame (DESIGN.md §5.3, the 4th grade guide's area model): for × one digit and
// two-digit × two-digit, the rectangle cut by place, its sides labeled (884 × 6: 800 | 80 | 4 by
// 6; 27 × 23: 20 | 7 by 20 | 3) and its boxes empty, for the kid to fill in and add up. Only a
// guide drawn under the chalk: never read. null for anything else.
let frameSets = null;
const placesOf = (n) => { const s = String(n); return [...s].map((d, i) => Number(d) * 10 ** (s.length - 1 - i)).filter(Boolean); };
export function scratchFrame(p) {
  if (!p || p.op !== "×") return null;
  if (!frameSets) frameSets = new Set(BANDS.fourth.facts().filter((f) => f.set === "x1" || f.set === "x2").map(keyOf));
  if (!frameSets.has(keyOf(p)) && !frameSets.has(p.key)) return null;
  const big = Math.max(p.x, p.y), small = Math.min(p.x, p.y);
  return { cols: placesOf(big), rows: small >= 10 ? placesOf(small) : [small] };
}
// A problem for a key, turned around half the time for + and ×.
export function factOf(key, rnd) {
  const own = { "¢": coinFactOf, "○": balanceFactOf, "=": balanceFactOf, "□": hiddenFactOf, "M": moreFactOf, "L": moreFactOf, "/": fractionFactOf, "≈": roundFactOf, "▭": rectFactOf, "Σ": threeFactOf, "▦": arrayFactOf, "⌚": clockFactOf, "…": patternFactOf, "◐": oddEvenFactOf, "✓": tfFactOf, "✎": tfFactOf, "↔": lineFactOf, "#": pvFactOf, "$": dollarFactOf, "◇": shapeFactOf, "⁙": flashFactOf, "▥": chartFactOf, "ℓ": lengthGameFactOf,
    "R": remFactOf, "E": exprFact, "F": factorFactOf, "ƒ": fracOpFact, "d": decFact, "u": unitFact, "∠": angleFact, "P": primeFactOf, "D": moneyFact, "W": storyFactOf,
    "V": volFact, "N": pvFact, "Q": fdFact, "A": decOpFact, "S": fracSumFact, "X": mulFact, "Y": divFact, "T": fracMulFact, "U": fracDivFact, "C": convFactOf, "H": hierFactOf, "B": ruleOrPlaneOf, "G": ruleOrPlaneOf, "O": orderFact }[key[0]];
  if (own) return own(key, rnd);
  const op = key[0], [a, b] = key.slice(1).split(",").map(Number);
  const flip = (op === "+" || op === "×") && (rnd || Math.random)() < 0.5;
  const x = flip ? b : a, y = flip ? a : b;
  const ans = { "+": x + y, "-": x - y, "×": x * y, "÷": x / y }[op];
  return { op, x, y, ans, q: x + " " + (op === "-" ? "−" : op) + " " + y, key };
}

// The band's facts, each once, with the first level that has it: [{ key, op, ans, level }].
const poolCache = {};
export function pool(bandKey) {
  if (poolCache[bandKey]) return poolCache[bandKey];
  const band = BANDS[bandKey], seen = {}, out = [];
  for (const f of (band.facts || facts)()) {
    const key = keyOf(f);
    if (seen[key]) continue;
    const level = band.levels.findIndex((l) => l.has(f));
    if (level < 0) continue;
    seen[key] = true;
    out.push(f.hit != null ? { key, op: f.op, ans: f.ans, hit: f.hit, level } : { key, op: f.op, ans: f.ans, level }); // hit: what it hits for, when not its answer (which is less: the bigger, Chompers eats it)
  }
  return (poolCache[bandKey] = out);
}

export function learned(rec) { return !!rec && rec.b >= 3; }
export function mastered(rec, fluentMs) { return !!rec && rec.b >= BOX_MAX && rec.ms > 0 && rec.ms < fluentMs; }

/* ---------- paths, the window and chapters (DESIGN.md §4.3) ----------
   A stratum's path (wings.js PATHS) is its steps in teaching order. A step is a few levels of
   bands or strands ({ parts: [[band, level]] }), so fact keys and records never change, with flags:
   priority (opens the next stratum), ongoing (open from the start and kept open: counting,
   comparing), review (an earlier grade's facts, mixed in as reviews, never new), and the chapter
   it's in. About WINDOW new steps are open at once; the next one joins when one of them (usually
   the oldest) is JOIN_AT learned. A step past the player's chapter never opens: chapters open by
   beating the mega bosses (wings.js). */
export const WINDOW = 3, JOIN_AT = 0.4;
// A big step (Money's 138 problems, three-digit place value's 113) also stops being new once
// JOIN_N of its problems are learned, so it doesn't hold a place in the window for ever while it's
// worked through (2026-11-28: the Mines' Money, asked only by Trollar, held one for 13 depths).
export const JOIN_N = 20;
// A step's facts, each key once: [{ key, op, ans, level, band }].
const stepCache = new WeakMap();
export function stepFacts(step) {
  if (stepCache.has(step)) return stepCache.get(step);
  const seen = new Set(), out = [];
  for (const [band, level] of step.parts) for (const f of pool(band)) if (f.level === level && !seen.has(f.key)) { seen.add(f.key); out.push(Object.assign({ band }, f)); }
  stepCache.set(step, out);
  return out;
}
// The share of a step's facts learned (box 3+).
export function stepShare(step, recs) {
  const fs = stepFacts(step);
  return fs.length ? fs.filter((f) => learned(recs[f.key])).length / fs.length : 1;
}
// Is a step still new (holding a place in the window): under JOIN_AT learned and under JOIN_N of
// its problems learned.
export function stepNew(step, recs) {
  const fs = stepFacts(step);
  if (!fs.length) return false;
  const n = fs.filter((f) => learned(recs[f.key])).length;
  return n / fs.length < JOIN_AT && n < JOIN_N;
}
// A step can't hold its place in the window for ever. Its problems come from its monsters, and a
// stratum has many, so a step whose only monster is rare (comparing, asked only by Chompers in the
// Hall) could sit in the window run after run, hardly asked, while the steps behind it waited.
// After each run, every step that was new at its start, is still new, and met none of its
// monsters in it has waited a run (waitRun, saved per stratum as wings[id].waits: { step name:
// runs }, which only grows). A new step that has waited STUCK_RUNS runs and still has fewer than
// STUCK_SEEN of its facts seen (it has hardly had a chance) stops counting toward WINDOW: the next
// step joins, and the stuck one stays open and keeps going (its monsters still come up more,
// wings.js runFloors). A step that has been practised, however slowly it's learned, doesn't stick:
// its monster has been coming, so a learner still works on about WINDOW steps at a time. (Once a
// stuck step's facts have been seen it counts again; the step that joined stays, wings[id].steps.)
export const STUCK_RUNS = 3, STUCK_SEEN = 0.25;
// The share of a step's facts seen at least once.
export function stepSeen(step, recs) {
  const fs = stepFacts(step);
  return fs.length ? fs.filter((f) => recs[f.key] && recs[f.key].n).length / fs.length : 1;
}
// The steps open to a player: { open: [step indexes], window: [the new steps, oldest first],
// stuck: [new steps that waited too long, open but no longer counted in the window], joined: how
// many of the path's new steps have joined so far }.
// Ongoing and review steps are open from the start. The rest join in order, WINDOW at first; a
// step stops being new once it's JOIN_AT learned or JOIN_N of its problems are (stepNew), and then the next one joins, so there are never
// more than WINDOW new ones besides stuck ones (a step already learned, skipped ahead or placed,
// joins and is done at once). None past `chapter`. `had` (saved): the most that ever joined, so a
// step stays open after a miss takes a fact back out of learned. `waits` (saved): the runs each
// step has waited (waitRun). `kept` (saved, wings[id].kept): the first this many new steps stay
// open whatever the chapter, set only when a path was reordered (wings.js convertWing), so a step
// that was open before a move to a later chapter doesn't close.
export function openSteps(path, recs, chapter = 1, had = 0, waits = {}, kept = 0) {
  const open = [], joined = [], fresh = (i) => stepNew(path[i], recs);
  const stuck = (i) => fresh(i) && ((waits || {})[path[i].name] || 0) >= STUCK_RUNS && stepSeen(path[i], recs) < STUCK_SEEN, counts = (i) => fresh(i) && !stuck(i);
  path.forEach((s, i) => { if ((s.ongoing || s.review) && s.chapter <= chapter) open.push(i); });
  const main = path.map((_, i) => i).filter((i) => !path[i].ongoing && !path[i].review);
  let k = 0;
  while (k < main.length && (k < kept || (path[main[k]].chapter <= chapter && (k < had || joined.filter(counts).length < WINDOW)))) { joined.push(main[k]); open.push(main[k]); k++; }
  return { open: open.sort((a, b) => a - b), window: joined.filter(counts), stuck: joined.filter(stuck), joined: k };
}
// At a run's start: the names of the steps in its window.
export const waitFrom = (path, window) => window.map((i) => path[i].name);
// At its end: each of those steps still new whose monsters weren't among the run's floors (met:
// the monsters fought, by name) has waited one more run. Changes and returns `waits`.
export function waitRun(path, from, met, recs, waits = {}) {
  for (const name of from || []) {
    const s = path.find((x) => x.name === name);
    if (s && stepNew(s, recs) && !s.monsters.some((n) => met.includes(n))) waits[name] = (waits[name] || 0) + 1;
  }
  return waits;
}
// How many chapters a path has.
export const chaptersOf = (path) => Math.max(...path.map((s) => s.chapter));
// A band's levels open in these steps: { levels: [indexes], review: [the ones open only as a
// review step's, whose facts are never new], steps: [each open step's levels in this band, in the
// path's order, review steps left out] (choose takes new facts from every one of them in turn) }.
export function openLevels(path, open, band) {
  const levels = new Set(), taught = new Set(), steps = [];
  for (const i of [...open].sort((a, b) => a - b)) {
    const mine = path[i].parts.filter(([b]) => b === band).map(([, L]) => L);
    for (const L of mine) { levels.add(L); if (!path[i].review) taught.add(L); }
    if (mine.length && !path[i].review) steps.push(mine.sort((a, b) => a - b));
  }
  return { levels: [...levels].sort((a, b) => a - b), review: [...levels].filter((L) => !taught.has(L)), steps };
}
// The last level of a band the player's chapter reaches (probes and skipping ahead go no further),
// or -1.
export function reachOf(path, chapter, band) {
  let top = -1;
  for (const s of path) if (s.chapter <= chapter) for (const [b, L] of s.parts) if (b === band) top = Math.max(top, L);
  return top;
}
// A path's review steps' facts from other bands than `band` (the Hall's review of the Cellar for a
// monster asking the Hall's band): choose's opts.reviews, asked only once seen.
export function reviewFacts(path, band) {
  const out = [];
  for (const s of path) if (s.review) for (const f of stepFacts(s)) if (f.band !== band) out.push(f);
  return out;
}
// Review steps for a player who never learned them (a 1st grader new to the game): they're never
// new, so they're placed by skipping ahead instead. When a fluent player skips ahead in the
// stratum's own band, the review steps below the path's first step count as known too (box 3,
// placed), and come back as reviews from then on; a miss sends one back to learning. Returns how
// many were placed.
export function placeReviews(path, recs, now, fluentMs) {
  let n = 0;
  for (const s of path) if (s.review) for (const f of stepFacts(s)) {
    if (recs[f.key] && recs[f.key].n) continue;
    recs[f.key] = { b: 3, n: 1, c: 1, ms: Math.round(fluentMs * 0.8), t: now, placed: 1 };
    n++;
  }
  return n;
}
/* ---------- the Legend boss (DESIGN.md §14.2) ----------
   Each stratum's last test: once its priority steps are mastered (wings.js legendReady), its boss
   comes back golden, and the fight is a final exam (examKey): every kind of problem the path asks,
   mixed, weighted to the facts that took the longest to learn, and no fact twice. */
// Mastered, for the Legend, Progress and the mastery achievements: the top box (4), now or ever.
// Box 4 already takes right, unhinted answers spread over visits (a box-3 fact is due again after
// 10 minutes, box 4 after a day), so a slow but sure player still gets there. Once there, it
// stays mastered (rec.top, set by record as it drops out of box 4): a miss still sends the fact
// back to box 0 to be practised again, but it doesn't take away its mastery. Until 2026-11-29 it
// did, and with a few hundred facts some had always just slipped: a fluent player with a mis-tap
// now and then sat at 94–98% of the Cellar's Legend facts and never reached the Legend
// (DESIGN.md §14.2). The Legend's exam is what tests them all again.
export const topBox = (rec) => !!rec && (rec.b >= BOX_MAX || !!rec.top);
// The exam's facts: every fact of the path's own steps (not the review steps, an earlier grade's),
// each key once, with its band and step (an index into the path). Drawn shapes are left out: a
// drawing needs a touch screen, and the exam's shapes are the counting ones.
const examCache = new WeakMap(), pathCache = new WeakMap();
export function examFacts(path) {
  if (examCache.has(path)) return examCache.get(path);
  const out = pathFacts(path).filter((f) => !isDrawKey(f.key));
  examCache.set(path, out);
  return out;
}
// Every fact of the path's own steps (not the review steps), each key once, with its band and
// step, drawn shapes included (Endless asks them on a touch screen, as any run does).
export function pathFacts(path) {
  if (pathCache.has(path)) return pathCache.get(path);
  const seen = new Set(), out = [];
  path.forEach((s, i) => { if (!s.review) for (const f of stepFacts(s)) if (!seen.has(f.key)) { seen.add(f.key); out.push(Object.assign({ step: i }, f)); } });
  pathCache.set(path, out);
  return out;
}
// How long a fact took to learn, from its record: its misses count most (each one sent it back
// to box 0), then answers past the first couple, then how slow it still is against its band's
// fluent time. 0 for a fact placed or known at once.
export function struggle(rec, fluentMs) {
  if (!rec || !rec.n) return 0;
  const misses = Math.max(0, rec.n - rec.c);
  return 2 * misses + 0.25 * Math.max(0, rec.n - 2) + (rec.ms > 0 ? Math.min(3, rec.ms / (fluentMs || 4000)) : 0);
}
// The exam's next fact: { key, band, step }, or null when there's none left. used: the keys asked
// already this fight (never again); steps: the steps asked so far, in order (the next comes from
// the steps asked least, so every kind comes round before any comes twice). Inside a step, a fact
// is picked with weight 0.2 + struggle², so the ones that took longest come up most, from the
// facts not mastered yet (topBox) while the step has any. Facts never seen are left out while
// there are seen ones (it's an exam, not new learning; ?legend on a fresh player has none seen).
export function examKey(path, recs, opts = {}) {
  const rnd = opts.rnd || Math.random, used = new Set(opts.used || []), asked = opts.steps || [];
  const all = examFacts(path).filter((f) => !used.has(f.key) && (!opts.ok || opts.ok(f)));
  const seen = all.filter((f) => recs[f.key] && recs[f.key].n), list = seen.length ? seen : all;
  if (!list.length) return null;
  const w = (f) => { const s = struggle(recs[f.key], fluentMsOf(f.band, f.key)); return 0.2 + s * s; };
  const times = (i) => asked.filter((x) => x === i).length;
  const steps = [...new Set(list.map((f) => f.step))], least = Math.min(...steps.map(times));
  // Among the steps asked least, the one with the hardest facts more often (by its hardest).
  const pickFrom = (items, weight) => { let r = rnd() * items.reduce((t, x) => t + weight(x), 0); for (const x of items) { r -= weight(x); if (r < 0) return x; } return items[items.length - 1]; };
  // (Not the kind just asked, when there's another: a new round doesn't start with the last one.)
  // And not the same operation as the last problem when there's another (two steps can share
  // one: which is more to 5, then to 10).
  const lastKey = (opts.used || [])[(opts.used || []).length - 1], lastOp = lastKey != null ? (examFacts(path).find((f) => f.key === lastKey) || {}).op : null;
  const fresh = (fs) => { const o = fs.filter((f) => f.op !== lastOp); return o.length ? o : fs; };
  let top = steps.filter((i) => times(i) === least);
  if (top.length > 1) top = top.filter((i) => i !== asked[asked.length - 1]);
  const other = top.filter((i) => list.some((f) => f.step === i && f.op !== lastOp));
  if (other.length) top = other;
  const step = pickFrom(top, (i) => 1 + Math.max(...list.filter((f) => f.step === i).map(w)));
  const inStep = list.filter((x) => x.step === step), notYet = inStep.filter((x) => !topBox(recs[x.key]));
  const f = pickFrom(fresh(notYet.length ? notYet : inStep), w);
  return { key: f.key, band: f.band, step };
}
// How many questions the exam asks (wings.js, DESIGN.md §14.2): EXAM_ROUNDS of every kind it can
// ask (each step with a fact to ask: the seen ones, or every one when none is seen), and no more
// than there are facts.
export const EXAM_ROUNDS = 2;
export function examSize(path, recs) {
  const all = examFacts(path), seen = all.filter((f) => recs[f.key] && recs[f.key].n), list = seen.length ? seen : all;
  return Math.min(list.length, EXAM_ROUNDS * new Set(list.map((f) => f.step)).size);
}

/* ---------- Endless (DESIGN.md §6.4) ----------
   A stratum whose Legend is beaten keeps going as normal runs, asking the facts already learned
   there so they stay sharp: the path's own facts the player has seen (a strand's for its
   monster), every kind mixed, weighted as the Legend's exam is (struggle) and to the ones due.
   No new facts and no probing or skipping ahead (app.js). A miss sends a fact to box 0 as
   always: it comes back as a retry (app.js), then as learning here, until it's learned again. */
// How much more often a fact that's come due is asked, and the share of problems for the facts
// that slipped back to learning (box 0–2) while there are any.
export const ENDLESS_DUE = 3, ENDLESS_LEARNING = 0.5;
// The next fact's key in Endless, or null when the monster has no seen fact of its kind here
// (app.js then falls back to choose). opts: { now, rnd, recent: [keys] (newest first), retry,
// asks, like, avoidAns, digit, digitShare, avoidDigitShare }, as for choose.
export function endlessKey(path, bandKey, recs, opts = {}) {
  if (opts.retry) return opts.retry;
  const rnd = opts.rnd || Math.random, now = opts.now || Date.now(), recent = opts.recent || [];
  const seen = (f) => recs[f.key] && recs[f.key].n;
  let list = pathFacts(path).filter((f) => f.band === bandKey && seen(f) && (!opts.asks || opts.asks(f.op, f.key)));
  if (!list.length) return null;
  list = notNear(notRecent(list, recent), recent);
  const varied = list.filter((f) => !(opts.avoidAns || []).includes(f.op + " " + f.ans));
  if (varied.length) list = varied;
  if (opts.like) { const liked = list.filter((f) => opts.like(f.key)); if (liked.length && rnd() < 0.7) list = liked; }
  if (opts.digit != null && opts.digitShare && rnd() < opts.digitShare) { const mine = list.filter((f) => String(f.ans).includes(String(opts.digit))); if (mine.length) list = mine; }
  if (opts.digit != null && opts.avoidDigitShare && rnd() < opts.avoidDigitShare) { const other = list.filter((f) => !String(f.ans).includes(String(opts.digit))); if (other.length) list = other; }
  const pickFrom = (items, weight) => { let r = rnd() * items.reduce((t, x) => t + weight(x), 0); for (const x of items) { r -= weight(x); if (r < 0) return x; } return items[items.length - 1]; };
  // The ones a miss sent back to learning: half the problems while there are any, box 0 most.
  const learning = list.filter((f) => recs[f.key].b <= 2);
  if (learning.length && rnd() < ENDLESS_LEARNING) return pickFrom(learning, (f) => 3 - recs[f.key].b).key;
  // Every kind in turn: the step asked least among the recent problems (not the last one's step,
  // nor its operation, when there's another), the one with the hardest facts more often; inside
  // it, weight 0.2 + struggle², times ENDLESS_DUE for a fact that's come due.
  const due = (r) => r.b >= 3 && now - r.t >= (DUE_MS[Math.min(r.b, BOX_MAX)] || 0);
  const w = (f) => { const r = recs[f.key], s = struggle(r, fluentMsOf(f.band, f.key)); return (0.2 + s * s) * (due(r) ? ENDLESS_DUE : 1); };
  const stepOf = new Map(pathFacts(path).map((f) => [f.key, f]));
  const last = stepOf.get(recent[0]) || {}, times = (i) => recent.filter((k) => (stepOf.get(k) || {}).step === i).length;
  const steps = [...new Set(list.map((f) => f.step))], least = Math.min(...steps.map(times));
  let top = steps.filter((i) => times(i) === least);
  if (top.length > 1) top = top.filter((i) => i !== last.step);
  const other = top.filter((i) => list.some((f) => f.step === i && f.op !== last.op));
  if (other.length) top = other;
  const step = pickFrom(top, (i) => 1 + Math.max(...list.filter((f) => f.step === i).map(w)));
  let inStep = list.filter((f) => f.step === step);
  const otherOp = inStep.filter((f) => f.op !== last.op);
  if (otherOp.length) inStep = otherOp;
  return pickFrom(inStep, w).key;
}

// The Legend's HP floor: about one answer of every kind (the sum of each step's middle answer,
// of the facts the exam would ask), so one big answer (7 × 50) can't end the exam before it's
// started. app.js takes this, between a mega boss's HP and twice that.
export function examRound(path, recs) {
  const all = examFacts(path), seen = all.filter((f) => recs[f.key] && recs[f.key].n), list = seen.length ? seen : all;
  let sum = 0;
  for (const i of new Set(list.map((f) => f.step))) {
    const a = list.filter((f) => f.step === i && typeof f.ans === "number").map((f) => f.ans).sort((x, y) => x - y);
    if (a.length) sum += a[a.length >> 1];
  }
  return sum;
}

/* ---------- mastery by class (DESIGN.md §14.2) ----------
   Memorized facts are mastered one by one (7 + 8 isn't 6 + 9). A skill isn't: counting 3 dimes and
   2 pennies is the same skill as 4 dimes and a penny, so the 138 money problems, the rulers, the
   clocks, place value and the other slow, worked kinds (untimed) count by class: each step's
   skill facts are one class, mastered as a whole once SKILL_MASTERED of them, or SKILL_SHARE of
   them when that's fewer, are at the top box (topBox). The Legend's 80% and Progress's mastered
   counts go by it; practice doesn't change (every sample is still asked). Decided with Jay,
   2026-11-29, from sims: by fact, the Crystal Mines' Legend came at about depth 60 for a fluent
   player (its rulers and dollars, each asked by one visiting monster, were placed but rarely
   reviewed), by step about 40, level with the Hall and the Tower; by level it was 45 to 55. */
export const SKILL_MASTERED = 8, SKILL_SHARE = 1 / 3;
const classCache = new WeakMap();
// The path's skill classes: [{ step, keys }], one per step with skill facts.
export function skillClasses(path) {
  if (classCache.has(path)) return classCache.get(path);
  const by = new Map();
  for (const f of pathFacts(path)) {
    if (!untimed(f.band, f.key, factOf(f.key))) continue;
    if (!by.has(f.step)) by.set(f.step, []);
    by.get(f.step).push(f.key);
  }
  const out = [...by.entries()].map(([step, keys]) => ({ step, keys, need: Math.min(SKILL_MASTERED, Math.ceil(SKILL_SHARE * keys.length)) }));
  classCache.set(path, out);
  return out;
}
// Known up front: placed by skipping ahead, or right and fluent the first time it was seen (placed
// at box 3), and not asked since (seen once, right once). The game already judged it known.
export const knownUpFront = (r) => !!r && (r.b | 0) >= 3 && r.n === 1 && r.c === 1;
// The keys that count as mastered on this path: every fact at the top box; every fact of a skill
// class that's mastered as a whole; and every fact known up front in a step that has proved itself
// (SKILL_MASTERED of its facts, or SKILL_SHARE when that's fewer, mastered by a real review).
// Skipping ahead shouldn't slow the way to the Legend (Jay, 2026-12-01): a fluent player's skipped
// facts each waited for a review of their own, a day apart, and a tester at depth 35 in the Hall
// sat at 60% with 256 learned facts waiting, most of them known up front; with this, 85%. They
// still come back as reviews, and the Legend's exam asks the ones not truly mastered first.
export function masteredSet(path, recs) {
  const facts = pathFacts(path), set = new Set(facts.filter((f) => topBox(recs[f.key])).map((f) => f.key));
  for (const c of skillClasses(path)) if (c.keys.filter((k) => set.has(k)).length >= c.need) c.keys.forEach((k) => set.add(k));
  const steps = new Map();
  for (const f of facts) { if (!steps.has(f.step)) steps.set(f.step, []); steps.get(f.step).push(f.key); }
  for (const keys of steps.values()) {
    const proved = keys.filter((k) => topBox(recs[k])).length >= Math.min(SKILL_MASTERED, Math.ceil(SKILL_SHARE * keys.length));
    if (proved) for (const k of keys) if (knownUpFront(recs[k])) set.add(k);
  }
  return set;
}

// Every band a path asks.
export const pathBands = (path) => [...new Set(path.flatMap((s) => s.parts.map(([b]) => b)))];
const allLevels = (bandKey) => BANDS[bandKey].levels.map((_, i) => i);

// How much help a fact gets (DESIGN.md §5.3): "show" the model automatically for a new fact,
// a hint "button" while learning, "none" once it's in review.
export function helpFor(rec) {
  if (!rec || !rec.n) return "show";
  return rec.b <= 2 ? "button" : "none";
}

// After an answer. ok: right; ms: time taken; hinted: a hint was open.
// Placement: a fact seen for the first time and answered right, fast and without a hint is one
// the player already knows, so it goes straight to learned (box 3). A fluent player isn't held
// back by facts they know; facts they don't still get the whole climb.
// Kinds of problem that are slow by nature (counting money, reading a clock or a chart, place
// value blocks, measuring, shapes, arrays, several numbers added, rectangles, the number line,
// remainders, multi-step), and any level with its own long time (big written sums, 27 × 23): a
// right, unhinted first answer there counts as known (placement) however long it took (2026-11-28,
// the user: "some things that are slow don't need time to be learned"). Not the math facts (their
// fluency is the point), a two-choice answer (< = >, True/False, Longer/Shorter: a lucky guess) or
// a drawn shape.
const UNTIMED = "¢$⌚#▥ℓ◇▦Σ↔▭D∠uREWVNXYCHOG";
export function untimed(bandKey, key, fact) {
  if (!key || (fact && (fact.sym || fact.slots && fact.op === "ℓ")) || isDrawKey(key)) return false;
  if (UNTIMED.includes(String(key)[0])) return true;
  const b = BANDS[bandKey];
  if (!b || !b.levels.some((l) => l.fluentMs)) return false;
  const m = levelOfKey[bandKey] || (levelOfKey[bandKey] = new Map(pool(bandKey).map((f) => [f.key, f.level])));
  const L = m.get(key);
  return L != null && !!b.levels[L].fluentMs;
}
export function record(rec, { ok, ms, hinted, now, fluentMs, untimed: slow }) {
  const first = !rec || !rec.n;
  const r = Object.assign({ b: 0, n: 0, c: 0, ms: 0, t: 0 }, rec);
  r.n++; r.t = now;
  if (!ok) { if (r.b >= BOX_MAX) r.top = 1; r.b = 0; return r; }
  r.c++;
  if (hinted) return r;
  r.ms = r.ms ? Math.round(r.ms * 0.7 + ms * 0.3) : Math.round(ms);
  if (first && (ms < fluentMs || slow)) { r.b = 3; return r; }
  r.b = Math.min(BOX_MAX, r.b + (r.b >= 1 && ms < fluentMs ? 2 : 1));
  return r;
}

/* ---------- skipping ahead (fluent players) ----------
   Each band's facts, easiest first, are cut into tiers of about TIER facts that stay inside a
   level. While a player answers fluently, app.js asks a probe from a tier above the first one
   not yet learned (the frontier); SKIP_PROBES fluent probes out of the last SKIP_WINDOW count
   everything below the probe's tier as known (skipTo). The leap grows: probes start one tier
   above the frontier, and each skip in a row doubles how far up they come from (1, 2, 4 tiers,
   up to MAX_LEAP), so a fluent player climbs fast; a slipped window drops it back to 1. The levels go in teaching order, so fluency on a harder tier means the easier ones
   are known. Skipped facts still come back as reviews, and a miss sends them back to learning. */
export const TIER = 20;
// Skipping needs SKIP_PROBES fluent probes out of the last SKIP_WINDOW, so one mis-tap or slow
// answer doesn't undo it; tuned so a fluent player opens the next strata in about five runs
// (scripts/balance-sim.mjs).
export const SKIP_PROBES = 5, SKIP_WINDOW = 6, MAX_LEAP = 4;
// How long a fluent answer may take: the band's time for thinking and one tap, plus a second
// for each extra digit to tap. A two-digit answer gets 4 s in Sprout.
export function fluentTime(bandMs, answer) { return bandMs + 1000 * Math.max(0, String(answer).length - 1); }
// The time for a fact's level: its own fluentMs (long written work: the Forge's 5-digit sums,
// 27 × 23, 936 ÷ 3; the Mines' three-digit sums) or else its band's. Placement, skipping ahead, box
// jumps and the ★ all-fast star all go by it (fluentFor).
const levelOfKey = {};
export function fluentMsOf(bandKey, key) {
  const b = BANDS[bandKey];
  if (!b) return 4000;
  if (!b.levels.some((l) => l.fluentMs)) return b.fluentMs;
  const m = levelOfKey[bandKey] || (levelOfKey[bandKey] = new Map(pool(bandKey).map((f) => [f.key, f.level])));
  const L = m.get(key);
  return (L != null && b.levels[L].fluentMs) || b.fluentMs;
}
// How long a fluent answer to this fact may take in this band (fluentTime with its level's time).
export const fluentFor = (bandKey, key, answer) => fluentTime(fluentMsOf(bandKey, key), answer);
// How hard a fact is inside its level: its answer, and a bit more for crossing ten.
function hardness(f) {
  if (!"+-×÷".includes(f.key[0])) return f.ans;
  const [a, b] = String(f.key).slice(1).split(",").map((n) => parseInt(n, 10));
  if (f.op === "+" && a < 10 && b < 10 && a + b > 10) return f.ans + 6;
  if (f.op === "-" && a > 10 && b % 10 > a % 10) return a + 6;
  if (f.op === "÷") return a;
  return f.ans;
}
const tierCache = {};
export function tiers(bandKey) {
  if (tierCache[bandKey]) return tierCache[bandKey];
  const p = pool(bandKey), out = [];
  for (const L of [...new Set(p.map((f) => f.level))].sort((x, y) => x - y)) {
    const fs = p.filter((f) => f.level === L).sort((x, y) => hardness(x) - hardness(y) || (x.key < y.key ? -1 : 1));
    const n = Math.max(1, Math.round(fs.length / TIER));
    for (let i = 0; i < n; i++) out.push(fs.slice(Math.floor(i * fs.length / n), Math.floor((i + 1) * fs.length / n)).map((f) => f.key));
  }
  return (tierCache[bandKey] = out);
}
export const tierOf = (bandKey, key) => tiers(bandKey).findIndex((t) => t.includes(key));
// The first tier not yet mostly learned (TIER_KNOWN of it).
export function frontier(bandKey, recs) {
  const t = tiers(bandKey);
  for (let i = 0; i < t.length; i++) if (t[i].filter((k) => learned(recs[k])).length / t[i].length < TIER_KNOWN) return i;
  return t.length;
}
// How many tiers lie in levels up to `reach` (all of them when it isn't given).
function tiersTo(bandKey, reach) {
  const t = tiers(bandKey);
  if (reach == null) return t.length;
  const lv = (k) => pool(bandKey).find((f) => f.key === k).level;
  let n = 0;
  while (n < t.length && lv(t[n][0]) <= reach) n++;
  return n;
}
// A probe: a fact not learned yet from `leap` tiers above the frontier (1 by default; the top
// tier at most), or null when there's none.
// asks: the kinds of problem the monster asks (traits.js asks), as a test on a fact's operation
// and key.
// How many of the last problems a fight keeps out of the way (app.js G.recent), so the same
// problem doesn't come back within a fight while there are others to ask. A missed fact still
// comes back on purpose (retry). When a monster asks only a few (Doublet's doubles), fewer are
// kept out: the last 3, then none (notRecent).
export const RECENT = 12;
// The ones not among the recent keys: all the recent ones if that leaves any, else not the last
// 3, else anything.
export function notRecent(list, recent, keyOf = (f) => f.key) {
  for (const n of [(recent || []).length, 3, 0]) {
    const r = (recent || []).slice(0, n), left = list.filter((f) => !r.includes(keyOf(f)));
    if (left.length) return left;
  }
  return list;
}
// Patterns that are nearly the same: two "what comes next" rows sharing two or more of their numbers
// (…95,96,97,□ and …96,97,98,□ are one count, a step apart). The Hall's counting facts are such
// sliding windows, so one came 1 higher after another (2026-11-28). Not among the last NEAR asked,
// when that leaves any.
export const NEAR = 6;
const rowNums = (k) => (String(k).startsWith("…") ? String(k).slice(1).split(",").filter((x) => x !== "□").map(Number) : null);
export function similarRow(a, b) {
  const x = rowNums(a), y = rowNums(b);
  if (!x || !y || a === b) return false;
  return x.filter((n) => y.includes(n)).length >= 2;
}
export function notNear(list, recent, keyOf = (f) => f.key) {
  const r = (recent || []).slice(0, NEAR).filter((k) => rowNums(k));
  if (!r.length) return list;
  const left = list.filter((f) => !r.some((k) => similarRow(keyOf(f), k)));
  return left.length ? left : list;
}
// reach: the last level the player's chapter reaches (reachOf): probes go no further, so skipping
// ahead runs a fluent player along the path, but not past a mega boss.
export function probeKey(bandKey, recs, rnd, recent, avoidAns, leap, asks, reach) {
  const t = tiers(bandKey), fr = frontier(bandKey, recs), n = tiersTo(bandKey, reach);
  if (fr + 1 >= n) return null;
  const i = Math.min(n - 1, fr + Math.max(1, leap || 1));
  const factAt = (k) => pool(bandKey).find((x) => x.key === k) || {};
  const ansOf = (k) => { const f = factAt(k); return f.op + " " + f.ans; };
  let fresh = notNear(notRecent(t[i].filter((k) => !learned(recs[k]) && (!asks || asks(factAt(k).op, k))), recent, (k) => k), recent, (k) => k);
  const varied = fresh.filter((k) => !(avoidAns || []).includes(ansOf(k)));
  if (varied.length) fresh = varied;
  return fresh.length ? fresh[Math.floor((rnd || Math.random)() * fresh.length)] : null;
}
// Counts every fact in the tiers below `upto` as known (box 3, placed). Returns how many.
export function skipTo(bandKey, recs, upto, now, fluentMs) {
  const t = tiers(bandKey);
  let n = 0;
  for (let i = 0; i < upto; i++) for (const k of t[i]) {
    if (learned(recs[k])) continue;
    recs[k] = { b: 3, n: 1, c: 1, ms: Math.round(fluentMs * 0.8), t: now, placed: 1 };
    n++;
  }
  return n;
}

// A new fact (choose): from every open step that has new ones, in turn, not only the first, so a
// step that's open is actually asked (the Forge's × 10s held back multiplying by one digit and
// two-digit × two-digit for runs). The earliest step with new facts gets FIRST_STEP of them, the
// others share the rest evenly. Inside a step its levels still come in order: the first level with
// new ones. steps: [each open step's levels] (openLevels); without it, one step (the first level).
export const FIRST_STEP = 0.5;
export function freshKey(fresh, steps, rnd = Math.random) {
  const groups = [], left = new Set(fresh);
  for (const ls of steps || []) {
    const g = fresh.filter((f) => left.has(f) && ls.includes(f.level));
    g.forEach((f) => left.delete(f));
    if (g.length) groups.push(g);
  }
  if (left.size) groups.push([...left]);
  let g = groups[0];
  if (groups.length > 1) {
    const r = rnd();
    g = r < FIRST_STEP ? groups[0] : groups[1 + Math.min(groups.length - 2, Math.floor((r - FIRST_STEP) / (1 - FIRST_STEP) * (groups.length - 1)))];
  }
  const first = Math.min(...g.map((f) => f.level)), top = g.filter((f) => f.level === first);
  return top[Math.floor(rnd() * top.length)].key;
}

// The next fact's key. opts: { now, rnd, recent: [keys] (not again so soon), retry: key due now
// or null, asks: a test on a fact (its operation and key) for the kinds of problem the monster asks at all
// (traits.js asks: Chompers only compares), op: the monster's operation, preferred 70% of the
// time when it has facts here, like: a test on a key for facts the monster asks more often (a
// trait), also 70%; open: the band's open levels (openLevels, every level when not given);
// review: those of them open only as reviews (never new); steps: the open steps' levels
// (openLevels), new facts taken from each in turn (freshKey); reviews: facts from other bands'
// review steps (stepFacts: the Hall's review of the Cellar), asked only once seen }.
// About 60% learning facts (seen, box 0–2, weighted to box 0 and the longest unseen), 25%
// review facts that are due, 15% new ones (from each open step in turn, its levels in order).
export function choose(bandKey, recs, opts) {
  const rnd = opts.rnd || Math.random, now = opts.now, recent = opts.recent || [];
  if (opts.retry) return opts.retry;
  const seen = (f) => recs[f.key] && recs[f.key].n;
  const extra = (opts.reviews || []).filter((f) => seen(f) && (!opts.asks || opts.asks(f.op, f.key)));
  let open = notNear(notRecent(asked(bandKey, recs, opts.open, opts.asks, opts.review).concat(extra), recent), recent);
  // Not the same kind of problem with the same answer as the last couple (opts.avoidAns, as
  // "op ans" like "- 10"), when there's anything else: the teen subtraction facts (17 − 7,
  // 15 − 5, 12 − 2) all equal 10 and came up in a row. A different kind (3 + 7) is fine.
  const varied = open.filter((f) => !(opts.avoidAns || []).includes(f.op + " " + f.ans));
  if (varied.length) open = varied;
  // New facts come from everything open when the monster's own operation has none left, so a
  // new level of another kind (fractions, under Timesaur) still arrives.
  const allFresh = open.filter((f) => !recs[f.key] || !recs[f.key].n);
  if (opts.op) {
    const mine = open.filter((f) => f.op === opts.op);
    if (mine.length && rnd() < 0.7) open = mine;
  }
  if (opts.like) {
    const liked = open.filter((f) => opts.like(f.key));
    if (liked.length && rnd() < 0.7) open = liked;
  }
  // The captain's digit (opts.digit), now and then (opts.digitShare): answers with it, when there
  // are any, so the hero's power hits (and their first Hero Moment) come early at depth 1. It only
  // narrows which facts are open; the learning, review and new shares below are unchanged.
  if (opts.digit != null && opts.digitShare && rnd() < opts.digitShare) {
    const mine = open.filter((f) => String(f.ans).includes(String(opts.digit)));
    if (mine.length) open = mine;
  }
  // Or the other way (opts.avoidDigitShare): answers without it, when there are any. The first
  // fight uses this, since it has no Hero Moments: the captain's digit is saved for the fight
  // after, where its first answer is the captain's first moment.
  if (opts.digit != null && opts.avoidDigitShare && rnd() < opts.avoidDigitShare) {
    const other = open.filter((f) => !String(f.ans).includes(String(opts.digit)));
    if (other.length) open = other;
  }
  let fresh = open.filter((f) => !recs[f.key] || !recs[f.key].n);
  if (!fresh.length) fresh = allFresh;
  const learning = open.filter((f) => recs[f.key] && recs[f.key].n && recs[f.key].b <= 2);
  const due = open.filter((f) => { const r = recs[f.key]; return r && r.b >= 3 && now - r.t >= DUE_MS[r.b]; });
  // Deeper in a Wing (opts.depth), more of the newest problems: 15% at depth 1, up to 35%.
  const freshShare = 0.15 + Math.min(0.2, 0.05 * ((opts.depth || 1) - 1));
  // Review time (opts.reviewTime: the stratum's open steps mostly learned, reviewTimeOf): due
  // reviews get half the problems instead of about a quarter, learned facts (box 3) before
  // mastered ones' re-checks, so a fluent player's hundreds of learned facts get mastered and the
  // Legend comes within a night's play. Each is still mastered only by being answered right.
  const boost = !!opts.reviewTime && due.length > 0;
  const dueShare = boost ? Math.max(0.25, (learning.length ? 0.6 : 0) + (fresh.length ? freshShare : 0)) : 0.25;
  const groups = [[learning, 0.6], [due, dueShare], [fresh, freshShare]].filter(([g]) => g.length);
  if (!groups.length) return open[Math.floor(rnd() * open.length)].key; // all learned and not due: anything open
  let roll = rnd() * groups.reduce((s, [, w]) => s + w, 0), pick = groups[0][0];
  for (const [g, w] of groups) { if (roll < w) { pick = g; break; } roll -= w; }
  if (pick === fresh) return freshKey(fresh, opts.steps, rnd);
  if (pick === learning) {
    // Weighted: box 0 counts 3, box 1 counts 2, box 2 counts 1; then the longest unseen.
    // A little randomness keeps equal facts from always coming in the same order.
    const w = learning.map((f) => ({ f, w: 3 - recs[f.key].b + rnd() * 0.5 }));
    w.sort((a, b) => b.w - a.w || recs[a.f.key].t - recs[b.f.key].t);
    return w[Math.floor(rnd() * Math.min(3, w.length))].f.key;
  }
  const learnedOnly = boost ? due.filter((f) => recs[f.key].b === 3) : [];
  const from = learnedOnly.length ? learnedOnly : due;
  from.sort((a, b) => recs[a.key].t - recs[b.key].t);
  return from[0].key;
}
// Review time for a stratum (choose's opts.reviewTime, wings.js newMonsters): its open steps (not
// the review steps, an earlier grade's) have at least REVIEW_AT of their facts learned (box 3+),
// so there's little left to learn and mastering is what's left. A fluent player in the Balance
// Hall at depth 31 had the Legend at 47% of its facts mastered against the 80% it needs, about 400
// learned (box 3, most placed by skipping ahead), with reviews a quarter of the problems and the
// last of them only asked by monsters that rarely came (2026-11-29). Judged on the whole stratum,
// not one floor: on a floor of one kind (a strand all seen) a learner's misses would then fall
// on reviews instead of new facts, and balance-sim's Forge learner took 32 runs instead of 23.
export const REVIEW_AT = 0.85;
export function reviewTimeOf(path, open, recs) {
  const fs = [...new Set(open || [])].filter((i) => path[i] && !path[i].review).flatMap((i) => stepFacts(path[i]));
  return fs.length > 0 && fs.filter((f) => learned(recs[f.key])).length / fs.length >= REVIEW_AT;
}
// Borrowing in review time (app.js newProblem, BORROW_SHARE of a floor's problems): a monster
// asking the stratum's own band may ask a due review (box 3 or 4) of a priority step whose kind
// it never asks, so the steps only one monster asks (the equal sign, comparing, measuring) are
// mastered on other floors too. Every kind can be shown on any floor (the Legend's exam asks them
// all on the boss's); drawn shapes are left out (a drawing needs a touch screen), and a monster
// that hides a number (Quizard) borrows only what can hide one (missing.js canHide). The
// candidates: the steps least mastered first (stepTop), then learned facts (box 3) before
// mastered ones' re-checks, the longest waiting first. Strand monsters (Trollar, Graphzilla,
// Tick-Tockus…) ask their own strand: the caller doesn't borrow for them.
export const BORROW_SHARE = 0.3;
export function borrowFacts(path, recs, m, now, open) {
  const kinds = asksOf(m), out = [];
  const due = (r) => r && r.n && r.b >= 3 && now - r.t >= DUE_MS[Math.min(r.b, BOX_MAX)];
  const steps = [...new Set(open || [])].filter((i) => path[i] && !path[i].review && path[i].priority).sort((a, b) => stepTop(path[a], recs) - stepTop(path[b], recs));
  for (const i of steps) {
    const fs = stepFacts(path[i]).filter((f) => !isDrawKey(f.key) && !kinds(f.op, f.key) && due(recs[f.key]));
    const ok = m && m.blank ? fs.filter((f) => { const x = factOf(f.key); return x && "+-×÷".includes(x.op) && canHide(x); }) : fs;
    ok.sort((a, b) => (recs[a.key].b === 3 ? 0 : 1) - (recs[b.key].b === 3 ? 0 : 1) || recs[a.key].t - recs[b.key].t);
    for (const f of ok) if (!out.some((x) => x.key === f.key)) out.push(f);
  }
  return out;
}
// The next borrowed fact ({ key, band }), or null: the first candidate not asked lately and not
// the same kind with the same answer as the last couple (avoidAns, as choose's variety rule).
export function borrowKey(list, recent, avoidAns) {
  const ok = (list || []).filter((f) => !(recent || []).includes(f.key));
  const varied = ok.filter((f) => !(avoidAns || []).includes(f.op + " " + f.ans));
  const f = (varied.length ? varied : ok)[0];
  return f ? { key: f.key, band: f.band } : null;
}
// The share of a step's facts mastered (topBox, now or ever).
export function stepTop(step, recs) {
  const fs = stepFacts(step);
  return fs.length ? fs.filter((f) => topBox(recs[f.key])).length / fs.length : 1;
}

// A fact for a spell (app.js): learned, with a one-digit answer, from the open levels and not
// one of the last few; the monster's operation preferred. Null when there's none.
export function spellKey(bandKey, recs, opts) {
  // Spells are a treat, not practice: never one that's come up lately (the fight's recent
  // problems, and opts.spells, the last few spells across runs). With nothing else left, no
  // spell: a stratum with few one-digit answers (the Mines' 76 − 73) kept casting the same one.
  const rnd = opts.rnd || Math.random, skip = (opts.recent || []).concat(opts.spells || []);
  let ok = asked(bandKey, recs, opts.open, opts.asks, opts.review).filter((f) => "+-×÷".includes(f.key[0]) && f.ans >= 0 && f.ans <= 9 && learned(recs[f.key]) && !skip.includes(f.key));
  const varied = ok.filter((f) => !(opts.avoidAns || []).includes(f.op + " " + f.ans));
  if (varied.length) ok = varied;
  // The monster's operation, when that still leaves a few to vary between.
  const mine = ok.filter((f) => f.op === opts.op);
  if (mine.length >= 3) ok = mine;
  return ok.length ? ok[Math.floor(rnd() * ok.length)].key : null;
}

// Monster HP (DESIGN.md §5.5): the average answer of what this player is actually being asked
// (the open levels, with the monster's operation preferred) × its hits. app.js scales it by depth.
// A few big answers (rounding to 100, 7 × 90) would make every fight long, so each answer counts
// at most 3 times the middle one. levels: the band's open levels (openLevels; all when not given).
// opts: { review: the band's levels open only as reviews, reviews: an earlier grade's review
// facts (reviewFacts) }, as choose takes them (fightFacts).
// HP doesn't count the hits' effort (effortOf): a hard written problem moves a monster further, and
// a fight of written work takes fewer answers, each longer (practice by effort, not by number of
// problems; the user, 2026-12-02: "they get less practice if they get discouraged").
export function monsterHP(m, bandKey, recs, levels, opts) {
  return Math.max(10, Math.round(fightTypical(m, bandKey, recs, levels, opts) * m.hits));
}
// The facts a fight on this monster asks from (choose's pool): the open levels' (asked, with the
// review levels' only once seen), and an earlier grade's review facts already seen, which choose
// mixes in. Until 2026-11-29 HP left those reviews out, though a fluent player deep in the Balance
// Hall, with its own facts learned, was asked mostly the Cellar's reviews coming due (2 to 10):
// Minustaur took 13 answers at depth 10, Mega Judy 29 (with charge.js chargeAtIn, now 5 and 14).
// Weighting the facts by choose's shares (learning, due, new) was tried and swung more: a fluent
// player's problems are mostly probes (probeKey), which choose doesn't pick.
export function fightFacts(m, bandKey, recs, levels, opts = {}) {
  const kinds = asksOf(m), seen = (f) => recs[f.key] && recs[f.key].n;
  const extra = (opts.reviews || []).filter((f) => seen(f) && kinds(f.op, f.key));
  return asked(bandKey, recs, levels, kinds, opts.review).concat(extra);
}
// The HP from the facts a monster asks (open: [{ key, op, ans }]).
export function hpOf(m, open, bandKey) {
  return Math.max(10, Math.round(typicalHit(m, open, bandKey) * m.hits));
}
// Effort (DESIGN.md §5.5): a hit counts the work its problem takes, its level's own time against
// its band's (fluentMsOf / the band's fluentMs), at most EFFORT_MAX: 27 × 23 (27 s against the
// Forge's 8) hits about three times as hard as rounding to 8,000 or × 10 (1×), a three-digit sum
// with regrouping in the Mines 1.7×, area and perimeter in the Tower 2×. Most levels have no time
// of their own: 1×, unchanged. HP doesn't count it (monsterHP), so a fight is about equal work, not
// equal answers. Applied after the Super Charge (app.js submit); the charge still goes by the
// answers' size (floorTypical, levelTypical). Until 2026-12-02 a hard problem hit no harder than a
// quick one, so it didn't feel like progress.
export const EFFORT_MAX = 3;
// A level's own effort (its `effort`) stands instead where its time undersells the work against
// the rest of the Forge: multiplying and dividing by one digit (2× and 2.25× by their times) took
// 2.2% and 1.0% of a floor's HP a second after effort first counted, against a Forge median of
// about 5% (2026-12-02). Both are 3× now. Still slower (the effort sim): Boss Guard caps about one
// multiplying hit in seven (the Denominator asks it most), and a level's products run from about
// 100 (2 × 93) to 15,000 (4 × 3,576) while its Super Charge goes by the level's middle.
export function effortOf(bandKey, key) {
  const b = BANDS[bandKey];
  if (!b || !b.fluentMs) return 1;
  const m = levelOfKey[bandKey] || (levelOfKey[bandKey] = new Map(pool(bandKey).map((f) => [f.key, f.level]))), L = m.get(key);
  const own = L != null && b.levels[L] && b.levels[L].effort;
  return Math.min(EFFORT_MAX, Math.max(1, own || fluentMsOf(bandKey, key) / b.fluentMs));
}
// What a hit on this monster is worth, typically: the average of what it asks (open), each answer
// counted at most 3 times the middle one, its operation weighted 70%. Monster HP is this × its
// hits; the Super Charge (charge.js) puts each problem's hit on this scale.
export function typicalHit(m, open, bandKey) {
  const mine = open.filter((f) => f.op === m.op), val = hitValue(m, bandKey);
  const avg = (fs) => { const v = fs.map(val).sort((a, b) => a - b), cap = Math.max(10, 3 * v[v.length >> 1]); return v.reduce((s, x) => s + Math.min(x, cap), 0) / v.length; };
  return mine.length ? avg(mine) * 0.7 + avg(open) * 0.3 : avg(open);
}
// What a fact hits this monster for. A monster that hides a number (m.blank, Quizard) is hit by
// the hidden number: on average, the mean of the fact's two numbers. A drawn shape hits for its
// strand's typical answer (drawHit).
function hitValue(m, bandKey) {
  return (f) => { if (isDrawKey(f.key)) return drawHit(bandKey); if (!m.blank || !"+-×÷".includes(f.key[0])) return f.hit ?? f.ans; const [a, b] = f.key.slice(1).split(",").map(Number); return (a + b) / 2; };
}
// Whether a key is one of a band's own facts (not an earlier grade's review, choose's opts.reviews).
export function inBand(bandKey, key) {
  if (!keyIndex[bandKey]) keyIndex[bandKey] = new Map(pool(bandKey).map((x) => [x.key, x]));
  return keyIndex[bandKey].has(key);
}
// The floor's typical hit (typicalHit) from the open levels, as monsterHP counts it.
export function floorTypical(m, bandKey, recs, levels, opts) {
  return fightTypical(m, bandKey, recs, levels, opts);
}
// The typical hit of what a fight will ask (typicalHit), in choose's shares at opts.now: learning
// facts 60%, due reviews 25%, new ones 15% (more deeper), among the groups that have any. Due
// reviews count only the ASK_NEXT longest waiting, since choose takes them oldest first. A fluent
// player deep in a stratum, with nothing left to learn, is asked its oldest due facts: a fluent
// 2nd grader at depths 9–10 of the Mines, 98% 1st grade's reviews (placed together when they
// skipped ahead, placeReviews, so due together and oldest), while every open fact averaged made
// the Centipede's HP four times its hits: 9 answers at depth 9, the Megapede 17 at depth 10
// (2026-11-29). Asking the stratum's own due reviews first instead (an earlier grade's a quarter
// of the time) slowed balance-sim's learners (the Forge's 22 runs to 33): the misses then fall on
// the stratum's own facts. Without opts.now (or nothing to weigh), every fact alike.
export const ASK_NEXT = 12;
export function fightTypical(m, bandKey, recs, levels, opts = {}) {
  return mixed(fightMix(m, bandKey, recs, levels, opts), (g) => typicalHit(m, g, bandKey));
}
// What a fight asks, as groups of facts and their shares ([[facts, weight]]): see fightTypical.
export function fightMix(m, bandKey, recs, levels, opts = {}) {
  const all = fightFacts(m, bandKey, recs, levels, opts);
  if (opts.now == null || !all.length) return [[all, 1]];
  const rec = (f) => recs[f.key], seen = (f) => rec(f) && rec(f).n;
  const learning = all.filter((f) => seen(f) && rec(f).b <= 2), fresh = all.filter((f) => !seen(f));
  const due = all.filter((f) => seen(f) && rec(f).b >= 3 && opts.now - rec(f).t >= DUE_MS[Math.min(rec(f).b, BOX_MAX)]).sort((a, b) => rec(a).t - rec(b).t).slice(0, ASK_NEXT);
  // In review time (opts.reviewTime), choose's due share grows to the learning and new groups'
  // together, and BORROW_SHARE of the problems are borrowed (opts.borrow: borrowFacts), counted
  // here at that share so HP stays matched to the hits.
  const freshW = 0.15 + Math.min(0.2, 0.05 * ((opts.depth || 1) - 1)), dueW = opts.reviewTime && due.length ? Math.max(0.25, (learning.length ? 0.6 : 0) + (fresh.length ? freshW : 0)) : 0.25;
  let groups = [[learning, 0.6], [due, dueW], [fresh, freshW]].filter(([g]) => g.length);
  if (!groups.length) groups = [[all, 1]];
  const borrow = opts.reviewTime && opts.borrow && opts.borrow.length ? opts.borrow.slice(0, ASK_NEXT) : null;
  if (!borrow) return groups;
  const own = groups.reduce((t, [, w]) => t + w, 0);
  return groups.map(([g, w]) => [g, w / own * (1 - BORROW_SHARE)]).concat([[borrow, BORROW_SHARE]]);
}
// A value of a fight's mix (fightMix): each group's, by its share.
function mixed(mix, val) {
  const w = mix.reduce((t, [g, x]) => t + (g.length ? x : 0), 0);
  return w ? mix.reduce((t, [g, x]) => t + (g.length ? val(g) * x : 0), 0) / w : val([]);
}
// A problem's level's typical hit: the median of what its level's facts hit this monster for (a
// strand's level: that kind's), in the band asking it (or, for a review from another band, the
// first band that has the key). Never this problem's own answer, so the Super Charge it sets
// (charge.js) shows nothing about the answer that the problem itself doesn't. Null for an unknown key.
const levelMemo = {}, keyIndex = {};
export function levelTypical(bandKey, key, m) {
  const find = (b) => { if (!keyIndex[b]) keyIndex[b] = new Map(pool(b).map((x) => [x.key, x])); return keyIndex[b].get(key); };
  const band = [bandKey].concat(Object.keys(BANDS)).find((b) => BANDS[b] && find(b));
  if (!band) return null;
  const f = find(band), blank = !!(m && m.blank), id = [band, f.level, blank].join("|");
  if (id in levelMemo) return levelMemo[id];
  const val = hitValue({ blank }, band), v = pool(band).filter((x) => x.level === f.level).map(val).sort((a, b) => a - b);
  const mid = v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  return (levelMemo[id] = Math.max(1, mid));
}
// The facts open to a monster: the open levels' facts of the kinds it asks (a review level's only
// once seen: never new). With none open (a monster put on a floor for testing, ?monster=), its
// kind from the lowest level that has it; with none at all, everything open.
export const REVIEW_MIN = 8;
function asked(bandKey, recs, levels, asks, review) {
  const lv = new Set(levels || allLevels(bandKey)), rv = new Set(review || []);
  const inLv = pool(bandKey).filter((f) => lv.has(f.level)), seen = (f) => recs[f.key] && recs[f.key].n;
  // A review level asks only facts already seen, unless fewer than REVIEW_MIN of them have been:
  // then the rest of it too, so a review with one learned fact (a 3rd grader's adding within 1000)
  // practises the level instead of asking that one fact over and over.
  const thin = inLv.filter((f) => rv.has(f.level) && seen(f)).length < REVIEW_MIN;
  let open = inLv.filter((f) => !rv.has(f.level) || thin || seen(f));
  if (!open.length) open = pool(bandKey).filter((f) => lv.has(f.level));
  if (!open.length) open = pool(bandKey).filter((f) => f.level === 0);
  if (!asks) return open;
  const mine = open.filter((f) => asks(f.op, f.key));
  if (mine.length) return mine;
  const kind = pool(bandKey).filter((f) => asks(f.op, f.key));
  if (!kind.length) return open;
  const low = Math.min(...kind.map((f) => f.level));
  return kind.filter((f) => f.level === low);
}
