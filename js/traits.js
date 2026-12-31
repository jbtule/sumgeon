// Monster traits (DESIGN.md §3): one simple rule each that changes how you do the math, never
// anything unfair, shown as a badge on the nameplate and explained in five words or so. No DOM:
// runs in Node for the tests. Plusquito, the tutorial monster, has none, and nor does Polly-Gon.

// A monster's kind: its own name, or for a look (monsters.js LOOKS) the monster it's a look of.
const kind = (m) => m.base || m.n;

export const TRAITS = {
  "Minustaur": { icon: "⚡", name: "Charge", text: "Every 4th problem is charged: a miss costs 2 hearts" },
  "Timesaur": { icon: "🛡️", name: "Armor", text: "Every 3rd problem is armored: half damage" },
  "Divvy": { icon: "✂️", name: "Split", text: "Splits in two at half HP" },
  "Quizard": { icon: "❓", name: "Mystery", text: "Hides a number: find the one that's missing" },
  "Trollar": { icon: "🪙", name: "Toll", text: "Pays in coins and bills: count up" },
  "Haberhasher": { icon: "🔢", name: "Tens and ones", text: "Sums to 1000 and place value" },
  "Chompers": { icon: "🐊", name: "Big Bite", text: "Eats the bigger number: that's your hit" },
  "Equal Twins": { icon: "⚖️", name: "Balance", text: "Both sides must match" },
  "Judo Judy": { icon: "🥋", name: "Flip", text: "Flips your sums: same answer" },
  "Starbot": { icon: "⭐", name: "Stripes", text: "Loves the ×5 and ×10 tables" },
  "Make-Ten Golem": { icon: "🔟", name: "Ten Smash", text: "A 10 or more in the problem: double" },
  "Sigma Rex": { icon: "👑", name: "Second wind", text: "At half HP, armor for 3 hits" },
  // A stand-in until the Crystal Mines' boss is drawn (DESIGN.md §4.1, build step 3).
  "The Centipede": { icon: "💯", name: "Hundred Legs", text: "100 or more in the problem: double" },
  // The grade strata's new monsters (DESIGN.md §4.1, M5 step 3).
  // Each fits on one line with its icon and name under the monster on an iPhone (about 36 letters).
  "Pipsqueak": { icon: "🎲", name: "Flash", text: "Dots that flash, dice that add" },
  "Doublet": { icon: "👯", name: "Doubles", text: "Only doubles: 8 + 8, 16 − 8" },
  "Triceraplus": { icon: "🦕", name: "Three horns", text: "Add three: find a ten" },
  "Margot-Rythm": { icon: "🔁", name: "Carry the One", text: "Regroup in one place: double hit" },
  "Squaresquatch": { icon: "🟩", name: "Arrays", text: "Add up the equal rows" },
  "Halfling": { icon: "½", name: "Halves", text: "Fractions: shaded, on a line, compared" },
  // Batch 1 of the strands (time and patterns): each asks only its own strand.
  "Tick-Tockus": { icon: "🕒", name: "Tick Tock", text: "Asks the time" },
  "Slimelipsis": { icon: "🫧", name: "What's Next", text: "Counts in patterns" },
  // Batch 3: reading charts. Like Tick Tock, the trait is what it asks; its back plates show the
  // chart's data (monsters.js, charts.js platesOf).
  "Graphzilla": { icon: "📊", name: "Chart Stomp", text: "Read the kaiju's chart!" },
  // Measuring length. Like Chompers' Big Bite, its rule is the hit: a Longer, Yes or More hits
  // for the longest thing's length (length.js lengthHit), a measurement for itself.
  "Rulerpillar": { icon: "📏", name: "Inch by Inch", text: "The longest length is your hit!" },
  // The Fraction Forge's (4th grade, DESIGN.md §4.4).
  "Quarterjack": { icon: "🏈", name: "Fourth Down", text: "4th down: a touchdown hits double" },
  "Dotty": { icon: "🔍", name: "On the Dot", text: "Answers ending in 0 hit double" },
  "Boomainder": { icon: "👻", name: "Leftovers", text: "The remainder hits too" },
  "The Denominator": { icon: "🔨", name: "Heavy Metal", text: "1,000 or more in the problem: double" },
  // The Parenthesis Pyramid's boss (5th grade, DESIGN.md §4.7): from half HP it's drawn unwrapped
  // (atHalf) and asks place value most (prefers), shown before it comes.
  "Shoutandcomma": { icon: "🏺", name: "Unwrap", text: "Half HP: it unwraps, then place value" },
  // Parenthesaurus (order of operations, the Pyramid's chapter 5): a problem with parentheses or
  // brackets, shown before it's answered, hits double.
  "Parenthesaurus": { icon: "🦴", name: "Grouped", text: "Parentheses in it? Double hit" }
  // Polly-Gon (shapes) has none: it only squawks the shape it wants (app.js pollySquawk).
};

// What a monster's trait says in a stratum where it asks something else: the same badge, its own
// words. `say`: its own spoken line too (lines.js traitLine), told apart as `tag`.
export const TRAITS_IN = {
  hall: { "Haberhasher": { icon: "🔢", name: "Tens and ones", text: "How many tens? How many ones?" } },
  forge: {
    "Tick-Tockus": { icon: "🕒", name: "Tick Tock", text: "Change hours to minutes", tag: "Tick Tock: forge", say: "Change the time! Hours to minutes, weeks to days." },
    "Rulerpillar": { icon: "📏", name: "Inch by Inch", text: "Change the units: feet to inches", tag: "Inch by Inch: forge", say: "Change the units! Feet to inches, pounds to ounces." }
  },
  // The Parenthesis Pyramid (5th grade): Squaresquatch's squares stack into cubes (volume), and
  // Haberhasher's place value runs from billions to thousandths.
  pyramid: {
    "Squaresquatch": { icon: "🧊", name: "Arrays", text: "Stack the squares: count the cubes", tag: "Arrays: pyramid", say: "Count the cubes! Layer by layer." },
    "Haberhasher": { icon: "🔢", name: "Tens and ones", text: "Billions to thousandths", tag: "Tens and ones: pyramid", say: "Big and small numbers! Think place value." },
    // Halfling grows into multiplying fractions: every 3rd problem is a scaling question, a rule of
    // its own here (own: its name isn't its Halves).
    // Converting both ways, and the stories (fifth.js, C), as in the Forge.
    "Tick-Tockus": { icon: "🕒", name: "Tick Tock", text: "Minutes to hours, and back", tag: "Tick Tock: pyramid", say: "Change the time! Minutes to hours, and back." },
    "Rulerpillar": { icon: "📏", name: "Inch by Inch", text: "Inches to feet, and back", tag: "Inch by Inch: pyramid", say: "Change the units! Inches to feet, and back." },
    "Slimelipsis": { icon: "🫧", name: "What's Next", text: "Two rules, two patterns", tag: "What's Next: pyramid", say: "Two rules! Line up the pairs." },
    "Halfling": { own: true, icon: "✂️", name: "Scale it", text: "Every 3rd: bigger or smaller?", tag: "Scale it: pyramid", say: "Every third problem: bigger or smaller?" }
  }
};

// 4th grade's conversions (fourth.js, "u3ft:in") and measurement stories (stories.js, "Wua:5,47"):
// is it one about time (hours, minutes, days, weeks; "Wub" is the hours and minutes one), or money?
const isMeasureStory = (op, key) => op === "W" && /^Wu/.test(String(key));
// 5th grade's conversions (fifth.js, C) too: "Cu180:hr:min", and the stories of hours and minutes.
const isTimeUnits = (key) => /^u\d+.*:(min|s|hr|day)$|^Wub:|^C[dux][\d,]+:(hr|min|day|wk):|^Cs(torch|nap):/.test(String(key));
const isMoneyUnits = (key) => /^u\d+\$:/.test(String(key));

// A fact key's two numbers: "+3,8" and "□+7,7" (7 + □ = 14) give [3, 8] and [7, 7].
const numsOf = (key) => String(key || "").replace(/^□/, "").slice(1).split(",").map(Number);
// A double (8 + 8, 7 + □ = 14) or taking half away (16 − 8, 12 − □ = 6), for Doublet.
export function isDouble(op, key) {
  const [a, b] = numsOf(key);
  if (!(a > 0) || !"+-".includes(String(key).replace(/^□/, "")[0])) return false;
  return (op === "+" && a === b) || (op === "-" && a === 2 * b);
}
// Two numbers that could be dice (1 to 6) being added (3 + 5), for Pipsqueak: "+3,5".
export const isDice = (op, key) => op === "+" && /^\+[1-6],[1-6]$/.test(String(key));

// The kinds of problem a monster asks at all, as a test on a fact's operation and key: the
// comparing monsters only compare (and the Equal Twins only balance), and the others never do,
// since a < = > problem is no use to Plusquito. Quizard asks balancing too: it's a missing number.
// The specialists ask only their own: Pipsqueak dice sums, Doublet doubles, Triceraplus three
// numbers (Σ, its strand in the Hall), Halfling fractions. No one else adds three numbers.
export function asks(m) {
  const k = kind(m);
  if (k === "Chompers") return (op) => op === "○" || op === "more" || op === "less";
  // The Equal Twins balance, and say whether an equation is true (and fix a false one).
  if (k === "Equal Twins") return (op) => op === "=" || op === "✓" || op === "✎";
  // Judo Judy, the Hall's boss, asks the Hall's whole mix: adding (and flipping it), taking
  // away, comparing, balancing and missing numbers.
  if (k === "Judo Judy") return () => true;
  // Pipsqueak: the dot flash (how many at a glance, ⁙) and dice sums, its strand in the Cellar.
  if (k === "Pipsqueak") return (op, key) => op === "⁙" || isDice(op, key);
  if (k === "Doublet") return isDouble;
  if (k === "Triceraplus") return (op) => op === "Σ";
  // Halfling: fractions, on the number line too, and comparing them (the Tower's only comparisons).
  // In the Pyramid (5th grade, fifth.js) it multiplies fractions (T) and divides unit fractions (U).
  if (k === "Halfling") return (op) => op === "/" || op === "↔" || op === "○" || op === "T" || op === "U";
  // Margot-Rythm (Carry the One, always stacked) asks only the Mines' sums and differences, not
  // its place value, nor its missing addends (456 + □ = 800 can't be stacked).
  // In the Pyramid, 5th grade's decimal sums too (fifth.js, A).
  if (k === "Margot-Rythm") return (op, key) => ((op === "+" || op === "-") && !String(key).startsWith("□")) || op === "A";
  // Tick-Tockus tells time, Slimelipsis counts in patterns (and odd and even): their strands'.
  // In the Forge, Tick-Tockus converts time too (hours to minutes, weeks to days, and the stories
  // of hours and minutes, "Wub"), Rulerpillar every other measurement (below), and Polly-Gon asks
  // its angles and classifying shapes.
  // In the Pyramid (fifth.js, C) both convert both ways, with multi-step stories.
  if (k === "Tick-Tockus") return (op, key) => op === "⌚" || ((op === "u" || op === "C" || isMeasureStory(op, key)) && isTimeUnits(key));
  // In the Pyramid, patterns from two rules (fifth.js, B) and their pairs on the coordinate plane (G).
  if (k === "Slimelipsis") return (op) => op === "…" || op === "◐" || op === "B" || op === "G";
  // Parenthesaurus: order of operations (fifth.js, O), and nothing else.
  if (k === "Parenthesaurus") return (op) => op === "O";
  // Graphzilla reads charts (its strand in each stratum of its grade), and no one else does.
  if (k === "Graphzilla") return (op) => op === "▥";
  // Rulerpillar measures: length (its strand in the Cellar, the Hall and the Mines), and in the
  // Forge length, weight and liquid volume converted, and their stories. Time is Tick-Tockus's,
  // and dollars to cents Trollar's.
  if (k === "Rulerpillar") return (op, key) => op === "ℓ" || ((op === "u" || op === "C" || isMeasureStory(op, key)) && !isTimeUnits(key) && !isMoneyUnits(key));
  // Polly-Gon: shapes, drawn and counted (its strand in each stratum). In the Pyramid, shapes in a
  // hierarchy and prisms and pyramids (fifth.js, H).
  // And the coordinate plane (G), a grid of lines.
  if (k === "Polly-Gon") return (op) => op === "◇" || op === "∠" || op === "H" || op === "G";
  // The Fraction Forge's (4th grade): Quarterjack fractions (equivalent, compared, added and
  // subtracted, times a whole), Dotty decimals (tenths and hundredths, 3/10 + 4/100, compared),
  // Boomainder division, with and without remainders.
  // In the Pyramid (5th grade, fifth.js), Dotty changes a fraction into a decimal (Qd3/4), and
  // Quarterjack a decimal into a fraction (Qf0.6); both compare a fraction with a decimal.
  // In chapter 2, Dotty rounds decimals (Qr4.68,0.1) and Quarterjack adds unlike fractions (S).
  // In chapter 3 Quarterjack multiplies fractions too (T).
  if (k === "Quarterjack") return (op, key) => op === "/" || op === "S" || op === "T" || (op === "ƒ" && !/\/10\+/.test(String(key))) || (op === "○" && String(key).includes("/")) || (op === "Q" && /^Qf/.test(String(key)));
  if (k === "Dotty") return (op, key) => op === "d" || (op === "ƒ" && /\/10\+/.test(String(key))) || (op === "○" && String(key).includes(".")) || (op === "Q" && /^Q[dr]/.test(String(key)));
  // Boomainder asks the remainder stories too (stories.js, "Wr…").
  // In the Pyramid it divides by two-digit numbers and decimals (fifth.js, Y).
  if (k === "Boomainder") return (op, key) => op === "÷" || op === "R" || op === "Y" || (op === "W" && /^Wr/.test(String(key)));
  // True or false and fix it are the Equal Twins' (and Judo Judy's, who asks the Hall's whole mix).
  // Angles and shapes are Polly-Gon's, measurement Rulerpillar's and Tick-Tockus's (the Forge's: see above).
  // Prime or composite is Squaresquatch's (its rectangles of squares), and money with a decimal
  // point Trollar's.
  if (k === "Trollar") return (op, key) => op === "¢" || op === "$" || op === "D" || (op === "u" && isMoneyUnits(key));
  // In the Pyramid its squares stack into cubes: volume (fifth.js, V).
  if (k === "Squaresquatch") return (op) => op === "▦" || op === "▭" || op === "P" || op === "V";
  // Quizard hides a number in every problem, so never a story problem or blocks (nothing to hide).
  if (k === "Quizard") return (op) => !"○Σ⌚…◐✓✎◇⁙∠uPD▥ℓW#CHBGO".includes(op);
  // Nor the measurement stories: measuring is Rulerpillar's and time Tick-Tockus's, in every stratum.
  return (op, key) => !"○=Σ⌚…◐✓✎◇⁙∠uPD▥ℓCHBG".includes(op) && !isMeasureStory(op, key);
}

// A monster's trait, or null. Cursed digits have Lucky Number (DESIGN.md §6.6). A boss's forms
// (monsters.js bossForm) keep the boss's own; a mega boss adds its second, trait2.
// stratum: a monster that asks something else there says so (TRAITS_IN).
export function traitOf(m, stratum) {
  if (m.cursed != null) return { icon: "🍀", name: "Lucky Number", text: `Answers with a ${m.cursed} hit double` };
  return (TRAITS_IN[stratum] && TRAITS_IN[stratum][kind(m)]) || TRAITS[kind(m)] || null;
}
// A mega boss (DESIGN.md §4.3, §14.2), whose second trait (m.trait2) is on: each one's rule below.
//   Mega-Ten Golem, 👑 Second wind: armors up at half HP, as Sigma Rex does: the next COUNTDOWN
//     right hits do half damage (atHalf, its countdown).
//   Mega Judy, ⚡ Black Belt: every 4th problem is a big throw, a miss costs 2 hearts (as
//     Minustaur's charge).
//   The Megapede, 🐛 Curl Up: at half HP it curls into a ring: the next COUNTDOWN right hits do half
//   damage, then it uncurls.
//   Mega Sigma Rex, 🥋 Flip: flips times facts (3 × 8 is thrown to show 8 × 3), as Judo Judy flips
//     sums.
// The Legend (DESIGN.md §14.2) fights with the same second trait.
export const mega = (m) => !!m && (m.form === "mega" || m.form === "legend") && !!m.trait2;

// Flip (Judo Judy): an addition of two numbers with the smaller first (3 + 8) is thrown, so it
// shows the bigger first (8 + 3). The turnaround has the same answer and the same fact record
// (learn.js keyOf: turnarounds share a key). Returns the flipped problem, or null for anything
// else: doubles, a hidden number (□), comparing, balancing, taking away.
// Mega Sigma Rex flips times facts the same way (3 × 8 shows 8 × 3).
export function flipOf(m, p) {
  const op = kind(m) === "Judo Judy" ? "+" : kind(m) === "Sigma Rex" && mega(m) ? "×" : null;
  if (!op || !p || p.op !== op || p.blank || p.sym || p.fact) return null;
  if (!Number.isInteger(p.x) || !Number.isInteger(p.y) || p.x >= p.y) return null;
  return Object.assign({}, p, { x: p.y, y: p.x, q: p.y + " " + op + " " + p.x, flipped: true });
}

// Flash (Pipsqueak): a sum of two dice-sized numbers (3 + 5) comes as two dice, to count by sight.
// They stay dice: only the 💡 hint puts each die's number beside it, and the Oops card after a
// miss shows the fact in numbers (app.js). Returns the problem marked dice, or null.
export function flashOf(m, p) {
  if (kind(m) !== "Pipsqueak" || !p || p.op !== "+" || p.blank || p.sym || p.fact) return null;
  if (!(p.x >= 1 && p.x <= 6 && p.y >= 1 && p.y <= 6)) return null;
  return Object.assign({}, p, { dice: true });
}
// A die showing n (1 to 6): a white rounded square with its pips, as an inline SVG string.
const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
export function dieSvg(n) {
  const pips = (PIPS[n] || []).map(([c, r]) => `<circle cx="${12 + c * 13}" cy="${12 + r * 13}" r="4.6" fill="#0c171c"/>`).join("");
  return `<svg class="die" viewBox="0 0 50 50" role="img" aria-label="${n}"><rect x="2" y="2" width="46" height="46" rx="9" fill="#f6f3ea" stroke="#0c171c" stroke-width="3"/>${pips}</svg>`;
}

// Whether this problem is charged (Minustaur; Mega Judy's big throw, ⚡ Black Belt): every 4th on
// the floor, a miss costing 2 hearts. n counts from 0.
// The Megaminator's ⚡ Overload is the same rule.
// The Megamummy's 🌪️ Sandstorm too.
export function charged(m, n) { return (kind(m) === "Minustaur" || ((kind(m) === "Judo Judy" || kind(m) === "The Denominator" || kind(m) === "Shoutandcomma") && mega(m))) && n % 4 === 3; }
// Whether this problem is armored (Timesaur, 🛡️ Armor): every 3rd on the floor, shown 🛡️ by the
// problem before it's answered; a right answer on it hits for half (hitBy, p.armored). n counts
// from 0. Until 2026-11-29 every hit under 10 was halved, which a kid can't see coming or choose.
export function armoredAt(m, n) { return kind(m) === "Timesaur" && n % 3 === 2; }
// Whether this problem is a fourth down (Quarterjack, 🏈 Fourth Down): every 4th on the floor,
// counted as a charge is. A right answer on it is a touchdown and hits double (hitBy, p.down).
export function fourthDown(m, n) { return kind(m) === "Quarterjack" && n % 4 === 3; }
// Whether this problem is a scaling question (Halfling in the Pyramid, ✂️ Scale it): every 3rd on
// the floor, counted as armor is, is "5 × 3/4: bigger or smaller than 5?" (fifth.js, Ts), said
// before it comes. n counts from 0.
export function scaleAt(m, n, stratum) { return kind(m) === "Halfling" && stratum === "pyramid" && n % 3 === 2; }

// Facts a monster asks more often (Starbot: anything with a 5 or 10), as a test on a fact key.
// Shoutandcomma, unwrapped (halved: past half HP, 🏺 Unwrap), asks place value (fifth.js, N; the
// powers of 10 join it with chapter 2).
export function prefers(m, halved) {
  if (kind(m) === "Shoutandcomma") return halved ? (key) => /^N/.test(String(key)) : null;
  // In the Pyramid (chapter 3), Timesaur prefers 5th grade's multiplying (X) and Divvy its dividing
  // (Y, U); elsewhere there are no such keys, so nothing changes.
  if (kind(m) === "Timesaur") return (key) => /^X/.test(String(key));
  // In chapter 5 Divvy prefers order of operations too (O), with Parenthesaurus.
  if (kind(m) === "Divvy") return (key) => /^[YUO]/.test(String(key));
  if (kind(m) !== "Starbot") return null;
  return (key) => { const [a, b] = key.slice(1).split(",").map(Number); return [a, b].some((n) => n === 5 || n === 10); };
}

// Whether a sum or difference needs regrouping in any place (27 + 15 carries a ten; 52 − 28
// breaks one; 395 + 10 carries into the hundreds): the digits don't simply add or take away.
const digitSum = (n) => String(n).split("").reduce((t, d) => t + Number(d), 0);
export function regroups(p) { return regroupCount(p) > 0; }
// How many places a sum or difference regroups in (each carry or break takes 9 off the digit sum):
// 27 + 15 one, 287 + 359 two. 0 when it doesn't, or isn't a sum or difference.
export function regroupCount(p) {
  // 5th grade's decimal sums (fifth.js, "As3.45+2.8") count in thousandths: an empty place is 0.
  if (p && p.op === "A" && p.kind === "s") return regroupCount({ op: p.sub ? "-" : "+", x: Math.round(Number(p.a) * 1000), y: Math.round(Number(p.b) * 1000) });
  if (!p || !Number.isInteger(p.x) || !Number.isInteger(p.y) || p.x < 0 || p.y < 0) return 0;
  if (p.op === "+") return (digitSum(p.x) + digitSum(p.y) - digitSum(p.x + p.y)) / 9;
  if (p.op === "-" && p.x >= p.y) return (digitSum(p.x - p.y) + digitSum(p.y) - digitSum(p.x)) / 9;
  return 0;
}
// The numbers a problem shows (thousands commas, fractions and decimals left out): "7 + □ = 10"
// shows 7 and 10. A place-value mat in its picture (placevalue.js: blocks to a number, #b345, and
// odd splits, #o2,15,3 or 33 tens and 1 one) shows its value too, as flats and rods: a kid sees
// hundreds, or ten tens and more, before answering. Without it, Hundred Legs fired on 0–8% of the
// Centipede's hits, whose biggest answers were these (2026-11-29).
const shown = (p) => {
  const nums = (String((p && p.q) || "").replace(/(\d),(?=\d{3})/g, "$1").replace(/\d+\/\d+|\d*\.\d+/g, " ").match(/\d+/g) || []).map(Number);
  if (p && /^#[bo]/.test(String(p.key)) && Number.isFinite(p.ans)) nums.push(p.ans);
  return nums;
};
// The bonuses for big numbers go by the numbers the problem shows, which a kid sees before
// answering, never by the answer's size, which they can't choose (2026-11-29):
// Ten Smash (the Make-Ten Golem): a 10 or more in the problem (7 + □ = 10, 10 − 3, 14 − 4).
// Hundred Legs (the Centipede): 100 or more in it. Heavy Metal (the Denominator): 1,000 or more.
export const tenIn = (p) => shown(p).some((n) => n >= 10);
export const hundredIn = (p) => shown(p).some((n) => n >= 100);
export const thousandIn = (p) => shown(p).some((n) => n >= 1000);
// A countdown (the Megapede's 🐛 Curl Up, a 👑 Second wind's 🛡️ armor), shown by the problem as
// "🐛 ×3": from half HP the next COUNTDOWN right hits do half damage, whatever their size, then it
// ends. Until 2026-11-29 they halved hits under a size (10, 20), which a kid can't see or choose.
export const COUNTDOWN = 3;
// The countdown after a right hit: one fewer, or null when it's done (the monster uncurls, its
// armor drops). A miss doesn't count it down.
export function countDown(cd) { return cd && cd.left > 1 ? Object.assign({}, cd, { left: cd.left - 1 }) : null; }
// A saved countdown (app.js runSnap, keepGoing), if it's one this monster's half-HP change (half:
// atHalf) starts; anything else, or none (a run saved before countdowns), is null.
export function countdownFrom(cd, half) {
  if (!cd || typeof cd !== "object" || !half || !half.countdown || cd.kind !== half.countdown.kind) return null;
  return Number.isInteger(cd.left) && cd.left >= 1 && cd.left <= COUNTDOWN ? { kind: cd.kind, left: cd.left } : null;
}
// Its badge by the problem: "🐛 ×3", "🛡️ ×2".
export function countdownBadge(cd) { return cd ? (cd.kind === "curl" ? "🐛" : "🛡️") + " ×" + cd.left : ""; }

// How a hit lands. ans: the answer; typed: what was typed; shielded: a countdown is on (the
// Megapede curled up, a second wind's armor: COUNTDOWN); p: the problem (Margot-Rythm looks at its
// numbers, Ten Smash, Hundred Legs and Heavy Metal at the numbers it shows, Timesaur at p.armored).
// Returns { mult, note } where note says why, for the message under the monster.
// A boss in any of its forms (powering up, mega) keeps its trait; a mega boss adds its second.
// The rules about its digits (On the Dot, Leftovers, Lucky Number) judge the answer itself.
export function hitBy(m, ans, typed, shielded, p) {
  const k = kind(m);
  if (m.cursed != null && String(typed).includes(String(m.cursed))) return { mult: 2, note: `Lucky ${m.cursed}! Double damage` };
  // A countdown on: half damage, whatever the hit (the Megapede curled up, a second wind's armor).
  if (shielded && k === "The Centipede" && mega(m)) return { mult: 0.5, note: "Curled up! Half damage" };
  if (shielded && (k === "Sigma Rex" || (k === "Make-Ten Golem" && mega(m)))) return { mult: 0.5, note: "Armor! Half damage" };
  if (k === "Make-Ten Golem" && tenIn(p)) return { mult: 2, note: "Ten Smash! Double damage" };
  if (k === "The Centipede" && hundredIn(p)) return { mult: 2, note: "Hundred Legs! Double damage" };
  // Carry the One: a sum or difference that regroups in exactly one place. Any regrouping fired on
  // 85–96% of the Forge's five-digit sums; once is about a third in the Mines, the Tower and the Forge.
  if (k === "Margot-Rythm" && regroupCount(p) === 1) return { mult: 2, note: "Regrouped! Double damage" };
  if (k === "The Denominator" && thousandIn(p)) return { mult: 2, note: "Heavy Metal! Double damage" };
  if (k === "Quarterjack" && p && p.down) return { mult: 2, note: "Touchdown! Double damage", bark: "touchdown" };
  if (k === "Dotty" && ans > 0 && ans % 10 === 0) return { mult: 2, note: "On the Dot! Double damage" };
  // Boomainder: 29 ÷ 4 = 7 R 1 hits for 7 + 1.
  if (k === "Boomainder" && p && p.op === "R" && p.rem > 0 && ans > 0) return { mult: (ans + p.rem) / ans, note: `Leftovers! +${p.rem}` };
  if (k === "Timesaur" && p && p.armored) return { mult: 0.5, note: "Armor! Half damage" };
  if (k === "Parenthesaurus" && p && p.grouped) return { mult: 2, note: "Grouped! Double damage" };
  return { mult: 1, note: "" };
}

// What happens the first time a monster drops to half HP: a note, whether its art splits or
// curls, and a countdown to start ({ kind, left }: COUNTDOWN right hits at half damage).
export function atHalf(m) {
  if (kind(m) === "Divvy") return { note: m.n + " splits in two!", split: true };
  // Shoutandcomma unwraps (🏺 Unwrap): drawn unwrapped from here (monsters.js, its "unwrapped"
  // form; its golden Legend form stays wrapped in gold), asking place value most (prefers).
  if (kind(m) === "Shoutandcomma") return { note: "Shoutandcomma unwraps!", split: false, unwrap: m.form !== "legend" };
  if (kind(m) === "Sigma Rex" || (kind(m) === "Make-Ten Golem" && mega(m))) return { note: m.n + " gets a second wind! Armor up for three hits.", split: false, countdown: { kind: "armor", left: COUNTDOWN } };
  if (kind(m) === "The Centipede" && mega(m)) return { note: m.n + " curls up! The next three hits do half damage.", split: false, curl: true, countdown: { kind: "curl", left: COUNTDOWN } };
  return null;
}
