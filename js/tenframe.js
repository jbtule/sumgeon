// The ten-frame pad (app.js tenPad; DESIGN.md §5.3): on make-10 and crossing-10 problems the ✏️
// opens two empty ten-frames instead of the chalkboard, and the kid fills them with counters, as in
// class. No DOM, so the rules are tested in Node (scripts/tenframe.test.mjs).
//
// - Groups: the problem's numbers in the order shown, each in its own color: the first number's
//   counters gold, the next coral, a third teal. 7 + □ = 10 is the 7, then "the rest" (Infinity):
//   the kid fills on to 10 and counts the coral. 13 − 4 (back to 10) is one group of 13 to fill,
//   then take 4 away.
// - A tap on an empty square fills the next square in reading order (the first frame first, top row
//   then bottom), so the counters always sit together and a full ten reads clearly, wherever the
//   kid tapped. It goes to the first group not yet full; once every group has its number, to the
//   last group.
// - A tap on a counter takes one away from the end of that counter's color group; the groups after
//   it slide back a square, so they stay together. Clear empties both frames.
// - Nothing counts for the kid: the pad never shows or says a total.

export const SQUARES = 20; // two ten-frames
export const COLORS = ["gold", "coral", "teal"];

// The groups' sizes for a problem the pad is for (learn.js tenFrameable): Infinity for "the rest"
// (a hidden addend).
export function groupsOf(p) {
  if (!p) return [];
  if (p.op === "Σ") return p.nums.slice(0, COLORS.length);
  if (p.op === "-") return [p.x];
  if (p.blank) return [p.blank === "x" ? p.y : p.x, Infinity];
  return [p.x, p.y];
}

export function fresh(groups) { return { groups: groups.slice(), counts: groups.map(() => 0) }; }
export const total = (s) => s.counts.reduce((a, b) => a + b, 0);
export function clear(s) { s.counts = s.groups.map(() => 0); return s; }

// The squares in order: each one's group (0 gold, 1 coral, 2 teal), or -1 when empty.
export function cells(s) {
  const out = [];
  s.counts.forEach((n, g) => { for (let i = 0; i < n; i++) out.push(g); });
  while (out.length < SQUARES) out.push(-1);
  return out.slice(0, SQUARES);
}

// The group the next counter goes to.
export function current(s) {
  const g = s.counts.findIndex((n, i) => n < s.groups[i]);
  return g < 0 ? s.counts.length - 1 : g;
}

// A tap on square i: fills the next square, or takes a counter of that color away. Returns what it
// did: "fill", "take" or "full" (no room left).
export function tap(s, i) {
  const c = cells(s)[i];
  if (c >= 0) { s.counts[c]--; return "take"; }
  if (total(s) >= SQUARES) return "full";
  s.counts[current(s)]++;
  return "fill";
}

// A square's accessible name: "Square 3 of the first frame, empty" or "…, gold counter".
export function squareLabel(s, i) {
  const c = cells(s)[i], frame = i < 10 ? "first" : "second";
  return `Square ${(i % 10) + 1} of the ${frame} frame, ${c < 0 ? "empty" : COLORS[c] + " counter"}`;
}
