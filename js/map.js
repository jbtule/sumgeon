// The map (the Numbernomicon → 🗺 Map): a just-for-fun cutaway of the earth under the Sumgeon's
// door. Each stratum is a place you go down through, level by level (WINGS order): the Cellar's
// brick vaults, the Hall's marble stories, the Mines' crystal caverns, the Tables Tower hanging
// upside down through the earth, and the Forge's glowing forge floors. Each depth is one level,
// with its six floors as steps down to the next (the rescue floor's cage, the boss floor's boss),
// and the shaft goes on, darker and darker, to the Legend's door at an estimated depth. Behind it
// all, a far layer of blurred rock moves slower than the levels (parallax, app.js mapTab).
//
// It reads only what's already saved per player (wings, the bestiary, the team, fact records, a
// run in progress) and changes nothing. mapLayout turns that into a description of the picture
// (pieces, states, what to tap and what its bubble says); pieceSvg, farSvg and mapSprite draw it as
// inline SVG in the house style (a dark outline, a color fill, a white sheen). No DOM: all of it
// runs in Node for scripts/map.test.mjs.
import { MON, svg, LOOKS, lookOf } from "./monsters.js";
import { WINGS, PATHS, bossAt, bossStage, isMega, learnedShare, legendDue, legendBeaten, legendProgress, legendAt, legendTrial, riftOf, nextMega, chapterOf, wingOf, OPEN_AT } from "./wings.js";
import { chaptersOf } from "./learn.js";
import { roster } from "./bestiary.js";

const DK = "#0c171c";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const r1 = (n) => Math.round(n * 10) / 10;
const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };

// Sizes, in the picture's units: every piece is W wide (the SVG scales to the page's width).
export const W = 360;
export const LEVEL_H = 150, PORTAL_H = 236, FOLD_H = 70, LEGEND_H = 170, ROCK_H = 84, PASS_H = 200;
// A portal: its header (the stratum's name sign) at the top, HEADER_BOTTOM tall, then the place's
// wall from HEAD_H, and the portal's opening from PORTAL_TOP, its keystone and Σ above that, with
// room so the header never covers them (portalGeom, tested).
export const HEADER_BOTTOM = 52, HEAD_H = 66, PORTAL_TOP = 100;
const TOWER_TOP_H = 112; // the Tower's crenellated top, hanging under its Legend door
const FLOOR_Y = 118; // where a level's floor slab starts
export const FLOORS = 6, RESCUE_FLOOR = 3; // a depth's floors (wings.js runFloors): 5 and the boss
// The far layer moves at this share of the scroll (app.js mapTab), so it's this much as tall.
export const PARALLAX = 0.4;
// The far layer is also a screen taller (in units; enough for an iPad's), so it covers its stratum
// from the moment it scrolls in at the bottom until it leaves at the top.
export const FAR_EXTRA = 1400;
// The Legend's door, estimated: at most this deep (unless the deepest is already further down).
export const LEGEND_CAP = 60;
// In Endless (the Legend beaten), how many unexplored depths show below the deepest, fading to black.
export const ENDLESS_AHEAD = 5;
// A run of cleared depths longer than this folds its middle into one piece.
export const FOLD_LONG = 24;
const MEGA_DEPTH = 5; // a depth where the mega boss is (wings.js MEGA_EVERY), for its drawing

/* ---------- the minimap ----------
   The whole map shrunk, for the strip down its side (app.js mapTab): each stratum a band, and its
   marks: "you are here" in each open stratum (current: the one you play), a crown at each mega
   boss's depth, and a dot at each Legend's door. In units from the top of the earth (earthSvg, the
   first band, thin and brown); app.js adds the surface on top. */
export function minimapOf(strata, earth = EARTH_H) {
  const bands = [{ id: "earth", name: "Earth", y: 0, h: earth, open: true }], marks = [];
  let y = earth;
  for (const S of strata) {
    bands.push({ id: S.id, name: S.name, y, h: S.h, open: S.open });
    for (const P of S.pieces) {
      const mid = y + P.y + P.h / 2;
      if (P.kind === "level" && P.state === "here") marks.push({ kind: "here", id: S.id, y: mid, current: S.current });
      if ((P.kind === "level" && P.stage === 3) || (P.kind === "fold" && P.megas)) marks.push({ kind: "mega", id: S.id, y: mid });
      // A Legend's door (not one beaten: it's gone), or the Legendary Rift where it was beaten.
      if (P.kind === "legend" && S.legend.state !== "beaten") marks.push({ kind: "legend", id: S.id, y: y + P.y + 60, state: S.legend.state });
      if (P.kind === "level" && P.rift) marks.push({ kind: "legend", id: S.id, y: mid, state: "beaten" });
    }
    y += S.h;
  }
  return { h: y, bands, marks };
}

const GRADE_OF = { kinder: "Kindergarten", first: "Grade 1", second: "Grade 2", third: "Grade 3", fourth: "Grades 4 and 5" };
export const gradeOf = (w) => GRADE_OF[w.band] || "";

/* ---------- the Legend's depth ----------
   Where the Legend's door goes. Beaten: at the deepest depth reached (the depth it was beaten at
   isn't saved; endless runs go on from there). Open: at the depth it waits at (wings.js legendAt:
   the next mega depth once it's ready, or the end of a trial), `at`. Otherwise an
   estimate from the pace so far: the player went `deepest` depths while mastering `share` of the
   way (wings.js legendProgress: the stratum's priority facts weighted by box), so the rest of the
   way is about (1 − share) × deepest / share more depths. A pace from a depth or two means nothing
   (a 3rd grader who knows the tables, at depth 1 of the Tower, would see the door at 6), so until
   TRUST_DEPTH that's blended with a typical pace: the Legend at about LEGEND_TYPICAL, so (1 −
   share) × LEGEND_TYPICAL more depths; the player's own pace counts in fully from TRUST_DEPTH.
   The Legend only comes at a mega depth (wings.js nextMega: the next one from the deepest once it's
   ready), so the estimate is rounded up to one: the next mega depth from the deepest at the least,
   LEGEND_CAP at the most, and it moves in steps of MEGA_EVERY. (Until 2026-11-29 it was at least 5
   below the deepest, so while the Legend wasn't ready every depth cleared pushed the door one
   deeper, a door running away; with the Legend a few facts off, it said 24 at depth 19, where the
   Legend would come at 20.) A share near 0 (under 2%) counts as 2%. (The balance sim doesn't play to the Legend; a stratum's chapters open a mega boss every 5
   depths, 2 to 3 chapters a stratum, and mastering every priority fact takes well past that.) */
export const LEGEND_TYPICAL = 30, TRUST_DEPTH = 8;
export function legendEstimate({ deepest, share, state, at }) {
  const d = Math.max(1, Math.floor(Number(deepest)) || 1);
  if (state === "open" && at) return { at: Math.max(d, Math.floor(at)), estimate: false };
  if (state === "beaten" || state === "open") return { at: d, estimate: false };
  const p = Math.min(1, Math.max(0.02, Number(share) || 0));
  const own = d + (1 - p) * d / p, typical = d + (1 - p) * LEGEND_TYPICAL, trust = Math.min(1, (d - 1) / (TRUST_DEPTH - 1));
  // (Rounded to the nearest depth first: a sliver of a depth still to go is this one.)
  const est = Math.round(trust * own + (1 - trust) * typical), first = nextMega(d);
  return { at: Math.max(first, Math.min(Math.max(LEGEND_CAP, first), nextMega(est))), estimate: true };
}

// The depths a stratum's shaft shows, top to bottom: every depth to the last one, except that a run
// of cleared depths longer than FOLD_LONG keeps its first 3 and last 5 and folds the middle. keep:
// a depth never folded (the Legendary Rift's), which splits the fold around it.
// [{ kind: "level", n } | { kind: "fold", from, to }]
export function shaftDepths(deepest, last, keep) {
  const d = Math.max(1, deepest | 0), end = Math.max(d, last | 0);
  if (d - 1 <= FOLD_LONG) return range(1, end).map((n) => ({ kind: "level", n }));
  const lo = 4, hi = d - 6, mid = [];
  const fold = (a, b) => (b < a ? [] : a === b ? [{ kind: "level", n: a }] : [{ kind: "fold", from: a, to: b }]);
  if (keep >= lo && keep <= hi) mid.push(...fold(lo, keep - 1), { kind: "level", n: keep }, ...fold(keep + 1, hi));
  else mid.push(...fold(lo, hi));
  return range(1, 3).map((n) => ({ kind: "level", n })).concat(mid, range(d - 5, end).map((n) => ({ kind: "level", n })));
}

// The boss at a depth, in words: "The Centipede", or "The Megapede, the mega boss 👑" every 5th.
// (The map only draws the mega boss, so it only names that form.)
function bossWords(wing, n) {
  return isMega(n) ? `${bossAt(wing, n).n}, the mega boss 👑` : bossAt(wing, 1).n;
}
const STATE_WORD = { done: "cleared ✓", now: "you're on it", plain: "not yet", dark: "not explored yet" };

/* ---------- the layout ---------- */
// data: { progress (saved wings), recs (fact records), open (open strata ids), current (the
// stratum played), seen (the bestiary), rescue (a hero is still cursed: the rescue floor holds
// one), run ({ wing, depth, floor }: a run in progress, the floor it's on, 0-based) }.
// Returns a stratum each, WINGS order: { id, name, grade, open, current, chapter, chapters, share,
// deepest, legend, pieces, h, label }. A piece: { kind: "portal" | "level" | "fold" | "legend" |
// "rock", h, y (from the stratum's top), hits, ... }. hits: { kind, x, y, w, h, label, text } in the
// piece's own units (W wide, h tall).
export function mapLayout({ progress = {}, recs = {}, open = [], current = null, seen = {}, rescue = true, run = null } = {}) {
  const byWing = {};
  for (const { wing, m } of roster()) if (!m.boss) (byWing[wing.id] = byWing[wing.id] || []).push({ n: m.n, met: !!seen[m.n] });
  // A stratum with few monsters of its own (the Parenthesis Pyramid has only Parenthesaurus; the
  // rest are visitors) scatters its visitors too, so the same one isn't on every other level.
  for (const w of WINGS) {
    const own = byWing[w.id] || [];
    if (own.length < 3) byWing[w.id] = [...own, ...w.pool.filter((n) => !own.some((o) => o.n === n)).map((n) => ({ n, met: !!seen[n] }))];
  }
  return WINGS.map((w, i) => stratum(w, { progress, recs, open, current, rescue, run, monsters: byWing[w.id] || [], next: WINGS[i + 1] }));
}

function stratum(w, { progress, recs, open, current, rescue, run, monsters, next }) {
  // Under each stratum but the last, a passage down through the rock that turns from its
  // material to the next one's (passSvg).
  const pass = next ? [{ kind: "pass", h: PASS_H, from: w.id, to: next.id, hits: [] }] : [];
  const p = progress[w.id] || {}, isOpen = open.includes(w.id), chapters = chaptersOf(PATHS[w.id]);
  const share = learnedShare(w, recs), chapter = chapterOf(w, progress), grade = gradeOf(w);
  const S = { id: w.id, name: w.name, grade, open: isOpen, current: w.id === current, chapter, chapters, share, monsters: [] };
  const pieces = [];
  if (!isOpen) {
    const prev = w.after ? wingOf(w.after) : null;
    const text = `🔒 ${w.name} · ${grade}${prev ? ` · Opens after ${prev.name}: beat ${prev.boss} and learn ${Math.round(OPEN_AT * 100)}% there.` : ""}`;
    S.lock = prev ? { after: prev.name, boss: prev.boss } : null;
    S.label = text;
    pieces.push({ kind: "portal", h: PORTAL_H, open: false, hits: [portalHit(text, `${w.name}: locked`)] });
    pieces.push({ kind: "rock", h: ROCK_H, hits: [] }, ...pass);
    return place(S, pieces);
  }
  const deepest = Math.max(1, p.depth || 1), dstars = p.depthStars || {}, max = (w.floors.length + 1) * 3;
  const beaten = legendBeaten(w, progress), due = !beaten && legendDue(w, progress, recs);
  const lshare = legendProgress(w, recs), state = beaten ? "beaten" : due ? "open" : "locked";
  const est = legendEstimate({ deepest, share: lshare, state, at: due ? legendAt(w, progress, recs) : null });
  const legend = Object.assign({ state, share: lshare, boss: bossAt(w, 1, true).n, trial: due ? legendTrial(w, progress, recs) : null }, est);
  // Levels down to the depth above the door (an estimate, or where it waits), or the deepest
  // (beaten, or waiting there).
  // Endless (its Legend beaten): no door at the bottom any more, just ENDLESS_AHEAD unexplored
  // depths below the deepest, fading to black; the Legend stands at its rift.
  const last = beaten ? deepest + ENDLESS_AHEAD : Math.max(deepest, est.at - 1);
  const chap = `Chapter ${chapter} of ${chapters}`, learned = `${Math.round(share * 100)}% learned`;
  S.label = `${w.name} · ${grade} · ${chap} · ${learned}`;
  S.deepest = deepest; S.legend = legend;
  pieces.push({ kind: "portal", h: PORTAL_H, open: true, golden: beaten, hits: [portalHit(S.label, `${w.name}: ${grade}, ${chap}, ${learned}`)] });
  const onRun = run && run.wing === w.id ? run : null;
  // The Legendary Rift (wings.js riftOf): the depth the Legend was beaten at.
  const rift = beaten ? riftOf(w, progress) : null;
  for (const r of shaftDepths(deepest, last, rift ? rift.depth : 0)) {
    if (r.kind === "fold") {
      const ns = range(r.from, r.to), stars = ns.reduce((t, n) => t + (dstars[n] || 0), 0), megas = ns.filter(isMega).length;
      const text = `Depths ${r.from}–${r.to}: all cleared${stars ? ` · ★ ${stars}` : ""}${megas ? ` · 👑 × ${megas}` : ""}`;
      pieces.push(Object.assign(r, { h: FOLD_H, stars, megas, hits: [{ kind: "fold", x: 100, y: 8, w: 160, h: 54, label: text, text }] }));
      continue;
    }
    const n = r.n, st = n < deepest ? "done" : n === deepest ? "here" : "dark", right = n % 2 === 1;
    const floors = range(1, FLOORS).map((i) => ({
      i, kind: i === FLOORS ? "boss" : i === RESCUE_FLOOR && rescue ? "rescue" : "floor",
      state: st === "done" ? "done" : st === "dark" ? "dark" : onRun && onRun.depth === n ? (i - 1 < onRun.floor ? "done" : i - 1 === onRun.floor ? "now" : "plain") : "plain"
    }));
    const lv = { kind: "level", n, h: LEVEL_H, state: st, right, stars: dstars[n] || 0, max, stage: bossStage(n), boss: bossWords(w, n), floors,
      dark: depthDarkness(n, deepest, last) };
    const what = st === "here" ? `You are here${lv.stars ? ` · ★ ${lv.stars} of ${max}` : ""}` : st === "dark" ? "Not explored yet" : `★ ${lv.stars} of ${max}`;
    const text = `Depth ${n}: ${what} · Boss: ${lv.boss}`;
    lv.hits = [Object.assign(levelBox(w.id, lv, "door"), { kind: "depth", n, label: text, text })];
    if (rift && rift.depth === n) {
      lv.rift = true;
      const rt = `🌀 The Legendary Rift: ${legend.boss} was beaten here. ${rift.best ? `Best: ${rift.best.r} of ${rift.best.n}. ` : ""}Take its test again from the start screen.`;
      lv.hits.push(Object.assign(riftBox(w.id, lv), { kind: "rift", n, label: rt, text: rt }));
    }
    for (const f of floors) {
      const kind = f.kind === "boss" ? `the boss, ${lv.boss}` : f.kind === "rescue" ? "the rescue floor 🔑" : `floor ${f.i} of ${FLOORS}`;
      const t = `Depth ${n} · ${f.kind === "floor" ? kind : `Floor ${f.i}: ${kind}`} · ${STATE_WORD[f.state]}`;
      lv.hits.push(Object.assign(stepBox(w.id, lv, f.i - 1), { kind: "floor", n, i: f.i, label: t, text: t }));
    }
    pieces.push(lv);
  }
  const ltext = state === "beaten" ? `🌟 ${legend.boss} beaten! A legend!`
    : state === "open" ? (legend.trial ? `🌟 ${legend.boss} waits at depth ${legend.at}. Trial: ${legend.trial.done} of ${legend.trial.of} depths.` : `🌟 A legend awaits: ${legend.boss}, at depth ${legend.at}!`)
    : `🌟 The Legend waits far below. Master the ★ steps to reach it.`;
  const lh = LEGEND_H + (w.id === "tower" ? TOWER_TOP_H : 0);
  // Beaten: no door; the Tower still ends in its hanging top (drawn by the same piece, doorless).
  if (!beaten) pieces.push({ kind: "legend", h: lh, hits: [{ kind: "legend", x: W / 2 - 44, y: 14, w: 88, h: 110, label: ltext, text: ltext }] });
  else if (w.id === "tower") pieces.push({ kind: "legend", h: lh, endless: true, hits: [] });
  scatter(w.id, pieces.filter((x) => x.kind === "level"), monsters);
  pieces.push(...pass);
  S.monsters = monsters;
  return place(S, pieces);
}

/* ---------- the monsters, scattered ----------
   The stratum's own monsters (roster, bosses aside) turn up here and there along its levels: about
   one level in two or three (SCATTER_P, and never two levels in a row), never the same monster
   twice running, each in a look (monsters.js LOOKS; depth 1 has the originals, as in the game), in
   one of the level's spots (by the door, mid-floor, under the stairs, on a ledge…), a size and a
   facing. Unmet monsters are a "?" now and then, rarer. A seeded random from the stratum and the
   depth, so it's the same each visit. lv.figure: { n, met, look, spot, size, flip }. */
export const SCATTER_P = 0.6, UNMET_SHARE = 0.15;
export function seeded(key) {
  let h = 2166136261;
  for (const ch of String(key)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The spots a figure can stand in, by stratum (stairs-right units: x, feet y, size; resolved in
// figures). busy: not on the level you're on or a mega boss's level (the captain and the mega boss
// are in the middle); here: not on the level you're on; mega: not on a mega boss's.
export const SPOTS = {
  cellar: [{ id: "under", x: 232, y: FLOOR_Y, s: 42 }, { id: "mid", x: 160, y: FLOOR_Y, s: 46, busy: true }, { id: "door", x: 124, y: FLOOR_Y, s: 34, here: true }],
  hall: [{ id: "under", x: 232, y: FLOOR_Y, s: 42 }, { id: "mid", x: 160, y: FLOOR_Y, s: 46, busy: true }, { id: "door", x: 124, y: FLOOR_Y, s: 34, here: true }],
  forge: [{ id: "under", x: 232, y: FLOOR_Y, s: 42 }, { id: "mid", x: 160, y: FLOOR_Y, s: 46, busy: true }, { id: "door", x: 124, y: FLOOR_Y, s: 34, here: true }],
  pyramid: [{ id: "under", x: 232, y: FLOOR_Y, s: 42 }, { id: "mid", x: 160, y: FLOOR_Y, s: 46, busy: true }, { id: "door", x: 124, y: FLOOR_Y, s: 34, here: true }],
  mines: [{ id: "ledge", x: 296, y: 58, s: 42 }, { id: "ledgeMid", x: 168, y: 58, s: 30, busy: true }, { id: "door", x: 124, y: 108, s: 32, here: true }],
  tower: [{ id: "ledgeR", y: 104, s: 34, mega: true }, { id: "ledgeRHigh", y: 62, s: 30, mega: true }, { id: "ledgeL", y: 104, s: 34, here: true }, { id: "ledgeLHigh", y: 60, s: 28, here: true }]
};
function scatter(id, levels, monsters) {
  const met = monsters.filter((m) => m.met), unmet = monsters.filter((m) => !m.met);
  let last = null, gap = 2;
  for (const lv of levels) {
    const rnd = seeded(`${id}:${lv.n}`);
    gap++;
    if (gap < 2 || rnd() > SCATTER_P) continue;
    const pickUnmet = unmet.length && (!met.length ? rnd() < 0.4 : rnd() < UNMET_SHARE);
    const from = (pickUnmet ? unmet : met).filter((m) => m.n !== last);
    if (!from.length) continue;
    const m = from[Math.floor(rnd() * from.length)];
    const big = lv.stage === 3 || lv.rift; // the mega boss, or the Legendary Rift, in the middle
    const spots = SPOTS[id].filter((s) => !(s.busy && (lv.state === "here" || big)) && !(s.here && lv.state === "here") && !(s.mega && big));
    const spot = spots[Math.floor(rnd() * spots.length)];
    if (!spot) continue;
    const looks = (LOOKS[m.n] || []).length;
    const look = m.met && lv.n > 1 && looks ? Math.floor(rnd() * (looks + 1)) : 0;
    lv.figure = { n: m.n, met: m.met, look, spot: spot.id, size: Math.round(spot.s * (0.85 + rnd() * 0.3)), flip: rnd() < 0.5 };
    last = m.n; gap = 0;
  }
}
function portalHit(text, label) { return { kind: "stratum", x: W / 2 - 80, y: 8, w: 160, h: PORTAL_H - 16, label, text }; }
// Stacks the pieces (y from the stratum's top) and, for the Tower, its taper: the body is widest
// at the top (its base holds the ceiling) and narrows going down (hw: half its width at each
// piece's top and bottom).
function place(S, pieces) {
  let y = 0;
  for (const p of pieces) { p.y = y; y += p.h; }
  S.h = y; S.pieces = pieces;
  if (S.id === "tower" && S.open) {
    const body = pieces.filter((p) => p.kind === "level" || p.kind === "fold"), n = body.length;
    body.forEach((p, k) => { p.hwTop = r1(TOWER_HW[0] - (TOWER_HW[0] - TOWER_HW[1]) * k / n); p.hwBot = r1(TOWER_HW[0] - (TOWER_HW[0] - TOWER_HW[1]) * (k + 1) / n); });
  }
  return S;
}
const TOWER_HW = [118, 80];

// Where a level's door and its floors' steps are, in the level's units (the stairs on the right on
// odd depths, mirrored on even ones, so the way down zigzags).
const mx = (lv, x) => (lv.right ? x : W - x);
// The Legendary Rift's tap target, where figures draws it (the mega boss's place).
function riftBox(id, lv) {
  const x = id === "tower" ? mx(lv, 180 + Math.min(lv.hwTop || 118, lv.hwBot || 80) + 34) : mx(lv, 176), y = id === "tower" ? 62 : FLOOR_Y + 6;
  return { x: x - 32, y: y - 64, w: 64, h: 64 };
}
function levelBox(id, lv, what) {
  if (id === "tower") return { x: mx(lv, 141) - 30, y: 20, w: 60, h: 90 };
  return { x: mx(lv, 64) - 44, y: 26, w: 88, h: 88 };
}
// A floor's step: its marker sits on top (cx, cy); its tap target around it.
export function stepAt(id, lv, k) {
  if (id === "tower") return { cx: mx(lv, k % 2 ? 236 : 216), cy: 22 + k * 15 };
  // The Mines' floors are stops along the cart track, running down the cavern floor to the way down.
  if (id === "mines") return { cx: mx(lv, 136 + k * 32), cy: 96 + k * 2 };
  return { cx: mx(lv, 217 + k * 24), cy: 20 + k * 18 };
}
function stepBox(id, lv, k) {
  const s = stepAt(id, lv, k), w = id === "tower" ? 22 : 26, h = id === "tower" ? 16 : 22;
  return { x: r1(s.cx - w / 2), y: r1(s.cy - h / 2), w, h };
}

/* ---------- drawing ---------- */
// House style: a dark outline under a fill, with a white sheen over it (monsters.js solid, at this
// picture's smaller scale).
const ink = (shape, fill, sw = 2, sheen = true) => `<g fill="${DK}" stroke="${DK}" stroke-width="${sw * 2}" stroke-linejoin="round">${shape}</g><g fill="${fill}">${shape}</g>${sheen ? `<g fill="url(#msh)">${shape}</g>` : ""}`;
const stroke = (shape, color, w) => `<g fill="none" stroke="${DK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round">${shape}</g><g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`;
const text = (x, y, t, size, fill, extra = "") => `<text x="${r1(x)}" y="${r1(y)}" font-family="Bungee, sans-serif" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${esc(t)}</text>`;
const halo = `stroke="${DK}" stroke-width="3" paint-order="stroke"`;
// A drawing from the sprite (mapSprite): a monster, a boss form or the captain, s across, its
// middle at x and its feet at y.
const use = (id, x, y, s, sil) => `<use href="#${id}" x="${r1(x - s / 2)}" y="${r1(y - s)}" width="${s}" height="${s}"${sil ? ' filter="url(#msil)"' : ""}/>`;
export const monId = (n) => "map-mon-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const bossId = (wingId, stage) => `map-boss-${wingId}-${stage}`;

// Props, each standing at (x, y).
const barrel = (x, y) => ink(`<rect x="${x - 12}" y="${y - 30}" width="24" height="30" rx="8"/>`, "#8b5a33")
  + `<path d="M${x - 12} ${y - 22} H${x + 12} M${x - 12} ${y - 8} H${x + 12}" stroke="${DK}" stroke-width="2.5"/>`;
const crate = (x, y, s) => ink(`<rect x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}" rx="2"/>`, "#b3803f")
  + `<path d="M${x - s / 2 + 3} ${y - s + 3} L${x + s / 2 - 3} ${y - 3} M${x + s / 2 - 3} ${y - s + 3} L${x - s / 2 + 3} ${y - 3}" stroke="${DK}" stroke-width="2"/>`;
const cobweb = (x, y, s, flip) => { const d = flip ? -1 : 1; return `<path d="M${x} ${y} l${d * s} 0 M${x} ${y} l0 ${s} M${x} ${y} l${d * s * 0.8} ${s * 0.8} M${x + d * s * 0.5} ${y} q${d * s * 0.1} ${s * 0.35} ${-d * s * 0.5} ${s * 0.5} M${x + d * s * 0.85} ${y} q${-d * s * 0.05} ${s * 0.7} ${-d * s * 0.85} ${s * 0.85}" stroke="#e8e4da" stroke-width="1" fill="none" opacity=".45"/>`; };
const scale = (x, y) => stroke(`<path d="M${x} ${y} V${y - 38} M${x - 22} ${y - 34} H${x + 22} M${x - 22} ${y - 34} L${x - 29} ${y - 18} M${x - 22} ${y - 34} L${x - 15} ${y - 18} M${x + 22} ${y - 34} L${x + 15} ${y - 18} M${x + 22} ${y - 34} L${x + 29} ${y - 18}"/>`, "#ffc93c", 2)
  + ink(`<path d="M${x - 31} ${y - 18} H${x - 13} A9 6 0 0 1 ${x - 31} ${y - 18}Z M${x + 13} ${y - 18} H${x + 31} A9 6 0 0 1 ${x + 13} ${y - 18}Z"/><rect x="${x - 11}" y="${y - 4}" width="22" height="5" rx="2"/><circle cx="${x}" cy="${y - 40}" r="3.5"/>`, "#ffc93c", 1.5);
const column = (x, y0, y1, w = 14) => ink(`<rect x="${x - w / 2}" y="${y0 + 8}" width="${w}" height="${y1 - y0 - 16}"/>`, "#dfe3ee", 1.5)
  + ink(`<rect x="${x - w / 2 - 5}" y="${y0}" width="${w + 10}" height="9" rx="2"/><rect x="${x - w / 2 - 5}" y="${y1 - 9}" width="${w + 10}" height="9" rx="2"/>`, "#eef1f8", 1.5)
  + `<path d="M${x - w / 6} ${y0 + 11} V${y1 - 11} M${x + w / 6} ${y0 + 11} V${y1 - 11}" stroke="#aab1c4" stroke-width="1.2"/>`;
const crystal = (x, y, s, c, down) => { const k = down ? -1 : 1; return ink(`<path d="M${x} ${y} L${x - 5 * s} ${y - k * 12 * s} L${x} ${y - k * 24 * s} L${x + 5 * s} ${y - k * 12 * s}Z M${x - 6 * s} ${y} L${x - 13 * s} ${y - k * 8 * s} L${x - 9 * s} ${y - k * 15 * s} L${x - 3 * s} ${y - k * 6 * s}Z M${x + 6 * s} ${y} L${x + 13 * s} ${y - k * 9 * s} L${x + 10 * s} ${y - k * 17 * s} L${x + 3 * s} ${y - k * 7 * s}Z"/>`, c, 1.2); };
const lamp = (x, y) => `<path d="M${x} ${y - 10} V${y}" stroke="${DK}" stroke-width="2"/>` + ink(`<rect x="${x - 5}" y="${y}" width="10" height="13" rx="3"/>`, "#ffc93c", 1.2) + `<circle cx="${x}" cy="${y + 7}" r="16" fill="#ffc93c" opacity=".14"/>`;
const anvil = (x, y) => ink(`<path d="M${x - 24} ${y - 24} H${x + 16} Q${x + 27} ${y - 24} ${x + 31} ${y - 18} H${x + 11} V${y - 13} H${x + 5} L${x + 11} ${y - 4} H${x + 15} V${y} H${x - 15} V${y - 4} H${x - 11} L${x - 5} ${y - 13} H${x - 11} V${y - 17} Q${x - 20} ${y - 19} ${x - 24} ${y - 24}Z"/>`, "#5b6266");
// A chain hanging straight down from y0 to y1 (only where nobody stands: the portal and the sealed
// rock), and a chain draped along a ceiling from a pulley at x0 to a hook at x1, sagging to sag
// below y.
// The Parenthesis Pyramid's (5th grade, DESIGN.md §4.7; not in WINGS yet, so drawn only by the
// gallery's preview until it joins): math glyphs carved as hieroglyphs, a torch in its bracket, a
// canopic jar, an obelisk. SAND, the sandstone; TEAL, the paint on its lintels.
const SAND = "#c9a46a", SAND2 = "#a9824a", SAND_DK = "#6e5030", TEAL = "#1f9e95";
const GLYPHS = [
  (x, y) => `M${x + 3} ${y - 7} Q${x - 2} ${y} ${x + 3} ${y + 7} M${x + 9} ${y - 7} Q${x + 14} ${y} ${x + 9} ${y + 7}`, // ( )
  (x, y) => `M${x} ${y + 3} L${x + 6} ${y - 6} L${x + 12} ${y + 3}`, // ^
  (x, y) => `M${x + 1} ${y - 3} Q${x + 1} ${y - 8} ${x + 5} ${y - 8} Q${x + 9} ${y - 8} ${x + 8} ${y - 4} L${x + 1} ${y + 2} H${x + 9} M${x} ${y + 7} H${x + 12}`, // ²
  (x, y) => `M${x + 6} ${y - 8} V${y + 2} M${x + 6} ${y + 6} V${y + 7}`, // !
  (x, y) => `M${x + 1} ${y - 6} L${x + 11} ${y + 6} M${x + 11} ${y - 6} L${x + 1} ${y + 6}`, // ×
  (x, y) => `M${x} ${y} H${x + 12} M${x + 6} ${y - 6} V${y - 5} M${x + 6} ${y + 5} V${y + 6}`, // ÷
  (x, y) => `M${x + 6} ${y - 8} V${y + 8} M${x - 1} ${y - 4} H${x + 13} M${x + 2} ${y + 8} H${x + 10}` // an ankh-ish +, a ten's mark
];
// A frieze of glyphs from x0 to x1, carved (a dark groove under a light edge), seeded by n.
const frieze = (x0, x1, y, n, op = 0.55) => {
  let d = "";
  for (let x = x0, k = 0; x < x1 - 12; x += 20, k++) d += GLYPHS[(n * 3 + k * 5) % GLYPHS.length](x, y);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"><path d="${d}" stroke="#2a1d10" stroke-width="3.2" transform="translate(.8 1)"/><path d="${d}" stroke="#e8cf9a" stroke-width="1.6"/></g>`;
};
const torch = (x, y) => ink(`<path d="M${x - 4} ${y} H${x + 4} L${x + 2} ${y + 14} H${x - 2}Z"/>`, "#7a5a36", 1.2)
  + `<circle cx="${x}" cy="${y - 6}" r="20" fill="#ffb347" opacity=".14"/>` + ink(`<path d="M${x} ${y - 16} Q${x + 7} ${y - 6} ${x + 4} ${y} H${x - 4} Q${x - 7} ${y - 7} ${x} ${y - 16}Z"/>`, "#ffb347", 1, false)
  + `<path d="M${x} ${y - 10} Q${x + 3} ${y - 4} ${x + 1} ${y} H${x - 1} Q${x - 3} ${y - 4} ${x} ${y - 10}Z" fill="#fff2b8"/>`;
const jar = (x, y, s = 1, lid = TEAL) => ink(`<path d="M${x - 8 * s} ${y - 22 * s} Q${x - 13 * s} ${y - 10 * s} ${x - 7 * s} ${y} H${x + 7 * s} Q${x + 13 * s} ${y - 10 * s} ${x + 8 * s} ${y - 22 * s}Z"/>`, SAND, 1.2)
  + ink(`<path d="M${x - 8 * s} ${y - 22 * s} Q${x} ${y - 32 * s} ${x + 8 * s} ${y - 22 * s}Z"/>`, lid, 1.2) + `<path d="M${x - 9 * s} ${y - 13 * s} H${x + 9 * s}" stroke="${TEAL}" stroke-width="${2 * s}"/>`;
const obelisk = (x, y, h) => ink(`<path d="M${x - 9} ${y} L${x - 6} ${y - h + 10} L${x} ${y - h} L${x + 6} ${y - h + 10} L${x + 9} ${y}Z"/>`, SAND, 1.4)
  + `<path d="M${x - 6} ${y - h + 10} L${x} ${y - h} L${x + 6} ${y - h + 10}Z" fill="#ffd23f" opacity=".85"/>` + `<g transform="translate(${x - 6} 0)">${frieze(0, 14, y - h * 0.55, 1, 0.6)}${frieze(0, 14, y - h * 0.3, 4, 0.6)}</g>`;
const chain = (x, y0, y1) => { let s = ""; for (let y = y0, k = 0; y < y1; y += 10, k++) s += `<ellipse class="map-chain" cx="${x}" cy="${y + 5}" rx="${k % 2 ? 1.8 : 3.6}" ry="5.5" fill="none" stroke="#8a8f94" stroke-width="2.2"/>`; return s; };
const drapedChain = (x0, x1, y, sag) => {
  const d = `M${x0} ${y} Q${(x0 + x1) / 2} ${y + 2 * sag} ${x1} ${y}`;
  return `<g class="map-drape" fill="none"><path d="${d}" stroke="${DK}" stroke-width="5"/><path d="${d}" stroke="#8a8f94" stroke-width="3" stroke-dasharray="5 2"/></g>`
    + ink(`<circle cx="${x0}" cy="${y}" r="6"/>`, "#5b6266", 1.2) + `<circle cx="${x0}" cy="${y}" r="1.8" fill="${DK}"/>` + `<path d="M${x1} ${y - 4} v6 a3 3 0 0 1 -5 2" stroke="${DK}" stroke-width="2.5" fill="none"/>`;
};
// A padlock in shadow (the locked Legend door): muted, its keyhole faintly glowing.
const mutedLock = (x, y) => `<path d="M${x - 7} ${y} V${y - 7} A7 7 0 0 1 ${x + 7} ${y - 7} V${y}" fill="none" stroke="#3a4044" stroke-width="2.6"/>`
  + `<rect x="${x - 11}" y="${y - 1}" width="22" height="17" rx="3" fill="#4a3f26" stroke="${DK}" stroke-width="1.5"/><circle cx="${x}" cy="${y + 6}" r="2.4" fill="#ffb347" opacity=".55"/>`;
const padlock = (x, y, s = 1) => stroke(`<path d="M${x - 9 * s} ${y} V${y - 9 * s} A${9 * s} ${9 * s} 0 0 1 ${x + 9 * s} ${y - 9 * s} V${y}"/>`, "#b9c4c7", 3 * s)
  + ink(`<rect x="${x - 14 * s}" y="${y - 2 * s}" width="${28 * s}" height="${22 * s}" rx="${4 * s}"/>`, "#ffc93c", 2) + `<circle cx="${x}" cy="${y + 8 * s}" r="${3 * s}" fill="${DK}"/>`;
const cage = (x, y) => ink(`<rect x="${x - 7}" y="${y - 14}" width="14" height="14" rx="2"/>`, "#3d2a4f", 1.2, false)
  + `<path d="M${x - 3.5} ${y - 14} V${y} M${x} ${y - 14} V${y} M${x + 3.5} ${y - 14} V${y}" stroke="#c38bff" stroke-width="1.4"/><path d="M${x - 8} ${y - 14} Q${x} ${y - 21} ${x + 8} ${y - 14}" stroke="${DK}" stroke-width="2" fill="none"/>`;
const cart = (x, y) => ink(`<path d="M${x - 15} ${y - 18} H${x + 15} L${x + 11} ${y - 4} H${x - 11}Z"/>`, "#7a8288")
  + crystal(x - 3, y - 18, 0.45, "#e0457b") + `<circle cx="${x - 7}" cy="${y - 2}" r="4" fill="#3a3f44" stroke="${DK}" stroke-width="2"/><circle cx="${x + 7}" cy="${y - 2}" r="4" fill="#3a3f44" stroke="${DK}" stroke-width="2"/>`;

// Each stratum's look: its rooms' frames, the lit color of a cleared room, its interiors and slabs.
const LOOK = {
  cellar: { frame: "#9a5236", lit: "#ffd98a", inside: "#2a1913", slab: "#6d3b27", slab2: "#8a4b33" },
  hall: { frame: "#cfd6e6", lit: "#ffe7a3", inside: "#1f2840", slab: "#c4cbdc", slab2: "#eef1f8" },
  mines: { frame: "#8a5a2b", lit: "#ffd98a", inside: "#0d0f24", slab: "#2a2d55", slab2: "#3a3f74" },
  tower: { frame: "#7f8d90", lit: "#ffdf8f", inside: "#0b1012", slab: "#6f7c7f", slab2: "#8c999b" },
  forge: { frame: "#4f4542", lit: "#ffc070", inside: "#1e0f0b", slab: "#3b3634", slab2: "#55504c" },
  pyramid: { frame: SAND, lit: "#ffe2a0", inside: "#1c140c", slab: SAND2, slab2: SAND }
};
const ROOM = { done: null, here: "#ff5a4e", dark: "#1a2226" };
// How lit an unexplored depth's number is, from its level's darkness (0.22 just below the deepest,
// up to 0.62): low contrast, fading with the floors.
export const numberGlow = (dark) => Math.round(Math.max(0.08, Math.min(0.5, 0.56 - dark * 0.5)) * 100) / 100;
// The descent into darkness below the deepest depth reached: how dark an unexplored level is (the
// overlay over its walls, props, steps and figures), from DARK_MIN on the first one below to
// DARK_MAX on the last one above the Legend's door, steadily (t ** DARK_CURVE: in even steps). It
// depends only on how far down the unexplored stretch it is (0 to 1), so a short shaft and a long
// one go just as dark by the door.
export const DARK_MIN = 0.14, DARK_MAX = 0.94, DARK_CURVE = 1;
export function depthDarkness(n, deepest, last) {
  if (!(n > deepest)) return 0;
  const t = Math.min(1, (n - deepest) / Math.max(1, last - deepest));
  return Math.round((DARK_MIN + (DARK_MAX - DARK_MIN) * t ** DARK_CURVE) * 1000) / 1000;
}

// A door or window shape, its middle at x, top at y: arched on top (most), arched at the bottom
// (the Tower's, upside down), square (a mine's timber frame).
function arch(x, y, w, h, down) {
  const l = x - w / 2, r = x + w / 2, b = y + h, a = w / 2;
  if (down) return `<path d="M${l} ${y} H${r} V${b - a} A${a} ${a} 0 0 1 ${l} ${b - a}Z"/>`;
  return `<path d="M${l} ${b} V${y + a} A${a} ${a} 0 0 1 ${r} ${y + a} V${b}Z"/>`;
}

// One level of a stratum (a depth): the place itself, the depth's door, its six floors as steps
// down to the next level, the bosses, monsters and captain, then the dark over it when unexplored.
function levelSvg(S, lv, art) {
  const id = S.id, L = LOOK[id], flip = lv.right ? "" : ` transform="matrix(-1 0 0 1 ${W} 0)"`;
  let place = "", over = "";
  // The place, drawn with the stairs on the right (mirrored on even depths).
  if (id === "tower") place += towerSlice(lv);
  else {
    const inside = INSIDE[id](lv);
    place += `<g fill="${L.inside}" opacity="${{ cellar: 0.72, hall: 0.6, mines: 0.68, forge: 0.72, pyramid: 0.78 }[id]}">${inside}</g>` + (id === "cellar" ? `<g fill="url(#mbricks)" opacity=".5">${inside}</g>` : id === "hall" ? `<g fill="url(#mmarble)" opacity=".3">${inside}</g>` : id === "pyramid" ? `<g fill="url(#mblocks)" opacity=".7">${inside}</g>` : "");
    place += DECOR[id](lv);
    over = inside;
  }
  // The depth's door (the room): lit when cleared, coral when you're here, dark below.
  const tower = id === "tower", dx = tower ? 141 : 64, dw = tower ? 54 : 78, dy = tower ? 22 : 30, dh = tower ? 84 : 80;
  const fill = lv.state === "done" ? L.lit : ROOM[lv.state];
  if (lv.state === "here") place += `<g fill="#ff5a4e" opacity=".35">${arch(dx, dy - 6, dw + 16, dh + 10, tower)}</g>`;
  if (!tower) place += id === "mines" ? ink(`<rect x="${dx - dw / 2 - 8}" y="${dy - 7}" width="9" height="${dh + 7}"/><rect x="${dx + dw / 2 - 1}" y="${dy - 7}" width="9" height="${dh + 7}"/><rect x="${dx - dw / 2 - 11}" y="${dy - 10}" width="${dw + 22}" height="9"/>`, "#b07a3e")
    : ink(arch(dx, dy - 5, dw + 10, dh + 5), L.frame);
  place += ink(arch(dx, dy, dw, dh, tower), fill, 1.5, false);
  if (lv.state !== "dark") place += `<g fill="url(#mglow)">${arch(dx, dy, dw, dh, tower)}</g>`;
  // The floors: six steps down to the next level (track ties in the Mines, a spiral stair seen
  // through a tall window in the Tower), each with its marker.
  place += STAIRS[id] ? STAIRS[id](lv) : stairs(lv, L);
  // The slab under the level, with the stairs' way down through it.
  if (!tower) place += SLAB[id](lv);
  let s = `<g${flip}>${place}</g>`;
  // Markers, figures and words, placed (not mirrored).
  s += floorMarks(S, lv);
  s += figures(S, lv, art);
  if (lv.dark) s += `<g fill="#03060a" opacity="${lv.dark}"${flip}>${tower ? towerBody(lv) : over + `<rect y="${FLOOR_Y}" width="${W}" height="${LEVEL_H - FLOOR_Y}"/>`}</g>`;
  // An unexplored depth's number is faintly lit: a dim warm grey near the dark, dimmer going down
  // with its floors (numberGlow).
  const nx = mx(lv, dx), num = lv.state === "done" ? DK : lv.state === "here" ? "#fff" : "#a89c88";
  s += text(nx, dy + (lv.state !== "dark" && lv.stars ? dh * 0.5 : dh * 0.58), String(lv.n), lv.n >= 100 ? 15 : 20, num, lv.state === "dark" ? `opacity="${numberGlow(lv.dark)}"` : "");
  if (lv.state !== "dark" && lv.stars) s += text(nx, dy + dh * 0.5 + 16, `★${lv.stars}`, 11, lv.state === "here" ? "#fff" : "#8a5a14");
  return s;
}

// Interiors, stairs on the right. The Cellar: a brick barrel vault; the Hall: a story of marble;
// the Mines: a cavern pocket, its edge a little different each depth; the Forge: a forge floor.
const wob = (n, k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const INSIDE = {
  cellar: () => `<path d="M6 ${FLOOR_Y} V44 Q6 4 52 4 H308 Q354 4 354 44 V${FLOOR_Y}Z"/>`,
  hall: () => `<rect x="0" y="0" width="${W}" height="${FLOOR_Y}"/>`,
  mines: (lv) => {
    const n = lv.n, j = (k, a) => r1((wob(n, k) - 0.5) * a);
    return `<path d="M${10 + j(1, 10)} ${FLOOR_Y} C${-2 + j(2, 8)} 80 ${6 + j(3, 10)} ${20 + j(4, 10)} ${60 + j(5, 16)} ${8 + j(6, 6)} C${130 + j(7, 20)} ${-4 + j(8, 6)} ${230 + j(9, 20)} ${2 + j(10, 8)} ${300 + j(11, 14)} ${8 + j(12, 6)} C${352 + j(13, 6)} ${18 + j(14, 10)} ${360 + j(15, 4)} 80 ${352 + j(16, 6)} ${FLOOR_Y}Z"/>`;
  },
  forge: () => `<path d="M0 ${FLOOR_Y} V10 H${W} V${FLOOR_Y}Z"/>`,
  // The Pyramid: a tomb passage under a corbelled ceiling, stepping in at each side.
  pyramid: () => `<path d="M0 ${FLOOR_Y} V34 H12 V22 H26 V10 H334 V22 H348 V34 H${W} V${FLOOR_Y}Z"/>`
};
// Each place's furnishings, stairs on the right; the middle (x 112–196) is left for the bosses and
// the captain when they're there.
const busy = (lv) => lv.state === "here" || lv.stage > 0;
const DECOR = {
  cellar: (lv) => {
    let s = `<path d="M30 44 Q30 18 56 16 M330 44 Q330 18 304 16" stroke="#8a4b33" stroke-width="5" fill="none" opacity=".7"/>` + cobweb(10, 8, 26, false) + cobweb(350, 8, 22, true);
    if (!busy(lv)) s += lv.n % 3 === 0 ? crate(140, FLOOR_Y, 26) + crate(168, FLOOR_Y, 22) + crate(154, FLOOR_Y - 22, 18) : barrel(138, FLOOR_Y) + barrel(164, FLOOR_Y) + (lv.n % 2 ? barrel(151, FLOOR_Y - 30) : "");
    return s + `<path d="M150 4 V14" stroke="${DK}" stroke-width="2"/>` + `<circle cx="150" cy="20" r="5" fill="#ffc93c" stroke="${DK}" stroke-width="2"/><circle cx="150" cy="20" r="18" fill="#ffc93c" opacity=".12"/>`;
  },
  hall: (lv) => {
    let s = column(8, 0, FLOOR_Y, 12) + column(120, 0, FLOOR_Y) + column(198, 0, FLOOR_Y) + column(352, 0, FLOOR_Y, 12);
    s += `<path d="M0 6 H${W}" stroke="#eef1f8" stroke-width="3" opacity=".4"/>`;
    if (!busy(lv)) s += scale(159, FLOOR_Y);
    return s + lamp(159, 10);
  },
  mines: (lv) => {
    const n = lv.n, c = ["#e0457b", "#b14bd6", "#8f5cff"];
    let s = crystal(40 + wob(n, 20) * 40, 10, 0.8, c[n % 3], true) + crystal(250 + wob(n, 21) * 60, 6, 0.7, c[(n + 1) % 3], true);
    s += `<path d="M${130 + wob(n, 22) * 30} 4 l6 18 l4 -10 l6 14" stroke="#e0457b" stroke-width="2" fill="none" opacity=".5"/>`;
    if (!busy(lv)) s += crystal(166, 6, 1, c[(n + 2) % 3], true);
    return s;
  },
  forge: (lv) => {
    // The chains are draped along the ceiling over a pulley, holding nothing up over anyone.
    let s = `<rect x="0" y="10" width="${W}" height="${FLOOR_Y - 10}" fill="url(#mheat)"/>` + drapedChain(112, 196, 12, 28);
    s += `<path d="M0 10 H${W}" stroke="${DK}" stroke-width="5"/><path d="M0 10 H${W}" stroke="#55504c" stroke-width="2.5"/>`;
    if (!busy(lv)) s += anvil(152, FLOOR_Y);
    return s;
  },
  // A frieze of math glyphs under the ceiling, a teal band, a torch by the door, and canopic jars
  // (or a sarcophagus lid propped up) in the middle.
  pyramid: (lv) => {
    let s = `<path d="M26 10 H334" stroke="${TEAL}" stroke-width="4" opacity=".75"/>` + frieze(30, 196, 22, lv.n);
    s += torch(110, 46);
    if (!busy(lv)) s += lv.n % 3 === 0 ? ink(`<path d="M140 ${FLOOR_Y} V56 Q154 44 168 56 V${FLOOR_Y}Z"/>`, SAND, 1.4) + `<path d="M146 62 Q154 54 162 62 M146 78 H162 M146 92 H162" stroke="${TEAL}" stroke-width="2.5" fill="none"/>`
      : jar(140, FLOOR_Y) + jar(166, FLOOR_Y, 0.85, "#c8901c") + (lv.n % 2 ? jar(153, FLOOR_Y - 30, 0.7) : "");
    return s;
  }
};
// The slab: the level's floor and the next one's ceiling, with the stairs' way down at the right.
const SLAB = {
  cellar: () => ink(`<path d="M0 ${FLOOR_Y} H300 V${LEVEL_H} H0Z M346 ${FLOOR_Y} H${W} V${LEVEL_H} H346Z"/>`, "#6d3b27", 1.5, false) + `<rect x="0" y="${FLOOR_Y}" width="300" height="${LEVEL_H - FLOOR_Y}" fill="url(#mbricks)" opacity=".7"/>`,
  hall: () => ink(`<path d="M0 ${FLOOR_Y} H300 V${LEVEL_H} H0Z M346 ${FLOOR_Y} H${W} V${LEVEL_H} H346Z"/>`, "#c4cbdc", 1.5) + `<rect x="0" y="${FLOOR_Y + 3}" width="300" height="8" fill="url(#mtiles)"/>`,
  mines: () => ink(`<path d="M0 ${FLOOR_Y + 2} Q60 ${FLOOR_Y - 4} 150 ${FLOOR_Y + 1} T296 ${FLOOR_Y} V${LEVEL_H} H0Z M348 ${FLOOR_Y} H${W} V${LEVEL_H} H348Z"/>`, "#2a2d55", 1.5, false),
  forge: () => ink(`<path d="M0 ${FLOOR_Y} H300 V${LEVEL_H} H0Z M346 ${FLOOR_Y} H${W} V${LEVEL_H} H346Z"/>`, "#3b3634", 1.5, false)
    + `<rect class="map-lava" x="0" y="${FLOOR_Y + 4}" width="300" height="7" fill="#ff7a1a"/><rect x="0" y="${FLOOR_Y + 4}" width="300" height="7" fill="url(#mlavaline)"/>`,
  pyramid: () => ink(`<path d="M0 ${FLOOR_Y} H300 V${LEVEL_H} H0Z M346 ${FLOOR_Y} H${W} V${LEVEL_H} H346Z"/>`, SAND2, 1.5, false) + `<rect x="0" y="${FLOOR_Y}" width="300" height="${LEVEL_H - FLOOR_Y}" fill="url(#mblocks)" opacity=".8"/>`
    + `<path d="M0 ${FLOOR_Y + 2} H300" stroke="${TEAL}" stroke-width="2" opacity=".6"/>`
};
// The way down: six steps, stairs-right coordinates (stepAt for k).
function stairs(lv, L) {
  let s = "";
  for (let k = 0; k < FLOORS; k++) {
    const x = 204 + k * 24, y = 26 + k * 18;
    s += ink(`<rect x="${x}" y="${y}" width="26" height="8" rx="1.5"/>`, L.slab2, 1.2);
    s += `<path d="M${x + 4} ${y + 8} V${Math.min(FLOOR_Y, y + 30)}" stroke="${DK}" stroke-width="2.5"/>`;
  }
  return s;
}
const STAIRS = {
  // A mine-cart track down from the tunnel to the next cavern, the floors as markers on its ties.
  mines: (lv) => {
    const pts = [[104, 108]].concat(range(0, FLOORS - 1).map((k) => [136 + k * 32, 106 + k * 2]), [[318, 122], [332, LEVEL_H]]);
    const path = `<polyline points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
    return `<g fill="none" stroke-linejoin="round"><g stroke="#5b3a1e" stroke-width="14" stroke-dasharray="3 6">${path}</g><g stroke="${DK}" stroke-width="10">${path}</g><g stroke="#a7adb3" stroke-width="7">${path}</g><g stroke="#2a2f3a" stroke-width="3">${path}</g></g>`;
  },
  // The Tower: a tall window on the stairs' side, a spiral stair inside it (the floors), each
  // step showing as it turns past the window.
  tower: (lv) => {
    let s = ink(arch(226, 14, 46, 104, true), "#0b1012", 1.5, false) + `<path d="M226 16 V${100}" stroke="#2b3236" stroke-width="6"/>`;
    for (let k = 0; k < FLOORS; k++) {
      const x = k % 2 ? 226 : 206, y = 22 + k * 15;
      s += ink(`<path d="M${x} ${y} h20 l${k % 2 ? -4 : 4} 5 h-16z"/>`, "#a5b2b4", 1);
    }
    return s;
  }
};
// The floors' markers: a dot (gold when cleared, coral on the floor you're on, plain, or dark), the
// rescue floor's cage, and the boss floor's crossed swords ("a boss fight here": not a door, since the
// depth's own door is the big one; dim in the dark), or on a mega depth the crown plaque.
const bossSwords = (x, y, s, dark) => {
  const blade = dark ? "#5a6064" : "#e3e8ec", hilt = dark ? "#4a3d1e" : "#c8901c", t = y - 13 * s, b = y - 1;
  const blades = `M${r1(x - 6 * s)} ${r1(t)} L${r1(x + 5 * s)} ${r1(b - 2 * s)} M${r1(x + 6 * s)} ${r1(t)} L${r1(x - 5 * s)} ${r1(b - 2 * s)}`;
  const guards = `M${r1(x + 1 * s)} ${r1(b - 6 * s)} L${r1(x + 6.5 * s)} ${r1(b - 1 * s)} M${r1(x - 1 * s)} ${r1(b - 6 * s)} L${r1(x - 6.5 * s)} ${r1(b - 1 * s)}`;
  return `<g class="map-swords" fill="none" stroke-linecap="round"><path d="${blades}" stroke="${DK}" stroke-width="${r1(4.4 * s)}"/><path d="${blades}" stroke="${blade}" stroke-width="${r1(2 * s)}"/>`
    + `<path d="${guards}" stroke="${DK}" stroke-width="${r1(4 * s)}"/><path d="${guards}" stroke="${hilt}" stroke-width="${r1(1.8 * s)}"/></g>`;
};
// A mega boss's floor: a gold crown on a small round plaque, a symbol rather than a mini mega boss
// (the boss drawn that small read as a muddle; the big one stands by the door). Lit when the depth
// is cleared (a warm glow), plain gold on the depth you're on, dim in the dark (the darkness overlay
// dims it further going down).
const CROWN = "M-7 3.5 L-8.4 -5 L-4 -1.2 L0 -7.2 L4 -1.2 L8.4 -5 L7 3.5Z";
export function megaCrown(cx, cy, r, state) {
  const dark = state === "dark", lit = state === "done", k = r / 11;
  const rim = dark ? "#4a3d1e" : "#c8901c", face = dark ? "#151b1e" : "#1f3138", gold = dark ? "#5c4f2c" : "#ffc93c", tip = dark ? "#4a4238" : "#fff2b8";
  const crown = CROWN.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${r1(cx + x * k)} ${r1(cy + y * k)}`);
  const band = `<rect x="${r1(cx - 7 * k)}" y="${r1(cy + 2.5 * k)}" width="${r1(14 * k)}" height="${r1(3.4 * k)}" rx="${r1(0.8 * k)}"/>`;
  const tips = [[-8.4, -5], [0, -7.2], [8.4, -5]].map(([x, y]) => `<circle cx="${r1(cx + x * k)}" cy="${r1(cy + y * k)}" r="${r1(1.5 * k)}"/>`).join("");
  return `<g class="map-mega ${lit ? "lit" : dark ? "dim" : "plain"}">`
    + (lit ? `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.9)}" fill="url(#mgold)"/>` : "")
    + ink(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/>`, rim, Math.max(1, r1(1.4 * k)), !dark)
    + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r - 2.4 * k)}" fill="${face}"/>`
    + ink(`<path d="${crown}"/>` + band, gold, Math.max(0.8, r1(0.9 * k)), !dark) + `<g fill="${tip}">${tips}</g></g>`;
}
function floorMarks(S, lv) {
  let s = "";
  for (const f of lv.floors) {
    const p = stepAt(S.id, lv, f.i - 1), y = p.cy + (S.id === "tower" ? 0 : 6);
    if (f.kind === "boss") { s += lv.stage === 3 ? megaCrown(p.cx, y - 7, S.id === "tower" ? 6.5 : 8, f.state) : bossSwords(p.cx, y, S.id === "tower" ? 0.8 : 1, f.state === "dark"); continue; }
    if (f.kind === "rescue") { s += cage(p.cx, y); continue; }
    const c = f.state === "done" ? "#ffc93c" : f.state === "now" ? "#ff5a4e" : f.state === "dark" ? "#20282c" : "#8a9599";
    s += `<circle cx="${r1(p.cx)}" cy="${r1(y - 4)}" r="${S.id === "tower" ? 3.5 : 4.5}" fill="${c}" stroke="${DK}" stroke-width="2"/>`;
  }
  return s;
}
// Who's on a level: the crowned mega boss by the door every 5th depth; the captain on the level
// you're on (in the stratum you play), and a monster here and there (scatter), met ones drawn in
// a look and the rest a "?".
function figures(S, lv, art) {
  let s = "";
  const tower = S.id === "tower", hw = tower ? Math.min(lv.hwTop, lv.hwBot) : 0;
  if (lv.stage === 3 || lv.rift) {
    let x = mx(lv, 176), y = FLOOR_Y + 2;
    if (tower) {
      // The Tower's mega boss (or rift) rides a turret hanging off its side.
      x = mx(lv, 180 + hw + 34); y = 62;
      s += `<g${lv.right ? "" : ` transform="matrix(-1 0 0 1 ${W} 0)"`}>${turret(180 + hw + 34)}</g>`;
    }
    // The Legendary Rift takes the mega boss's place: the Legend was beaten here.
    s += lv.rift ? use("map-rift", x, y + 4, 64) + use(`map-legend-${S.id}`, x, y + 2, 50) : use(bossId(S.id, 3), x, y, 58, lv.state === "dark");
  }
  if (lv.state === "here" && S.current && art.captain !== false) {
    const x = tower ? mx(lv, 180 - hw - 22) : mx(lv, 132), y = tower ? 100 : FLOOR_Y + 1;
    if (tower) s += ledge(x, y);
    s += use("map-cap", x, y, 42);
  }
  // The Mines' cart waits on the track at the depth you're up to.
  if (lv.state === "here" && S.id === "mines") s += cart(mx(lv, 252), 116);
  const f = lv.figure;
  if (f) {
    const spot = SPOTS[S.id].find((p) => p.id === f.spot), y = spot.y;
    const x = tower ? mx(lv, /^ledgeR/.test(f.spot) ? 180 + hw + 22 : 180 - hw - 22) : mx(lv, spot.x);
    if (tower) s += ledge(x, y);
    if (S.id === "mines" && /^ledge/.test(f.spot)) s += ink(`<path d="M${x - 22} ${y} Q${x} ${y - 3} ${x + 22} ${y} L${x + 12} ${y + 10} Q${x} ${y + 13} ${x - 12} ${y + 10}Z"/>`, "#3a3f74", 1.2, false);
    const fig = f.met ? use(lookId(f.n, f.look), x, y, f.size) : `<circle cx="${r1(x)}" cy="${r1(y - f.size * 0.42)}" r="${r1(f.size * 0.38)}" fill="#05090b" opacity=".6" stroke="#f3efe433" stroke-width="2"/>` + text(x, y - f.size * 0.25, "?", Math.round(f.size * 0.45), "#f3efe477");
    s += f.flip && f.met ? `<g transform="matrix(-1 0 0 1 ${r1(2 * x)} 0)">${fig}</g>` : fig;
  }
  return s;
}
// A monster's look in the sprite: its own drawing (look 0) or one of its looks.
export const lookId = (n, look) => monId(n) + (look ? "-" + look : "");
const ledge = (x, y) => ink(`<path d="M${x - 20} ${y} H${x + 20} L${x + 14} ${y + 8} H${x - 14}Z"/>`, "#8c999b", 1.2);
const turret = (x) => ink(`<rect x="${x - 17}" y="64" width="34" height="38"/>`, "#7f8d90") + `<rect x="${x - 17}" y="64" width="34" height="38" fill="url(#mblocks)"/>`
  + ink(`<path d="M${x - 21} 100 H${x + 21} L${x} 140Z"/>`, "#3f6a8a") + ink(`<rect x="${x - 21}" y="58" width="42" height="8" rx="1"/>`, "#8c999b", 1.2)
  + `<rect x="${x - 2}" y="72" width="4" height="14" fill="${DK}"/>`;

// The Tables Tower, upside down: one slice of its tapering stone body per depth, with arrow slits.
const towerBody = (lv) => `<path d="M${180 - lv.hwTop} 0 H${180 + lv.hwTop} L${180 + lv.hwBot} ${LEVEL_H} H${180 - lv.hwBot}Z"/>`;
function towerSlice(lv) {
  let s = ink(towerBody(lv), "#6f7c7f", 2, false) + `<g fill="url(#mblocks)">${towerBody(lv)}</g><g fill="url(#mshade)">${towerBody(lv)}</g>`;
  // Floor courses (a stone band each depth), arrow slits, a little moss.
  const l = 180 - lv.hwTop, r = 180 + lv.hwTop;
  s += `<path d="M${l + 1} 2 H${r - 1}" stroke="#8c999b" stroke-width="4"/><path d="M${l + 1} 5 H${r - 1}" stroke="${DK}" stroke-width="1.5" opacity=".5"/>`;
  s += `<rect x="${178}" y="40" width="4" height="18" rx="2" fill="${DK}"/>`;
  if (lv.hwTop > 96) s += `<rect x="${180 - lv.hwTop + 14}" y="64" width="4" height="16" rx="2" fill="${DK}"/><rect x="${180 + lv.hwTop - 18}" y="30" width="4" height="16" rx="2" fill="${DK}"/>`;
  if (lv.n % 4 === 2) s += `<path d="M${180 - lv.hwBot + 4} ${LEVEL_H - 10} q8 -6 16 0" stroke="#4f8a4a" stroke-width="3" fill="none" opacity=".7"/>`;
  return s;
}

// The portal at the top of each stratum, where you come in from the one above: the Cellar's
// wooden door, the Hall's marble arch, the Mines' timber entrance, the Tower's iron-banded gate in
// its base, the Forge's furnace door. Open and lit when the stratum is open; sealed with a padlock
// when it isn't.
function portalSvg(S, P) {
  const id = S.id, open = P.open, x = W / 2, top = PORTAL_TOP, h = 120, w = 92;
  let s = "";
  // The threshold: the place's own wall, where the portal is set.
  const wallFill = { cellar: "#4a2a1d", hall: "#2a3346", mines: "#1b1e3c", tower: "#2c3a40", forge: "#241c19", pyramid: "#3a2a18" }[id];
  if (id === "tower") {
    // The tower's base holds up the ceiling: a wide plinth, the gate in it.
    s += ink(`<path d="M30 ${HEAD_H} H330 L298 ${PORTAL_H} H62Z"/>`, "#6f7c7f", 2.5, false) + `<path d="M30 ${HEAD_H} H330 L298 ${PORTAL_H} H62Z" fill="url(#mblocks)"/>`;
    s += ink(`<rect x="22" y="${HEAD_H - 6}" width="316" height="14" rx="2"/>`, "#8c999b", 2);
  } else {
    s += `<rect x="0" y="${HEAD_H}" width="${W}" height="${PORTAL_H - HEAD_H}" fill="${wallFill}" opacity=".9"/>`;
    if (id === "cellar") s += `<rect x="0" y="${HEAD_H}" width="${W}" height="${PORTAL_H - HEAD_H}" fill="url(#mbricks)" opacity=".8"/>`;
    if (id === "hall") s += `<rect x="0" y="${HEAD_H}" width="${W}" height="${PORTAL_H - HEAD_H}" fill="url(#mmarble)" opacity=".6"/>`;
    if (id === "pyramid") s += `<rect x="0" y="${HEAD_H}" width="${W}" height="${PORTAL_H - HEAD_H}" fill="url(#mblocks)" opacity=".8"/>`;
    s += `<path d="M0 ${HEAD_H + 1} H${W}" stroke="${DK}" stroke-width="4"/>`;
  }
  const glow = open ? `<ellipse cx="${x}" cy="${top + h * 0.6}" rx="${w}" ry="${h * 0.6}" fill="url(#mgold)" opacity=".7"/>` : "";
  s += glow;
  const opening = arch(x, top, w, h), inner = open ? "#ffe8a8" : "#14181b";
  if (id === "cellar") {
    s += ink(arch(x, top - 10, w + 26, h + 10), "#9a5236") + ink(opening, inner, 1.5, false);
    // The wooden door, swung open (a narrow leaf at the side), or shut and padlocked.
    s += open ? ink(`<path d="M${x + w / 2 - 4} ${top + 30} L${x + w / 2 + 18} ${top + 22} V${top + h - 2} L${x + w / 2 - 4} ${top + h}Z"/>`, "#8b5a33", 1.5)
      : ink(`<path d="M${x - w / 2 + 4} ${top + h} V${top + w / 2} A${w / 2 - 4} ${w / 2 - 4} 0 0 1 ${x + w / 2 - 4} ${top + w / 2} V${top + h}Z"/>`, "#7a4a2a", 1.5) + `<path d="M${x - 24} ${top + 20} V${top + h} M${x} ${top + 6} V${top + h} M${x + 24} ${top + 20} V${top + h}" stroke="${DK}" stroke-width="2"/>`;
    s += barrel(52, PORTAL_H - 4) + barrel(78, PORTAL_H - 4) + crate(300, PORTAL_H - 4, 30) + cobweb(4, HEAD_H + 4, 30, false);
  } else if (id === "hall") {
    s += column(x - w / 2 - 20, top - 6, top + h, 16) + column(x + w / 2 + 20, top - 6, top + h, 16);
    s += ink(`<path d="M${x - w / 2 - 38} ${top - 4} L${x} ${top - 18} L${x + w / 2 + 38} ${top - 4}Z"/>`, "#eef1f8");
    s += ink(opening, inner, 1.5, false) + scale(60, PORTAL_H - 4) + scale(300, PORTAL_H - 4);
  } else if (id === "mines") {
    s += ink(`<rect x="${x - w / 2 - 12}" y="${top - 4}" width="12" height="${h + 4}"/><rect x="${x + w / 2}" y="${top - 4}" width="12" height="${h + 4}"/><rect x="${x - w / 2 - 20}" y="${top - 16}" width="${w + 40}" height="14"/>`, "#b07a3e");
    s += ink(`<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}"/>`, inner, 1.5, false);
    s += `<path d="M${x - 30} ${top + h} L${x - 14} ${top + 40} M${x + 30} ${top + h} L${x + 14} ${top + 40}" stroke="#a7adb3" stroke-width="3" opacity="${open ? 0.9 : 0.3}"/>`;
    s += crystal(50, PORTAL_H - 2, 1.3, "#e0457b") + crystal(310, PORTAL_H - 2, 1.1, "#b14bd6") + crystal(84, PORTAL_H - 2, 0.7, "#8f5cff");
  } else if (id === "tower") {
    s += ink(arch(x, top, w, h), inner, 2, false);
    // Iron bands across the gate (raised when open: only the top band shows).
    s += open ? `<path d="M${x - w / 2} ${top + 22} H${x + w / 2}" stroke="#3a3f44" stroke-width="7"/>`
      : `<path d="M${x - w / 2 + 3} ${top + 40} H${x + w / 2 - 3} M${x - w / 2 + 3} ${top + 70} H${x + w / 2 - 3} M${x - w / 2 + 3} ${top + 100} H${x + w / 2 - 3}" stroke="#3a3f44" stroke-width="7"/><path d="M${x - 20} ${top + 12} V${top + h} M${x + 20} ${top + 12} V${top + h}" stroke="#3a3f44" stroke-width="5"/>`;
  } else if (id === "pyramid") {
    // The Pyramid: a sloping pylon of sandstone carved with glyphs, a tall tapering doorway under a
    // teal-and-gold lintel, an obelisk each side.
    s += ink(`<path d="M${x - w / 2 - 36} ${top - 24} H${x + w / 2 + 36} L${x + w / 2 + 50} ${PORTAL_H} H${x - w / 2 - 50}Z"/>`, SAND, 2);
    s += `<path d="M${x - w / 2 - 36} ${top - 24} H${x + w / 2 + 36} L${x + w / 2 + 50} ${PORTAL_H} H${x - w / 2 - 50}Z" fill="url(#mblocks)"/>`;
    s += frieze(x - w / 2 - 36, x - w / 2 - 4, top + 30, 2) + frieze(x + w / 2 + 6, x + w / 2 + 40, top + 30, 5) + frieze(x - w / 2 - 40, x - w / 2 - 4, top + 70, 3) + frieze(x + w / 2 + 6, x + w / 2 + 44, top + 70, 6);
    s += ink(`<path d="M${x - w / 2 + 8} ${top} H${x + w / 2 - 8} L${x + w / 2} ${top + h} H${x - w / 2}Z"/>`, inner, 1.5, false);
    s += ink(`<rect x="${x - w / 2 - 14}" y="${top - 26}" width="${w + 28}" height="14" rx="2"/>`, TEAL, 1.8) + `<path d="M${x - w / 2 - 12} ${top - 19} H${x + w / 2 + 12}" stroke="#ffd23f" stroke-width="2"/>`;
    s += obelisk(30, PORTAL_H - 2, 96) + obelisk(330, PORTAL_H - 2, 84) + torch(x - w / 2 - 22, top + 104) + torch(x + w / 2 + 22, top + 104);
  } else {
    // The Forge: a round-topped furnace door, its grille glowing.
    s += ink(arch(x, top - 8, w + 24, h + 8), "#4f4542") + ink(opening, open ? "#ff9a3c" : "#2a2220", 1.5, false);
    s += `<path d="M${x - 28} ${top + 36} V${top + h} M${x - 9} ${top + 26} V${top + h} M${x + 9} ${top + 26} V${top + h} M${x + 28} ${top + 36} V${top + h}" stroke="#2a2220" stroke-width="5"/>`;
    s += anvil(58, PORTAL_H - 4) + chain(300, HEAD_H + 2, HEAD_H + 76) + chain(326, HEAD_H + 2, HEAD_H + 56);
  }
  if (!open) s += padlock(x, top + h * 0.55, 1.3);
  s += keystone(id, x, top, open);
  return s + header(S, open) + (P.golden ? text(W - 40, 32, "🌟", 16, "#fff") : "");
}
// A Σ, as on the Sumgeon's door at the surface (descent.js surfaceHTML's keystone), drawn with
// paths: lit gold on an open portal, dim on a sealed one.
export const sigma = (x, y, s, color) => {
  const d = `M${r1(x + 5 * s)} ${r1(y - 7 * s)} H${r1(x - 5 * s)} L${r1(x + 1.2 * s)} ${y} L${r1(x - 5 * s)} ${r1(y + 7 * s)} H${r1(x + 5 * s)}`;
  return `<g class="map-sigma" fill="none" stroke-linejoin="miter" stroke-linecap="square"><path d="${d}" stroke="${DK}" stroke-width="${r1(2.6 * s)}"/><path d="${d}" stroke="${color}" stroke-width="${r1(1.3 * s)}"/></g>`;
};
// Each portal's keystone, in its stratum's material, with its Σ: the Cellar's carved wood, the
// Hall's marble, a timber plaque on the Mines' beam, an iron boss on the Tower's gate, a glowing
// plate on the Forge's furnace.
// Where a portal's keystone and its Σ sit (y offsets from PORTAL_TOP; the Σ: its middle and size).
const KEY = { mines: { key: [-17, 5], sig: [-6, 1.05] }, tower: { key: [-17, 13], sig: [-2, 1.15] }, other: { key: [-18, 8], sig: [-5, 1.2] } };
// A portal's boxes, top to bottom (units): the header, the keystone, the Σ. Tested never to overlap.
export function portalGeom(id) {
  const k = KEY[id] || KEY.other, top = PORTAL_TOP, half = 7 * k.sig[1] + 1.3 * k.sig[1];
  return { header: [0, HEADER_BOTTOM], keystone: [top + k.key[0], top + k.key[1]], sigma: [top + k.sig[0] - half, top + k.sig[0] + half] };
}
function keystone(id, x, top, open) {
  const lit = open ? (id === "forge" ? "#ffb347" : "#ffd23f") : "#6b6355", k = KEY[id] || KEY.other, sy = top + k.sig[0];
  const glow = open ? `<circle cx="${x}" cy="${top - 4}" r="18" fill="url(#mgold)" opacity=".6"/>` : "";
  if (id === "mines") return glow + ink(`<rect x="${x - 13}" y="${top + k.key[0]}" width="26" height="${k.key[1] - k.key[0]}" rx="2"/>`, "#8a5a2b", 1.8) + sigma(x, sy, k.sig[1], lit);
  if (id === "tower") return glow + ink(`<circle cx="${x}" cy="${top - 2}" r="15"/>`, "#3a3f44", 2) + `<circle cx="${x}" cy="${top - 2}" r="11" fill="none" stroke="#5a6166" stroke-width="1.5"/>` + sigma(x, sy, k.sig[1], lit);
  const block = `<path d="M${x - 14} ${top + k.key[0]} H${x + 14} L${x + 10} ${top + k.key[1]} H${x - 10}Z"/>`;
  const fill = { cellar: "#7a4a2a", hall: "#eef1f8", forge: "#3b3634", pyramid: SAND }[id];
  return glow + ink(block, fill, 1.8) + sigma(x, sy, k.sig[1], lit);
}
// Each stratum's header: its name on a sign in its own style (the Cellar's wooden sign, the Hall's
// marble frieze, the Mines' timber beam, the Tower's iron-banded banner, the Forge's riveted
// plate), with the grade under it. Dim when the stratum is sealed.
// Each header's sign color and its two inks (the name, the grade): every pair at least 4.5:1 in
// contrast (WCAG AA for small text; tested). The dark signs outline their letters in dark; the
// Hall's light marble has plain dark slate letters (an outline there blurred them).
export const HEADER_INK = {
  cellar: { sign: "#6e4426", name: "#f6e2bd", grade: "#e5c79a", outline: true },
  hall: { sign: "#e6e9f2", name: "#1d2433", grade: "#3a4560", outline: false },
  mines: { sign: "#7a5226", name: "#ffd23f", grade: "#f3e3c3", outline: true },
  tower: { sign: "#3a4246", name: "#ffd23f", grade: "#c9d2d4", outline: true },
  forge: { sign: "#4a4040", name: "#ffb347", grade: "#e8cbb4", outline: true },
  pyramid: { sign: "#1d4a4a", name: "#ffd23f", grade: "#eadcbc", outline: true }
};
function header(S, open) {
  const id = S.id, x = W / 2, name = S.name.replace(/^The /, ""), size = name.length > 14 ? 14 : 16, k = HEADER_INK[id];
  const rivet = (rx, ry) => `<circle cx="${rx}" cy="${ry}" r="2" fill="#8a8f94" stroke="${DK}" stroke-width="1"/>`;
  let sign;
  if (id === "cellar") {
    sign = `<path d="M110 0 V10 M250 0 V10" stroke="${DK}" stroke-width="2.5"/>` + ink(`<rect x="90" y="9" width="180" height="40" rx="4"/>`, k.sign, 2, false)
      + `<path d="M92 22 H268 M92 36 H268" stroke="#4e3019" stroke-width="1.5"/>` + [96, 264].map((nx) => `<circle cx="${nx}" cy="15" r="1.8" fill="${DK}"/><circle cx="${nx}" cy="43" r="1.8" fill="${DK}"/>`).join("");
  } else if (id === "hall") {
    sign = ink(`<rect x="40" y="8" width="280" height="42"/>`, k.sign, 2, false) + `<rect x="40" y="8" width="280" height="5" fill="#c4cbdc"/>`
      + Array.from({ length: 14 }, (_, i) => `<rect x="${46 + i * 19.6}" y="44" width="10" height="6" fill="#aab1c4"/>`).join("");
  } else if (id === "mines") {
    sign = ink(`<rect x="26" y="12" width="308" height="34" rx="3"/>`, k.sign, 2, false) + `<path d="M30 22 Q120 18 200 24 T330 21 M30 36 Q140 40 230 34 T330 37" stroke="#5a3a1a" stroke-width="1.5" fill="none"/>` + rivet(38, 29) + rivet(322, 29);
  } else if (id === "tower") {
    sign = ink(`<path d="M74 8 H286 V44 L276 52 L266 44 H94 L84 52 L74 44Z"/>`, k.sign, 2, false) + `<path d="M86 8 V44 M274 8 V44" stroke="#5a6166" stroke-width="5"/>` + [16, 36].map((ry) => rivet(86, ry) + rivet(274, ry)).join("");
  } else if (id === "pyramid") {
    // A cartouche: a rounded frame with its tie at the end, in teal with a gold rim.
    sign = ink(`<rect x="44" y="8" width="268" height="42" rx="21"/><rect x="314" y="12" width="6" height="34" rx="2"/>`, k.sign, 2, false)
      + `<rect x="49" y="13" width="258" height="32" rx="16" fill="none" stroke="#c8901c" stroke-width="1.6"/>`;
  } else {
    sign = ink(`<rect x="72" y="8" width="216" height="42" rx="3"/>`, k.sign, 2, false) + `<rect x="74" y="44" width="212" height="4" fill="#ff7a1a" opacity=".5"/>` + [[80, 15], [280, 15], [80, 43], [280, 43]].map(([a, b]) => rivet(a, b)).join("");
  }
  const line = (w) => (k.outline ? `stroke="${DK}" stroke-width="${w}" paint-order="stroke"` : "");
  const words = text(x, 31, name, size, k.name, line(3))
    + `<text x="${x}" y="44" font-family="Nunito, sans-serif" font-weight="800" font-size="9.5" fill="${k.grade}" text-anchor="middle" ${line(2.5)}>${esc(S.grade)}</text>`;
  return `<g class="map-header"${open ? "" : ' opacity=".6"'}>${sign}${words}</g>`;
}

/* ---------- the earth ----------
   Between the surface and the Counting Cellar: topsoil with roots hanging from the grass, stones
   and pebbles, a buried bone, a fossil and a worm, soil getting rockier going down: solid ground,
   no path (the Cellar's portal is the way in), its light easing down from the grass and up to the
   Cellar's portal. Still, like the rest. */
export const EARTH_H = 240;
export function earthSvg() {
  const H = EARTH_H, bands = [["#3a2a20", 0], ["#33241b", 40], ["#2c211a", 90], ["#2a2622", 150], ["#262628", 200]];
  let s = bands.map(([c, y], i) => `<path d="M0 ${y} Q90 ${y + 6} 180 ${y + 2} T${W} ${y + 4} V${i < bands.length - 1 ? bands[i + 1][1] + 4 : H} H0Z" fill="${c}"/>`).join("");
  // Roots hanging from the grass.
  s += `<g fill="none" stroke="#6b4a2e" stroke-linecap="round">${[[30, 34], [70, 22], [118, 40], [250, 30], [292, 46], [334, 24]].map(([rx, len], i) => `<path d="M${rx} 0 q${i % 2 ? 6 : -6} ${len / 2} ${i % 2 ? -2 : 3} ${len} M${rx + 2} ${len * 0.5} q${i % 2 ? -8 : 8} 4 ${i % 2 ? -10 : 10} 10" stroke-width="${2.4 - (i % 3) * 0.4}"/>`).join("")}</g>`;
  // Stones and pebbles, rockier going down.
  for (const [px, py, rx, ry, c] of [[48, 72, 9, 6, "#7d736a"], [300, 64, 7, 5, "#8a7f74"], [24, 130, 12, 8, "#6f6862"], [330, 140, 14, 9, "#6a6560"], [96, 182, 16, 10, "#5f5d5c"], [270, 196, 18, 11, "#5a5a5c"], [210, 110, 5, 4, "#8a7f74"], [140, 216, 8, 5, "#666"], [58, 220, 10, 7, "#5c5c5e"]])
    s += ink(`<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}"/>`, c, 1.2);
  // A buried bone, a fossil (a little ammonite) and a worm.
  s += ink(`<path d="M232 72 h26 a4 4 0 1 1 3 6 a4 4 0 1 1 -3 6 h-26 a4 4 0 1 1 -3 -6 a4 4 0 1 1 3 -6Z"/>`, "#efe6d2", 1.2);
  s += ink(`<circle cx="66" cy="146" r="12"/>`, "#b8a88e", 1.4) + `<path d="M66 146 m-1 0 a2 2 0 1 1 3 1 a4 4 0 1 1 -6 -2 a7 7 0 1 1 10 6 a10 10 0 0 1 -14 -9" fill="none" stroke="#7d6c52" stroke-width="1.6"/>`;
  s += `<path d="M300 104 q6 -6 12 0 t12 0 t10 -2" fill="none" stroke="${DK}" stroke-width="6" stroke-linecap="round"/><path d="M300 104 q6 -6 12 0 t12 0 t10 -2" fill="none" stroke="#f0a0a8" stroke-width="3.5" stroke-linecap="round"/><circle cx="333" cy="101" r="1" fill="${DK}"/>`;
  // Solid ground (the Cellar's portal is the way in), its light easing down from the grass into the
  // dark of the soil and up again to the Cellar's portal light.
  s += `<rect width="${W}" height="${H}" fill="url(#mearth)"/>`;
  return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The earth under the Sumgeon's door">${s}</svg>`;
}
/* ---------- the passes between strata ----------
   Under each stratum, a band of rock that turns from its material to the next one's (the Cellar's
   bricks giving way to marble rubble, marble to dark rock with the first crystals, crystals to the
   Tower's cut stone, stone to the Forge's lava cracks): solid ground with no path through it (the
   portals are the way between strata), its light rising from the dark at the stratum's bottom to
   the next portal's light. Seeded, so it's the same each visit. Still. */
const PASS_ROCK = { cellar: "#3a2620", hall: "#252d3e", mines: "#171a38", tower: "#1f2729", forge: "#1c1412", pyramid: "#2a1f14" };
const passChunk = {
  cellar: (x, y, r) => ink(`<rect x="${r1(x - 8)}" y="${r1(y - 4)}" width="16" height="8" rx="1" transform="rotate(${r1(r * 50 - 25)} ${r1(x)} ${r1(y)})"/>`, "#7a3f2a", 1.2, false),
  hall: (x, y, r) => ink(`<path d="M${r1(x - 9)} ${r1(y + 4)} L${r1(x - 5)} ${r1(y - 6)} L${r1(x + 6 + r * 4)} ${r1(y - 4)} L${r1(x + 9)} ${r1(y + 5)}Z"/>`, "#cfd6e6", 1.2),
  mines: (x, y, r) => crystal(x, y, 0.5 + r * 0.4, ["#e0457b", "#b14bd6", "#8f5cff"][Math.floor(r * 3)]),
  tower: (x, y, r) => ink(`<rect x="${r1(x - 10)}" y="${r1(y - 6)}" width="20" height="12" rx="1"/>`, "#6f7c7f", 1.2) + `<path d="M${r1(x - 10)} ${r1(y)} H${r1(x + 10)}" stroke="${DK}" stroke-width="1" opacity=".5"/>`,
  forge: (x, y, r) => `<path d="M${r1(x - 12)} ${r1(y)} l6 -5 l5 7 l6 -6 l7 4" fill="none" stroke="#ff7a1a" stroke-width="2.2" opacity="${r1(0.5 + r * 0.4)}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="#ff7a1a" opacity=".12"/>`,
  // Buried sandstone blocks, a few with a glyph on them.
  pyramid: (x, y, r) => ink(`<rect x="${r1(x - 11)}" y="${r1(y - 6)}" width="22" height="12" rx="1" transform="rotate(${r1(r * 30 - 15)} ${r1(x)} ${r1(y)})"/>`, SAND2, 1.2, false)
    + (r > 0.6 ? `<g transform="rotate(${r1(r * 30 - 15)} ${r1(x)} ${r1(y)})">${frieze(x - 6, x + 10, y, Math.floor(r * 10), 0.5)}</g>` : "")
};
export function passSvg(P) {
  const H = P.h, a = P.from, b = P.to, rnd = seeded(`pass:${a}:${b}`), mid = H * 0.5;
  let s = `<rect width="${W}" height="${H}" fill="${PASS_ROCK[a]}"/>`;
  s += `<path d="M0 ${r1(mid)} Q90 ${r1(mid - 14)} 180 ${r1(mid + 4)} T${W} ${r1(mid - 6)} V${H} H0Z" fill="${PASS_ROCK[b]}"/>`;
  // Chunks of each material, the upper's thinning out going down and the lower's coming in.
  for (let k = 0; k < 22; k++) {
    const lower = k % 2 === 1, x = 12 + rnd() * (W - 24), t = rnd(), y = lower ? mid - 20 + t * (H - mid + 10) : 10 + t * (mid + 20), r = rnd();
    s += passChunk[lower ? b : a](x, y, r);
  }
  // Solid ground, no path through it (the portals are the way between strata). Its light rises
  // from the dark at the bottom of the stratum above to the next one's portal light below.
  s += `<rect width="${W}" height="${H}" fill="url(#mrise)"/>`;
  return s;
}

// The far layer behind the earth: soil strata, blurred.
export function earthFarSvg() {
  const H = r1(EARTH_H * PARALLAX + FAR_EXTRA);
  let s = `<rect width="${W}" height="${H}" fill="#1f1510"/>`;
  for (let y = 0, k = 0; y < H; y += 34, k++) s += `<path d="M0 ${y} Q90 ${y + 10} 180 ${y + 3} T${W} ${y + 6} V${y + 22} Q270 ${y + 30} 180 ${y + 22} T0 ${y + 26}Z" fill="${k % 2 ? "#2e2018" : "#3a2a20"}"/>`;
  for (let k = 0; k < 10; k++) s += `<ellipse cx="${r1(wob(k, 5) * W)}" cy="${r1(wob(k, 6) * H)}" rx="${r1(10 + wob(k, 7) * 14)}" ry="${r1(6 + wob(k, 8) * 6)}" fill="#4a4038"/>`;
  return `<svg class="map-far-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g filter="url(#mblur)">${s}</g></svg>`;
}

// Rock under a stratum not open yet.
const rockSvg = (S) => `<rect width="${W}" height="${ROCK_H}" fill="#05090b" opacity=".55"/>` + (S.lock ? text(W / 2, 34, `Opens after ${S.lock.after.replace(/^The /, "the ")}`, 12, "#c9c2b8", halo) : "")
  + (S.id === "forge" ? `<rect class="map-lava" x="0" y="${ROCK_H - 30}" width="${W}" height="30" fill="url(#mlava)"/>` : "");

// A fold: a long run of cleared depths, stacked small.
function foldSvg(S, P) {
  const L = LOOK[S.id];
  let s = S.id === "tower" ? ink(`<path d="M${180 - P.hwTop} 0 H${180 + P.hwTop} L${180 + P.hwBot} ${FOLD_H} H${180 - P.hwBot}Z"/>`, "#6f7c7f", 2, false) : "";
  for (let k = 0; k < 4; k++) s += ink(`<rect x="${132 + k * 25}" y="14" width="20" height="18" rx="3"/>`, L.lit, 1.5);
  s += text(W / 2, 54, `${P.from}–${P.to}`, 13, "#f3efe4", halo);
  if (P.megas) s += text(W / 2 + 72, 30, `👑${P.megas}`, 13, "#ffc93c", halo);
  return s;
}

// The Legend's door at the bottom: padlocked until it's due, glowing gold when the Legend awaits,
// all gold with a 🌟 and the golden boss beside it once beaten. No words: its depth (an estimate
// until it's due) only sets how far down it sits. The Tower ends here too: its crenellated top,
// hanging at the bottom, with its flag pointing down.
function legendSvg(S, P, art) {
  const g = S.legend, x = W / 2, y = 18, w = 76, h = 98, tower = S.id === "tower";
  let s = "";
  if (tower) {
    const last = S.pieces.filter((p) => p.hwBot).slice(-1)[0], hw = last ? last.hwBot : 80, bot = LEGEND_H + 8;
    s += ink(`<path d="M${180 - hw} 0 H${180 + hw} V${bot} H${180 - hw}Z"/>`, "#6f7c7f", 2, false) + `<rect x="${180 - hw}" y="0" width="${hw * 2}" height="${bot}" fill="url(#mblocks)"/>`;
    // Machicolations flaring out, then the battlements, upside down, and the flag hanging below.
    s += ink(`<path d="M${180 - hw} ${bot} L${180 - hw - 36} ${bot + 22} H${180 + hw + 36} L${180 + hw} ${bot}Z"/>`, "#7f8d90", 2);
    s += ink(`<rect x="${180 - hw - 40}" y="${bot + 20}" width="${(hw + 40) * 2}" height="16" rx="2"/>`, "#8c999b", 2);
    let m = "";
    const n = 7, span = (hw + 40) * 2, mw = 22;
    for (let k = 0; k < n; k++) m += `<rect x="${r1(180 - hw - 40 + k * (span - mw) / (n - 1))}" y="${bot + 35}" width="${mw}" height="20" rx="2"/>`;
    s += ink(m, "#8c999b", 2);
    s += `<path d="M${x} ${bot + 50} V${bot + 104}" stroke="${DK}" stroke-width="5"/><path d="M${x} ${bot + 50} V${bot + 104}" stroke="#c9b48a" stroke-width="2.5"/>`;
    s += ink(`<path d="M${x + 2} ${bot + 104} L${x + 44} ${bot + 92} L${x + 2} ${bot + 76}Z"/>`, "#ff5a4e", 1.5) + text(x + 17, bot + 95, "×", 13, "#fff", `transform="rotate(180 ${x + 17} ${bot + 91})"`);
  }
  // Endless: only the Tower's top, in the dark, no door.
  if (P.endless) return s + `<rect width="${W}" height="${P.h}" fill="#03060a" opacity="${DARK_MAX}"/>`;
  // The bottom of the stratum is dark: as dark as the last unexplored level (DARK_MAX) around a
  // locked door, or fading into it below a door that's due or beaten, so the pass under it rises
  // from the same dark (no jump in brightness).
  s += g.state === "locked" ? `<rect width="${W}" height="${P.h}" fill="#03060a" opacity="${DARK_MAX}"/>` : `<rect width="${W}" height="${P.h}" fill="url(#mfall)"/>`;
  const inner = arch(x, y + 9, w - 18, h - 9, tower);
  if (g.state === "locked") {
    // Locked: it emerges from the dark. Stone and frame in shadow, a faint warm rim on the arch, a
    // dim glow at a muted padlock: something is down there.
    s += ink(arch(x, y, w, h, tower), "#1c2023", 2.5, false) + `<g fill="none" stroke="#c8901c" stroke-width="1.5" opacity=".35">${arch(x, y + 1.5, w - 3, h - 1.5, tower)}</g>`;
    s += ink(inner, "#121518", 1.5, false) + `<circle cx="${x}" cy="${y + h * 0.55}" r="16" fill="url(#mgold)" opacity=".28"/>` + mutedLock(x, y + h * 0.5);
    return s;
  }
  s += `<ellipse cx="${x}" cy="${y + h / 2}" rx="${w + 10}" ry="${h * 0.8}" fill="url(#mgold)"/>`;
  s += ink(arch(x, y, w, h, tower), "#c8901c", 2.5);
  if (g.state === "beaten") s += ink(inner, "#ffd23f", 1.5) + text(x, y + h * 0.64, "🌟", 24, "#fff") + use(`map-legend-${S.id}`, x + w / 2 + 34, y + h, 60);
  else s += ink(inner, "#fff2b8", 1.5, false) + text(x, y + h * 0.66, "?", 26, "#c8901c");
  return s;
}

// One piece as its own SVG (app.js stacks them, each W wide).
export function pieceSvg(S, P, art = {}) {
  const body = P.kind === "portal" ? portalSvg(S, P) : P.kind === "pass" ? passSvg(P) : P.kind === "rock" ? rockSvg(S) : P.kind === "fold" ? foldSvg(S, P) : P.kind === "legend" ? legendSvg(S, P, art) : levelSvg(S, P, art);
  const label = P.kind === "level" ? P.hits[0].label : P.hits[0] ? P.hits[0].label : S.name;
  return `<svg class="map-svg" viewBox="0 0 ${W} ${P.h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
}

/* ---------- the far layer ----------
   Behind each stratum, blurred and dim: its rock in bands, and far-off shapes of the place (the
   Cellar's vaults, the Hall's colonnades, the Mines' stalactites and crystal glows, other towers
   hanging in the dark, the Forge's lava). PARALLAX as tall as the stratum (it moves at that share of
   the scroll), and FAR_EXTRA more. */
export function farSvg(S) {
  const H = r1(S.h * PARALLAX + FAR_EXTRA), id = S.id;
  const band = { cellar: ["#2a1913", "#3a2620", "#21140f"], hall: ["#1d2537", "#2a3346", "#141a28"], mines: ["#14163a", "#1f2250", "#0d0f24"], tower: ["#1c2528", "#2c3a40", "#121a1c"], forge: ["#231512", "#3a1f18", "#170d0a"], pyramid: ["#241a10", "#33261a", "#170f08"] }[id];
  let s = `<rect width="${W}" height="${H}" fill="${band[2]}"/>`;
  // Rock strata: wavy bands down the whole height.
  for (let y = 0, k = 0; y < H; y += 46, k++) s += `<path d="M0 ${y} Q90 ${y + 14} 180 ${y + 4} T${W} ${y + 8} V${y + 30} Q270 ${y + 40} 180 ${y + 30} T0 ${y + 34}Z" fill="${band[k % 2]}" opacity=".9"/>`;
  let far = "";
  for (let y = 30, k = 0; y < H - 20; y += 120, k++) {
    const a = wob(k, 1) * 280 + 40, b = wob(k, 2) * 280 + 40;
    if (id === "cellar") far += `<path d="M${a - 50} ${y + 70} V${y + 30} Q${a - 50} ${y} ${a} ${y} Q${a + 50} ${y} ${a + 50} ${y + 30} V${y + 70}Z" fill="#120a07"/>`;
    else if (id === "hall") far += [0, 1, 2].map((i) => `<rect x="${(a + i * 40) % W}" y="${y}" width="16" height="90" fill="#33405c"/>`).join("") + `<rect x="${a - 10}" y="${y - 6}" width="140" height="8" fill="#33405c"/>`;
    else if (id === "mines") far += `<path d="M${a} ${y} l14 50 l14 -50Z M${b} ${y + 90} l10 -40 l10 40Z" fill="#090a1d"/><circle cx="${b}" cy="${y + 40}" r="16" fill="#e0457b" opacity=".35"/><circle cx="${a}" cy="${y + 70}" r="12" fill="#8f5cff" opacity=".35"/>`;
    else if (id === "tower") far += `<path d="M${a - 14} ${y - 30} H${a + 14} L${a + 9} ${y + 80} H${a - 9}Z M${a - 16} ${y + 80} h32 l-4 8 h-24z" fill="#0b1012"/><rect x="${a - 2}" y="${y + 10}" width="4" height="8" fill="#ffd98a" opacity=".5"/>`;
    else if (id === "pyramid") far += `<path d="M${a - 60} ${y + 90} L${a} ${y + 20} L${a + 60} ${y + 90}Z M${b - 34} ${y + 100} L${b} ${y + 60} L${b + 34} ${y + 100}Z" fill="#120c06"/><circle cx="${b}" cy="${y + 40}" r="14" fill="#ffb347" opacity=".25"/><path d="M${a - 40} ${y + 104} H${a + 40}" stroke="${TEAL}" stroke-width="5" opacity=".2"/>`;
    else far += `<circle cx="${a}" cy="${y + 40}" r="40" fill="#ff6a1a" opacity=".22"/><path d="M${b} ${y} V${y + 80}" stroke="#2a1d18" stroke-width="6" stroke-dasharray="6 4"/>`;
  }
  return `<svg class="map-far-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g filter="url(#mblur)">${s}${far}</g></svg>`;
}

/* ---------- the sprite ----------
   Everything the pieces share, in one hidden SVG: the gradients and patterns, and each drawing
   (<use>d by the pieces): every stratum's mega boss (by the door every 5th depth) and golden Legend
   boss, the monsters scattered, the captain. art: { captain: svg string }. */
const inner = (svgStr) => { const m = /^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svgStr); return m ? { vb: m[1], body: m[2] } : null; };
// The Legendary Rift: a swirling portal, violet into gold, standing on the floor (its foot at the
// bottom of the box), with a few sparks. Still: the map doesn't move.
const RIFT_SYMBOL = `<symbol id="map-rift" viewBox="0 0 100 100"><defs><radialGradient id="mrift" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#fff4c2"/><stop offset=".25" stop-color="#ffc93c"/><stop offset=".6" stop-color="#8a3fd1"/><stop offset="1" stop-color="#2a1145"/></radialGradient></defs>
  <ellipse cx="50" cy="94" rx="30" ry="5" fill="#000" opacity=".35"/>
  <ellipse cx="50" cy="54" rx="34" ry="42" fill="#0c171c"/><ellipse cx="50" cy="54" rx="30" ry="38" fill="url(#mrift)"/>
  <path d="M50 54c0-8 10-10 14-4s-2 18-14 18-20-12-16-24 20-18 30-10" fill="none" stroke="#fff4c2" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  <path d="M50 54c0 6-8 8-11 3s2-13 11-13 15 9 12 18-15 14-23 8" fill="none" stroke="#ffc93c" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="50" cy="54" rx="30" ry="38" fill="none" stroke="#ffc93c" stroke-width="3"/>
  <g fill="#ffd23f"><path d="M14 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M86 30l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/><path d="M84 80l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g></symbol>`;
const symbol = (id, svgStr) => { const m = inner(svgStr); return m ? `<symbol id="${id}" viewBox="${m.vb}">${m.body}</symbol>` : ""; };
export const SPRITE_DEFS = `<linearGradient id="msh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="mglow" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="mgold"><stop offset="0" stop-color="#ffd23f" stop-opacity=".7"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
  <linearGradient id="mlava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1a" stop-opacity="0"/><stop offset=".7" stop-color="#ff6a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb02e" stop-opacity=".8"/></linearGradient>
  <linearGradient id="mlavaline" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f" stop-opacity=".9"/><stop offset="1" stop-color="#ff3a1a" stop-opacity=".6"/></linearGradient>
  <linearGradient id="mheat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1a" stop-opacity="0"/><stop offset="1" stop-color="#ff6a1a" stop-opacity=".28"/></linearGradient>
  <linearGradient id="mshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  <pattern id="mblocks" width="38" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 H38 M0 11 H38 M19 0 V11 M0 11 V22" stroke="${DK}" stroke-width="1.6" opacity=".55" fill="none"/></pattern>
  <pattern id="mbricks" width="28" height="14" patternUnits="userSpaceOnUse"><rect width="28" height="14" fill="#7a3f2a"/><path d="M0 0 H28 M0 7 H28 M14 0 V7 M0 7 V14" stroke="#2a1510" stroke-width="1.6" fill="none"/></pattern>
  <pattern id="mmarble" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#2a3346"/><rect width="22" height="22" fill="#323d54"/><rect x="22" y="22" width="22" height="22" fill="#323d54"/></pattern>
  <pattern id="mtiles" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#eef1f8"/><rect x="8" width="8" height="8" fill="#8a93aa"/></pattern>
  <filter id="msil"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>
  <linearGradient id="mfall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060a" stop-opacity=".3"/><stop offset="1" stop-color="#03060a" stop-opacity=".94"/></linearGradient>
  <linearGradient id="mrise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060a" stop-opacity=".94"/><stop offset=".5" stop-color="#03060a" stop-opacity=".6"/><stop offset="1" stop-color="#03060a" stop-opacity="0"/></linearGradient>
  <linearGradient id="mearth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060a" stop-opacity="0"/><stop offset=".55" stop-color="#03060a" stop-opacity=".5"/><stop offset="1" stop-color="#03060a" stop-opacity=".15"/></linearGradient>
  <filter id="mblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.5"/></filter>`;
// strata: mapLayout's, so only the looks it scatters are drawn (each once, however often it turns
// up).
export function mapSprite(art = {}, strata = []) {
  let s = "";
  for (const w of WINGS) s += symbol(bossId(w.id, 3), svg(bossAt(w, MEGA_DEPTH))) + symbol(`map-legend-${w.id}`, svg(bossAt(w, 1, true)));
  s += RIFT_SYMBOL;
  const looks = new Set();
  for (const S of strata) for (const P of S.pieces || []) if (P.figure && P.figure.met) looks.add(P.figure.n + "|" + P.figure.look);
  for (const k of looks) {
    const [n, look] = k.split("|"), m = MON.find((x) => x.n === n);
    if (m) s += symbol(lookId(n, Number(look)), svg(Number(look) ? lookOf(m, Number(look)) : m));
  }
  if (art.captain) s += symbol("map-cap", art.captain);
  return `<svg class="map-sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${SPRITE_DEFS}</defs>${s}</svg>`;
}
