// The map (Monsters & Heroes → 🗺 Map): a just-for-fun cutaway of the earth under the Sumgeon's
// door, each stratum a layer in its own wall and colors (WINGS order), each depth a small room down
// its shaft, and the Legend's golden door at the bottom. It reads only what's already saved per
// player (wings, the bestiary, the team) and changes nothing.
//
// mapLayout turns saved progress into a description of the picture (rows, states, what to tap and
// what its bubble says); layerSvg draws one layer as inline SVG in the house style (a dark
// outline, a color fill, a white sheen). No DOM: both run in Node for scripts/map.test.mjs.
// app.js puts the surface (descent.js surfaceHTML) on top, the layers under it, and a tap target
// over each room.
import { MON, svg } from "./monsters.js";
import { WINGS, PATHS, MAP_DEPTHS, bossAt, bossStage, isMega, wingStars, learnedShare, legendDue, legendBeaten, legendShare, chapterOf, wingOf, OPEN_AT } from "./wings.js";
import { chaptersOf } from "./learn.js";
import { roster } from "./bestiary.js";

const DK = "#0c171c";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const r1 = (n) => Math.round(n * 10) / 10;

// The picture's size: every layer is W wide (the SVG scales to the page's width).
export const W = 360;
const HEAD = 112, ROW = 58, ROOM_W = 78, ROOM_H = 42, FADE = 40, DOOR_H = 118, LOCKED_H = 176;
// The bottom of each layer: the Tower's battlements and hanging flag need more room.
const FOOT = { cellar: 54, hall: 46, mines: 50, tower: 112, forge: 78 };
// A shaft longer than this many rows folds its middle cleared depths into one row, as the
// start screen's depth map does after 8.
export const FOLD_AFTER = 8;
// Depths shown under the deepest one reached, in the dark, before the shaft fades out.
export const BELOW = 2;

// Each stratum's rooms' frames and the colors of its props.
const LOOK = {
  cellar: { frame: "#9a5236", frame2: "#c06a45", lit: "#ffd98a" },
  hall: { frame: "#cfd6e6", frame2: "#eef1f8", lit: "#ffe7a3" },
  mines: { frame: "#8a5a2b", frame2: "#b07a3e", lit: "#ffd98a" },
  tower: { frame: "#7f8d90", frame2: "#a5b2b4", lit: "#ffdf8f" },
  forge: { frame: "#4f4542", frame2: "#6d605b", lit: "#ffc070" }
};

// Which rows a shaft shows: depths 1 to a couple below the deepest (at least MAP_DEPTHS), with
// the middle cleared ones folded into one row when it's long: depths 1 and 2, then a fold, then
// the last six. Returns [{ kind: "depth", n } | { kind: "fold", from, to }].
export function shaftRows(deepest) {
  const d = Math.max(1, deepest | 0), last = Math.max(MAP_DEPTHS, d + BELOW);
  if (last <= FOLD_AFTER) return range(1, last).map((n) => ({ kind: "depth", n }));
  const keep = last - 5;
  return [{ kind: "depth", n: 1 }, { kind: "depth", n: 2 }, { kind: "fold", from: 3, to: keep - 1 }].concat(range(keep, last).map((n) => ({ kind: "depth", n })));
}
const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };

// The boss's form at a depth, in words: "The Centipede", "The Centipede, powering up", "Mega Judy,
// the mega boss".
function bossWords(wing, n) {
  const s = bossStage(n), b = bossAt(wing, n);
  return s === 3 ? `${b.n}, the mega boss 👑` : s ? `${b.n}, powering up` : b.n;
}

// The whole map's description. data: { progress (saved wings), recs (fact records), open (open
// strata ids), current (the stratum played), seen (the bestiary) }.
// Each layer: { id, name, open, current, h, chapter, chapters, share, lock, legend, rows, monsters,
// hits, label }. A row: { kind: "depth", n, state: "done" | "here" | "dark", stars, max, stage,
// boss, x, y, fade } or { kind: "fold", from, to, stars, megas, x, y }. hits: what a tap opens,
// { kind, x, y, w, h, label, text } in the layer's own units (W wide, h tall).
export function mapLayout({ progress = {}, recs = {}, open = [], current = null, seen = {} } = {}) {
  const byWing = {};
  for (const { wing, m } of roster()) if (!m.boss) (byWing[wing.id] = byWing[wing.id] || []).push({ n: m.n, met: !!seen[m.n] });
  return WINGS.map((w) => layer(w, { progress, recs, open, current, monsters: byWing[w.id] || [] }));
}

function layer(w, { progress, recs, open, current, monsters }) {
  const p = progress[w.id] || {}, isOpen = open.includes(w.id), chapters = chaptersOf(PATHS[w.id]);
  const share = learnedShare(w, recs), chapter = chapterOf(w, progress);
  const base = { id: w.id, name: w.name, open: isOpen, current: w.id === current, chapter, chapters, share };
  if (!isOpen) {
    const prev = w.after ? wingOf(w.after) : null;
    const text = prev ? `🔒 ${w.name} opens after ${prev.name}: beat ${prev.boss} and learn ${Math.round(OPEN_AT * 100)}% there.` : `🔒 ${w.name}`;
    const lock = prev ? { after: prev.name, boss: prev.boss } : null;
    return Object.assign(base, { h: LOCKED_H, lock, legend: null, rows: [], monsters: [], label: text,
      hits: [{ kind: "stratum", x: 0, y: 0, w: W, h: LOCKED_H, label: `${w.name}: locked`, text }] });
  }
  const deepest = Math.max(1, p.depth || 1), max = wingStars(w, progress).max, dstars = p.depthStars || {};
  const rows = shaftRows(deepest).map((r, i) => {
    const y = HEAD + i * ROW, x = w.id === "mines" ? (i % 2 ? 214 : 146) : W / 2;
    if (r.kind === "fold") {
      const ns = range(r.from, r.to);
      return Object.assign(r, { x, y, stars: ns.reduce((t, n) => t + (dstars[n] || 0), 0), megas: ns.filter(isMega).length });
    }
    const n = r.n, state = n < deepest ? "done" : n === deepest ? "here" : "dark";
    return Object.assign(r, { x, y, state, stars: dstars[n] || 0, max, stage: bossStage(n), boss: bossWords(w, n), fade: state === "dark" ? Math.max(0.25, 1 - (n - deepest - 1) * 0.35) : 1 });
  });
  const beaten = legendBeaten(w, progress), due = !beaten && legendDue(w, progress, recs);
  const legend = { state: beaten ? "beaten" : due ? "open" : "locked", share: legendShare(w, recs), boss: bossAt(w, 1, true).n };
  const shaftEnd = HEAD + rows.length * ROW;
  legend.y = shaftEnd + FADE;
  const h = legend.y + DOOR_H + FOOT[w.id];
  // What a tap says.
  const chap = `Chapter ${chapter} of ${chapters}`, learnedPct = `${Math.round(share * 100)}% learned`;
  const label = `${w.name} · ${chap} · ${learnedPct}`;
  const hits = [{ kind: "stratum", x: 70, y: 6, w: W - 140, h: 44, label: `${w.name}: ${chap}, ${learnedPct}`, text: label }];
  for (const r of rows) {
    if (r.kind === "fold") {
      const text = `Depths ${r.from}–${r.to}: all cleared${r.stars ? ` · ★ ${r.stars}` : ""}${r.megas ? ` · 👑 × ${r.megas}` : ""}`;
      hits.push({ kind: "fold", x: r.x - ROOM_W / 2, y: r.y, w: ROOM_W, h: ROOM_H, label: text, text });
      continue;
    }
    const what = r.state === "here" ? "You are here" : r.state === "dark" ? "Not explored yet" : `★ ${r.stars} of ${r.max}`;
    const here = r.state === "here" && r.stars ? ` · ★ ${r.stars} of ${r.max}` : "";
    const text = `Depth ${r.n}: ${what}${here} · Boss: ${r.boss}`;
    hits.push({ kind: "depth", n: r.n, x: r.x - ROOM_W / 2, y: r.y, w: ROOM_W, h: ROOM_H, label: text, text });
  }
  const ltext = legend.state === "beaten" ? `🌟 ${legend.boss} beaten! A legend!` : legend.state === "open" ? `🌟 A legend awaits: ${legend.boss}!`
    : `🔒 The Legend: master every ★ step to open it (${Math.floor(legend.share * 100)}% mastered)`;
  hits.push({ kind: "legend", x: W / 2 - 36, y: legend.y, w: 72, h: 82, label: ltext, text: ltext });
  return Object.assign(base, { h, deepest, rows, legend, monsters: placeMonsters(monsters, rows), hits, label });
}

// The stratum's own monsters stand along its sides, one a row, left and right in turn; unmet ones
// are a "?".
function placeMonsters(list, rows) {
  const slots = [];
  rows.forEach((r) => { slots.push([30, r.y + 2]); slots.push([W - 30, r.y + 2]); });
  slots.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return list.slice(0, slots.length).map((m, i) => ({ n: m.n, met: m.met, x: slots[i][0], y: slots[i][1] }));
}

/* ---------- drawing ---------- */
// House style: a dark outline under a fill, with a white sheen over it (monsters.js solid, at this
// picture's smaller scale).
const ink = (shape, fill, sw = 3, id) => `<g fill="${DK}" stroke="${DK}" stroke-width="${sw * 2}" stroke-linejoin="round">${shape}</g><g fill="${fill}">${shape}</g>${id ? `<g fill="url(#${id})">${shape}</g>` : ""}`;
const stroke = (shape, color, w) => `<g fill="none" stroke="${DK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round">${shape}</g><g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`;
// A monster's (or hero's) own drawing, nested at (x, y) and s across.
const nest = (art, x, y, s, extra = "") => art.replace(/^<svg /, `<svg x="${r1(x - s / 2)}" y="${r1(y - s / 2)}" width="${s}" height="${s}" ${extra}`);
const text = (x, y, t, size, fill, extra = "") => `<text x="${x}" y="${y}" font-family="Bungee, sans-serif" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${esc(t)}</text>`;

// Props, each at (x, y) on its floor (y is where it stands).
const barrel = (x, y, sh) => ink(`<rect x="${x - 13}" y="${y - 34}" width="26" height="34" rx="9"/>`, "#8b5a33", 2, sh)
  + `<path d="M${x - 13} ${y - 25} H${x + 13} M${x - 13} ${y - 9} H${x + 13}" stroke="${DK}" stroke-width="3"/>`;
const crate = (x, y, s, sh) => ink(`<rect x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}" rx="2"/>`, "#b3803f", 2, sh)
  + `<path d="M${x - s / 2 + 3} ${y - s + 3} L${x + s / 2 - 3} ${y - 3} M${x + s / 2 - 3} ${y - s + 3} L${x - s / 2 + 3} ${y - 3}" stroke="${DK}" stroke-width="2.5"/>`;
const scale = (x, y, sh) => stroke(`<path d="M${x} ${y} V${y - 40} M${x - 24} ${y - 36} H${x + 24} M${x - 24} ${y - 36} L${x - 32} ${y - 18} M${x - 24} ${y - 36} L${x - 16} ${y - 18} M${x + 24} ${y - 36} L${x + 16} ${y - 18} M${x + 24} ${y - 36} L${x + 32} ${y - 18}"/>`, "#ffc93c", 2.5)
  + ink(`<path d="M${x - 34} ${y - 18} H${x - 14} A10 6 0 0 1 ${x - 34} ${y - 18}Z M${x + 14} ${y - 18} H${x + 34} A10 6 0 0 1 ${x + 14} ${y - 18}Z"/><rect x="${x - 12}" y="${y - 4}" width="24" height="6" rx="2"/><circle cx="${x}" cy="${y - 42}" r="4"/>`, "#ffc93c", 2, sh);
const column = (x, y0, y1, sh) => ink(`<rect x="${x - 8}" y="${y0 + 10}" width="16" height="${y1 - y0 - 20}"/>`, "#dfe3ee", 2, sh)
  + ink(`<rect x="${x - 14}" y="${y0}" width="28" height="11" rx="2"/><rect x="${x - 14}" y="${y1 - 11}" width="28" height="11" rx="2"/>`, "#eef1f8", 2, sh)
  + `<path d="M${x - 3} ${y0 + 14} V${y1 - 14} M${x + 3} ${y0 + 14} V${y1 - 14}" stroke="#aab1c4" stroke-width="1.5"/>`;
const crystal = (x, y, s, c, sh) => ink(`<path d="M${x} ${y} L${x - 5 * s} ${y - 12 * s} L${x} ${y - 24 * s} L${x + 5 * s} ${y - 12 * s}Z M${x - 6 * s} ${y} L${x - 13 * s} ${y - 8 * s} L${x - 9 * s} ${y - 15 * s} L${x - 3 * s} ${y - 6 * s}Z M${x + 6 * s} ${y} L${x + 13 * s} ${y - 9 * s} L${x + 10 * s} ${y - 17 * s} L${x + 3 * s} ${y - 7 * s}Z"/>`, c, 1.5, sh);
const lantern = (x, y, sh) => `<path d="M${x} ${y - 12} V${y}" stroke="${DK}" stroke-width="2"/>` + ink(`<rect x="${x - 6}" y="${y}" width="12" height="15" rx="3"/>`, "#ffc93c", 1.5, sh) + `<circle cx="${x}" cy="${y + 8}" r="12" fill="#ffc93c" opacity=".18"/>`;
const anvil = (x, y, sh) => ink(`<path d="M${x - 26} ${y - 26} H${x + 18} Q${x + 30} ${y - 26} ${x + 34} ${y - 20} H${x + 12} V${y - 14} H${x + 6} L${x + 12} ${y - 4} H${x + 16} V${y} H${x - 16} V${y - 4} H${x - 12} L${x - 6} ${y - 14} H${x - 12} V${y - 18} Q${x - 22} ${y - 20} ${x - 26} ${y - 26}Z"/>`, "#5b6266", 2, sh);
const chain = (x, y0, y1) => { let s = ""; for (let y = y0; y < y1; y += 11) s += `<ellipse cx="${x}" cy="${y + 5}" rx="${(y - y0) / 11 % 2 ? 2 : 4}" ry="6" fill="none" stroke="#8a8f94" stroke-width="2.5"/>`; return `<g stroke="${DK}">${s}</g>`; };
const padlock = (x, y, s = 1) => stroke(`<path d="M${x - 9 * s} ${y} V${y - 9 * s} A${9 * s} ${9 * s} 0 0 1 ${x + 9 * s} ${y - 9 * s} V${y}"/>`, "#b9c4c7", 3 * s)
  + ink(`<rect x="${x - 14 * s}" y="${y - 2 * s}" width="${28 * s}" height="${22 * s}" rx="${4 * s}"/>`, "#ffc93c", 2) + `<circle cx="${x}" cy="${y + 8 * s}" r="${3 * s}" fill="${DK}"/>`;
const cart = (x, y, sh) => ink(`<path d="M${x - 15} ${y - 18} H${x + 15} L${x + 11} ${y - 4} H${x - 11}Z"/>`, "#7a8288", 2, sh)
  + crystal(x - 4, y - 18, 0.45, "#e0457b") + `<circle cx="${x - 7}" cy="${y - 2}" r="4" fill="#3a3f44" stroke="${DK}" stroke-width="2"/><circle cx="${x + 7}" cy="${y - 2}" r="4" fill="#3a3f44" stroke="${DK}" stroke-width="2"/>`;

// A room's window, by stratum: an arch on top (bricks, marble), a mine's timber frame, the
// Tower's arch at the bottom (it's upside down), the Forge's iron.
function roomShape(id, x, y, w, h) {
  const l = x - w / 2, r = x + w / 2, b = y + h, a = w / 2;
  if (id === "tower") return `<path d="M${l} ${y} H${r} V${b - a * 0.5} Q${r} ${b} ${x} ${b} Q${l} ${b} ${l} ${b - a * 0.5}Z"/>`;
  if (id === "mines") return `<rect x="${l}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  if (id === "forge") return `<rect x="${l}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  return `<path d="M${l} ${b} V${y + a * 0.45} Q${l} ${y} ${x} ${y} Q${r} ${y} ${r} ${y + a * 0.45} V${b}Z"/>`;
}

function room(L, r, art) {
  const lk = LOOK[L.id], x = r.x, y = r.y, sh = `msh-${L.id}`;
  let s = "";
  if (r.kind === "fold") {
    // A stack of cleared rooms, folded: three small lit windows and the depths they hold.
    for (let k = 0; k < 3; k++) s += ink(`<rect x="${x - 30 + k * 21}" y="${y + 6}" width="18" height="16" rx="3"/>`, lk.lit, 1.5);
    s += text(x, y + 38, `${r.from}–${r.to}`, 11, "#f3efe4", `stroke="${DK}" stroke-width="3" paint-order="stroke"`);
    if (r.megas) s += text(x + ROOM_W / 2 + 12, y + 22, "👑", 14, "#ffc93c");
    return s;
  }
  const w = ROOM_W, h = ROOM_H;
  const frame = roomShape(L.id, x, y - 4, w + 10, h + 8), win = roomShape(L.id, x, y, w, h);
  let fill = "#070b0d", num = "#f3efe455";
  if (r.state === "done") { fill = lk.lit; num = DK; }
  if (r.state === "here") {
    fill = "#ff5a4e"; num = "#fff";
    s += `<g class="map-here" fill="#ff5a4e" opacity=".35">${roomShape(L.id, x, y - 9, w + 22, h + 18)}</g>`;
  }
  s += `<g opacity="${r.fade}">`;
  // The Mines' rooms are tunnel mouths with a timber frame; the others are windows in a frame.
  if (L.id === "mines") s += ink(`<rect x="${x - w / 2 - 7}" y="${y - 7}" width="9" height="${h + 9}"/><rect x="${x + w / 2 - 2}" y="${y - 7}" width="9" height="${h + 9}"/><rect x="${x - w / 2 - 10}" y="${y - 10}" width="${w + 20}" height="9"/>`, lk.frame2, 1.5, sh);
  else s += ink(frame, lk.frame, 2, sh);
  s += ink(win, fill, 1.5);
  if (r.state !== "dark") s += `<g fill="url(#mglow)">${win}</g>`;
  s += text(x, y + (r.state === "done" && r.stars ? 21 : 28), String(r.n), r.n >= 100 ? 14 : 18, num);
  if (r.state === "done" && r.stars) s += text(x, y + 36, `★${r.stars}`, 11, "#8a5a14");
  if (r.state === "here") s += text(x, y + 39, r.stars ? `★${r.stars}` : "", 10, "#fff");
  s += "</g>";
  // The boss at this depth peeks out beside its room: the mega boss (crowned) big, powering up
  // smaller; a silhouette in the dark.
  if (r.stage && art.boss) {
    const big = r.stage === 3, size = big ? 46 : 26 + r.stage * 4, side = L.id === "mines" && x < W / 2 ? -1 : 1;
    const bx = x + side * (w / 2 + size * 0.38), by = y + h - size * 0.42;
    const b = art.boss(r.n);
    // (The mega form wears its own crown.)
    s += r.state === "dark" ? `<g filter="url(#msil)">${nest(b, bx, by, size)}</g>` : nest(b, bx, by, size);
  }
  return s;
}

// The Legend's door: a stone arch, dim and padlocked until it's due; glowing gold when the Legend
// awaits; all gold with a 🌟 (and the golden boss beside it) once it's beaten.
function legendDoor(L, art) {
  const g = L.legend, x = W / 2, y = g.y, w = 64, h = 82, tower = L.id === "tower";
  const shape = tower ? `<path d="M${x - w / 2} ${y} H${x + w / 2} V${y + h - w / 2} A${w / 2} ${w / 2} 0 0 1 ${x - w / 2} ${y + h - w / 2}Z"/>`
    : `<path d="M${x - w / 2} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2} V${y + h}Z"/>`;
  const inner = tower ? `<path d="M${x - w / 2 + 8} ${y + 6} H${x + w / 2 - 8} V${y + h - w / 2} A${w / 2 - 8} ${w / 2 - 8} 0 0 1 ${x - w / 2 + 8} ${y + h - w / 2}Z"/>`
    : `<path d="M${x - w / 2 + 8} ${y + h} V${y + w / 2} A${w / 2 - 8} ${w / 2 - 8} 0 0 1 ${x + w / 2 - 8} ${y + w / 2} V${y + h}Z"/>`;
  let s = "";
  if (g.state === "locked") {
    s += ink(shape, "#4a4f55", 2.5, `msh-${L.id}`) + ink(inner, "#1d2226", 1.5) + padlock(x, y + h * 0.5, 0.8);
    return `<g opacity=".8">${s}</g>`;
  }
  s += `<ellipse class="map-glow" cx="${x}" cy="${y + h / 2}" rx="${w}" ry="${h * 0.75}" fill="url(#mgold)"/>`;
  s += ink(shape, "#c8901c", 2.5, `msh-${L.id}`);
  s += g.state === "beaten" ? ink(inner, "#ffd23f", 1.5, `msh-${L.id}`) + text(x, y + h * 0.64, "🌟", 22, "#fff")
    : ink(inner, "#fff2b8", 1.5) + text(x, y + h * 0.66, "?", 24, "#c8901c");
  if (g.state === "beaten" && art.legend) s += nest(art.legend, x + w / 2 + 30, y + h - 26, 52);
  return s;
}

// Each stratum's scenery, under its rooms: props in its head and foot, and what runs down it.
function scenery(L, end) {
  const id = L.id, sh = `msh-${id}`, foot = L.h - 6, rows = L.rows, top = HEAD - 14, bottom = L.legend ? L.legend.y - 10 : end;
  let back = "", front = "";
  if (id === "cellar") {
    back += barrel(84, 100, sh) + barrel(110, 100, sh) + crate(258, 100, 26, sh) + crate(286, 100, 30, sh) + crate(271, 74, 22, sh);
    front += barrel(48, foot, sh) + crate(80, foot, 28, sh) + barrel(286, foot, sh) + barrel(314, foot, sh) + barrel(300, foot - 34, sh);
    back += lantern(130, 52, sh) + lantern(230, 52, sh);
  } else if (id === "hall") {
    back += scale(84, 100, sh) + scale(276, 100, sh);
    back += column(118, top, bottom, sh) + column(242, top, bottom, sh);
    front += `<rect x="0" y="${foot - 8}" width="${W}" height="10" fill="#cfd6e6" opacity=".25"/>`;
  } else if (id === "mines") {
    // Crystal veins across the rock, and the cart track zigzagging from room to room.
    back += `<path d="M0 ${top + 40} L60 ${top + 70} L40 ${top + 130} L110 ${top + 190} M360 ${top + 90} L300 ${top + 150} L330 ${top + 230} L270 ${top + 300}" stroke="#e0457b" stroke-width="3" fill="none" opacity=".45"/>`;
    back += crystal(70, 96, 1.2, "#e0457b", sh) + crystal(300, 96, 1.1, "#b14bd6", sh) + crystal(112, 96, 0.7, "#8f5cff", sh) + lantern(180, 50, sh);
    const pts = rows.map((r) => `${r.x},${r.y + ROOM_H + 4}`);
    const path = `<polyline points="${W / 2},${HEAD - 18} ${pts.join(" ")} ${W / 2},${bottom}"/>`;
    back += `<g fill="none" stroke-linejoin="round"><g stroke="#5b3a1e" stroke-width="14" stroke-dasharray="3 6">${path}</g><g stroke="${DK}" stroke-width="10">${path}</g><g stroke="#a7adb3" stroke-width="7">${path}</g><g stroke="#2a2f3a" stroke-width="3">${path}</g></g>`;
    const here = rows.find((r) => r.state === "here");
    if (here) front += cart(here.x + (here.x < W / 2 ? -54 : 54), here.y + ROOM_H + 6, sh);
    front += crystal(50, foot, 1.3, "#b14bd6", sh) + crystal(316, foot, 1.2, "#e0457b", sh);
  } else if (id === "tower") {
    // An upside-down tower: its base (the widest part) holds the ceiling, its stone body goes
    // down past every depth, and its battlements and flag hang at the bottom.
    const l = 104, r = 256, y0 = top - 14, yb = L.legend.y + 96;
    back += ink(`<rect x="${l - 14}" y="${y0 - 20}" width="${r - l + 28}" height="22" rx="3"/>`, "#8c999b", 2.5, sh);
    back += ink(`<rect x="${l}" y="${y0}" width="${r - l}" height="${yb - y0}"/>`, "#6f7c7f", 2.5, sh);
    back += `<rect x="${l}" y="${y0}" width="${r - l}" height="${yb - y0}" fill="url(#mblocks)"/>`;
    back += ink(`<rect x="${l - 8}" y="${yb}" width="${r - l + 16}" height="14" rx="2"/>`, "#8c999b", 2.5, sh);
    let m = "";
    for (let k = 0; k < 5; k++) m += `<rect x="${l - 8 + k * ((r - l + 16 - 22) / 4)}" y="${yb + 13}" width="22" height="18" rx="2"/>`;
    back += ink(m, "#8c999b", 2.5, sh);
    // The flag hangs from a pole pointing down.
    back += `<path d="M${W / 2} ${yb + 30} V${yb + 92}" stroke="${DK}" stroke-width="5"/><path d="M${W / 2} ${yb + 30} V${yb + 92}" stroke="#c9b48a" stroke-width="2.5"/>`;
    back += ink(`<path d="M${W / 2 + 2} ${yb + 92} L${W / 2 + 40} ${yb + 82} L${W / 2 + 2} ${yb + 66}Z"/>`, "#ff5a4e", 2, sh) + text(W / 2 + 16, yb + 84, "×", 13, "#fff", `transform="rotate(180 ${W / 2 + 16} ${yb + 80})"`);
  } else if (id === "forge") {
    back += chain(70, 0, 96) + chain(96, 0, 70) + chain(264, 0, 76) + chain(290, 0, 100);
    back += anvil(70, 104, sh) + anvil(288, 104, sh);
    front += `<rect class="map-lava" x="0" y="${L.h - 70}" width="${W}" height="70" fill="url(#mlava)"/>`;
    front += anvil(60, foot - 14, sh) + anvil(300, foot - 14, sh);
  }
  return { back, front };
}

// Draws one layer as SVG. art: { boss(n) → svg of the boss at that depth, legend → the golden
// boss's svg, monster(name) → svg, captain → the captain's svg (shown by the current stratum's
// room), } (app.js passes the game's own drawings; the test passes monsters.js's).
export function layerSvg(L, art = {}) {
  const id = L.id, sh = `msh-${id}`;
  const defs = `<defs><linearGradient id="${sh}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="mglow" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="mgold"><stop offset="0" stop-color="#ffd23f" stop-opacity=".7"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
    <linearGradient id="mlava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1a" stop-opacity="0"/><stop offset=".7" stop-color="#ff6a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb02e" stop-opacity=".8"/></linearGradient>
    <linearGradient id="mfade-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05090b" stop-opacity=".7"/><stop offset="1" stop-color="#05090b" stop-opacity="0"/></linearGradient>
    <pattern id="mblocks" width="38" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 H38 M0 11 H38 M19 0 V11 M0 11 V22" stroke="${DK}" stroke-width="1.6" opacity=".55" fill="none"/></pattern>
    <filter id="msil"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter></defs>`;
  const plaque = (dim) => ink(`<rect x="70" y="10" width="${W - 140}" height="36" rx="10"/>`, dim ? "#2a2f33" : "#f3efe4", 2.5, sh)
    + text(W / 2, 34, L.name.replace(/^The /, ""), L.name.length > 18 ? 13 : 15, dim ? "#8a9296" : DK);
  if (!L.open) {
    // Rock, with a padlock: it opens after the stratum above.
    // The Forge glows through the rock even before it opens: its lava is the bottom of the earth.
    const hint = id === "forge" ? `<rect class="map-lava" x="0" y="${L.h - 60}" width="${W}" height="60" fill="url(#mlava)"/>` + chain(40, 0, 70) + chain(320, 0, 84) : "";
    const s = `<rect width="${W}" height="${L.h}" fill="#05090b" opacity=".55"/>` + hint + plaque(true) + padlock(W / 2, 92, 1.4)
      + (L.lock ? text(W / 2, 150, `Opens after ${L.lock.after.replace(/^The /, "the ")}`, 11, "#c9c2b8") : "");
    return `<svg class="map-svg" viewBox="0 0 ${W} ${L.h}" role="img" aria-label="${esc(L.label)}">${defs}${s}</svg>`;
  }
  const end = HEAD + L.rows.length * ROW;
  const sc = scenery(L, end);
  let s = sc.back;
  // The shaft: a dark well behind the rooms (the Mines' is its track), fading out under the last.
  if (id !== "mines" && id !== "tower") s += `<rect x="${W / 2 - 14}" y="${HEAD - 14}" width="28" height="${end - HEAD + 14}" fill="#05090b" opacity=".55"/>`
    + `<rect x="${W / 2 - 14}" y="${end}" width="28" height="${FADE}" fill="url(#mfade-${id})"/>`;
  for (const r of L.rows) s += room(L, r, art);
  // The captain stands by the room you're up to, in the stratum you play.
  const here = L.rows.find((r) => r.state === "here");
  if (here && L.current && art.captain) {
    const left = id === "mines" ? here.x > W / 2 : true;
    s += nest(art.captain, here.x + (left ? -1 : 1) * (ROOM_W / 2 + 26), here.y + ROOM_H - 16, 40);
  }
  s += legendDoor(L, art);
  // The stratum's own monsters along its sides: met ones drawn, unmet ones a "?".
  for (const m of L.monsters) {
    if (m.met && art.monster) s += `<circle cx="${m.x}" cy="${m.y + 20}" r="19" fill="#05090b" opacity=".35"/>` + nest(art.monster(m.n), m.x, m.y + 16, 42);
    else s += `<circle cx="${m.x}" cy="${m.y + 18}" r="15" fill="#05090b" opacity=".55" stroke="#f3efe433" stroke-width="2"/>` + text(m.x, m.y + 25, "?", 18, "#f3efe466");
  }
  s += sc.front + plaque(false);
  return `<svg class="map-svg" viewBox="0 0 ${W} ${L.h}" role="img" aria-label="${esc(L.label)}">${defs}${s}</svg>`;
}

// The art the map uses, from monsters.js: each depth's boss form, the golden boss, and the
// stratum's monsters. app.js adds the captain.
export function mapArt(wing) {
  const cache = {};
  return {
    boss: (n) => (cache[n % 5 || 5] = cache[n % 5 || 5] || svg(bossAt(wing, n))),
    legend: svg(bossAt(wing, 1, true)),
    monster: (name) => svg(MON.find((m) => m.n === name))
  };
}
