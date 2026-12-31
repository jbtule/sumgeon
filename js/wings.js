// The Wings of the Sumgeon (DESIGN.md §4): each Wing is a run of floors drawn from its monster
// pool, with a rescue floor and a boss, and asks one grade's band of facts (§4.1: one stratum per
// grade, K to 3rd). They make a straight chain: mastery opens only the next. No DOM: runs in Node
// for the tests.
import { MON, LOOKS, lookOf, bossForm } from "./monsters.js";
import { HEROES } from "./heroes.js";
import { BANDS, pool, learned, stepFacts, openSteps, chaptersOf, topBox, masteredSet, stepSeen, reviewTimeOf, stepTop } from "./learn.js";
import { isDrawKey } from "./shapes.js";

const mon = (n) => MON.find((m) => m.n === n);

// floors: a monster's name, "rescue" (a cursed digit, or a pool monster once all are free) or
// "pool" (any pool monster). The boss is always last. strands: monsters that ask a strand of their
// own here instead of the band (learn.js BANDS: Trollar's coins, Chompers' "which is more?",
// Triceraplus's three numbers (up to four two-digit ones in the Mines), Squaresquatch's arrays,
// Tick-Tockus's time and Slimelipsis's patterns, each the stratum's grade of it; Chompers compares
// three-digit numbers in the Mines, and Margot-Rythm brings 3rd grade's adding and subtracting
// within 1000 to the Tower, its path's first step since 2026-12-05, so she has its first depth-1
// floor). Chompers and Triceraplus visit the Mines from the pool (depth 2 and deeper). Slimelipsis only visits the Cellar and the Hall
// (their pools), and Tick-Tockus and Slimelipsis take a depth-1 floor in the rest, the monster
// they replace staying in the pool. Depth 1's floors bring each monster in
// once; deeper, every floor but the rescue floor comes from the pool (runFloors).
// Polly-Gon (shapes, its strand in every stratum) follows the school's priority standards: shapes
// aren't a priority in K, 1st or 3rd grade, so it visits the Cellar, the Hall and the Tower from
// their pools; 2nd grade's equal shares are, so it has a depth-1 floor in the Mines, in
// Margot-Rythm's place (her adding and subtracting within 1000 is the Mines' own band, which
// Haberhasher and the boss ask too), and she visits from the pool.
// Pipsqueak asks the dot flash and then his dice sums in the Cellar, as a strand (flashK).
// Chompers visits the Tower's pool too, with no strand there: he asks the band's comparisons, which
// in the Tower are comparing fractions (3/8 ○ 5/8), and eats the bigger fraction.
export const WINGS = [
  { id: "cellar", name: "The Counting Cellar", band: "kinder", strands: { Trollar: "coinsK", Chompers: "more", Slimelipsis: "patK", "Polly-Gon": "shapesK", Pipsqueak: "flashK", Rulerpillar: "lengthK" },
    pool: ["Plusquito", "Minustaur", "Pipsqueak", "Chompers", "Trollar", "Slimelipsis", "Polly-Gon", "Rulerpillar"], floors: ["Plusquito", "Pipsqueak", "rescue", "Chompers", "Trollar"], boss: "Make-Ten Golem" },
  { id: "hall", name: "The Balance Hall", band: "first", after: "cellar", strands: { Triceraplus: "three", "Tick-Tockus": "timeH", Slimelipsis: "patH", "Polly-Gon": "shapesH", Trollar: "coinsH", Graphzilla: "chartsH", Rulerpillar: "lengthH" },
    pool: ["Plusquito", "Minustaur", "Quizard", "Chompers", "Equal Twins", "Doublet", "Triceraplus", "Haberhasher", "Tick-Tockus", "Slimelipsis", "Polly-Gon", "Trollar", "Graphzilla", "Rulerpillar"], floors: ["Quizard", "Equal Twins", "rescue", "Tick-Tockus", "Rulerpillar"], boss: "Judo Judy" },
  { id: "mines", name: "The Crystal Mines", band: "second", after: "hall", strands: { Trollar: "coins", Squaresquatch: "arrays", Slimelipsis: "patM", "Tick-Tockus": "timeM", Chompers: "cmpM", Triceraplus: "sumsM", "Polly-Gon": "shapesM", Graphzilla: "chartsM", Rulerpillar: "lengthM" },
    pool: ["Haberhasher", "Margot-Rythm", "Trollar", "Squaresquatch", "Slimelipsis", "Tick-Tockus", "Chompers", "Triceraplus", "Polly-Gon", "Graphzilla", "Rulerpillar"], floors: ["Haberhasher", "Squaresquatch", "rescue", "Trollar", "Polly-Gon"], boss: "The Centipede" },
  { id: "tower", name: "The Tables Tower", band: "third", after: "mines", strands: { "Tick-Tockus": "timeT", "Margot-Rythm": "addT", "Polly-Gon": "shapesT", Graphzilla: "chartsT" },
    pool: ["Timesaur", "Divvy", "Starbot", "Halfling", "Tick-Tockus", "Margot-Rythm", "Polly-Gon", "Chompers", "Graphzilla"], floors: ["Timesaur", "Divvy", "rescue", "Tick-Tockus", "Halfling"], boss: "Sigma Rex" },
  // The Fraction Forge (4th grade, DESIGN.md §4.4), under the Tower: its three new monsters
  // (Quarterjack's fractions, Dotty's decimals, Boomainder's remainders) and returning ones
  // visiting. Slimelipsis brings patterns from a rule (its strand, patF); Polly-Gon asks the band's
  // angles and shapes, Rulerpillar its measurement (Tick-Tockus the time), Squaresquatch its area and perimeter, Chompers
  // its < = > (big numbers, fractions, decimals), Margot-Rythm adding and subtracting to a million.
  { id: "forge", name: "The Fraction Forge", band: "fourth", after: "tower", strands: { Slimelipsis: "patF", Graphzilla: "chartsF" },
    pool: ["Timesaur", "Divvy", "Boomainder", "Quarterjack", "Dotty", "Chompers", "Haberhasher", "Margot-Rythm", "Slimelipsis", "Polly-Gon", "Squaresquatch", "Tick-Tockus", "Trollar", "Graphzilla", "Rulerpillar"], floors: ["Timesaur", "Boomainder", "rescue", "Quarterjack", "Dotty"], boss: "The Denominator" },
  // The Parenthesis Pyramid (5th grade, DESIGN.md §4.7), under the Forge: no new regular monster in
  // chapter 1. Squaresquatch's squares stack into cubes (volume), Haberhasher's place value reaches
  // billions and thousandths, Dotty and Quarterjack change fractions and decimals into each other
  // and compare them (Chompers too), Timesaur and Divvy review 4th grade. Its boss is Shoutandcomma,
  // a mummy that unwraps from half HP. Chapter 5 brings Parenthesaurus (order of operations) and
  // Slimelipsis (patterns from two rules, and the coordinate plane with Polly-Gon). Its path is
  // whole, so its Legend comes as any stratum's.
  { id: "pyramid", name: "The Parenthesis Pyramid", band: "fifth", after: "forge", strands: { Graphzilla: "chartsP" },
    pool: ["Squaresquatch", "Haberhasher", "Dotty", "Quarterjack", "Chompers", "Timesaur", "Divvy", "Margot-Rythm", "Boomainder", "Halfling", "Rulerpillar", "Tick-Tockus", "Polly-Gon", "Graphzilla", "Parenthesaurus", "Slimelipsis"], floors: ["Squaresquatch", "Haberhasher", "rescue", "Dotty", "Quarterjack"], boss: "Shoutandcomma" }
];
/* ---------- paths (DESIGN.md §4.3) ----------
   Each stratum's single path of steps, in its grade's teaching order (the school's i-Ready guides).
   A step is a few of today's levels (of the band or a strand), so fact keys and records don't
   change: parts [[band, level name]], the monsters that ask it, and flags:
   - priority (★, a priority standard in the school's guide): only these count toward opening the
     next stratum;
   - ongoing: open from the start and kept open (counting, comparing in K);
   - review: an earlier grade's facts, mixed in as reviews, never new (learn.js choose);
   - chapter: steps come a chapter at a time, every 5 depths (a mega boss guards each chapter).
   learn.js openSteps opens them: about three new steps at once, the next when the oldest new one
   is 40% learned. Every level of every band is in exactly one step (review steps aside, which
   repeat an earlier stratum's), and a band's levels come in its path's order (scripts/paths.test.mjs). */
const step = (name, parts, monsters, chapter, flags = {}) => Object.assign({ name, parts, monsters, chapter, priority: false, ongoing: false, review: false }, flags);
const P = { priority: true };
// Reading charts (Graphzilla, batch 3, DESIGN.md §4.5): its grade's charts in each stratum, opening
// with the stratum's last chapter (where the school's guides put data, with measurement and
// shapes), but in the Hall with chapter 2, beside the equal sign: 1st grade's data (1.DS.A) is a
// priority standard in its guide, so there it counts toward opening the Mines (2026-12, the
// curriculum audit). In the other grades data isn't a priority, so it doesn't count. Ongoing, so
// it opens with its chapter beside the window of new steps rather than taking a place in it: the
// steps a player has joined (saved as a count, wings[id].steps) stay the same steps, and moving
// its chapter needs no conversion.
// Measuring length (Rulerpillar, batch 3, DESIGN.md §4.6): longer or shorter in the Cellar (not a
// priority in K: visiting, not toward the 60%); 1st grade's measuring with units in the Hall, a
// priority standard, with a depth-1 floor (the path's newest step once chapter 3 opens); 2nd
// grade's rulers in the Mines, priority standards after the three-digit work, visiting. Ongoing,
// as the charts are, so no saved count of joined steps moves.
const LENGTH = (name, band, levels, chapter, priority) => step(name, levels.map((l) => [band, l]), ["Rulerpillar"], chapter, { ongoing: true, priority });
const CHARTS = (band, levels, chapter, priority = false) => step("Reading charts", levels.map((l) => [band, l]), ["Graphzilla"], chapter, { ongoing: true, priority });
export const PATHS = {
  // In a kindergarten class's order (2026-12-07; PATH_VERSION 2): longer or shorter, counting to
  // 5, comparing to 5 (more and less), adding within 5, 2D shapes, taking away within 5, counting
  // 6 to 10 on ten-frames, comparing to 10 (more, less or equal); then within 10, the teens as 10
  // and some more (counted on two ten-frames), make 10, counting to 100 (by 10s, and by ones across
  // the tens), and coins near the end of the year. Counting on and back runs all year. "How many,
  // 6 to 10" ends chapter 1 (the class had it before comparing to 10), so each chapter keeps 3 new
  // steps. Longer or shorter is open from the start (ongoing) but listed second, so a new player's
  // first floor is still Pipsqueak's number pad ("Tap your answer, then tap Hit!"), not two big keys.
  cellar: [
    step("How many, and which is more or less, to 5", [["flashK", "How many dots? To 3"], ["flashK", "How many dots? To 5"], ["flashK", "Dots any way"], ["more", "Which is more, to 5"], ["more", "Which is less, to 5"]], ["Pipsqueak", "Chompers"], 1, { priority: true, ongoing: true }),
    LENGTH("Longer or shorter", "lengthK", ["Longer or shorter?"], 1, false),
    step("Add and take away within 5", [["kinder", "Within 5, with zero"]], ["Plusquito", "Minustaur"], 1, P),
    step("Count on, count back", [["patK", "Count on by 1s"], ["patK", "Count back by 1s"]], ["Slimelipsis"], 1, { ongoing: true }), // back from 10 at most (patterns.js)
    step("Shapes", [["shapesK", "Circles, squares, triangles, rectangles"], ["shapesK", "Hexagons, sides and corners"], ["shapesK", "Find the shape"], ["shapesK", "Solid shapes"], ["shapesK", "Above, below, next to"], ["shapesK", "Building with shapes"]], ["Polly-Gon"], 1, P),
    // Counting a set of 6 to 10 (K.NS.B): Pipsqueak's counters on a ten-frame, in a row, scattered.
    step("How many, 6 to 10", [["flashK", "How many? To 10"]], ["Pipsqueak"], 1, P),
    step("Which is more, less or equal, to 10", [["more", "Which is more, to 10"], ["more", "Which is less, to 10"]], ["Chompers"], 2, P),
    step("Within 10", [["kinder", "Within 10"], ["flashK", "Dice sums"], ["kinder", "Story problems"]], ["Plusquito", "Minustaur", "Pipsqueak"], 2, P),
    // The teens as 10 and some more, and counted on two ten-frames (K.NBT.A, K.NS.B: 11 to 20).
    step("10 and some more", [["kinder", "10 and some more"], ["flashK", "How many? To 20"]], ["Minustaur", "Plusquito", "Pipsqueak"], 2, P),
    step("Make 10", [["kinder", "Make 10 and number bonds"]], ["Plusquito"], 3, P),
    // Counting to 100 (K.NS.A.1): by 10s, and by ones across the tens (28, 29, 30, □).
    step("Count to 100", [["patK", "Count by 10s"], ["patK", "Count on to 100"]], ["Slimelipsis"], 3, P),
    // Coins last: kindergarten learns the coins near the end of the year. Trollar (and money in
    // chests and the shop, which wait for a coin answered right in K) comes with them.
    step("Coins", [["coinsK", "Find the coin"], ["coinsK", "Each coin"]], ["Trollar"], 3, P)
  ],
  hall: [
    // The Cellar's facts within 10, kept up as reviews (1st grade builds on them), and its make 10
    // and number bonds (the 1st grade guide's first topic).
    step("Review: within 10", [["kinder", "Within 5, with zero"], ["kinder", "Within 10"], ["kinder", "Make 10 and number bonds"]], ["Plusquito", "Minustaur"], 1, { review: true }),
    step("Within 20", [["first", "Within 20, not crossing 10"]], ["Plusquito", "Minustaur"], 1, P),
    // Counting on to 120, and back from 20 (new), all year.
    step("Count to 120, and back from 20", [["patH", "Count on to 120"], ["patH", "Count back from 20"]], ["Slimelipsis"], 1, { priority: true, ongoing: true }),
    step("Three numbers", [["three", "Three numbers"]], ["Triceraplus"], 1, P),
    // The unknown addend (8 + □ = 13, 13 − □ = 5; 1.RA.A.4) comes with crossing 10, as the guide
    // has it before the teens' other work: until 2026-12 it was in the equal sign (chapter 2). A
    // level of its own in the same step, so no saved count of joined steps moves.
    step("Crossing 10", [["first", "Crossing 10"], ["first", "Unknown addends"], ["first", "Story problems"]], ["Plusquito", "Minustaur"], 1, P),
    step("Doubles and near doubles", [["first", "Doubles and near doubles"]], ["Doublet"], 1, P),
    step("The equal sign", [["first", "The equal sign"]], ["Equal Twins", "Quizard"], 2, P),
    CHARTS("chartsH", ["Tally charts", "Picture charts"], 2, true),
    step("Compare with < = >", [["first", "Compare with < = >"]], ["Chompers"], 2, P),
    // Tens and ones first (1.NBT.A, "Understand place value of two-digit numbers"), then adding
    // and subtracting tens with them (1.NBT.B).
    step("Add and subtract tens", [["first", "Tens and ones"], ["first", "Add and subtract tens"]], ["Haberhasher"], 2, P),
    // Two-digit plus one-digit, then plus two-digit, with and without regrouping (moved from the
    // Mines' first levels; the same keys).
    step("Add two-digit numbers", [["first", "Add two-digit numbers"], ["first", "Add two-digit numbers, regrouping"]], ["Haberhasher", "Plusquito"], 2, P),
    step("Shapes", [["shapesH", "Sides and corners"], ["shapesH", "Halves and fourths"], ["shapesH", "3D shapes"]], ["Polly-Gon"], 3, P),
    step("Time to the hour and half hour", [["timeH", "Hours"], ["timeH", "Half hours"]], ["Tick-Tockus"], 3, P),
    // Coin values (1.GM.C.9, new in the Hall): Trollar visits with the Cellar's "each coin".
    step("Coin values", [["coinsH", "Each coin"]], ["Trollar"], 3, P),
    // Counting by 5s is within 1.NS.A (counting to 120), a priority standard.
    step("Count by 5s", [["patH", "Count by 5s"]], ["Slimelipsis"], 3, P),
    LENGTH("Measure with units", "lengthH", ["The longest? The shortest?", "Compare with a string", "How many cubes long?", "How many paper clips long?", "Measured the right way?"], 3, true)
  ],
  mines: [
    // Fluency within 20 (2nd grade's priority, i-Ready lessons 1–2): the Hall's facts as reviews.
    step("Review: within 20", [["first", "Within 20, not crossing 10"], ["first", "Crossing 10"], ["first", "Doubles and near doubles"]], ["Haberhasher", "Margot-Rythm"], 1, { review: true }),
    step("Two-digit add and subtract", [["second", "Add and subtract, no regrouping"], ["second", "Add and subtract, regrouping"], ["second", "Missing addends within 100"], ["second", "Story problems"], ["second", "Two-step story problems"]], ["Haberhasher", "Margot-Rythm"], 1, P),
    // Counting coins and bills (2.GM.D.12), then making an amount with coins (2.GM.D.13), both
    // priority standards in the 2nd grade guide.
    step("Money", [["coins", "Pennies"], ["coins", "Nickels and pennies"], ["coins", "Dimes"], ["coins", "Quarters"], ["coins", "Dollar bills"], ["coins", "Bills and coins"],
      ["coins", "Make it: dimes and pennies"], ["coins", "Make it: nickels too"], ["coins", "Make it: any coins"]], ["Trollar"], 1, P),
    step("Time to 5 minutes", [["timeM", "5 minutes"], ["timeM", "What time is it? (5 minutes)"]], ["Tick-Tockus"], 1),
    step("Three-digit place value", [["second", "Hundreds, tens and ones"], ["second", "Tens in a number"], ["patM", "Count by 100s"], ["patM", "What's missing? By 2s, 5s, 10s, 100s"]], ["Haberhasher", "Slimelipsis"], 1, P),
    step("Compare three-digit numbers", [["cmpM", "Compare three-digit numbers"]], ["Chompers"], 2, P),
    // Not a priority standard in the 2nd grade guide (2.NBT.B.10 is supporting).
    step("10 and 100 more or less", [["second", "10 and 100 more or less"]], ["Haberhasher"], 2),
    step("Add and subtract within 1000", [["second", "Add within 1000"], ["second", "Add within 1000, regrouping"], ["second", "Subtract within 1000"], ["second", "Subtract within 1000, regrouping"], ["second", "Missing addends within 1000"]], ["Margot-Rythm", "Haberhasher"], 2, P),
    step("Up to four numbers", [["sumsM", "Three two-digit numbers"], ["sumsM", "Four two-digit numbers"]], ["Triceraplus"], 2),
    LENGTH("Measure with rulers", "lengthM", ["Inches on a ruler", "Centimeters on a ruler", "Feet and meters", "Not from 0", "More or fewer units?", "About how long?", "How much longer?", "Add and subtract lengths", "Add and subtract lengths to 100"], 3, true),
    CHARTS("chartsM", ["Picture graphs", "Bar graphs", "Line plots", "Line plots: the most"], 3),
    step("Shapes and equal shares", [["shapesM", "Sides, corners and faces"], ["shapesM", "Equal shares"], ["shapesM", "Rows and columns of squares"]], ["Polly-Gon"], 3, P),
    step("Arrays", [["arrays", "Arrays of 2 and 3 rows"], ["arrays", "Arrays of 4 and 5 rows"]], ["Squaresquatch"], 3, P),
    step("Even and odd, count by 2s", [["patM", "Count by 2s"], ["patM", "Odd and even to 20"], ["patM", "Odd and even to 100"]], ["Slimelipsis"], 3)
  ],
  // In a 3rd grade class's order (2026-12-05; PATH_VERSION 2): rounding and adding and
  // subtracting within 1000 in September, multiplication (the facts, then × tens: place value to
  // multiply) and division in October and November, area in December, then fractions,
  // measurement and time, and data. Adding and subtracting within 1000 (3.NBT.A.2) and rounding
  // (3.NBT.A.1) are 3rd grade priority standards, so they're a ★ step of their own, first (they
  // were a review step and half of "× tens and rounding"); Margot-Rythm brings the Mines' facts
  // (the addT strand, the same keys) and Starbot, who likes 10s, the rounding. Division is
  // chapter 2's first step, keeping each chapter to 3 or 4 new steps.
  tower: [
    step("Round, add and subtract within 1000", [["addT", "Add within 1000"], ["addT", "Subtract within 1000"], ["third", "Rounding"]], ["Margot-Rythm", "Starbot"], 1, P),
    step("× 0, 1, 2, 5 and 10", [["third", "× 0, 1, 2, 5 and 10"]], ["Timesaur", "Starbot"], 1, P),
    step("× 3, 4 and 6", [["third", "× 3, 4 and 6"]], ["Timesaur"], 1, P),
    step("× 7, 8 and 9", [["third", "× 7, 8 and 9"]], ["Timesaur", "Starbot"], 1, P),
    step("Division", [["third", "÷ 1, 2, 5 and 10"], ["third", "÷ 3, 4 and 6"], ["third", "÷ 7, 8 and 9"]], ["Divvy"], 2, P),
    // Two-step problems with a letter for the unknown (3.RA.D.9, ★; PATH_VERSION 3): the guide's
    // algebraic-thinking unit ends with them, after the × and ÷ facts. Equations, then stories.
    step("Two-step problems", [["third", "Two steps with n"], ["third", "Two-step stories"]], ["Divvy", "Timesaur"], 2, P),
    // Not a priority standard in the 3rd grade guide (3.NBT.A.3 is supporting).
    step("× tens", [["third", "× tens"]], ["Timesaur", "Starbot"], 2),
    step("Area and perimeter", [["third", "Area and perimeter"], ["third", "More area and perimeter"]], ["Starbot", "Divvy"], 2, P),
    step("Fractions", [["third", "Fractions of a shape"], ["third", "Fractions on a number line"], ["third", "Equal fractions"], ["third", "Compare fractions"]], ["Halfling", "Chompers"], 3, P),
    step("Time to the minute", [["timeT", "To the minute"], ["timeT", "How long? In the hour"], ["timeT", "Minutes later, in the hour"], ["timeT", "How long? Across the hour"], ["timeT", "Minutes later, across the hour"]], ["Tick-Tockus"], 3),
    CHARTS("chartsT", ["Scaled picture graphs", "Scaled bar graphs", "Line plots and tables"], 3),
    // Shape categories (3.GM.A.1) are a priority standard in the 3rd grade guide.
    step("Shapes", [["shapesT", "Quadrilaterals"], ["shapesT", "Shape categories"], ["shapesT", "Unit fractions"]], ["Polly-Gon"], 3, P)
    // × and ÷ 11 and 12 left the Tower (2026-11-29): the 3rd grade guide's tables are "products
    // within 100", two one-digit numbers; 12 × 7 is 4th grade's × one digit (the Forge's area
    // model), and ÷ by two digits is 5th grade. Their records stay.
  ],
  // The Fraction Forge (4th grade, DESIGN.md §4.4), in the order of the school's 4th grade guide's
  // units: base ten (numbers to a million, adding and subtracting, multiplying, dividing),
  // algebraic thinking (multi-step problems, factors, patterns), fractions (equivalent, compared,
  // added and subtracted, times a whole, decimals), then geometry and measurement. ★ is the guide's
  // priority standards. Five chapters of three or four new steps.
  forge: [
    step("Review: × and ÷", [["third", "× 0, 1, 2, 5 and 10"], ["third", "× 3, 4 and 6"], ["third", "× 7, 8 and 9"], ["third", "÷ 1, 2, 5 and 10"], ["third", "÷ 3, 4 and 6"], ["third", "÷ 7, 8 and 9"]], ["Timesaur", "Divvy"], 1, { review: true }),
    step("Place value to a million", [["fourth", "Compare to a million"], ["fourth", "Round to any place"]], ["Chompers", "Haberhasher"], 1),
    step("Add and subtract to a million", [["fourth", "Add and subtract to a million"]], ["Margot-Rythm"], 1),
    step("× 10, 100 and 1000", [["fourth", "× 10, 100 and 1000"]], ["Timesaur"], 1),
    step("Multiply by one digit", [["fourth", "Multiply by one digit"]], ["Timesaur"], 1, P),
    step("Two-digit × two-digit", [["fourth", "Two-digit × two-digit"]], ["Timesaur"], 2, P),
    step("Divide by one digit", [["fourth", "Divide by one digit"]], ["Boomainder", "Divvy"], 2, P),
    step("Remainders", [["fourth", "Remainders"]], ["Boomainder"], 2, P),
    // Patterns from a rule (4.RA.C): Slimelipsis's strand, open with the algebraic-thinking unit.
    step("Patterns from a rule", [["patF", "Patterns from a rule"]], ["Slimelipsis"], 2, { ongoing: true }),
    // Multi-step problems (4.RA.A.2, ★) share the algebraic-thinking unit with factors and
    // multiples (not a priority), so they're one step.
    // Multi-step problems (4.RA.A.2, ★); then factors and multiples and prime or composite (4.RA.B,
    // not priority standards), as the guide's algebraic-thinking unit goes on. Squaresquatch asks
    // prime or composite: a number's squares make one rectangle, or more.
    // With them, the guide's word problems (the same topic, "Solve multi-step word problems
    // including variables and remainders"): times as many, two steps, remainders to interpret.
    step("Multi-step problems", [["fourth", "Multi-step and variables"], ["fourth", "Word problems"], ["fourth", "Remainder stories"]], ["Divvy", "Timesaur"], 2, P),
    step("Factors, prime or composite", [["fourth", "Factors and multiples"], ["fourth", "Prime or composite"]], ["Squaresquatch", "Divvy"], 3),
    step("Equivalent fractions", [["fourth", "Equivalent fractions"]], ["Quarterjack"], 3, P),
    step("Compare fractions", [["fourth", "Compare fractions"]], ["Quarterjack", "Chompers"], 3, P),
    step("Add and subtract fractions", [["fourth", "Add and subtract fractions"]], ["Quarterjack"], 3, P),
    step("A fraction times a whole", [["fourth", "A fraction times a whole"]], ["Quarterjack"], 4, P),
    step("Decimals", [["fourth", "Tenths and hundredths"], ["fourth", "Compare decimals"]], ["Dotty", "Chompers"], 4),
    step("Angles and shapes", [["fourth", "Angles"], ["fourth", "Classify shapes"]], ["Polly-Gon"], 4, P),
    CHARTS("chartsF", ["Frequency tables", "Line plots: mode, range", "Graphs by 10s"], 5),
    step("Area and perimeter", [["fourth", "Area and perimeter"]], ["Squaresquatch"], 5, P),
    // Converting, then the four operations with measurements (4.GM.C.7): its word problems.
    step("Measurement", [["fourth", "Measurement"], ["fourth", "Measurement stories"]], ["Rulerpillar", "Tick-Tockus"], 5, P),
    // Money with a decimal point (4.GM.C.7, ★: the four operations with money), Trollar's.
    step("Money", [["fourth", "Money with a decimal point"]], ["Trollar"], 5, P)
  ],
  // The Parenthesis Pyramid (5th grade, DESIGN.md §4.7), in the order of the school's 5th grade
  // guide's units: volume (Unit 1), then place value and fractions and decimals (Unit 2's start).
  // Chapters 1 to 3 so far; the later chapters (decimals, fractions, measurement, patterns and the order
  // of operations) come with their questions. ★ is the guide's priority standards.
  pyramid: [
    step("Review: 4th grade", [["fourth", "Multiply by one digit"], ["fourth", "Divide by one digit"], ["fourth", "Equivalent fractions"], ["fourth", "Tenths and hundredths"]], ["Timesaur", "Divvy", "Quarterjack"], 1, { review: true }),
    step("Volume with cubes", [["fifth", "Volume with cubes"]], ["Squaresquatch"], 1, P),
    step("Volume formulas", [["fifth", "Volume formulas"]], ["Squaresquatch"], 1, P),
    step("Place value to billions", [["fifth", "Place value to billions and thousandths"]], ["Haberhasher"], 1),
    step("Fractions and decimals", [["fifth", "Fractions and decimals"]], ["Dotty", "Quarterjack", "Chompers"], 1, P),
    // Chapter 2 (the rest of Unit 2, then Unit 3's adding and subtracting): decimals compared
    // and rounded, powers of 10, adding and subtracting decimals (5.NBT, not priority standards),
    // then ★ unlike fractions and mixed numbers (5.NF.B.6).
    step("Compare and round decimals", [["fifth", "Compare and round decimals"]], ["Chompers", "Dotty"], 2),
    step("Powers of 10", [["fifth", "Powers of 10"]], ["Haberhasher"], 2),
    step("Add and subtract decimals", [["fifth", "Add and subtract decimals"]], ["Margot-Rythm"], 2),
    step("Add and subtract fractions", [["fifth", "Add and subtract unlike fractions"], ["fifth", "Mixed numbers with unlike fractions"]], ["Quarterjack"], 2, P),
    // Chapter 3 (Unit 3's multiplying and dividing, then Unit 4's fractions): multiplying and dividing
    // whole numbers and decimals (5.NBT.B.5–7, not priority standards), ★ multiplying fractions
    // (5.NF.B.4–5, scaling first) and dividing unit fractions (5.NF.B.7).
    step("Multiply whole numbers and decimals", [["fifth", "Multiply whole numbers and decimals"]], ["Timesaur"], 3),
    step("Divide: two-digit divisors and decimals", [["fifth", "Divide by two digits and decimals"]], ["Boomainder", "Divvy"], 3),
    step("Multiply fractions", [["fifth", "Multiply fractions"]], ["Halfling", "Quarterjack"], 3, P),
    step("Divide unit fractions", [["fifth", "Divide unit fractions"]], ["Divvy", "Halfling"], 3),
    // Chapter 4 (Unit 5, measurement and data, and Unit 6's shapes): ★ converting units and its
    // multi-step stories (5.GM.D.8–9; time is Tick-Tockus's, as in the Forge), shapes in a
    // hierarchy with prisms and pyramids (5.GM.A.3), and ★ line plots (5.DS.A.2, Graphzilla's
    // strand: fractions of an inch, the median, the outlier).
    step("Measurement conversions", [["fifth", "Convert units"], ["fifth", "Conversion stories"]], ["Rulerpillar", "Tick-Tockus"], 4, P),
    step("Shapes in a hierarchy", [["fifth", "Shapes in a hierarchy"], ["fifth", "Prisms and pyramids"]], ["Polly-Gon"], 4),
    step("Line plots", [["chartsP", "Line plots in fractions"], ["chartsP", "Line plots: median and outlier"]], ["Graphzilla"], 4, P),
    // Chapter 5 (Unit 1's algebraic thinking, then Unit 6's coordinate plane, as the guide closes):
    // ★ patterns from two rules (5.RA.A), ★ order of operations and written expressions (5.RA.B,
    // Parenthesaurus), the coordinate plane (5.GM.C: Slimelipsis plots the rules' pairs, Polly-Gon
    // the geometry) and line graphs (Graphzilla's strand).
    step("Patterns from two rules", [["fifth", "Patterns from two rules"]], ["Slimelipsis"], 5, P),
    step("Order of operations", [["fifth", "Order of operations"], ["fifth", "Brackets and written expressions"]], ["Parenthesaurus", "Divvy"], 5, P),
    step("Coordinate plane", [["fifth", "Read a point"], ["fifth", "Plot a point"]], ["Slimelipsis", "Polly-Gon"], 5),
    step("Line graphs", [["chartsP", "Line graphs"]], ["Graphzilla"], 5)
  ]
};
// Level names to indexes ([band, index]), checked: a name that isn't a level is a mistake.
for (const steps of Object.values(PATHS)) for (const s of steps) s.parts = s.parts.map(([b, name]) => {
  const L = BANDS[b].levels.findIndex((l) => l.name === name);
  if (L < 0) throw new Error(`PATHS: ${b} has no level "${name}"`);
  return [b, L];
});
export const pathOf = (wing) => PATHS[wing.id];
// The chapter a player has reached in a stratum (DESIGN.md §4.3): 1 + the mega bosses beaten
// there (saved as wings[id].megas), up to the path's last chapter. Everyone starts at chapter 1
// (dungeon version 6 started runs over); what they've learned still lets skipping ahead carry them
// along the path.
export const megasOf = (p) => (p && p.megas) || 0;
export function chapterOf(wing, progress) { return Math.min(chaptersOf(PATHS[wing.id]), 1 + megasOf((progress || {})[wing.id])); }
// The steps open to a player in a stratum (learn.js openSteps), with the most that ever joined
// (saved as wings[id].steps) kept open, and the runs each step has waited for its problems
// (wings[id].waits, learn.js waitRun) taken out of the window once they're stuck.
export function stepsOpen(wing, progress, recs, chapter) {
  const p = (progress || {})[wing.id] || {};
  return openSteps(PATHS[wing.id], recs, chapter || chapterOf(wing, progress), p.steps || 0, p.waits, p.kept || 0);
}
/* ---------- a path reordered: converting saved progress ----------
   wings[id].steps counts the path's new steps (not ongoing, not review) in its order, so when a
   path's order changes, an old count would open the wrong steps. PATH_VERSION is each reordered
   path's version (saved on its stratum's progress as `path`; none is 1). OLD_PATHS lists, for
   each earlier version, its new steps' names in order, and where a step went when it was split
   or renamed (as: { old name: [new names] }). convertWing maps an old count to the new path:
   every step that was open (by name) stays open, so the new count reaches the last of them; a
   step that now comes before one of them opens too (a count can't skip one; openSteps then
   treats it like any joined step, done at once if its facts are already learned). `kept` (the
   same count) keeps them open even where their chapter is now later than the player's
   (learn.js openSteps). megas (the chapter) is untouched. Run once: it marks `path`. */
export const PATH_VERSION = { tower: 3, cellar: 2 };
export const OLD_PATHS = {
  // The Cellar before the K class's order (2026-12-07): its old Within 10 held which is more to 10
  // (now its own step), and its 10 and some more held counting by 10s (now in Count to 100).
  cellar: {
    1: {
      steps: ["Add and take away within 5", "Within 10", "Make 10", "10 and some more", "Shapes", "Coins"],
      as: { "Within 10": ["Within 10", "Which is more, less or equal, to 10"], "10 and some more": ["10 and some more", "Count to 100"] }
    }
  },
  tower: {
    1: {
      steps: ["× 0, 1, 2, 5 and 10", "× 3, 4 and 6", "× 7, 8 and 9", "Division", "× tens and rounding", "Fractions", "Time to the minute", "Area and perimeter", "Shapes"],
      as: { "× tens and rounding": ["× tens", "Round, add and subtract within 1000"] }
    },
    // Version 3 (2026-12-07) put "Two-step problems" after Division: a count past Division opens it
    // too, so every step that was open stays open.
    2: {
      steps: ["Round, add and subtract within 1000", "× 0, 1, 2, 5 and 10", "× 3, 4 and 6", "× 7, 8 and 9", "Division", "× tens", "Area and perimeter", "Fractions", "Time to the minute", "Shapes"],
      as: {}
    }
  }
};
export const pathVersion = (id, p) => (p && p.path) || 1;
// The new count for a stratum's saved progress p (a copy, marked with the path's version), or p
// itself when there's nothing to convert.
export function convertWing(id, p) {
  const v = PATH_VERSION[id];
  if (!v || !p || typeof p !== "object" || pathVersion(id, p) >= v) return p;
  const old = (OLD_PATHS[id] || {})[pathVersion(id, p)], path = PATHS[id];
  const main = path.filter((s) => !s.ongoing && !s.review).map((s) => s.name);
  const out = { ...p, path: v };
  if (!old) { delete out.steps; delete out.kept; return out; }
  let n = 0;
  for (const name of old.steps.slice(0, p.steps || 0)) for (const to of old.as[name] || [name]) n = Math.max(n, main.indexOf(to) + 1);
  if (n) out.steps = out.kept = n; else { delete out.steps; delete out.kept; }
  return out;
}
// Every stratum's progress converted (wings.js convertWing), in place. Returns whether anything
// changed (to save it).
export function convertWings(progress) {
  let changed = false;
  for (const id of Object.keys(PATH_VERSION)) {
    const p = progress && progress[id];
    if (!p) continue;
    const q = convertWing(id, p);
    if (q !== p) { progress[id] = q; changed = true; }
  }
  return changed;
}
// A stratum's progress made now is in its path's current order.
export function markPath(id, p) { if (PATH_VERSION[id] && p) p.path = PATH_VERSION[id]; return p; }

// The band a monster asks in a Wing: its strand there, or the Wing's band.
export const bandOf = (wing, m) => (wing.strands || {})[m.base || m.n] || wing.band;
// A Wing opens the ones after it when its boss has been beaten and this share of its facts is
// learned. Its depths go on below it either way.
export const OPEN_AT = 0.6;
// The depth map shows at least this many depths of a Wing, then grows as you go deeper.
export const MAP_DEPTHS = 5;

export const wingOf = (id) => WINGS.find((w) => w.id === id) || WINGS[0];

// The next digit to rescue: the lowest one not yet free, skipping the captain. null when all are.
export function nextRescue(team) {
  for (let d = 0; d <= 9; d++) if (d !== team.captain && !team.rescued.includes(d)) return d;
  return null;
}

// A cursed digit as a monster: mixed problems, and its Lucky Number trait (answers with its digit
// hit double).
export function cursedMonster(d) {
  const h = HEROES[d];
  return { n: "Cursed " + h.n, op: "mix", c: h.c, hits: 4, cursed: d, quip: "is free!" };
}

// The monsters with an open step (DESIGN.md §4.3), newest step first: a monster arrives as its
// step opens, and one with no open step doesn't appear (bosses aside). first: the player's first
// run in the stratum, which meets them in the path's order instead (the first step's monster
// first: Plusquito in the Cellar, not Trollar's coins).
export function stepMonsters(path, open, first) {
  const out = [];
  for (const i of [...open].sort((a, b) => (first ? a - b : b - a))) for (const n of path[i].monsters) if (!out.includes(n)) out.push(n);
  return out;
}

// The monsters of the steps still new (stepsOpen's window and its stuck steps): runFloors' favor.
// recs given: also the monsters of any open step barely seen yet (under UNDER_SEEN of its facts
// asked), ongoing ones too, so a step whose only monster visits from a big pool still comes up
// (2026-11-29: at depth 20 in the Hall, Graphzilla came in about 30% of runs, and "Reading charts",
// an ongoing step, had 3 of 48 seen). Not a review step (an earlier grade's).
export const UNDER_SEEN = 0.25;
// In review time (learn.js reviewTimeOf), also the monsters of the priority steps not yet mastered
// to LEGEND_AT (stepTop): the last facts to master in the Hall were the equal sign's, comparing's,
// the clock's and measuring's, each asked by one monster that came up in about one run in two.
export function newMonsters(path, o, recs) {
  const thin = recs ? (o.open || []).filter((i) => !path[i].review && stepSeen(path[i], recs) < UNDER_SEEN) : [];
  const ripe = recs && reviewTimeOf(path, o.open, recs) ? (o.open || []).filter((i) => !path[i].review && path[i].priority && stepTop(path[i], recs) < LEGEND_AT) : [];
  return stepMonsters(path, [...new Set([...o.window, ...(o.stuck || []), ...thin, ...ripe])]);
}
// On floors drawn at random (depth 2 and deeper), a monster of a new step comes up this many times
// as often as the others. Drawn evenly, a step with one monster among many (Chompers' comparing in
// the Hall) was barely asked.
export const NEW_WEIGHT = 2;
// One run's floors, as monsters. avail (the path's open steps' monsters, newest first,
// stepMonsters): at depth 1 the floors are the newest steps' monsters in that order, so a new
// monster takes a depth-1 floor from the next run; at depth 2 and deeper (DESIGN.md §6.3) every
// floor but the rescue floor and the boss is drawn from them, the monsters of new steps (favor,
// newMonsters) NEW_WEIGHT times as often. Without avail, the Wing's own floors and pool. Variety:
// never the same monster twice in a row, and none twice in a run while there are others, so each
// run down mixes them differently.
export function runFloors(wing, team, rnd, depth, avail, legend, favor) {
  const r = rnd || Math.random, list = avail && avail.length ? avail : null, all = list || wing.pool, used = new Set();
  const weight = (n) => (favor && favor.includes(n) ? NEW_WEIGHT : 1);
  let last = null, next = 0;
  const pick = () => {
    let options = all.filter((n) => n !== last && !used.has(n));
    if (!options.length) options = all.length > 1 ? all.filter((n) => n !== last) : all;
    let x = r() * options.reduce((t, n) => t + weight(n), 0);
    last = options.find((n) => (x -= weight(n)) < 0) || options[options.length - 1];
    used.add(last);
    return mon(last);
  };
  return wing.floors.map((f, i) => {
    if (f === "rescue") { const d = nextRescue(team); last = null; return d == null ? pick() : cursedMonster(d); }
    if (list && (depth || 1) <= 1) {
      while (next < list.length && (list[next] === last || used.has(list[next]))) next++;
      if (next >= list.length) return pick();
      last = list[next++]; used.add(last);
      return mon(last);
    }
    if (f === "pool" || (depth || 1) > 1) return dressed(pick(), wing, depth, i);
    last = f;
    return mon(f);
  }).concat([bossAt(wing, depth, legend)]);
}
// Below depth 1, each floor's monster wears one of its looks (monsters.js LOOKS), the same one
// every time you come back to that floor of that depth: a hash of the Wing, depth and floor.
function dressed(m, wing, depth, floor) {
  if ((depth || 1) < 2 || !LOOKS[m.n]) return m;
  let h = 2166136261;
  for (const ch of wing.id + ":" + depth + ":" + floor) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return lookOf(m, h % (LOOKS[m.n].length + 1));
}

// Depth: beating a Wing's boss opens its next depth, and "Go deeper" goes there. Each depth is
// tougher (HP), mixes its floors, and asks more of the newest problems.
// +10% a depth (DEPTH_STEP) to depth 10, then +5% (DEPTH_SLOW). At +15% all the way, a mega boss
// at depth 20 took 13–21 answers; at +15% to depth 10, a plain boss at depth 9 still took 8–13 and
// the Megapede at depth 10 12–17 (2026-11-29).
export const DEPTH_SLOW = 10;
export const DEPTH_STEP = 0.1;
export const depthHP = (d) => { const n = (d || 1) - 1; return 1 + DEPTH_STEP * Math.min(n, DEPTH_SLOW - 1) + 0.05 * Math.max(0, n - (DEPTH_SLOW - 1)); };

// The boss at each depth builds up to a mega boss every MEGA_EVERY depths (DESIGN.md §4.3, §14.2):
// the normal boss at depths 1–2 of each five, powering up at 3 and 4 (some of its mega form's
// parts, a little more HP, "I'm getting stronger!"), and the mega boss at 5, 10, 15…: crowned,
// with its second trait and a big chest. Beating a mega boss opens the next chapter.
export const MEGA_EVERY = 5;
// 0: the boss; 1 and 2: powering up; 3: the mega boss.
export function bossStage(depth) { const k = (((depth || 1) - 1) % MEGA_EVERY) + 1; return k <= 2 ? 0 : k < MEGA_EVERY ? k - 2 : 3; }
export const isMega = (depth) => bossStage(depth) === 3;
// How much more HP the boss has at each stage.
export const BOSS_HP = [1, 1.1, 1.2, 1.4];
// legend: the stratum's Legend is due (legendDue), and takes the boss's place at any depth.
export function bossAt(wing, depth, legend) {
  const b = mon(wing.boss), s = bossStage(depth);
  if (legend) return bossForm(b, "legend") || b;
  return (s === 3 ? bossForm(b, "mega") : s ? bossForm(b, "power", s) : null) || b;
}

/* ---------- the Legend boss (DESIGN.md §14.2) ----------
   Once LEGEND_AT (80%) of a stratum's priority facts are mastered (box 4, now or ever: learn.js
   topBox), its boss's golden Legend form waits at the next mega depth (5, 10, 15…), and every run
   reaching that depth or deeper ends with it. The fight is a final exam (learn.js examKey,
   examSize): EXAM_ROUNDS questions of every kind the path asks, the facts not mastered yet first,
   and its HP holds out until every question has been asked (a second wind, app.js). Then the
   score decides: LEGEND_PASS (80%) right beats it. Under that, or out of hearts, the Legend sends
   you out (no curse) and moves down: TRIAL_NEAR (3) depths when the score was nearly right
   (LEGEND_NEAR, 70%), TRIAL (5) otherwise, practice depths before it comes again (failLegend).
   Saved per stratum: legendAt (the depth it waits at, once known), legendFrom (where the last try
   was lost, for "Trial: 2 of 5"), legend (when it was beaten). Before 2026-11-29 it needed every
   fact at box 4 and came at the end of the next run at any depth; a stratum saved then with
   legendOpen gets it at its deepest depth (legendAt). The priority steps are what "the stratum's
   band" means since the paths (§4.3): the ones that open the next stratum. Drawn shapes don't
   count (a drawing needs a touch screen); review steps are an earlier grade's. */
export const LEGEND_HP = BOSS_HP[3];
export const LEGEND_AT = 0.8, LEGEND_PASS = 0.8, LEGEND_NEAR = 0.7, TRIAL = 5, TRIAL_NEAR = 3;
export function legendFacts(wing) { return priorityFacts(wing).filter((f) => !isDrawKey(f.key)); }
// The share of them mastered (0–1): memorized facts one by one, skills by class (learn.js
// masteredSet: a step's skill facts count as a whole once enough of them are mastered).
export function legendShare(wing, recs) { const fs = legendFacts(wing), m = masteredSet(PATHS[wing.id], recs || {}); return fs.filter((f) => m.has(f.key)).length / fs.length; }
// Never while its path is still being built (building: none now; the Pyramid's was until chapter 5), so its
// Legend isn't beaten, for good, on the first chapter alone.
export const legendReady = (wing, recs) => !wing.building && legendShare(wing, recs) >= LEGEND_AT;
// How far along the way to the Legend (0–1), for the depth map: each of its facts counts by its
// box (a learned one, box 3, half; a mastered one, box 4 now or ever (topBox), whole), against
// LEGEND_AT of them, so it moves as facts are learned and reaches 1 exactly when the Legend is
// ready (just under, 0.99, until then).
const LEGEND_WEIGHT = [0, 0.1, 0.25, 0.5, 1];
export function legendProgress(wing, recs) {
  const fs = legendFacts(wing);
  if (!fs.length) return 0;
  if (legendReady(wing, recs)) return 1;
  const m = masteredSet(PATHS[wing.id], recs);
  const sum = fs.reduce((t, f) => { const r = recs[f.key]; return t + (m.has(f.key) ? 1 : r ? LEGEND_WEIGHT[Math.min(4, Math.max(0, r.b | 0))] : 0); }, 0);
  return Math.min(0.99, sum / fs.length / LEGEND_AT);
}
export const legendBeaten = (wing, progress) => !!((progress || {})[wing.id] || {}).legend;
// The next mega depth from d (d itself when it's one).
export const nextMega = (d) => Math.max(1, Math.ceil(Math.max(1, d | 0) / MEGA_EVERY)) * MEGA_EVERY;
// The depth the Legend waits at, or null (not ready yet, or beaten): saved once it's known; a
// stratum saved with the old legendOpen, its deepest depth; otherwise, once ready, the next mega
// depth from the deepest reached.
export function legendAt(wing, progress, recs) {
  const p = (progress || {})[wing.id] || {};
  if (p.legend) return null;
  if (p.legendAt) return p.legendAt;
  const d = p.depth || 1;
  if (p.legendOpen) return d;
  return legendReady(wing, recs) ? nextMega(d) : null;
}
// Whether the Legend is open (waiting at its depth, not beaten). test: ?legend, treating the
// stratum as mastered.
export function legendDue(wing, progress, recs, test) {
  const p = (progress || {})[wing.id] || {};
  return !p.legend && (!!test || legendAt(wing, progress, recs) != null);
}
// Whether a run at this depth ends with it (?legend: at any depth).
export function legendHere(wing, progress, recs, depth, test) {
  if (legendBeaten(wing, progress)) return false;
  if (test) return true;
  const at = legendAt(wing, progress, recs);
  return at != null && (depth || 1) >= at;
}
// The trial after a lost try: { done, of } depths (done counts the depths cleared since), or null.
export function legendTrial(wing, progress, recs) {
  const p = (progress || {})[wing.id] || {}, at = legendAt(wing, progress, recs);
  if (at == null || !p.legendFrom || p.legendFrom >= at) return null;
  return { done: Math.max(0, Math.min(at - p.legendFrom, (p.depth || 1) - p.legendFrom)), of: at - p.legendFrom, at };
}
// Saved progress: the Legend faced at this depth (it waits here until beaten or lost), lost
// (score: the share right, 0–1; it moves down TRIAL_NEAR or TRIAL depths), and beaten (when).
// Each returns the stratum's progress.
export function openLegend(progress, wingId, depth) {
  const p = progress[wingId] || (progress[wingId] = { boss: 0, best: 0 });
  if (!p.legend && !p.legendAt) p.legendAt = Math.max(1, depth | 0);
  delete p.legendOpen;
  return p;
}
export const trialFor = (score) => (score >= LEGEND_NEAR ? TRIAL_NEAR : TRIAL);
export function failLegend(progress, wingId, depth, score) {
  const p = progress[wingId] || (progress[wingId] = { boss: 0, best: 0 });
  if (p.legend) return p;
  const d = Math.max(1, depth | 0);
  p.legendFrom = Math.max(p.legendFrom || 0, d);
  p.legendAt = Math.max(p.legendAt || 0, d + trialFor(score));
  delete p.legendOpen;
  return p;
}
export function beatLegend(progress, wingId, now, depth) {
  const p = progress[wingId] || (progress[wingId] = { boss: 0, best: 0 });
  if (!p.legend) { p.legend = now || Date.now(); if (depth) p.legendDepth = Math.max(1, depth | 0); }
  delete p.legendOpen; delete p.legendAt; delete p.legendFrom;
  return p;
}

/* ---------- the Legendary Rift (DESIGN.md §14.2) ----------
   Once the Legend is beaten, the depth it was beaten at (legendDepth) keeps a rift: from the
   start screen, any time, a run of one floor, the golden Legend and its scored exam again. Nothing
   is lost there (no curse, no trial, no depth); its best score is kept (riftBest: { r, n, t }:
   right, asked, when). A Legend beaten before the depth was saved has its rift at the deepest. */
export function riftOf(wing, progress) {
  const p = (progress || {})[wing.id] || {};
  if (!p.legend) return null;
  return { depth: p.legendDepth || p.depth || 1, best: p.riftBest || null };
}
// Whether score a ({ r, n }) is better than b: more of it right, then more asked, then earlier.
export function riftBetter(a, b) {
  if (!a || !a.n) return false;
  if (!b || !b.n) return true;
  const x = a.r / a.n, y = b.r / b.n;
  return x !== y ? x > y : a.n !== b.n ? a.n > b.n : (a.t || 0) < (b.t || 0);
}
// A rift's score saved (when it's the best). Returns true for a new best.
export function riftScore(progress, wingId, r, n, now) {
  const p = progress[wingId] || (progress[wingId] = { boss: 0, best: 0 });
  const s = { r: Math.max(0, r | 0), n: Math.max(0, n | 0), t: now || Date.now() };
  if (!riftBetter(s, p.riftBest)) return false;
  p.riftBest = s;
  return true;
}
export const deepest = (wing, progress) => ((progress[wing.id] || {}).depth || 1);

// The share of a Wing's priority steps learned (box 3 or more; DESIGN.md §4.3): the school's
// priority standards. Other steps (time, patterns, shapes…) never hold up the next stratum.
const priorityCache = {};
export function priorityFacts(wing) {
  if (priorityCache[wing.id]) return priorityCache[wing.id];
  const seen = new Set(), out = [];
  for (const s of PATHS[wing.id]) if (s.priority && !s.review) for (const f of stepFacts(s)) if (!seen.has(f.key)) { seen.add(f.key); out.push(f); }
  return (priorityCache[wing.id] = out);
}
export function learnedShare(wing, recs) {
  const p = priorityFacts(wing);
  return p.filter((f) => learned(recs[f.key])).length / p.length;
}

// Which Wings are open. progress: { [wingId]: { boss: wins, best: floors } }; start: the band the
// player started in. A Wing opens when the Wing it comes after (\`after\`) has its boss beaten and
// 60% of its path's priority steps learned (DESIGN.md §4.3). Starting in a band opens every Wing
// at that grade or below: a 3rd grader starting in the Tower has all four open from the start. A
// Wing once opened stays open (unlocked, saved), even if a miss takes a fact back out of learned.
const GRADE = { kinder: 0, first: 1, second: 2, third: 3, fourth: 4, fifth: 5 };
// Bands saved before the grade strata (dungeon version 5), as today's.
export const OLD_BANDS = { sprout: "kinder", balance: "first", apprentice: "third" };
export function openWings(progress, recs, start) {
  const open = [];
  WINGS.forEach((w, i) => {
    const prev = w.after && wingOf(w.after);
    const earned = prev && open.includes(prev.id) && ((progress[prev.id] || {}).boss || 0) > 0 && learnedShare(prev, recs) >= OPEN_AT;
    if (i === 0 || GRADE[w.band] <= (GRADE[start] ?? 0) || earned || (progress[w.id] || {}).unlocked) open.push(w.id);
  });
  return open;
}

// The grade a player picks (0 = K … 5), saved as settings.grade (DESIGN.md §2, §4.1): K starts in
// the Counting Cellar, 1st in the Balance Hall, 2nd in the Crystal Mines, 3rd in the Tables Tower,
// 4th in the Fraction Forge and 5th in the Parenthesis Pyramid, each with every stratum above it open.
export const GRADES = [0, 1, 2, 3, 4, 5];
export const gradeBand = (g) => ["kinder", "first", "second", "third", "fourth", "fifth"][g] || "fourth";
export const gradeLabel = (g) => (g === 0 ? "K" : String(g));
export const gradeName = (g) => (g === 0 ? "Kindergarten" : `Grade ${g}`);
// Settings with a grade picked: { ...st, grade, start, band }. Only settings change: what's been
// played and learned (wings, stars, depth, facts) is never touched, and strata opened by mastery
// stay open (openWings). `first`: the player had no grade yet, so their start never goes lower
// than it was. `fresh`: nothing played yet, so they start in their grade's stratum.
export function withGrade(st, grade, { first = false, fresh = false, progress = {}, recs = {} } = {}) {
  const b = gradeBand(grade);
  const start = first && (GRADE[st.start] ?? 0) > GRADE[b] ? st.start : b;
  let band = fresh ? start : st.band;
  if (!openWings(progress, recs, start).includes(WINGS.find((w) => w.band === band)?.id)) band = WINGS[0].band;
  return Object.assign({}, st, { grade, start, band });
}

// What's left to open a Wing, for the map: { prev, boss: beaten?, share, need }.
export function toOpen(wing, progress, recs) {
  const prev = wing.after && wingOf(wing.after);
  if (!prev) return null;
  return { prev, boss: ((progress[prev.id] || {}).boss || 0) > 0, share: learnedShare(prev, recs), need: OPEN_AT };
}

// How much tougher a floor's monster is by depth: 0.8 on floor 1, rising evenly to 1.3 for the
// boss (the last of n floors).
export function depthScale(i, n) { return n > 1 ? 0.8 + 0.5 * i / (n - 1) : 1; }

// A floor's stars (DESIGN.md §6.1). Returns [cleared, noHeartsLost, allFast].
// ★ cleared, ★ no hearts lost, ★ all fast: every answer on the floor right, quick (under the
// band's fluent time) and without a hint. A short floor can earn all three.
export function floorStars(lost, allFast) { return [true, lost === 0, !!allFast]; }
// A Wing's stars so far, and the most it can have: { got, max }.
export function wingStars(wing, progress) {
  const p = (progress[wing.id] || {}).stars || [];
  return { got: p.reduce((a, b) => a + (b || 0), 0), max: (wing.floors.length + 1) * 3 };
}

// The descent (js/descent.js): tapping "Enter the dungeon" drops the camera from the grass down
// through the strata to the chosen one and depth, then "Now entering the Sumgeon!" slams in.
// Times in ms. A later stratum or a deeper start falls further and takes a little longer, up to
// maxFall. After landing it holds long enough to read the title (hold); a tap goes on at once.
// The whole thing is at most about 4.3 s. "Go deeper" falls one depth inside its
// stratum; reduced motion is a quick fade with the title.
export const DESCENT = { lead: 250, fall: 950, perLayer: 150, perDepth: 100, maxFall: 1500, hold: 2200, fade: 350,
  deeperLead: 150, deeperFall: 800, deeperHold: 1500, quickIn: 150, quickHold: 300, quickFade: 150 };
// mode: "enter" (from the start screen), "deeper" (Go deeper) or "reduced". Returns which Wings'
// layers to draw (indexes into WINGS), whether the surface is on top, the depth the camera starts
// at (0: the surface), and when each part happens: the fall starts at `lead` and lands at `land`,
// the title shows at `titleAt`, the run starts at `ready`, and the overlay is gone at `total`.
export function descentPlan(wingId, depth, mode) {
  const T = DESCENT, i = Math.max(0, WINGS.findIndex((w) => w.id === wingId)), d = Math.max(1, depth || 1);
  if (mode === "reduced") {
    const ready = T.quickIn + T.quickHold;
    return { layers: [i], surface: false, from: d, to: d, lead: 0, fall: 0, titleAt: 0, land: T.quickIn, ready, total: ready + T.quickFade };
  }
  if (mode === "deeper") {
    const land = T.deeperLead + T.deeperFall, ready = land + T.deeperHold;
    return { layers: [i], surface: false, from: d - 1, to: d, lead: T.deeperLead, fall: T.deeperFall, titleAt: land, land, ready, total: ready + T.fade };
  }
  const fall = Math.min(T.maxFall, T.fall + T.perLayer * i + T.perDepth * (d - 1));
  const land = T.lead + fall, ready = land + T.hold;
  return { layers: WINGS.slice(0, i + 1).map((w, n) => n), surface: true, from: 0, to: d, lead: T.lead, fall,
    titleAt: T.lead + Math.round(fall / 2), land, ready, total: ready + T.fade };
}
