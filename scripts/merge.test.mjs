// Tests for js/merge.js (combining two copies of a linked player's progress; DESIGN.md §15.4).
// Run by `npm run check`, or alone: node --test scripts/merge.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { toRecord, merge, adopt, fromRecord, canon, pack, unpack, walletOf, newerRun, RECORD_VERSION, SYNCED_KEYS, LOCAL_KEYS } from "../js/merge.js";
import { OWN_KEYS, DUNGEON_VERSION } from "../js/store.js";
import { rewardOf, noteEvent, placeOldSurprises, placeOldQuips, freshAchievements, award, paysFor } from "../js/achievements.js";
import { QUIPS } from "../js/moments.js";
import { purseOf, empty as emptyCounter, TOKENS, enough, putDown, payMany } from "../js/shop.js";
import { busyRecord, busyPlayer, bigRecord, exitedRun, DEVICES } from "./sync-size.mjs";

const clone = (x) => JSON.parse(JSON.stringify(x));
const empty = () => ({
  settings: { band: "kinder", sfx: true, voice: true }, facts: {}, heroes: { captain: 2, color: "#ffc93c", rescued: [2], cracks: {} },
  wings: {}, bestiary: {}, dungeon: DUNGEON_VERSION, spells: { templates: {}, reversed: {}, cast: 0 }, told: {},
  moments: { decks: {}, heard: {}, debut: [], dry: 0, last: null, captains: [], named: [2] },
  wallet: 0, items: { have: {}, slots: [null, null, null] }, wardrobe: { owned: [], wear: {} }, shop: { stock: [] }
});
// A device: its saved data and the last record it merged.
const device = (id, data = empty(), base = null) => ({ id, data, base });
// One sync, as sync.js does it: this device's record merged with the server's, kept as the base.
function sync(dev, server) {
  const mine = toRecord(dev.data, dev.base, dev.id), rec = merge(dev.base ? mine : adopt(mine, server), server);
  dev.data = fromRecord(rec, dev.data);
  dev.base = rec;
  return rec;
}
const now = 29916667 * 60000; // on a whole minute, as the record keeps times
function answer(dev, key, { ok = true, ms = 2000, t = now, b } = {}) {
  const f = dev.data.facts[key] = dev.data.facts[key] || { b: 0, n: 0, c: 0, ms: 0, t: 0 };
  f.n++; if (ok) f.c++; f.ms = ms; f.t = t; f.b = b ?? (ok ? Math.min(4, f.b + 1) : 0);
}

test("every saved key is synced or kept on the device on purpose", () => {
  assert.deepEqual([...SYNCED_KEYS, ...LOCAL_KEYS].sort(), [...OWN_KEYS].sort());
});

// The record's shape, so a change to it can't go out without a new RECORD_VERSION: older apps
// would drop what they don't know when they merge and save it back.
const SHAPE = {
  1: ["best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "reg", "spells", "told", "v", "wallet", "wings"],
  2: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "reg", "spells", "told", "v", "wallet", "wings"],
  3: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "reg", "spells", "told", "v", "wallet", "wings"],
  4: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "spells", "told", "v", "wallet", "wings"],
  // 5: the same keys; ach.e holds the stratum secrets' ids ("surprise:zero@cellar").
  5: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "spells", "told", "v", "wallet", "wings"],
  // 6: the same keys; ach.e holds Quip Fan once for each hero ("surprise:quips@2").
  6: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "spells", "told", "v", "wallet", "wings"],
  // 7: the run left with Exit the dungeon (run), when there is one.
  7: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "run", "spells", "told", "v", "wallet", "wings"],
  // 8: the same keys; a fact mastered once keeps top: 1 in its rest, from either copy.
  8: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "run", "spells", "told", "v", "wallet", "wings"],
  // 9: the same keys; the Tower's steps count is in its reordered path's order (wings.tower.path 2,
  // kept), and an older copy is converted before merging.
  9: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "run", "spells", "told", "v", "wallet", "wings"],
  // 10: the same keys; the Cellar's steps count is in its reordered path's order too.
  10: ["ach", "best", "bestiary", "dungeon", "facts", "items", "moments", "owned", "plush", "reg", "run", "spells", "told", "v", "wallet", "wings"]
};
// Inside the record's achievements, by version (3 added the practice days and comebacks).
const ACH_SHAPE = { 2: ["e", "s"], 3: ["c", "d", "e", "s"], 4: ["c", "d", "e", "s"], 5: ["c", "d", "e", "s"], 6: ["c", "d", "e", "s"], 7: ["c", "d", "e", "s"], 8: ["c", "d", "e", "s"], 9: ["c", "d", "e", "s"], 10: ["c", "d", "e", "s"] };
test("the record's shape matches its version", () => {
  const rec = busyRecord();
  assert.equal(rec.v, RECORD_VERSION);
  assert.deepEqual(Object.keys(rec).sort(), SHAPE[RECORD_VERSION], "the record's keys changed: bump RECORD_VERSION and add its SHAPE");
  assert.deepEqual(Object.keys(rec.ach).sort(), ACH_SHAPE[RECORD_VERSION], "the record's achievements changed: bump RECORD_VERSION");
});

test("facts: seen and right add up per device; box and time come from the latest practice", () => {
  const a = device("a"), b = device("b");
  answer(a, "+3,4", { t: now }); answer(a, "+3,4", { t: now + 60000 });
  answer(b, "+3,4", { ok: false, t: now + 120000, ms: 5000 });
  let server = sync(a, null);
  server = sync(b, server);
  server = sync(a, server);
  for (const d of [a, b]) {
    const f = d.data.facts["+3,4"];
    assert.equal(f.n, 3); assert.equal(f.c, 2);
    assert.equal(f.b, 0, "b's miss was the latest");
    assert.equal(f.ms, 5000);
    assert.equal(f.t, now + 120000);
  }
  // More practice after syncing adds on top, and syncing again counts nothing twice.
  answer(a, "+3,4", { t: now + 180000, b: 1 });
  for (let i = 0; i < 3; i++) { server = sync(a, server); server = sync(b, server); }
  assert.equal(b.data.facts["+3,4"].n, 4);
  assert.equal(b.data.facts["+3,4"].b, 1);
  // Times are kept to the minute, averages to ten milliseconds.
  answer(a, "+1,1", { t: now + 61234, ms: 1234 });
  server = sync(a, server);
  assert.equal(a.data.facts["+1,1"].t, now + 60000);
  assert.equal(a.data.facts["+1,1"].ms, 1200);
});

test("facts: mastered on either device stays mastered, whichever practised last", () => {
  const a = device("a"), b = device("b");
  answer(a, "+3,4", { t: now, b: 3 });
  let server = sync(a, null);
  server = sync(b, server);
  // a masters it; b, not synced since, misses it later: b's box 0 is the latest, but a's box 4 counts.
  answer(a, "+3,4", { t: now + 60000, b: 4 });
  answer(b, "+3,4", { ok: false, t: now + 120000, b: 0 });
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    const f = d.data.facts["+3,4"];
    assert.equal(f.b, 0, "the latest practice still sets the box");
    assert.equal(f.top, 1, "but it was mastered");
  }
  // Practised back up to box 4, the mark isn't needed in the record; on the device it stays.
  answer(b, "+3,4", { t: now + 180000, b: 4 });
  server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.facts["+3,4"].b, 4);
  // Merging is still order-independent and idempotent with the mark.
  const x = sync(device("x"), null);
  assert.equal(canon(merge(server, x)), canon(merge(x, server)));
  assert.equal(canon(merge(server, server)), canon(server));
});

test("settings: the latest edit wins, by the edit counter, not the clock", () => {
  const a = device("a"), b = device("b");
  let server = sync(a, null);
  server = sync(b, server);
  a.data.settings.voice = false;
  server = sync(a, server);
  b.data.settings.sfx = false; // a different setting: both stay
  server = sync(b, server);
  server = sync(a, server);
  for (const d of [a, b]) { assert.equal(d.data.settings.voice, false); assert.equal(d.data.settings.sfx, false); }
  // b changes voice back after seeing a's change: b's is later.
  b.data.settings.voice = true;
  server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.settings.voice, true);
});

test("settings: the music pick (the jukebox) syncs like any setting, latest edit wins", () => {
  const a = device("a"), b = device("b");
  let server = sync(a, null);
  server = sync(b, server);
  assert.equal(a.data.settings.music, undefined); // an old save without it: the game reads it as "off"
  a.data.settings.music = "toybox";
  server = sync(a, server); server = sync(b, server);
  assert.equal(b.data.settings.music, "toybox");
  b.data.settings.music = "chip"; // b changes it after seeing a's: b's wins
  a.data.settings.sfx = false; // and a changes something else meanwhile: both stay
  server = sync(b, server); server = sync(a, server); server = sync(b, server);
  for (const d of [a, b]) { assert.equal(d.data.settings.music, "chip"); assert.equal(d.data.settings.sfx, false); }
  b.data.settings.music = "off";
  server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.settings.music, "off");
});

test("wings: stars, depths, chapters and steps' waits only grow; boss wins add up; the Legend keeps the earliest", () => {
  const a = device("a"), b = device("b");
  a.data.wings.cellar = { boss: 2, best: 5, stars: [3, 1, 2], depth: 3, depthStars: { 1: 9, 2: 6 }, megas: 0, steps: 4, path: 2, waits: { "Make 10": 1, "Coins": 3 } };
  b.data.wings.cellar = { boss: 1, best: 6, stars: [1, 3], depth: 2, depthStars: { 1: 12 }, megas: 1, steps: 3, path: 2, legendOpen: true, waits: { "Make 10": 2, "Shapes": 1 } };
  b.data.wings.hall = { boss: 0, best: 1, unlocked: true };
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  const w = a.data.wings.cellar;
  assert.deepEqual([w.boss, w.best, w.depth, w.megas, w.steps], [3, 6, 3, 1, 4]);
  assert.deepEqual(w.stars, [3, 3, 2]);
  assert.deepEqual(w.depthStars, { 1: 12, 2: 6 });
  assert.deepEqual(w.waits, { "Make 10": 2, "Coins": 3, "Shapes": 1 }, "the runs each step waited only grow");
  assert.deepEqual(b.data.wings.cellar.waits, w.waits, "both devices agree");
  assert.equal(w.legendOpen, true);
  assert.equal(a.data.wings.hall.unlocked, true);
  a.data.wings.cellar.legend = now + 5; delete a.data.wings.cellar.legendOpen;
  b.data.wings.cellar.legend = now + 9;
  server = sync(a, server); server = sync(b, server);
  assert.equal(b.data.wings.cellar.legend, now + 5);
  assert.equal(b.data.wings.cellar.legendOpen, undefined, "beaten: no longer just open");
});

test("wings: the Tower's reordered path (2026-12-05): an old-order steps count is converted before it's merged", () => {
  // a updated and converted on load to path 2 (old 4, × to Division, was 5 there: rounding and
  // adding within 1000 came first); path 3 put Two-step problems after Division, so 5 is still 5.
  const a = device("a"), b = device("b");
  a.data.wings.tower = { boss: 1, best: 6, megas: 0, steps: 5, kept: 5, path: 2 };
  // b still has the old order's count (saved before the update): old 6 opened Fractions, which
  // is new step 9 (Area and perimeter and Two-step problems, now before it, open with it).
  b.data.wings.tower = { boss: 2, best: 6, megas: 1, steps: 6 };
  let server = sync(b, null);
  assert.equal(server.wings.tower.path, 3, "the record is in the new order");
  assert.deepEqual([server.wings.tower.steps, server.wings.tower.kept], [9, 9]);
  server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual([d.data.wings.tower.steps, d.data.wings.tower.kept, d.data.wings.tower.path], [9, 9, 3], "not max(5, 6) read in the wrong order");
  // An old record (a server copy from before the update) merged with a converted one: converted too.
  const old = { ...clone(server), wings: { tower: { boss: { c: 3 }, best: 6, megas: 1, steps: 9 } } };
  const m = merge(old, server);
  assert.deepEqual([m.wings.tower.steps, m.wings.tower.kept, m.wings.tower.path], [11, 11, 3], "old 9 (Shapes) is every step");
  assert.equal(canon(merge(m, m)), canon(m), "merging it again changes nothing");
  // A stratum whose path didn't move keeps its count as it is.
  const c = device("c");
  c.data.wings.mines = { boss: 1, best: 6, steps: 4 };
  assert.deepEqual(sync(c, null).wings.mines.steps, 4);
  assert.equal(sync(c, null).wings.mines.path, undefined);
});

test("wings: the Cellar's reordered path (2026-12-07): an old-order steps count is converted before it's merged", () => {
  // b saved before the update: old 4 (to 10 and some more) opens new 8 (Count to 100, which took
  // its counting by 10s); a converted on load, at new 5 (to Within 10).
  const a = device("a"), b = device("b");
  a.data.wings.cellar = { boss: 1, best: 6, megas: 1, steps: 5, kept: 5, path: 2 };
  b.data.wings.cellar = { boss: 2, best: 6, megas: 1, steps: 4 };
  let server = sync(b, null);
  assert.deepEqual([server.wings.cellar.steps, server.wings.cellar.kept, server.wings.cellar.path], [8, 8, 2]);
  server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual([d.data.wings.cellar.steps, d.data.wings.cellar.kept, d.data.wings.cellar.path], [8, 8, 2], "not max(4, 5) read in the wrong order");
  const old = { ...clone(server), wings: { cellar: { boss: { c: 3 }, best: 6, megas: 1, steps: 6 } } };
  const m = merge(old, server);
  assert.deepEqual([m.wings.cellar.steps, m.wings.cellar.kept, m.wings.cellar.path], [9, 9, 2], "old 6 (Coins) is every step");
  assert.equal(canon(merge(m, m)), canon(m), "merging it again changes nothing");
});

test("wings: the Legend's depth and its trial only grow, and go once it's beaten", () => {
  const a = device("a"), b = device("b");
  a.data.wings.cellar = { boss: 1, best: 6, depth: 25, legendAt: 25 };
  let server = sync(a, null); server = sync(b, server);
  // a loses it nearly right (3 down); b, apart, loses it lower (5 down): the farther one stands.
  a.data.wings.cellar.legendAt = 28; a.data.wings.cellar.legendFrom = 25;
  b.data.wings.cellar.legendAt = 30; b.data.wings.cellar.legendFrom = 25;
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) { assert.equal(d.data.wings.cellar.legendAt, 30); assert.equal(d.data.wings.cellar.legendFrom, 25); }
  const x = sync(device("x"), null);
  assert.equal(canon(merge(server, x)), canon(merge(x, server)));
  b.data.wings.cellar.legend = now + 1; delete b.data.wings.cellar.legendAt; delete b.data.wings.cellar.legendFrom;
  server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.wings.cellar.legend, now + 1);
  assert.ok(!("legendAt" in a.data.wings.cellar) && !("legendFrom" in a.data.wings.cellar), "beaten: no depth to wait at");
});

test("wings: the Legendary Rift keeps the first win's depth and the best score", () => {
  const a = device("a"), b = device("b");
  a.data.wings.cellar = { boss: 1, best: 6, depth: 26, legend: now + 1, legendDepth: 25, riftBest: { r: 14, n: 18, t: now + 2 } };
  b.data.wings.cellar = { boss: 1, best: 6, depth: 31, legend: now + 5, legendDepth: 30, riftBest: { r: 17, n: 18, t: now + 9 } };
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.equal(d.data.wings.cellar.legendDepth, 25, "the first win's depth");
    assert.deepEqual(d.data.wings.cellar.riftBest, { r: 17, n: 18, t: now + 9 }, "the better score");
  }
  const x = sync(device("x"), null);
  assert.equal(canon(merge(server, x)), canon(merge(x, server)));
  assert.equal(canon(merge(server, server)), canon(server));
});

test("bestiary: met keeps the earliest, beaten adds up", () => {
  const a = device("a"), b = device("b");
  a.data.bestiary.Plusquito = { met: now + 10, beaten: 2 };
  b.data.bestiary.Plusquito = { met: now, beaten: 1 };
  b.data.bestiary.Minustaur = { met: now, beaten: 0 };
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  assert.deepEqual(a.data.bestiary.Plusquito, { met: now, beaten: 3 });
  assert.deepEqual(a.data.bestiary.Minustaur, { met: now, beaten: 0 });
});

test("heroes: the latest edit wins, so a cursed captain leaves the team everywhere", () => {
  const a = device("a"), b = device("b");
  let server = sync(a, null); server = sync(b, server);
  a.data.heroes.rescued.push(5); a.data.heroes.cracks = { 7: 1 };
  server = sync(a, server); server = sync(b, server);
  assert.deepEqual(b.data.heroes.rescued, [2, 5]);
  assert.deepEqual(b.data.heroes.cracks, { 7: 1 });
  // b loses with captain 2: cursed, off the team.
  b.data.heroes = { ...b.data.heroes, captain: null, rescued: [5], cracks: { 7: 1 } };
  server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.heroes.captain, null);
  assert.deepEqual(a.data.heroes.rescued, [5]);
  assert.equal(a.data.heroes.color, "#ffc93c");
});

test("moments, told, spells and the wardrobe", () => {
  const a = device("a"), b = device("b");
  a.data.moments.heard = { 3: ["Ta-da!"] }; a.data.moments.captains = [2]; a.data.moments.decks = { 3: ["x", "y"] };
  b.data.moments.heard = { 3: ["Hey!"], 4: ["Shields up!"] }; b.data.moments.named = [2, 4];
  a.data.told = { pick: 1, deeper: 3 }; b.data.told = { pick: 2 };
  a.data.spells = { templates: { 3: [[{ x: 0, y: 0, id: 0 }]] }, reversed: { 3: 2 }, cast: 10 };
  b.data.spells = { templates: {}, reversed: { 3: 1, 9: 1 }, cast: 4 };
  a.data.wardrobe = { owned: ["crown"], wear: { 2: { head: "crown" } } };
  b.data.wardrobe = { owned: ["bow"], wear: {} };
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.deepEqual([...d.data.moments.heard[3]].sort(), ["Hey!", "Ta-da!"]);
    assert.deepEqual(d.data.moments.heard[4], ["Shields up!"]);
    assert.deepEqual(d.data.moments.captains, [2]);
    assert.deepEqual([...d.data.moments.named].sort(), [2, 4]);
    assert.deepEqual(d.data.told, { pick: 2, deeper: 3 });
    assert.deepEqual(d.data.spells.reversed, { 3: 3, 9: 1 });
    assert.equal(d.data.spells.cast, 14);
    assert.deepEqual([...d.data.wardrobe.owned].sort(), ["bow", "crown"]);
    assert.deepEqual(d.data.wardrobe.wear, { 2: { head: "crown" } });
  }
  assert.deepEqual(a.data.moments.decks, { 3: ["x", "y"] });
  // The learned handwriting stays on its device.
  assert.equal(Object.keys(b.data.spells.templates).length, 0);
  assert.equal(Object.keys(a.data.spells.templates).length, 1);
  // Plushies owned only grow: one found on each device, both have both, and Pluffy stays.
  a.data.wardrobe.plush = ["pluffy", "mootaur"];
  b.data.wardrobe.plush = ["pluffy", "chompy"];
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual([...d.data.wardrobe.plush].sort(), ["chompy", "mootaur", "pluffy"]);
  // Losing one on a device (an old save) never takes it away.
  b.data.wardrobe.plush = ["pluffy"];
  server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual([...d.data.wardrobe.plush].sort(), ["chompy", "mootaur", "pluffy"]);
  // Taking everything off syncs too.
  b.data.wardrobe.wear = {};
  server = sync(b, server); server = sync(a, server);
  assert.deepEqual(a.data.wardrobe.wear, {});
});

test("the wallet: coins found on two devices add up, and syncing never makes or loses any", () => {
  const a = device("a"), b = device("b");
  a.data.wallet = 50;
  let server = sync(a, null);
  server = sync(b, server);
  assert.equal(b.data.wallet, 50);
  b.data.wallet += 30; // b finds 30
  a.data.wallet -= 20; // a spends 20
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.wallet, 60); assert.equal(b.data.wallet, 60);
  // Syncing again and again, in any order, changes nothing.
  for (let i = 0; i < 4; i++) { server = sync(i % 2 ? a : b, server); }
  assert.equal(a.data.wallet, 60); assert.equal(b.data.wallet, 60);
  assert.equal(walletOf(server), 60);
});

test("the wallet: the same coins spent on two devices while apart never go below zero, and later finds count", () => {
  const a = device("a"), b = device("b");
  a.data.wallet = 40;
  let server = sync(a, null); server = sync(b, server);
  a.data.wallet -= 40; b.data.wallet -= 40; // both spend it all, apart
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  assert.equal(a.data.wallet, 0); assert.equal(b.data.wallet, 0);
  a.data.wallet += 15;
  server = sync(a, server); server = sync(b, server);
  assert.equal(b.data.wallet, 15, "found after the overspend: not swallowed by it");
});

test("items: each item is a ledger like the wallet; the slots go by the latest edit", () => {
  const a = device("a"), b = device("b");
  a.data.items = { have: { shield: 2, pie: 1 }, slots: ["shield", null, null] };
  let server = sync(a, null); server = sync(b, server);
  assert.deepEqual(b.data.items.have, { shield: 2, pie: 1 });
  b.data.items.have.pie = 0; // b eats the pie
  a.data.items.have.shield = 3; // a finds a shield
  server = sync(b, server); server = sync(a, server); server = sync(b, server);
  for (const d of [a, b]) assert.deepEqual(d.data.items.have, { shield: 3 });
  assert.deepEqual(b.data.items.slots, ["shield", null, null]);
});

// Buying more than one item at Trollar's shop (shop.js payMany), as app.js does it: the wallet
// loses price × n, and n of the item are gained in one go.
function buyMany(dev, id, price, n) {
  const purse = purseOf(dev.data.wallet), counter = emptyCounter();
  for (const t of TOKENS) while (counter[t.k] < purse[t.k] && !enough(counter, price * n)) putDown(purse, counter, t.k, price * n);
  const r = payMany(purse, counter, price, n, { kind: "item", id });
  assert.ok(r.ok);
  dev.data.wallet = r.wallet;
  dev.data.items.have[id] = (dev.data.items.have[id] || 0) + r.n;
  return r;
}
test("the shop: buying 3 at once spends exactly 3 × the price and adds exactly 3, and syncing neither doubles nor loses any", () => {
  const a = device("a"), b = device("b");
  a.data.wallet = 250; a.data.items.have = { pie: 1 };
  let server = sync(a, null); server = sync(b, server);
  const r = buyMany(a, "pie", 35, 3); // $1.05 for three pies
  assert.equal(r.n, 3); assert.equal(a.data.wallet, 145); assert.equal(a.data.items.have.pie, 4);
  b.data.wallet += 20; // b finds 20¢ meanwhile
  buyMany(b, "shield", 45, 2); // and b buys two shields: 90¢
  b.data.items.have.pie -= 1; // and b eats a pie
  for (let i = 0; i < 6; i++) server = sync(i % 2 ? b : a, server);
  for (const d of [a, b]) {
    assert.equal(d.data.wallet, 250 - 105 + 20 - 90, "each purchase spent once");
    assert.deepEqual(d.data.items.have, { pie: 3, shield: 2 }, "each purchase's items counted once");
  }
  assert.equal(walletOf(server), 75);
  // Syncing the same records again, in any order, changes nothing.
  const ra = toRecord(a.data, a.base, "a"), rb = toRecord(b.data, b.base, "b");
  assert.equal(walletOf(merge(ra, rb)), 75); assert.equal(walletOf(merge(rb, merge(ra, rb))), 75);
});

// An achievement awarded on a device, as app.js does it: recorded, and its reward added at once.
function earn(dev, id, t = now) {
  const ach = dev.data.achievements = dev.data.achievements || { earned: {}, seen: [] };
  if (ach.earned[id]) return;
  ach.earned[id] = t;
  const r = rewardOf(id);
  dev.data.wallet += r.cents;
  for (const [k, n] of Object.entries(r.items)) dev.data.items.have[k] = (dev.data.items.have[k] || 0) + n;
  if (r.piece && !dev.data.wardrobe.owned.includes(r.piece)) dev.data.wardrobe.owned.push(r.piece);
}

test("achievements: earned ones only grow, keep the earliest time, and seen only grows", () => {
  const a = device("a"), b = device("b");
  earn(a, "master:make10", now);
  let server = sync(a, null); server = sync(b, server);
  assert.deepEqual(b.data.achievements.earned, { "master:make10": now });
  earn(b, "master:bonds", now + 60000);
  earn(a, "master:doubles", now + 120000);
  earn(b, "master:doubles", now + 60000); // b earned it too, earlier, while apart
  a.data.achievements.seen.push("master:make10");
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.deepEqual(d.data.achievements.earned, { "master:make10": now, "master:bonds": now + 60000, "master:doubles": now + 60000 });
    assert.deepEqual(d.data.achievements.seen, ["master:make10"]);
  }
  // Never taken away: a record without them doesn't remove them.
  const bare = toRecord(empty(), null, "c");
  assert.ok(merge(server, bare).ach.e["master:make10"]);
});

test("achievements' rewards: paid once, whichever devices awarded them, and spent like any coins", () => {
  const a = device("a"), b = device("b");
  a.data.wallet = 10;
  let server = sync(a, null); server = sync(b, server);
  // Both devices award the Counting Cellar Champion while apart (50¢ and the badge), and the
  // Make-Ten Master (a pie) on a only.
  earn(a, "champion:cellar"); earn(b, "champion:cellar", now + 60000); earn(a, "master:make10");
  assert.equal(a.data.wallet, 60); assert.equal(b.data.wallet, 60);
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.equal(d.data.wallet, 60, "the champion's 50¢ counted once");
    assert.deepEqual(d.data.items.have, { pie: 1 });
    assert.ok(d.data.wardrobe.owned.includes("badge-cellar"));
  }
  // Spending the reward's coins and eating its pie syncs like anything else.
  b.data.wallet -= 55; b.data.items.have = {};
  a.data.wallet += 5; // and a finds a nickel
  for (let i = 0; i < 4; i++) server = sync(i % 2 ? a : b, server);
  for (const d of [a, b]) { assert.equal(d.data.wallet, 10); assert.deepEqual(d.data.items.have, {}); }
  assert.equal(walletOf(server), 10);
  // Merging the records again, in either order, pays nothing more.
  const ra = toRecord(a.data, a.base, "a"), rb = toRecord(b.data, b.base, "b");
  assert.equal(walletOf(merge(ra, rb)), 10); assert.equal(walletOf(merge(rb, merge(ra, rb))), 10);
});

// The achievements' counters, as app.js keeps them: a practice day, and a comeback.
const day = (n) => 20000 + n;
function practise(dev, n) { const a = dev.data.achievements = dev.data.achievements || { earned: {}, seen: [] }; a.days = [...new Set([...(a.days || []), day(n)])].sort((x, y) => x - y); }
function comeback(dev) { const a = dev.data.achievements = dev.data.achievements || { earned: {}, seen: [] }; a.comebacks = (a.comebacks || 0) + 1; }

test("practice days: a union of the days played anywhere, each day once", () => {
  const a = device("a"), b = device("b");
  practise(a, 1); practise(a, 2); practise(b, 2); practise(b, 5);
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual(d.data.achievements.days, [day(1), day(2), day(5)], "the same day on two devices counts once");
  for (let i = 0; i < 3; i++) { server = sync(a, server); server = sync(b, server); }
  assert.deepEqual(a.data.achievements.days, [day(1), day(2), day(5)]);
  // Only the earliest hundred are kept (the top tier needs no more), the same whichever order.
  const x = device("x"), y = device("y");
  for (let i = 0; i < 80; i++) practise(x, 2 * i);
  for (let i = 0; i < 80; i++) practise(y, 2 * i + 1);
  const rx = toRecord(x.data, null, "x"), ry = toRecord(y.data, null, "y");
  assert.equal(merge(rx, ry).ach.d.length, 100);
  assert.deepEqual(merge(rx, ry).ach.d, merge(ry, rx).ach.d);
  assert.deepEqual(merge(rx, ry).ach.d, Array.from({ length: 100 }, (_, i) => day(i)));
});

test("comebacks: a tally per device, never counted twice", () => {
  const a = device("a"), b = device("b");
  comeback(a); comeback(a); comeback(b);
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.equal(d.data.achievements.comebacks, 3);
  for (let i = 0; i < 3; i++) { server = sync(a, server); server = sync(b, server); }
  assert.equal(a.data.achievements.comebacks, 3);
  comeback(b);
  server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.equal(d.data.achievements.comebacks, 4);
  // The records merged again, in either order, add nothing.
  const ra = toRecord(a.data, a.base, "a"), rb = toRecord(b.data, b.base, "b");
  assert.deepEqual(merge(ra, rb).ach.c, merge(rb, merge(ra, rb)).ach.c);
});

test("surprises seen in play: earned like any achievement, paid once", () => {
  const a = device("a"), b = device("b");
  let server = sync(a, null); server = sync(b, server);
  earn(a, "surprise:zero", now + 60000); earn(b, "surprise:zero", now); earn(b, "holiday:thanksgiving");
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.equal(d.data.achievements.earned["surprise:zero"], now, "the earliest");
    assert.ok(d.data.achievements.earned["holiday:thanksgiving"]);
    assert.deepEqual(d.data.items.have, { totem: 1, pie: 1 }, "the totem paid once");
  }
});

// The stratum secrets (achievements.js STRATUM_SURPRISES): a surprise earned in each stratum pays
// again, but the surprise as a whole and its first stratum pay once, and an old save's surprise
// (no stratum) placed in its start stratum on one device isn't paid again when it meets the
// other's, in any order.
function earnIn(dev, id, wing, t = now) {
  const ach = dev.data.achievements = dev.data.achievements || { earned: {}, seen: [] };
  const sid = noteEvent(ach.earned, id, t, wing);
  if (!sid) return;
  for (const [k, n] of Object.entries(rewardOf(sid).items)) dev.data.items.have[k] = (dev.data.items.have[k] || 0) + n;
}
test("stratum secrets: each stratum's copy only grows and pays once, an old save's surprise is never paid twice", () => {
  const a = device("a"), b = device("b");
  // An old save: Exactly Zero earned (and paid) before strata were counted, on both devices.
  earn(a, "surprise:zero", now); earn(b, "surprise:zero", now + 5);
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual(d.data.items.have, { totem: 1 });
  // a updates and places it in its start stratum (the Cellar); b hasn't loaded since.
  const fa = freshAchievements(a.data.achievements);
  assert.ok(placeOldSurprises(fa, "cellar"));
  assert.ok(!placeOldSurprises(fa, "hall"), "once only");
  a.data.achievements = fa;
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.ok(d.data.achievements.earned["surprise:zero@cellar"]);
    assert.deepEqual(d.data.items.have, { totem: 1 }, "placing it pays nothing");
  }
  // Then each earns it in another stratum while apart: the Hall on a, the Mines on b, and the
  // Hall again on b (the same stratum's copy: paid once).
  earnIn(a, "surprise:zero", "hall", now + 100); earnIn(b, "surprise:zero", "mines", now + 200); earnIn(b, "surprise:zero", "hall", now + 300);
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.deepEqual(Object.keys(d.data.achievements.earned).filter((k) => k.startsWith("surprise:zero")).sort(), ["surprise:zero", "surprise:zero@cellar", "surprise:zero@hall", "surprise:zero@mines"]);
    assert.equal(d.data.achievements.earned["surprise:zero@hall"], now + 100, "the earliest");
    assert.equal(d.data.achievements.earned["surprise:zero"], now, "the whole keeps its first time");
    assert.deepEqual(d.data.items.have, { totem: 3 }, "one totem for each stratum");
  }
  // A new player: the surprise and its first stratum together pay once.
  const c = device("c");
  earnIn(c, "surprise:palindrome", "tower");
  assert.deepEqual(c.data.items.have, { shield: 1 });
  const rc = sync(c, null);
  assert.deepEqual(Object.keys(rc.ach.e).sort(), ["surprise:palindrome", "surprise:palindrome@tower"]);
  const m1 = merge(rc, server), m2 = merge(server, rc);
  assert.deepEqual(canon(m1), canon(m2), "in either order");
  assert.deepEqual(canon(merge(m1, rc)), canon(m1), "and again changes nothing");
});

// Quip Fan once for each hero (achievements.js HERO_SURPRISES): as the stratum secrets, each hero's
// copy pays again, the whole and its first hero pay once, and an old save's Quip Fan placed on a
// hero on one device isn't paid again when it meets the other's.
function hearAll(dev, d) { dev.data.moments.heard[d] = QUIPS[d].slice(); }
// Awarded as app.js does it (checkAchievements, then payAchievements: never a whole).
function awardOn(dev, t = now) {
  const ach = dev.data.achievements = dev.data.achievements || { earned: {}, seen: [] };
  for (const id of paysFor(award({ moments: dev.data.moments, ach }, ach.earned, t).map((a) => a.id)))
    for (const [k, n] of Object.entries(rewardOf(id).items)) dev.data.items.have[k] = (dev.data.items.have[k] || 0) + n;
}
const quipIds = (d) => Object.keys(d.data.achievements.earned).filter((k) => k.startsWith("surprise:quips@")).sort();
test("Quip Fan per hero: each hero's copy only grows and pays once, an old save's is never paid twice", () => {
  const a = device("a"), b = device("b");
  // An old save: Quip Fan earned (and paid) for Twodini before heroes were counted, on both devices.
  hearAll(a, 2); hearAll(b, 2);
  earn(a, "surprise:quips", now); earn(b, "surprise:quips", now + 5);
  let server = sync(a, null); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) assert.deepEqual(d.data.items.have, { magnet: 1 });
  // a updates: Quip Fan goes on Twodini before awarding, so nothing is paid.
  const fa = freshAchievements(a.data.achievements);
  assert.ok(placeOldQuips(fa, { moments: a.data.moments }, 2));
  assert.ok(!placeOldQuips(fa, { moments: a.data.moments }, 2), "once only");
  a.data.achievements = fa; awardOn(a);
  assert.deepEqual(quipIds(a), ["surprise:quips@2"]);
  assert.deepEqual(a.data.items.have, { magnet: 1 }, "placing it pays nothing");
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.equal(d.data.achievements.earned["surprise:quips@2"], now, "its time kept");
    assert.deepEqual(d.data.items.have, { magnet: 1 });
  }
  // Then each hears all of another hero's quips while apart: Onesie on a, Onesie and Nine-ja on b.
  hearAll(a, 1); awardOn(a, now + 100);
  hearAll(b, 1); hearAll(b, 9); awardOn(b, now + 200);
  server = sync(a, server); server = sync(b, server); server = sync(a, server);
  for (const d of [a, b]) {
    assert.deepEqual(quipIds(d), ["surprise:quips@1", "surprise:quips@2", "surprise:quips@9"]);
    assert.equal(d.data.achievements.earned["surprise:quips@1"], now + 100, "the earliest");
    assert.equal(d.data.achievements.earned["surprise:quips"], now, "the whole keeps its first time");
    assert.deepEqual(d.data.items.have, { magnet: 3 }, "one magnet for each hero");
  }
  // A new player: the whole and its first hero, awarded together, pay once.
  const c = device("c");
  hearAll(c, 5); awardOn(c);
  assert.deepEqual(c.data.items.have, { magnet: 1 });
  const rc = sync(c, null);
  assert.deepEqual(Object.keys(rc.ach.e).sort(), ["surprise:quips", "surprise:quips@5"]);
  const m1 = merge(rc, server), m2 = merge(server, rc);
  assert.deepEqual(canon(m1), canon(m2), "in either order");
  assert.deepEqual(canon(merge(m1, rc)), canon(m1), "and again changes nothing");
});

test("a dungeon bump: the newer record's dungeon progress wins, and old shares don't come back", () => {
  const a = device("a"), b = device("b");
  a.data.wings.cellar = { boss: 5, best: 6, depth: 9 };
  a.data.bestiary.Plusquito = { met: now, beaten: 5 };
  let server = sync(a, null); server = sync(b, server);
  // a updates to a newer dungeon: upgradeDungeon resets its runs, keeping learning.
  answer(a, "+1,2");
  a.data.dungeon = DUNGEON_VERSION + 1; a.data.wings = {}; a.data.bestiary = {};
  a.data.heroes = { captain: 2, color: "#ffc93c", rescued: [2], cracks: {} };
  server = sync(a, server);
  assert.equal(server.dungeon, DUNGEON_VERSION + 1);
  assert.deepEqual(server.wings, {});
  assert.deepEqual(server.bestiary, {});
  assert.ok(server.facts["+1,2"], "learning is kept");
  // An old record merged in, in either order, doesn't bring them back.
  const old = toRecord({ ...empty(), wings: { cellar: { boss: 9, depth: 12 } } }, null, "c");
  assert.deepEqual(merge(server, old).wings, {});
  assert.deepEqual(merge(old, server).wings, {});
});

// Records from devices doing all sorts: merging is commutative and idempotent.
function randomDevice(id, seed) {
  let x = seed;
  const rnd = () => ((x = (x * 48271) % 2147483647) / 2147483647);
  const d = device(id);
  for (let i = 0; i < 30; i++) answer(d, "+" + Math.floor(rnd() * 6) + "," + Math.floor(rnd() * 6), { ok: rnd() < 0.7, t: now + Math.floor(rnd() * 1e8), ms: 1000 + Math.floor(rnd() * 5000) });
  d.data.wallet = Math.floor(rnd() * 100);
  d.data.items.have = { shield: Math.floor(rnd() * 3), pie: Math.floor(rnd() * 3) };
  d.data.wings.cellar = { boss: Math.floor(rnd() * 4), best: Math.floor(rnd() * 7), stars: [Math.floor(rnd() * 4)], depth: 1 + Math.floor(rnd() * 5) };
  d.data.bestiary.Plusquito = { met: now + Math.floor(rnd() * 1000), beaten: Math.floor(rnd() * 5) };
  d.data.settings.sfx = rnd() < 0.5;
  d.data.heroes.rescued = [2, ...(rnd() < 0.5 ? [4] : [])];
  d.data.told = { a: Math.floor(rnd() * 3) };
  d.data.moments.heard = { 2: rnd() < 0.5 ? ["a"] : ["b"] };
  d.data.wardrobe = { owned: rnd() < 0.5 ? ["crown"] : ["bow"], wear: rnd() < 0.5 ? { 2: { head: "crown" } } : {} };
  return toRecord(d.data, null, id);
}

test("merging: either order gives the same, and merging again changes nothing", () => {
  for (let s = 1; s < 25; s++) {
    const x = randomDevice("a", s), y = randomDevice("b", s + 100), z = randomDevice("c", s + 200);
    const xy = merge(x, y);
    assert.equal(canon(xy), canon(merge(y, x)), "commutative");
    assert.equal(canon(merge(xy, xy)), canon(xy), "idempotent");
    assert.equal(canon(merge(xy, x)), canon(xy), "merging a part again changes nothing");
    assert.equal(canon(merge(merge(xy, z), y)), canon(merge(xy, z)));
    assert.equal(canon(merge(x, x)), canon(x));
  }
});

test("syncing in either order, over and over, ends with the same data everywhere", () => {
  for (let s = 1; s < 10; s++) {
    const devs = ["a", "b", "c"].map((id, i) => {
      const d = device(id);
      d.data = fromRecord(randomDevice(id, s * 7 + i), empty());
      return d;
    });
    let server = null;
    for (let round = 0; round < 3; round++) for (const d of (s % 2 ? devs : [...devs].reverse())) server = sync(d, server);
    // The same everywhere, lists aside (each device keeps its own order, with what it learns of at the end).
    const sorted = (v) => JSON.parse(JSON.stringify(v), (k, x) => (Array.isArray(x) && x.every((y) => typeof y === "string") ? [...x].sort() : x));
    const want = canon(sorted(devs[0].data));
    for (const d of devs) assert.equal(canon(sorted(d.data)), want);
    // The coins: what each found, less what each spent, once each.
    assert.equal(devs[0].data.wallet, walletOf(server));
  }
});

test("packing a record for the wire loses nothing", () => {
  const rec = busyRecord();
  assert.equal(canon(unpack(pack(rec))), canon(rec));
  assert.equal(canon(unpack(JSON.parse(JSON.stringify(pack(rec))))), canon(rec));
  const one = toRecord(busyPlayer(1), null, DEVICES[0]);
  assert.equal(canon(unpack(pack(one))), canon(one));
  assert.equal(pack(null), null);
  // A fact mastered once (top), below box 4 now or back at it, with or without other fields.
  const marked = toRecord(busyPlayer(1), null, DEVICES[0]), ks = Object.keys(marked.facts);
  marked.facts[ks[0]] = [0, 2000, 5, {}, { top: 1 }];
  marked.facts[ks[1]] = [3, 2000, 6, {}, { placed: 1, top: 1 }];
  marked.facts[ks[2]] = [4, 2000, 7, {}, { top: 1 }];
  assert.equal(canon(unpack(JSON.parse(JSON.stringify(pack(marked))))), canon(marked));
});

test("a busy player's data comes back from its record as it was (to the minute)", () => {
  const data = busyPlayer(2);
  const back = fromRecord(toRecord(data, null, "a"), data);
  assert.equal(back.wallet, data.wallet);
  assert.deepEqual(back.items.have, data.items.have);
  assert.deepEqual(back.heroes.rescued, data.heroes.rescued);
  assert.equal(back.wings.cellar.boss, data.wings.cellar.boss);
  for (const k of Object.keys(data.facts).slice(0, 50)) {
    assert.equal(back.facts[k].n, data.facts[k].n); assert.equal(back.facts[k].c, data.facts[k].c);
    assert.equal(back.facts[k].b, data.facts[k].b);
    assert.ok(Math.abs(back.facts[k].t - data.facts[k].t) <= 30000);
  }
  // And again: stable.
  assert.equal(canon(fromRecord(toRecord(back, null, "a"), back)), canon(back));
});

test("the run in progress (\"run\") never syncs: a record ignores it, and nothing brings it back", () => {
  assert.ok(LOCAL_KEYS.includes("run") && !SYNCED_KEYS.includes("run"));
  // (Without an exited run: that one is shared on purpose, below.)
  const { shared, ...data } = busyPlayer(3), run = { v: 1, stage: "problem", wing: "cellar", floor: 2, hp: 9, hearts: 4, cur: { key: "+3,5", op: "+", ans: 8 } };
  const rec = toRecord({ ...data, run }, null, "a");
  assert.equal(canon(rec), canon(toRecord(data, null, "a")), "the run changes nothing in the record");
  assert.ok(!JSON.stringify(rec).includes('"stage"'));
  assert.equal(fromRecord(rec, { ...data, run }).run, undefined, "a synced record doesn't carry a run");
  // Another device's merge leaves this device's run alone: only SYNCED_KEYS come back.
  const back = fromRecord(merge(rec, toRecord(busyPlayer(4), null, "b")), data);
  assert.ok(Object.keys(back).every((k) => SYNCED_KEYS.includes(k)));
});

/* ---------- the run left with Exit the dungeon ("shared", the record's run) ---------- */
const exited = (dev, t, floor = 2) => { const r = exitedRun(t, dev.id); r.s.floor = floor; dev.data.shared = r; return r; };
const tomb = (dev, t) => { dev.data.shared = { t, by: dev.id }; return dev.data.shared; };

test("shared run: an exited run on one device reaches another, with nothing else", () => {
  const a = device("a"), b = device("b");
  let server = sync(a, null);
  server = sync(b, server);
  const r = exited(a, now + 60000, 3);
  server = sync(a, server);
  server = sync(b, server);
  assert.deepEqual(b.data.shared, r);
  assert.equal(b.data.shared.s.floor, 3);
  // No coins or items come with it.
  assert.equal(walletOf(server), 0);
  assert.deepEqual(b.data.items.have, {});
});

test("shared run: the newest exited run wins, in either order, and merging again changes nothing", () => {
  const ra = toRecord({ ...empty(), shared: exitedRun(now + 60000, "a") }, null, "a");
  const rb = toRecord({ ...empty(), shared: exitedRun(now + 120000, "b") }, null, "b");
  const ab = merge(ra, rb), ba = merge(rb, ra);
  assert.equal(canon(ab), canon(ba));
  assert.equal(ab.run.by, "b");
  assert.equal(canon(merge(ab, ab)), canon(ab));
  assert.equal(canon(merge(merge(ab, ra), rb)), canon(ab));
});

test("shared run: a tombstone beats older exited runs, never a newer one, whatever the order", () => {
  const x = exitedRun(now + 60000, "a"), t = { t: now + 120000, by: "b" }, y = exitedRun(now + 180000, "c");
  assert.equal(newerRun(x, t), t); assert.equal(newerRun(t, x), t);
  assert.equal(newerRun(y, t), y); assert.equal(newerRun(t, y), y);
  // At the same time, the tombstone wins.
  const same = { t: x.t, by: "z" };
  assert.equal(newerRun(x, same), same); assert.equal(newerRun(same, x), same);
  // Three records, in every order.
  const recs = [x, t, y].map((r, i) => toRecord({ ...empty(), shared: r }, null, ["a", "b", "c"][i]));
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const outs = orders.map((o) => canon(o.reduce((m, i) => merge(m, recs[i]), null)));
  assert.ok(outs.every((c) => c === outs[0]));
  assert.equal(JSON.parse(outs[0]).run.by, "c");
  // Junk isn't a slot.
  assert.equal(newerRun({ t: "x", by: "a" }, null), null);
  assert.equal(newerRun({ t: 5 }, null), null);
});

test("shared run: continued on one device, it can't be continued again anywhere", () => {
  const a = device("a"), b = device("b"), c = device("c");
  let server = sync(a, null); server = sync(b, server); server = sync(c, server);
  exited(a, now + 60000);
  server = sync(a, server);
  server = sync(b, server); server = sync(c, server);
  assert.ok(b.data.shared.s && c.data.shared.s, "both see it");
  // B keeps going: a tombstone. C still holds the exited run, in its data and its base.
  tomb(b, now + 120000);
  server = sync(b, server);
  server = sync(c, server);
  assert.equal(c.data.shared.s, undefined, "C's copy gives way to the tombstone");
  server = sync(a, server);
  assert.equal(a.data.shared.s, undefined);
  server = sync(c, server);
  assert.equal(server.run.by, "b"); assert.equal(server.run.s, undefined);
});

test("shared run: an exit after a tombstone is offered again", () => {
  const a = device("a"), b = device("b");
  tomb(b, now + 60000);
  let server = sync(b, null);
  server = sync(a, server);
  exited(a, now + 120000, 4);
  server = sync(a, server); server = sync(b, server);
  assert.equal(b.data.shared.s.floor, 4);
});

test("shared run: an old app's record without it", () => {
  const a = device("a");
  const r = exited(a, now + 60000);
  const mine = toRecord(a.data, null, "a");
  const old = toRecord(empty(), null, "old");
  assert.ok(!("run" in old));
  assert.equal(merge(mine, old).run, r); assert.equal(merge(old, mine).run, r);
  // Neither has one: the record has no run, and the data no shared.
  const none = merge(old, toRecord(empty(), null, "b"));
  assert.ok(!("run" in none));
  assert.ok(!("shared" in fromRecord(none, empty())));
});

test("shared run: the biggest realistic record carries an exited run, and packs it whole", () => {
  const rec = bigRecord();
  assert.ok(rec.run && rec.run.s, "the size check (sync.test.mjs) has an exited run in it");
  assert.equal(canon(unpack(pack(rec)).run), canon(rec.run));
});
