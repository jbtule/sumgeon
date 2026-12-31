import { DEV_SHA } from "./build.js";
// Everything on screen: the game loop, the menu and players, and the attack animations.
// Problems, monsters, saving, sound and speech live in their own modules.
import { MON, svg, LOOKS, lookOf, allLooks, CHOMP_SHUT, bossForm, jerseyFrac } from "./monsters.js";
import { chompPose, morePose, lessPose, mouthOf, SNAP, FLIP_MS, SNAP_MS, EAT_MS } from "./chomp.js";
import { spokenProblem, spokenFact } from "./problems.js";
import { BANDS, choose, factOf, record as recordAnswer, untimed, helpFor, monsterHP, probeKey, tierOf, skipTo, SKIP_PROBES, SKIP_WINDOW, MAX_LEAP, fluentTime, fluentFor, spellKey, RECENT, pool, scratchable, scratchFrame, tenFrameable, drawHit, openLevels, waitFrom, waitRun, reachOf, chaptersOf, pathBands, reviewFacts, placeReviews, examKey, examFacts, examRound, examSize, hpOf, endlessKey, floorTypical, typicalHit, levelTypical, inBand, effortOf, reviewTimeOf, borrowFacts, borrowKey, BORROW_SHARE } from "./learn.js";
import * as TF from "./tenframe.js";
import { picSvg, fillSvg } from "./compose.js";
import { findSvg, FIND_KINDS } from "./findshapes.js";
import { chargeFor, chargeIn, chargeAtIn, chargedHit, chargeBadge, chargePop, problemScale, oneHit, effortTag } from "./charge.js";
import { countSvg, readShape, judgeShape, cleanFor, isDrawKey, SHAPE_LINE, SHAPE_CODE, article, cutGuide, judgeCut, cutSegment, standardCut, CUT_WORD, categorySvg } from "./shapes.js";
import { SOLID_IDS } from "./solids.js";
import { typeDecimal, decimalRight, fracRight, keys3, key3Of, snapPoint, gridSvg, pointRight, DEC_KEYS, GRID_BOX } from "./keypads.js";
import { solidView } from "./solidgl.js";
import { hintFor, STRATEGIES } from "./hints.js";
import { openStore, displayName, DUNGEON_VERSION, DUNGEON_KEYS, LEARNING_RESETS } from "./store.js";
import { PHRASE, monsterName, monsterArrives, isKaiju, monsterCleared, monsterWon, heroName, heroJoins, heroCursed, heroRescue, heroAlmost, heroHelps, traitLine, BARK, wingCleared, wingOpened, wingEnter, depthLine, DEPTH_MAX_SPOKEN, reversedLine, howToWriteLine, quipLine, squawk, fillAsk, trait2Line, newMonsterLine, chargeLine, DICE_ASKS, diceAsk } from "./lines.js";
import { WINGS, wingOf, runFloors, bossAt, cursedMonster, nextRescue, openWings, toOpen, floorStars, wingStars, depthScale, depthHP, deepest, MAP_DEPTHS, GRADES, gradeLabel, gradeName, withGrade, bandOf, gradeBand, OLD_BANDS, PATHS, chapterOf, stepsOpen, convertWings, markPath, bossStage, isMega, BOSS_HP, MEGA_EVERY, megasOf, stepMonsters, newMonsters, legendDue, openLegend, beatLegend, legendBeaten, legendProgress, LEGEND_HP, LEGEND_AT, LEGEND_PASS, legendAt, legendHere, legendTrial, failLegend, trialFor, riftOf, riftScore } from "./wings.js";
import { missingOf, pickBlank, filled, spokenMissing, MISSING_SHARE, canHide } from "./missing.js";
import { rectSvg, areaMoreSvg } from "./third.js";
import { bigText, fourthLine, commas } from "./fourth.js";
import { volumeSvg, solidSvg, rulesSvg, PLANE } from "./fifth.js";
import { angleSvg } from "./angles.js";
import { arraySvg } from "./arrays.js";
import { flashSvg, FLASH_DOTS_MS, asksOf, nextAsk } from "./flash.js";
import { clockSvg, clockFactLine, clockFactHint, clockAnswer, elapsedSvg, clockGuide, judgeHands, handSegments, digital } from "./clock.js";
import { patternSvg, oddEvenSvg, patternFactHint } from "./patterns.js";
import { tfSvg, tiltOf, fixParts } from "./truefalse.js";
import { lineSvg, shadeSvgOf } from "./numberline.js";
import { pvSvg, pvLine } from "./placevalue.js";
import { chartSvg, chartLine, platesOf } from "./charts.js";
import { lengthSvg, lengthLine, keysOf as lengthKeys, keyWord } from "./length.js";
import { dollarSvg, dollarLine, moneyText } from "./dollars.js";
import { coinsSvg, pileOf, coinOf, COINS, MAKE_MAX, worth } from "./coins.js";
import { stackOf, markable, toggleCarry, regroup, regroupMove, regroupView } from "./twodigit.js";
import { read as readSigil, judge as judgeSigil, offEdge } from "./sigil.js";
import { HANDWRITING } from "./handwriting.js";
import { traitOf, charged, fourthDown, scaleAt, armoredAt, prefers, hitBy, atHalf, countDown, countdownBadge, countdownFrom, asks, flipOf, flashOf, dieSvg, mega } from "./traits.js";
import { roster, mastery, meet, beat, renamed, RENAMED } from "./bestiary.js";
import { HEROES, CHALK, heroSvg, freePick, pickHero, curseCaptain, crackCurse, CURSE_HITS, resetTeam } from "./heroes.js";
import * as sfx from "./sfx.js";
import { say, stopSpeech, setVoice, speaking, cutOff, needSprites, spriteStatus, saveVoice, offlineStatus, onTalk, isTalking } from "./speech.js";
import { start as startMusic, DEFAULT_LEVEL as MUSIC_LEVEL, STYLES as MUSIC_STYLES, MUSIC_CHOICES, musicChoice, tuneSeed, introSeconds, PREVIEW_MS, IDS as MUSIC_IDS } from "./music2.js";
import { byLevel, offlineLine } from "./offline.js";
import { freshState as freshMoments, freshRun, decide as decideMoment, joined, heardOf, nameLine } from "./moments.js";
import { playMoment } from "./slowmo.js";
import { playDescent, descending, skipDescent, surfaceHTML } from "./descent.js";
import { mapLayout, pieceSvg as mapPieceSvg, farSvg, mapSprite, minimapOf, earthSvg, earthFarSvg, EARTH_H, PARALLAX, W as MAP_W } from "./map.js";
import { plushSvg, plushById, favoriteOf, heroOfPlush, PLUSH_HEART } from "./plushie.js";
import { chestAfter, lockKey, lockOf, contents, moneyFor, legendLoot, fewest, setBills, ITEMS, itemOf, SLOTS, freshItems, countOf, gain, putInSlot, clearSlot, useSlot, eatPie, arm, blockMiss, totemMult, magnetSpent, freshWardrobe, addPiece, wearOf, putOn, ownedFor, unowned, billsOn, addPlush, hasPlush, plushLeft } from "./loot.js";
import { kPrices, priceOf, MANY, manyOK, howMany, mostFor, sumText, moneyText as moneyAmt, timesOK, payMany, freshShop, restock, forSale, TOKENS, valueOf, empty as emptyCounter, total as counterTotal, left as purseLeft, purseFor, putDown, takeBack, enough, canAfford } from "./shop.js";
import { CLOTHES, SPOTS, clothesById, pieceSvg, outfit } from "./clothes.js";
import { LOOT, askLine, itemName, itemWhat, itemUse, moneyLine, purseLine, ALWAYS, runSprites, SHOP, clothingName, priceLine, changeLine, manyLine, affordLine, plushName, plushFavLine } from "./lines.js";
import { stepRows, stratumSummary, strataOrder, gridOf, gridsFor, kindsFor, needsWork, factLabel, factDetail, factState, STATE_WORDS, secs, stepLabel } from "./progress.js";
import { chestSvg, purseSvg, walletSvg, walletMini, stallSvg, priceTag, billSvg, pieSvg } from "./chest.js";
import { newKey, keysFor, isKey, linkFor, keyFromLink } from "./seal.js";
import { syncPlayer, remoteVersion, SYNC_URL } from "./sync.js";
import { SYNCED_KEYS, canon, pack, unpack } from "./merge.js";
import { linkQR, plainQR, SHARE_URL } from "./linkqr.js";
import { award as awardAchievements, catalog as achCatalog, freshAchievements, unseen as unseenAchievements, rewardOf, achievementOf, cardLines,
  isComeback, notePracticeDay, holidaysOn, hitSurprises, noteEvent, keepDays, dayNumber, placeOldSurprises, placeOldQuips, paysFor, CARD_IDS } from "./achievements.js";
import { renderCard, shareCard } from "./sharecard.js";
import { installWay, isIPad, safariVersion, iosSteps, ICONS as INSTALL_ICONS } from "./install.js";
import { achievementLine, hintTalk } from "./lines.js";
import { farUrl } from "./backdrop.js";

const $ = (id) => document.getElementById(id);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the fight's backdrop and frosted glass (js/backdrop.js, styles.css body.glass) ----------
   ?glass turns it on (GLASS_DEFAULT says whether it's on without the flag; ?glass=0 turns it off).
   The backdrop (#fightBg: the stratum's far layer from the map, behind the fight only) drifts by
   CSS. */
const GLASS_DEFAULT = true;
const GLASS = (() => { const q = new URLSearchParams(location.search); return q.has("glass") ? q.get("glass") !== "0" : GLASS_DEFAULT; })();
const farDone = {};
function backdropUI() {
  document.body.classList.toggle("glass", GLASS);
  if (!GLASS) return;
  const id = document.body.dataset.stratum || "cellar", bg = $("fightBg");
  if (bg.dataset.far !== id) { bg.dataset.far = id; bg.style.setProperty("--far", farFor(id).url); farIn(); }
}
// The backdrop shows once its picture is decoded. Decoded from the descent's start (farFor), it's
// there as the descent clears, appearing with the room under the descent's own fade (a fade of its
// own after that read as a second, jarring step). Only a picture not decoded yet fades in when it is.
function farIn() {
  const bg = $("fightBg"), id = bg.dataset.far;
  if (!GLASS || !id) return;
  const f = farFor(id);
  if (f.done) { bg.classList.add("ready"); return; }
  bg.classList.remove("ready");
  f.ready.then(() => { if (bg.dataset.far === id) bg.classList.add("ready"); });
}
// A stratum's far layer as a CSS url, decoded once (from the descent's start, so it's ready by the
// landing).
function farFor(id) {
  if (!farDone[id]) {
    const url = farUrl(id), img = new Image(), f = { url, done: false };
    img.src = url.slice(5, -2);
    f.ready = (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => { f.done = true; });
    farDone[id] = f;
  }
  return farDone[id];
}
document.addEventListener("visibilitychange", () => document.body.classList.toggle("bd-paused", document.hidden));

// Fit the phone layout to the height Safari really shows. With iOS Safari's floating toolbar,
// 100dvh can include the strip behind it, which hid the number pad when the game wasn't on the
// Home Screen; visualViewport.height is what's visible. Re-measured when the toolbar or the
// orientation changes. styles.css uses it as --app-h.
function fitToScreen() {
  const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  document.documentElement.style.setProperty("--app-h", Math.round(h) + "px");
  chromeUI();
  if (layoutProbe) layoutProbe();
}
// On an iPad and up, the game takes the screen's height less what's above and below it: the
// header, "Playing as" (with more than one player) and the footer, measured (--chrome), not a
// fixed 150 px, which the copyright line and "Playing as" outgrew (an iPad mini scrolled a little).
function chromeUI() {
  const g = document.querySelector(".game");
  if (!g || innerWidth < 760) return;
  let h = 0;
  for (const el of document.body.children) {
    const cs = getComputedStyle(el);
    if (el === g) { h += parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); continue; }
    if (cs.display === "none" || cs.position === "fixed" || cs.position === "absolute") continue;
    h += el.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
  }
  const bs = getComputedStyle(document.body);
  h += parseFloat(bs.paddingTop) + parseFloat(bs.paddingBottom);
  document.documentElement.style.setProperty("--chrome", Math.ceil(h) + "px");
}
let layoutProbe = null;
if (window.ResizeObserver) { const ro = new ResizeObserver(() => chromeUI()); for (const sel of [".top", "#who", "footer.badges"]) { const el = document.querySelector(sel); if (el) ro.observe(el); } }
// The monster's spotlight (the warm pool in its box, styles.css --spot-y): under the monster
// wherever the layout puts it. At a fixed 76% it fell below the monster on an iPad in portrait,
// where the box is tall and the monster sits mid-way. Kept as a share of the box (from the
// nameplate's top on phones, the box's top on iPad and desktop), a little below the monster's middle.
function spotUI() {
  const game = document.querySelector(".game"), mon = $("mon"), stage = mon && mon.parentElement, head = document.querySelector(".mhead");
  if (!game || !mon || !mon.offsetHeight) return;
  const s = stage.getBoundingClientRect(), m = mon.getBoundingClientRect(), h = head ? head.getBoundingClientRect() : s;
  const top = innerWidth >= 760 ? game.getBoundingClientRect().top : Math.min(h.top, s.top), bottom = innerWidth >= 760 ? game.getBoundingClientRect().bottom : s.bottom;
  if (bottom - top < 40) return;
  const y = (m.top + m.height * 0.62 - top) / (bottom - top);
  game.style.setProperty("--spot-y", Math.round(Math.min(90, Math.max(30, y * 100))) + "%");
}
if (window.ResizeObserver) { const ro = new ResizeObserver(() => spotUI()); ro.observe(document.querySelector(".game")); ro.observe($("mon")); }
fitToScreen();
addEventListener("resize", fitToScreen);
if (window.visualViewport) window.visualViewport.addEventListener("resize", fitToScreen);
addEventListener("orientationchange", () => setTimeout(fitToScreen, 300));

// ?layout shows what the phone reports, for fixing layout on a real device: the window and
// visible heights, 100dvh, the safe-area insets, where the number pad ends, and whether it's
// running from the Home Screen.
if (new URLSearchParams(location.search).has("layout")) {
  const box = document.createElement("pre");
  box.style.cssText = "position:fixed;left:4px;top:4px;z-index:99;margin:0;padding:6px 8px;font:12px/1.35 ui-monospace,monospace;background:#000d;color:#7fdc8a;border-radius:8px;pointer-events:none;white-space:pre";
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;left:0;top:0;width:1px;height:100dvh;visibility:hidden;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
  document.body.append(box, probe);
  layoutProbe = () => {
    const cs = getComputedStyle(probe), pad = document.getElementById("pad").getBoundingClientRect();
    const vv = window.visualViewport;
    box.textContent = [
      `innerHeight      ${innerHeight}`,
      `visualViewport   ${vv ? Math.round(vv.height) + " (top " + Math.round(vv.offsetTop) + ")" : "none"}`,
      `100dvh           ${Math.round(probe.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom))}`,
      `safe-area top    ${cs.paddingTop}`,
      `safe-area bottom ${cs.paddingBottom}`,
      `--app-h          ${document.documentElement.style.getPropertyValue("--app-h")}`,
      `pad bottom       ${Math.round(pad.bottom)}`,
      `home screen      ${navigator.standalone || matchMedia("(display-mode: standalone)").matches}`,
      `body / .game     ${Math.round(document.body.getBoundingClientRect().height)} / ${Math.round(document.querySelector(".game").getBoundingClientRect().height)}`,
      `rows             ${getComputedStyle(document.querySelector(".game")).gridTemplateRows.replace(/px/g, "").split(" ").map((n) => Math.round(n)).join(" ")}`,
      ...["header", ".mhead", ".stage", "#mon", "#hint", ".probrow", "#ans", "#pad", ".you"].map((sel) => {
        const el = document.querySelector(sel), r = el.getBoundingClientRect();
        return `${sel.padEnd(16)} ${el.hidden ? "hidden" : Math.round(r.top) + "–" + Math.round(r.bottom) + " (" + Math.round(r.height) + ")"}`;
      })
    ].join("\n");
  };
  setTimeout(layoutProbe, 500);
  addEventListener("click", () => setTimeout(layoutProbe, 400));
}
// ?audio shows what Safari reports about the sound effects (Web Audio), with a button to test
// one, for fixing sound on a real device. The voice uses an <audio> element instead.
if (new URLSearchParams(location.search).has("audio")) {
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:4px;top:4px;z-index:99;padding:6px 8px;font:12px/1.35 ui-monospace,monospace;background:#000d;color:#7fdc8a;border-radius:8px;white-space:pre";
  const out = document.createElement("div"), test = document.createElement("button");
  test.textContent = "Test sound"; test.style.cssText = "margin-top:6px;font:inherit;padding:4px 10px";
  test.onclick = () => { sfx.cleared(); setTimeout(show, 300); };
  box.append(out, test); document.body.append(box);
  const show = () => {
    const s = sfx.status();
    out.textContent = [`context   ${s.state}`, `rate      ${s.rate}`, `sfx on    ${s.on}`, `played    ${s.played}`, `gestures  ${s.gestures}`, `session   ${(navigator.audioSession || {}).type || "n/a"}`, `error     ${s.error || "none"}`,
      `browser   ${navigator.userAgent.replace(/.*(Version\/[\d.]+).*(Safari)\/[\d.]+.*/, "$2 $1").slice(0, 40)}`].join("\n");
  };
  show(); setInterval(show, 1000);
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// localStorage can be missing or throw (private browsing); then progress lasts this visit only.
function safeStorage() {
  try { const ls = window.localStorage; ls.getItem("sumgeon:"); return ls; } catch (e) {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
      key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
  }
}
const store = openStore(safeStorage());
store.upgrade();

/* ---------- the player ---------- */
// team: { captain: digit or null, color: chalk color, rescued: [digits] } (DESIGN.md §6.6).
// progress: { [wingId]: { boss: wins, best: floors } }.
// seen: the Bestiary, { [monster]: { met, beaten } }.
// wallet: money in cents; inv: the items (loot.js freshItems: counts and the 3 quick-use slots).
// ach: achievements (achievements.js), { earned: { id: time }, seen: [ids shown on a card] }.
let PID, st, recs, team, progress, seen, wallet = 0, inv = freshItems(), wardrobe = freshWardrobe(), shop = freshShop(), ach = freshAchievements();
const band = () => BANDS[st.band] || BANDS.kinder;
const wingFor = (b) => WINGS.find((w) => w.band === b) || WINGS[0];
const wing = () => wingFor(st.band);
// A floor's art: a cursed digit is its hero, darkened (DESIGN.md §6.6).
const cracksOf = (d) => (team.cracks || {})[d] || 0;
// Shoutandcomma from half HP (🏺 Unwrap): its unwrapped form, in whatever form it fought (monsters.js).
const unwrapped = (m) => bossForm(m, "unwrapped") || m;
const monsterArt = (m, cls) => (m.cursed != null ? heroSvg(HEROES[m.cursed], { cursed: true, cls, cracks: cracksOf(m.cursed) }) : svg(m, cls));
// The dungeon's version (DUNGEON_VERSION, its history and what it resets) lives in store.js, so
// merge.js can tell a record from before a bump.
function upgradeDungeon(id) {
  const p = store.player(id), had = p.get("dungeon", null);
  if (had === DUNGEON_VERSION) return;
  // A brand-new player has nothing to reset.
  if (had !== null || p.get("wings", null) || p.get("bestiary", null)) {
    p.set("heroes", resetTeam(Object.assign({ captain: null, color: CHALK[0], rescued: [] }, p.get("heroes", {}))));
    DUNGEON_KEYS.forEach((k) => p.clear(k));
    // Versions that change how learning counts reset it too, so everyone starts fresh.
    if (LEARNING_RESETS.some((v) => v > (had || 1))) p.clear("facts");
  }
  p.set("dungeon", DUNGEON_VERSION);
}
function loadPlayer() {
  PID = store.active();
  upgradeDungeon(PID);
  st = store.settings(PID);
  st.music = musicChoice(st.music); // "off" or a style; an old save's true (or none) is off
  recs = store.player(PID).get("facts", {}) || {};
  team = Object.assign({ captain: null, color: CHALK[0], rescued: [] }, store.player(PID).get("heroes", {}));
  progress = store.player(PID).get("wings", {}) || {};
  // A path reordered since this was saved (the Tower's, 2026-12-05): its count of joined steps
  // converted to the new order, once (wings.js convertWings).
  if (convertWings(progress)) store.player(PID).set("wings", progress);
  seen =renamed(store.player(PID).get("bestiary", {}) || {});
  MS = freshMoments(store.player(PID).get("moments", null));
  wallet = Math.max(0, Math.floor(Number(store.player(PID).get("wallet", 0)) || 0));
  inv = freshItems(store.player(PID).get("items", null));
  wardrobe = freshWardrobe(store.player(PID).get("wardrobe", null));
  shop = freshShop(store.player(PID).get("shop", null));
  if (WALLET_AT != null) { wallet = WALLET_AT; saveWallet(); }
  // Achievements already met (a player who qualified before they were built, or progress a sync
  // brought) are awarded now, quietly; their cards play before the next descent.
  ach = freshAchievements(store.player(PID).get("achievements", null));
  // Practice days (DESIGN.md §14.4) from before they were counted: each fact's last-seen day is a
  // day that was played (a union, so doing it every time adds nothing twice).
  const had = ach.days.length;
  ach.days = keepDays(ach.days, Object.values(recs).map((f) => (f && f.t > 0 ? dayNumber(f.t) : 0)));
  if (ach.days.length !== had) saveAch();
  // Quip Fan from before it was earned once for each hero (DESIGN.md §14.5) goes on the hero whose
  // quips are all heard (else the captain), keeping its time and whether its card was seen. Done
  // before awarding, so that hero's copy isn't newly earned and paid again.
  if (placeOldQuips(ach, achState(), team.captain)) saveAch();
  checkAchievements();
  // A captain picked before heroes could change stays on the team.
  if (team.captain != null && !team.rescued.includes(team.captain)) { team.rescued.push(team.captain); saveTeam(); }
  // Bands saved before the grade strata (dungeon version 5) become a grade's: a player who picked a
  // grade starts in that grade's stratum, as a new one would.
  if (OLD_BANDS[st.band] || OLD_BANDS[st.start]) {
    const was = OLD_BANDS[st.start] || st.start || OLD_BANDS[st.band] || "kinder";
    st.start = st.grade != null && BANDS[gradeBand(st.grade)].grade > BANDS[was].grade ? gradeBand(st.grade) : was;
    st.band = st.start; saveSettings();
  }
  // The band a player started in opens its Wing from the start (DESIGN.md §4).
  if (!st.start) { st.start = st.band; saveSettings(); }
  // Surprises earned before they were counted per stratum (DESIGN.md §14.5) had no stratum: each
  // goes in the stratum the player started in, the likeliest (done before the Forge's raise just
  // below, which would move a grade 4 player's to a stratum that wasn't there yet). Once only:
  // a surprise with any stratum's copy is left alone. Nothing is paid again.
  if (placeOldSurprises(ach, wingFor(st.start || st.band).id)) saveAch();
  // The Fraction Forge (4th grade) came after grade 4 and 5 players had started in the Tables Tower:
  // their start is raised so the Forge is open to them, but where they're playing (band), their
  // depths, stars, chapters and facts stay: they keep playing the Tower until they pick the Forge.
  if (st.grade >= 4 && st.start === "third") { st.start = "fourth"; saveSettings(); }
  // The Parenthesis Pyramid (5th grade) the same way: a grade 5 player's start is raised to it, so
  // it opens, and they keep playing where they are until they pick it.
  if (st.grade >= 5 && st.start === "fourth") { st.start = "fifth"; saveSettings(); }
  if (!openWings(progress, recs, st.start).includes(wingFor(st.band).id)) { st.band = WINGS[0].band; saveSettings(); }
  sfx.setSfx(st.sfx);
  setVoice(st.voice);
  whoUI(); captainUI();
}
function saveTeam() { store.player(PID).set("heroes", team); }
function saveWallet() { store.player(PID).set("wallet", wallet); }
function saveItems() { store.player(PID).set("items", inv); }
function saveWardrobe() { store.player(PID).set("wardrobe", wardrobe); }
function saveShop() { store.player(PID).set("shop", shop); }
function saveAch() { store.player(PID).set("achievements", ach); }
// What achievements.js works them out from.
const achState = () => ({ facts: recs, wings: progress, moments: MS, wallet, ach, wardrobe });
// Achievements newly met (achievements.js award), recorded quietly with their rewards (coins into
// the wallet, items into the inventory, a special piece into the wardrobe), never interrupting a
// fight: their cards play before the next descent (achievementCards). Checked as the player loads,
// after each answer and lock, after a chest's coins, and at a run's end.
function checkAchievements() {
  const got = awardAchievements(achState(), ach.earned, Date.now());
  payAchievements(got.map((a) => a.id));
  return got;
}
function payAchievements(ids) {
  if (!ids.length) return;
  // A stratum or hero secret as a whole is earned with its copy, which pays (achievements.js paysFor).
  for (const id of paysFor(ids)) {
    const r = rewardOf(id);
    wallet += r.cents;
    for (const [k, n] of Object.entries(r.items)) gain(inv, k, n);
    if (r.piece) addPiece(wardrobe, r.piece);
  }
  saveAch(); saveWallet(); saveItems(); saveWardrobe();
  if (G.running) slotsUI(); // the first item found shows the slots
}
// Surprises seen in play (DESIGN.md §14.5: a hit, a payment, a floor cleared a certain way),
// recorded as they happen, just as quietly; ?achievements test runs record nothing.
// The stratum ones (Exactly Zero, Exact Change, …) are earned once in each stratum: the run's, or
// at Trollar's stall the one picked on the start screen.
function surprise(...ids) {
  if (LEGEND_TEST) return; // ?legend's practice run saves nothing
  const now = Date.now();
  payAchievements(ids.map((id) => noteEvent(ach.earned, id, now, wing().id)).filter(Boolean));
}
// ?wallet=<cents> sets the wallet, for testing the shop.
const WALLET_AT = new URLSearchParams(location.search).has("wallet") ? Math.max(0, Math.floor(Number(new URLSearchParams(location.search).get("wallet"))) || 0) : null;
// The voice explains a thing only the first time or first few (`times`): true while it still
// should, counting this time. Saved per player as told: { tag: count }.
function once(tag, times = 1) {
  const told = store.player(PID).get("told", {}) || {};
  if ((told[tag] || 0) >= times) return false;
  told[tag] = (told[tag] || 0) + 1;
  store.player(PID).set("told", told);
  return true;
}
// The voice's live check (speech.js): a line about problem p plays only while p is still being worked on.
const asked = (p) => () => G.cur === p && !G.busy;
const hasCaptain = () => team.captain != null;
// The dungeon has no progress yet (nothing played in any stratum): any hero can start.
const fresh = () => !Object.keys(progress || {}).length;
// A digit fights as its hero once it has joined: the captain, or a rescued digit.
const onTeam = (d) => d === team.captain || team.rescued.includes(d);
// A team hero as drawn everywhere: the captain in your chalk color, each in their outfit (the
// wardrobe, DESIGN.md §6.3).
const dressOf = (d) => wearOf(wardrobe, d);
const heroArt = (d, cls) => heroSvg(HEROES[d], { color: d === team.captain ? team.color : null, cls, wear: dressOf(d) });
// The captain beside the hearts, and in "Playing as".
function captainUI() {
  const c = $("captainMini");
  c.innerHTML = hasCaptain() ? heroArt(team.captain) : "";
  c.setAttribute("aria-label", hasCaptain() ? `Your captain, ${HEROES[team.captain].n}` : "You");
  c.classList.toggle("none", !hasCaptain());
}
function saveSettings() { store.player(PID).set("settings", st); }

// The share symbol Apple uses (a box open at the top, an arrow rising out of it), drawn in
// currentColor, in place of the 📤 emoji, which reads as an inbox tray.
const SHARE_ICON = '<svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 9.5H6.8a1.8 1.8 0 0 0-1.8 1.8v8.4a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-8.4a1.8 1.8 0 0 0-1.8-1.8h-1.7"/><path d="M12 14.5V2.8M8.2 6.4 12 2.6l3.8 3.8"/></svg>';
// Pipsqueak's questions ("How many dots?", "How many?", "How many dots in all?") are each said in
// a few short ways (flash.js FLASH_ASKS, COUNT_ASKS; lines.js DICE_ASKS), so a fast player doesn't
// hear the same line over and over: each problem picks one (p.way, kept with it for 🔊 and a saved
// run), never the last one of its kind.
const lastAsk = {};
function pickAsk(p) {
  if (!p || p.way != null) return;
  const kind = p.dice ? "dice" : p.op === "⁙" ? (p.count ? "count" : "dots") : null;
  if (!kind) return;
  const n = kind === "dice" ? DICE_ASKS.length : asksOf(p).length;
  p.way = lastAsk[kind] = nextAsk(n, lastAsk[kind]);
}
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
// A QR code as an outline glyph (the start screen's share button, by the title): three corner
// eyes and a few dots.
const QR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><path d="M14 14h3M20 14v3M14 17.5v3.5M17.5 20.5H21M17.5 17.5h.01" stroke-linecap="round"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/></svg>';
$("sayProb").innerHTML = SPEAKER;
$("sayProb").onclick = () => {
  if (!G.cur) return;
  // Pipsqueak's dice are read as dots to count, not as the sum they stand for.
  if (G.cur.dice) say("p", diceAsk(G.cur), true);
  else if (G.cur.fact) say("q", spokenMissing(G.cur), true);
  else say("q", spokenProblem(G.cur), true);
  // A spell or a shape to draw: what to do, every time it's asked for.
  if (G.cur.spell) say("p", PHRASE.spellHow);
  else if (G.cur.op === "⌚" && G.cur.draw) say("p", PHRASE.handsHow);
  else if ((G.cur.kind === "cut")) say("p", PHRASE.cutHow);
  else if (G.cur.draw) say("p", PHRASE.drawHow);
};

function whoUI() {
  const list = store.profiles(), w = $("who");
  w.hidden = list.length < 2;
  w.innerHTML = `Playing as ${hasCaptain() ? `<span class="who-cap">${heroArt(team.captain)}</span>` : ""}<b>${esc(displayName(list, PID))}</b>`;
}

/* ---------- the run ---------- */
// retry: missed facts waiting to come back ({ key, after: problems to go }); recent: the last few
// keys, so a fact doesn't repeat right away; hinted: a hint is open for this problem.
let G = { floor: 0, hearts: 5, hp: 0, max: 0, streak: 0, solved: 0, tries: 0, cur: null, input: "", busy: true, running: false,
  retry: [], recent: [], hinted: false, t0: 0, next: false,
  // Items (loot.js): fx: the Shield, Totem and Magnet armed.
  fx: {}, chest: null };

function heartsUI(cracking) {
  const h = $("hearts");
  h.innerHTML = "";
  const max = band().hearts;
  for (let i = 0; i < max; i++) {
    const s = document.createElement("span");
    s.textContent = "♥";
    if (i === cracking) s.className = "crack";
    else if (i >= G.hearts) s.className = "gone";
    h.appendChild(s);
  }
  h.setAttribute("aria-label", `${G.hearts} of ${max} hearts`);
}
/* ---------- items in a fight (loot.js, DESIGN.md §6.3) ----------
   Three quick-use slots by the hearts, each holding one item. Tap one to use it (not while busy;
   mid-problem is fine). Each item is one use: the slot empties and stays empty; it never refills
   by itself. An empty slot is a dim outline with a "+" that opens 🎒 Items (as pausing to it
   does), the only place slots are filled. An armed Shield, Totem or Magnet shows by the problem
   until it's used (the Totem as a gold ×2). Hidden for a player with no items. */
// An item's icon: its emoji, but the Times Two Totem is a gold "×2" (the ✖️ emoji is a thin grey
// cross on the dark slots).
const itemIcon = (id) => (id === "totem" ? '<span class="tot">×2</span>' : id === "pie" ? PIE : itemOf(id).icon);
const PIE = `<span class="pie">${pieSvg()}</span>`; // a drawn pie with a π vented in the crust (chest.js)
function slotsUI() {
  const box = $("slots");
  const any = inv.slots.some(Boolean) || ITEMS.some((i) => countOf(inv, i.id));
  // What's on, by the problem: a gold ×2 (the Totem), 🛡️ and 🧲, until each is used.
  const on = ["totem", "shield", "magnet"].filter((id) => G.fx[id]);
  $("armed").hidden = !on.length;
  $("armed").innerHTML = on.map((id) => `<i class="on-${id}" title="${esc(itemOf(id).name)}">${id === "totem" ? "×2" : itemOf(id).icon}</i>`).join("");
  // An item armed mid-problem adds its badge to the problem's row: fit the problem again.
  if (G.running && G.cur) requestAnimationFrame(fitProb);
  box.hidden = !any;
  if (!any) return;
  box.innerHTML = inv.slots.map((id, k) => !id
    ? `<button type="button" class="slot empty" data-k="${k}" aria-label="Empty slot: open your items"><span aria-hidden="true">+</span></button>`
    : `<button type="button" class="slot" data-k="${k}" aria-label="Use ${esc(itemOf(id).name)}"><span class="ico" aria-hidden="true">${itemIcon(id)}</span></button>`).join("");
}
function useItem(k) {
  if (!G.running || G.busy || G.paused || G.next || !$("ov").hidden) return;
  const id = inv.slots[k];
  // An empty slot opens 🎒 Items, paused: Done goes straight back to the fight, where it was.
  if (!id) { pause(); if (G.paused) itemsCard(true, false, true); return; }
  if (id === "pie") {
    const r = eatPie(G.hearts, band().hearts);
    if (!r.used) { say("p", LOOT.heartsFull, true); return; }
    G.hearts = r.hearts; heartsUI();
  } else if (G.fx[id]) return; // already on: a second isn't wasted
  useSlot(inv, k); saveItems();
  if (id !== "pie") arm(G.fx, id);
  sfx.powerUp();
  say("p", itemUse(id), true);
  // What it does, the first time it's used.
  if (once("use:" + id)) say("p", itemWhat(id));
  slotsUI();
}
$("slots").addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (b) useItem(Number(b.dataset.k)); });
// Unused armed effects (a Shield never needed) go back in the inventory when a run ends.
function refundArmed() {
  ["shield", "totem", "magnet"].forEach((id) => { if (G.fx[id]) gain(inv, id); });
  G.fx = {};
  saveItems();
}
function hpUI() { $("hpBar").style.width = Math.max(0, G.hp / G.max * 100) + "%"; $("hpTxt").textContent = `${Math.max(0, G.hp)} / ${G.max} HP`; }

// The streak flame: shows once crits are on (3 in a row) and grows at 5 and 10.
const FLAME = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1c1 7 8 10 8 18a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 1-10 1-15z" fill="#ff5a4e" stroke="#0c171c" stroke-width="2" stroke-linejoin="round"/><path d="M12 13c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 1 2 2 2-.5-2 0-4 0-6z" fill="#ffc93c"/></svg>';
function streakUI() {
  const f = $("flame");
  if (G.streak < 3) { f.hidden = true; return; }
  f.hidden = false;
  f.className = "flame" + (G.streak >= 10 ? " s3" : G.streak >= 5 ? " s2" : "");
  f.innerHTML = FLAME + `<span>${G.streak} in a row</span>`;
  f.setAttribute("aria-label", `${G.streak} in a row, critical hits`);
}
function setMsg(t, c = "") { const m = $("msg"); m.textContent = t; m.className = "msg " + c; }
// Ones first (right to left): a stacked problem anywhere, and on Margot-Rythm's floor every + or −
// answer of two or more columns, written across too, so her floor is all one way (the kids found
// switching confusing). Not a □ problem (typed into its □) or one with slots.
const onMargot = () => { const m = G.floors && G.floors[G.floor]; return !!m && (m.base || m.n) === "Margot-Rythm" && G.hp > 0; };
// Ones first (right to left): only a stacked problem, in columns, as it's worked on paper (on every
// floor; Margot-Rythm's are almost all stacked). Answers written across are typed left to right.
function onesFirst(p) {
  return !!(p && p.stacked);
}
// The typed digits under the line swap places, each sliding (in an arc, the outer ones over the
// top) to its mirror column, glowing, then done(). Reduced motion: a short glow, no slide.
const SWAP_MS = 900;
function flipCells(done) {
  const cells = [...document.querySelectorAll("#blank .scell")].filter((c) => c.textContent);
  if (cells.length < 2 || reduced()) { cells.forEach((c) => c.classList.add("flipglow")); setTimeout(done, reduced() ? 500 : 0); return; }
  const xs = cells.map((c) => c.getBoundingClientRect().left), n = cells.length;
  cells.forEach((c, i) => {
    const dx = xs[n - 1 - i] - xs[i], up = (i < n / 2 ? -1 : 1) * 0.55;
    c.classList.add("flipglow");
    c.animate([{ transform: "translate(0,0)" }, { transform: `translate(${dx / 2}px,${up}em) scale(1.15)` }, { transform: `translate(${dx}px,0)` }],
      { duration: SWAP_MS - 150, easing: "ease-in-out", fill: "forwards", delay: 120 });
  });
  setTimeout(done, SWAP_MS + 120);
}
// The typed answer as shown: commas from 10,000 (as the problems write big numbers), and smaller
// type once it's long, so 100,000 fits the box on a phone. Never on a stacked problem (its columns).
function shownInput(t) { return /^\d{5,}$/.test(t) ? commas(Number(t)) : t; }
function fitAns(el, text) { el.classList.toggle("long", text.length >= 6); el.classList.toggle("longer", text.length >= 8); }
function ansUI() {
  const shown = shownInput(G.input);
  $("ans").textContent = shown; fitAns($("ans"), shown);
  // A whole time in two slots (Tick-Tockus): the one being typed glows, the one to come waits,
  // and Hit! says which: "Hour ✓", then "Minutes!".
  const go = $("pad").dataset.mode === "num" || $("pad").dataset.mode === "dec" ? $("pad").querySelector('[data-k="go"]') : null;
  if (G.cur && G.cur.slots && G.slot) {
    G.slot.vals.forEach((v, i) => {
      const b = $("blank" + i);
      if (!b) return;
      b.textContent = v || "?";
      b.classList.toggle("typed", !!v); b.classList.toggle("now", i === G.slot.at); b.classList.toggle("wait", i > G.slot.at && !v);
    });
    // Dollars and cents (Trollar) the same way: "Dollars ✓", then "Cents!".
    // 4th grade's problems name their own slots (fourth.js): "Quotient ✓", then "Remainder!"; "Whole ✓", then "Numerator!".
    // A mixed number has three ("Whole ✓", "Top ✓", "Bottom!"): each but the last says it's done.
    const own = G.cur.slotNames, names = own || (G.cur.op === "$" ? ["Dollars", "Cents"] : ["Hour", "Minutes"]), at = G.slot.at, end = at === G.slot.vals.length - 1;
    const what = names.map((w) => w.toLowerCase());
    if (go) { go.textContent = end ? names[at] + "!" : names[at] + " ✓"; go.classList.add("longkey"); go.setAttribute("aria-label", end ? `Attack with the ${what[at]}` : `The ${what[at]} ${G.cur.op === "$" && !own ? "are" : "is"} done`); }
  } else if (go && go.textContent !== "Hit!") { go.textContent = "Hit!"; go.classList.remove("longkey"); go.setAttribute("aria-label", "Attack"); }
  // The slimes (Slimelipsis): the □ slime fills as you type.
  if (G.cur && G.cur.op === "…") $("prob").innerHTML = slimeRow(G.cur);
  // A missing-number problem fills its □ as you type.
  if (G.cur && G.cur.stacked && $("blank")) { $("blank").innerHTML = stackCells(G.cur, G.input); $("blank").classList.toggle("typed", !!G.input); }
  else if ($("blank")) { const as = G.cur && G.cur.blankAs; $("blank").textContent = shown || as || "?"; $("blank").classList.toggle("typed", !!G.input); $("blank").classList.toggle("nvar", !!as && !shown); fitAns($("blank"), shown); }
  // A long line's □ grows as you type ("98,395 ≈ 100,000"): fit it again.
  if ($("prob") && $("prob").querySelector(".fline, .cmp4, .wide4")) fitLine();
}
// A right answer, sent: it stays where it was typed, gold and solid with a ✓ (styles.css
// body.sent), while the digits fly and the monster's hit plays, so the problem doesn't look asked
// again; the next problem clears it (presentProblem).
function sentUI(on) { document.body.classList.toggle("sent", !!on); }
// What was answered, for the Oops card ("You said 14"): the typed number, both slots ("3:05",
// "7 R 2", "$4 and 35¢"), or the key's word (True, prime, Longer); nothing for a drawing.
function givenAnswer(p) {
  if (!p || p.draw) return "";
  if (p.slots && G.slot) {
    const [a, b] = G.slot.vals;
    if (!a && !b) return "";
    if (p.op === "⌚") return `${a || "?"}:${(b || "").padStart(2, "0")}`;
    if (p.op === "$") return `$${a || 0} and ${b || 0}¢`;
    if (p.op === "D") return `$${a || 0}.${(b || "").padStart(2, "0")}`;
    if (p.op === "R") return `${a} R ${b}`;
    if (p.op === "#") return `${a || "?"} tens and ${b || "?"} ones`;
    if (p.op === "ƒ") return `${a} ${b}/${p.d}`;
    if (p.op === "↔" || p.op === "Q" || p.frac) return `${a || "?"}/${b || "?"}`;
    if (p.op === "S") return `${a} ${b}/${p.D}`;
    if (p.op === "G") return `(${a || "?"}, ${b || "?"})`;
    return [a, b].filter(Boolean).join(" ");
  }
  if (p.grid) return G.point ? `(${G.point.x}, ${G.point.y})` : "";
  if (G.input === "") return "";
  if (p.make) return G.input + "¢"; // what the coins put down made
  if (p.sym) {
    if (p.op === "✓") return G.input === "T" ? "True" : "False";
    if (p.op === "P") return G.input === "P" ? "prime" : "composite";
    if (p.op === "ℓ") return keyWord(p, G.input);
    if (isYesNo(p)) return G.input === "Y" ? "Yes" : "No";
    if (p.choices) return (keys3(p.choices).find(([k]) => k === G.input) || [, G.input])[1];
    return G.input;
  }
  return bigText(G.input);
}
// A shape category's question (3rd grade, "Is every square a rectangle?"), answered on the Yes and
// No keys: length's two big keys.
const isYesNo = (p) => !!p && p.op === "◇" && p.kind === "is";
// The problem as shown: "3 + 4 =", or with a glowing □ for a missing number ("3 + □ = 7").
const BLANK = '<span class="blank" id="blank">?</span>';
const side = (lr, t) => `<span class="side" data-side="${lr}">${t}</span>`;
// A fraction stacked, numerator over denominator: "1/2" → ½ drawn as two rows.
const stacked = (t) => t.replace(/(\d+|□)\/(\d+)/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
// A long line (4th grade's big numbers, a remainder's two slots, a mixed number) shrinks until it
// fits beside its 🔊 and 💡, inside the pad's width: on an iPad in landscape the right column is
// narrow, and "2736 ÷ 7 = □ R □" ran past it.
function fitLine() {
  const box = $("prob"), el = box && box.querySelector(".fline, .cmp4, .wide4"), pad = document.querySelector(".pad");
  if (!el || !pad) return;
  el.style.fontSize = "";
  // Nor under the answer box beside it (the 4th grade's ✏️ makes the row a button wider).
  const ans = $("ans"), ar = ans && ans.offsetWidth ? ans.getBoundingClientRect() : null, pr = pad.getBoundingClientRect();
  const base = parseFloat(getComputedStyle(el).fontSize), right = Math.min(pr.right, ar && ar.left > el.getBoundingClientRect().left ? ar.left - 2 : Infinity) + 1, left = pr.left - 1;
  const out = () => { const r = el.getBoundingClientRect(); return r.right > right || r.left < left; };
  for (let k = 0.95; out() && k >= 0.5; k -= 0.05) el.style.fontSize = (base * k).toFixed(1) + "px";
}
// The whole row (🔊, 💡 and the problem) inside the pad's width: a long sum ("37 + 11 =") on a phone,
// or in an iPad's narrow right column, pushed the 🔊 past the left edge of its panel; and the
// problem's text inside its own box, not under the answer box. The problem shrinks until both
// hold; nothing changes when they already do.
function fitRow() {
  const box = $("prob"), row = box && box.parentElement, pad = document.querySelector(".pad");
  if (!row || !pad || !pad.offsetWidth) return;
  box.style.fontSize = "";
  const pr = pad.getBoundingClientRect(), left = pr.left - 1, ans = $("ans");
  // Out: a button past the pad's left edge, or the problem's text running right past the answer
  // box beside it, or the pad's right edge ("48 + 35 =" read "48 + 3" under the answer box on a
  // phone with the ⚡, an armed 🛡️ and the ✏️ in the row, 2026-11-29). By where its text ends, not
  // its box: a stacked problem's answer cells sit a little past its box on purpose, and that alone
  // shrank every stacked sum to the smallest size on an iPad.
  const tooFar = () => {
    const r = box.getBoundingClientRect(), end = r.left + box.scrollWidth, ar = ans && ans.offsetWidth ? ans.getBoundingClientRect() : null;
    return end > Math.min(pr.right, ar && ar.left > r.left ? ar.left - 2 : Infinity) + 1;
  };
  const out = () => tooFar() || [...row.children].some((c) => c.offsetWidth && c.getBoundingClientRect().left < left);
  if (!out()) return;
  const base = parseFloat(getComputedStyle(box).fontSize);
  for (let i = 1; out() && i <= 9; i++) box.style.fontSize = (base * (1 - i * 0.05)).toFixed(1) + "px";
}
// A badge by the problem (⚡ lightning, 🏈 fourth down, 🛡️ armor, a countdown, the Super Charge, an
// armed item) stacks the row's buttons in one column (.badged, styles.css), so the problem keeps
// its width: with the ⚡ and an armed 🛡️ beside 🔊, 💡 and ✏️ in two columns, an iPad's narrow
// right column left "48 + 35 =" 46 px.
function rowBadges() {
  const row = $("prob").parentElement;
  row.classList.toggle("badged", ["charge", "down", "armor", "cd", "superCharge", "armed"].some((id) => $(id) && !$(id).hidden));
}
function fitProb() { rowBadges(); fitRow(); fitLine(); }
addEventListener("resize", () => requestAnimationFrame(fitProb));
function probUI() {
  const p = G.cur, box = $("prob");
  if (!G.hinted) document.querySelector(".game").classList.remove("tight", "tighter"); // a new problem: the picture back to its size (fitHint)
  // Batch 2 (DESIGN.md §4.1): each with its picture over the line, the hint drawn on the picture.
  // True or false (the Equal Twins): the scale with the equation on it, answered on the True and
  // False keys; once answered it swings to the truth (G.tfDone).
  if (p.op === "✓") box.innerHTML = tfSvg(p, Object.assign({ bare: true }, G.tfDone ? { done: true, from: reduced() ? null : 0 } : { hint: G.hinted })) + `<span class="find tfline">${esc(p.q)}</span><span class="tfask">True or false?</span>`;
  // Fix it: the false equation's scale, tipped; its wrong number lifts above its place and the □
  // takes it (fixLine). Right, the number drops in and the scale levels.
  else if (p.op === "✎") box.innerHTML = tfSvg(p, G.fix && G.fix.done ? { value: p.ans, from: reduced() ? null : tiltOf(p.eq) } : { hint: G.hinted }) + `<span class="find fixline">${fixLine(p)}</span>`;
  // The number line (Halfling): "□/4" under it, stacked like the Tower's fractions, or "Equal parts = □".
  // Fractions of a shape (Halfling): the shape, some parts shaded, over "□/□" typed in two
  // slots, the numerator then the denominator.
  else if (p.op === "↔" && p.kind === "shade") box.innerHTML = shadeSvgOf(p) + `<span class="find"><span class="frac fslots"><span>${slotHTML(0, p)}</span><span>${slotHTML(1, p)}</span></span></span>`;
  else if (p.op === "↔") box.innerHTML = lineSvg(p, { hint: G.hinted }) + `<span class="find">${p.kind === "parts" ? `Equal parts = ${BLANK}` : `<span class="frac"><span>${BLANK}</span><span>${p.d}</span></span>`}</span>`;
  // Place value (Haberhasher): the blocks on their mat, and the question under them.
  else if (p.op === "#") box.innerHTML = pvSvg(p, { hint: G.hinted }) + `<span class="find pvline">${pvLine(p).map((x, i) => (x === null ? slotHTML(i >> 1, p) : esc(x))).join("")}</span>`;
  // Dollars (Trollar): the bills (and coins), and "$□" or "$□ and □¢" in two slots.
  else if (p.op === "$") box.innerHTML = dollarSvg(p, { hint: G.hinted }) + `<span class="find tline">${dollarLine(p).map((x, i, a) => (x !== null ? esc(x) : slotHTML(a.slice(0, i).filter((y) => y === null).length, p))).join("")}</span>`;
  // Reading charts (Graphzilla, batch 3): the chart, the hint drawn on it once it's open, and the
  // question's line under it ("More potions than keys: □").
  else if (p.op === "▥") box.innerHTML = chartSvg(p, { hint: G.hinted }) + `<span class="find chline">${chartLine(p).map((x) => (x === null ? BLANK : esc(x))).join("")}</span>`;
  // Measuring length (Rulerpillar, batch 3): the thing against its ruler or units, its hint drawn
  // on it, and the line under it: "About □ in", "□ cubes", or a two-key question's "The pencil is
  // ?" (answered on the Longer and Shorter keys, as true or false is).
  else if (p.op === "ℓ") box.innerHTML = lengthSvg(p, { hint: G.hinted }) + `<span class="find lenline">${lengthLine(p).map((x) => (x === null ? (p.sym ? '<span class="blank">?</span>' : BLANK) : esc(x))).join("")}</span>`;
  // Shapes (Polly-Gon): "Draw a triangle" over the drawing pad, or the shape to count over its
  // line ("Sides = □", "Each part = 1/□"), the hint drawn on the shape.
  else if (p.op === "◇") { box.innerHTML = shapeHTML(p); if (p.kind === "flat") solidView($("solidPic"), p.solid, { hint: G.hinted }); }
  // The dot flash (Pipsqueak): the dots for a moment, then face down with "Show me again" (once),
  // and "Dots = □" under them. The hint (or a miss) brings them back, grouped.
  else if (p.op === "⁙") box.innerHTML = flashHTML(p);
  // A two- or three-digit sum or difference, stacked in columns (G.cur.stacked): ones under ones,
  // a line, and the answer filling in under it, right-aligned.
  else if (p.stacked) box.innerHTML = stackHTML(p);
  // Time (Tick-Tockus): the clock is the monster itself (clockArt), so here only the line: "□
  // o'clock", "3:□", or "□:□□" in two slots. Elapsed time shows its two clocks (or one) over it,
  // and a time asked by another monster (a missed one coming back) a plain clock.
  // Drawing the hands: the time is on Tick-Tockus's digital face (clockArt); on another monster's
  // floor (a missed one coming back), a digital readout over the line.
  else if (p.op === "⌚" && p.draw) box.innerHTML = `${onClock() ? "" : `<span class="digiclock" role="img" aria-label="${digital(p.h, p.m)}">${digital(p.h, p.m)}</span>`}<span class="find tline">Draw the hands!</span>`;
  else if (p.op === "⌚") box.innerHTML = timePicture(p) + `<span class="find tline">${clockFactLine(p).map((x, i, a) => (x !== null ? esc(x) : slotHTML(a.slice(0, i).filter((y) => y === null).length, p))).join("")}</span>`;
  // What comes next (Slimelipsis): the row of slimes, the □ one glowing and filling as you type.
  else if (p.op === "…") box.innerHTML = slimeRow(p);
  // Odd and even: the slimes holding their numbers, and "Even numbers = □" under them.
  else if (p.op === "◐") box.innerHTML = oddEvenSvg(p, { hint: G.hinted, perRow: p.nums.length <= 6 ? p.nums.length : 4 }) + `<span class="find">${p.ask === "even" ? "Even" : "Odd"} numbers = ${BLANK}</span>`;
  // 4th grade's (fourth.js, angles.js): a line of parts with the answer's □ (or two slots: a
  // remainder, a mixed number) in place, fractions stacked; an angle or a shape drawn over it.
  else if (p.op === "P") box.innerHTML = `<span class="pnum">${p.n}</span><span class="tfask">Prime or composite?</span>`;
  // 5th grade (fifth.js): a box of cubes over its line ("V = □ cubic cm"), its hint drawn on it;
  // a decimal changed to a fraction typed whole, the top then the bottom ("0.6 = □/□").
  else if (p.op === "V") box.innerHTML = volumeSvg(p, { hint: G.hinted }) + `<span class="find fline">${p.line.map((x) => (x === null ? BLANK : esc(x))).join("")}</span>`;
  else if ("QSTU".includes(p.op) && p.slots && p.frac) box.innerHTML = `<span class="fline${p.lhs ? " wide4" : ""}">${esc(p.lhs || p.num)} = <span class="frac fslots"><span>${slotHTML(0, p)}</span><span>${slotHTML(1, p)}</span></span></span>`;
  // Shapes in a hierarchy (5th grade, Polly-Gon): the two shapes over the statement and "Always,
  // sometimes or never?" (the three keys answer); a prism or a pyramid over "Faces = □". Their
  // hints are drawn on the picture.
  else if (p.op === "H" && p.choices) box.innerHTML = categorySvg({ kind: "is", subj: p.subj, cat: p.cat }, { hint: G.hinted }) + `<span class="find fline">${esc(p.expr)}</span><small class="to">${esc(p.ask)}</small>`;
  else if (p.op === "H") box.innerHTML = solidSvg(p, { hint: G.hinted }) + `<span class="find fline">${p.line.map((x) => (x === null ? BLANK : esc(x))).join("")}</span>`;
  // Patterns from two rules (5th grade, Slimelipsis): the two rows lined up in pairs over the
  // question ("Next in B = □"), the hint's hops drawn on them. The coordinate plane: a point to
  // read over "(□, □)" (x, then y); a point to plot ("Put a dot at (3, 5)") or the rules' next
  // pair, the plane in the pad's place (padUI "grid:").
  else if (p.op === "B") box.innerHTML = rulesSvg(p, { hint: G.hinted }) + `<span class="find fline">${p.line.map((x) => (x === null ? BLANK : esc(x))).join("")}</span>`;
  else if (p.op === "G" && p.kind === "r") box.innerHTML = gridSvg(p.grid || PLANE, { point: p.pt, label: "A point on the plane" }).replace('class="plane"', 'class="plane read5"') + `<span class="find fline">${partsHTML(p)}</span>`;
  else if (p.op === "G" && p.kind === "t") box.innerHTML = rulesSvg(p, { hint: G.hinted }) + `<span class="find fline">Plot the next pair (A, B).</span>`;
  else if (p.op === "G") box.innerHTML = `<span class="fline">Put a dot at <b>(${p.x}, ${p.y})</b></span>`;
  // Bigger or smaller than 1? (5th grade's unlike fractions): the sum over its question; the
  // Bigger, Smaller and Same keys answer (padUI "tri:").
  else if (p.choices) box.innerHTML = `<span class="fline">${esc(p.expr)}</span><small class="to">${esc(p.ask)}</small>`;
  // A two-step story (3rd grade, third.js): the story over its line, "n = □" (the voice reads it).
  else if (p.parts) box.innerHTML = (p.op === "∠" ? angleSvg(p, { hint: G.hinted }) : p.story ? `<span class="story">${esc(p.text)}</span>` : "") + `<span class="${p.op === "∠" || p.story ? "find " : ""}fline${p.parts.join("").length > 15 ? " wide4" : ""}">${partsHTML(p)}</span>` + (p.under ? `<small class="to">${esc(p.under)}</small>` : "");
  // A comparison: each side in its own box, so Chompers can eat the bigger one (chompAct).
  // Fractions (the Tower) stacked, as the Tower shows them: 3/8 ○ 5/8. Big numbers (the Forge)
  // with commas, a little smaller.
  else if (p.sym && p.op === "○") box.innerHTML = `<span class="${p.big ? "cmp4" : ""}">${side("l", p.frac ? stacked(esc(p.l)) : esc(bigText(p.l)))} ${BLANK} ${side("r", p.frac ? stacked(esc(p.r)) : esc(bigText(p.r)))}</span>`;
  // A missing addend within 1000 (456 + □ = 800), a little smaller, as a three-digit sum is.
  else if (p.blank && p.fact && Math.max(p.x, p.fact.ans) >= 100) box.innerHTML = `<span class="wide3">${esc(p.q).replace("□", BLANK)}</span>`;
  else if (p.blank || p.sym || p.op === "=") box.innerHTML = esc(p.q).replace("□", BLANK);
  // "7 or 4": which is more (K). The voice asks it; the answer box is the answer.
  else if (p.op === "more" || p.op === "less") box.innerHTML = `${side("l", p.x)} <small class="or">or</small> ${side("r", p.y)}`;
  // Fractions, stacked, with the glowing □ as the hidden numerator: 1/2 = □/4.
  else if (p.op === "/") box.innerHTML = stacked(esc(p.q)).replace("□", BLANK);
  // Rounding: 47 ≈ □, and to what.
  // The Forge's big numbers (98,395 ≈ □) a little smaller, and fitted (fitLine) like its other long
  // lines: on an iPad mini the answer box ran past the right column.
  else if (p.op === "≈") box.innerHTML = `<span class="fline${p.n >= 1000 ? " wide4" : ""}">${esc(bigText(p.q)).replace("□", BLANK)}</span><small class="to">nearest ${bigText(p.to)}</small>`;
  // A rectangle, drawn: "Area = □".
  else if (p.op === "▭") box.innerHTML = ("dPc".includes(p.kind) ? areaMoreSvg(p) : rectSvg(p)) + `<span class="find">${esc(p.q).replace("□", BLANK)}</span>`;
  // An array (Squaresquatch), drawn: rows of dots, and "5 + 5 + 5 = □" under them.
  else if (p.op === "▦") box.innerHTML = arraySvg(p) + `<span class="find">${esc(p.q).replace("□", BLANK)}</span>`;
  // Three numbers (Triceraplus), a little smaller so "4 + 6 + 3 =" fits beside the buttons on a small phone.
  // Four two-digit numbers (Triceraplus in the Mines) smaller still, so the line fits an iPhone SE.
  // (Thin spaces round the + signs for four numbers.)
  else if (p.op === "Σ") { const four = p.nums && p.nums.length > 3; box.innerHTML = `<span class="sum3${four ? " sum4" : Math.max(...(p.nums || [0])) >= 10 ? " sum3w" : ""}">${four ? esc(p.q).replace(/ \+ /g, "\u2009+\u2009") : esc(p.q)} =</span>`; }
  // Dice (Pipsqueak's Flash): each number as a die, to count by sight. They stay dice: once the
  // hint is open (G.hinted), each die gets its number in a little gold badge beside it.
  else if (p.dice) { const die = (n) => `<span class="dn${G.hinted ? " told" : ""}" data-n="${n}">${dieSvg(n)}${G.hinted ? `<b class="dnum" aria-hidden="true">${n}</b>` : ""}</span>`; box.innerHTML = `${die(p.x)} + ${die(p.y)} =`; }
  // "How many quarters?": the pile, then "quarters = ?" with a □ that fills as you type, as a
  // missing number does, under the pile (styles.css .game.find), so it fits a phone.
  // Making an amount (Trollar, 2nd grade): just "Make 47¢"; the coins go on the counter in the
  // pad's place (padUI "make:…", makeUI), with the tray of coins to use under it.
  else if (p.op === "¢" && p.make) box.innerHTML = `<span class="mkline">Make <b>${p.amt}¢</b></span>`;
  else if (p.op === "¢" && p.find) box.innerHTML = coinsSvg(p.pile) + `<span class="find">${coinOf(p.find).names} = <span class="blank" id="blank">?</span></span>`;
  else if (p.op === "¢") box.innerHTML = coinsSvg(p.pile) + " =";
  // Flipped by Judo Judy: each number in its own box, so the throw can swap them (judoThrow).
  else if (p.flipped) box.innerHTML = `<span class="jn">${p.x}</span> <span class="jop">${p.op}</span> <span class="jn">${p.y}</span> =`;
  // Three-digit numbers on one line ("287 + 359 ="), a little smaller so it fits an iPhone SE.
  // Four- and five-digit numbers (the Forge) smaller again, with commas from 10,000.
  else if ("+-×÷".includes(p.op) && Math.max(p.x, p.y, p.ans) >= 1000) box.innerHTML = `<span class="wide3 wide4">${esc(bigText(p.q))} =</span>`;
  else if ((p.op === "+" || p.op === "-") && Math.max(p.x, p.y) >= 100) box.innerHTML = `<span class="wide3">${esc(p.q)} =</span>`;
  else box.textContent = p.q + " =";
  document.querySelector(".game").classList.toggle("missing", !!p.blank || !!p.sym || p.op === "=" || !!p.find || !!p.make || !!p.stacked || "/≈▭▦⌚…◐✓✎↔#$◇⁙REFƒdu∠PD▥ℓWVNQASXYTUCHBOG".includes(p.op));
  padUI(p.spell ? "spell" : p.draw ? "draw" : p.grid ? "grid:" + p.grid : p.choices ? "tri:" + p.choices : p.dec ? "dec" : p.kind === "which" && p.op === "◇" ? "pick:" + pickOrder(p).join(",") : p.op === "✓" ? "tf" : p.op === "P" ? "pc" : p.op === "ℓ" && p.sym ? "len:" + lengthKeys(p).map((k) => k[0]).join("") : isYesNo(p) ? "len:YN" : p.make ? "make:" + p.use : p.sym ? "cmp" : "num");
  if (p.make) makeUI();
  // Typed ones first (stacked): delete takes back the leftmost digit, so its icon points right.
  $("pad").classList.toggle("rtl", onesFirst(p) && $("pad").dataset.mode === "num");
  requestAnimationFrame(fitProb);
  document.querySelector(".game").classList.toggle("cents", p.op === "¢" && !p.find && !p.make);
  document.querySelector(".game").classList.toggle("find", !!p.find || !!p.story || "▭▦⌚◐✓✎↔#$⁙∠P▥ℓVHB".includes(p.op) || (p.op === "G" && p.kind !== "p") || (p.op === "◇" && !p.draw && p.kind !== "which"));
  document.querySelector(".game").classList.toggle("shape", p.op === "◇" && !p.draw && p.kind !== "which");
  document.querySelector(".game").classList.toggle("stack", !!p.stacked);
  // A wide picture over its line (batch 2's): on phones the 🔊 and 💡 buttons stack beside it.
  document.querySelector(".game").classList.toggle("pic", "✓✎↔#$⁙▥ℓVHB".includes(p.op) || (p.op === "G" && p.kind !== "p"));
  document.querySelector(".game").classList.toggle("chart", p.op === "▥");
  document.querySelector(".game").classList.toggle("slimes", p.op === "…" || p.op === "◐");
  document.querySelector(".game").classList.toggle("hinted", !!G.hinted); // a hint drawn on the picture (iPad keeps it short)
}
// Answer slot i of a problem: one slot is the usual glowing □ (#blank); two (a whole time) are
// #blank0 and #blank1, the hour, then the minutes.
function flashHTML(p) {
  const F = G.flash || {}, hidden = !F.shown && !F.grouped;
  const peek = hidden && !F.peeked ? '<button type="button" class="peek" id="peek">👀 Show me again</button>' : "";
  return `<span class="dotcard${hidden ? " down" : ""}">${flashSvg(p, { hidden, hint: F.grouped })}${peek}</span><span class="find">Dots = ${BLANK}</span>`;
}
// A letter for the unknown (3rd grade's two steps, third.js blankAs): the box shows the n itself.
const slotHTML = (i, p) => (p.slots ? `<span class="blank tslot${i ? " wait" : " now"}" id="blank${i}">?</span>` : p.blankAs ? `<span class="blank nvar" id="blank">${esc(p.blankAs)}</span>` : BLANK);
// 4th grade's line (fourth.js parts): text with its fractions stacked, and the □ or the slots.
// A mixed number's numerator slot sits over its denominator (□ □/8).
function partsHTML(p) {
  let k = 0;
  // n (a letter for a number) and units (ft, in, kg) in Nunito: Bungee has only capitals.
  // A power of 10 (5th grade, "10^3") with its exponent raised.
  const words = (t) => (p.op === "E" ? t.replace(/\bn\b/g, '<i class="var">n</i>') : p.op === "u" || p.units ? t.replace(/\b([a-zA-Z]+)\b/g, '<span class="unit">$1</span>') : t).replace(/\^(\d)/g, "<sup>$1</sup>");
  const out = p.parts.map((x) => (x === null ? slotHTML(k++, p) : words(esc(bigText(x)))));
  return out.map((x, i) => (p.parts[i] === null || !p.parts[i] ? x : stacked(x))).join("")
    .replace(/(<span class="blank[^"]*"[^>]*>\?<\/span>)\/(\d+)/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
}
// Fix it's line: the false equation, its wrong number in place for a moment, then (G.fix.swapped)
// crossed out and lifted above its place, small and red, the □ taking its place, so the line
// always reads as one equation. Right, the number settles in and the crossed-out one fades.
function fixLine(p) {
  const wrong = p.eq[p.eq.fix][p.eq[p.eq.fix].length - 1], f = G.fix || {};
  const slot = f.done ? `<span class="blank typed fixin">${p.ans}</span>` : BLANK;
  return fixParts(p).map((x) => (x !== null ? esc(x) : f.swapped ? `<span class="fixslot${f.done ? " settled" : ""}"><s class="was">${wrong}</s>${slot}</span>` : `<span class="fixslot pre">${wrong}</span>`)).join("");
}
// Stacked in columns: each number right-aligned over the other, the sign at the left of the second,
// a line, and the answer's □ under it, right-aligned, as wide as the widest number.
// Adding up to four numbers (Triceraplus in the Mines) stacks them all, the + by the last.
// How many columns a stacked problem has: the widest number or the answer.
const stackWidth = (p) => Math.max(...(p.nums || [p.x, p.y]).map((n) => String(n).length), String(p.ans).length);
// The answer row under the line: one cell per column, filled from the right as digits are typed
// (right to left, ones first, as it's worked on paper), with a blinking cursor in the next column to
// fill. On Margot-Rythm's floor an answer written across is typed the same way (onesFirst), in the
// same cells, so her floor never switches direction.
function stackCells(p, typed) {
  const w = stackWidth(p), t = String(typed || "");
  return Array.from({ length: w }, (_, i) => {
    const fromRight = w - 1 - i, d = fromRight < t.length ? t[t.length - 1 - fromRight] : "";
    const cur = !d && fromRight === t.length;
    return `<span class="scell${d ? " full" : ""}${cur ? " cur" : ""}">${d ? esc(d) : ""}</span>`;
  }).join("");
}
function stackHTML(p) {
  const nums = p.nums || [p.x, p.y], w = stackWidth(p);
  // Each digit in a cell of its own, one column wide (the answer's cells are the same width), so
  // ones line up under ones whatever the font: Bungee's digits aren't all the same width, and
  // long numbers drifted out of their columns.
  const cols = (n) => `<span class="scols">${[...String(n)].map((d) => `<span class="scell">${d}</span>`).join("")}</span>`;
  // Marking regrouping (two-digit numbers and bigger, twodigit.js markable): a row above the numbers,
  // always there so a mark never moves anything, and the top number's digits tappable to regroup.
  const mk = markable(p), M = G.marks || { carry: [], gives: [] };
  const view = mk && p.op === "-" ? regroupView(p.x, M.gives) : null;
  const top = (n) => `<span class="scols">${view.slice().reverse().map((v, i, a) => {
    const c = a.length - 1 - i;
    return `<span class="scell${c ? " tap" : ""}${v.crossed ? " x" : ""}" data-col="${c}">${v.front ? '<i class="f1">1</i>' : ""}${v.d}</span>`;
  }).join("")}</span>`;
  const marks = !mk ? "" : `<span class="sop"></span><span class="snum smarks" aria-hidden="true"><span class="scols">${Array.from({ length: w }, (_, i) => {
    const c = w - 1 - i;
    if (p.op !== "-") return `<span class="scell smark${c ? " tap" : ""}" data-col="${c}">${M.carry.includes(c) ? "1" : ""}</span>`;
    const v = view[c], can = !!v && c > 0;
    return `<span class="scell smark${can ? " tap" : ""}"${can ? ` data-col="${c}"` : ""}>${v ? v.above : ""}</span>`;
  }).join("")}</span></span>`;
  const rows = nums.map((n, i) => `<span class="sop">${i === nums.length - 1 ? (p.op === "-" ? "−" : "+") : ""}</span><span class="snum${i ? "" : " stop"}">${i === 0 && view ? top(n) : cols(n)}</span>`).join("");
  return `<span class="stacked${nums.length > 2 ? " rows" + nums.length : ""}${mk ? " mk" : ""}" style="--w:${w}" role="img" aria-label="${esc(p.q)}">${marks}${rows}<span class="sbar"></span><span class="sop"></span><span class="snum sans"><span class="blank scells" id="blank" aria-label="Answer, typed from the ones">${stackCells(p, "")}</span></span></span>`;
}
// Whether to say how to mark this markable problem: the first 2 times for each (carrying,
// regrouping), and in each of the first 3 markable problems while nothing has been marked yet
// (saved in told: markSeen, marked).
function markTell() {
  const told = store.player(PID).get("told", {}) || {}, n = (told.markSeen || 0) + 1;
  if (n <= 3) { told.markSeen = n; store.player(PID).set("told", told); }
  const first = once(G.cur.op === "-" ? "regroupMark" : "carryMark", 2);
  return first || (n <= 3 && !told.marked);
}
// A tap on the marking row or the top number's digits (markable problems): a carried 1 toggled
// above a column, or a digit regrouped (or the regroup undone). A scratch mark only: nothing about
// the answer, its time or its record changes. Not while busy (an attack) or after a miss.
function markTap(e) {
  const p = G.cur, cell = e.target.closest(".stacked.mk [data-col]");
  if (!cell || !p || !markable(p) || G.busy || G.next || G.paused) return;
  const col = Number(cell.dataset.col), M = G.marks || (G.marks = { carry: [], gives: [] });
  const before = JSON.stringify(M);
  if (p.op !== "-") M.carry = toggleCarry(M.carry, col, stackWidth(p));
  else {
    // One place at a time: a 0 with nothing to give yet, or a regroup the next column has built on,
    // stays as it is, with a little shake (and, the first 2 times, where to look).
    const move = regroupMove(p.x, M.gives, col);
    if (move === "empty" || move === "blocked") {
      const d = $("prob").querySelector(`.stop .scell[data-col="${col}"]`);
      if (d && !reduced()) restartAnim(d, "nope");
      if (move === "empty" && once("regroupEmpty", 2)) say("p", PHRASE.regroupEmpty, true);
      return;
    }
    M.gives = regroup(p.x, M.gives, col);
  }
  if (JSON.stringify(M) === before) return;
  sfx.tick();
  $("prob").innerHTML = stackHTML(p);
  ansUI();
  // They've found it: the voice stops reminding them (markTell).
  const told = store.player(PID).get("told", {}) || {};
  if (!told.marked) { told.marked = 1; store.player(PID).set("told", told); }
}
$("prob").addEventListener("click", markTap);
/* ---------- building with shapes: filling an outline (compose.js) ----------
   A tap inside the outline puts a piece in the next open spot of its tiling (the pieces always
   sit together, wherever the kid tapped); a tap on a placed piece takes the last one away; Clear
   empties it. Full, the outline glows and the voice asks how many it took (once a problem). The
   game never counts for the kid: the question is on screen from the start, and the answer is
   typed and recorded like any. Mouse and touch alike (a click). */
function fillTap(e) {
  const t = e.target.closest("[data-fill]"), p = G.cur;
  if (!t || !G.fill || !p || p.kind !== "fill" || G.busy || G.paused || !G.running) return;
  const N = p.ans, was = G.fill.n, act = t.dataset.fill;
  G.fill.n = act === "clear" ? 0 : act === "take" ? Math.max(0, was - 1) : Math.min(N, was + 1);
  if (G.fill.n === was) return;
  G.fill.pop = G.fill.n > was;
  sfx.tick();
  $("prob").innerHTML = shapeHTML(p);
  ansUI();
  if (G.fill.n === N) {
    sfx.powerUp();
    if (!G.fill.told) { G.fill.told = true; say("m", fillAsk(G.cur), false, asked(G.cur)); }
  }
}
$("prob").addEventListener("click", fillTap);
// A shape problem (Polly-Gon): what to draw (the voice says it too; the body flashes it), or the
// shape to count over its line, with the hint drawn on it once it's open.
function shapeHTML(p) {
  if (p.kind === "which") return `<span class="drawask">Tap the <b>${esc(p.solid)}</b></span>`;
  // A shape category (3rd grade): the two shapes, and the question over the Yes and No keys.
  if (p.kind === "is") return countSvg(p, { hint: G.hinted }) + `<span class="find tfask isask">Is every <b>${esc(p.subj)}</b> ${article(p.cat)}<b>${esc(p.cat)}</b>?</span>`;
  if (p.kind === "flat") return `<div class="solidpic" id="solidPic"></div><span class="find">Flat faces = ${BLANK}</span>`;
  if (p.kind === "cut") return `<span class="drawask">Cut it into <b>${CUT_WORD[p.n]}</b></span>`;
  // Building with shapes: a picture made of shapes (its hint counts the asked kind on it), or an
  // outline to fill, tapped (fillTap), with its question under it from the start.
  if (FIND_KINDS.includes(p.kind)) return findSvg(p, { hint: G.hinted }) + `<span class="find">${esc(p.q).replace("□", BLANK)}</span>`;
  if (p.kind === "pic") return picSvg(p, { hint: G.hinted }) + `<span class="find">${esc(p.q).replace("□", BLANK)}</span>`;
  if (p.kind === "fill") return fillSvg(p, { n: G.fill ? G.fill.n : 0, tap: true, pop: G.fill && G.fill.pop && !reduced() }) + `<span class="find">${esc(p.q).replace("□", BLANK)}</span>`;
  if (p.draw) return `<span class="drawask">Draw ${article(p.shape)}<b>${esc(p.shape)}</b></span>`;
  const pic = countSvg(p, { hint: G.hinted });
  if (p.kind === "unit") return pic + `<span class="find">Each part = <span class="frac"><span>1</span><span>${BLANK}</span></span></span>`;
  return pic + `<span class="find">${p.shape === "circle" && p.kind === "sides" ? "Straight sides" : SHAPE_LINE[p.kind]} = ${BLANK}</span>`;
}
// How often a two- or three-digit + or − is stacked (always on Margot-Rythm's floor: her art is a
// stacked sum with a carried 1). ?stacked stacks every one, for testing.
const STACK_ALWAYS = new URLSearchParams(location.search).has("stacked");
// Is the monster on this floor Tick-Tockus (or one of its looks)? Then the clock is the monster.
const onClock = () => { const m = G.floors && G.floors[G.floor]; return !!m && (m.base || m.n) === "Tick-Tockus"; };
// Tick-Tockus showing the problem's time (elapsed time's start), with the hint's layer on it.
function clockArt(layer) {
  const p = G.cur;
  if (!onClock() || !p || p.op !== "⌚") return;
  // Drawing the hands: Tick-Tockus turns into a digital clock showing the time to draw (its hands
  // would be the answer; it used to keep its own 10:10 beside a separate readout).
  $("mon").innerHTML = monsterArt(Object.assign({}, G.floors[G.floor], { at: p.draw ? { h: p.h, m: p.m, digital: true } : { h: p.h, m: p.m, layer } }));
}
// Quarterjack wearing the problem's fraction on its jersey (monsters.js jerseyFrac; ¼ with none),
// as Tick-Tockus shows the time asked; Graphzilla's back plates rising as the chart's bars
// (charts.js platesOf; its own plates for anything else).
function jerseyArt() {
  const m = G.floors && G.floors[G.floor], k = m && (m.base || m.n);
  if (!m || !G.cur) return;
  if (k === "Quarterjack") $("mon").innerHTML = monsterArt(Object.assign({}, m, { frac: jerseyFrac(G.cur) }));
  else if (k === "Graphzilla") $("mon").innerHTML = monsterArt(Object.assign({}, m, { plates: G.cur.op === "▥" ? platesOf(G.cur) : null }));
}
// The picture over a time problem's line: elapsed time's clocks (with the open number line or
// the sweep once the hint is open), or a plain clock when the monster isn't Tick-Tockus.
function timePicture(p) {
  if (p.kind === "long" || p.kind === "add") return elapsedSvg(p, { hint: G.hinted });
  if (onClock()) return "";
  return clockSvg(p.h, p.m, { monster: false, hint: G.hinted ? clockFactHint(p, false).layer : null, label: "a clock" }).replace('<svg viewBox="0 0 240 240"', '<svg viewBox="-16 -16 272 272"');
}
// The slimes' row (Slimelipsis), with what's typed in the □ and the hint's hops once it's open.
const slimeRow = (p) => patternSvg(p, { typed: G.input, hops: G.hinted ? patternFactHint(p, false).hops : null, label: p.q });
// The facts a monster asks: its strand in this stratum (Trollar's coins) or the stratum's band.
const strandOf = (m) => bandOf(wing(), m);
// The stratum's path (wings.js PATHS, DESIGN.md §4.3): the chapter reached (?chapter=N tries
// another, for testing; not saved), the steps open now, and a band's open levels in them.
const CHAPTER_AT = Number(new URLSearchParams(location.search).get("chapter")) || 0;
const chapterNow = (w = wing()) => (CHAPTER_AT ? Math.min(CHAPTER_AT, chaptersOf(PATHS[w.id])) : chapterOf(w, progress));
const stepsNow = (w = wing()) => stepsOpen(w, progress, recs, chapterNow(w));
const levelsFor = (bk, w = wing()) => openLevels(PATHS[w.id], stepsNow(w).open, bk);
// The Legend boss (DESIGN.md §14.2, wings.js legendDue): once a stratum's priority steps are
// mastered, the next run there ends with its boss's golden form, at any depth, until it's beaten.
// ?legend treats the stratum as mastered, for testing (with ?floor=6 to start at the boss).
const LEGEND_TEST = new URLSearchParams(location.search).has("legend");
// Endless (DESIGN.md §6.4): a stratum whose Legend is beaten keeps going, asking the facts already
// learned there (learn.js endlessKey). ?endless treats the stratum played as Legend-beaten, for
// testing (nothing saved).
const ENDLESS_TEST = new URLSearchParams(location.search).has("endless");
const endlessOn = (w = wing()) => legendBeaten(w, progress) || (ENDLESS_TEST && w.id === wing().id);
// Whether a run in this stratum at this depth ends with the Legend (wings.js legendHere: it waits
// at a depth, the next mega depth once it's ready).
const legendNow = (w = wing(), depth = G.depth) => !(ENDLESS_TEST && w.id === wing().id) && legendHere(w, progress, recs, depth, LEGEND_TEST);
const onLegend = () => { const m = G.floors && G.floors[G.floor]; return !!m && m.form === "legend"; };
// The band the problem on screen is from: the Legend's exam mixes every band and strand of the
// path (G.examBand), every other fight asks the monster's own (strandOf).
const curBand = () => G.examBand || strandOf(G.floors[G.floor]);
// Monsters arriving as their step opens (DESIGN.md §4.3): kept for the next floor-cleared or end
// card ("A new monster appears in the Mines: Squaresquatch!"), and they take a depth-1 floor from
// the next run.
function arrived(before, after) {
  const path = PATHS[wing().id], was = stepMonsters(path, before);
  for (const n of stepMonsters(path, after)) if (!was.includes(n) && !(G.news || []).includes(n)) (G.news ||= []).push(n);
}
// The card's announcement of the monsters that arrived, said aloud; then they've been announced.
function newsHTML() {
  const names = G.news || [], w = wing();
  G.news = [];
  return names.map((n) => {
    const m = MON.find((x) => x.n === n);
    say("p", newMonsterLine(m, w));
    return `<div class="newmon" role="status"><div class="cardmon small">${monsterArt(m)}</div><p><b>A new monster appears!</b>${esc(n)} joins ${esc(wing().name.replace(/^The /, "the "))}.</p></div>`;
  }).join("");
}
// A step that joined stays open: the most that ever joined is saved with the stratum's progress.
function keepSteps(w = wing()) {
  const n = stepsNow(w).joined, p = progress[w.id] || (progress[w.id] = { boss: 0, best: 0 });
  if (n > (p.steps || 0)) { p.steps = n; markPath(w.id, p); store.player(PID).set("wings", progress); }
}
// A problem with its answer, for the miss message and the Oops card: "3 + 4 = 7", "3 + 4 = 7"
// for 3 + □ = 7, and "10 + 5 + 1 = 16¢" for coins (just "16¢" for one coin, "2 dimes" for
// finding them).
function shownFact(p, ans) {
  // Time, patterns, and odd and even show their own answers ("3:35", "2, 4, 6, 8", "3 even
  // numbers"), in bold on the Oops card.
  const bold = typeof ans === "string" && ans.startsWith("<b>"), b = (t) => (bold ? `<b>${esc(t)}</b>` : esc(t));
  if (p.op === "⌚") return p.kind === "long" ? `${esc(p.q)}: ${b(clockAnswer(p))}` : p.kind === "add" ? `${esc(p.q)} = ${b(clockAnswer(p))}` : b(clockAnswer(p));
  if (p.op === "…") return p.nums.map((n, i) => (i === p.blank ? b(n) : n)).join(", ");
  if (p.op === "◐") return `${b(p.ans)} ${p.ask} number${p.ans === 1 ? "" : "s"}`;
  // A chart: its line with the answer, "More potions than keys: 4".
  if (p.op === "▥") return `${esc(chartLine(p)[0])}${b(p.ans)}`;
  // Length: its line with the answer, "About 6 in", "The pencil is longer", "The longest? No".
  if (p.op === "ℓ") return esc(p.q).replace("□", p.sym ? b(/^[YN]$/.test(p.sym) ? keyWord(p, p.sym) : keyWord(p, p.sym).toLowerCase()) : b(p.ans));
  // Batch 2: "4 + 2 = 7 is False", fix it filled in ("4 + 2 = 6"), "3/4", "4 equal parts",
  // "34 tens and 3 ones = 343", "$26", "$11 and 37¢".
  if (p.op === "✓") return `${esc(p.q)} is ${b(p.sym === "T" ? "True" : "False")}`;
  if (p.op === "P") return `${p.n} is ${b(p.sym === "P" ? "prime" : "composite")}`;
  if (p.op === "✎") return fixParts(p).map((x) => (x !== null ? esc(x) : b(p.ans))).join("");
  if (p.op === "↔") return p.kind === "parts" ? `${b(p.d)} equal parts` : p.kind === "shade" ? `${b(p.k + "/" + p.d)} is shaded` : `${b(p.n)}/${p.d}`;
  if (p.op === "#") return pvLine(p).map((x, i) => (x !== null ? esc(x) : b(p.slots ? p.slots[i >> 1] : p.ans))).join("");
  if (p.op === "$") return b(moneyText(p));
  // The dot flash: "2 + 2 = 4", or "1 dot".
  if (p.op === "⁙") return p.groups.length > 1 ? `${p.groups.join(" + ")} = ${b(p.ans)}` : `${b(p.ans)} dot`;
  // Shapes: "Here's a triangle." (a drawing), "A hexagon has 6 sides", "Corners = 5",
  // "Each part = 1/4".
  if (p.op === "◇") {
    if (p.kind === "cut") return `${p.n} equal parts: ${b(CUT_WORD[p.n])}`;
    if (p.kind === "which") return `This is the ${b(p.solid)}.`;
    if (p.kind === "is") return `Is every ${esc(p.subj)} ${article(p.cat)}${esc(p.cat)}? ${b(p.sym === "Y" ? "Yes" : "No")}`;
    if (p.kind === "pic" || p.kind === "fill" || FIND_KINDS.includes(p.kind)) return esc(p.q).replace("□", b(p.ans));
    if (p.kind === "flat") return `A ${esc(p.solid)} has ${b(p.ans)} flat face${p.ans === 1 ? "" : "s"}`;
    if (p.draw) return `Here's ${article(p.shape)}${b(p.shape)}.`;
    if (p.kind === "unit") return `Each part = 1/${b(p.ans)}`;
    if (p.shape) return `${esc(article(p.shape).trim().replace(/^a/, "A"))} ${esc(p.shape)} has ${b(p.ans)} ${p.shape === "circle" && p.kind === "sides" ? "straight sides" : p.kind}`;
    return `${SHAPE_LINE[p.kind]} = ${b(p.ans)}`;
  }
  // 4th grade's: "29 ÷ 4 = 7 R 1", "2 1/8 + 3/8 = 2 4/8", "Angle = 40°".
  // 5th grade's: "1/2 + 3/4 is bigger than 1", "0.6 = 3/5", "1/2 + 1/3 = 5/6", "10³ = 1000".
  if (p.choices === "ASN") return esc(p.expr).replace(" is ", ` is ${b({ A: "always", S: "sometimes", N: "never" }[p.sym])} `);
  if (p.choices) { const t = p.than ?? 1; return `${esc(p.expr)} is ${b(p.sym === "B" ? `bigger than ${t}` : p.sym === "S" ? `smaller than ${t}` : t === 1 ? "exactly 1" : `the same as ${t}`)}`; }
  if ("QSTU".includes(p.op) && p.frac) return `${esc(p.lhs || p.num)} = ${b(p.ans)}`;
  if (p.parts) return fourthLine(p, (v) => (bold ? `<b>${v}</b>` : String(v))).map((x, i) => (p.parts[i] === null ? x : esc(bigText(x)).replace(/\^(\d)/g, "<sup>$1</sup>"))).join("");
  if (p.sym) return bigText(p.q).replace("□", typeof ans === "string" && ans.startsWith("<b>") ? `<b>${esc(p.sym)}</b>` : p.sym);
  if (p.blank || p.op === "=" || p.op === "/" || p.op === "≈" || p.op === "▦") return filled(p, ans);
  // A side to find (4th grade): "Area 48, sides 6 and 8".
  if (p.op === "▭" && (p.kind === "s" || p.kind === "q")) return `${p.kind === "s" ? "Area " + p.area : "Perimeter " + p.per}, sides ${p.h} and ${ans}`;
  if (p.op === "▭" && "dPc".includes(p.kind)) return esc(p.q).replace("□", ans);
  if (p.op === "▭") return p.w + " by " + p.h + ": " + filled(p, ans);
  if ((p.op === "more" || p.op === "less") && p.x === p.y) return `${ans} and ${ans} are equal`;
  if (p.op === "more" || p.op === "less") return `${ans} is ${p.op}`;
  // Making an amount: one right way, the fewest coins, "25 + 10 + 10 + 1 + 1 = 47¢".
  if (p.op === "¢" && p.make) return `${pileOf(p).map((c) => coinOf(c.k).v).join(" + ")} = ${ans}¢`;
  if (p.op === "¢" && p.find) return `${ans} ${p.ans === 1 ? coinOf(p.find).name : p.q}`;
  if (p.op === "¢") return (p.q.includes("+") ? p.q + " = " : "") + ans + "¢";
  return `${esc(bigText(p.q))} = ${bigText(ans)}`;
}
// The fact whose hint helps: the problem itself (hints.js works out a □ problem's own hint, or
// uses the fact that works it out: 7 − 3 for 3 + □ = 7).
const hintFact = () => G.cur;

// A fresh run through the current Wing: its floors, with this player's rescue floor.
// The dive, down the side of the monster's box: every depth of this stratum from the top, the
// ones cleared filled in, this run's depth marked, and two still below. It scrolls, and opens
// with this run's depth in the middle. Dots on phones; with numbers on wider screens.
// A depth's score: the most stars earned in one run at it, of the most a run can earn.
const depthScore = (w, n) => ({ got: ((progress[w.id] || {}).depthStars || {})[n] || 0, max: wingStars(w, progress).max });
function diveUI() {
  const d = G.depth, w = wing(), last = Math.max(MAP_DEPTHS, d + 2), rows = [];
  for (let n = 1; n <= last; n++) {
    const sc = depthScore(w, n), score = sc.got ? `<small>★${sc.got}</small>` : "";
    rows.push(`<li class="${n < d ? "done" : n === d ? "now" : ""}${isMega(n) ? " mega" : ""}" data-n="${n}" data-score="${sc.got}" data-max="${sc.max}"><i></i><span>${n}</span>${score}</li>`);
  }
  const box = $("dive");
  box.innerHTML = rows.join("");
  box.setAttribute("aria-label", `Depth ${d} of your dive into ${wing().name}`);
  requestAnimationFrame(() => { const now = box.querySelector(".now"); if (now) box.scrollTop = now.offsetTop - box.clientHeight / 2 + now.offsetHeight / 2; });
}
// Tapping a depth on the dive (on phones, where the scores don't fit) shows its score in a bubble.
$("dive").addEventListener("click", (e) => {
  const li = e.target.closest("li"), tip = $("diveTip");
  if (!li) return;
  const n = +li.dataset.n, got = +li.dataset.score;
  tip.textContent = got ? `Depth ${n}: ★ ${got} of ${li.dataset.max}` : n < G.depth ? `Depth ${n}: cleared` : n === G.depth ? `Depth ${n}: you're here` : `Depth ${n}: not yet`;
  const r = li.getBoundingClientRect();
  tip.style.left = Math.round(r.right + 6) + "px"; tip.style.top = Math.round(r.top + r.height / 2) + "px";
  tip.hidden = false; clearTimeout(tip.t); tip.t = setTimeout(() => (tip.hidden = true), 1800);
});
// depth: how deep into this Wing (wings.js); the deepest reached when not given. rift: the
// Legendary Rift's run, one floor: the golden Legend and its exam (riftOf).
// The problem area emptied between runs (start, keepGoing's first problem draws its own).
function clearProblem() {
  G.cur = null; G.input = "";
  $("prob").innerHTML = ""; $("ans").textContent = ""; $("ans").className = "ans";
  $("hint").hidden = true; $("hintBtn").hidden = true;
  if ($("pad").dataset.mode !== "num") padUI("num");
  sigilReset();
  for (const id of ["charge", "down", "armor", "cd", "superCharge", "armed"]) if ($(id)) $(id).hidden = true;
}
function newRun(depth, rift) {
  document.body.dataset.stratum = wing().id; // its wall and colors (styles.css)
  backdropUI();
  // The floors' monsters are the ones whose step is open (DESIGN.md §4.3): the newest steps' at
  // depth 1, any of them deeper, the new steps' monsters more often (wings.js NEW_WEIGHT).
  // (A first run in the stratum meets them in the path's order.)
  G.depth = depth || deepest(wing(), progress);
  // The Legend, at its depth (and deeper), ends this run; the depth it waits at is saved.
  const legend = rift || legendNow();
  if (legend && !rift && !LEGEND_TEST && !(progress[wing().id] || {}).legendAt) { openLegend(progress, wing().id, G.depth); store.player(PID).set("wings", progress); }
  const path = PATHS[wing().id], s = stepsNow();
  G.floors = rift ? [bossAt(wing(), G.depth, true)] : runFloors(wing(), team, null, G.depth, stepMonsters(path, s.open, !(progress[wing().id] || {}).best), legend, newMonsters(path, s, recs));
  // The steps new when the run began: at its end, one whose monsters didn't come up has waited a
  // run (learn.js waitRun). Set by start(), not a menu's preview of the floors.
  G.waitFrom = null;
  diveUI();
  spritesFor(wing(), legend);
  // The room darkens as you go deeper: 8% per depth, up to 48% at depth 7.
  document.querySelector(".game").style.setProperty("--murk", Math.min(0.48, 0.08 * (G.depth - 1)).toFixed(2));
}
// The voice's audio sprites this stratum can need (lines.js runSprites, speech.js needSprites): the
// ones every stratum needs, its monsters' lines, and its band's and strands' problems up to the
// level after the newest open one (a probe or a skip can reach it). Other strata's are let go.
function spritesFor(w, legend) {
  // Each band's levels as far as the chapter reaches: a probe or a skip can reach any of them.
  // The Legend's exam can ask any of them.
  const upto = {}, ch = chapterNow(w);
  // A step kept open past the chapter (a reordered path, wings.js convertWing) brings its levels.
  const open = stepsNow(w).open;
  if (!legend) pathBands(PATHS[w.id]).forEach((b) => { upto[b] = Math.max(reachOf(PATHS[w.id], ch, b), ...openLevels(PATHS[w.id], open, b).levels); });
  needSprites(ALWAYS.concat(runSprites(w, upto)));
  voicePlan();
}
// The order the whole voice is saved in for offline play (speech.js saveVoice): the sprites every
// stratum needs, this stratum's lowest level first, then the other open strata's in WINGS order;
// the rest of audio.json after them.
function voicePlan() {
  const w = wing(), open = openWings(progress, recs, st.start);
  saveVoice(ALWAYS.concat(byLevel(runSprites(w)), ...WINGS.filter((x) => x !== w && open.includes(x.id)).map((x) => byLevel(runSprites(x)))));
}
// Bosses roar every so often while you're working on a problem: a growl, and they rear up and
// shake while the room flickers. Never during an attack, a card, a hint or the pause.
let roarTimer = null;
// Graphzilla, the chart kaiju, is the one regular monster that roars: rarer (every 25–40 s) and
// quieter (sfx.roar(true)), a little rear-up and no flicker, and never while the player is typing
// or drawing, a hint is open, or a problem has only just appeared (KAIJU_QUIET_MS).
const KAIJU_QUIET_MS = 4000;
function roarSoon() {
  clearTimeout(roarTimer);
  const m = G.floors && G.floors[G.floor];
  if (m && !m.boss && isKaiju(m)) return kaijuRoarSoon(m);
  if (!m || !m.boss) return;
  roarTimer = setTimeout(() => {
    if (!G.running) return; // the run is over: no more roars until the next boss
    if (!G.busy && !G.next && !G.paused && !document.hidden && $("ov").hidden && G.hp > 0 && G.floors[G.floor] === m) {
      sfx.roar();
      if (!reduced()) { restartAnim($("mon"), "roar"); restartAnim($("arena"), "rumble"); setTimeout(() => { $("mon").classList.remove("roar"); $("arena").classList.remove("rumble"); }, 1300); }
    }
    roarSoon();
  }, 9000 + Math.random() * 6000);
}
function kaijuRoarSoon(m) {
  roarTimer = setTimeout(() => {
    if (!G.running) return;
    const typing = G.input !== "" || strokes.length || (G.slot && G.slot.vals.some((v) => v));
    if (!G.busy && !G.next && !G.paused && !document.hidden && $("ov").hidden && $("hint").hidden && !typing && G.hp > 0 && G.floors[G.floor] === m && performance.now() - G.t0 > KAIJU_QUIET_MS) {
      sfx.roar(true);
      if (!reduced()) { restartAnim($("mon"), "gzroar"); setTimeout(() => $("mon").classList.remove("gzroar"), 900); }
    }
    roarSoon();
  }, 25000 + Math.random() * 15000);
}
// Chart Stomp (Graphzilla, the chart kaiju): it arrives with two heavy footfalls (sfx.stomp(true))
// and a small shake of the room (the crit's shake), and as each chart problem lands, one lighter
// step and its back plates, now the chart's bars, flash in their colors (styles.css .gzflash).
// The first problem's step is the arrival's (KAIJU_STEP_MS). With reduced motion, sound only.
const KAIJU_STEP_MS = 1200;
function kaijuArrives() {
  G.kaijuAt = performance.now();
  sfx.stomp(true);
  if (reduced()) return;
  setTimeout(() => restartAnim($("arena"), "shake"), 420); // on the second, bigger footfall
  restartAnim($("mon"), "gzstomp"); setTimeout(() => $("mon").classList.remove("gzstomp"), 900);
}
function kaijuStomp(restored) {
  const m = G.floors && G.floors[G.floor];
  if (restored || !m || !isKaiju(m) || !G.cur || G.cur.op !== "▥") return;
  if (!(performance.now() - (G.kaijuAt || 0) < KAIJU_STEP_MS)) sfx.stomp();
  if (reduced()) return;
  restartAnim($("mon"), "gzflash"); setTimeout(() => $("mon").classList.remove("gzflash"), 1100);
}
function loadMonster(i, quiet) {
  const m = G.floors[i];
  G.floor = i;
  roarSoon();
  // Deeper floors are tougher: about 80% of the usual HP on floor 1, up to 130% for the boss.
  // A boss powering up has a little more HP, a mega boss more (wings.js BOSS_HP).
  const stage = m.boss ? bossStage(G.depth) : 0;
  // HP and the floor's typical hit come from what the fight asks, as choose takes it (newProblem):
  // the open levels, the review levels, and an earlier grade's reviews once seen (learn.js fightFacts).
  const bk = strandOf(m), lv = levelsFor(bk), asking = { review: lv.review, reviews: bk === wing().band ? reviewFacts(PATHS[wing().id], bk) : null, now: Date.now(), depth: G.depth };
  // Review time (learn.js reviewTimeOf): the HP counts the boosted due share and the borrowed
  // problems (borrowFacts) of a monster asking the stratum's band.
  asking.reviewTime = reviewTimeOf(PATHS[wing().id], stepsNow().open, recs);
  if (asking.reviewTime && bk === wing().band && m.form !== "legend") asking.borrow = borrowFacts(PATHS[wing().id], recs, m, asking.now, stepsNow().open);
  G.max = G.hp = Math.round(monsterHP(m, bk, recs, lv.levels, asking) * depthScale(i, G.floors.length) * depthHP(G.depth) * BOSS_HP[stage]);
  // The floor's typical hit, what its HP is built on: each problem's Super Charge puts its hit on
  // this scale (charge.js, superCharge).
  G.typical = floorTypical(m, bk, recs, lv.levels, asking);
  // The Legend's exam (learn.js examKey, examSize): EXAM_ROUNDS questions of every kind, scored
  // (examDone). Its HP from every fact the exam can ask (those seen), as much as a mega boss's, or
  // up to twice that to last about one answer of every kind (examRound), with a second wind while
  // questions are left (submit); no fact twice, so nothing missed comes back on its floor. Its HP
  // doesn't grow with depth (depthHP): the exam's size sets how long it lasts.
  G.exam = null; G.examBand = null;
  if (m.form === "legend") {
    const path = PATHS[wing().id], all = examFacts(path), seenF = all.filter((f) => recs[f.key] && recs[f.key].n), scale = G.rift ? depthScale(1, 2) : depthScale(i, G.floors.length);
    const megaHP = hpOf(m, seenF.length ? seenF : all, wing().band) * LEGEND_HP;
    G.max = G.hp = Math.round(Math.max(megaHP, Math.min(2 * megaHP, examRound(path, recs))) * scale);
    G.typical = typicalHit(m, seenF.length ? seenF : all, wing().band);
    G.exam = { used: [], steps: [], size: examSize(path, recs), right: 0 }; G.retry = [];
  }
  const el = $("mon");
  el.className = "mon";
  el.innerHTML = monsterArt(m);
  G.chomp = G.chompFace = "right"; chompSeq++;
  $("mName").textContent = m.n;
  // The trait badge, and what it does under the monster as it arrives.
  // A mega boss has a second trait (traits.js mega): both icons, and the second one's name.
  const t = traitOf(m, wing().id), t2 = mega(m) ? m.trait2 : null, badge = $("trait");
  badge.hidden = !t;
  // Two traits (a mega boss, the Legend): the icons, with the second one's name beside them when
  // there's room (styles.css hides it on phones); a tap on the badge says both (traitTap).
  if (t) { badge.innerHTML = t2 ? `<span class="ti">${t.icon}${t2.icon}</span><span class="tn"> ${esc(t2.name)}</span>` : `${t.icon} ${esc(t.name)}`; badge.title = t2 ? `${t.text}. ${t2.text}` : t.text; }
  badge.classList.toggle("two", !!t2);
  G.onFloor = 0; G.halved = false; G.unwrapNext = false; G.floorLost = 0; G.floorStreak = 0; G.floorSlow = false; G.barked = {}; G.cd = null; cdUI();
  if (!quiet) setMsg(m.form === "legend" ? `🌟 A legend awaits! Every kind of problem: ${t.icon} ${t.name} and ${t2.icon} ${t2.name}.` : t2 ? `👑 Mega boss! ${t2.icon} ${t2.name}: ${t2.text}` : m.form === "power" ? `${m.n} is getting stronger!` : t ? `${t.icon} ${t.name}: ${t.text}` : "Your answer is your attack.");
  $("mon").classList.toggle("mega", !!t2 && m.form !== "legend");
  $("mon").classList.toggle("legend", m.form === "legend");
  $("floorLbl").textContent = (G.depth > 1 ? `Depth ${G.depth} · ` : "") + (m.form === "legend" ? (G.rift ? "🌀 Legendary Rift" : "🌟 Legend") : m.boss ? "Boss floor" : m.cursed != null ? "Rescue floor" : `Floor ${i + 1} / ${G.floors.length}`);
  hpUI(); heartsUI(); streakUI(); slotsUI();
  fitName(m);
  if (quiet) return;
  meet(seen, m, Date.now()); store.player(PID).set("bestiary", seen);
  if (isKaiju(m)) kaijuArrives(); else sfx.appear(m.boss);
  // "A legend awaits!" as the Legend arrives (DESIGN.md §14.2), "Mega boss ahead!" as a mega boss
  // does (§4.3), else "Boss floor!".
  if (m.form === "legend") { say("p", PHRASE.legendAwaits); if (once("legendExam", 2)) { say("p", PHRASE.legendExam); say("p", PHRASE.legendNoHints); } }
  else if (t2) say("p", PHRASE.megaAhead);
  else if (m.boss) say("p", PHRASE.boss);
  // A cursed hero (the rescue floor) is announced with the quips' light echo (CURSED_FX), then who
  // you're freeing; a trait says what it does, the first times you meet it.
  // Graphzilla arrives as the chart kaiju: "Graphzilla, the chart kaiju, rises from the data!"
  say("m", monsterArrives(m), false, null, m.cursed != null ? CURSED_FX : undefined);
  if (m.cursed != null) say("p", heroRescue(HEROES[m.cursed]), false, null, CURSED_FX);
  if (t && once("trait:" + (t.tag || t.name), 2)) { const w = wing().id; say("p", traitLine(m, w)); }
  // Powering up on the two depths before a mega boss; a mega boss's second trait, the first times.
  if (m.form === "power") say("p", PHRASE.stronger);
  if (t2 && once("trait2:" + (m.base || m.n), 2)) say("p", trait2Line(m));
}
// A long name (Professor Minustaur), or one that doesn't fit on one line with its trait badge and
// the HP on a phone (Disco Squatch and 🟩 Arrays, Golden Sigma Rex and its two traits), shrinks to
// fit, onto two lines if it must: the HP bar keeps some room and the HP never wraps under it.
const HP_ROOM = 36;
// First smaller (long), then, on a phone where that still doesn't fit, on two lines (wrap).
function fitName(m) {
  const nm = $("mName"), row = nm.parentElement, bar = $("hpBar").parentElement;
  nm.classList.remove("long", "wrap");
  const tight = () => row.clientWidth > 0 && matchMedia("(max-width: 759px)").matches && (row.scrollWidth > row.clientWidth + 1 || bar.offsetTop > nm.offsetTop + nm.offsetHeight / 2 || bar.clientWidth < HP_ROOM);
  if (m.n.length > 13 || nm.scrollWidth > nm.clientWidth + 1 || tight()) nm.classList.add("long");
  if (tight()) nm.classList.add("wrap");
}
// The Super Charge's badge by the problem ("⚡ ×100", "🛡️ ÷10"), and as it appears (fresh) its
// sound and line: "Super charge, times one hundred!" the first 3 times for each N (the very first
// time, why), "The monster braces!" the first 3 times; after that the badge and the sound.
function superCharge(fresh) {
  const c = G.cur && G.cur.charge, el = $("superCharge");
  el.hidden = !c;
  rowBadges();
  if (!c) return;
  el.classList.toggle("braced", !!c.down);
  el.innerHTML = c.up ? `<b>⚡</b><i>×${c.up.toLocaleString("en-US")}</i>` : `<b>🛡️</b><i>÷${c.down.toLocaleString("en-US")}</i>`;
  el.title = chargeBadge(c);
  el.setAttribute("aria-label", chargeBadge(c));
  if (!fresh) return;
  if (c.up) {
    sfx.powerUp();
    if (once("chargeHow")) say("p", PHRASE.chargeHow, false, asked(G.cur));
    const n = c.up;
    if (once("charge:" + n, 3)) say("p", chargeLine(n), false, asked(G.cur));
  } else {
    sfx.clang();
    if (once("braced", 3)) say("p", PHRASE.braced, false, asked(G.cur));
  }
}
// The next problem, chosen by the learning engine (learn.js): a missed fact when it's due back,
// otherwise learning, review or new facts, with the monster's operation preferred.
function newProblem() {
  G.next = false;
  // The Legend's exam: every question asked, the score decides (examDone).
  if (G.exam && G.exam.used.length >= examTotal()) return examDone();
  G.retry.forEach((r) => r.after--);
  const m = G.floors[G.floor];
  // A missed fact comes back when it's due, from a monster that asks its kind: a chart missed on
  // Graphzilla's floor waits for one that asks charts, not the Quizard Queen, who'd hide nothing
  // in it. (Not one asked on any floor of this run waits until the run ends; its record keeps it.)
  const askable = (r) => { const f = factOf(r.key); return !!f && asks(m)(f.op, r.key); };
  // Just unwrapped (Shoutandcomma, 🏺 Unwrap): the next problem is place value, as its line says
  // ("Now, place value."), so a retry, spell, probe or borrowed review waits one problem.
  // Halfling in the Pyramid (✂️ Scale it): every 3rd problem is a scaling question, "5 × 3/4:
  // bigger or smaller than 5?" (traits.js scaleAt), so nothing else takes its turn either.
  const scaleNow = scaleAt(m, G.onFloor, wing().id) && !G.exam;
  const pvNow = !!G.unwrapNext || scaleNow; G.unwrapNext = false;
  const due = !pvNow && G.retry.find((r) => r.after <= 0 && askable(r));
  if (due) G.retry.splice(G.retry.indexOf(due), 1);
  // Skipping ahead: while you answer fluently, each problem is a probe from a tier above.
  // And not the same kind of problem with the same answer as the last two, when there's a choice.
  // Drawing a shape (Polly-Gon) needs a touch screen, as spells do: on a mouse or keyboard it's
  // never asked, and the shape strands' counting problems carry on (shapes.js keeps drawing under
  // half of every level, so each can still open the next).
  // The Legend's exam: the next fact from every kind the path asks, the hardest most, none twice
  // (learn.js examKey). It's asked from its own band, with no spells, probes or retries.
  const exam = G.exam ? examKey(PATHS[wing().id], recs, { used: G.exam.used, steps: G.exam.steps }) : null;
  if (exam) { G.exam.used.push(exam.key); G.exam.steps.push(exam.step); }
  G.examBand = exam ? exam.band : null;
  const bk = exam ? exam.band : strandOf(m), f = flowOf(bk), avoidAns = G.recentAns || [], op = m.op === "mix" || bk !== st.band ? null : m.op, kinds0 = drawable(asks(m)),
    kinds = scaleNow ? (o, key) => kinds0(o, key) && /^Ts/.test(String(key)) : pvNow ? (o, key) => kinds0(o, key) && /^N/.test(String(key)) : kinds0;
  // What's open (the path's window, DESIGN.md §4.3): this band's levels in the open steps.
  const lv = levelsFor(bk);
  // Spell casting: about 1 problem in 6 is drawn as a sigil instead of typed (touch screens;
  // ?spells for every one): a fact already learned with a one-digit answer. It's picked before
  // probing, since a fluent player is probing nearly every problem and would never get one.
  const spellTurn = !exam && !due && !pvNow && !m.blank && canSpell() && (SPELLS_ALWAYS || Math.random() < SPELL_SHARE);
  const spell = spellTurn ? spellKey(bk, recs, { recent: G.recent, spells: G.spells, avoidAns, op, asks: kinds, open: lv.levels, review: lv.review }) : null;
  // The last few spells, across runs while the game is open, so the same one isn't cast fight after fight.
  if (spell) G.spells = [spell].concat(G.spells || []).slice(0, SPELL_MEMORY);
  // Endless: no probing or skipping ahead, and the facts come from what's been learned here.
  const endless = !exam && endlessOn();
  const probe = !exam && !endless && !due && !spell && f.on && f.cool <= 0 ? probeKey(bk, recs, null, G.recent, avoidAns, f.leap, kinds, reachOf(PATHS[wing().id], chapterNow(), bk)) : null;
  // ?fact=<key> (URL-encoded, "%E2%8C%9At3%3A30" for ⌚t3:30) makes the first problem that fact,
  // for testing; with ?again, every problem (the fight picker builds these).
  const forced = FACT_AT && (FACT_AGAIN || (!G.solved && !G.tries)) ? FACT_AT : null;
  // An earlier grade's facts (the path's review steps) are mixed in as reviews for the monsters
  // asking the stratum's own band, once seen.
  const reviews = bk === wing().band ? reviewFacts(PATHS[wing().id], bk) : null;
  // The captain's digit: held back in the first fight, then about a third of problems lean to it
  // until the captain's first moment has happened (captainLean).
  const lean = { digit: team.captain, digitShare: captainLean() ? CAPTAIN_BIAS : 0, avoidDigitShare: firstFight() ? CAPTAIN_HOLD : 0 };
  // Review time (learn.js reviewTimeOf): due reviews get about half of choose's problems, and a
  // monster asking the stratum's band borrows BORROW_SHARE of its problems from the priority steps
  // it never asks (borrowFacts), asked and recorded in their own band (G.examBand, curBand).
  const reviewTime = reviewTimeOf(PATHS[wing().id], stepsNow().open, recs);
  const borrowed = reviewTime && !pvNow && !forced && !exam && !due && !spell && !probe && !endless && bk === wing().band && m.form !== "legend" && Math.random() < BORROW_SHARE
    ? borrowKey(borrowFacts(PATHS[wing().id], recs, m, Date.now(), stepsNow().open), G.recent, avoidAns) : null;
  if (borrowed) G.examBand = borrowed.band;
  const key = forced || (exam && exam.key) || spell || probe || (borrowed && borrowed.key)
    || (endless && endlessKey(PATHS[wing().id], bk, recs, Object.assign({ now: Date.now(), recent: G.recent, retry: due ? due.key : null, asks: kinds, like: prefers(m, G.halved), avoidAns }, lean)))
    || choose(bk, recs, Object.assign({ now: Date.now(), recent: G.recent, retry: due ? due.key : null, op, asks: kinds, like: prefers(m, G.halved), depth: G.depth, avoidAns, open: lv.levels, review: lv.review, steps: lv.steps, reviews, reviewTime }, lean));
  // Fourth down (Quarterjack): every 4th problem on the floor, counted as a charge is; a right
  // answer on it is a touchdown (traits.js hitBy, from the problem's down).
  const down = fourthDown(m, G.onFloor);
  // Armor (Timesaur): every 3rd problem on the floor, shown 🛡️ before it's answered; a right
  // answer on it hits for half (traits.js armoredAt, hitBy).
  const armor = armoredAt(m, G.onFloor);
  // Charge (Minustaur): every 4th problem on the floor, a miss costs 2 hearts.
  G.charged = charged(m, G.onFloor++);
  $("charge").hidden = !G.charged;
  // Mega Judy's big throw (⚡ Black Belt) is charged the same way.
  // The Megamummy's is a sandstorm (🌪️ Sandstorm).
  if (G.charged) {
    sfx.charge();
    const live = () => G.charged && !G.busy, who = mega(m) && (m.base || m.n);
    if (who === "Judo Judy") say("p", PHRASE.bigThrow, false, live);
    else if (who === "Shoutandcomma") say("p", PHRASE.sandstorm, false, live);
    else say("p", PHRASE.charged, false, live);
  }
  G.cur = factOf(key);
  // A shape to draw hits for its strand's typical answer (learn.js drawHit). Without a touch screen
  // (a missed one coming back, or ?fact=), a counting problem about it instead.
  if (G.cur.draw) { if (canSpell()) G.cur.ans = drawHit(bk); else G.cur = factOf(countFor(G.cur, bk)); }
  G.cur.probe = !!probe;
  G.recentAns = [G.cur.op + " " + G.cur.ans].concat(G.recentAns || []).slice(0, 2);
  // Quizard hides a number in every problem; other monsters sometimes do, for facts in review.
  const rec = recs[key];
  // (Only the recorded facts within 20 and the tables, without a zero in × or ÷ (missing.js
  // canHide), and not a fact that already has its □.)
  // Kindergarten hides only an addend of a sum, the number bond's form (3 + □ = 7): the K guide has
  // no missing number in taking away (□ − 1 = 5, 6 − □ = 5).
  const kHide = !(bk === "kinder" || wing().band === "kinder") || G.cur.op === "+";
  if (!spell && kHide && !G.cur.blank && "+-×÷".includes(G.cur.op) && canHide(G.cur) && (m.blank || (rec && rec.b >= 3 && Math.random() < MISSING_SHARE))) G.cur = missingOf(G.cur, pickBlank());
  // ?spells makes every one-digit problem a spell, for testing.
  // (Not shapes: a drawn shape is drawn already, and a count has its picture.)
  const digit = !G.cur.sym && G.cur.op !== "◇" && Number.isInteger(G.cur.ans) && G.cur.ans >= 0 && G.cur.ans <= 9;
  G.cur.spell = !!spell || (SPELLS_ALWAYS && canSpell() && !probe && digit);
  G.spellFails = 0; G.drawFails = 0; G.drawn = null;
  // Coins lie as they fall: sides at random (a single coin shows the side asked), a pile shuffled.
  if (G.cur.op === "¢") G.cur.pile = pileOf(G.cur, Math.random);
  // Flip (Judo Judy): 3 + 8 is thrown so it shows 8 + 3, the same fact (traits.js flipOf). The
  // problem is the flipped one from the start, so the 🔊 button, a miss and the hint all read it.
  const flipped = flipOf(m, G.cur);
  if (flipped) G.cur = flipped;
  // Flash (Pipsqueak): 3 + 5 comes as two dice, to count (traits.js flashOf).
  const dice = flashOf(m, G.cur);
  if (dice) G.cur = dice;
  // Stacked in columns (two- and three-digit + and −, and up to four numbers added): a quarter of
  // the time for two-digit numbers, half for three-digit ones and for adding several (twodigit.js
  // stackShare), always on Margot-Rythm's floor. The same fact and record, only laid out differently.
  G.cur = stackOf(G.cur, STACK_ALWAYS || (m.base || m.n) === "Margot-Rythm");
  if (down) { G.cur.down = true; say("p", PHRASE.fourthDown, false, () => G.cur && G.cur.down && !G.busy); }
  if (scaleNow && G.cur.choices) say("p", PHRASE.scaleIt, false, () => G.cur && G.cur.choices && !G.busy);
  if (armor) { G.cur.armored = true; say("p", PHRASE.armored, false, () => G.cur && G.cur.armored && !G.busy); }
  $("armor").hidden = !armor;
  $("down").hidden = !down;
  // The Super Charge: a problem whose level answers far below the floor's typical hit is charged
  // (×N), one whose level, or the biggest number it shows, is 3 times above it finds the monster
  // braced (÷N); never from its own answer (charge.js problemScale, shownMax).
  const c = chargeIn(wing().id, chargeFor(problemScale(levelTypical(bk, G.cur.key || key, m), G.cur), G.typical, chargeAtIn(wing().id, !inBand(bk, G.cur.key || key))));
  if (c) G.cur.charge = c;
  superCharge(true);
  G.recent = [key].concat(G.recent).slice(0, RECENT);
  presentProblem(key, !!flipped);
}
// The problem in G.cur, on screen and asked: its picture, pad and voice, and its hint button.
// restored: the same problem brought back after the app was reloaded (keepGoing), elapsed ms
// into its answer time; Judo Judy's throw isn't played again (it's already thrown).
function presentProblem(key, flipped, restored, elapsed) {
  sentUI(false);
  G.input = ""; G.busy = false; G.hinted = false; G.t0 = performance.now() - (elapsed || 0);
  G.marks = { carry: [], gives: [] }; // regrouping marks clear with each problem
  G.slot = G.cur.slots ? { at: 0, vals: G.cur.slots.map(() => "") } : null;
  G.point = null; // the dot placed on the coordinate plane (the Pyramid's, keypads.js)
  G.tfDone = false;
  // The dot flash: shown, then hidden after FLASH_DOTS_MS (flashHide).
  G.flash = G.cur.op === "⁙" ? { shown: true, peeked: false, grouped: false } : null;
  // Fix it: the false equation shows whole for a second, then its wrong number lifts out of the
  // way (at once with reduced motion, or as soon as anything's typed).
  G.fix = G.cur.op === "✎" ? { swapped: reduced(), done: false } : null;
  // Building with shapes (compose.js): the outline starts empty (fillTap).
  G.fill = G.cur.op === "◇" && G.cur.kind === "fill" ? { n: 0, told: false, pop: false } : null;
  // Making an amount (Trollar): the counter starts empty; the coins put on it, in order (makeTap).
  G.make = G.cur.make ? [] : null;
  if (G.fix && !G.fix.swapped) { const cur = G.cur; setTimeout(() => { if (G.cur === cur && G.fix && !G.fix.swapped) fixSwap(); }, FIX_SWAP_MS); }
  probUI();
  scratchClose(true); scratchUI(); // a fresh scratch pad, with its ✏️ for paper-work problems
  // The first ten-frame problem a player meets: the ✏️ nudges, and the voice says what it's for.
  if (!$("scratchBtn").hidden && scratch.mode === "frames" && once("tenFrame")) {
    $("scratchBtn").classList.add("nudge");
    say("p", PHRASE.tenFrameHow, false, asked(G.cur));
  }
  clockArt();
  jerseyArt();
  kaijuStomp(restored);
  if (onChompers() && G.chomp !== G.chompFace) chompTurn(G.chompFace);
  if (flipped && !restored) judoThrow(G.cur);
  if (G.flash) flashHide(G.cur);
  // Polly-Gon squawks the shape it wants before it's asked.
  pollySquawk(G.cur);
  // Coins ("How many dimes?") and comparisons can't be read off the screen by a pre-reader, so
  // the voice reads them, after the monster's name. Skipped if it's answered first.
  // Time and patterns too: "What time is it?" isn't on the screen, and a row of slimes is read
  // like counting out loud ("Two, four, six. What comes next?").
  // Batch 2's too: an equation to judge, a number line, blocks, and money are read out; and
  // shapes ("Draw a triangle!", "How many sides?").
  // The dot flash: "How many dots?", and the first time "Look quick! How many dots?".
  // Pipsqueak's questions come in a few ways, never the same twice running (pickAsk).
  pickAsk(G.cur);
  if (G.cur.op === "⁙" && !G.cur.count && once("flash")) say("p", PHRASE.flashHow, false, asked(G.cur));
  // A story problem (K to 2nd grade) is read whole: a pre-reader can't read it.
  // 5th grade's two rules and points on the plane are read too, and a conversion story.
  else if ("¢○⌚…◐✓✎↔#$◇⁙∠PD▥ℓWVNBG".includes(G.cur.op) || (G.cur.op === "C" && G.cur.story) || G.cur.op === "more" || G.cur.op === "less") say("q", spokenProblem(G.cur), false, asked(G.cur));
  // Pipsqueak's dice: "How many dots in all?", and the first 2 times how.
  if (G.cur.dice) { if (once("dice", 2)) say("p", PHRASE.diceHow, false, asked(G.cur)); say("p", diceAsk(G.cur), false, asked(G.cur)); }
  // Drawing a shape: how, the first few times.
  if (G.cur.op === "⌚" && G.cur.draw) { setMsg(`Draw the hands for ${digital(G.cur.h, G.cur.m)}!`, "good"); if (once("hands", 3)) say("p", PHRASE.handsHow, false, asked(G.cur)); }
  else if ((G.cur.kind === "cut")) { setMsg(`Cut the ${G.cur.whole} into ${CUT_WORD[G.cur.n]}!`, "good"); if (once("cut", 3)) say("p", PHRASE.cutHow, false, asked(G.cur)); }
  else if (G.cur.draw) { setMsg(`Draw ${article(G.cur.shape)}${G.cur.shape}!`, "good"); if (once("draw", 3)) say("p", PHRASE.drawHow, false, asked(G.cur)); }
  else if (G.fill && once("fill", 3)) say("p", PHRASE.fillHow, false, asked(G.cur));
  else if (G.make && once("make", 3)) say("p", PHRASE.makeHow, false, asked(G.cur));
  // The first true or false problems: how the two big keys work.
  if (G.cur.op === "✓" && once("truefalse", 2)) say("p", PHRASE.tfHow, false, asked(G.cur));
  if (G.cur.op === "P" && once("prime", 2)) say("p", PHRASE.primeHow, false, asked(G.cur));
  if (isYesNo(G.cur) && once("yesno", 2)) say("p", PHRASE.yesNoHow, false, asked(G.cur));
  // Length's two big keys, the first couple of times each.
  if (G.cur.op === "ℓ" && G.cur.sym) {
    const keys = lengthKeys(G.cur)[0][0];
    if (keys === "L" && once("longer", 2)) say("p", PHRASE.longerHow, false, asked(G.cur));
    else if (keys === "Y" && once("yesno", 2)) say("p", PHRASE.yesNoHow, false, asked(G.cur));
    else if (keys === "M" && once("moreFewer", 2)) say("p", PHRASE.moreFewerHow, false, asked(G.cur));
  }
  // The first comparison: how the < = > keys work.
  if (G.cur.op === "○" && once("compare")) { say("p", PHRASE.cmpHow, false, asked(G.cur)); say("p", PHRASE.cmpSame, false, asked(G.cur)); }
  // Typed ones first (a stacked problem, or across on Margot-Rythm's floor): the cursor blinks in the
  // ones column, and the first 3 times it's said.
  if (onesFirst(G.cur) && once("onesFirst", 3)) { setMsg("Start with the ones!", "good"); say("p", PHRASE.onesFirst, false, asked(G.cur)); }
  // Marking regrouping (three-digit numbers and bigger): how to mark it, the first 2 times each, and
  // again in each of the first 3 markable problems while nothing has been marked yet.
  if (markable(G.cur) && markTell()) {
    if (G.cur.op === "-") say("p", PHRASE.regroupHow, false, asked(G.cur));
    else say("p", PHRASE.carryHow, false, asked(G.cur));
  }
  if (G.cur.spell) {
    setMsg("Cast a spell! Draw the answer.", "good"); say("p", PHRASE.spell);
    if (once("spell", 3)) say("p", PHRASE.spellHow, false, asked(G.cur)); // the first few spells
  }
  ansUI();
  if ($("msg").classList.contains("bad")) setMsg("Your answer is your attack.");
  // The Legend's exam (and the Legendary Rift) is a test: no 💡 and no nudge. A miss still opens
  // the worked example, after the answer.
  showHelp(G.exam ? "none" : helpFor(recs[key]));
  saveRun("problem");
  // Hidden while busy (an attack, a Hero Moment), the pause waited for the next problem.
  // (Judo Judy's throw keeps it busy a moment: it pauses as the throw lands.)
  if (G.pauseWanted && !G.busy) { G.pauseWanted = false; pause(true); }
}
// Judo Judy's throw (🥋 Flip): the problem comes in as 3 + 8 and the two numbers swap places, the
// smaller one thrown up and over the + while the bigger slides under it, as Judy twists, in
// about half a second. The problem is already 8 + 3 underneath (newProblem), so this only animates
// the swap: the numbers start in each other's places. Answering waits until they land, and the
// answer time starts then. With reduced motion it's just swapped.
const THROW_MS = 520;
function judoThrow(p) {
  const ns = $("prob").querySelectorAll(".jn");
  if (reduced() || ns.length !== 2 || !ns[0].animate) return;
  const [big, small] = ns, dx = small.getBoundingClientRect().left - big.getBoundingClientRect().left;
  G.busy = true;
  sfx.whip();
  restartAnim($("mon"), "throw");
  small.animate([{ transform: `translate(${-dx}px, 0) rotate(0deg)` }, { transform: `translate(${-dx / 2}px, -0.9em) rotate(-180deg)`, offset: 0.5 },
    { transform: "translate(0, 0) rotate(-360deg)" }], { duration: THROW_MS, easing: "ease-in-out" });
  big.animate([{ transform: `translate(${dx}px, 0)` }, { transform: `translate(${dx / 2}px, 0.3em) scale(0.8)`, offset: 0.5 },
    { transform: "none" }], { duration: THROW_MS, easing: "ease-in-out" });
  // The + ducks out of the way as they pass.
  const op = $("prob").querySelector(".jop");
  if (op) op.animate([{ opacity: 1, transform: "none" }, { opacity: 0.2, transform: "scale(0.6)", offset: 0.5 }, { opacity: 1, transform: "none" }], { duration: THROW_MS, easing: "ease-in-out" });
  setTimeout(() => {
    $("mon").classList.remove("throw");
    if (G.cur !== p || G.paused) return;
    G.busy = false; G.t0 = performance.now();
    if (G.pauseWanted) { G.pauseWanted = false; pause(true); } // the app was left mid-throw
  }, THROW_MS);
}
// The dot flash (Pipsqueak): the dots show for FLASH_DOTS_MS, then turn face down. It's a look,
// not a race: the clock isn't touched, "Show me again" peeks once more (a hint: G.hinted), and the
// hint or a miss brings them back for good, grouped.
function flashHide(p) {
  if (p.count) return; // counting a set (How many?): the counters stay up
  setTimeout(() => {
    if (G.cur !== p || !G.flash || !G.flash.shown || G.flash.grouped) return;
    // Paused (or the app left): the dots wait, and get their whole look again on Keep fighting.
    if (G.paused || document.hidden) { G.flash.held = true; return; }
    G.flash.shown = false; probUI(); ansUI();
  }, FLASH_DOTS_MS);
}
$("prob").addEventListener("click", (e) => {
  if (!e.target.closest("#peek") || !G.flash || G.busy || G.flash.peeked) return;
  sfx.tick();
  Object.assign(G.flash, { peeked: true, shown: true });
  G.hinted = true; // a second look counts as a hint
  probUI(); ansUI();
  flashHide(G.cur);
});
function pop(t, crit) {
  const s = document.createElement("span");
  s.className = "pop" + (crit ? " crit" : "");
  s.textContent = t;
  $("fx").appendChild(s);
  setTimeout(() => s.remove(), 950);
}
function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------- the attack: the answer flies at the monster ---------- */
function centerOf(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

// Your answer summons its digits (DESIGN.md §6.6): each digit lifts out of the answer box and
// arcs into the monster, one after another, leaving chalk dust. A digit on your team flies as
// its hero; the others fly as plain chalk numbers. Resolves when the last one lands. With
// reduced motion they land at once.
function fly(text, crit) {
  if (reduced()) return Promise.resolve();
  // From the answer box, or from the □ when the problem has one (the answer box hides then).
  const from = $("blank") && $("blank").offsetParent ? $("blank") : $("ans");
  // A good spell's drawing (castSpell, drawingShot) flies itself, from where it was drawn.
  const shot = G.spellShot && text.length === 1 ? G.spellShot : null;
  G.spellShot = null;
  if (shot && $("sigil")) sigilReset(); // it lifts off the pad: the drawing itself leaves
  const layer = $("fly"), a = shot ? { x: shot.x, y: shot.y } : centerOf(from), b = centerOf($("mon")), n = text.length;
  return Promise.all([...text].map((ch, i) => new Promise((done) => {
    const d = Number(ch), s = document.createElement("span");
    if (shot) { const k = Math.min(1, 96 / Math.max(shot.w, shot.h)); s.className = "shot drawn"; s.innerHTML = `<img src="${shot.src}" alt="" width="${Math.round(shot.w * k)}" height="${Math.round(shot.h * k)}">`; }
    else if (onTeam(d)) { s.className = "shot hero"; s.innerHTML = heroArt(d); }
    else { s.className = "shot" + (crit ? " crit" : ""); s.textContent = ch; }
    layer.appendChild(s);
    const w = s.offsetWidth, h = s.offsetHeight, spread = (i - (n - 1) / 2) * 44;
    const p0 = { x: a.x + spread - w / 2, y: a.y - h / 2 }, p1 = { x: b.x + spread * 0.4 - w / 2, y: b.y - h / 2 };
    const c = { x: (p0.x + p1.x) / 2 + (p1.x - p0.x) * 0.15, y: Math.min(p0.y, p1.y) - 90 };
    const frames = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x, y = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
      frames.push({ transform: `translate(${x}px,${y}px) scale(${1 + 0.35 * Math.sin(Math.PI * t) - 0.25 * t}) rotate(${t * (shot ? 24 : onTeam(d) ? 360 : 18)}deg)` });
    }
    const anim = s.animate(frames, { duration: 360, delay: i * 110, easing: "ease-in", fill: "backwards" });
    let dust = null;
    setTimeout(() => {
      dust = setInterval(() => {
        const r = s.getBoundingClientRect(), p = document.createElement("span");
        p.className = "dust";
        layer.appendChild(p);
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        p.animate([{ transform: `translate(${x}px,${y}px) scale(1)`, opacity: 0.7 }, { transform: `translate(${x}px,${y + 10}px) scale(.2)`, opacity: 0 }], { duration: 420 }).onfinish = () => p.remove();
      }, 30);
    }, i * 110);
    anim.onfinish = () => { clearInterval(dust); s.remove(); done(); };
  })));
}

// The captain's digit in the answer is a power hit, +50% (a Hero Moment's: momentBoost, below).
function heroBonus(typed) {
  const power = hasCaptain() && [...typed].map(Number).includes(team.captain);
  return { mult: power ? 1.5 : 1, power };
}
// Heroes hit harder only in a Hero Moment: each hero in it (the captain too; a team-up has two)
// adds MOMENT_HP of the monster's full HP on top of the hit, so a moment is a big blow at any
// grade, not a little more than an answer (changed 2026-11-28: it was +25% of the answer for each
// rescued hero, which a crit's 2× beat every time, and was nothing against a 4th grade monster's
// tens of thousands of HP). The captain's power hit (+50%) is separate and unchanged.
const MOMENT_HP = 0.15;
// Boss Guard: the most of a boss's full HP one hit can take (submit).
const BOSS_GUARD = 1 / 3;
// The Legend's second wind: the share of its HP it gets back when a hit would empty it before
// every question of its exam has been asked (submit). Each says its own line, in turn, so a long
// exam doesn't say "Second wind!" again and again (a 3rd grader play-testing tired of it).
const SECOND_WIND = 0.3;
const LEGEND_WINDS = ["second", "windNotYet", "windShake", "windFast", "windFeet", "windOver", "windRise"];
function windBark() {
  const n = G.exam.winds || 0;
  G.exam.winds = n + 1;
  return LEGEND_WINDS[n % LEGEND_WINDS.length];
}
// The Legend's exam (DESIGN.md §14.2): how many questions (learn.js examSize; worked out for a run
// saved before it was kept), the share right so far of all of them, and the end, once every
// question has been asked: a pass beats it, anything less sends you out (end).
const examTotal = () => G.exam.size || (G.exam.size = examSize(PATHS[wing().id], recs));
const examScore = () => (G.exam ? (G.exam.right || 0) / Math.max(1, examTotal()) : 0);
function examDone() {
  G.busy = true;
  if (examScore() >= LEGEND_PASS) {
    // Passed on a miss (the last question): it falls all the same.
    G.hp = 0; hpUI();
    setTimeout(() => { $("mon").className = "mon dead" + ($("mon").classList.contains("face-l") ? " face-l" : ""); }, 300);
    setTimeout(cleared, 1100);
  } else end(false);
}
// The countdown's badge by the problem (traits.js countdownBadge): "🐛 ×3", "🛡️ ×2".
function cdUI() {
  const el = $("cd");
  if (!el) return;
  el.hidden = !G.cd; el.textContent = countdownBadge(G.cd);
  el.title = !G.cd ? "" : G.cd.kind === "curl" ? `Curled up: ${G.cd.left} more hits do half damage` : `Armor: ${G.cd.left} more hits do half damage`;
}
function momentBoost(mo) {
  if (!mo) return 0;
  return [mo.hero, mo.partner].filter((d) => d != null).length;
}
/* ---------- Hero Moments (DESIGN.md §8.4) ----------
   Now and then a hero in a right answer gets a slow-motion close-up and a quip before it strikes
   (when: moments.js decide; the show: slowmo.js). Never in a player's first fight; always on a
   freed hero's debut and on the blow that finishes a boss. ?moments makes every qualifying hit
   one, for testing; ?teamup does too, and makes every one with two heroes' digits a team-up.
   Input waits until it's over (G.busy stays set through the hit). */
const TEAMUP_ALWAYS = new URLSearchParams(location.search).has("teamup"), MOMENTS_ALWAYS = TEAMUP_ALWAYS || new URLSearchParams(location.search).has("moments");
let MS = freshMoments(), MR = freshRun();
function momentFor(typed, critStart, bossFinish) {
  const sp = G.cur.spell ? (G.cur.reversed ? "backwards" : G.cur.howTo ? "show" : "good") : null;
  const first = firstFight(); // nothing beaten yet: the first fight
  // The Hero Magnet (an item, loot.js): the next qualifying hit with a team hero's digit is a
  // moment; it waits for one.
  const mo = decideMoment(MS, MR, { typed, team, hinted: G.hinted, spell: sp, first, floor: G.floor, n: G.tries, bossFinish, critStart, always: MOMENTS_ALWAYS || !!G.fx.magnet, teamup: TEAMUP_ALWAYS });
  if (magnetSpent(G.fx, mo)) slotsUI();
  if (mo) { store.player(PID).set("moments", MS); checkAchievements(); } // a hero's last quip heard: Quip Fan
  return mo;
}
// Plays it: the hero (or a team-up's two) takes the slow-motion turn, and the answer's other
// digits fly at the snap. Resolves at the hit.
function heroMoment(mo, typed, crit) {
  let rest = typed.replace(String(mo.hero), "");
  if (mo.partner != null) rest = rest.replace(String(mo.partner), "");
  const from = $("blank") && $("blank").offsetParent ? $("blank") : $("ans");
  const colorOf = (d) => (d === team.captain ? team.color : null);
  momentDuck = true; duckMusic(); // the music stays down for the whole moment, not only its quip
  const unduck = () => { momentDuck = false; duckMusic(); };
  return playMoment({ hero: mo.hero, partner: mo.partner, color: colorOf(mo.hero), partnerColor: mo.partner != null ? colorOf(mo.partner) : null, wear: dressOf(mo.hero), partnerWear: mo.partner != null ? dressOf(mo.partner) : null, quip: mo.quip,
    before: () => speaking() ? cutOff(sfx.scratch, sfx.SCRATCH_AT, sfx.SCRATCH) : null,
    speak: () => say("h", quipLine(mo.quip), true), from, to: $("mon"), room: document.querySelector(".game"),
    reduced: reduced(), onSnap: () => { if (rest) fly(rest, crit); } }).then((v) => { unduck(); return v; }, (e) => { unduck(); throw e; });
}
// Chalk sparks bursting from the monster on impact.
function burst(crit) {
  if (reduced()) return;
  const c = centerOf($("mon")), layer = $("fly"), n = crit ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.className = "spark" + (crit ? (i % 2 ? " c" : "") : (i % 3 ? "" : " w"));
    layer.appendChild(p);
    const ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * (crit ? 90 : 60);
    p.animate([
      { transform: `translate(${c.x}px,${c.y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${c.x + Math.cos(ang) * d}px,${c.y + Math.sin(ang) * d}px) scale(.3)`, opacity: 0 }
    ], { duration: 450 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.4,1)" }).onfinish = () => p.remove();
  }
}

/* ---------- hints (DESIGN.md §5.3) ----------
   A hint always takes a tap: a new fact and a fact being learned get a 💡 button; a fact in review
   gets nothing. After a miss, the worked example stays up until "Got it". A hinted answer still
   hits, but doesn't build the streak or count toward mastery. */
// A new fact's 💡 never opens by itself (it used to after 3.5 s, too soon): after NUDGE_MS on the
// problem (answer time, so a pause doesn't count) with nothing typed or drawn, it pulses gently
// (a steady glow with reduced motion), and the first few times the voice says "Stuck? Tap the
// light bulb!". A player who knows it answers first and gets the credit.
const NUDGE_MS = 8000;
let hintTimer = null;
function showHelp(mode) {
  clearTimeout(hintTimer);
  $("hintBtn").hidden = mode === "none";
  $("hintBtn").classList.remove("nudge");
  $("hint").hidden = true;
  if (mode === "show") hintNudge(G.cur);
}
function hintNudge(cur) {
  const left = NUDGE_MS - (performance.now() - G.t0);
  hintTimer = setTimeout(() => {
    if (G.cur !== cur || G.hinted || $("hintBtn").hidden || !G.running) return;
    // Waits out an attack, a card or the pause (G.t0 moves on by the pause), and doesn't nudge
    // while they're typing or drawing: they aren't stuck.
    if (G.busy || G.paused || document.hidden || !$("ov").hidden || G.input !== "" || strokes.length || scratchUsed() || (G.fill && G.fill.n) || (G.make && G.make.length) || performance.now() - G.t0 < NUDGE_MS) return hintNudge(cur);
    $("hintBtn").classList.add("nudge");
    if (once("hintNudge", 3)) say("p", PHRASE.hintNudge, false, () => G.cur === cur && !G.busy && !G.hinted);
  }, Math.max(500, left));
}
function openHint() {
  const f = hintFact(), h = hintFor(f, false), box = $("hint"), cur = G.cur;
  G.hinted = true;
  // Spoken hints: a pre-reader hears the strategy (K and 1st grade's kinds; lines.js hintTalk), cutting
  // off whatever was being said, and only while this problem is up.
  if (hintTalk(f, h)) say("p", hintTalk(f, h), true, () => G.cur === cur);
  // Time and patterns draw the hint on the problem's own picture (Tick-Tockus's clock, the
  // slimes), so only its words open here.
  // (A shape to count too; a shape to draw shows its dots to join in the hint.)
  // Which 3D shape: words only, what to look for (lighting the tiles' flat faces made the cube
  // all gold, which pointed at it).
  // A shape to draw: words only too (its dots to join gave the drawing away).
  const inline = "⌚…◐✓✎↔#$⁙▥ℓHB".includes(G.cur.op) || (G.cur.op === "G" && G.cur.kind !== "p") || (G.cur.op === "◇" && (!G.cur.draw || !!G.cur.shape));
  if (G.flash) G.flash.grouped = true; // the dots come back, grouped
  if (G.fill && !G.fill.n) { G.fill.n = 1; G.fill.pop = true; } // building with shapes: the first piece goes in
  // Redrawing the problem resets a drawing pad: what's drawn so far is kept.
  if (inline) { const kept = strokes; probUI(); ansUI(); clockArt(h.layer); if (G.cur.draw || G.cur.spell) { strokes = kept; paintSigil(); } }
  else if (G.cur.dice) probUI(); // Pipsqueak's dice get their numbers beside them
  // An equation in their words doesn't break across lines ("35 + 2 = ?").
  box.innerHTML = (inline ? "" : `<div class="model">${h.model}</div>`) + `<p class="hsay">${esc(bigText(inline ? h.say.replace(/ ([=+−→]) /g, "\u00a0$1\u00a0") : h.say.replace(/ \? (\S+)$/, "\u00a0?\u00a0$1")))}</p>`; // nor a comparison ("2/3 ? 2/6")
  box.classList.toggle("words", inline);
  box.hidden = false;
  $("hintBtn").hidden = true; $("hintBtn").classList.remove("nudge");
  fitHint();
}
// On an iPad or wider the hint opens in the room above the problem, and a tall picture (an array,
// a clock) on a short window (an iPad mini in landscape, with "Playing as") can leave it none: it
// showed as an empty strip. Then the picture shrinks (.game.tight), and if the words still don't
// fit, the hint's own drawing goes, since the words (and the picture's own marks) carry it.
function fitHint() {
  const box = $("hint"), game = document.querySelector(".game");
  if (innerWidth < 760 || box.hidden) return;
  const over = () => box.scrollHeight > box.clientHeight + 2;
  requestAnimationFrame(() => {
    if (!over()) return;
    game.classList.add("tight");
    requestAnimationFrame(() => {
      if (!over()) return;
      box.classList.add("words");
      requestAnimationFrame(() => { if (over()) game.classList.add("tighter"); }); // smaller still, and smaller words
    });
  });
}
// After a miss: the worked example as a card over the game, "Oops!" and the right answer with
// the drawing, until "Got it" (or Enter, on the focused button).
function openWorked() {
  const h = hintFor(hintFact(), true), said = givenAnswer(G.cur);
  if (G.flash && !G.flash.grouped) { G.flash.grouped = true; probUI(); ansUI(); } // the dots come back
  $("hint").hidden = true; $("hintBtn").hidden = true;
  show(`<div class="worked"><h2>Oops!</h2>
    <p class="worked-fact">${shownFact(G.cur, `<b>${G.cur.ans}</b>`)}</p>${said ? `<p class="worked-said">You ${G.cur.make ? "made" : "said"} <s>${esc(said)}</s></p>` : ""}
    <div class="model">${h.model}</div><p class="hsay">${esc(bigText(h.say))}</p>
    <div class="btns"><button class="big" type="button" id="gotIt">Got it</button></div></div>`, "float");
  $("gotIt").onclick = nextAfterMiss;
}
$("hintBtn").onclick = () => { if (!G.busy) openHint(); };
// A tap on a two-trait badge (a mega boss, the Legend: icons only on phones) says what both do.
$("trait").onclick = () => {
  const m = G.floors && G.floors[G.floor], t = m && traitOf(m, wing().id), t2 = mega(m) ? m.trait2 : null;
  if (t && t2) setMsg(`${t.icon} ${t.name}: ${t.text}. ${t2.icon} ${t2.name}: ${t2.text}.`);
};

// Saves the answer to the fact's record; says so when it opens a new level.
// Returns what to say about it: a skip ahead, a new level, or nothing. A drawn answer (a spell)
// is writing practice: it changes no record, timing, placement, skipping or the "all fast" star.
function learnFrom(ok) {
  if (G.cur.spell) return null;
  const bk = curBand(), b = BANDS[bk], key = G.cur.key, ms = performance.now() - G.t0;
  // Fluent: right, unhinted and quick, with a second more for each extra digit to tap.
  const limit = fluentFor(bk, key, G.cur.sym || G.cur.ans);
  const before = stepsNow().open, fluent = ok && !G.hinted && ms < limit, f = flowOf(bk);
  // The achievements' counts (DESIGN.md §14.4): a comeback (a missed fact, right on its own), and
  // today as a practice day; and a holiday's surprise (§14.5).
  if (isComeback(recs[key], ok, G.hinted)) { ach.comebacks++; saveAch(); }
  if (notePracticeDay(ach, Date.now())) saveAch();
  surprise(...holidaysOn(new Date()));
  recs[key] = recordAnswer(recs[key], { ok, ms, hinted: G.hinted, now: Date.now(), fluentMs: limit, untimed: untimed(bk, key, G.cur) });
  // Skipping ahead: SKIP_PROBES fluent of the last SKIP_WINDOW probes, and everything below the
  // probe's tier is known. Two slips in that window pause probing for a few problems.
  let skipped = 0;
  if (G.cur.probe) {
    f.hist = [fluent].concat(f.hist).slice(0, SKIP_WINDOW);
    if (fluent && f.hist.filter(Boolean).length >= SKIP_PROBES) {
      skipped = skipTo(bk, recs, tierOf(bk, key), Date.now(), b.fluentMs); f.hist = []; f.leap = Math.min(MAX_LEAP, f.leap * 2);
      // Skipping ahead in the stratum's own band places the earlier grade's review steps too.
      if (bk === wing().band) placeReviews(PATHS[wing().id], recs, Date.now(), b.fluentMs);
    }
    else if (f.hist.filter((x) => !x).length >= 2) { f.cool = 3; f.hist = []; f.on = false; f.leap = 1; }
  }
  f.fluent = fluent ? f.fluent + 1 : 0;
  if (f.fluent >= 2) f.on = true; // probing starts after two fluent answers, and keeps going
  if (!fluent) G.floorSlow = true; // the "all fast" star (wings.js floorStars)
  f.cool--;
  store.player(PID).set("facts", recs);
  checkAchievements(); // a kind mastered (DESIGN.md §14.3): recorded quietly, its card waits
  // A step joins the path's window (DESIGN.md §4.3) when the oldest new one is partly learned.
  const after = stepsNow().open, joined = after.filter((i) => !before.includes(i));
  if (joined.length) { keepSteps(); arrived(before, after); }
  if (skipped) { say("p", PHRASE.skip); return "Skipping ahead! You already know these."; }
  if (joined.length) { say("p", BARK.level); return `New level: ${PATHS[wing().id][joined[0]].name}!`; }
  return null;
}

function submit() {
  if (G.next) return nextAfterMiss();
  if (G.busy || G.input === "") return;
  // Ones first, typed the other way round (fast, tens first: 42 comes out 24): the answer's right,
  // only flipped. First the digits visibly swap places under the line ("Ones first! Let's flip
  // it."), then it's answered: it counts as a hinted answer (it hits, but builds no streak and isn't
  // fast), not a miss.
  if (!G.flipping && onesFirst(G.cur) && G.input.length > 1 && G.input !== String(G.cur.ans) && [...G.input].reverse().join("") === String(G.cur.ans)) {
    G.flipping = true; G.busy = true; G.hinted = true;
    setMsg("Ones first! Let's flip it.", "good");
    say("p", PHRASE.onesFirst, true);
    const done = () => { G.input = String(G.cur.ans); ansUI(); G.busy = false; submit(); G.flipping = false; };
    flipCells(done);
    return;
  }
  G.tries++;
  // True or false swings to the truth as it's answered, right or wrong; fix it, answered right,
  // takes the number and levels.
  if (G.cur.op === "✓") { G.tfDone = true; probUI(); }
  // A comparison's answer is its symbol (<, = or >); everything else is a number.
  // A drawn shape was judged as it was cast (castShape).
  // An estimate (length) is right within its near: 1 inch, or 2 centimeters.
  const right = G.cur.grid ? pointRight(G.point, G.cur.point) : G.cur.frac && G.cur.slots ? fracRight(G.slot.vals, G.cur.frac, { simplest: G.cur.simplest }) : G.cur.dec ? decimalRight(G.input, G.cur.ans) : G.cur.draw ? G.drawn === "right" : G.cur.near != null ? G.input !== "" && Math.abs(Number(G.input) - G.cur.ans) <= G.cur.near : G.cur.slots ? G.slot.vals.every((v, i) => v !== "" && Number(v) === G.cur.slots[i] && (!G.cur.slotDigits || !G.cur.slotDigits[i] || v.length === G.cur.slotDigits[i])) : G.cur.sym ? G.input === G.cur.sym : Number(G.input) === G.cur.ans;
  if (right && G.fix) { G.fix.done = true; probUI(); ansUI(); }
  if (G.cur.grid) planeUI(true); // the plane shows the right point once answered
  if (right) {
    G.busy = true; G.solved++;
    if (!G.hinted) G.streak++;
    G.floorStreak = Math.max(G.floorStreak, G.streak);
    // A comparison hits with the bigger number (Chompers eats it), so its digits are what fly; a
    // drawn shape, with what it hits for.
    const typed = G.cur.sym || G.cur.draw ? String(G.cur.ans) : G.cur.hit != null ? String(G.cur.hit) : G.input, crit = G.streak >= 3, bonus = heroBonus(typed), m = G.floors[G.floor];
    // The monster's trait: Lucky Number, Ten Smash, Armor, Carry the One (traits.js). A countdown
    // on (the Megapede curled up, a second wind's armor: G.cd) halves this hit and counts down.
    const shielded = !!G.cd, trait = hitBy(m, G.cur.hit ?? G.cur.ans, typed, shielded, G.cur);
    const cdWas = G.cd;
    if (shielded) { G.cd = countDown(G.cd); }
    // A spell drawn backwards fizzles at half damage.
    // The Times Two Totem (an item, loot.js): the next right answer hits double, once.
    const totem = totemMult(G.fx);
    // The Super Charge first (× or ÷ the answer, charge.js), then crits, traits, power hits and the totem.
    // Effort (learn.js effortOf): a problem worked on paper (27 × 23, 936 ÷ 3) hits for its level's
    // time against its band's, up to 3×; the Legend's exam and a borrowed review go by their own
    // band (curBand). Then crits, traits, power hits and the totem.
    const effort = effortOf(curBand(), G.cur.key);
    let dmg = Math.max(1, Math.round(chargedHit(G.cur.hit ?? G.cur.ans, G.cur.charge) * effort * (crit ? 2 : 1) * trait.mult * bonus.mult * totem * (G.cur.reversed ? 0.5 : 1)));
    // Boss Guard: a boss (a mega boss and the Legend too) loses at most BOSS_GUARD of its full HP
    // to one hit, crits and Hero Moments included, so it always takes at least three hits.
    const guardCap = m.boss ? Math.ceil(G.max * BOSS_GUARD) : Infinity;
    let guarded = dmg > guardCap;
    dmg = Math.min(dmg, guardCap);
    if (totem > 1) slotsUI();
    // The Legend's exam: a right answer counts toward its score, unless the dot flash was peeked
    // at again (👀 Show me again: a hint; the 💡 isn't offered there). A stacked answer typed tens
    // first still counts: right, only typed the other way round. After the last question, a pass
    // is the finishing blow (examEnd).
    if (G.exam && !(G.flash && G.flash.peeked)) G.exam.right = (G.exam.right || 0) + 1;
    const examEnd = G.exam && G.exam.used.length >= examTotal() ? (examScore() >= LEGEND_PASS ? "pass" : "fail") : null;
    const level = learnFrom(true);
    // Chompers (🐊) acts it out first: he chomps the bigger side (chompAct). A comparison keeps its
    // ○ Chompers until the next problem; a "which is more" answer leaves its box after the chomp.
    const pose = chompFor(G.cur, G.input);
    // The answer stays in its box, sent (gold, with a ✓), until the next problem comes: cleared
    // as the digits flew, the problem looked asked again (sentUI).
    if (!pose) sentUI(true);
    $("hint").hidden = true; $("hintBtn").hidden = true;
    scratchClose(true); $("scratchBtn").hidden = true;
    const critsNow = G.streak === 3 && !G.hinted;
    if (critsNow) say("p", PHRASE.crits);
    // Now and then a Hero Moment: a slow-motion close-up and a quip before the hit (moments.js).
    // Each hero in it adds MOMENT_HP of the monster's full HP (momentBoost).
    const mo = momentFor(typed, critsNow, !!m.boss && (G.exam ? examEnd === "pass" : G.hp - dmg <= 0)), boost = momentBoost(mo);
    if (boost) dmg += Math.round(G.max * MOMENT_HP * boost);
    if (dmg > guardCap) { dmg = guardCap; guarded = true; }
    // No one-shot without help: a regular monster at full HP loses at most ONE_HIT_MAX (¾) of it to
    // a hit that has neither a Hero Moment nor an item in it (charge.js oneHit). It hangs on.
    const unhelped = dmg;
    if (!m.boss) dmg = oneHit(dmg, G.hp, G.max, !!mo || totem > 1);
    const held = dmg < unhelped;
    // The Legend can't fall until every question has been asked: a hit that would empty it then
    // gives it a second wind (SECOND_WIND of its HP back). The last question decides: a pass is
    // the finishing blow, a fail leaves it standing (examDone).
    let wind = false;
    if (G.exam) {
      if (examEnd === "pass") { dmg = Math.max(dmg, G.hp); guarded = false; }
      else if (examEnd === "fail") dmg = Math.max(0, Math.min(dmg, G.hp - 1));
      else wind = dmg >= G.hp;
    }
    const hpAfter = wind ? Math.max(1, Math.round(G.max * SECOND_WIND)) : G.hp - dmg;
    // Insta-banish: a hit that takes a monster from full HP to nothing is announced first, echoing
    // like "Now entering the Sumgeon!" (a boss can't be: its Guard; a regular monster only with a
    // Hero Moment or an item in the hit: oneHit).
    const banish = !G.exam && G.hp >= G.max && dmg >= G.hp;
    if (banish) say("p", PHRASE.banish, true, null, ENTER_FX);
    const momentName = mo ? HEROES[mo.hero].n + (mo.partner != null ? " & " + HEROES[mo.partner].n : "") : "";
    // The run as it will be once this hit lands, in case the app is closed mid-attack: the next
    // problem, or the monster beaten.
    saveRun(hpAfter <= 0 ? "beaten" : "next", { hp: hpAfter });
    chompAct(pose).then(() => {
      if (pose && (G.cur.op === "more" || G.cur.op === "less")) { G.input = ""; ansUI(); }
      sfx.launch(G.streak);
      if (mo) G.spellShot = null; // a Hero Moment plays instead of the throw
      return mo ? heroMoment(mo, typed, crit) : fly(typed, crit);
    }).then(() => {
      if (!mo) sfx.impact(crit); // a moment lands with its own, bigger impact and shake
      if (G.charged) sfx.zap(); // a lightning problem beaten: the lightning thrown back
      burst(crit);
      G.hp = hpAfter;
      // Surprises in the hit (achievements.js hitSurprises): exactly 0 HP left, a palindrome, a
      // hit of 100 or more, two of one hero, every digit a hero. Recorded quietly.
      G.lastTyped = typed;
      surprise(...hitSurprises({ ans: G.cur.sym || G.cur.draw || G.cur.slots || G.cur.spell ? null : G.cur.ans, typed, dmg, base: Math.round(G.cur.ans * (G.cur.reversed ? 0.5 : 1)) || 0, hpLeft: G.hp, team: [...new Set([team.captain, ...team.rescued])].filter((d) => d != null) }));
      // A charge goes on its own line over the hit ("×100!" over "−400").
      if (guarded) { sfx.clang(); if (once("guarded", 2)) say("p", PHRASE.guarded); }
      const wk = wind ? windBark() : null;
      if (wind) { sfx.powerUp(); say("p", BARK[wk]); }
      // One short line over the hit: the effort before the charge (its badge was already shown by
      // the problem), "Hard work ×2!" (charge.js effortTag).
      const work = effortTag(effort);
      pop((banish ? "Insta-banish!\n" : wind ? BARK[wk] + "\n" : guarded ? "Guarded!\n" : held ? "Hangs on!\n" : work ? work + "\n" : G.cur.charge ? chargePop(G.cur.charge).trim() + "\n" : "") + (boost ? "Hero! " : bonus.power ? "Power! " : crit ? "Crit! " : "") + "−" + dmg, crit || bonus.power || !!boost);
      restartAnim($("mon"), "hit");
      if (crit && !mo) restartAnim($("arena"), "shake");
      // A hit capped from full HP (held, charge.js oneHit) says what it actually did, and that the
      // monster hangs on.
      const hitWord = bonus.power ? `${HEROES[team.captain].n} power hit` : crit ? "Critical hit" : G.cur.charge && G.cur.charge.up ? "Super charge! Hit" : "Hit";
      setMsg(totem > 1 ? `Times Two Totem! Double hit for ${dmg}!` : held ? `${hitWord} for ${dmg}! ${m.n} hangs on!` : G.cur.reversed ? `Your ${G.cur.ans} is facing backwards. It faces this way → Half damage: ${dmg}` : G.cur.howTo ? `Here's how to write it. Hit for ${dmg}!` : level ? level : trait.note ? `${trait.note}: ${dmg}!` : boost ? `${momentName} hero hit for ${dmg}!` : bonus.power ? `${work ? work + " " : ""}${HEROES[team.captain].n} power hit for ${dmg}!` : crit ? `${work ? work + " " : ""}Critical hit for ${dmg}!` : work ? `${work} Hit for ${dmg}!` : G.cur.charge ? (G.cur.charge.up ? `Super charge! Hit for ${dmg}!` : `Braced! Hit for ${dmg}.`) : `Hit for ${dmg}!`, "good");
      hpUI(); streakUI();
      // A countdown that just ended: the Megapede uncurls, the armor drops.
      cdUI();
      if (cdWas && !G.cd && G.hp > 0) {
        const curl = cdWas.kind === "curl";
        if (curl) $("mon").classList.remove("curled");
        setMsg(`${curl ? PHRASE.uncurled : PHRASE.armorOff} Hit for ${dmg}!`, "good");
        if (curl) say("p", PHRASE.uncurled); else say("p", PHRASE.armorOff);
      }
      // Half HP: Divvy splits in two, Sigma Rex armors up, the Megapede curls up (traits.js): a
      // countdown of COUNTDOWN right hits at half damage, shown by the problem.
      const half = !G.halved && G.hp > 0 && G.hp <= G.max / 2 ? atHalf(m) : null;
      if (!G.halved && G.hp <= G.max / 2) G.halved = true;
      if (half) {
        setMsg(half.note, "good");
        if (half.split) { $("mon").innerHTML = `<div class="split">${monsterArt(m)}${monsterArt(m)}</div>`; }
        if (half.unwrap) { $("mon").innerHTML = monsterArt(unwrapped(m)); say("p", PHRASE.unwrapped); G.unwrapNext = true; } // Shoutandcomma's bandages fall (🏺 Unwrap)
        if (half.curl) $("mon").classList.add("curled"); // the Megapede curls into a ring (🐛 Curl Up)
        if (half.countdown) { G.cd = half.countdown; cdUI(); if (half.curl) say("p", PHRASE.curled); else say("p", PHRASE.armorUp); }
      }
      // One short bark for what this hit did, at most: the half-HP change, the trait, or a power
      // hit, each once a floor. None when something else was just said (a new level, skipping
      // ahead, a backwards spell, or "Critical hits!", unless it's the half-HP change, which only
      // happens once).
      // A touchdown (Quarterjack's fourth down) is cheered every time: its fourth down was called.
      const bark = half ? (half.split ? "split" : null) : trait.bark || (trait.mult > 1 ? "double" : trait.mult < 1 ? "half" : bonus.power ? "power" : null);
      if (bark && !level && (half || !critsNow) && !G.cur.reversed && !G.cur.howTo && (!G.barked[bark] || bark === "touchdown")) { G.barked[bark] = true; say("p", BARK[bark]); }
      if (G.hp <= 0) { setTimeout(() => { $("mon").className = "mon dead" + ($("mon").classList.contains("face-l") ? " face-l" : ""); }, 300); setTimeout(cleared, 1100); }
      else setTimeout(newProblem, level ? 1200 : 450);
    });
  } else {
    // Chompers snaps at the picked side, clacks, and turns to the right way, then the usual miss.
    const pose = chompFor(G.cur, G.input);
    // A drawing read clearly as another shape: "That looks like a square!"
    if ((G.cur.kind === "cut") && G.drawRead) return miss(`That's ${G.drawRead} equal parts!`);
    if (G.cur.draw && G.drawRead) return miss(`That looks like ${article(G.drawRead)}${G.drawRead}!`);
    if (!pose) return miss("Oops!");
    G.busy = true;
    chompAct(pose).then(() => miss("Oops!"));
  }
}

// A wrong answer: the monster lunges, a heart cracks off, the right answer is shown
// and said with the worked example, and the fact comes back 2–4 problems later.
function miss(why) {
  G.busy = true; G.streak = 0;
  scratchClose(true); $("scratchBtn").hidden = true;
  // A charged problem (Minustaur) costs 2 hearts.
  // The Shield (an item, loot.js) blocks it: no heart lost, even on a charged miss. The fact still
  // counts as missed for learning, and still comes back.
  const charge = G.charged ? 2 : 1, cost = blockMiss(G.fx, charge), blocked = cost === 0;
  G.hearts = Math.max(0, G.hearts - cost);
  G.floorLost += cost;
  const lost = G.hearts;
  learnFrom(false);
  // after counts down at each new problem, so 3–5 means 2–4 other problems in between.
  // (Not in the Legend's exam: no fact twice there. The miss still sends it back to learning.)
  if (!G.exam) G.retry = G.retry.filter((r) => r.key !== G.cur.key).concat([{ key: G.cur.key, after: 3 + Math.floor(Math.random() * 3) }]);
  if (blocked) sfx.clang(); else if (cost > 1) sfx.thunder(); else sfx.miss(); // a charged miss is a thunder strike
  restartAnim($("mon"), "lunge");
  streakUI();
  if (blocked) slotsUI();
  setMsg(`${why} ${shownFact(G.cur, G.cur.ans)}${blocked ? " 🛡️ Blocked!" : cost > 1 ? " ⚡ −2 hearts" : ""}`, "bad");
  say("p", PHRASE.oops, true);
  if (blocked) say("p", LOOT.shieldBlock);
  // The whole fact, said out loud: "three plus four is seven".
  const said = G.cur.fact || G.cur;
  say("q", spokenFact(said));
  if (cost > 1 && mega(G.floors[G.floor]) && (G.floors[G.floor].base || G.floors[G.floor].n) === "Judo Judy") say("p", PHRASE.bigThrowMiss);
  else if (cost > 1 && mega(G.floors[G.floor]) && (G.floors[G.floor].base || G.floors[G.floor].n) === "Shoutandcomma") say("p", PHRASE.sandstormMiss);
  else if (cost > 1) say("p", PHRASE.chargedMiss);
  if (G.hearts > 0) saveRun("next"); else clearRun(); // a lost run can't be picked up again
  if (blocked) setTimeout(() => { G.next = true; openWorked(); }, 600);
  if (blocked) return;
  setTimeout(() => {
    sfx.crack();
    heartsUI(lost);
    restartAnim($("arena"), "hurt");
    setTimeout(() => $("arena").classList.remove("hurt"), 450);
    setTimeout(() => heartsUI(), 720);
  }, reduced() ? 0 : 220);
  if (G.hearts <= 0) { setTimeout(() => end(false), 1700); return; }
  // The worked example stays until "Got it" (or Enter), so there's time to look.
  setTimeout(() => { G.next = true; openWorked(); }, 600);
}
function nextAfterMiss() {
  if (!G.next) return;
  G.next = false;
  hide();
  newProblem();
}

// Floors cleared this run; the Wing's best is kept per player.
function record() {
  const f = G.floor + (G.hp <= 0 ? 1 : 0), p = progress[wing().id] || (progress[wing().id] = { boss: 0, best: 0 });
  if (f > p.best) p.best = f;
  store.player(PID).set("wings", progress);
  return f;
}
// This floor's stars (wings.js floorStars), saved as the floor's best, shown as a row.
function earnStars() {
  const got = floorStars(G.floorLost, !G.floorSlow), n = got.filter(Boolean).length;
  const p = progress[wing().id] || (progress[wing().id] = { boss: 0, best: 0 });
  p.stars = p.stars || [];
  if (n > (p.stars[G.floor] || 0)) p.stars[G.floor] = n;
  // This run's stars, and the best run at this depth (the dive's score for it).
  G.runStars = (G.runStars || 0) + n;
  p.depthStars = p.depthStars || {};
  if (G.runStars > (p.depthStars[G.depth] || 0)) p.depthStars[G.depth] = G.runStars;
  store.player(PID).set("wings", progress);
  const labels = ["Cleared", "No hearts lost", "All fast"];
  return `<div class="stars" aria-label="${n} of 3 stars">${got.map((on, i) => `<span class="star${on ? " on" : ""}" style="--i:${i}"><b>★</b><small>${labels[i]}</small></span>`).join("")}</div>`;
}
// A floor's monster beaten. First, now and then, a chest (every boss has one; never the rescue
// floor): chestDone is set when it's been opened, or left shut.
function cleared(chestDone) {
  const m = G.floors[G.floor];
  // Surprises in how the floor was won (DESIGN.md §14.5): on the last heart, a boss without a
  // heart lost on its floor, Sevenstein freed with a 7 in the winning hit.
  if (!chestDone) {
    if (G.hearts === 1) surprise("surprise:lastheart");
    if (m.boss && !G.floorLost) surprise("surprise:iceboss");
    if (m.cursed === 7 && crackCurse(team, 7).freed && String(G.lastTyped || "").includes("7")) surprise("surprise:seven");
  }
  if (!chestDone && !G.rift && (chestAfter(m) || (CHEST_ALWAYS !== null && m.cursed == null))) return openChest(m, () => cleared(true));
  if (G.floor === G.floors.length - 1) return end(true);
  const stars = earnStars();
  beat(seen, m, Date.now()); store.player(PID).set("bestiary", seen);
  const healed = G.hearts < band().hearts;
  if (healed) G.hearts++;
  record();
  sfx.victory(); // a floor cleared gets the fanfare (the user liked it better than the jingle)
  const nx = G.floors[G.floor + 1], news = newsHTML();
  const next = `<div class="cardmon">${monsterArt(nx)}</div>
  <p>Next down the stairs: <strong>${nx.n}</strong>${nx.form === "legend" ? ", the 🌟 Legend" : nx.form === "mega" ? ", the 👑 mega boss" : nx.boss ? ", the boss" : ""}.${healed ? " You found a heart (+1)." : ""}</p>`;
  if (m.cursed != null && !crackCurse(team, m.cursed).freed) {
    // The curse cracks (heroes.js crackCurse): it takes CURSE_HITS wins to break.
    const h = HEROES[m.cursed], r = crackCurse(team, m.cursed);
    Object.assign(team, r.team); saveTeam();
    say("p", PHRASE.crack);
    if (CURSE_HITS - r.cracks === 1) say("p", heroAlmost(h)); else say("p", PHRASE.crackTwo);
    show(`<h2>The curse is cracking!</h2>
    <div class="cardmon rescued">${heroSvg(h, { cursed: true, cracks: r.cracks })}</div>
    <p><strong>${r.cracks} of ${CURSE_HITS}</strong> cracks in the curse on ${h.n}. Beat it ${CURSE_HITS - r.cracks === 1 ? "once more" : `${CURSE_HITS - r.cracks} more times`} to set ${h.n} free.</p>
    ${stars}
    ${news}
    ${next.replace('class="cardmon"', 'class="cardmon small"')}
    <div class="btns"><button class="big" id="next">Floor ${G.floor + 2}</button></div>`, "float");
  } else if (m.cursed != null) {
    // A rescue: the last crack breaks the curse and the hero joins the team.
    const h = HEROES[m.cursed];
    Object.assign(team, crackCurse(team, m.cursed).team); saveTeam();
    joined(MS, h.d); store.player(PID).set("moments", MS); // their first answer on the team is a Hero Moment
    say("p", heroJoins(h));
    say("p", heroHelps(h));
    show(`<h2>${h.n} is free!</h2>
    <div class="cardmon rescued">${heroArt(h.d)}</div>
    <p><strong>${h.n} joins your team.</strong> When your answer has a ${h.d}, ${h.n} jumps in and hits harder.</p>
    ${stars}
    ${news}
    ${next.replace('class="cardmon"', 'class="cardmon small"')}
    <div class="btns"><button class="big" id="next">Floor ${G.floor + 2}</button></div>`, "float");
  } else {
    say("p", monsterCleared(m));
    show(`<h2>${m.n} ${m.quip}</h2>
  ${stars}
  ${news}
  ${next}
  <div class="btns"><button class="big" id="next">Floor ${G.floor + 2}</button></div>`, "float");
  }
  if (healed) say("p", PHRASE.heart);
  if (nx.form === "legend") say("p", PHRASE.legendAwaits);
  else if (nx.form === "mega") say("p", PHRASE.megaAhead);
  else if (nx.boss) say("p", PHRASE.nextBoss);
  saveRun("floor"); // stars, the heart and the curse's cracks are in: next time, the next floor
  $("next").onclick = () => { hide(); loadMonster(G.floor + 1); newProblem(); };
}
// The Legendary Rift's end (riftOf): its score, the best kept (riftScore). Nothing else changes:
// no curse, no trial, no depth, no chest, no bestiary or stars.
function riftEnd(win) {
  const w = wing(), m = G.floors[G.floor], exam = G.exam ? { right: G.exam.right || 0, of: examTotal() } : { right: 0, of: 0 };
  const was = riftOf(w, progress), before = was && was.best;
  const best = !LEGEND_TEST && exam.of ? riftScore(progress, w.id, exam.right, exam.of, Date.now()) : false;
  if (best) store.player(PID).set("wings", progress);
  const now = riftOf(w, progress), depth = G.depth;
  G.rift = false;
  if (win) sfx.legend();
  checkAchievements();
  const lines = () => {
    if (win) { say("p", PHRASE.legend); say("p", monsterCleared(m)); } else say("p", PHRASE.legendNotYet);
    if (best && before) say("p", PHRASE.riftBest);
  };
  const card = () => {
    show(`<div class="legend-win${win ? "" : " lost"}" data-stratum="${w.id}"><h2 class="legend-title">${win && exam.of && exam.right >= exam.of ? "💎 Flawless! 💎" : win ? "🌀 Rift cleared! 🌀" : "Not yet!"}</h2><p class="legend-wing">${esc(w.name)} · Legendary Rift</p>
    <div class="cardmon legend">${monsterArt(m)}</div><p class="legend-note">${exam.right} of ${exam.of} right${win ? `. ${esc(m.n)} bows to you.` : `: the Legend needs ${Math.ceil(LEGEND_PASS * exam.of - 1e-9)}.`}</p></div>
    <p>${best && before ? `<strong>A new best!</strong> Before: ${before.r} of ${before.n}.` : now && now.best ? `Rift best: <strong>${now.best.r} of ${now.best.n}</strong>.` : ""} The rift stays open: take the test again any time.</p>
    ${captainHTML("Next run")}
    <div class="btns"><p class="warn" id="warn" role="status"></p><button class="big alt" id="set">Exit the dungeon</button><button class="big" id="again">Rift again</button></div>`);
    wireCaptain();
    $("again").onclick = () => { if (hasCaptain()) start(depth, false, false, 0, true); };
    $("set").onclick = () => openMenu();
  };
  G.endCard = card;
  const pending = achievementQueue();
  if (pending.length) achievementCards(pending, 0, { mode: "end", done: () => { card(); lines(); } }); else { lines(); card(); }
  syncSoon();
}
function end(win) {
  G.running = false;
  musicNow();
  clearRun();
  refundArmed();
  if (G.rift) return riftEnd(win);
  const w = wing(), before = openWings(progress, recs, st.start), chBefore = chapterNow(w), stepsBefore = stepsNow(w).open;
  if (win) { progress[w.id] = progress[w.id] || { boss: 0, best: 0 }; progress[w.id].boss++; }
  // Won or lost, the new steps whose monsters didn't come up in this run (the floors reached) have
  // waited one more (learn.js waitRun); one that has waited too long lets the next step join (it
  // stays open), announced on this card.
  if (G.waitFrom && !LEGEND_TEST) {
    const p = progress[w.id] || (progress[w.id] = { boss: 0, best: 0 });
    p.waits = waitRun(PATHS[w.id], G.waitFrom, G.floors.slice(0, G.floor + 1).map((m) => m.base || m.n), recs, Object.assign({}, p.waits));
    store.player(PID).set("wings", progress);
    const now = stepsNow(w).open;
    if (now.length > stepsBefore.length) { keepSteps(w); arrived(stepsBefore, now); }
  }
  G.waitFrom = null;
  // A mega boss beaten (DESIGN.md §4.3): the next chapter is reached. Counted by the depths whose
  // mega boss is beaten, so beating the same one again doesn't count twice.
  // The Legend at a mega boss's depth counts as that mega boss too.
  const legendWin = win && G.floors[G.floor].form === "legend";
  const megaWin = win && (G.floors[G.floor].form === "mega" || (legendWin && isMega(G.depth)));
  // The Legend beaten (DESIGN.md §14.2): saved per stratum, and a legendBeaten event, the hook for
  // its achievement (achievements.js reads the saved Legend; the event is a hook for more). ?legend's
  // practice run saves nothing.
  if (legendWin && !LEGEND_TEST) {
    beatLegend(progress, w.id, Date.now(), G.depth); store.player(PID).set("wings", progress); // its depth keeps the Legendary Rift
    document.dispatchEvent(new CustomEvent("legendBeaten", { detail: { wing: w.id, boss: G.floors[G.floor].base, depth: G.depth, player: PID } }));
  }
  // The Legend lost (DESIGN.md §14.2: its exam's score too low, or out of hearts): it sends you
  // out, with no curse, and waits TRIAL_NEAR or TRIAL depths further down (wings.js failLegend).
  const legendLost = !win && G.floors[G.floor].form === "legend";
  const exam = G.exam ? { right: G.exam.right || 0, of: examTotal(), score: examScore() } : null;
  const trial = legendLost ? trialFor(exam ? exam.score : 0) : 0;
  // The first win's exam score is the Legendary Rift's first best (riftBest; a perfect one is
  // Flawless, achievements.js).
  if (legendWin && exam && !LEGEND_TEST) riftScore(progress, w.id, exam.right, exam.of, Date.now());
  if (legendLost && !LEGEND_TEST) { failLegend(progress, w.id, G.depth, exam ? exam.score : 0); store.player(PID).set("wings", progress); }
  if (megaWin) { const p = progress[w.id]; p.megas = Math.max(megasOf(p), Math.floor(G.depth / MEGA_EVERY)); keepSteps(w); }
  const chOpened = chapterNow(w) > chBefore ? chapterNow(w) : 0;
  if (megaWin) arrived(stepsBefore, stepsNow(w).open);
  const news = newsHTML();
  const stars = win ? earnStars() : "";
  if (win) { beat(seen, G.floors[G.floor], Date.now()); store.player(PID).set("bestiary", seen); }
  const f = record(), acc = G.tries ? Math.round(G.solved / G.tries * 100) : 0, m = G.floors[G.floor];
  // Strata this run opened (the Cellar can open the Hall and the Tower at once), easiest first.
  const openedAll = WINGS.filter((x) => !before.includes(x.id) && openWings(progress, recs, st.start).includes(x.id)), opened = openedAll[0];
  // A stratum opened stays open (wings.js openWings).
  if (openedAll.length) { openedAll.forEach((x) => { (progress[x.id] ||= { boss: 0, best: 0 }).unlocked = true; }); store.player(PID).set("wings", progress); }
  // Losing all your hearts curses the hero who led the run (heroes.js curseCaptain): rescue them
  // again on a rescue floor, and pick someone else to lead.
  // (Not the Legend: it sends you out instead.)
  const fallen = !win && !legendLost && hasCaptain() ? HEROES[team.captain] : null;
  // A stratum cleared: the fanfare for now; it's meant to get something really big (DESIGN.md §8.3).
  // A Legend beaten gets the big fanfare and "Legend!" first.
  // The fanfare now; the card's lines (the boss's beaten line, "You cleared …!", what's next) are
  // said when the card shows, so they come with it, after any achievement cards (endLines, below).
  if (legendWin) sfx.legend(); else if (win) sfx.victory();
  const deeperTold = !opened && win && once("deeper", 3);
  const endLines = () => {
    if (legendWin) { say("p", PHRASE.legend); say("p", monsterCleared(m)); }
    else if (win) { say("p", monsterCleared(m)); say("p", wingCleared(w)); }
    else if (legendLost) { say("p", PHRASE.legendNotYet); if (trial === 3) say("p", PHRASE.legendTrial3); else say("p", PHRASE.legendTrial5); }
    else say("p", monsterWon(m));
    if (fallen) say("p", heroCursed(fallen));
    if (chOpened) say("p", PHRASE.chapter);
    if (opened) { say("p", PHRASE.unlocked); openedAll.forEach((x) => say("p", wingOpened(x))); }
    // What the win card offers, the first few wins (a new stratum's own offer says it otherwise).
    else if (deeperTold) say("p", PHRASE.deeper);
  };
  if (fallen) { Object.assign(team, curseCaptain(team)); saveTeam(); captainUI(); whoUI(); }
  const cursedLine = !fallen ? "" : `<div class="fallen"><div class="cardmon small">${heroSvg(fallen, { cursed: true })}</div>
    <p><strong>${esc(fallen.n)} was cursed!</strong> ${team.rescued.length ? "Pick who leads next, and" : "Pick a new hero to start again, and"} rescue ${esc(fallen.n)} on a rescue floor.</p></div>`;
  // A win opens the next depth of this Wing: "Go deeper" goes there (a depth is replayed from the
  // start screen's depth map).
  const depth = G.depth;
  if (win) { progress[w.id].depth = Math.max(deepest(w, progress), depth + 1); store.player(PID).set("wings", progress); }
  // A Champion (the last chapter's mega boss) or a Legend won: recorded now, its card shown before
  // the next descent (DESIGN.md §14.1).
  checkAchievements();
  const deeper = win;
  const chapterNote = chOpened ? `<div class="unlocked chapter" role="status"><b>👑 Chapter ${chOpened} is open!</b><span>New steps join as you learn: ${esc(PATHS[w.id].filter((s) => s.chapter === chOpened && !s.ongoing && !s.review).map((s) => s.name).join(", "))}.</span></div>` : "";
  const left = chapterNote + (opened ? `<div class="unlocked" role="status"><b>🔓 New stratum unlocked!</b><span>${openedAll.map((x) => esc(x.name)).join(" and ")} ${openedAll.length > 1 ? "are" : "is"} open.</span></div>` : win ? nextWingHint() : "");
  pickOpen = false;
  // The Legend's win card: "Legend!", the stratum's name and the golden boss, on its wall.
  const legendHead = legendWin ? `<div class="legend-win" data-stratum="${w.id}"><h2 class="legend-title">🌟 Legend! 🌟</h2><p class="legend-wing">${esc(w.name)}</p>
    <div class="cardmon legend">${monsterArt(m)}</div><p class="legend-note">${exam ? `You passed its exam: ${exam.right} of ${exam.of} right. ` : ""}${esc(m.n)} bows to you.</p></div>`
    // Lost: "Not yet!", the score and where it waits now (the trial depths before it).
    : legendLost ? `<div class="legend-win lost" data-stratum="${w.id}"><h2 class="legend-title">Not yet!</h2><p class="legend-wing">${esc(w.name)}</p>
    <div class="cardmon legend">${monsterArt(m)}</div><p class="legend-note">${exam ? `${exam.right} of ${exam.of} right: the Legend needs ${Math.ceil(LEGEND_PASS * exam.of - 1e-9)}. ` : ""}Train ${trial} more depths: it waits at <strong>depth ${G.depth + trial}</strong>.</p></div>` : "";
  // The card and its buttons, drawn again when the 👕 wardrobe (from the Next run line) comes back.
  const card = () => {
    show(`${legendHead || `<h2>${win ? `You cleared depth ${depth} of ${esc(w.name.replace(/^The /, "the "))}!` : `${m.n} won this round`}</h2>`}
 ${win || fallen || legendLost ? "" : `<div class="cardmon">${monsterArt(m)}</div>`}
    <p>${legendLost ? "Every miss shows the right answer. The trial depths practise them." : win ? `${esc(m.n)} ${esc(m.quip)} <strong>Depth ${depth + 1}</strong> is open below: tougher monsters, new floors.` : "Every miss shows the right answer, so the next run goes deeper."}</p>
    ${cursedLine}
    ${stars}
    ${left}
    ${news}
    <div class="stats"><div><b>${f}</b><small>floors cleared</small></div><div><b>${G.solved}</b><small>solved</small></div><div><b>${acc}%</b><small>accuracy</small></div></div>
    <p>Best run: <strong>${progress[w.id].best} of ${G.floors.length} floors</strong></p>
    ${captainHTML("Next run")}
    <div class="btns end"><p class="warn" id="warn" role="status"></p><button class="big alt" id="set">Exit the dungeon</button>${deeper ? `<button class="big" id="deeper">Go deeper</button>` : `<button class="big" id="again">${legendLost ? "Keep training" : "Try again"}</button>`}</div>`);
    wireCaptain();
    const ready = () => {
      if (hasCaptain()) return true;
      $("warn").textContent = freePick(team, fresh()) ? "Pick your hero first." : "Pick who leads first."; $("captain").scrollIntoView({ block: "center", behavior: "smooth" });
      say("p", PHRASE.heroFirst, true);
      return false;
    };
    // A win: Go deeper, or out. A loss: Try again (the same depth), or out. A newly opened stratum
    // is announced, not offered: it's picked on the start screen, when the player wants it.
    if ($("again")) $("again").onclick = () => { if (ready()) start(depth); };
    if (deeper) $("deeper").onclick = () => { if (ready()) descend(depth + 1, "deeper"); };
    $("set").onclick = () => openMenu();
  };
  G.endCard = card;
  // Achievements earned during the run (recorded quietly, never mid-fight) play now, as the run
  // ends, one card each, then this card: whatever's tapped next (Try again, Exit the dungeon, Go
  // deeper), they've been seen. Before, they waited for the next descent, so a replay or the menu
  // didn't show them.
  const pending = achievementQueue();
  if (pending.length) achievementCards(pending, 0, { mode: "end", done: () => { card(); endLines(); } }); else { endLines(); card(); }
  syncSoon(); // a linked player syncs at the end of a run
}
// Back (the Numbernomicon) and Done (Settings) sit docked at the bottom, exactly where the start
// screen's Enter the dungeon and the pause screen's Keep fighting come back: a quick second tap (a
// slow redraw on a phone, from a long map) pressed them and started a run. For a moment after
// going back, those ignore taps.
const DOCK_GUARD_MS = 700;
let dockUntil = 0;
const dockGuard = () => { dockUntil = performance.now() + DOCK_GUARD_MS; };
const docked = () => performance.now() < dockUntil;
// A card over the game. It opens at the top, and its main button gets focus (Enter presses it)
// without scrolling down to it. kind "page" (the menu, Settings, the book, a run's end) fills a
// phone's screen with its buttons docked at the bottom; "float" (a floor cleared, a miss) floats
// over the game.
function show(h, kind = "page") {
  // The map's minimap is an overlay on <body> (mapTab): it goes with its card.
  const map = $("strataMap");
  if (map && map.mapCleanup) map.mapCleanup();
  // (A card is a stopping place already: a pause waiting for the next problem isn't needed. autoPause)
  G.busy = true; G.pauseWanted = false; $("card").innerHTML = h; $("card").className = "card " + kind;
  $("ov").className = "ov " + kind; $("ov").hidden = false; $("ov").scrollTop = 0;
  // The main button is the last one in the row (Exit the dungeon, then Go deeper).
  const bs = $("card").querySelectorAll(".btns button.big"), b = bs[bs.length - 1] || $("card").querySelector("button.big");
  if (b) b.focus({ preventScroll: true });
  requestAnimationFrame(moreUI);
}
function hide() { $("ov").hidden = true; }
// A card taller than the screen shows a bouncing arrow over its docked buttons while there's more
// below (.card.more), gone once it's scrolled to the end. Checked on scroll, and when the card
// changes size (a tab, a section opening).
function moreUI() {
  const o = $("ov");
  $("card").classList.toggle("more", !o.hidden && o.scrollHeight - o.scrollTop - o.clientHeight > 24);
}
$("ov").addEventListener("scroll", moreUI, { passive: true });
if (window.ResizeObserver) new ResizeObserver(moreUI).observe($("card"));

/* ---------- chests (DESIGN.md §6.3, loot.js) ----------
   After the floor's monster, about 1 floor in 3, and after every boss: a chest with a padlock that
   holds a learned fact, said aloud and answered on the card's own number pad (or < = >). Right:
   the lock pops and the lid opens with a fanfare, and what's inside is yours. Wrong: the lock jams
   (a clunk, the right answer shown and said, the fact to the retry queue) and a second lock is
   tried; a second miss leaves it shut. A lock costs nothing: no heart, no streak, no star. It
   records the fact like any answer, with no damage. */
// ?chest puts a chest after every floor (but the rescue floor), for testing; ?chest=money or
// ?chest=item picks what's inside.
const CHEST_ALWAYS = new URLSearchParams(location.search).get("chest");
function openChest(m, done) {
  G.busy = true;
  // Saved before it opens: a run picked up again goes on to the floor's card, so closing the app
  // mid-chest loses that chest rather than opening it twice.
  saveRun("chested");
  // A mega boss's chest is a big one (DESIGN.md §4.3): more coins, or two items. The Legend's is a
  // legendary one (loot.js legendLoot): dollars and one of every item.
  const C = G.chest = { done, boss: !!m.boss, big: m.form === "mega" || m.form === "legend", legend: m.form === "legend" && !G.rift, tries: 0, key: null };
  if (C.legend) say("p", LOOT.legendChest, true);
  else if (C.big) say("p", LOOT.bigChest, true);
  else say("p", LOOT.chest, true);
  if (once("chest", 3)) say("p", LOOT.chestHow);
  nextLock(C);
}
function nextLock(C) {
  C.key = lockKey(st.band, recs, { recent: G.recent, not: C.key });
  C.p = lockOf(C.key); C.input = ""; C.busy = false;
  C.scratch = { open: false, strokes: [], drawing: null, frame: scratchFrame(C.p), top: 46 }; // a fresh scratch pad for each lock (its frame under the lock's problem)
  chestShow(C, "locked");
  C.t0 = performance.now();
  say("q", askLine(C.p));
}
// A chest lock's scratch pad (the fight's, in the card): the board covers the title and the chest,
// from the card's top to the pad, so the pad and Open! never move; the problem is copied at its top.
function chestScratch(C) {
  const b = C.scratch, box = $("chestScratch"), c = $("chestScratchPad");
  wireBoard(c, b, () => b.open && G.chest === C && !C.busy);
  $("chestScratchBtn").onclick = () => {
    if (C.busy) return;
    b.open = true; box.hidden = false; $("chestScratchBtn").setAttribute("aria-pressed", "true");
    const pad = $("chestPad");
    if (pad) box.style.height = Math.max(120, pad.offsetTop - 8) + "px";
    paintBoard(c, b);
    if (once("scratch")) say("p", PHRASE.scratchHow);
  };
  $("chestScratchClear").onclick = () => { b.strokes = []; b.drawing = null; paintBoard(c, b); };
  $("chestScratchClose").onclick = () => chestScratchClose(C);
}
function chestScratchClose(C, wipe) {
  const b = C.scratch;
  if (!b) return;
  b.open = false; b.drawing = null;
  if (wipe) { b.strokes = []; b.y = 0; }
  if ($("chestScratch")) $("chestScratch").hidden = true;
  if ($("chestScratchBtn")) $("chestScratchBtn").setAttribute("aria-pressed", "false");
}
// The lock's problem: "4 + 3 = ?", or with the glowing ? in place of the □ ("7 + ? = 10").
function lockHTML(p) {
  const B = '<span class="blank" id="lockAns" data-lockans>?</span>';
  let t = p.op === "more" || p.op === "less" ? `${p.x} <small class="or">or</small> ${p.y}` : p.op === "/" || p.frac ? stacked(esc(p.q)) : esc(bigText(p.q));
  if (t.includes("□")) t = t.replace("□", B);
  else t += (p.op === "more" || p.op === "less" ? "<br>" : " = ") + B;
  if (p.op === "≈") t += `<small class="to">nearest ${bigText(p.to)}</small>`;
  if (p.under) t += `<small class="to">${esc(p.under)}</small>`;
  return t;
}
const CHEST_TITLE = { locked: "A treasure chest!", open: "It's open!", shut: "Still locked" };
function chestShow(C, state, msg) {
  const cmp = !!(C.p && C.p.sym), art = state === "open" ? "open" : "locked";
  const inside = state === "open" ? `<div class="loot-pop">${C.lootHTML}</div>`
    : `<div class="lock${state === "shut" ? " shut" : ""}" id="lock"><div class="lockq">${lockHTML(C.p)}</div></div>`;
  // A lock whose problem gets the scratch pad in a fight gets it here too: ✏️ beside the lock, and
  // a board over the chest (its own copy of the problem at the top), never over the pad.
  const scr = state === "locked" && scratchable(C.p, wing().band);
  show(`<div class="chest-card c-${state}">
    <h2>${state === "locked" && C.legend ? "A legendary treasure chest!" : state === "locked" && C.big ? "A big treasure chest!" : CHEST_TITLE[state]}</h2>
    <div class="chest-box${C.big ? " big" : ""}${C.legend ? " legend" : ""}">${chestSvg(art)}${inside}${scr ? '<button class="icon-btn scratch-btn chest-scratch-btn" id="chestScratchBtn" type="button" aria-label="Scratch pad" aria-pressed="false">✏️</button>' : ""}</div>
    <p class="chest-msg" id="chestMsg">${msg || (state === "locked" ? (C.tries ? "Try this lock." : "Answer the lock to open it.") : "")}</p>
    ${state === "locked" ? `<div class="pad chest-pad${cmp ? " cmp" : ""}" id="chestPad">${padKeysHTML(cmp ? "cmp" : "num", "Open!")}</div>`
      : `<div class="btns">${state === "open" && C.piece ? '<button class="big alt" id="chestWear">👕 Put it on</button>' : ""}<button class="big" id="chestNext">Next</button></div>`}
    ${scr ? `<div class="scratch chest-scratch" id="chestScratch" hidden><canvas id="chestScratchPad" aria-label="Scratch pad: work it out here"></canvas>${WHEEL_HTML}<div class="scratch-q" aria-hidden="true">${lockHTML(C.p).replace(' id="lockAns"', "")}</div><div class="scratch-tools"><button type="button" id="chestScratchClear" aria-label="Clear the scratch pad">Clear</button><button type="button" class="scratch-close" id="chestScratchClose" aria-label="Close the scratch pad">✕</button></div></div>` : ""}</div>`, "float chest");
  if (scr) chestScratch(C);
  if ($("chestPad")) $("chestPad").onclick = (e) => { const b = e.target.closest("button"); if (b) chestPress(b.dataset.k); };
  // Clothing found: put it on the captain now (it shows on the hearts row at once), then Next.
  if ($("chestWear")) $("chestWear").onclick = () => {
    putOn(wardrobe, team.captain, C.piece); saveWardrobe(); captainUI(); sfx.tick();
    const b = $("chestWear"); b.disabled = true; b.textContent = "✓ On!";
  };
  if ($("chestNext")) $("chestNext").onclick = () => { const d = C.done; G.chest = null; d(); };
}
function chestPress(k) {
  const C = G.chest;
  if (!C || C.busy || !C.p) return;
  if (k === "go") return chestSubmit(C);
  const cmp = !!C.p.sym, sym = "<=>".includes(k);
  if (k !== "del" && sym !== cmp) return;
  sfx.tick();
  if (k === "del") C.input = C.input.slice(0, -1);
  else if (sym) C.input = k;
  else if (C.input.length < digitsMax(C.p)) C.input = (C.input === "0" ? "" : C.input) + k;
  // The lock's □, and its copy on the scratch pad.
  // Commas from 10,000 and smaller type when long, as the fight's answer box (shownInput, fitAns).
  document.querySelectorAll("[data-lockans]").forEach((a) => { const t = shownInput(C.input); a.textContent = t || "?"; a.classList.toggle("typed", !!C.input); fitAns(a, t); });
}
function chestSubmit(C) {
  if (C.input === "") return;
  const p = C.p, ok = p.sym ? C.input === p.sym : Number(C.input) === p.ans;
  C.busy = true;
  chestScratchClose(C, true); // opened or jammed, the scratch work goes
  // Recorded like any answer (learn.js record), with no damage.
  const ms = performance.now() - C.t0, limit = fluentFor(st.band, C.key, p.sym || p.ans);
  recs[C.key] = recordAnswer(recs[C.key], { ok, ms, hinted: false, now: Date.now(), fluentMs: limit, untimed: untimed(st.band, C.key, p) });
  store.player(PID).set("facts", recs);
  checkAchievements();
  if (ok) {
    sfx.chestOpen();
    say("p", LOOT.chestOpen, true);
    if (!reduced()) $("lock").classList.add("pop");
    setTimeout(() => { C.lootHTML = takeLoot(C); chestShow(C, "open", C.lootMsg); }, reduced() ? 0 : 380);
    return;
  }
  // Jammed: the right answer, shown and said, and back in a few problems (the retry queue).
  C.tries++;
  G.retry = G.retry.filter((r) => r.key !== C.key).concat([{ key: C.key, after: 3 + Math.floor(Math.random() * 3) }]);
  sfx.clunk();
  const a = $("lockAns"); if (a) { a.textContent = p.sym || shownInput(String(p.ans)); a.classList.add("right"); }
  if (!reduced()) restartAnim($("lock"), "jam");
  $("chestMsg").innerHTML = `The lock jammed! ${shownFact(p, p.ans)}`;
  say("p", LOOT.chestJam, true);
  const said = p.fact || p;
  say("q", spokenFact(said));
  setTimeout(() => {
    if (G.chest !== C) return;
    if (C.tries < 2) { say("p", LOOT.chestAgain); nextLock(C); }
    else { say("p", LOOT.chestShut); chestShow(C, "shut", "Maybe next time!"); }
  }, 2200);
}
// What's inside (loot.js contents): money, counted aloud, or an item. Saved at once.
function takeLoot(C) {
  // The Legend's legendary chest: dollars for the grade and one of every item (two of each before
  // money), all of it.
  if (C.legend) {
    const L = legendLoot(wing().id, moneyOK());
    L.items.forEach((id) => gain(inv, id)); saveItems();
    if (L.cents) { wallet += L.cents; saveWallet(); sfx.coins(12); say("p", purseLine(L.cents)); }
    if (!L.cents) say("p", LOOT.legendItems2); // with money, just the amount is said
    checkAchievements(); // a whole dollar in the purse (Piggy Bank)
    const icons = [...new Set(L.items)].map((id) => `<span class="ico" aria-hidden="true">${itemIcon(id)}</span>`).join("");
    C.lootMsg = L.cents ? `<b class="loot-amt">+${billsOK() ? "$" + (L.cents / 100).toFixed(2) : L.cents + "¢"}</b>And one of every item, in your 🎒 items!` : `<b class="loot-amt">Two of every item!</b>They're in your 🎒 items.`;
    return `${L.cents ? `<div class="loot-coins legend"><div class="wallet">${walletSvg(L.cents)}</div></div>` : ""}<div class="loot-item two legend">${icons}</div>`;
  }
  let what = contents(Math.random, wardrobe.owned, moneyOK(), C.big, wardrobe.plush);
  if (CHEST_ALWAYS === "money") what = { kind: "money" };
  if (CHEST_ALWAYS === "item" && what.kind !== "item") what = { kind: "item", item: ITEMS[Math.floor(Math.random() * ITEMS.length)].id };
  if (CHEST_ALWAYS === "clothing" && what.kind !== "clothing") { const l = unowned(wardrobe.owned); if (l.length) what = { kind: "clothing", piece: l[Math.floor(Math.random() * l.length)].id }; }
  if (CHEST_ALWAYS === "plush" && !C.big) { const l = plushLeft(wardrobe.plush); if (l.length) what = { kind: "plush", plush: l[Math.floor(Math.random() * l.length)].id }; }
  if (what.kind === "plush") {
    // A plushie not owned yet (rare, plushie.js): its name, and whose favorite it is; it sits by
    // that hero on the start scene from now on.
    const p = plushById[what.plush];
    addPlush(wardrobe, p.id); saveWardrobe(); checkAchievements(); // all ten (Snuggle Squad)
    say("p", plushName(p.id)); say("p", plushFavLine(p.id));
    C.lootMsg = `<b class="loot-name">${esc(p.name)}</b>${plushWhose(p.id)}`;
    return `<div class="loot-plush">${plushSvg(p.id)}</div>`;
  }
  if (what.kind === "clothing") {
    // A piece not owned yet, into the bag; shown on the captain, with Put it on beside Next.
    const p = clothesById[what.piece];
    addPiece(wardrobe, p.id); saveWardrobe(); checkAchievements(); // every piece (Laundry Day)
    say("p", clothingName(p.id));
    C.piece = hasCaptain() ? p.id : null;
    C.lootMsg = `<b class="loot-name">${esc(p.name)}</b>${hasCaptain() ? "Put it on?" : "It's in your 👕 wardrobe."}`;
    if (hasCaptain()) say("p", SHOP.putOn);
    const preview = hasCaptain() ? heroSvg(HEROES[team.captain], { color: team.color, wear: Object.assign({}, dressOf(team.captain), { [p.spot]: p.id }) }) : pieceSvg(p.id);
    return `<div class="loot-cloth">${preview}</div>`;
  }
  // A big chest's two items.
  if (what.kind === "items") {
    what.items.forEach((id) => { gain(inv, id); say("p", itemName(id)); if (once("found:" + id)) say("p", itemWhat(id)); });
    saveItems();
    C.lootMsg = `<b class="loot-name">${what.items.map((id) => esc(itemOf(id).name)).join(" and ")}</b>They're in your 🎒 items.`;
    return `<div class="loot-item two">${what.items.map((id) => `<span class="ico" aria-hidden="true">${itemIcon(id)}</span>`).join("")}</div>`;
  }
  if (what.kind === "item") {
    const it = itemOf(what.item);
    gain(inv, it.id);
    saveItems();
    say("p", itemName(it.id));
    if (once("found:" + it.id)) say("p", itemWhat(it.id));
    C.lootMsg = `<b class="loot-name">${esc(it.name)}</b>It's in your 🎒 items.`;
    return `<div class="loot-item"><span class="ico" aria-hidden="true">${itemIcon(it.id)}</span></div>`;
  }
  const c = moneyFor(wing().id, C.boss, Math.random, C.big), f = fewest(c);
  wallet += c; saveWallet();
  checkAchievements(); // a whole dollar in the purse (Piggy Bank)
  sfx.coins(f.q + f.d + f.n + f.p);
  say("p", moneyLine(c));
  C.lootMsg = `<b class="loot-amt">+${c}¢</b>Into your purse!`;
  return `<div class="loot-coins">${coinsSvg({ q: f.q, d: f.d, n: f.n, p: f.p })}</div>`;
}

/* ---------- the purse and the items (DESIGN.md §6.3) ----------
   On the start screen (and the pause screen): the purse, the wallet always as coins (the fewest
   of each, $1 bills past a dollar), and 🎒 Items, where the 3 quick-use slots are set. */
// Money comes once the player has met it: a coin problem answered right (Trollar's find-the-coin
// and each coin in the Cellar, counting coins in the Mines), a grade past kindergarten (1st grade
// learns coin values), or coins already in the purse. Until then a kindergartner's chests hold
// items and clothing, and the purse, the shop and Trollar's stall don't show.
// Trollar's shop (its button and his stall) shows only while there's money in the purse: with
// none, there's nothing to buy with.
const shopOK = () => wallet > 0;
function moneyOK() {
  if (wallet > 0 || (st.grade != null && st.grade >= 1)) return true;
  return Object.keys(recs).some((k) => k[0] === "¢" && recs[k] && recs[k].c > 0);
}
// Bills come in 2nd grade (counting dollar bills and coins), or for a younger player who has
// answered a dollar problem ($ keys) right. Before that the purse, the shop's coins and change are
// coins only (loot.js setBills).
function billsOK() {
  if (st.grade != null && st.grade >= 2) return true;
  return Object.keys(recs).some((k) => k[0] === "$" && recs[k] && recs[k].c > 0);
}
function lootRowHTML() {
  setBills(billsOK());
  const money = moneyOK();
  return `<div class="loot-row${money ? "" : " no-money"}">
    ${money ? `<button type="button" class="small purse-btn" id="openPurse" aria-label="Your purse">${purseSvg()}<span class="wmini">${walletMini(wallet) || "<small>Empty</small>"}</span></button>` : ""}
    <button type="button" class="small items-btn" id="openItems" aria-label="Items"><span aria-hidden="true">🎒</span><span class="imini">${inv.slots.map((id) => `<i>${id ? itemIcon(id) : ""}</i>`).join("")}</span></button>
    ${shopOK() ? `<button type="button" class="small shop-btn" id="openShop" aria-label="Trollar's shop"><span class="shop-mini" aria-hidden="true">${STALL}</span></button>` : ""}
  </div>`;
}

/* ---------- the wardrobe (DESIGN.md §6.3, loot.js) ----------
   The captain, big and dressed, over three rows (head, face, neck), each the pieces owned for that
   spot and "none". Tapping one puts it on the captain at once, and the voice says its name. Only
   the captain is dressed here; a hero keeps their outfit after they stop being captain. From the
   start screen (👕 by the hero) and the pause screen; mid-run it shows on the hearts row at once.
   back: where Done goes (the start screen, the pause screen, or the shop). */
const SPOT_LABEL = { head: "🎩 Head", face: "👓 Face", neck: "🎀 Neck" };
function wardrobeCard(back, quiet) {
  if (!G.paused) G.onMenu = false;
  const d = team.captain, on = dressOf(d), any = wardrobe.owned.length > 0;
  const rows = SPOTS.map((sp) => {
    const list = ownedFor(wardrobe, sp);
    const none = `<button type="button" class="wpiece none${on[sp] ? "" : " on"}" data-spot="${sp}" aria-pressed="${!on[sp]}" aria-label="No ${sp} piece"><span aria-hidden="true">∅</span></button>`;
    return `<div class="wrow"><span class="wspot">${SPOT_LABEL[sp]}</span><div class="wpieces">${none}${list.map((p) =>
      `<button type="button" class="wpiece${on[sp] === p.id ? " on" : ""}" data-id="${p.id}" aria-pressed="${on[sp] === p.id}" aria-label="${esc(p.name)}">${pieceSvg(p.id)}</button>`).join("")}</div></div>`;
  }).join("");
  show(`<div class="cardhead"><h2>👕 Wardrobe</h2></div>
  <div class="wardrobe">
    <div class="wcap">${hasCaptain() ? heroArt(d) : ""}<b>${hasCaptain() ? esc(HEROES[d].n) : ""}</b></div>
    ${any ? `<div class="wrows">${rows}</div>` : `<p class="wempty">No clothes yet. Open chests or visit Trollar's shop!</p>`}
  </div>
  <div class="btns"><button class="big" id="wardDone">Done</button></div>`, G.paused ? "float" : "page");
  const redraw = () => { const top = $("ov").scrollTop; wardrobeCard(back, true); $("ov").scrollTop = top; };
  $("card").querySelectorAll(".wpiece").forEach((b) => b.onclick = () => {
    const id = b.dataset.id || null;
    if (!putOn(wardrobe, d, id, b.dataset.spot)) return;
    saveWardrobe(); sfx.tick();
    if (id) say("p", clothingName(id), true);
    captainUI(); whoUI();
    if (sceneOn()) drawScene();
    redraw();
  });
  $("wardDone").onclick = () => (back ? back() : G.paused ? pause() : menu());
  if (quiet) return;
  if (!any) say("p", SHOP.wardrobeEmpty, true);
  else if (once("wardrobe", 2)) say("p", SHOP.wardrobeHow, true);
}

/* ---------- Trollar's shop (DESIGN.md §6.3, shop.js) ----------
   From the start screen only (the stall in the scene, or 🏪 by the purse), never mid-run. It sells
   the four items, always, and a handful of clothing the player doesn't own (new after each run).
   Tapping a thing says its price; then paying is the math: the purse's coins (the wallet as the
   fewest bills and coins) are tapped onto the counter one at a time, and tapped back off, until
   there's enough, and Buy lights up. The game never pays. Too much: Trollar gives change, as the
   fewest coins, back into the purse. Can't afford it: Trollar says so, with no counter. */
const thingName = (t) => (t.kind === "item" ? itemOf(t.id).name : t.kind === "plush" ? plushById[t.id].name + " plushie" : clothesById[t.id].name);
const thingArt = (t) => (t.kind === "item" ? `<span class="ico" aria-hidden="true">${itemIcon(t.id)}</span>` : t.kind === "plush" ? plushSvg(t.id, { label: false }) : pieceSvg(t.id));
// Whose favorite a plushie is, as written under it: "Chef Eight's favorite!"
const plushWhose = (id) => `${esc(HEROES[heroOfPlush(id)].n)}'s favorite!`;
// One coin (or a $1 bill) as art.
const tokenArt = (k) => (k === "b" ? billSvg() : coinsSvg([{ k }]));
// The coins as a row of single tokens, biggest first: [{ k, i }] for each one.
const tokensOf = (c) => TOKENS.flatMap((t) => Array.from({ length: c[t.k] || 0 }, (_, i) => ({ k: t.k, i })));
function shopRestock() { shop.stock = restock(wardrobe.owned, Math.random, shop.stock, wardrobe.plush); saveShop(); }
function shopCard(view) {
  setBills(billsOK());
  G.onMenu = false;
  // A stock saved before plushies (or none yet) gets a fresh handful.
  if ((!shop.stock.length && unowned(wardrobe.owned).length) || (!shop.stock.some((id) => plushById[id]) && plushLeft(wardrobe.plush).length)) shopRestock();
  const k = kPrices(st.grade), S = G.shopping = G.shopping || {};
  S.purse = purseFor(wallet, S.purse); // this visit's coins (shop.js purseFor)
  const troll = MON.find((m) => m.n === "Trollar");
  const head = (msg) => `<div class="cardhead"><h2>Trollar's shop</h2></div>
  <div class="shop-top"><div class="shop-troll">${svg(troll)}</div><p class="bubble" id="shopSays">${msg}</p></div>`;
  // Leaving the shop after buying something syncs a linked player soon: a purchase is made on the
  // start screen, so it used to wait for the end of the next run to reach the other devices.
  const back = () => { const bought = !!(G.shopping && G.shopping.bought); G.shopping = null; menu(); if (bought) syncSoon(); };
  if (!view || view === "stock") {
    const sale = forSale(shop, wardrobe.owned, wardrobe.plush);
    const tiles = sale.map((t, i) => {
      const c = priceOf(t, k), have = t.kind === "item" ? countOf(inv, t.id) : 0;
      return `<button type="button" class="stile${t.kind === "clothing" ? " cloth" : t.kind === "plush" ? " plush" : ""}${wallet < c ? " dear" : ""}" data-i="${i}" aria-label="${esc(thingName(t))}, ${c} cents">
        <span class="sart">${thingArt(t)}${have ? `<b class="shave">${have}</b>` : ""}</span>${priceTag(c)}</button>`;
    }).join("");
    const noClothes = !unowned(wardrobe.owned).length, first = !S.greeted && once("shopHello");
    show(`${head(S.greeted ? "What will it be?" : first ? "Welcome to my shop!" : "Hello again!")}
    <div class="sgrid">${tiles}</div>
    ${noClothes ? `<p class="snote">You have all my clothes!</p>` : ""}
    <div class="shop-wallet">${purseSvg()}<div class="scoins">${tokensOf(S.purse).map((x) => `<span class="stoken">${tokenArt(x.k)}</span>`).join("") || "<small>Empty</small>"}</div><b class="stotal">${moneyAmt(wallet, billsOn())}</b></div>
    <div class="btns"><button class="big" id="shopDone">Done</button></div>`, "page shop");
    if (!S.greeted) {
      S.greeted = true;
      if (first) say("p", SHOP.hello, true); else say("p", SHOP.hi, true);
      if (once("shopPick", 2)) say("p", SHOP.pick);
      if (noClothes && once("allClothes")) say("p", SHOP.allClothes);
    }
    $("card").querySelectorAll(".stile").forEach((b) => b.onclick = () => {
      const t = sale[Number(b.dataset.i)], c = priceOf(t, k);
      sfx.tick();
      if (t.kind === "plush") { say("p", plushName(t.id), true); say("p", priceLine(t, c)); } else say("p", priceLine(t, c), true);
      Object.assign(S, { thing: t, price: c, n: 1, counter: emptyCounter(), paid: null });
      if (!canAfford(wallet, c)) { say("p", SHOP.need); return shopCard("need"); }
      // An item: how many first (1 to MANY); clothing is one each, straight to paying.
      if (manyOK(t)) { if (once("shopMany", 3)) say("p", SHOP.howMany); return shopCard("many"); }
      if (once("shopHow", 3)) say("p", SHOP.how);
      shopCard("pay");
    });
    $("shopDone").onclick = back;
    return;
  }
  const t = S.thing, c = S.price, n = howMany(S.n, t), due = c * n;
  // The total as math, written for the grade (shop.js sumText): repeated addition, or × from 3rd
  // grade; in dollars once bills are shown.
  const dollars = billsOn(), math = (m) => {
    const s = sumText(c, m, { times: timesOK(st.grade), dollars });
    const left = s.times ? `<span>${esc(s.times)}</span>` : s.terms.map((x) => `<span>${x}</span>`).join("<i>+</i>");
    return `<p class="smath" aria-label="${esc(s.text)}">${left}<span class="eq">= <b>${esc(s.total)}</b></span></p>`;
  };
  const many = n > 1 ? `<b class="smult">×${n}</b>` : "";
  const thing = `<div class="sthing${n > 1 ? " many" : ""}"><span class="sart lg">${thingArt(t)}${many}</span><span class="sname"><b>${esc(thingName(t))}</b>${n > 1 ? math(n) : priceTag(c)}</span></div>`;
  const toShop = () => { S.thing = null; shopCard("stock"); };
  // The purse, its coins and its total: shown while choosing how many (so the count can be
  // checked against it) and when there isn't enough.
  const purseRow = () => `<div class="spurse"><span class="slabel">${purseSvg()}Your purse</span><div class="scoins">${tokensOf(S.purse).map((x) => `<span class="stoken">${tokenArt(x.k)}</span>`).join("") || "<small>Empty</small>"}</div><b class="stotal">${moneyAmt(wallet, billsOn())}</b></div>`;
  if (view === "many") {
    // How many: big 1 to MANY buttons, the item drawn that many times, and the total as math.
    // A count the purse can't pay for stays picked (the math shows why), with Pay off.
    const most = mostFor(wallet, c, t), ok = n <= most;
    const nums = Array.from({ length: MANY }, (_, i) => i + 1).map((m) =>
      `<button type="button" class="snum${m === n ? " on" : ""}${m > most ? " dear" : ""}" data-n="${m}" aria-pressed="${m === n}" aria-label="${m}">${m}</button>`).join("");
    show(`${head(ok ? "How many?" : `You have enough coins for ${most}.`)}
    <div class="sthing"><span class="sart lg">${thingArt(t)}</span><span class="sname"><b>${esc(thingName(t))}</b>${priceTag(c)}</span></div>
    <div class="snums" role="group" aria-label="How many">${nums}</div>
    <div class="scopies n${n}" aria-hidden="true">${Array.from({ length: n }, () => `<span class="scopy"><span class="sart">${thingArt(t)}</span>${k ? priceTag(c) : ""}</span>`).join("")}</div>
    <div class="smathbox${ok ? "" : " short"}">${math(n)}</div>
    ${purseRow()}
    <div class="btns"><button class="big alt" id="shopBack">Back</button><button class="big buy" id="shopPay" ${ok ? "" : "disabled"}>Pay</button></div>`, "page shop");
    $("card").querySelectorAll(".snum").forEach((b) => b.onclick = () => {
      const m = Number(b.dataset.n);
      S.n = m; sfx.tick();
      if (m > most) say("p", affordLine(most), true); else say("p", manyLine(t, m, c, dollars), true);
      shopCard("many");
    });
    $("shopBack").onclick = toShop;
    $("shopPay").onclick = () => {
      if (!ok) return;
      S.counter = emptyCounter();
      if (once("shopHow", 3)) say("p", SHOP.how, true);
      shopCard("pay");
    };
    return;
  }
  if (view === "need") {
    show(`${head("You need more coins. Open chests to find some!")}${thing}
    ${purseRow()}
    <div class="btns"><button class="big" id="shopBack">Back</button></div>`, "page shop");
    $("shopBack").onclick = toShop;
    return;
  }
  if (view === "pay") {
    // The counter works against the total (price × how many).
    const on = counterTotal(S.counter), ok = enough(S.counter, due), rest = purseLeft(S.purse, S.counter);
    // The purse as stacks, one per kind, biggest first: tap one to put a coin down.
    const stacks = TOKENS.filter((x) => rest[x.k] > 0 || S.purse[x.k] > 0).map((x) =>
      `<button type="button" class="stack${rest[x.k] ? "" : " gone"}" data-k="${x.k}" ${rest[x.k] ? "" : "disabled"} aria-label="Put down ${x.k === "b" ? "a dollar" : "a " + coinOf(x.k).name}, ${rest[x.k]} left">${tokenArt(x.k)}<b>${rest[x.k] > 1 ? "×" + rest[x.k] : ""}</b></button>`).join("");
    const counter = tokensOf(S.counter).map((x) => `<button type="button" class="ctoken" data-k="${x.k}" aria-label="Take back ${x.k === "b" ? "the dollar" : "a " + coinOf(x.k).name}">${tokenArt(x.k)}</button>`).join("");
    show(`${head(ok ? "That's enough! Tap Buy!" : "Tap coins to pay me!")}${thing}
    <div class="counter${ok ? " ok" : ""}"><div class="ccoins">${counter || '<span class="chint">Tap your coins</span>'}</div><p class="ctotal">You put down <b>${moneyAmt(on, dollars)}</b></p></div>
    <div class="spurse"><span class="slabel">${purseSvg()}Your purse</span><div class="stacks">${stacks}</div></div>
    <div class="btns"><button class="big alt" id="shopBack">Back</button><button class="big buy" id="shopBuy" ${ok ? "" : "disabled"}>Buy</button></div>`, "page shop");
    $("card").querySelectorAll(".stack:not([disabled])").forEach((b) => b.onclick = () => {
      if (!putDown(S.purse, S.counter, b.dataset.k, due)) { if (enough(S.counter, due)) say("p", SHOP.enough, true); return; }
      sfx.coins(1);
      if (enough(S.counter, due)) say("p", SHOP.enough, true);
      shopCard("pay");
    });
    $("card").querySelectorAll(".ctoken").forEach((b) => b.onclick = () => { if (takeBack(S.counter, b.dataset.k)) { sfx.tick(); shopCard("pay"); } });
    // Back: an item to how many (the coins down go back in the purse), clothing to the shop.
    $("shopBack").onclick = () => (manyOK(t) ? (S.counter = emptyCounter(), shopCard("many")) : toShop());
    $("shopBuy").onclick = () => {
      const r = payMany(S.purse, S.counter, c, n, t);
      if (!r.ok) return; // never pays for you
      wallet = r.wallet; S.purse = r.purse; saveWallet();
      if (t.kind === "item") { gain(inv, t.id, r.n); saveItems(); } else if (t.kind === "plush") { addPlush(wardrobe, t.id); saveWardrobe(); checkAchievements(); } else { addPiece(wardrobe, t.id); saveWardrobe(); checkAchievements(); }
      S.paid = r; S.bought = true;
      sfx.chestOpen();
      if (r.exact) { say("p", SHOP.exact, true); surprise("surprise:exact"); } else say("p", changeLine(r.change), true);
      say("p", SHOP.thanks);
      if (t.kind === "item") { if (r.n > 1) say("p", SHOP.inItemsMany); else say("p", SHOP.inItems); } else if (t.kind === "plush") say("p", plushFavLine(t.id)); else if (hasCaptain()) say("p", SHOP.putOn);
      shopCard("bought");
    };
    return;
  }
  // Bought: the change going back into the purse (or "Exact change!"), then where it went.
  const r = S.paid, change = r.exact ? `<p class="exact">⭐ Exact change! ⭐</p>`
    : `<div class="change"><span class="slabel">Here's ${r.change}¢ back!</span><div class="ccoins">${tokensOf(r.changeCoins).map((x, i) => `<span class="ctoken back" style="--i:${i}">${tokenArt(x.k)}</span>`).join("")}</div></div>`;
  const cloth = t.kind === "clothing" && hasCaptain();
  show(`${head("Thank you! Come again!")}${thing.replace('class="sthing', 'class="sthing got')}
  ${change}
  <div class="spurse"><span class="slabel">${purseSvg()}Your purse</span><div class="scoins">${tokensOf(S.purse).map((x) => `<span class="stoken">${tokenArt(x.k)}</span>`).join("") || "<small>Empty</small>"}</div><b class="stotal">${moneyAmt(wallet, billsOn())}</b></div>
  <p class="snote">${t.kind === "item" ? (r.n > 1 ? "They're in your 🎒 items." : "It's in your 🎒 items.") : t.kind === "plush" ? plushWhose(t.id) : cloth ? "Put it on?" : "It's in your 👕 wardrobe."}</p>
  <div class="btns">${cloth ? `<button class="big alt" id="shopBack">Not now</button><button class="big" id="shopWear">👕 Put it on</button>` : `<button class="big" id="shopBack">Back to the shop</button>`}</div>`, "page shop");
  $("shopBack").onclick = toShop;
  if ($("shopWear")) $("shopWear").onclick = () => {
    putOn(wardrobe, team.captain, t.id); saveWardrobe(); captainUI(); whoUI();
    say("p", clothingName(t.id), true);
    wardrobeCard(toShop, true);
  };
}
// fromPause: Back returns to the pause screen; otherwise to the start screen.
function purseCard(fromPause) {
  setBills(billsOK());
  if (!fromPause) G.onMenu = false;
  const dollars = Math.floor(wallet / 100), cents = wallet % 100;
  const total = wallet >= 100 ? `$${dollars}.${String(cents).padStart(2, "0")}` : `${wallet}¢`;
  show(`<div class="cardhead"><h2>Your purse</h2></div>
  <div class="purse-card">${purseSvg()}
    ${wallet ? `<div class="wallet">${walletSvg(wallet)}</div><p class="wtotal">${total}</p>` : "<p>Your purse is empty. Open chests to find coins!</p>"}</div>
  <div class="btns"><button class="big" id="purseBack">Back</button></div>`, fromPause ? "float" : "page");
  if (wallet) say("p", purseLine(wallet), true); else say("p", LOOT.purseEmpty, true);
  $("purseBack").onclick = () => (fromPause ? pause() : menu());
}
// fromSlot: opened by tapping an empty slot mid-fight, so Done goes back to the fight, not the pause screen.
function itemsCard(fromPause, quiet, fromSlot) {
  if (!fromPause) G.onMenu = false;
  const slots = inv.slots.map((id, k) => id
    ? `<button type="button" class="islot" data-k="${k}" aria-label="Slot ${k + 1}: ${esc(itemOf(id).name)}. Tap to take it out."><span class="ico" aria-hidden="true">${itemIcon(id)}</span></button>`
    : `<button type="button" class="islot empty" data-k="${k}" aria-label="Slot ${k + 1}: empty" disabled></button>`).join("");
  const grid = ITEMS.map((it) => {
    const n = countOf(inv, it.id);
    return `<button type="button" class="iitem${n ? "" : " none"}" data-id="${it.id}" aria-label="${esc(it.name)}, ${n}"><span class="ico" aria-hidden="true">${itemIcon(it.id)}</span><b class="n">${n}</b><small>${esc(it.name)}</small></button>`;
  }).join("");
  show(`<div class="cardhead"><h2>🎒 Items</h2></div>
  <div class="grp"><span>Quick-use slots</span><div class="islots">${slots}</div></div>
  <div class="grp"><span>Your items</span><div class="igrid">${grid}</div></div>
  <div class="btns"><button class="big" id="itemsDone">${fromSlot ? "Keep fighting" : "Done"}</button></div>`, fromPause ? "float" : "page");
  const redraw = () => { const top = $("ov").scrollTop; itemsCard(fromPause, true, fromSlot); $("ov").scrollTop = top; };
  // Mid-run (from the pause screen) a slot set fills right away from the inventory.
  const changed = () => saveItems(); // a slot set from the pause screen is there to tap when the fight resumes
  $("card").querySelectorAll(".iitem").forEach((b) => b.onclick = () => {
    const id = b.dataset.id;
    say("p", itemName(id), true); say("p", itemWhat(id));
    const k = putInSlot(inv, id);
    if (k < 0) return;
    sfx.tick(); changed(k);
    if (once("itemsClear")) say("p", LOOT.itemsClear);
    redraw();
  });
  $("card").querySelectorAll(".islot:not(.empty)").forEach((b) => b.onclick = () => { const k = Number(b.dataset.k); clearSlot(inv, k); sfx.tick(); changed(k); redraw(); });
  $("itemsDone").onclick = () => (fromSlot ? resume() : fromPause ? pause() : menu());
  if (!quiet) {
    if (!ITEMS.some((i) => countOf(inv, i.id))) say("p", LOOT.itemsEmpty, true);
    else if (once("itemsHow", 3)) say("p", LOOT.itemsHow, true);
  }
}

/* ---------- pausing ----------
   ⏸ by the hearts (or Escape) pauses mid-problem: Keep fighting, the Numbernomicon,
   Achievements (the 🏆 sheet: looking only, its Back returns here), Items, Wardrobe, Settings,
   the purse, or Exit to the start screen (a second tap confirms, since it ends the run). */
// auto: the app was left mid-fight (autoPause): the same pause, without its line said to nobody.
function pause(auto) {
  setBills(billsOK());
  const justPaused = !G.paused; // not coming back from Settings or the book
  if (justPaused) {
    if (!G.running || G.busy || G.next) return;
    G.paused = { at: performance.now() };
    saveRun("problem"); // with the answer time so far
    musicNow(MUSIC_PAUSE_FADE);
    $("scratch").hidden = true; $("tenPad").hidden = true; // the scratch pad waits, strokes (or counters) and all, for Keep fighting
  }
  stopSpeech();
  if (justPaused && !(auto === true && document.hidden) && once("pause", 3)) say("p", PHRASE.paused);
  show(`<h2>Paused</h2>
  <p class="pause-where"><strong>${esc(wing().name)}</strong> · Depth ${G.depth}<br>Floor ${G.floor + 1} of ${G.floors.length}: <strong>${esc(G.floors[G.floor].n)}</strong></p>
  <div class="pause-btns"><button class="small" type="button" id="pBook">📖 Number&shy;nomicon</button><button class="small" type="button" id="pTrophies">🏆 Achievements</button><button class="small" type="button" id="pItems">🎒 Items</button><button class="small" type="button" id="pWardrobe">👕 Wardrobe</button><button class="small${moneyOK() ? "" : " pwide"}" type="button" id="pSettings">⚙ Settings</button>${moneyOK() ? `<button class="small purse-btn" type="button" id="pPurse" aria-label="Your purse">${purseSvg()}<span class="wmini">${walletMini(wallet)}</span></button>` : ""}<button class="small danger" type="button" id="pExit">Exit the dungeon</button></div>
  <p class="pause-ver" aria-label="Version ${esc(BUILD)}">v ${esc(BUILD)}</p>
  <div class="btns"><button class="big" id="resume">Keep fighting</button></div>`, "float");
  $("resume").onclick = () => { if (!docked()) resume(); };
  $("pBook").onclick = bookPage;
  $("pTrophies").onclick = trophyPage; // the 🏆 sheet; its Back comes back here
  $("pItems").onclick = () => itemsCard(true);
  if ($("pPurse")) $("pPurse").onclick = () => purseCard(true);
  $("pWardrobe").onclick = () => wardrobeCard();
  $("pSettings").onclick = () => settings(true);
  $("pExit").onclick = () => {
    const b = $("pExit");
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Exit? This run ends"; say("p", PHRASE.exitSure, true); return; }
    // The run's place goes to the player's linked devices, to keep going there (shareRun). Past the
    // first floor it's kept here too, an extra: "Keep going?" on the start screen until another run
    // starts. Armed items go back in the bag now, so neither copy keeps any.
    const snap = G.floors && G.cur ? runSnap("problem") : null;
    G.paused = null; G.running = false; clearRun(); record(); refundArmed(); musicNow(); scratchClose(true);
    if (snap) {
      snap.fx = {};
      if (snap.floor > 0) try { store.player(PID).set("run", snap); } catch (e) { /* not kept */ }
      shareRun(snap); syncSoon();
    }
    newRun(); loadMonster(0, true);
    menu();
  };
}
// Back to the same problem. The pause doesn't count toward the answer time.
function resume() {
  const p = G.paused; if (!p) return;
  G.paused = null; hide(); G.busy = false;
  G.t0 += performance.now() - p.at;
  musicNow();
  slotsUI(); // slots set from the pause screen's 🎒 Items
  if (scratch.open) { scratchEl().hidden = false; if (scratch.mode === "frames") { fitFrames(); paintFrames(); } else paintScratch(); }
  // The dot flash's dots waited through the pause: their whole look again.
  if (G.flash && G.flash.held) { G.flash.held = false; flashHide(G.cur); }
}
/* ---------- background music: the jukebox ----------
   The player's pick in Settings → Game → Music (st.music: "off", the default, or a style of
   music2.js: Toy box, Adventure march, Chiptune lite), in the stratum's version of that style, on
   the one Web Audio context (sfx.audioContext). Each depth has its own tune (tuneSeed: the stratum
   and the depth), so Go deeper changes it and a depth always sounds the same. Only while a run is
   being played: not during the descent (it starts once the room shows), on the start screen, a
   pause (⏸, or Settings and the book from it: it fades out), the end card, or with the page
   hidden. musicNow() works out whether it should be playing and starts or stops it to match; it's
   called wherever that can change, and once a second besides, as a safety net. It fades in, a
   stop fades out, and it ducks under every spoken line (speech.js onTalk) and for a whole Hero
   Moment. Apart from the sound effects' switch. */
let music = null, musicCtx = null, momentDuck = false;
const MUSIC_FADE_IN = 3000, MUSIC_FADE_OUT = 1200, MUSIC_PAUSE_FADE = 500;
// Music is switched off for now (2026-11-28, the user): no picker in Settings and nothing plays,
// whatever a player picked; their pick stays saved for when it comes back. true brings it back.
const MUSIC_OFFERED = false;
const musicStyle = () => (MUSIC_OFFERED && st ? musicChoice(st.music) : "off");
function musicWanted() {
  return !!(st && musicStyle() !== "off" && G.running && !G.paused && !G.onMenu && !document.hidden && !descending() && !preview);
}
function musicNow(fadeMs) {
  const ctx = sfx.audioContext(), want = musicWanted() && ctx && ctx.state !== "closed";
  const style = musicStyle(), id = musicId(), seed = tuneSeed(id, G.depth);
  // Playing on a context that's gone (sfx remade it), or another style, stratum or depth's tune:
  // let it go at once.
  if (music && (musicCtx !== ctx || music.style !== style || music.id !== id || music.seed !== seed)) stopMusic(0);
  if (!want) { if (music) stopMusic(fadeMs == null ? MUSIC_FADE_OUT : fadeMs); return; }
  if (music) return;
  try {
    music = startMusic(ctx, style, id, ctx.destination, { seed, level: MUSIC_LEVEL, fadeIn: MUSIC_FADE_IN, sprinkles: true });
    musicCtx = ctx;
    if (isTalking() || momentDuck) music.duck(true);
  } catch (e) { music = null; musicCtx = null; }
}
function stopMusic(fadeMs) {
  const m = music;
  music = null; musicCtx = null;
  if (m) { try { m.stop(fadeMs); } catch (e) { /* its context is closed: nothing left to hear */ } }
}
function duckMusic() {
  for (const m of [music, preview]) if (m) { try { m.duck(isTalking() || momentDuck); } catch (e) { /* closed */ } }
}
onTalk(duckMusic);
// A new context (the first tap, or sfx remade a silent one): the music moves onto it.
sfx.onContext(() => { stopPreview(0); musicNow(); });
setInterval(() => musicNow(), 1000);
// Settings' preview: a style tapped there plays a few seconds of this stratum's version (this
// depth's tune, from where the tune comes in), then fades. Off, leaving Settings or hiding the app
// stops it; another style plays that one instead.
let preview = null, previewTimer = 0;
function playPreview(style) {
  stopPreview(200);
  const ctx = sfx.audioContext();
  if (!ctx || ctx.state === "closed" || musicChoice(style) === "off") return;
  stopMusic(200);
  try {
    const id = musicId();
    preview = startMusic(ctx, style, id, ctx.destination, { seed: tuneSeed(id, G.depth || 1), level: MUSIC_LEVEL, fadeIn: 250, from: introSeconds(style, id), sprinkles: true });
    if (isTalking()) preview.duck(true);
  } catch (e) { preview = null; return; }
  previewTimer = setTimeout(() => stopPreview(), PREVIEW_MS);
  musicPickUI();
}
// The stratum's music: the Parenthesis Pyramid has none of its own yet, so it plays the Forge's.
function musicId() { const id = wing().id; return MUSIC_IDS.includes(id) ? id : "forge"; }
function stopPreview(fadeMs) {
  clearTimeout(previewTimer);
  const p = preview;
  preview = null;
  if (p) { try { p.stop(fadeMs == null ? 900 : fadeMs); } catch (e) { /* closed */ } }
  musicPickUI();
}
document.addEventListener("visibilitychange", () => { if (document.hidden) stopPreview(0); });
// For ?debug's sumgeonState and the Sound check.
const musicLine = () => {
  const m = musicState();
  return `Music: ${m.style === "off" ? "off" : m.playing ? `${m.style}, playing (${m.id}, tune ${m.seed}${m.ducked ? ", ducked" : ""})` : `${m.style}, not playing (only in a fight)`}`;
};
const musicState = () => ({ style: musicStyle(), playing: !!music, id: music ? music.id : null, seed: music ? music.seed : null, ducked: isTalking() || momentDuck, preview: preview ? preview.style : null });

/* ---------- leaving the app mid-run ----------
   The page hidden (another app, the Home Screen, the phone locked) mid-fight pauses it as ⏸ does,
   so coming back shows the pause card and Keep fighting picks up the same problem with its time.
   Mid-attack or mid-Hero-Moment it can't pause yet: it pauses as the next problem comes up
   (G.pauseWanted). A card (a floor cleared, the Oops card) is already a stopping place. Nothing
   else runs meanwhile: the roar, the hint's nudge and the dot flash wait for the pause to end. */
function autoPause() {
  settle();
  // Mid-descent: it ends now (the run starts under it) and pauses at its first problem.
  if (descending()) { skipDescent(); G.pauseWanted = true; return; }
  stopMusic(0); // hidden: nothing to hear, and iOS may stop the context under it
  if (!G.running) return;
  stopSpeech();
  if (G.paused) { saveRun(G.stage || "problem"); return; }
  if (!$("ov").hidden) return;
  if (G.busy || G.next) { G.pauseWanted = true; return; }
  pause(true);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) autoPause(); else comeBack(); });
addEventListener("pagehide", autoPause);
addEventListener("pageshow", (e) => { if (e.persisted) comeBack(); });
// Every animation that ends (an entrance, a card opening, a hit, the start card falling away) is
// brought to its end, so nothing is caught half-drawn: iOS freezes them in the background, and an
// iPad came back from the background to a dimmed screen with the monster, the pad and the hearts
// missing. Looping ones (the bob, the stars' twinkle, the 💡 nudge) are left alone.
function settle() {
  try {
    document.getAnimations().forEach((a) => {
      const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
      if (t && isFinite(t.endTime) && a.playState !== "finished") a.finish();
    });
  } catch (e) { /* no Web Animations: nothing to settle */ }
}
// Back in the app: everything settled and drawn again, and a run lands on a clean pause card.
function comeBack() {
  settle();
  if (descending()) return;
  if (G.running) {
    redrawFight();
    if (G.paused) { pause(); return; } // the pause card, drawn fresh
    if ($("ov").hidden && !G.busy && !G.next) { G.pauseWanted = false; pause(true); }
    return;
  }
  // The start screen, drawn fresh (not Settings or the book over it), where it was scrolled to:
  // menu() opens a card at the top, which jumped a scrolled start screen back up on every return.
  if (G.onMenu && !$("ov").hidden && $("go")) {
    const ov = $("ov"), top = ov.scrollTop, inner = $("card").scrollTop;
    menu();
    ov.scrollTop = top; $("card").scrollTop = inner;
  }
}
// The fight's parts as they should be now: the monster, its HP, the hearts, the streak, the
// slots, and the problem and pad.
function redrawFight() {
  const m = G.floors && G.floors[G.floor], el = $("mon");
  // Not while the room waits empty after the descent (start's pause): the run's first monster
  // isn't loaded yet, and drawing one there showed it early, with no nameplate or problem.
  if (!m || $("arena").classList.contains("empty")) return;
  ["hit", "lunge", "roar", "throw", "squawk", "gzroar", "gzstomp", "gzflash"].forEach((c) => el.classList.remove(c));
  if (G.hp > 0 && !el.querySelector("svg")) el.innerHTML = monsterArt(m);
  $("arena").classList.remove("hurt", "shake", "rumble");
  hpUI(); heartsUI(); streakUI(); slotsUI();
  if (G.cur && !G.busy) { probUI(); ansUI(); }
}

/* ---------- picking a run up again after a reload ----------
   iOS can reload a Home Screen app that's been in the background a while, which used to lose the
   run. So the run in progress is saved as it goes (saveRun): when each problem comes up, as an
   answer lands (the next problem, or the monster beaten), when a floor is cleared (the next
   floor), and on pausing or leaving the app (the answer time so far). Per player as "run", never
   synced (merge.js LOCAL_KEYS): it's this device's game in progress. A finished or lost run
   clears it (an exited one past the first floor is kept, for Keep going), and so does starting a
   new one. On the start screen, a run saved in the last
   RUN_KEEP_MS is offered as "Keep going?" (keepGoing), at the problem it was on. Anything in it
   that doesn't fit the game as it is now (an update, a dungeon version change) and it's dropped,
   quietly, with its armed items back in the bag.
   Exit the dungeon shares the run with the player's linked devices ("shared", merge.js
   newerRun): the same snapshot, stamped with the time and this device, its armed items left out
   (they went back in the bag here), then a sync. Another device offers it as "Keep going?" when
   it's newer than its own saved run; this one offers it too, from its own saved copy, when it was
   past the first floor (Exit keeps it as "run", its armed items already back in the bag). Continuing a run
   (either kind) or starting a new one, on any device, leaves a tombstone in its place, so an
   exited run is never continued twice. A run closed without Exit stays this device's own, so a
   kid playing on one device isn't offered their run on another mid-fight. */
const RUN_V = 1, RUN_KEEP_MS = 4 * 3600e3, RUN_STAGES = ["problem", "next", "beaten", "chested", "floor"];
let RUN_KEYS = null; // every fact key the game asks, made when first needed (checkRun)
// A floor's monster by name (a look's own name, a boss's form by its depth), or a cursed digit.
const floorRef = (m) => (m.cursed != null ? { cursed: m.cursed } : m.boss ? { boss: m.n, legend: m.form === "legend" } : { n: m.n });
function floorFrom(ref, w, depth) {
  if (!ref || typeof ref !== "object") return null;
  if (ref.cursed != null) return HEROES[ref.cursed] ? cursedMonster(ref.cursed) : null;
  if (ref.boss) { const b = bossAt(w, depth, !!ref.legend); return b && b.n === ref.boss ? b : null; }
  const n = RENAMED[ref.n] || ref.n; // a run saved before a look was renamed
  return MON.find((x) => x.n === n && !x.boss) || allLooks().find((x) => x.n === n) || null;
}
// stage: "problem" (G.cur being worked on), "next" (answered: a new problem next), "beaten" (the
// monster's HP is gone: its chest and card next), "chested" (its chest has come up: only the card
// next, so a run picked up again never opens the same chest twice) or "floor" (cleared: the next floor). o.hp: the
// HP once the hit that's playing lands.
function saveRun(stage, o = {}) {
  if (!G.running || !G.floors || !PID || G.rift) return; // the rift's one floor isn't kept to come back to
  G.stage = stage;
  const s = runSnap(stage, o);
  try { store.player(PID).set("run", s); } catch (e) { /* not saved: the run still plays */ }
}
// The run as saveRun keeps it (and Exit shares it), as plain JSON.
function runSnap(stage, o = {}) {
  const working = stage === "problem" && G.cur;
  const s = { v: RUN_V, dungeon: DUNGEON_VERSION, at: Date.now(), stage, wing: wing().id, band: st.band, depth: G.depth,
    floors: G.floors.map(floorRef), floor: G.floor, hp: o.hp != null ? o.hp : G.hp, max: G.max, hearts: G.hearts,
    streak: G.streak, solved: G.solved, tries: G.tries, runStars: G.runStars || 0, retry: G.retry, recent: G.recent, recentAns: G.recentAns || [],
    fx: G.fx || {}, exam: G.exam || null, examBand: G.examBand || null, onFloor: G.onFloor || 0, halved: !!G.halved, floorLost: G.floorLost || 0,
    floorStreak: G.floorStreak || 0, floorSlow: !!G.floorSlow, barked: G.barked || {}, charged: !!G.charged, cd: G.cd || null, mr: MR, waitFrom: G.waitFrom || null,
    cur: working ? G.cur : null, hinted: working ? !!G.hinted : false,
    elapsed: working ? Math.max(0, Math.round((G.paused ? G.paused.at : performance.now()) - G.t0)) : 0 };
  return JSON.parse(JSON.stringify(s));
}
function clearRun() { if (PID) store.player(PID).clear("run"); G.stage = null; }
// The run shared with linked devices: s (a snapshot) left with Exit, or none (a tombstone: a run
// continued or a new one started here). Unlinked and with nothing shared, there's nothing to clear.
function shareRun(s) {
  if (!PID || (!s && !linkOf(PID) && !store.player(PID).get("shared", null))) return;
  try { store.player(PID).set("shared", s ? { t: Date.now(), by: ME, s } : { t: Date.now(), by: ME }); } catch (e) { /* not shared */ }
}
// A run exited on another device and synced here: { s, floors, shared }, or null.
function sharedRun() {
  const x = PID ? store.player(PID).get("shared", null) : null;
  if (!x || !x.s || typeof x.t !== "number" || x.by === ME) return null;
  let ok = null;
  try { ok = checkRun(x.s); } catch (e) { ok = null; }
  return ok ? { ...ok, shared: x } : null;
}
// What "Keep going?" offers: this device's saved run, or one exited on another device, the newer.
function keptRun() {
  let mine = savedRun();
  const theirs = sharedRun(), x = PID ? store.player(PID).get("shared", null) : null;
  // A run exited here, then continued (or a new one started) on another device since: its
  // tombstone is newer, so this device's copy is gone too (never continued twice).
  if (mine && x && !x.s && x.by !== ME && typeof x.t === "number" && x.t > mine.s.at) { dropRun(mine.s); mine = null; }
  return theirs && (!mine || theirs.shared.t > mine.s.at) ? theirs : mine;
}
// Dropped: armed items (a Shield never used) go back in the bag, as at a run's end.
function dropRun(s) {
  const fx = s && typeof s === "object" && s.fx && typeof s.fx === "object" ? s.fx : {};
  const back = ["shield", "totem", "magnet"].filter((id) => fx[id]);
  back.forEach((id) => gain(inv, id));
  if (back.length) saveItems();
  clearRun();
}
// The saved run, checked against the game as it is now: { s, floors }, or null (and dropped).
function savedRun() {
  const s = store.player(PID).get("run", null);
  if (!s) return null;
  let ok = null;
  try { ok = checkRun(s); } catch (e) { ok = null; }
  if (!ok) dropRun(s);
  return ok;
}
function checkRun(s) {
  const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi, fin = (n) => typeof n === "number" && isFinite(n);
  if (!s || s.v !== RUN_V || s.dungeon !== DUNGEON_VERSION || !RUN_STAGES.includes(s.stage)) return null;
  if (!fin(s.at) || Date.now() - s.at > RUN_KEEP_MS || s.at > Date.now() + 60e3) return null;
  const w = WINGS.find((x) => x.id === s.wing);
  if (!w || w.band !== s.band || !BANDS[s.band] || !openWings(progress, recs, st.start).includes(w.id)) return null;
  if (!int(s.depth, 1, 999) || !Array.isArray(s.floors) || s.floors.length !== w.floors.length + 1) return null;
  const floors = s.floors.map((r) => floorFrom(r, w, s.depth));
  if (floors.some((m) => !m)) return null;
  const last = floors.length - 1;
  if (!int(s.floor, 0, s.stage === "floor" ? last - 1 : last)) return null;
  if (!int(s.hearts, 1, BANDS[s.band].hearts) || !fin(s.hp) || !fin(s.max) || s.max <= 0 || s.hp > s.max) return null;
  if (s.stage === "beaten" || s.stage === "chested" ? s.hp > 0 : s.stage !== "floor" && s.hp <= 0) return null;
  if (![s.streak, s.solved, s.tries, s.runStars, s.onFloor, s.floorLost, s.floorStreak].every((n) => int(n, 0, 1e6))) return null;
  if (!Array.isArray(s.retry) || !Array.isArray(s.recent) || !s.retry.every((r) => r && typeof r.key === "string" && fin(r.after))) return null;
  if (s.stage === "problem") {
    const c = s.cur;
    if (!c || typeof c !== "object" || typeof c.key !== "string" || typeof c.op !== "string" || (!fin(c.ans) && !c.sym && !c.draw)) return null;
    // A fact this version asks (a key from before an update may be gone or mean something else).
    if (!(RUN_KEYS || (RUN_KEYS = new Set(Object.keys(BANDS).flatMap((b) => pool(b).map((x) => x.key))))).has(c.key)) return null;
    const f = factOf(c.key);
    if (!f || f.key !== c.key) return null;
    if ((c.spell || c.draw) && !canSpell()) return null;
  }
  return { s, floors };
}
// "Keep going?": the run as it was saved, without the descent. The problem it was on comes back
// with its answer time so far; a hint that was open opens again.
function keepGoing(R) {
  const s = R.s;
  if (R.shared) {
    // Another device's run: this device's own saved run gives way (its armed items back in the
    // bag), and the shared one is taken, now, before anyone else can.
    const old = store.player(PID).get("run", null);
    if (old) dropRun(old);
  }
  shareRun(null);
  if (R.shared) syncAll(); // the tombstone goes out as the run starts (the sync starts before it does)
  G.onMenu = false;
  if (st.band !== s.band) { st.band = s.band; saveSettings(); }
  hide(); hideScene(); stopSpeech();
  document.body.dataset.stratum = wing().id; backdropUI(); farIn(); // the backdrop fades in, as start() does
  G.depth = s.depth; G.floors = R.floors;
  diveUI();
  spritesFor(wing(), legendNow());
  document.querySelector(".game").style.setProperty("--murk", Math.min(0.48, 0.08 * (G.depth - 1)).toFixed(2));
  G.shopping = null;
  Object.assign(G, { hearts: s.hearts, streak: s.streak, solved: s.solved, tries: s.tries, running: true, retry: s.retry, recent: s.recent, recentAns: s.recentAns || [],
    next: false, paused: null, runStars: s.runStars, fx: s.fx && typeof s.fx === "object" ? s.fx : {}, chest: null, news: [], pauseWanted: false });
  MR = Object.assign(freshRun(), s.mr && typeof s.mr === "object" ? s.mr : {});
  G.waitFrom = Array.isArray(s.waitFrom) ? s.waitFrom : null;
  if (s.stage === "floor") { loadMonster(s.floor + 1); newProblem(); return; }
  loadMonster(s.floor, true);
  Object.assign(G, { max: s.max, hp: s.hp, onFloor: s.onFloor, halved: s.halved, floorLost: s.floorLost, floorStreak: s.floorStreak, floorSlow: s.floorSlow,
    barked: s.barked && typeof s.barked === "object" ? s.barked : {}, exam: s.exam || null, examBand: s.examBand || null });
  const m = G.floors[G.floor], half = G.halved && G.hp > 0 ? atHalf(m) : null;
  if (half && half.split) $("mon").innerHTML = `<div class="split">${monsterArt(m)}${monsterArt(m)}</div>`;
  if (half && half.unwrap) $("mon").innerHTML = monsterArt(unwrapped(m));
  // A countdown that was on (saved before 2026-11-29: none, so nothing to restore).
  G.cd = countdownFrom(s.cd, half); cdUI();
  if (G.cd && G.cd.kind === "curl") $("mon").classList.add("curled");
  hpUI(); heartsUI(); streakUI(); slotsUI();
  say("m", monsterName(m));
  if (s.stage === "beaten" || s.stage === "chested") { const chested = s.stage === "chested"; G.busy = true; $("mon").className = "mon dead"; setTimeout(() => { if (G.running) cleared(chested); }, 600); return; }
  setMsg("Welcome back! Keep fighting.", "good");
  if (s.stage === "next") { newProblem(); return; }
  G.cur = s.cur; G.charged = s.charged; $("charge").hidden = !G.charged; $("down").hidden = !s.cur.down; $("armor").hidden = !s.cur.armored;
  const sc = s.cur.charge; if (sc && !(sc.up > 0 || sc.down > 0)) delete s.cur.charge; superCharge(false);
  G.spellFails = 0; G.drawFails = 0; G.drawn = null;
  presentProblem(s.cur.key, false, true, s.elapsed);
  if (s.hinted && !$("hintBtn").hidden) openHint(); else if (s.hinted) G.hinted = true;
}
$("pauseBtn").onclick = pause;
// Where ⏸ sits: on phones at the right of the hero-and-hearts row (under the thumb); on iPad and
// desktop (760px and wider) at the top right, beside the floor in the header, where pause
// usually is. The same button moves, so its wiring and focus stay.
{
  const wide = matchMedia("(min-width: 760px)"), btn = $("pauseBtn");
  const place = () => { if (wide.matches) document.querySelector(".top .tools").appendChild(btn); else document.querySelector(".you").appendChild(btn); };
  place();
  wide.addEventListener ? wide.addEventListener("change", place) : wide.addListener(place);
}

/* ---------- the menu: players and settings ---------- */
function openMenu() {
  G.busy = true;
  stopSpeech();
  menu();
}
function chip(type, name, value, checked, label, id) {
  return `<label class="chip"><input type="${type}" name="${name}" value="${value}"${id ? ` id="${id}"` : ""} ${checked ? "checked" : ""}><span>${label}</span></label>`;
}
// Settings → Players: one card per player, with their hero, name and grade. Tap a card to play
// as them (the one playing has a gold outline and a ✓). ✎ opens a card to rename it, set the
// grade (the current player's; another player is asked theirs when they first play), or remove it
// (a second tap confirms; never the one playing). "+ Add player" adds a card and opens it.
let editId = null;
function playersHTML() {
  const list = store.profiles();
  const cards = list.map((p, i) => {
    const me = p.id === PID, open = editId === p.id;
    const g = me ? st.grade : store.settings(p.id).grade;
    const h = me ? team : (store.player(p.id).get("heroes", null) || {});
    const hero = h.captain != null ? heroSvg(HEROES[h.captain], { color: h.color || null, wear: wearOf(me ? wardrobe : freshWardrobe(store.player(p.id).get("wardrobe", null)), h.captain) }) : '<span class="pnone" aria-hidden="true">?</span>';
    const name = esc(displayName(list, p.id));
    return `<li class="pcard${me ? " me" : ""}${open ? " open" : ""}" data-id="${esc(p.id)}">
      <div class="phead">
        <button class="pmain" type="button" data-act="play" ${me ? 'aria-current="true"' : ""} aria-label="${me ? `${name}, playing now` : `Play as ${name}`}">
          <span class="pav">${hero}</span>
          <span class="pname"><b>${name}</b><small>${g != null ? gradeName(g) : "Grade not picked yet"}${linkOf(p.id) ? " · 🔗 Linked" : ""}</small></span>
          ${me ? '<span class="pnow" aria-hidden="true">✓</span>' : ""}
        </button>
        <button class="icon-btn pedit${open ? " done" : ""}" type="button" data-act="edit" aria-expanded="${open}" aria-label="${open ? "Done editing" : "Edit"} ${name}">${open ? "Done" : "✎"}</button>
      </div>
      ${open ? `<div class="pform">
        <label>Name <input type="text" maxlength="24" value="${esc(p.name)}" placeholder="Player ${i + 1}" aria-label="Name (optional)"></label>
        ${me ? `<div class="pgrades"><span>Grade</span>${gradesHTML(true)}</div>` : `<p class="pnote">${g != null ? gradeName(g) + ". To change it, play as them." : "They'll be asked their grade when they first play."}</p>`}
        ${store.canRemove(p.id) ? '<button class="small danger" type="button" data-act="remove">Remove player</button>' : ""}
      </div>` : ""}
    </li>`;
  }).join("");
  return `<ul class="pcards">${cards}</ul>
  <button class="small add-player" type="button" id="addPlayer">+ Add player</button>`;
}
// The grade buttons, K to 5: big on the start screen's question, a compact row (mini) in
// Settings → Players. A pre-reader can read them: they're K and digits.
function gradesHTML(mini) {
  return `<div class="grades${mini ? " mini" : ""}" role="group" aria-label="Grade">${GRADES.map((g) => {
    const on = g === st.grade;
    return `<button type="button" class="gpick${on ? " on" : ""}" data-g="${g}" aria-pressed="${on}" aria-label="${gradeName(g)}"><b>${gradeLabel(g)}</b>${mini ? "" : `<small>${g ? "grade" : "kinder"}</small>`}</button>`;
  }).join("")}</div>`;
}
// A grade picked (or changed): its strata open from the start. Only settings change; progress
// and what's been learned stay (wings.js withGrade).
function setGrade(g) {
  const was = st.band;
  st = withGrade(st, g, { first: st.grade == null, fresh: fresh(), progress, recs });
  saveSettings();
  if (st.band !== was) { G.running = false; newRun(); loadMonster(0, true); }
}
function wireGrades(after) {
  $("card").querySelectorAll(".gpick").forEach((b) => b.onclick = () => { setGrade(Number(b.dataset.g)); after(); });
}
// "Chapter 1 of 2: Within 10, Coins", the path's new steps open now (DESIGN.md §4.3), from the
// player's own fact records.
function levelLine() {
  // Endless (a stratum whose Legend is beaten): chapters don't mean much any more.
  if (endlessOn()) return "∞ Endless: mastered facts";
  const w = wing(), path = PATHS[w.id], s = stepsNow(w), fresh = s.window.concat(s.stuck).sort((a, b) => a - b), now = (fresh.length ? fresh : s.open.slice(-1)).map((i) => path[i].name);
  return `Chapter ${chapterNow(w)} of ${chaptersOf(path)}: ${now.join(", ")}`;
}
// A stratum's depths on the map, as a shaft going down: depths cleared (filled), the deepest
// reached ("you are here"), and the ones still below. It starts at MAP_DEPTHS rows and grows as
// you go deeper; a long run of cleared depths folds into one row.
// Each row has the boss's mark (bossMark): a ring filling in toward the crown across a chapter's
// five depths, and a crown on a mega boss's depth (DESIGN.md §4.3).
function depthTrack(w, d) {
  const last = Math.max(MAP_DEPTHS, d + 1), rows = [];
  let first = 1;
  if (last > 8) { first = last - 6; rows.push(`<li class="done fold"><i></i>Depths 1–${first - 1} cleared</li>`); }
  for (let n = first; n <= last; n++) {
    const sc = depthScore(w, n), score = sc.got ? ` <small>★ ${sc.got} of ${sc.max}</small>` : "", mk = bossMark(n);
    rows.push(n < d ? `<li class="done${isMega(n) ? " mega" : ""}"><i></i>Depth ${n}${mk}${score}</li>` : n === d ? `<li class="here${isMega(n) ? " mega" : ""}"><i></i>Depth ${n}${mk}${score} <em>${d === 1 && !(progress[w.id] || {}).best ? "start here" : "you are here"}</em></li>` : `<li class="${isMega(n) ? "mega" : ""}"><i></i>Depth ${n}${mk}</li>`);
  }
  return `<ol class="shaft" aria-label="Deepest: depth ${d}">${rows.join("")}</ol>`;
}
// The boss's mark on a depth: a crown on a mega boss's depth; on the two depths before it, a ring
// filled a third, then two thirds, as the boss powers up; nothing on the boss's plain depths.
function bossMark(n) {
  const s = bossStage(n);
  if (s === 3) return ` <b class="bmark crown" title="Mega boss" aria-label="Mega boss">👑</b>`;
  return s ? ` <b class="bmark" style="--fill:${s * 33}%" title="The boss is getting stronger" aria-label="The boss is getting stronger"></b>` : "";
}
// The depth map: the strata (wings.js WINGS) as rock layers under the surface, each in its own
// texture, open or locked (and what opens it), with the deepest depth reached on the side.
// A player's first play: after the hero, a stratum. With more than one open and nothing played
// yet, Enter the dungeon waits for one to be tapped (G.chose: the player who tapped one), none
// showing as picked until then; picking the hero scrolls down to them. With one open, it's that
// one, and once a run has been played, the last stratum stays picked as before.
const strataOpen = () => openWings(progress, recs, st.start);
// Scrolls the start screen to "Pick a stratum", its label at the top (a little room above it).
function toStrata() {
  const g = document.querySelector(".strata"), grp = g && g.closest(".grp");
  if (!grp || !G.onMenu) return;
  // Whichever box scrolls: the card on a phone, the overlay on an iPad.
  let box = grp.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  if (!box) return;
  const top = box.scrollTop + grp.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
  box.scrollTo({ top: Math.max(0, top), behavior: reduced() ? "auto" : "smooth" });
}
const stratumChosen = () => G.chose === PID || strataOpen().length <= 1 || !fresh();
function wingsHTML() {
  const open = strataOpen(), chosen = stratumChosen();
  return WINGS.map((w) => {
    const b = BANDS[w.band], isOpen = open.includes(w.id), here = chosen && w.band === st.band, p = progress[w.id] || {};
    let note;
    const ws = wingStars(w, progress);
    if (isOpen) note = (p.boss ? `Cleared ${p.boss}×` : p.best ? `Best: ${p.best} of ${w.floors.length + 1} floors` : "Not tried yet") + (ws.got ? ` · ★ ${ws.got} of ${ws.max}` : "");
    else { const t = toOpen(w, progress, recs); note = `🔒 Beat ${t.prev.boss}${t.boss ? " ✓" : ""} and learn ${Math.round(t.need * 100)}% of ${t.prev.name.replace(/^The /, "the ")} (now ${Math.round(t.share * 100)}%)`; }
    const d = deepest(w, progress);
    // A stratum whose Legend is beaten (DESIGN.md §14.2) gets a gold edge; one whose Legend awaits
    // at its next run's depth says so; otherwise where it waits, or the trial before it.
    // Its runs are Endless now (DESIGN.md §6.4): the facts already mastered there.
    const lat = isOpen && !endlessOn(w) ? legendAt(w, progress, recs) : null, tr = lat != null ? legendTrial(w, progress, recs) : null;
    if (isOpen && endlessOn(w)) note = "🌟 Legend beaten · " + note;
    else if (isOpen && legendNow(w, d)) note = "🌟 A legend awaits! · " + note;
    else if (lat != null) note = (tr ? `🌟 Trial: ${tr.done} of ${tr.of} · the Legend at depth ${lat}` : `🌟 The Legend waits at depth ${lat}`) + " · " + note;
    // How far along to the Legend: rounded down, so 100% only when it's ready.
    const pct = isOpen && !legendBeaten(w, progress) && lat == null && !legendNow(w, d) ? Math.floor(legendProgress(w, recs) * 100) : null;
    const toLegend = pct == null ? "" : `<em class="to-legend">Legendary depths · ${pct}%</em>`;
    // The Legendary Rift (wings.js riftOf): a stratum whose Legend is beaten can take its exam
    // again from here, any time, with its best score.
    const rf = isOpen ? riftOf(w, progress) : null;
    const riftBtn = rf ? `<button type="button" class="rift-btn" data-rift="${w.id}"><b>🌀 Legendary Rift</b><small>${rf.best ? `Best: ${rf.best.r} of ${rf.best.n}` : `Depth ${rf.depth} · take the Legend's test again`}</small></button>` : "";
    return `<label class="wing ${w.id}${here ? " here" : ""}${isOpen ? "" : " locked"}"><input type="radio" name="wing" value="${w.id}" ${here ? "checked" : ""} ${isOpen ? "" : "disabled"}>
      <span><b>${w.name}${isOpen && endlessOn(w) ? ' <i class="endless-mark" title="Endless" aria-label="Endless">∞</i>' : ""}</b><small>${b.label}</small><em>${note}</em>${here ? `<em class="level" id="levelLine">${levelLine()}</em>` : ""}
      ${isOpen ? depthTrack(w, d) : ""}${toLegend}${riftBtn}</span></label>`;
  }).join("");
}
// The start screen, top to bottom: the title (with ⚙ Settings), your hero, the Wings, and
// "Enter the dungeon" docked at the bottom. The Numbernomicon is on the pause screen. Players, chalk color and sounds are in
// Settings, as in Sound Box. Names are optional.
function menu() {
  G.onMenu = true;
  musicNow();
  // With no hero yet, the first tap here asks for one out loud (below), once per player a visit.
  if ((!hasCaptain() || st.grade == null) && G.askedFor !== PID) G.askHero = true;
  if (updateReady && !G.running) { reloadForUpdate(); return; } // a new version is waiting
  voicePlan();
  const list = store.profiles();
  // The scene-gap is the window onto the start scene (drawScene): the door and your team show
  // there, between the title and the rest of the card.
  const head = `<div class="cardhead logo-head"><h2 class="logo">Sum<b>geon</b></h2><button class="icon-btn qr-btn" id="openShareFam" type="button" aria-label="Share Sumgeon with other families">${QR_ICON}</button>${trophyButton()}<button class="icon-btn book-btn" id="openBook" type="button" aria-label="Numbernomicon: monsters, heroes and the map">📖</button><button class="icon-btn" id="openSettings" type="button" aria-label="Settings">${GEAR}</button></div>
  <div class="scene-gap" aria-hidden="true"></div>
  ${st.grade == null ? "" : `<p class="tag"><strong>Your answer is your attack.</strong> Get it right and your digits fly at the monster.</p>`}
  ${list.length > 1 ? `<p class="playing">Playing as <b>${esc(displayName(list, PID))}</b> <button class="link" type="button" id="switchPlayer">Switch</button></p>` : ""}`;
  // A player with no grade yet is asked once, first (the kid picks: an older grade opens more strata).
  if (st.grade == null) {
    show(`${head}<div class="grp" id="gradeAsk"><span>What grade are you in?</span>${gradesHTML()}</div>
    <div class="a2hs note" id="a2hs" data-kind="note">${installHTML("note")}</div>`, "page scene");
    drawScene();
    wireInstall();
    wireGrades(() => { if (!hasCaptain()) { G.askHero = false; G.askedFor = PID; say("p", PHRASE.pickHero, true); } menu(); });
    $("openSettings").onclick = () => settings();
    $("openBook").onclick = bookPage; // 📖 the Numbernomicon, also on the pause screen
    $("openTrophies").onclick = () => trophyPage();
    $("openShareFam").onclick = shareFamilies;
    if ($("switchPlayer")) $("switchPlayer").onclick = () => settings();
    return;
  }
  // A run the app lost (iOS reloaded it in the background): "Keep going?" picks it up (keepGoing).
  const kept = !G.running && hasCaptain() ? keptRun() : null;
  G.askKeep = !!kept;
  const keepNote = kept ? `${esc(WINGS.find((x) => x.id === kept.s.wing).name)} · ${kept.s.depth > 1 ? `Depth ${kept.s.depth} · ` : ""}${kept.floors[kept.s.floor + (kept.s.stage === "floor" ? 1 : 0)].boss ? "Boss floor" : `Floor ${kept.s.floor + (kept.s.stage === "floor" ? 2 : 1)} / ${kept.floors.length}`}${kept.shared ? " · from another device" : ""}` : "";
  show(`${head.replace('<div class="scene-gap" aria-hidden="true"></div>', '<div class="scene-gap"><button type="button" class="stall-tap" id="stallTap" tabindex="-1" aria-label="Trollar\'s shop" hidden></button><button type="button" class="stall-tap door-tap" id="doorTap" tabindex="-1" aria-label="Version" hidden></button></div>')}
  ${captainHTML()}
  ${lootRowHTML()}
  <div class="grp"><span>Pick a stratum</span><div class="wings strata"><div class="surface" aria-hidden="true"></div>${wingsHTML()}</div></div>
  <div class="menu-foot"><p class="pause-ver menu-ver">v ${esc(BUILD)} · <button type="button" class="link menu-copy" id="menuCopy">© 2026 James Tuley</button></p></div>
  <div class="btns${kept ? " keep" : ""}"><p class="warn" id="warn" role="status"></p><button class="big${kept ? " alt" : ""}${stratumChosen() ? "" : " wait"}" id="go">Enter the dungeon</button>${kept ? `<button class="big" id="keepGoing">Keep going?<small>${keepNote}</small></button>` : ""}<div class="a2hs a2hs-dock" id="a2hs" data-kind="link">${installHTML("link")}</div></div>`, "page scene");
  if (kept) $("keepGoing").onclick = () => { if (!docked()) keepGoing(kept); };
  drawScene();
  const card = $("card");
  // A different Wing is a fresh dungeon: its own facts and hearts.
  card.querySelectorAll("input[name=wing]").forEach((i) => i.onchange = () => {
    G.chose = PID;
    st.band = wingOf(i.value).band; saveSettings();
    G.running = false; newRun(); loadMonster(0, true);
    // Redrawing the start screen would scroll it back to the top: keep it where the tap was.
    const ov = $("ov"), top = ov.scrollTop, inner = card.scrollTop;
    menu();
    ov.scrollTop = top; card.scrollTop = inner;
  });
  wireCaptain();
  wireInstall();
  $("openSettings").onclick = () => settings();
  $("openBook").onclick = bookPage; // 📖 the Numbernomicon, also on the pause screen
  $("openTrophies").onclick = () => trophyPage(); // 🏆 achievements
  $("openShareFam").onclick = shareFamilies; // the quiet QR by the title, for grown-ups
  if ($("switchPlayer")) $("switchPlayer").onclick = () => settings();
  if ($("openPurse")) $("openPurse").onclick = () => purseCard(false);
  $("openItems").onclick = () => itemsCard(false);
  $("stallTap").onclick = () => { G.shopping = null; shopCard(); };
  // The Sumgeon's door: its version, glowing like a totem (versionTotem).
  if ($("doorTap")) $("doorTap").onclick = versionTotem;
  // The copyright under the version opens Settings → About (its credits and license).
  if ($("menuCopy")) $("menuCopy").onclick = () => settings(false, "about");
  if ($("openShop")) $("openShop").onclick = $("stallTap").onclick;
  // The Legendary Rift: that stratum, then straight down to its rift.
  card.querySelectorAll(".rift-btn").forEach((b) => b.onclick = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (docked()) return;
    if (!hasCaptain()) { $("warn").textContent = freePick(team, fresh()) ? "Pick your hero first." : "Pick who leads first."; $("captain").scrollIntoView({ block: "center", behavior: "smooth" }); say("p", PHRASE.heroFirst, true); return; }
    const w = WINGS.find((x) => x.id === b.dataset.rift), rf = w && riftOf(w, progress);
    if (!rf) return;
    G.chose = PID;
    if (st.band !== w.band) { st.band = w.band; saveSettings(); }
    descend(rf.depth, "enter", true);
  });
  $("go").onclick = () => {
    if (docked()) return; // a second tap on Back (the Numbernomicon, Settings) landed here
    if (!hasCaptain()) { $("warn").textContent = freePick(team, fresh()) ? "Pick your hero first." : "Pick who leads first."; $("captain").scrollIntoView({ block: "center", behavior: "smooth" }); say("p", PHRASE.heroFirst, true); return; }
    if (!stratumChosen()) { $("warn").textContent = "Pick a stratum first."; toStrata(); say("p", PHRASE.stratumFirst, true); return; }
    descend(null, "enter");
  };
}
/* ---------- Share Sumgeon with other families ----------
   The small QR by the title (for grown-ups; kids won't need it): a card with a big QR code of the
   game's public address (SHARE_URL in linkqr.js, the same from a local or preview copy), the
   address under it, Share (the share sheet, called right in the tap, as iOS needs), or Copy link
   where there's no share sheet,
   and Done back to the start screen. It shares only the address: never a player's link code, key,
   name or anything about them (that's Settings → Players → Play on another device too). Not said
   aloud. */
function shareFamilies() {
  G.onMenu = false; // an update waits until the start screen
  const canShare = typeof navigator.share === "function";
  show(`<div class="cardhead"><h2>Share Sumgeon</h2></div>
  <p class="pnote share-fam-note">Sumgeon is free for noncommercial use. If your family enjoys learning with it, feel free to share it with others: scan to play on a phone or tablet.</p>
  <div class="link-qr share-qr" id="shareFamQr" role="img" aria-label="QR code for ${SHARE_URL}"></div>
  <p class="share-url">${SHARE_URL.replace(/^https:\/\//, "")}</p>
  <div class="row-btns share-fam-btns">${canShare ? `<button class="small" type="button" id="shareFamShare">${SHARE_ICON}Share…</button>` : `<button class="small" type="button" id="shareFamCopy">Copy link</button>`}</div>
  <div class="btns"><button class="big" id="shareFamDone">Done</button></div>`);
  import("../vendor/qrcode-1.5.4.js").then((Q) => { if ($("shareFamQr")) $("shareFamQr").innerHTML = plainQR(Q, SHARE_URL); })
    .catch(() => { if ($("shareFamQr")) $("shareFamQr").hidden = true; });
  // Straight from the tap (iOS opens the share sheet only from one).
  if (canShare) $("shareFamShare").onclick = () => navigator.share({ title: "Sumgeon", text: "Sumgeon, a math adventure for kids.", url: SHARE_URL }).catch(() => {});
  else $("shareFamCopy").onclick = () => copyButton($("shareFamCopy"), SHARE_URL); // with a "Copied!"
  $("shareFamDone").onclick = () => menu();
}
/* ---------- Add to Home Screen (install.js) ----------
   A quiet suggestion on the start screen, for a grown-up, only where it can be done and isn't yet:
   Chrome and the like fire beforeinstallprompt (kept, and prompt() on the tap); Safari on an
   iPhone or iPad has no install API, so the tap opens the steps. On iPhone and iPad the Home
   Screen app keeps its own progress, apart from Safari's, so the grade question (a new player's
   first screen) says to add it first. Never spoken, never in a fight. "Not now" is the device's
   (store.device "homeHint"), not a player's. */
let installEvt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; installRefresh(); });
addEventListener("appinstalled", () => { installEvt = null; installRefresh(); });
function installEnv() {
  const mode = (q) => !!(window.matchMedia && matchMedia(q).matches);
  return { ua: navigator.userAgent, platform: navigator.platform, touch: navigator.maxTouchPoints || 0,
    standalone: mode("(display-mode: standalone)") || mode("(display-mode: fullscreen)") || navigator.standalone === true, prompt: installEvt };
}
const installNow = () => { const w = installWay(installEnv()); return w === "ios" || w === "prompt" ? w : null; };
// kind "link": the start screen's line (with Not now); "note": the grade question's note.
function installHTML(kind) {
  const way = installNow();
  if (!way || store.device.get("homeHint", null) === "later") return "";
  const go = `<button class="link a2hs-go" type="button" data-a2hs><span aria-hidden="true">📲 </span>Add Sumgeon to your Home Screen</button>`;
  if (kind === "link") return `${go}<button class="link a2hs-later" type="button" id="a2hsLater">Not now</button>`;
  const why = way === "ios" ? "On iPhone and iPad, the Home Screen app keeps its own progress, apart from Safari's." : "It opens like an app, and plays offline.";
  return `<p><b>Grown-ups:</b> add Sumgeon to your Home Screen first, and play it from there. ${why}</p>${go}`;
}
function wireInstall() {
  const box = $("a2hs");
  if (!box) return;
  box.querySelectorAll("[data-a2hs]").forEach((b) => b.onclick = installTap);
  if ($("a2hsLater")) $("a2hsLater").onclick = () => { store.device.set("homeHint", "later"); installRefresh(); };
}
// The event can come (or the app be installed) while the start screen is up: redraw just the box.
function installRefresh() {
  const box = $("a2hs");
  if (!box || !G.onMenu) return;
  box.innerHTML = installHTML(box.dataset.kind);
  wireInstall();
}
function installTap() {
  const way = installNow();
  if (way === "prompt") {
    const e = installEvt;
    installEvt = null; // a kept event prompts once
    e.prompt();
    Promise.resolve(e.userChoice).catch(() => {}).then(installRefresh);
    installRefresh();
  } else if (way === "ios") installCard();
}
// The iPhone and iPad steps, with Safari's icons drawn: a float card over the start scene.
function installCard() {
  G.onMenu = false;
  const env = installEnv(), ipad = isIPad(env);
  const steps = iosSteps({ ipad, version: safariVersion(env.ua) }).map((s) =>
    `<li><span class="a2hs-ico">${s.icon ? INSTALL_ICONS[s.icon] : ""}</span><span>${s.html}</span></li>`).join("");
  show(`<div class="cardhead"><h2>Add to Home Screen</h2></div>
  <p class="a2hs-why">Sumgeon then opens like an app, and plays offline. On ${ipad ? "iPad" : "iPhone"}, the Home Screen app keeps its own progress, apart from Safari's.</p>
  <ol class="a2hs-steps">${steps}</ol>
  ${fresh() ? "" : `<p class="a2hs-fine">Played here already? To bring this player along, open ⚙ Settings → Players → <b>Play on another device too</b>.</p>`}
  <div class="btns"><button class="big" id="a2hsBack">Back</button></div>`, "float a2hs-card");
  $("a2hsBack").onclick = menu;
}

// The start scene (DESIGN.md §8.3): while the start screen is up, the fight is hidden and the
// surface (descent.js surfaceHTML) shows behind the card: the night sky, the hill with the
// Sumgeon's door, your captain by it in your chalk color and the rest of your team around them
// (with nobody picked, just the door). The card's scene-gap is its window: the horizon sits
// just above where the card's sheet starts (--sheet), so the team stands on a strip of grass.
// Settings, the book and help opened from here keep it behind them. Entering, the descent starts
// from this same surface (sceneNow), and start() takes it away.
let sceneHz = null;
function sceneHeroes() {
  // A hero whose favorite plushie the player owns has it at their feet (plushie.js FAVORITE).
  const art = (d, role, o) => { const p = favoriteOf(d), h = { svg: heroSvg(HEROES[d], Object.assign({ wear: dressOf(d) }, o)), role };
    if (p && hasPlush(wardrobe, p.id)) Object.assign(h, { plush: plushArt(p.id), plushId: p.id });
    return h; };
  const rest = team.rescued.filter((d) => d !== team.captain).sort((a, b) => a - b).map((d) => art(d, "team"));
  if (hasCaptain()) return [art(team.captain, "cap", { color: team.color }), ...rest];
  return rest; // with nobody picked, just the door
}
function drawScene() {
  const sc = $("scene"), card = $("card"), gap = card.querySelector(".scene-gap");
  document.body.classList.add("on-scene"); sc.hidden = false;
  const H = sc.clientHeight || innerHeight, W = sc.clientWidth || innerWidth;
  if (gap) {
    let next = gap.nextElementSibling;
    while (next && !next.offsetParent) next = next.nextElementSibling; // the tagline is hidden on short phones
    const sheet = (next ? next.offsetTop : gap.offsetTop + gap.offsetHeight) - 14;
    card.style.setProperty("--sheet", sheet + "px");
    sceneHz = card.getBoundingClientRect().top + $("ov").scrollTop + sheet - 16;
  }
  sc.innerHTML = surfaceHTML({ W, H, hz: sceneHz || H * 0.4, heroes: sceneHeroes(), stall: shopOK() ? STALL : "", plush: plushArt("pluffy") });
  // Trollar's stall opens the shop: the scene is under the card, so a see-through button in the
  // card's window (the scene-gap) sits over it. Only on the start screen proper (#stallTap is
  // there), never mid-run.
  overScene($("stallTap"), gap, sc.querySelector(".d-stall"));
  overScene($("doorTap"), gap, sc.querySelector(".d-door"));
  // Each plushie squeaks when tapped (squeezePlush): a tap target over each, the same way. Only on
  // the start screen proper (the stall's target is there too).
  if (gap) gap.querySelectorAll(".plush-tap").forEach((b) => b.remove());
  if (gap && $("stallTap")) sc.querySelectorAll(".d-plush").forEach((toy) => {
    const b = document.createElement("button");
    Object.assign(b, { type: "button", className: "plush-tap", tabIndex: -1, hidden: true });
    const p = plushById[toy.dataset.plush || "pluffy"];
    b.setAttribute("aria-label", p ? p.name : "Plushie");
    b.onclick = () => squeezePlush(toy);
    gap.appendChild(b);
    overScene(b, gap, toy, 6);
  });
}
// Tapping the Sumgeon's door: the deployed version (BUILD, the short sha) fades in over the scene
// as a glowing totem, one letter above another, then fades away a few seconds later. A little
// secret for grown-ups; nothing is said or saved.
function versionTotem() {
  const gap = document.querySelector(".scene-gap"), door = document.querySelector("#scene .d-door");
  if (!gap || !door) return;
  gap.querySelector(".ver-totem")?.remove();
  clearTimeout(totemT);
  const t = document.createElement("div");
  t.className = "ver-totem"; t.setAttribute("role", "status");
  const shown = String(BUILD), chars = [...shown];
  // In the doorway: centered in the door's dark opening, the letters sized to fill most of its
  // height. It lives in the card's window onto the scene, so it scrolls, clips and goes with it.
  const g = gap.getBoundingClientRect(), r = door.getBoundingClientRect();
  const inner = r.height * 0.56, size = Math.max(6, Math.min(r.width * 0.5, inner / (chars.length * 1.02)));
  Object.assign(t.style, { left: Math.round(r.left + r.width / 2 - g.left) + "px", top: Math.round(r.top + r.height * 0.58 - g.top) + "px", fontSize: size.toFixed(1) + "px" });
  gap.appendChild(t);
  // Filled after it's in the page, so a screen reader announces it.
  requestAnimationFrame(() => { t.setAttribute("aria-label", "Version " + shown); t.innerHTML = chars.map((ch, i) => `<span style="--i:${i}" aria-hidden="true">${esc(ch)}</span>`).join(""); });
  totemT = setTimeout(() => { t.classList.add("out"); totemT = setTimeout(() => t.remove(), 1000); }, 3200);
}
let totemT = 0;
// A see-through button in the card's window, put over a part of the scene (hidden when too
// little of it shows through the window to tap). pad: extra px around it, for a small one.
function overScene(tap, gap, box, pad = 0) {
  if (!tap || !gap || !box) return;
  const g = gap.getBoundingClientRect(), s = box.getBoundingClientRect();
  const top = Math.max(0, s.top - pad - g.top), bottom = Math.min(g.height, s.bottom + pad - g.top);
  Object.assign(tap.style, { left: Math.round(s.left - pad - g.left) + "px", top: Math.round(top) + "px", width: Math.round(s.width + 2 * pad) + "px", height: Math.max(0, Math.round(bottom - top)) + "px" });
  tap.hidden = bottom - top < 24;
}
// The plushies (plushie.js) sit by their heroes on the start scene. A tap squeezes one: a squeak
// (sfx.squeak, with the sound effects), a squish and a heart popping up. No voice and nothing
// saved: toys to poke at while picking a stratum.
const PLUSH_ART = {};
const plushArt = (id) => (PLUSH_ART[id] = PLUSH_ART[id] || plushSvg(id, { label: false }));
function squeezePlush(toy) {
  sfx.squeak();
  if (!toy) return;
  toy.classList.remove("squeak"); void toy.offsetWidth; toy.classList.add("squeak");
  const heart = document.createElement("i");
  heart.className = "plush-heart";
  heart.style.setProperty("--x", Math.round(Math.random() * 40 - 20) + "px");
  heart.innerHTML = PLUSH_HEART;
  toy.appendChild(heart);
  setTimeout(() => heart.remove(), 1000);
}
const STALL = stallSvg();
const sceneOn = () => !$("scene").hidden;
const sceneNow = () => (sceneOn() ? { hz: sceneHz, heroes: sceneHeroes(), stall: shopOK() ? STALL : "", plush: plushArt("pluffy") } : null);
function hideScene() { $("scene").hidden = true; $("scene").innerHTML = ""; document.body.classList.remove("on-scene"); }
let sceneFrame = 0;
const redrawScene = () => { if (!sceneOn() || descending()) return; cancelAnimationFrame(sceneFrame); sceneFrame = requestAnimationFrame(drawScene); };
addEventListener("resize", redrawScene);
if (window.visualViewport) window.visualViewport.addEventListener("resize", redrawScene);
// Double-tapping a stratum on the start screen enters it: the first tap picks it (and redraws the
// card), a second tap on the same stratum soon after is Enter.
let lastWingTap = null;
document.addEventListener("click", (e) => {
  const w = e.target.closest && e.target.closest("label.wing");
  // A tap on the label also fires a click on its radio input right after: that's the same tap,
  // not a second one (counting it entered the old stratum on a single tap).
  if (e.target.tagName === "INPUT") return;
  if (!w || !G.onMenu || w.classList.contains("locked") || e.target.closest("button")) { lastWingTap = null; return; }
  const id = w.querySelector("input[name=wing]").value, now = performance.now();
  if (lastWingTap && lastWingTap.id === id && now - lastWingTap.t < 450) { lastWingTap = null; $("go").click(); return; }
  lastWingTap = { id, t: now };
}, true);
// "What grade are you in?" (with no grade yet), then "Pick your hero!": speech can only start in a
// tap, so it waits for the first tap on the start screen (not one on a grade or a hero, which say
// their own thing).
document.addEventListener("pointerdown", (e) => {
  if (!G.askHero || e.target.closest(".a2hs")) return; // the grown-up's Add to Home Screen says nothing
  G.askHero = false; G.askedFor = PID;
  if (!G.onMenu || $("ov").hidden || e.target.closest(".hpick, .gpick")) return;
  if (st.grade == null) say("p", PHRASE.pickGrade);
  else if (!hasCaptain()) say("p", PHRASE.pickHero);
}, true);
// "Keep going? Tap the big button!" on the first tap on a start screen offering a saved run (not a
// tap on Keep going itself, nor Enter).
document.addEventListener("pointerdown", (e) => {
  if (!G.askKeep || e.target.closest(".a2hs")) return;
  G.askKeep = false;
  if (!G.onMenu || $("ov").hidden || !$("keepGoing") || e.target.closest("#keepGoing, #go")) return;
  say("p", PHRASE.keepGoing);
}, true);

// Settings → Game → Music: the jukebox, Off (the default) or a style, as big buttons with an icon
// over a short word (a pre-reader picks by the icon and the sound). Tapping a style picks it and
// plays a few seconds of it (playPreview); Off stops it.
const MUSIC_PICK = { off: ["🔇", "Off"], toybox: ["🧸", "Toy box"], march: ["🥁", "March"], chip: ["👾", "Chiptune"] };
function musicPickHTML() {
  const on = musicStyle();
  return MUSIC_CHOICES.map((c) => `<button type="button" role="radio" data-music="${c}" aria-checked="${c === on}" tabindex="${c === on ? 0 : -1}"${c === "off" ? ' aria-label="No music"' : ` aria-label="${esc(MUSIC_STYLES[c].name)}"`}><span aria-hidden="true">${MUSIC_PICK[c][0]}</span>${MUSIC_PICK[c][1]}</button>`).join("");
}
function musicPickUI() {
  const box = $("musicPick");
  if (!box) return;
  const on = musicStyle();
  box.querySelectorAll("[data-music]").forEach((b) => {
    const me = b.dataset.music === on;
    b.setAttribute("aria-checked", String(me)); b.tabIndex = me ? 0 : -1;
    b.classList.toggle("playing", !!preview && preview.style === b.dataset.music);
  });
}
function wireMusicPick() {
  const box = $("musicPick");
  if (!box) return;
  const btns = [...box.querySelectorAll("[data-music]")];
  const choose = (c) => {
    st.music = musicChoice(c); saveSettings();
    if (st.music === "off") stopPreview(300); else playPreview(st.music);
    musicPickUI();
  };
  btns.forEach((b, i) => {
    b.onclick = () => choose(b.dataset.music);
    // A radio group's arrow keys move and pick.
    b.onkeydown = (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!k) return;
      e.preventDefault();
      const n = btns[(i + k + btns.length) % btns.length];
      n.focus(); choose(n.dataset.music);
    };
  });
}

// Settings, in tabs: Players (names optional), Game (chalk color, sounds as on/off switches) and
// About (how the hints work, and credits). All save as they change.
function toggle(id, title, sub, on) {
  return `<label class="switch-row"><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span>
    <input type="checkbox" role="switch" id="${id}" ${on ? "checked" : ""}><i aria-hidden="true"></i></label>`;
}
// From the pause screen (paused: true) it leaves out Players, since switching would end the run,
// opens on Game, and Done goes back to the pause screen. From the start screen it opens on
// Players. `tab` opens another tab (About, coming back from "How the hints work").
function settings(paused, tab) {
  G.onMenu = false; // an update waits until the start screen
  const tabs = [
    ...(paused ? [] : [{ id: "players", icon: "👥", label: "Players" }]),
    { id: "game", icon: "🎨", label: "Game" },
    { id: "progress", icon: "📈", label: "Progress" },
    { id: "about", icon: "ℹ️", label: "About" },
  ];
  const on = tabs.some((t) => t.id === tab) ? tab : tabs[0].id;
  const panel = (id, html) => `<div class="tabpanel" role="tabpanel" id="tp-${id}" aria-labelledby="tab-${id}" tabindex="0"${id === on ? "" : " hidden"}>${html}</div>`;
  show(`<div class="cardhead"><h2>Settings</h2></div>
  <div class="tabs" role="tablist" aria-label="Settings">${tabs.map((t) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="tp-${t.id}" aria-selected="${t.id === on}" tabindex="${t.id === on ? 0 : -1}"><span aria-hidden="true">${t.icon}</span>${t.label}</button>`).join("")}</div>
  ${paused ? "" : panel("players", `<div class="grp" id="playersGrp"><span>Players</span><div id="players">${playersHTML()}</div></div>
  <div class="grp"><span>Other devices</span><div class="link-box" id="linkBox"></div></div>`)}
  ${panel("game", `<div class="grp"><span>Chalk color</span><div class="swatches" id="swatches">${swatchesHTML()}</div></div>
  <div class="grp"><span>Sounds</span><div class="list">
    ${toggle("sfxOn", "Sound effects", "", st.sfx)}
    ${toggle("voiceOn", "Voice", "Reads monsters and answers aloud", st.voice)}
  </div></div>
  ${MUSIC_OFFERED ? `<div class="grp"><span id="musicHead">Music</span><div class="music-pick" id="musicPick" role="radiogroup" aria-labelledby="musicHead">${musicPickHTML()}</div></div>` : ""}
  <div class="grp"><span>Sound check</span><div class="soundcheck"><pre id="soundState"></pre><button class="small" type="button" id="soundTest">🔊 Test sound</button></div></div>`)}
  ${panel("progress", progressHTML())}
  ${panel("about", aboutHTML())}
  <div class="btns"><button class="big" id="done">Done</button></div>`);
  wireTabs();
  $("openHelp").onclick = () => { helpFrom = !!paused; helpPage(); };
  $("sfxOn").onchange = () => { st.sfx = $("sfxOn").checked; sfx.setSfx(st.sfx); saveSettings(); };
  $("voiceOn").onchange = () => { st.voice = $("voiceOn").checked; setVoice(st.voice); saveSettings(); };
  wireMusicPick();
  // Sound check (Game tab): what the sound effects' audio reports, as ?audio shows, for the Home
  // Screen app, which has no address bar. Test plays the floor-cleared fanfare.
  // The voice's sprites: how many of those this stratum needs are in, the bytes held, and the lines
  // decoded (speech.js spriteStatus).
  const soundState = () => {
    const a = sfx.status(), v = spriteStatus(), mb = (b) => (b / 1e6).toFixed(1);
    if ($("soundState")) $("soundState").textContent = `Audio: ${a.state}\nPlayed: ${a.played}  Restarted: ${a.remade || 0}\nError: ${a.error || "none"}\nVoice sprites: ${v.loaded} of ${v.wanted} in (${v.listed} in all), ${mb(v.bytes)} MB\nDecoded: ${v.decodedLines} lines, ${mb(v.decodedBytes)} MB\n${musicLine()}\n${offlineLine(offlineStatus())}${storageNote}`;
  };
  // How much the device holds for the game (offline play), when the browser says.
  let storageNote = "";
  try {
    navigator.storage.estimate().then((e) => { storageNote = `\nStorage: ${(e.usage / 1e6).toFixed(0)} MB used`; }).catch(() => {});
    navigator.storage.persisted().then((p) => { storageNote += p ? ", kept for good" : ""; }).catch(() => {});
  } catch (e) { /* not offered */ }
  soundState(); const soundTimer = setInterval(() => { if (!$("soundState")) clearInterval(soundTimer); else soundState(); }, 800);
  $("soundTest").onclick = () => { sfx.restart(sfx.victory); setTimeout(soundState, 300); };
  wireSwatches();
  wireProgress(); // read-only, so it's there mid-run too (the facts are saved as they're answered)
  if (!paused) { wirePlayers(); showLink(null); }
  $("done").onclick = () => { stopPreview(); if (linkView) showLink(null); (paused ? pause : menu)(); dockGuard(); };
}
// Tabs (the WAI-ARIA tabs pattern): a tap, or ←/→/Home/End on the tab row, picks a tab and shows
// its panel. onPick(tab), if given, runs after (the Numbernomicon draws its map then).
function wireTabs(onPick) {
  const tabs = [...$("card").querySelectorAll("[role=tab]")];
  const pick = (t) => { if (t.id !== "tab-players" && linkView === "recv") showLink(null); pickTab(t); if (onPick) onPick(t); };
  const pickTab = (t) => tabs.forEach((x) => {
    const sel = x === t;
    x.setAttribute("aria-selected", sel); x.tabIndex = sel ? 0 : -1;
    $(x.getAttribute("aria-controls")).hidden = !sel;
  });
  tabs.forEach((t, i) => {
    t.onclick = () => pick(t);
    t.onkeydown = (e) => {
      const n = tabs.length, j = { ArrowRight: i + 1, ArrowLeft: i + n - 1, Home: 0, End: n - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault(); e.stopPropagation(); pick(tabs[j % n]); tabs[j % n].focus();
    };
  });
}
// Settings → About: the grown-ups' page on the hints, then the credits (README's License
// section) and the footer's badges.
function aboutHTML() {
  const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  return `<div class="grp"><span>For grown-ups</span><div class="list">
    <button class="list-link" type="button" id="openHelp"><span><b>How the hints work</b><small>How Sumgeon teaches, strategy by strategy</small></span><i aria-hidden="true">›</i></button>
  </div></div>
  <div class="grp"><span>Credits</span><div class="credits">
    <p><b>Sumgeon</b> by James Tuley.<br>Copyright © 2026 James Tuley. Licensed under the ${a("https://github.com/jbtule/sumgeon/blob/main/LICENSE.md", "PolyForm Noncommercial License 1.0.0")}.</p>
    <ul>
      <li><b>Fonts:</b> ${a("https://fonts.google.com/specimen/Bungee", "Bungee")} and ${a("https://fonts.google.com/specimen/Nunito", "Nunito")} (SIL Open Font License 1.1: ${a("fonts/Bungee-OFL.txt", "Bungee's")}, ${a("fonts/Nunito-OFL.txt", "Nunito's")}), from Google Fonts, served with the game so it plays offline.</li>
      <li><b>Voice:</b> recorded with ${a("https://huggingface.co/hexgrad/Kokoro-82M", "Kokoro-82M")} (Apache License 2.0).</li>
      <li><b>Linking devices:</b> ${a("https://github.com/soldair/node-qrcode", "qrcode")} and ${a("https://github.com/tcort/dijkstrajs", "dijkstrajs")} (MIT: ${a("vendor/qrcode-LICENSE.txt", "license")}, ${a("vendor/dijkstrajs-LICENSE.txt", "license")}) draw the link code and the share code; ${a("https://github.com/cozmo/jsQR", "jsQR")} (Apache License 2.0: ${a("vendor/jsqr-LICENSE.txt", "license")}) reads it with the camera.</li>
      <li><b>Coins:</b> the portraits are traced from public-domain photos of US Mint coins on Wikimedia Commons. The coin backs are drawn for the game.</li>
      <li><b>Dollar bills:</b> drawn for the game, with the coins' traced portraits of Washington and Lincoln, and Hamilton and Jackson traced from the Bureau of Engraving and Printing's public-domain engraved portraits on Wikimedia Commons.</li>
    </ul>
  </div></div>
  ${badgesCopy()}`;
}

/* ---------- Settings → Progress (DESIGN.md §9, js/progress.js) ----------
   For a grown-up, about the player playing: where they are on each open stratum's path, what needs
   work, and maps of their facts. Read-only: nothing here changes anything, so it needs no lock.
   Tap a fact (a grid cell or a chip) for its details. Left out of Settings from the pause screen. */
const pct = (x) => Math.round(x * 100) + "%";
// A small bar: learned (box 3+), with mastered (box 4) as its brighter start.
const pgBar = (learnedShare, masteredShare = 0) => `<span class="pg-bar" aria-hidden="true"><i style="width:${(learnedShare * 100).toFixed(1)}%"></i><b style="width:${(masteredShare * 100).toFixed(1)}%"></b></span>`;
// A fact's look: its state's class (and box while learning), ★ when mastered, a dot when fluent.
const factCls = (s) => `s-${s.state}${s.state === "learning" ? " b" + s.box : ""}${s.fluent ? " f" : ""}`;
const factWords = (s) => STATE_WORDS[s.state] + (s.fluent ? ", fluent" : "");
const starIn = (s) => (s.state === "mastered" ? '<span aria-hidden="true">★</span>' : "");
function factChip(key, extra = "") {
  const s = factState(recs[key], key), label = factLabel(key);
  return `<button type="button" class="pg-chip ${factCls(s)}" data-key="${esc(key)}" aria-label="${esc(label)}: ${factWords(s)}${extra ? ", " + esc(extra) : ""}">${starIn(s)}${esc(label)}${extra ? `<small aria-hidden="true">${esc(extra)}</small>` : ""}</button>`;
}
function progressHTML() {
  const openIds = openWings(progress, recs, st.start), cur = wing(), strata = strataOrder(openIds, cur.id);
  // Where they are: each open stratum's path, the one being played first and open.
  const paths = strata.map((w) => {
    const s = stratumSummary(w, progress, recs, openIds), rows = stepRows(w, progress, recs, chapterNow(w));
    const next = !s.next ? "" : s.next.open ? `<li>Next stratum, ${esc(s.next.name)}: open</li>`
      : `<li>Next stratum: ${pct(s.next.share)} of ${pct(s.next.need)} learned${s.next.boss ? ", boss beaten ✓" : ", and beat the boss"}</li>`;
    const lt = s.legend.trial;
    const rb = s.legend.rift && s.legend.rift.best;
    const legend = { beaten: `Legend: beaten ✓ · Legendary Rift at depth ${s.legend.rift ? s.legend.rift.depth : "?"}${rb ? `, best ${rb.r} of ${rb.n}` : ""}`, open: `Legend: waits at depth ${s.legend.at}${lt ? ` (trial: ${lt.done} of ${lt.of} depths)` : ""}`, locked: `Legend: comes at the next mega depth once ${pct(LEGEND_AT)} of the ★ steps' facts are mastered (${pct(s.legend.share)} now)` }[s.legend.state];
    let lastCh = 0;
    const steps = rows.map((r) => {
      const head = r.chapter !== lastCh ? `<li class="pg-ch">Chapter ${r.chapter}${r.chapter > s.chapter && !rows.some((x) => x.chapter === r.chapter && x.state === "now") ? " (not open yet)" : ""}</li>` : "";
      lastCh = r.chapter;
      const tags = [r.priority ? '<span class="pg-star" title="Priority standard"><span aria-hidden="true">★</span><span class="sr">priority</span></span>' : "", r.ongoing ? '<span class="pg-tag">ongoing</span>' : "", r.review ? '<span class="pg-tag">review</span>' : ""].join("");
      const state = stepLabel(r);
      return `${head}<li class="pg-step st-${r.state}"><div class="pg-step-top"><b>${esc(r.name)}</b>${tags}<span class="pg-state">${state}</span></div>
        ${pgBar(r.share, r.total ? r.mastered / r.total : 0)}<small>${r.learned} of ${r.total} learned${r.mastered ? ` · ${r.mastered} mastered` : ""}${r.seen && r.state !== "learned" ? ` · ${r.seen} seen` : ""}</small></li>`;
    }).join("");
    const all = rows.filter((r) => !r.review), share = all.reduce((t, r) => t + r.learned, 0) / Math.max(1, all.reduce((t, r) => t + r.total, 0));
    return `<details class="pg-stratum"${w.id === cur.id ? " open" : ""}><summary><b>${esc(w.name)}</b>${w.id === cur.id ? '<span class="pg-tag">playing</span>' : ""}<span class="pg-sum">${pct(share)} learned</span></summary>
      <ul class="pg-facts"><li>Chapter ${s.chapter} of ${s.chapters} · next mega boss at depth ${s.nextMega} (deepest so far: ${s.deepest})</li>${next}<li>${legend}</li></ul>
      <ol class="pg-steps">${steps}</ol></details>`;
  }).join("");
  // Needs work: the most missed and the slow ones.
  const nw = needsWork(recs);
  const missed = nw.missed.length ? nw.missed.map((m) => factChip(m.key, `missed ${m.misses} of ${recs[m.key].n}`)).join("") : '<p class="pg-none">Nothing missed yet.</p>';
  const slow = nw.slow.length ? nw.slow.map((m) => factChip(m.key, secs(m.ms))).join("") : '<p class="pg-none">None: everything learned comes quickly.</p>';
  // Fact maps: the grids for the facts their strata ask (or they've seen), open when the stratum
  // being played asks them; then every other kind as a list.
  const curKeys = new Set(stepRows(cur, progress, recs, chapterNow(cur)).flatMap((r) => r.keys));
  const grids = gridsFor(openIds, recs).map((id) => {
    const g = gridOf(id, recs), openNow = g.rows.some((r) => r.cells.some((c) => c && curKeys.has(c.key)));
    const head = `<tr><th scope="col" class="pg-corner"><span aria-hidden="true">${g.corner}</span><span class="sr">${g.rowHead || "row"} by ${g.colHead || "column"}</span></th>${g.cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr>`;
    const body = g.rows.map((r) => `<tr><th scope="row">${r.row}</th>${r.cells.map((c) => c
      ? `<td><button type="button" class="pc ${factCls(c)}" data-key="${esc(c.key)}" data-text="${esc(c.text)}" aria-label="${esc(c.label)}" tabindex="-1">${starIn(c)}</button></td>`
      : '<td class="pc-none"></td>').join("")}</tr>`).join("");
    const axes = g.rowHead ? `<p class="pg-axes">Rows: ${g.rowHead}. Columns: the ${g.colHead}.</p>` : "";
    return `<details class="pg-map"${openNow ? " open" : ""}><summary><b>${g.name}</b><span class="pg-sum">${g.learned} of ${g.total} learned</span></summary>${axes}
      <div class="pg-scroll"><table class="pg-grid" data-grid="${id}" style="--n:${g.cols.length + 1}"><caption class="sr">${g.name} facts${g.rowHead ? `, by ${g.rowHead} and ${g.colHead}` : ""}</caption><colgroup><col class="pg-hcol"><col span="${g.cols.length}"></colgroup><thead>${head}</thead><tbody>${body}</tbody></table></div></details>`;
  }).join("");
  const kinds = kindsFor(openIds, recs).map((k) => `<li><button type="button" class="pg-kind" aria-expanded="false" aria-controls="pk-${k.id}" data-kind="${k.id}">
      <span><b>${esc(k.name)}</b><small>${k.learned} of ${k.total} learned${k.mastered ? ` · ${k.mastered} mastered` : ""}</small>${pgBar(k.learned / k.total, k.mastered / k.total)}</span><i aria-hidden="true">›</i></button>
      <div class="pg-chips" id="pk-${k.id}" hidden></div></li>`).join("");
  const legendRow = `<ul class="pg-legend" aria-label="What the colors mean">
      <li><span class="pc s-new" aria-hidden="true"></span>Not seen</li>
      <li><span class="pc s-learning b0" aria-hidden="true"></span><span class="pc s-learning b1" aria-hidden="true"></span><span class="pc s-learning b2" aria-hidden="true"></span>Learning (striped, box 0–2)</li>
      <li><span class="pc s-learned" aria-hidden="true"></span>Learned</li>
      <li><span class="pc s-mastered" aria-hidden="true">★</span>Mastered</li>
      <li><span class="pc s-learned f" aria-hidden="true"></span>Fluent (dot)</li></ul>`;
  return `<p class="pg-intro">How <b>${esc(displayName(store.profiles(), PID))}</b> is doing. Tap any fact for its details.</p>
  <div class="grp"><span>Where they are</span>${paths}</div>
  <div class="grp"><span>Needs work</span>
    <div class="pg-need"><h3>Missed most</h3><div class="pg-chips">${missed}</div></div>
    <div class="pg-need"><h3>Learned, but slow</h3><div class="pg-chips">${slow}</div></div></div>
  <div class="grp"><span>Fact maps</span>${legendRow}${grids}<ul class="pg-kinds">${kinds}</ul></div>
  <div class="pg-pop" id="pgPop" role="dialog" aria-labelledby="pgPopT" hidden></div>`;
}
// Taps on the Progress tab: a fact opens its details; a kind opens its facts; arrow keys move
// around a grid (one cell of each grid is in the tab order).
function wireProgress() {
  const tp = $("tp-progress");
  if (!tp) return;
  tp.querySelectorAll(".pg-grid").forEach((t) => { const b = t.querySelector("button.pc"); if (b) b.tabIndex = 0; });
  let opener = null;
  const closePop = () => { $("pgPop").hidden = true; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); opener = null; };
  const openPop = (btn) => {
    const key = btn.dataset.key, d = factDetail(key, recs[key], Date.now());
    opener = btn;
    const box = d.box == null ? "not seen yet" : `box ${d.box} of 4, ${STATE_WORDS[d.state]}`;
    const shown = btn.dataset.text && btn.dataset.text + " = " !== d.text.slice(0, btn.dataset.text.length + 3) ? `<p class="pg-also">Shown as ${esc(btn.dataset.text)}: turnarounds share one record.</p>` : "";
    $("pgPop").innerHTML = `<button type="button" class="pg-x" id="pgClose" aria-label="Close">×</button>
      <h3 id="pgPopT">${esc(d.text)}</h3>${shown}
      <dl><dt>State</dt><dd><span class="pc ${factCls(d)}" aria-hidden="true">${starIn(d)}</span>${box}${d.fluent ? ", fluent" : ""}</dd>
      <dt>Seen</dt><dd>${d.seen} ${d.seen === 1 ? "time" : "times"}</dd>
      <dt>Right</dt><dd>${d.right} of ${d.seen}</dd>
      <dt>Average time</dt><dd>${d.avg ? `${d.avg} (fluent: under ${d.fluentIn})` : "none yet"}</dd>
      <dt>Last practised</dt><dd>${d.last || "never"}${d.placed ? " (known from skipping ahead)" : ""}</dd></dl>`;
    $("pgPop").hidden = false;
    $("pgClose").onclick = closePop;
    $("pgClose").focus({ preventScroll: true });
  };
  tp.onclick = (e) => {
    const f = e.target.closest("[data-key]");
    if (f && !f.closest("#pgPop")) { openPop(f); return; }
    const k = e.target.closest(".pg-kind");
    if (!k) return;
    const list = $(k.getAttribute("aria-controls")), open = k.getAttribute("aria-expanded") !== "true";
    if (open && !list.innerHTML) list.innerHTML = kindsFor(openWings(progress, recs, st.start), recs).find((x) => x.id === k.dataset.kind).keys.map((key) => factChip(key)).join("");
    k.setAttribute("aria-expanded", open); list.hidden = !open;
  };
  tp.onkeydown = (e) => {
    if (e.key === "Escape" && !$("pgPop").hidden) { e.stopPropagation(); closePop(); return; }
    const b = e.target.closest(".pg-grid button.pc"), step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!b || !step) return;
    e.preventDefault();
    const td = b.parentElement, tr = td.parentElement, rows = [...tr.parentElement.children], row = rows.indexOf(tr), col = [...tr.children].indexOf(td);
    // The next cell that way that's a fact.
    for (let r = row + step[0], c = col + step[1]; r >= 0 && r < rows.length && c >= 1 && c < tr.children.length; r += step[0], c += step[1]) {
      const n = rows[r].children[c].querySelector("button.pc");
      if (n) { b.tabIndex = -1; n.tabIndex = 0; n.focus(); return; }
    }
  };
}

// The footer's badges (deployed version, license), repeated in Settings → About, since phones hide the footer.
function badgesCopy() {
  const f = document.querySelector("footer.badges");
  if (!f) return "";
  const c = f.cloneNode(true);
  c.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  return c.outerHTML;
}
// The Numbernomicon (DESIGN.md §6.2, §6.6): every Wing's monsters, met or not, with their trait
// and a mastery ring for their kind of math (gold once it's full); and the ten heroes, rescued or
// still cursed.
/* ---------- achievements (achievements.js, DESIGN.md §14) ----------
   Earned quietly (checkAchievements), shown before the next descent: Enter the dungeon and Go
   deeper first play each unseen achievement's card, one at a time, then the descent starts. The
   stratum ones get the big card (the stratum's wall, a fanfare, the boss and the captain wearing
   the reward). The 🏆 sheet, by 📖 and ⚙ on the start screen, lists them all.
   ?achievements=all (or ?achieve=<id>,<id>) plays those cards before the next descent and shows
   them earned on the sheet, without saving or paying anything, for testing. */
const ACH_TEST = (() => {
  const q = new URLSearchParams(location.search);
  if (q.get("achievements") === "all") return CARD_IDS.slice();
  const ids = q.getAll("achieve").flatMap((v) => v.split(",")).filter((id) => achievementOf(id));
  return ids.length ? ids : null;
})();
let achTestLeft = ACH_TEST ? ACH_TEST.slice() : [];
const earnedAt = (id) => ach.earned[id] || (ACH_TEST && ACH_TEST.includes(id) ? Date.now() : 0);
// A stratum secret (achievements.js STRATUM_SURPRISES) is new while any stratum's copy is.
const isNewAch = (id) => !!earnedAt(id) && !ach.seen.includes(id) && CARD_IDS.includes(id);
// The cards to play before this descent: the test aid's once, else the unseen ones.
function achievementQueue() { return achTestLeft.length ? achTestLeft.splice(0) : unseenAchievements(ach); }
function markSeen(id) { if (ach.earned[id] && !ach.seen.includes(id)) { ach.seen.push(id); saveAch(); } }
function trophyButton() {
  const fresh = CARD_IDS.filter(isNewAch).length;
  return `<button class="icon-btn trophy-btn" id="openTrophies" type="button" aria-label="Achievements${fresh ? `, ${fresh} new` : ""}">🏆${fresh ? '<i class="new-dot" aria-hidden="true"></i>' : ""}</button>`;
}
const STRATUM_BOSS = (id) => MON.find((m) => m.n === wingOf(id).boss);
const ITEM_WORD = { pie: "Pie", shield: "Shield", totem: "Times Two Totem", magnet: "Hero Magnet" };
// What a reward is, in words for the card: "Champion badge · 50¢".
function rewardWords(r) {
  const out = [];
  if (r.piece) out.push(clothesById[r.piece].name);
  const items = Object.entries(r.items);
  if (items.length === ITEMS.length && items.every(([, n]) => n === items[0][1])) out.push(`${items[0][1]} of every item`);
  else for (const [k, n] of items) out.push((n > 1 ? n + " × " : "") + ITEM_WORD[k]);
  if (r.cents) out.push(r.cents + "¢");
  return out.join(" · ");
}
// A reward drawn: the captain wearing the piece (or the piece alone), standing with the card's
// figures (rewardPiece); then the items and the coins, in a row of their own (rewardArt).
function rewardPiece(r) {
  if (!r.piece) return "";
  return hasCaptain()
    ? `<div class="ach-cap">${heroSvg(HEROES[team.captain], { color: team.color, wear: Object.assign({}, dressOf(team.captain), { [clothesById[r.piece].spot]: r.piece }) })}</div>`
    : `<div class="ach-cap">${pieceSvg(r.piece)}</div>`;
}
function rewardArt(r) {
  const items = Object.entries(r.items).flatMap(([k, n]) => Array.from({ length: Math.min(n, 2) }, () => `<span class="ico" aria-hidden="true">${itemIcon(k)}</span>`)).join("");
  const f = r.cents ? fewest(r.cents) : null;
  return (items ? `<div class="ach-items">${items}</div>` : "") + (f ? `<div class="ach-coins">${coinsSvg({ q: f.q, d: f.d, n: f.n, p: f.p })}</div>` : "");
}
// The stratum ones and the grand ones get the big card; the rest (mastery, the tracks, the
// surprises) the small one.
const AHEAD = ["champion", "legend", "flawless", "grand"];
const isBig = (a) => AHEAD.includes(a.kind);
// The wall behind a card, on screen and in the share picture: its stratum's; none for the grand
// ones (purple to slate); otherwise the stratum being played.
const cardWall = (a) => a.wing || (a.kind === "grand" ? null : wing().id);
// Who's involved, as the game's SVG art, for the card and the share card: a stratum's boss (mega
// for a Champion, golden for a Legend; all four for the grand ones), a surprise's hero or monster
// (Sevenstein, Trollar), or else the captain.
function figuresOf(a) {
  if (isBig(a)) {
    const form = a.kind === "legend" || a.kind === "flawless" || a.id === "grand:legend" ? "legend" : "mega";
    return (a.wing ? [STRATUM_BOSS(a.wing)] : WINGS.map((w) => STRATUM_BOSS(w.id))).map((m) => svg(bossForm(m, form) || m));
  }
  const f = a.figure;
  if (f && f.hero != null) return [onTeam(f.hero) ? heroArt(f.hero) : heroSvg(HEROES[f.hero])];
  if (f && f.monster) { const m = MON.find((x) => x.n === f.monster); return m ? [svg(m)] : []; }
  return hasCaptain() ? [heroArt(team.captain)] : [];
}
// Share: the PNG is drawn as soon as an earned card opens (before the descent, or from the sheet), because iOS only opens
// the share sheet straight from a tap (no waiting on drawing in between). For grown-ups, so the
// button isn't said aloud.
let shareFor = null, shareBlob = null;
function prepareShare(a) {
  shareFor = a.id; shareBlob = null;
  const btn = $("achShare");
  renderCard({ icon: a.icon, title: a.name, where: a.where, detail: a.detail, secret: a.secret }, earnedAt(a.id) || Date.now(), figuresOf(a), cardWall(a)).then((b) => {
    if (shareFor !== a.id || !btn.isConnected) return; // moved on meanwhile
    shareBlob = b; btn.hidden = false;
  }).catch(() => {}); // no canvas: just no Share button
  btn.onclick = () => { if (shareBlob && shareFor === a.id) shareCard(shareBlob, a.title); };
}
// One achievement's card. from: { mode (the descent waiting: "enter" or "deeper"), done } or
// { sheet: true }.
function achievementCards(ids, i, from) {
  G.onMenu = false; // no update reload while the cards are up
  const id = ids[i], a = achCatalog(achState()).find((x) => x.id === id);
  if (!a) return from.sheet ? trophyPage() : from.done();
  if (!from.test) markSeen(id);
  const r = a.reward, big = isBig(a), last = i >= ids.length - 1;
  const next = from.sheet || !last || from.mode === "end" ? (from.sheet ? "Back" : "Next") : from.mode === "deeper" ? "Go deeper" : "Enter the dungeon";
  // Every card is drawn like its share picture: a wall darkened behind (its stratum's, or the one
  // being played; the grand ones purple to slate), a warm glow, a gold frame, and who's involved
  // standing on a shadow: the stratum's boss (all four for the grand ones) and the captain wearing
  // a piece won; otherwise the captain, or Sevenstein, Trollar, the hero of a Quip Fan. The items
  // and coins won stand in a row under them.
  const figs = figuresOf(a), wall = cardWall(a);
  // The reward shows when it's earned; looked at again from the 🏆 sheet, it's the achievement and
  // the day it was earned, as on the share picture.
  const piece = from.sheet ? "" : rewardPiece(r), prize = from.sheet ? "" : rewardArt(r);
  const stand = figs.map((f) => `<div class="${big ? "ach-boss" : "ach-cap ach-fig"}">${f}</div>`).join("") + piece;
  const stage = stand || prize ? `<div class="ach-stage${figs.length > 1 ? " four" : ""}">${stand ? `<div class="ach-figs">${stand}</div>` : ""}${prize ? `<div class="ach-prize">${prize}</div>` : ""}</div>` : "";
  const when = from.sheet && earnedAt(id) ? new Date(earnedAt(id)).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "";
  show(`<div class="ach-card${big ? " huge" : ""}${wall ? "" : " grand"}"${wall ? ` data-stratum="${wall}"` : ""}>
    <p class="ach-kicker">${a.secret ? "Secret achievement!" : "New achievement!"}</p>
    <div class="ach-icon" aria-hidden="true">${a.icon}</div>
    <h2 class="ach-title">${esc(a.name)}${a.where ? `<span class="ach-where">${esc(a.where)}</span>` : ""}</h2>
    <p class="ach-detail">${esc(a.detail)}</p>
    ${stage}
    ${from.sheet ? "" : `<p class="ach-got"><span>You got</span> ${esc(rewardWords(r))}</p>`}${when ? `<p class="ach-date">${esc(when)}</p>` : ""}${!from.sheet && ids.length > 1 ? `<p class="ach-count">${i + 1} of ${ids.length}</p>` : ""}</div>
    <div class="btns"><button class="big alt ach-share" id="achShare" type="button" aria-label="Share" title="Share" hidden>${SHARE_ICON}</button><button class="big" id="achNext">${next}</button></div>`, "page ach");
  if (big) sfx.legend(); else sfx.chestOpen();
  // At a run's end the win or loss lines wait for the run's card (end's endLines), so every card's
  // first line clears the queue, here too.
  cardLines(a).forEach((_, k) => say("p", achievementLine(a, k), k === 0));
  prepareShare(a); // every card can be shared, the moment it's earned or later from the sheet
  $("achNext").onclick = () => {
    shareFor = shareBlob = null;
    if (from.sheet) return trophyPage();
    if (!last) return achievementCards(ids, i + 1, from);
    from.done();
  };
}
// The 🏆 sheet: the stratum ones with their progress, then the secret ones (??? until earned),
// each list with the earned ones on top, newest first. From the start screen or the pause card.
// Earned ones not yet shown on a card are marked new; tapping an earned one plays its card. A
// track's next tier shows its count once started ("12 of 25"), and its name too once a tier of
// that track is earned (the track is no secret then). The tiers past a track's next one aren't
// listed, so the sheet doesn't fill with ???s.
function trophyPage() {
  G.onMenu = false; // an update waits until the start screen
  const list = achCatalog(achState());
  const date = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  // Each track's next tier: the first not earned.
  const nextTier = {};
  for (const a of list) if (a.kind === "track" && !earnedAt(a.id) && !(a.track in nextTier)) nextTier[a.track] = a;
  const bar = (a) => `<span class="ach-bar" aria-hidden="true"><i style="width:${Math.round(a.share * 100)}%"></i></span>`;
  const row = (a) => {
    if (a.pages) return pagesCard(a);
    const t = earnedAt(a.id);
    if (t) return `<button type="button" class="ach-row earned${isNewAch(a.id) ? " new" : ""}${isBig(a) ? " top" : ""}" data-ach="${a.id}">
      <span class="ach-ico" aria-hidden="true">${a.icon}</span><span class="ach-txt"><b>${esc(a.title)}${isNewAch(a.id) ? ' <i class="new-pill">New!</i>' : ""}</b><small>${esc(a.detail)}</small><small class="ach-when">Earned ${date(t)}</small><small class="ach-share-hint">${SHARE_ICON} Tap to see it and share</small></span></button>`;
    // A track lists its earned tiers and its next one; the tiers past that aren't listed yet.
    if (a.kind === "track" && nextTier[a.track] !== a) return "";
    if (a.kind === "track" && a.started) {
      const known = a.tier > 0 && earnedAt(`${a.track}:${list.find((x) => x.track === a.track && x.tier === a.tier - 1).goal}`);
      if (known) return `<div class="ach-row ahead"><span class="ach-ico" aria-hidden="true">${a.icon}</span><span class="ach-txt"><b>${esc(a.title)}</b><small>${esc(a.detail)}</small>
        ${bar(a)}<small class="ach-prog">${esc(a.progress)}</small></span></div>`;
      return `<div class="ach-row secret started"><span class="ach-ico" aria-hidden="true">❓</span><span class="ach-txt"><b>???</b><small>A secret achievement, on its way</small>
        ${bar(a)}<small class="ach-prog">${a.have} of ${a.goal}</small></span></div>`;
    }
    if (a.secret) return `<div class="ach-row secret"><span class="ach-ico" aria-hidden="true">❓</span><span class="ach-txt"><b>???</b><small>A secret achievement</small></span></div>`;
    return `<div class="ach-row ahead"><span class="ach-ico" aria-hidden="true">${a.icon}</span><span class="ach-txt"><b>${esc(a.title)}</b><small>${esc(a.detail)}</small>
      ${bar(a)}<small class="ach-prog">${esc(a.progress)}</small></span></div>`;
  };
  // Each list puts the earned ones first, newest first, then the rest in their own order. The
  // secrets: the tracks first (they count up), then mastery, then the surprises.
  // A stratum or hero secret goes by its latest page. Each stratum's (or hero's) copy is on its
  // surprise's card, not a row of its own.
  const latest = (a) => (a.pages ? Math.max(0, ...a.pages.map((x) => earnedAt(x.id))) : earnedAt(a.id));
  const earnedFirst = (as) => [...as.filter(latest).sort((x, y) => latest(y) - latest(x)), ...as.filter((a) => !latest(a))];
  const shown = list.filter((a) => !a.of);
  const strata = earnedFirst(shown.filter(isBig)), secret = earnedFirst(["track", "mastery", "surprise"].flatMap((k) => shown.filter((a) => a.kind === k)));
  const got = shown.filter(latest).length;
  show(`<div class="cardhead"><h2>🏆 Achievements</h2></div>
  <p class="ach-sum">${got} of ${shown.length} earned</p>
  <h3 class="book-title">The strata</h3>
  <div class="ach-list">${strata.map(row).join("")}</div>
  <h3 class="book-title">Secrets <small>${secret.filter(latest).length} of ${secret.length} found</small></h3>
  <div class="ach-list">${secret.map(row).join("")}</div>
  <div class="btns"><button class="big" id="achBack">Back</button></div>`);
  $("card").querySelectorAll("[data-ach]").forEach((b) => b.onclick = () => achievementCards([b.dataset.ach], 0, { sheet: true, test: !ach.earned[b.dataset.ach] }));
  for (const c of $("card").querySelectorAll(".ach-strata")) wirePages(c);
  $("achBack").onclick = () => G.paused ? pause() : menu(); // mid-run, back to the pause card
}
// A stratum or hero secret on the 🏆 sheet (DESIGN.md §14.5): one card that swipes sideways
// through its pages, as a monster's looks do in the Numbernomicon (scroll-snap, dots under it, ←
// and →, and the arrow keys). A stratum's page is in its own colors over its wall; a hero's (Quip
// Fan) is drawn with the hero, in the hero's own colors. Earned, the achievement (a tap plays its
// card); not yet, a "?" and the stratum's or hero's name. The card opens on the page earned last,
// else the first, and counts them: "3 of 5 strata", "4 of 10 heroes".
function pagesCard(a) {
  const pages = a.pages, n = pages.length, got = pages.filter((x) => earnedAt(x.id)), any = got.length > 0, unit = a.unit;
  const one = unit === "heroes" ? "hero" : "stratum";
  // A page's look: a stratum's palette and wall, or a hero's color.
  const look = (x, state) => (x.hero != null ? `class="as-pg hero ${state}" style="--hero:${HEROES[x.hero].c}"` : `class="as-pg ${x.wing} ${state}" data-stratum="${x.wing}"`);
  const art = (x) => (x.hero != null ? `<span class="as-ico as-hero" aria-hidden="true">${heroSvg(HEROES[x.hero])}</span>` : `<span class="as-ico" aria-hidden="true">${a.icon}</span>`);
  const date = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const last = any ? pages.indexOf(got.reduce((x, y) => (earnedAt(y.id) > earnedAt(x.id) ? y : x))) : 0;
  const fresh = pages.some((x) => isNewAch(x.id));
  const page = (x, i) => earnedAt(x.id)
    ? `<button type="button" ${look(x, "earned" + (isNewAch(x.id) ? " new" : ""))} data-ach="${x.id}" aria-label="${i + 1} of ${n}: ${esc(achievementOf(x.id).title)}, earned ${date(earnedAt(x.id))}. Tap to see it and share">
        <b class="as-name">${esc(x.name)}</b>${art(x)}<small>Earned ${date(earnedAt(x.id))}${isNewAch(x.id) ? ' <i class="new-pill">New!</i>' : ""}</small></button>`
    : `<div ${look(x, "secret")} role="group" aria-label="${i + 1} of ${n}: ${esc(x.name)}, not found yet"><b class="as-name">${esc(x.name)}</b><span class="as-ico" aria-hidden="true">?</span><small>Not found yet</small></div>`;
  const title = any ? a.name : "???";
  return `<div class="ach-row ach-strata${any ? " earned" : " secret"}${fresh ? " new" : ""}" role="group" aria-label="${esc(title)}: ${got.length} of ${n} ${unit}" data-start="${last}">
    <div class="as-head"><span class="ach-ico" aria-hidden="true">${any ? a.icon : "❓"}</span><span class="ach-txt"><b>${esc(title)}</b><small>${any ? esc(a.detail) : `A secret achievement, for every ${one}`}</small></span><small class="as-count">${got.length} of ${n} ${unit}</small></div>
    <div class="as-strip" role="region" aria-label="${esc(title)}, ${one} by ${one}" tabindex="0">${pages.map(page).join("")}</div>
    <div class="as-nav"><button type="button" class="icon-btn as-prev" aria-label="Previous ${one}">←</button>
      <div class="lv-dots">${pages.map((x, i) => `<button type="button" class="lv-dot${earnedAt(x.id) ? " on" : ""}" aria-label="${esc(x.name)}${earnedAt(x.id) ? ": earned" : ""}"></button>`).join("")}</div>
      <button type="button" class="icon-btn as-next" aria-label="Next ${one}">→</button></div></div>`;
}
function wirePages(c) {
  const strip = c.querySelector(".as-strip"), dots = [...c.querySelectorAll(".lv-dot")], prev = c.querySelector(".as-prev"), next = c.querySelector(".as-next"), n = dots.length;
  const current = () => Math.max(0, Math.min(n - 1, Math.round(strip.scrollLeft / (strip.clientWidth || 1))));
  let t = 0;
  const showing = () => {
    const i = current();
    dots.forEach((d, j) => d.setAttribute("aria-current", j === i ? "true" : "false"));
    prev.disabled = i === 0; next.disabled = i === n - 1;
  };
  const go = (i) => strip.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * strip.clientWidth, behavior: reduced() ? "auto" : "smooth" });
  strip.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(showing, 150); }, { passive: true });
  strip.addEventListener("scrollend", () => { clearTimeout(t); showing(); });
  prev.onclick = () => go(current() - 1);
  next.onclick = () => go(current() + 1);
  dots.forEach((d, i) => { d.onclick = () => go(i); });
  strip.onkeydown = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(current() + (e.key === "ArrowLeft" ? -1 : 1)); } };
  // Open on the stratum earned last, without the smooth scroll.
  strip.scrollLeft = Number(c.dataset.start || 0) * strip.clientWidth;
  showing();
}
function bookPage(tab) {
  G.onMenu = false; // an update waits until the start screen
  const ring = (share) => {
    const c = 2 * Math.PI * 46;
    return `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="var(--line)" stroke-width="7"/>
      ${share > 0 ? `<circle cx="50" cy="50" r="46" fill="none" stroke="var(--gold)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(share * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ""}</svg>`;
  };
  let lastWing = null, beasts = "";
  for (const { wing: w, m } of roster()) {
    if (w !== lastWing) { if (lastWing) beasts += "</div>"; beasts += `<h3 class="book-wing">${esc(w.name)}</h3><div class="beasts">`; lastWing = w; }
    const s = seen[m.n], t = traitOf(m, w.id), share = mastery(m, w, recs), gold = s && share >= 1;
    // A boss whose Legend is beaten shows golden (DESIGN.md §14.2).
    const legendary = m.boss && legendBeaten(w, progress), art = legendary ? bossForm(m, "legend") : m;
    // A met monster opens its looks big (lookView) on a tap, and a boss its forms.
    const opens = s && formsOf(m).length > 1 ? ` tabindex="0" role="button" data-looks="${esc(m.n)}" aria-label="${esc(m.n)}: see its ${m.boss ? "forms" : "looks"}"` : "";
    beasts += s
      ? `<section class="beast${gold ? " gold" : ""}${legendary ? " legendary" : ""}${opens ? " opens" : ""}"${opens}><div class="beast-art">${ring(share)}${svg(art)}</div>
          <b>${esc(m.n)}</b>${m.boss ? '<small class="boss-tag">Boss</small>' : ""}${legendary ? `<small class="legend-tag">🌟 ${esc(art.n)} beaten</small>` : ""}
          ${t ? `<span class="trait">${t.icon} ${esc(t.name)}</span><small>${esc(t.text)}</small>` : "<small>No tricks: a good first fight</small>"}
          <small>Beaten ${s.beaten || 0}× · Learned ${Math.round(share * 100)}%</small>${looksRow(m)}</section>`
      : `<section class="beast unmet"><div class="beast-art silhouette">${svg(m)}</div><b>???</b><small>Not met yet</small></section>`;
  }
  beasts += "</div>";
  // Each picture on a hero's card is a button that shows it big (heroBig): the hero, the clothes
  // they wear and their favorite plushie.
  const heroes = HEROES.map((h) => onTeam(h.d)
    ? `<section class="hero-card${h.d === team.captain ? " captain-card" : ""}"><button type="button" class="hero-big" data-big="hero" data-d="${h.d}" aria-label="${esc(h.n)}: see big">${heroArt(h.d)}</button>
        <b>${esc(h.n)}</b><small>${esc(h.cls)}</small><small>${esc(h.move)}</small>${quipsHeard(h.d)}${h.d === team.captain ? '<small class="cap-tag">Your hero</small>' : ""}${wornHTML(h.d)}${favHTML(h.d)}</section>`
    : `<section class="hero-card unmet"><button type="button" class="hero-big" data-big="cursed" data-d="${h.d}" aria-label="A cursed hero: see big">${heroSvg(h, { cursed: true, cracks: cracksOf(h.d) })}</button><b>???</b><small>${cracksOf(h.d) ? `Curse cracked ${cracksOf(h.d)} of ${CURSE_HITS}` : "Still cursed"}</small>${favHTML(h.d)}</section>`).join("");
  const freed = HEROES.filter((h) => onTeam(h.d)).length, met = roster().filter((x) => seen[x.m.n]).length;
  // Three tabs (the WAI-ARIA tabs pattern, as in Settings): the monsters, the heroes and the map.
  // tab: the one to open on (it's the click event when wired straight to a button: Monsters).
  const tabs = [{ id: "monsters", icon: "👾", label: "Monsters" }, { id: "heroes", icon: "🦸", label: "Heroes" }, { id: "map", icon: "🗺️", label: "Map" }];
  const on = tabs.some((t) => t.id === tab) ? tab : "monsters";
  const panel = (id, html) => `<div class="tabpanel" role="tabpanel" id="tp-${id}" aria-labelledby="tab-${id}" tabindex="0"${id === on ? "" : " hidden"}>${html}</div>`;
  show(`<div class="cardhead"><h2>Numbernomicon</h2></div>
  <div class="tabs" role="tablist" aria-label="Numbernomicon: monsters, heroes and the map">${tabs.map((t) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="tp-${t.id}" aria-selected="${t.id === on}" tabindex="${t.id === on ? 0 : -1}"><span aria-hidden="true">${t.icon}</span>${t.label}</button>`).join("")}</div>
  ${panel("monsters", `<h3 class="book-title">Monsters <small>${met} of ${roster().length} met</small></h3>
  <p>The ring shows how much of each monster's math you've learned. Fill it to give the monster a gold outline.</p>
  ${beasts}`)}
  ${panel("heroes", `<h3 class="book-title">Heroes <small>${freed} of 10 on your team</small></h3>
  <div class="hero-grid">${heroes}</div>`)}
  ${panel("map", `<div class="strata-map" id="strataMap"></div>`)}
  <div class="btns"><button class="big" id="bookBack">Back</button></div>`);
  // The map is drawn when its tab opens (it measures the page's width for the surface).
  wireTabs((t) => { if (t.id === "tab-map") mapTab(); else if ($("strataMap") && $("strataMap").mapHide) $("strataMap").mapHide(); });
  if (on === "map") mapTab();
  // Back to the pause screen mid-run, or to the start screen. Their main button sits where Back was
  // (docked at the bottom), so a quick second tap must not press it (dockGuard).
  // (A tap closing a big view (heroBig) sets the guard too, so its second tap doesn't land here.)
  $("bookBack").onclick = () => { if (docked()) return; if (G.paused) pause(); else menu(); dockGuard(); };
  for (const b of document.querySelectorAll("#card [data-big]")) b.onclick = () => heroBig({ kind: b.dataset.big, d: Number(b.dataset.d), id: b.dataset.id }, b);
  for (const c of document.querySelectorAll("#card [data-looks]")) {
    const open = () => lookView(MON.find((x) => x.n === c.dataset.looks), c);
    c.onclick = open;
    c.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  }
}
// The Numbernomicon → 🗺 Map (js/map.js): a cutaway of the earth, just for fun. The surface (the
// start scene's door, your team and Trollar's stall), then each stratum as a place you go down
// through, level by level (js/map.js), over a far layer of blurred rock moving slower. A tap on a
// level, a floor, the Legend's door or a stratum's name shows a small bubble. A minimap down the
// right edge shows the whole length and jumps anywhere. Drawn the first time the tab opens; it
// opens at the top, at the surface, every time. Only reads what's saved.
function mapTab() {
  const box = $("strataMap");
  if (!box) return;
  $("ov").scrollTop = 0;
  if (box.dataset.drawn) { if (box.mapUpdate) box.mapUpdate(); return; }
  box.dataset.drawn = "1";
  // A run in progress (mid-run, or kept from before) lights the floors behind it on its depth.
  const kept = G.running ? null : store.player(PID).get("run", null);
  const run = G.running ? { wing: wing().id, depth: G.depth, floor: G.floor }
    : kept && typeof kept.wing === "string" && Number.isInteger(kept.depth) && Number.isInteger(kept.floor) ? { wing: kept.wing, depth: kept.depth, floor: kept.floor + (kept.stage === "floor" ? 1 : 0) } : null;
  const current = wing().id, strata = mapLayout({ progress, recs, open: openWings(progress, recs, st.start), current, seen, rescue: nextRescue(team) != null, run });
  const Wpx = (box.clientWidth || 340) - MINI_GUTTER, H = Math.round(Math.max(170, Math.min(250, Wpx * 0.56))), pct = (v, of) => (v / of * 100).toFixed(2) + "%";
  const surface = surfaceHTML({ W: Wpx, H, hz: Math.round(H * 0.74), heroes: sceneHeroes(), stall: shopOK() ? STALL : "" }); // Trollar's stall only once the shop is open, as on the start scene
  const art = { captain: hasCaptain() };
  // Two layers in each stratum: its far rock (blurred, dim, moving slower: parallax) behind its
  // levels, clipped to the stratum, so each stratum's far rock is its own.
  const near = strata.map((S) => `<section class="map-stratum ${S.id}${S.open ? "" : " locked"}${S.current ? " here" : ""}" data-layer="${S.id}"><div class="map-far" aria-hidden="true">${farSvg(S)}</div>${S.pieces.map((P, pi) =>
    `<div class="map-piece ${P.kind}" style="aspect-ratio:${MAP_W}/${P.h}">${mapPieceSvg(S, P, art)}${P.hits.map((h, i) => `<button type="button" class="map-tap ${h.kind}" data-p="${pi}" data-i="${i}" style="left:${pct(h.x, MAP_W)};top:${pct(h.y, P.h)};width:${pct(h.w, MAP_W)};height:${pct(h.h, P.h)}" aria-label="${esc(h.label)}"></button>`).join("")}</div>`).join("")}</section>`).join("");
  // The minimap (map.js minimapOf): a band per stratum, "you are here" in each open one (the one you
  // play ringed), crowns at the mega bosses, gold dots at the Legends' doors, and the part on screen.
  // It's an overlay outside the scrolling page (position: fixed, on <body>), between the top of the
  // visible map and the docked buttons, so nothing about it moves with the page's momentum scroll:
  // only its highlight box, by a transform. (It was sticky inside the scroller, which jittered on
  // iOS and ran down over the Back button.)
  const mm = minimapOf(strata);
  box.innerHTML = mapSprite({ captain: hasCaptain() ? heroArt(team.captain) : null }, strata)
    // The earth between the surface and the Cellar (map.js earthSvg), with its own far soil.
    + `<div class="map-body" id="mapBody"><div class="map-top">${surface}</div><div class="map-strata" id="mapStrata"><section class="map-stratum earth" data-layer="earth"><div class="map-far" aria-hidden="true">${earthFarSvg()}</div><div class="map-piece earth" style="aspect-ratio:${MAP_W}/${EARTH_H}">${earthSvg()}</div></section>${near}</div></div>`
    + `<div class="map-bubble" id="mapBubble" role="status" hidden></div>`;
  document.querySelectorAll(".map-mini").forEach((e) => e.remove());
  const mini = document.createElement("div");
  mini.className = "map-mini"; mini.id = "mapMini"; mini.tabIndex = 0;
  for (const [k, v] of Object.entries({ role: "scrollbar", "aria-controls": "strataMap", "aria-orientation": "vertical", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0", "aria-label": "Map: tap to travel up or down" })) mini.setAttribute(k, v);
  mini.innerHTML = `<i class="mm-band surface"></i>${mm.bands.map((b) => `<i class="mm-band ${b.id}${b.open ? "" : " locked"}" data-y="${b.y}" data-h="${b.h}"></i>`).join("")}
    ${mm.marks.map((m) => `<i class="mm-mark ${m.kind}${m.current ? " current" : ""}${m.state ? " " + m.state : ""}" data-y="${m.y}"></i>`).join("")}<i class="mm-view" id="mapMiniView"></i>`;
  document.body.appendChild(mini);
  // Parallax and the minimap, kept tiny for a phone: every offset and height is measured once
  // (measure: on opening, on a resize, when the tab comes back), and each frame reads the
  // scroller's scrollTop once and writes transforms: one requestAnimationFrame per scroll, from a
  // passive listener, with no layout reads. Each stratum's far layer is pushed down by
  // (1 − PARALLAX) of the scroll past it, so it moves at PARALLAX of the speed (it's PARALLAX as
  // tall, and a screen more: map.js FAR_EXTRA); only the strata on screen move. None with reduced
  // motion: the layers move together.
  const ov = $("ov"), strataEl = $("mapStrata"), secs = [...strataEl.querySelectorAll(".map-stratum")].map((el) => ({ el, far: el.querySelector(".map-far"), top: 0, h: 0 }));
  const view = mini.querySelector(".mm-view"), body = $("mapBody"), btns = $("card").querySelector(".btns");
  // M: the visible map area (from the scroller's top to the docked buttons, in the viewport), the
  // map's top in the scroller and its height, and the strip's box. The strip starts at the map's
  // top while that's lower on the screen (the tab just opened), and at the visible area's top once
  // the map reaches it; it always ends above the docked buttons.
  const M = { top: 0, bottom: 1, visH: 1, bodyTop: 0, total: 1, stripTop: 0, h: 1, now: -1 };
  const GAP = 8;
  const measure = () => {
    if (!strataEl.offsetParent) return false;
    const o = ov.getBoundingClientRect(), b = btns ? btns.getBoundingClientRect() : null, st = ov.scrollTop, r = box.getBoundingClientRect();
    M.top = o.top; M.bottom = b && b.top < o.bottom && b.top > o.top ? b.top : o.bottom;
    M.visH = Math.max(1, M.bottom - M.top);
    M.bodyTop = st + body.getBoundingClientRect().top - o.top;
    M.total = body.offsetHeight || 1;
    for (const x of secs) { x.top = st + x.el.getBoundingClientRect().top - o.top; x.h = x.el.offsetHeight; }
    mini.style.left = Math.round(r.right - 3 - 16) + "px";
    const top = body.querySelector(".map-top").offsetHeight, unit = strataEl.offsetHeight / (mm.h || 1);
    const pc = (v) => (v / M.total * 100).toFixed(3) + "%";
    mini.querySelector(".mm-band.surface").style.cssText = `top:0;height:${pc(top)}`;
    mini.querySelectorAll(".mm-band[data-y]").forEach((x) => { x.style.top = pc(top + Number(x.dataset.y) * unit); x.style.height = pc(Number(x.dataset.h) * unit); });
    mini.querySelectorAll(".mm-mark").forEach((x) => { x.style.top = pc(top + Number(x.dataset.y) * unit); });
    M.h = 0; // sized on the next frame
    return true;
  };
  // Where the strip goes for a scroll position: its top and height (whole pixels).
  const strip = (st) => {
    const t = Math.round(Math.max(M.top, M.top + M.bodyTop - st) + GAP);
    return [t, Math.max(40, Math.round(M.bottom - GAP - t))];
  };
  let frame = 0, measured = false, shown = true;
  const parallax = () => {
    frame = 0;
    if (!strataEl.isConnected) { cleanup(); return; }
    if (!measured) measured = measure();
    if (!measured || !shown) return;
    const st = ov.scrollTop, [t, h] = strip(st);
    // The strip only changes size while the map's top is still on its way up the screen.
    if (t !== M.stripTop) { M.stripTop = t; mini.style.transform = `translate3d(0,${t}px,0)`; }
    if (h !== M.h) { M.h = h; mini.style.height = h + "px"; view.style.height = Math.max(6, Math.round(M.visH / M.total * h)) + "px"; }
    const seen = Math.max(0, Math.min(M.total - M.visH, st - M.bodyTop));
    view.style.transform = `translate3d(0,${(seen / M.total * h).toFixed(1)}px,0)`;
    const pct = Math.round(seen / Math.max(1, M.total - M.visH) * 100);
    if (pct !== M.now) { M.now = pct; mini.setAttribute("aria-valuenow", String(pct)); }
    if (reduced()) return;
    for (const x of secs) {
      const s = st - x.top;
      if (s < -M.visH - 200 || s > x.h) continue; // off screen
      x.far.style.transform = `translate3d(0,${Math.round(s * (1 - PARALLAX))}px,0)`;
    }
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(parallax); };
  const onResize = () => { measured = false; onScroll(); };
  ov.addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize, { passive: true });
  // A tap on the strip travels there at a steady, visible pace, so you feel how long the map is:
  // about TRAVEL_SPEED px a second, easing in and out over the first and last moments, at most
  // TRAVEL_MAX_S. A touch or wheel on the page stops it. With reduced motion it's there at once.
  let travel = 0;
  const stopTravel = () => { if (travel) cancelAnimationFrame(travel); travel = 0; };
  const travelTo = (to) => {
    stopTravel();
    to = Math.max(0, Math.min(ov.scrollHeight - ov.clientHeight, Math.round(to)));
    const from = ov.scrollTop, d = to - from, dist = Math.abs(d);
    if (reduced() || dist < 2) { ov.scrollTop = to; return; }
    const T = Math.min(TRAVEL_MAX_S, Math.max(0.45, dist / TRAVEL_SPEED + TRAVEL_RAMP_S)), r = Math.min(TRAVEL_RAMP_S, T / 3), v = dist / (T - r);
    const at = (t) => (t < r ? 0.5 * v * t * t / r : t < T - r ? 0.5 * v * r + v * (t - r) : dist - 0.5 * v * (T - t) * (T - t) / r);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(T, (now - t0) / 1000);
      ov.scrollTop = from + Math.sign(d) * at(t);
      travel = t < T ? requestAnimationFrame(step) : 0;
    };
    travel = requestAnimationFrame(step);
  };
  const userScroll = () => stopTravel();
  ov.addEventListener("touchstart", userScroll, { passive: true });
  ov.addEventListener("wheel", userScroll, { passive: true });
  // The scroll that puts fraction f of the map in the middle of the visible area.
  const targetOf = (f) => M.bodyTop + f * M.total - M.visH / 2;
  mini.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!measured) measured = measure();
    const r = mini.getBoundingClientRect();
    travelTo(targetOf(Math.max(0, Math.min(1, (e.clientY - r.top) / (r.height || 1)))));
  });
  mini.addEventListener("click", (e) => e.stopPropagation());
  mini.onkeydown = (e) => {
    const page = M.visH, by = { ArrowDown: page * 0.25, ArrowUp: -page * 0.25, PageDown: page * 0.9, PageUp: -page * 0.9 }[e.key];
    if (by != null) travelTo(ov.scrollTop + by);
    else if (e.key === "Home") travelTo(0);
    else if (e.key === "End") travelTo(targetOf(1));
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  function cleanup() {
    stopTravel(); mini.remove();
    ov.removeEventListener("scroll", onScroll); ov.removeEventListener("touchstart", userScroll); ov.removeEventListener("wheel", userScroll); removeEventListener("resize", onResize);
  }
  // The tab coming back (re-measured) or going away (the strip hidden with it).
  box.mapUpdate = () => { shown = true; mini.hidden = false; measured = false; parallax(); };
  box.mapHide = () => { shown = false; mini.hidden = true; stopTravel(); };
  box.mapCleanup = cleanup;
  const bubble = $("mapBubble");
  let from = null;
  const close = () => { bubble.hidden = true; from = null; };
  box.querySelectorAll(".map-tap").forEach((b) => b.onclick = (e) => {
    e.stopPropagation();
    if (from === b) { close(); return; }
    const S = strata.find((l) => l.id === b.closest(".map-stratum").dataset.layer), h = S.pieces[Number(b.dataset.p)].hits[Number(b.dataset.i)];
    bubble.textContent = h.text; bubble.hidden = false; from = b;
    // Under the room, kept inside the map.
    const bx = box.getBoundingClientRect(), r = b.getBoundingClientRect(), bw = bubble.offsetWidth;
    bubble.style.left = Math.round(Math.max(6, Math.min(bx.width - bw - 6, r.left - bx.left + r.width / 2 - bw / 2))) + "px";
    bubble.style.top = Math.round(r.bottom - bx.top + 6) + "px";
  });
  box.onclick = close;
  box.onkeydown = (e) => { if (e.key === "Escape" && !bubble.hidden) { e.stopPropagation(); close(); } };
  parallax();
}
// The minimap's gutter down the map's right edge (styles.css .strata-map padding).
const MINI_GUTTER = 20;
// A tap on the minimap travels at about this many px a second, easing in and out over its first
// and last TRAVEL_RAMP_S, taking at most TRAVEL_MAX_S for the longest trips.
const TRAVEL_SPEED = 4000, TRAVEL_RAMP_S = 0.35, TRAVEL_MAX_S = 3.5;
// A monster's looks, big, one at a time (a tap on its card in the book): a strip that swipes with
// scroll-snap (iOS Safari's own paging), dots under it, and ← and → for a mouse or keyboard (and
// the arrow keys). Each look: its art, its name and "Found", or a silhouette and "???" until it's
// met. The voice says a found look's name as it comes into view (its recorded name line). A tap on
// the art, ✕ or Escape closes it. It sits over the book's card, so the book keeps its place.
function lookView(m, from) {
  const all = formsOf(m), found = formFound, n = all.length, what = m.boss ? "forms" : "looks";
  const page = (l, i) => found(l)
    ? `<div class="lv-page" role="group" aria-roledescription="look" aria-label="${i + 1} of ${n}: ${esc(l.n)}"><button type="button" class="lv-art" aria-label="Close">${svg(l)}</button><b>${esc(l.n)}</b><small class="lv-found">Found</small></div>`
    : `<div class="lv-page" role="group" aria-roledescription="look" aria-label="${i + 1} of ${n}: not found yet"><button type="button" class="lv-art silhouette" aria-label="Close">${svg(l).replace(/aria-label="[^"]*"/, 'aria-label="A look not found yet"')}</button><b>???</b><small>Not found yet</small></div>`;
  const v = document.createElement("div");
  v.className = "lookview"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", `${m.n}'s ${what}`);
  v.innerHTML = `<div class="lv-box">
    <div class="lv-head"><h3>${esc(m.n)}</h3><small>${all.filter(found).length} of ${n} ${what} found</small><button type="button" class="icon-btn lv-close" aria-label="Close">✕</button></div>
    <div class="lv-strip" role="region" aria-label="${esc(m.n)}'s ${what}" tabindex="0">${all.map(page).join("")}</div>
    <div class="lv-nav"><button type="button" class="icon-btn lv-prev" aria-label="Previous look">←</button>
      <div class="lv-dots">${all.map((l, i) => `<button type="button" class="lv-dot${found(l) ? " on" : ""}" aria-label="Look ${i + 1}${found(l) ? ": " + esc(l.n) : ""}"></button>`).join("")}</div>
      <button type="button" class="icon-btn lv-next" aria-label="Next look">→</button></div></div>`;
  $("card").appendChild(v);
  const strip = v.querySelector(".lv-strip"), dots = [...v.querySelectorAll(".lv-dot")], prev = v.querySelector(".lv-prev"), next = v.querySelector(".lv-next");
  const current = () => Math.max(0, Math.min(n - 1, Math.round(strip.scrollLeft / (strip.clientWidth || 1))));
  // The look in view: its dot, the arrows, and its name said (only a found one).
  let at = -1, t = 0;
  const sayName = (m) => say("m", monsterName(m), true);
  const showing = () => {
    const i = current();
    if (i === at) return;
    at = i;
    dots.forEach((d, j) => d.setAttribute("aria-current", j === i ? "true" : "false"));
    prev.disabled = i === 0; next.disabled = i === n - 1;
    // Every look's name line is recorded (lines.js names its looks too).
    if (found(all[i])) sayName(all[i]);
  };
  const go = (i) => strip.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * strip.clientWidth, behavior: reduced() ? "auto" : "smooth" });
  // On scrollend where there is one (the swipe settled), else a moment after scrolling stops.
  strip.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(showing, 150); }, { passive: true });
  strip.addEventListener("scrollend", () => { clearTimeout(t); showing(); });
  prev.onclick = () => go(current() - 1);
  next.onclick = () => go(current() + 1);
  dots.forEach((d, i) => { d.onclick = () => go(i); });
  const keys = (e) => {
    if (!v.isConnected) return document.removeEventListener("keydown", keys, true);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); go(current() + (e.key === "ArrowLeft" ? -1 : 1)); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  };
  const close = () => { document.removeEventListener("keydown", keys, true); v.remove(); if (from && from.isConnected) from.focus({ preventScroll: true }); };
  document.addEventListener("keydown", keys, true);
  v.querySelector(".lv-close").onclick = close;
  for (const b of v.querySelectorAll(".lv-art")) b.onclick = close;
  showing();
  v.querySelector(".lv-close").focus({ preventScroll: true });
}
// A hero's favorite plushie (plushie.js FAVORITE) on their card: found, with its name, or a
// silhouette and "???" until it's found (in a chest or Trollar's shop).
function favHTML(d) {
  const p = favoriteOf(d), got = hasPlush(wardrobe, p.id);
  // The whole box is the button: it looks like one, and a tap on its words (not just the 40 px
  // plushie) missed it.
  return `<button type="button" class="hero-fav${got ? "" : " unfound"}" data-big="plush" data-d="${d}" aria-label="${got ? `${esc(p.name)}, ${esc(HEROES[d].n)}'s favorite plushie: see big` : "A plushie not found yet: see big"}"><span class="fav-art">${plushSvg(p.id, got ? { label: false } : { shadow: true, label: false })}</span>`
    + `<small><span class="fav-tag">Favorite plushie</span>${got ? esc(p.name) : "???"}</small></button>`;
}
// The clothes a rescued hero wears, small on their card, each a button that shows it big.
function wornHTML(d) {
  const o = outfit(dressOf(d)), on = SPOTS.map((s) => o[s]).filter(Boolean);
  return on.length ? `<div class="hero-worn">${on.map((p) => `<button type="button" data-big="piece" data-d="${d}" data-id="${p.id}" aria-label="${esc(p.name)}: see big">${pieceSvg(p.id)}</button>`).join("")}</div>` : "";
}
// A hero, or their stuff, big (the Numbernomicon → Heroes): over the book, like a monster's looks
// (lookView). what: { kind: "hero" | "cursed" | "piece" | "plush", d, id }. The hero in their
// outfit and chalk color with their name said, and their stuff under them (each opens big in its
// place); a cursed hero cursed, with how to free them; a piece with its name said; the favorite
// plushie squishing and squeaking (squeezePlush), or its silhouette. A tap anywhere (but on their
// stuff or the plushie), Done or Escape closes it, back to the same place in the book; the tap
// that closes it sets the dock guard, so a quick second one can't press Back underneath.
function heroBig(what, from) {
  const v = document.createElement("div");
  const at = $("ov").scrollTop; // back to the same place in the book after
  v.className = "lookview bigview"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
  const draw = (w) => {
    const h = HEROES[w.d], fav = favoriteOf(w.d), got = hasPlush(wardrobe, fav.id);
    let art, title, sub = "", more = "", label;
    if (w.kind === "hero") {
      const o = outfit(dressOf(w.d)), stuff = SPOTS.map((s) => o[s]).filter(Boolean)
        .map((p) => `<button type="button" class="bv-thing" data-go="piece" data-id="${p.id}" aria-label="${esc(p.name)}: see big">${pieceSvg(p.id)}</button>`);
      stuff.push(`<button type="button" class="bv-thing${got ? "" : " unfound"}" data-go="plush" aria-label="${got ? esc(fav.name) : "A plushie not found yet"}: see big">${plushSvg(fav.id, got ? { label: false } : { shadow: true, label: false })}</button>`);
      art = heroSvg(h, { color: w.d === team.captain ? team.color : null, wear: dressOf(w.d) });
      title = h.n; label = h.n; sub = `Power hits on ${w.d}s`;
      more = `<small>${esc(h.cls)}</small><div class="bv-stuff">${stuff.join("")}</div>`;
      say("m", heroName(h), true);
    } else if (w.kind === "cursed") {
      const c = cracksOf(w.d);
      art = heroSvg(h, { cursed: true, cracks: c }); title = "???"; label = "A cursed hero";
      sub = c ? `Curse cracked ${c} of ${CURSE_HITS}` : "Still cursed";
      more = `<small class="bv-hint">Beat the curse on a rescue floor to set this hero free!</small>`;
    } else if (w.kind === "piece" && clothesById[w.id]) {
      const p = clothesById[w.id];
      art = pieceSvg(p.id); title = p.name; label = p.name; sub = `${h.n} wears it`;
      say("p", clothingName(p.id), true);
    } else {
      art = `<span class="bv-plush">${plushSvg(fav.id, got ? { label: fav.name } : { shadow: true, label: "A plushie not found yet" })}</span>`;
      title = got ? fav.name : "???"; label = got ? fav.name : "A plushie not found yet";
      sub = got ? `${h.n}'s favorite plushie` : "Not found yet";
      if (got) say("p", plushName(fav.id), true);
    }
    const toy = w.kind === "plush" && got;
    v.setAttribute("aria-label", label);
    v.innerHTML = `<div class="lv-box bv-box"><div class="bv-art${w.kind === "cursed" ? " cursed" : ""}${w.kind === "plush" && !got ? " unfound" : ""}">${toy ? `<button type="button" class="bv-toy" aria-label="Squeeze ${esc(fav.name)}">${art}</button>` : art}</div>
      <b>${esc(title)}</b><small class="bv-sub">${esc(sub)}</small>${more}
      <div class="btns"><button type="button" class="big bv-done">Done</button></div></div>`;
    if (toy) {
      const squish = () => squeezePlush(v.querySelector(".bv-plush"));
      v.querySelector(".bv-toy").onclick = squish;
      setTimeout(() => { if (v.isConnected) squish(); }, reduced() ? 0 : 220); // once the zoom is in
    }
    for (const b of v.querySelectorAll("[data-go]")) b.onclick = () => draw({ kind: b.dataset.go, d: w.d, id: b.dataset.id });
    v.querySelector(".bv-done").focus({ preventScroll: true });
  };
  const close = () => {
    document.removeEventListener("keydown", keys, true); v.remove(); dockGuard(); $("ov").scrollTop = at;
    if (from && from.isConnected) from.focus({ preventScroll: true });
  };
  const keys = (e) => {
    if (!v.isConnected) return document.removeEventListener("keydown", keys, true);
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  };
  // A tap anywhere closes it, but on the hero's stuff (opens it) or the plushie (squeezes it).
  v.onclick = (e) => { e.stopPropagation(); if (!e.target.closest("[data-go], .bv-toy")) close(); };
  document.addEventListener("keydown", keys, true);
  $("card").appendChild(v);
  draw(what);
}
// A hero's quips heard in Hero Moments (moments.js), "Quips: 1 of 3", gold when all are.
function quipsHeard(d) {
  const q = heardOf(MS, d);
  return `<small class="quips${q.heard === q.of ? " all" : ""}">Quips: ${q.heard} of ${q.of}</small>`;
}
// What a card in the book opens: a monster's looks (monsters.js LOOKS), or a boss's forms (the
// boss, its mega form and its golden Legend form, bossForm). Each is found once it's been met
// (saved under its own name). A Legend beaten counts as found even if it was never met by name.
function formsOf(m) {
  if (m.boss) return [m, bossForm(m, "mega"), bossForm(m, "legend")].filter(Boolean);
  return LOOKS[m.n] ? [0, 1, 2, 3, 4].map((i) => lookOf(m, i)) : [];
}
const formFound = (l) => !!seen[l.n] || (l.form === "legend" && WINGS.some((w) => w.boss === l.base && legendBeaten(w, progress)));
// A monster's looks, or a boss's forms, on its card: the ones met, and silhouettes for the rest.
function looksRow(m) {
  const all = formsOf(m);
  if (all.length < 2) return "";
  const found = all.filter(formFound).length, what = m.boss ? "Forms" : "Looks";
  return `<div class="looks" aria-label="${found} of ${all.length} ${what.toLowerCase()} found">${all.map((l) => formFound(l)
    ? `<span title="${esc(l.n)}">${svg(l)}</span>` : `<span class="silhouette" title="Not met yet">${svg(l)}</span>`).join("")}</div>
    <small>${what} found: ${found} of ${all.length}</small>`;
}
// "How the hints work": how Sumgeon teaches, and each strategy with the game's own drawing and
// a plain explanation, for grown-ups who learned math another way (DESIGN.md §5.3).
let helpFrom = false;
function helpPage() {
  const cards = STRATEGIES.map((s) => {
    const h = hintFor(s.f, true);
    return `<section class="strat"><div class="strat-head"><b>${esc(s.title)}</b><small>${esc(s.grade)}</small></div>
      <div class="model">${h.model}</div><p class="hsay">${esc(h.say)}</p><p class="why">${esc(h.grownups)}</p></section>`;
  }).join("");
  show(`<div class="cardhead"><h2>How the hints work</h2></div>
  <p>Sumgeon teaches the way classrooms do now. A hint draws the strategy and leaves the last step to the player, so they work it out rather than copy it.</p>
  <ul class="how">
    <li><strong>New facts</strong> show their hint by themselves. While a fact is being learned, 💡 shows it on a tap. Once it's learned, the hint goes away.</li>
    <li><strong>After a miss</strong>, the worked example stays up until "Got it", and that fact comes back 2–4 problems later.</li>
    <li><strong>A hinted answer</strong> still hits the monster, but doesn't count toward learning the fact or building a streak.</li>
    <li><strong>Strata open by mastery</strong>, not grade: beat a stratum's boss and learn 60% of its facts to open the ones below. Each win also opens a deeper, tougher depth of the same stratum.</li>
  </ul>
  <h3 class="strats-title">The strategies</h3>
  <div class="strats">${cards}</div>
  <div class="btns"><button class="big" id="back">Back to Settings</button></div>`);
  $("back").onclick = () => settings(helpFrom, "about");
}
function swatchesHTML() {
  return CHALK.map((c) => `<button type="button" class="swatch${c === team.color ? " on" : ""}" data-c="${c}" style="--sw:${c}" aria-pressed="${c === team.color}" aria-label="Chalk color ${c}"></button>`).join("");
}
function wireSwatches() {
  $("swatches").querySelectorAll(".swatch").forEach((b) => b.onclick = () => {
    team.color = b.dataset.c; saveTeam(); captainUI(); whoUI();
    $("swatches").innerHTML = swatchesHTML(); wireSwatches();
  });
}

// Choosing a hero, on the start screen and after a run ends. With a hero picked, it's one line
// (the hero, big, and "Change"); "Change" opens the grid. With nobody on the team (a new player, or
// one whose only hero was cursed), any of the ten (heroes.js freePick); otherwise anyone on the
// team (the rest show cursed).
let pickOpen = false;
function captainHTML(label) {
  const first = !hasCaptain();
  if (!first && !pickOpen) {
    const h = HEROES[team.captain];
    return `<div class="grp" id="captain"><span>${label || "Your hero"}</span>
      <div class="cap-row"><div class="cap-art">${heroArt(h.d)}</div>
        <div class="cap-text"><b>${esc(h.n)}</b><small>Power hits on ${h.d}s</small></div>
        <button class="small wear-btn" type="button" id="openWardrobe" aria-label="Wardrobe"><span aria-hidden="true">👕</span></button><button class="small" type="button" id="changeHero">Change</button></div></div>`;
  }
  const any = freePick(team, fresh());
  const heroes = HEROES.map((h) => {
    const can = any || onTeam(h.d), on = h.d === team.captain;
    return `<button type="button" class="hpick${on ? " on" : ""}" data-d="${h.d}" ${can ? "" : "disabled"} aria-pressed="${on}" aria-label="${can ? h.n : "Cursed, not rescued yet"}">
      ${heroSvg(h, { color: on ? team.color : null, cursed: !can, wear: can ? dressOf(h.d) : null })}<small>${can ? h.n : "???"}</small></button>`;
  }).join("");
  const title = !first ? label || "Your hero" : any ? "Pick your hero" : "Pick who leads next";
  return `<div class="grp" id="captain"><span>${title}</span>
    ${first && any ? '<p class="level">When your answer has your hero\'s digit, it\'s a power hit! Rescue more heroes on the way down.</p>' : ""}
    <div class="heroes">${heroes}</div></div>`;
}
function wireCaptain() {
  const box = $("captain"), label = box.firstElementChild.textContent;
  const custom = ["Pick your hero", "Pick who leads next", "Your hero"].includes(label) ? "" : label;
  const redraw = () => { const n = $("captain"); n.outerHTML = captainHTML(custom); wireCaptain(); };
  if ($("changeHero")) $("changeHero").onclick = () => { pickOpen = true; redraw(); };
  // From a run's end card (the "Next run" line), the wardrobe's Done comes back to that card.
  if ($("openWardrobe")) $("openWardrobe").onclick = () => wardrobeCard(custom && G.endCard ? G.endCard : undefined);
  box.querySelectorAll(".hpick:not([disabled])").forEach((b) => b.onclick = () => {
    const next = pickHero(team, Number(b.dataset.d), fresh());
    if (!next) return;
    Object.assign(team, next);
    saveTeam();
    // The hero's name line in the quip voice (moments.js nameLine: "Captain Twodini, reporting
    // for duty!" the first time they're picked, then their deck). Nothing after it: the user found
    // "Your twos hit harder." and "Tap Enter to go in!" too much on top of it.
    const mo = { quip: nameLine(MS, team.captain) };
    store.player(PID).set("moments", MS);
    say("h", quipLine(mo.quip), true, null, PICK_FX);
    captainUI(); whoUI();
    if (sceneOn()) drawScene(); // the new captain by the door
    if ($("warn")) $("warn").textContent = "";
    pickOpen = false; redraw();
    // First play: the strata next, scrolled to (gently) once the hero's line has started.
    if (G.onMenu && !custom && !stratumChosen()) setTimeout(toStrata, 350);
  });
}

function wirePlayers() {
  const box = $("players");
  box.querySelectorAll(".pcard").forEach((card) => {
    const id = card.dataset.id;
    card.querySelector("[data-act=play]").onclick = () => { if (id !== PID) { editId = null; switchTo(id); } };
    card.querySelector("[data-act=edit]").onclick = () => { editId = editId === id ? null : id; refreshPlayers(); };
    const input = card.querySelector(".pform input");
    if (input) {
      input.onchange = (e) => { store.rename(id, e.target.value); whoUI(); };
      input.onkeydown = (e) => { if (e.key === "Enter") { store.rename(id, e.target.value); editId = null; refreshPlayers(); } };
    }
    const rm = card.querySelector("[data-act=remove]");
    // A second tap confirms, as in Sound Box. From this device only.
    if (rm) rm.onclick = () => {
      if (rm.dataset.sure !== "1") { rm.dataset.sure = "1"; rm.textContent = "Tap again to remove"; return; }
      store.removeProfile(id); editId = null;
      refreshPlayers();
    };
  });
  wireGrades(refreshPlayers);
  // A new card, opened to name it (optional), without switching to it.
  $("addPlayer").onclick = () => {
    const id = store.addProfile("");
    editId = id;
    refreshPlayers();
    const input = $("players").querySelector(`.pcard[data-id="${CSS.escape(id)}"] input`);
    if (input) input.focus();
  };
}
function refreshPlayers() {
  $("players").innerHTML = playersHTML(); wirePlayers(); whoUI();
  // A grade change can open strata: the Progress tab follows.
  if ($("tp-progress")) { $("tp-progress").innerHTML = progressHTML(); wireProgress(); }
}
// Another player's turn: their own settings, best run and a fresh dungeon.
function switchTo(id) {
  store.setActive(id);
  loadPlayer();
  G.running = false;
  newRun();
  loadMonster(0, true);
  menu();
}

/* ---------- linking devices and sync (DESIGN.md §15; CLAUDE.md "Linking and sync") ----------
   Settings → Players, below the player cards, as in Sound Box, one task at a time (linkView):
   Send ("Play on another device too") shows the player's link code (seal.js linkFor: the game's
   address + #link=<key>, also as a QR code, linkqr.js) after saving them to the sync service;
   Receive ("Get a player from another device") scans the code (scan.js, jsQR) or pastes the link,
   then asks "Who is this?": a player on this device (their progress here kept and added to, or
   replaced) or someone new. A linked player syncs (sync.js), lazily, since the service shares the
   Cloudflare account's free plan with Sound Box's: at launch, on coming back after 10 minutes or
   more, and at the end of a run; never during one. Busy or over a limit, it waits until tomorrow.
   Unlinked, nothing goes over the network. The status is only here, never where a kid plays. */
const ME = store.device.get("device", null) || "device";
// Local testing only: ?sync=<address> (remembered) points at `npx wrangler dev` in sync/.
let SYNC_AT = SYNC_URL;
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  const dev = new URLSearchParams(location.search).get("sync");
  if (dev) store.device.set("devSync", dev);
  SYNC_AT = store.device.get("devSync", null) || SYNC_URL;
}
const SYNC_AGAIN_MS = 10 * 60e3;
const linkOf = (id) => { const l = store.player(id).get("link", null); return l && isKey(l.key) ? l : null; };
const net = (u, o) => fetch(u, o);
let syncing = null, lastSync = 0, linkView = null, incoming = null, stopScan = null;
const syncErr = {};
// A player's saved data, as merge.js reads it. The game saves as it goes, so storage is current
// whenever a run isn't going (and a run's own state never syncs).
function readPlayer(id) {
  const p = store.player(id), d = {};
  for (const k of SYNCED_KEYS) { const v = p.get(k, null); if (v != null) d[k] = v; }
  return d;
}
// What a sync brings, saved. Not mid-run (the next sync brings it), and not once the player is
// unlinked or linked to another key meanwhile. The player playing is reloaded when it changed.
function writePlayer(id, key, data, next) {
  if ((linkOf(id) || {}).key !== key || (id === PID && G.running)) return;
  const p = store.player(id), was = canon(readPlayer(id));
  for (const k of SYNCED_KEYS) if (data[k] !== undefined) p.set(k, data[k]);
  p.set("syncBase", next ? { version: next.version, rec: pack(next.rec) } : null);
  if (id !== PID || canon(readPlayer(id)) === was) return;
  loadPlayer();
  if (G.onMenu && !descending()) { newRun(); loadMonster(0, true); menu(); }
}
async function syncOne(id) {
  const link = linkOf(id);
  if (!link) return;
  const keys = await keysFor(link.key), saved = store.player(id).get("syncBase", null);
  const base = saved && saved.rec ? { version: saved.version, rec: unpack(saved.rec) } : null;
  await syncPlayer({ fetch: net, url: SYNC_AT, keys, me: ME, base, read: () => readPlayer(id), apply: (data, next) => writePlayer(id, link.key, data, next) });
  if (linkOf(id)) store.player(id).set("link", { ...linkOf(id), at: Date.now() });
}
// Midnight tonight: busy or over a limit, the next sync waits until then.
const tomorrow = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
// Every linked player on this device, one after another. force: Send and Receive, which a grown-up
// asked for, go even when waiting for tomorrow.
function syncAll(force) {
  if (syncing) return syncing;
  const linked = store.profiles().filter((p) => linkOf(p.id));
  if (!linked.length || G.running) return Promise.resolve();
  if (!force && Date.now() < store.device.get("syncHold", 0)) return Promise.resolve();
  lastSync = Date.now();
  syncing = (async () => {
    for (const p of linked) {
      try { await syncOne(p.id); delete syncErr[p.id]; } catch (e) {
        const hold = e && (e.busy || e.limited || e.full);
        syncErr[p.id] = hold ? "busy" : e && e.newer ? "newer" : e && e.big ? "big" : "offline";
        if (hold) store.device.set("syncHold", tomorrow());
      }
    }
  })().finally(() => { syncing = null; linkStatusUI(); });
  linkStatusUI();
  return syncing;
}
// At the end of a run, once its last saves are in.
const syncSoon = () => setTimeout(() => syncAll(), 1500);
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastSync >= SYNC_AGAIN_MS) syncAll(); });

function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : "on " + new Date(t).toLocaleDateString();
}
// The quiet status, for the player playing.
function linkStatusText() {
  const link = linkOf(PID), err = syncErr[PID];
  if (!link) return { on: false, text: "Not linked with another device yet" };
  if (syncing && !err) return { on: true, text: "Linked · syncing…" };
  if (err === "busy") return { on: false, text: "Linked · sync busy. Saved on this device, will sync later" };
  if (err === "newer") return { on: false, text: "Linked · another device has a newer Sumgeon. Saved on this device, will sync once this one updates" };
  if (err === "big") return { on: false, text: "Linked · too big to sync. Saved on this device" };
  if (err) return { on: false, text: "Linked · saved on this device, will sync when online" };
  return { on: true, text: link.at ? "Linked · synced " + ago(link.at) : "Linked · will sync soon" };
}
function linkStatusUI() {
  const el = $("linkStatus");
  if (!el) return;
  const s = linkStatusText();
  el.textContent = s.text; el.classList.toggle("on", s.on);
}
// What Send and Receive say when the service couldn't be reached or turned it away.
const SEND_TROUBLE = {
  busy: "The sync service is busy. Try again later.",
  newer: "Another device has a newer Sumgeon. Close Sumgeon and open it again to update, then try again.",
  big: "This player's progress is too big to sync. It's still saved on this device.",
  offline: "Couldn't reach the sync service. Check the connection, then try again."
};

function linkHTML() {
  const back = '<button class="link back" type="button" data-back>‹ Back</button>';
  if (linkView === "send") return `${back}
    <p class="step">Scan this on the other device</p>
    <p class="pnote" id="sendMsg" role="status">Getting the code ready…</p>
    <button class="small" type="button" id="sendRetry" hidden>Try again</button>
    <div id="sendBox" class="send-box" hidden>
      <div class="link-qr" id="sendQr" role="img" aria-label="Link code"></div>
      <p class="pnote center">On the other device: ⚙ Settings → Players → <b>Get a player from another device</b>.</p>
      <div class="row-btns"><button class="small" type="button" id="sendShare"${typeof navigator.share === "function" ? "" : " hidden"}>Share…</button><button class="small" type="button" id="sendCopy">Copy link</button></div>
      <p class="pnote center fine">Anyone with this code can change this player's progress. Show it only on your own devices.</p>
    </div>`;
  if (linkView === "recv") {
    const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    return `${back}
    ${G.arrivedLink && !installed ? `<div class="arrive"><p class="pnote">This page opened with a link code. If Sumgeon is on your Home Screen, copy the link, then open Sumgeon there: ⚙ Settings → Players → Get a player → Paste link. Or link it right here, if you play in this browser.</p><button class="small" type="button" id="arriveCopy">Copy link</button></div>` : ""}
    <div id="recvScan">
      <p class="step">Scan the code on the other device</p>
      <div class="scan-box" id="scanBox" hidden>
        <div class="scan-view"><video id="scanVideo" playsinline muted aria-label="Camera"></video><div class="scan-got" role="status"><span aria-hidden="true">✓</span>Got it!</div></div>
        <p class="pnote center">Blurry? Hold it a little farther away.</p>
      </div>
      <p class="pnote" id="receiveMsg" role="status"></p>
      <div class="row-btns"><button class="small" type="button" id="scanAgain" hidden>Use the camera</button><button class="small" type="button" id="pasteBtn">Paste link instead</button></div>
    </div>
    <div id="receiveBox" hidden></div>`;
  }
  return `<p class="pnote">Linked devices share a player's progress, through a small server that keeps a sealed copy. Without the code no one can read it, the server included, and it holds no names. Each device keeps its own copy and plays offline.</p>
    <p class="link-status" id="linkStatus" role="status"></p>
    <div class="list">
      <button class="list-link" type="button" id="goSend"><span class="task-ico" aria-hidden="true">📲</span><span><b>Play on another device too</b><small>Show a code for the other device to scan.</small></span><i aria-hidden="true">›</i></button>
      <button class="list-link" type="button" id="goRecv"><span class="task-ico" aria-hidden="true">📥</span><span><b>Get a player from another device</b><small>Scan the code it shows, or paste its link.</small></span><i aria-hidden="true">›</i></button>
    </div>`;
}
// Shows a task (null: the list of tasks), with the player cards hidden while one is open.
function showLink(view) {
  if (linkView === "recv" && view !== "recv") endScan();
  linkView = view;
  if (!view) { incoming = null; G.arrivedLink = null; }
  const box = $("linkBox");
  if (!box) return;
  box.innerHTML = linkHTML();
  $("playersGrp").hidden = !!view;
  box.querySelectorAll("[data-back]").forEach((b) => { b.onclick = () => showLink(null); });
  if (!view) {
    linkStatusUI();
    $("goSend").onclick = () => { showLink("send"); prepareSend(); };
    $("goRecv").onclick = () => { showLink("recv"); startScan(); };
  }
  if (view === "send") {
    $("sendRetry").onclick = prepareSend;
    $("sendShare").onclick = () => navigator.share({ url: G.sendUrl }).catch(() => {});
    $("sendCopy").onclick = () => copyButton($("sendCopy"), G.sendUrl);
  }
  if (view === "recv") {
    $("scanAgain").onclick = startScan;
    $("pasteBtn").onclick = pasteLink;
    if ($("arriveCopy")) $("arriveCopy").onclick = () => copyButton($("arriveCopy"), linkFor(siteURL(), G.arrivedLink));
  }
  $("ov").scrollTop = 0;
}
const siteURL = () => location.origin + location.pathname;
function copyButton(btn, text) {
  const was = btn.textContent;
  Promise.resolve().then(() => navigator.clipboard.writeText(text))
    .then(() => { btn.textContent = "Copied!"; }, () => { btn.textContent = "Couldn't copy"; })
    .then(() => setTimeout(() => { btn.textContent = was; }, 2000));
}
// Send: makes the player's key the first time (that links them), saves them to the service, then
// shows the code. Until they're saved there, a code would bring nothing, so it waits.
async function prepareSend() {
  $("sendBox").hidden = true; $("sendRetry").hidden = true;
  $("sendMsg").textContent = "Getting the code ready…";
  const id = PID;
  let link = linkOf(id);
  if (!link) { link = { key: newKey() }; store.player(id).set("link", link); }
  if (syncing) await syncing;
  await syncAll(true);
  if (linkView !== "send" || !$("sendMsg")) return;
  const err = syncErr[id];
  if (err) { $("sendMsg").textContent = SEND_TROUBLE[err] || SEND_TROUBLE.offline; $("sendRetry").hidden = false; return; }
  G.sendUrl = linkFor(siteURL(), link.key);
  $("sendMsg").textContent = "";
  $("sendBox").hidden = false;
  try {
    const Q = await import("../vendor/qrcode-1.5.4.js");
    if ($("sendQr")) $("sendQr").innerHTML = linkQR(Q, G.sendUrl);
  } catch (e) { if ($("sendQr")) $("sendQr").hidden = true; }
}
// Receive: the camera starts at once; a key can also come from a pasted link, or a link this page
// was opened with. Then one question: who is this?
function endScan() {
  if (stopScan) stopScan();
  stopScan = null;
  if ($("scanBox")) { $("scanBox").hidden = true; $("scanBox").classList.remove("found"); }
}
async function startScan() {
  endScan();
  $("scanBox").hidden = false; $("scanAgain").hidden = true; $("receiveMsg").textContent = "";
  try {
    const { scan } = await import("./scan.js");
    // ?scandebug: what the camera gives and what the reader sees, under the camera.
    let dbg = null;
    if (new URLSearchParams(location.search).has("scandebug") && $("scanBox")) {
      dbg = document.createElement("div"); dbg.style.cssText = "display:grid;gap:4px;justify-items:center;font:12px/1.3 ui-monospace,monospace;color:var(--muted)";
      dbg.innerHTML = '<pre style="margin:0;white-space:pre-wrap"></pre><canvas style="width:160px;height:160px;border:1px solid var(--line)"></canvas><div class="row-btns"><button type="button" class="small" id="scanReport">📋 Copy report</button><button type="button" class="small" id="scanFrame">🖼️ Copy frame</button></div>';
      $("scanBox").appendChild(dbg);
      // A report to paste into a message: the device, the camera, and each zoom's reads (how
      // many, how sharp, how bright, any found), since a screenshot is hard to take mid-scan.
      dbg.log = {};
      dbg.querySelector("#scanReport").onclick = () => {
        const z = Object.entries(dbg.log).map(([k, v]) => `${k}: ${v.n} reads, sharp ${(v.sharp / v.n).toFixed(1)}, luma ${Math.round(v.luma / v.n)}, found ${v.found}, ${Math.round(v.ms / v.n)} ms`).join("\n");
        const text = `Sumgeon scan report ${BUILD}\n${navigator.userAgent}\nscreen ${screen.width}×${screen.height} @${devicePixelRatio}\n${dbg.last || ""}\n${z}`;
        const b = dbg.querySelector("#scanReport");
        navigator.clipboard.writeText(text).then(() => { b.textContent = "✓ Copied"; }, () => { dbg.querySelector("pre").textContent = text; b.textContent = "Select the text above"; });
      };
      // The last full-size picture the reader saw, as a PNG, to paste into a message (the item is
      // made inside the tap, its picture a promise, as Safari needs).
      dbg.frame = document.createElement("canvas");
      dbg.querySelector("#scanFrame").onclick = () => {
        const b = dbg.querySelector("#scanFrame"), f = dbg.frame;
        if (!f.width) { b.textContent = "No frame yet"; return; }
        const png = new Promise((ok) => f.toBlob(ok, "image/png"));
        try {
          navigator.clipboard.write([new ClipboardItem({ "image/png": png })]).then(() => { b.textContent = "✓ Frame copied"; }, () => { b.textContent = "Couldn't copy"; });
        } catch (e) { b.textContent = "Couldn't copy"; }
      };
    }
    const stop = await scan($("scanVideo"), (text, freeze) => {
      const k = keyFromLink(text);
      if (dbg) dbg.querySelector("pre").textContent += "\nread: " + String(text).slice(0, 60) + (k ? " (a link)" : " (not a link)");
      if (k) found(k, freeze);
      return !!k;
    }, dbg ? (info, c) => {
      dbg.last = Object.entries(info).map(([a, b]) => a + ": " + b).join("\n");
      dbg.querySelector("pre").textContent = dbg.last;
      const L = dbg.log[info.zoom + " " + info.size] || (dbg.log[info.zoom + " " + info.size] = { n: 0, sharp: 0, luma: 0, found: 0, ms: 0 });
      L.n++; L.sharp += info.sharp; L.luma += parseInt(info.luma, 10); L.ms += info.ms; if (info.found !== "none") L.found++;
      const t = dbg.querySelector("canvas"); t.width = 160; t.height = 160; t.getContext("2d").drawImage(c, 0, 0, 160, 160);
      if (info.size === "full" && c.width > 600) { dbg.frame.width = c.width; dbg.frame.height = c.height; dbg.frame.getContext("2d").drawImage(c, 0, 0); }
    } : undefined);
    if (linkView !== "recv" || incoming || !$("scanBox")) stop(); // left meanwhile
    else stopScan = stop;
  } catch (e) {
    endScan();
    if (!$("scanAgain")) return;
    $("scanAgain").hidden = false;
    $("receiveMsg").textContent = "Couldn't use the camera. Paste the link instead, or allow the camera and try again.";
  }
}
// Found: the frame it was read from stays, the code outlined, with "Got it!", for a moment
// before "Who is this?", so it's plain what happened.
function found(key, freeze) {
  const box = $("scanBox"), still = freeze("#ffc93c");
  still.className = "scan-still"; still.setAttribute("aria-hidden", "true");
  box.querySelector(".scan-view").insertBefore(still, box.querySelector(".scan-got"));
  box.classList.add("found");
  stopScan = null; // the scanner turns the camera off itself
  setTimeout(() => { if (linkView === "recv" && $("receiveBox")) gotKey(key); }, 1100);
}
async function pasteLink() {
  endScan();
  let text = null;
  try { text = await navigator.clipboard.readText(); } catch (e) { text = window.prompt("Paste the link from the other device:"); }
  const k = keyFromLink(text);
  if (k) gotKey(k);
  else { $("scanAgain").hidden = false; $("receiveMsg").textContent = "No link code there. On the other device: ⚙ Settings → Players → Play on another device too → Copy link."; }
}
const hasProgress = (id) => { const d = readPlayer(id); return Object.keys(d.facts || {}).length > 0 || Object.keys(d.wings || {}).length > 0 || (d.wallet || 0) > 0; };
function gotKey(key) {
  endScan();
  const list = store.profiles();
  if (list.some((p) => (linkOf(p.id) || {}).key === key)) {
    $("receiveMsg").textContent = "That player is already on this device.";
    $("scanAgain").hidden = false;
    return;
  }
  incoming = key;
  // A player here who's linked already keeps their own link; the rest can be this one.
  const here = list.filter((p) => !linkOf(p.id));
  const pick = hasProgress(PID) || linkOf(PID) ? "new" : PID;
  const row = (value, art, name, sub) => `<label class="choice"><input type="radio" name="recvWho" value="${esc(value)}"${value === pick ? " checked" : ""}><span class="pav">${art}</span><span class="pname"><b>${name}</b><small>${sub}</small></span></label>`;
  $("recvScan").hidden = true;
  const box = $("receiveBox");
  box.hidden = false;
  box.innerHTML = `<p class="step">Who is this?</p>
    <div class="list choices">${here.map((p) => {
      const h = p.id === PID ? team : (store.player(p.id).get("heroes", null) || {});
      const art = h.captain != null ? heroSvg(HEROES[h.captain], { color: h.color || null }) : '<span class="pnone" aria-hidden="true">?</span>';
      return row(p.id, art, esc(displayName(list, p.id)), "The same player as on this device");
    }).join("")}${row("new", '<span class="pnone" aria-hidden="true">+</span>', "Someone new", "Adds them to this device")}</div>
    <div class="choices-how" id="recvHow" hidden>
      <label class="choice"><input type="radio" name="recvHow" value="merge" checked><span class="pname"><b>Keep both</b><small>Their progress and the progress here add up.</small></span></label>
      <label class="choice"><input type="radio" name="recvHow" value="replace"><span class="pname"><b>Replace</b><small>The progress here goes; theirs takes its place.</small></span></label>
    </div>
    <label class="recv-name" id="recvNameBox" hidden>Their name <input type="text" id="recvName" maxlength="24" placeholder="Optional" autocomplete="off" autocorrect="off" spellcheck="false"></label>
    <p class="pnote" id="recvMsg" role="status"></p>
    <button class="small primary wide" type="button" id="recvGo">Link</button>`;
  const show = () => {
    const who = (box.querySelector("input[name=recvWho]:checked") || {}).value;
    $("recvHow").hidden = !who || who === "new" || !hasProgress(who);
    $("recvNameBox").hidden = who !== "new";
    $("recvMsg").textContent = "";
  };
  box.querySelectorAll("input[name=recvWho]").forEach((r) => { r.onchange = show; });
  show();
  $("recvGo").onclick = () => linkIncoming();
}
async function linkIncoming() {
  const key = incoming, box = $("receiveBox");
  const who = (box.querySelector("input[name=recvWho]:checked") || {}).value;
  const how = (box.querySelector("input[name=recvHow]:checked") || {}).value || "merge";
  if (!who) { $("recvMsg").textContent = "Pick who this is."; return; }
  $("recvGo").disabled = true; $("recvMsg").textContent = "Linking…";
  let saved;
  try {
    if (syncing) await syncing;
    saved = await remoteVersion({ fetch: net, url: SYNC_AT, keys: await keysFor(key) });
  } catch (e) {
    if (!$("recvGo")) return;
    $("recvGo").disabled = false;
    $("recvMsg").textContent = e && e.busy ? SEND_TROUBLE.busy : SEND_TROUBLE.offline;
    return;
  }
  // Nothing saved for it (an old code whose copy expired; a code just shown always has the player
  // saved): linking would bring nothing, and Replace would clear this device.
  if (!saved) {
    if (!$("recvGo")) return;
    $("recvGo").disabled = false;
    $("recvMsg").textContent = "Nothing is saved for that player yet. Open Sumgeon on the other device, show the code again, then scan it.";
    return;
  }
  let target = who;
  if (who === "new") target = store.addProfile($("recvName").value);
  else if (how === "replace" || !hasProgress(who)) store.player(who).wipe(); // theirs takes its place
  else store.player(who).clear("syncBase"); // kept, and merged in at the first sync
  store.player(target).set("link", { key });
  // A first sync is a merge (sync.js adopt): the linked player's settings and hero come along,
  // and what was earned on each device adds up.
  try { await syncOne(target); delete syncErr[target]; } catch (e) { syncErr[target] = e && e.busy ? "busy" : "offline"; } // otherwise it syncs next launch
  showLink(null);
  if (target === PID) { loadPlayer(); G.running = false; newRun(); loadMonster(0, true); menu(); }
  else switchTo(target);
}
// Opened with a link code (#link=…, from the Camera app or a pasted link): out of the address bar
// at once, then Receive opens over the start screen (welcomeLink, at launch).
G.arrivedLink = keyFromLink(location.hash);
if (G.arrivedLink) history.replaceState(null, "", location.pathname + location.search);
function welcomeLink() {
  if (!G.arrivedLink) return;
  const key = G.arrivedLink;
  settings(false, "players");
  showLink("recv");
  gotKey(key);
}

// After a win, what's left to open the Wings that come after this one, if they're still locked.
function nextWingHint() {
  const open = openWings(progress, recs, st.start), next = WINGS.filter((x) => x.after === wing().id && !open.includes(x.id));
  if (!next.length) return "";
  const t = toOpen(next[0], progress, recs);
  return `<p>To open <strong>${next.map((x) => x.name).join("</strong> and <strong>")}</strong>, learn ${Math.round(t.need * 100)}% of the facts here. You're at ${Math.round(t.share * 100)}%.</p>`;
}
// The descent (descent.js): "Enter the dungeon" (mode "enter") and "Go deeper" ("deeper") first
// drop down through the strata to the depth, then start the run, exactly as without it. The
// opening lines start on the tap (speech has to start in a tap on iOS), so start() doesn't say
// them again. The start card falls away as it begins.
// How long the room shows empty after the descent before the first monster arrives.
const AFTER_DESCENT_MS = 1300;
const FACT_AT = new URLSearchParams(location.search).get("fact"), FACT_AGAIN = new URLSearchParams(location.search).has("again");
// ?depth=N enters at that depth (the boss powering up at 3 and 4, a mega boss at 5), for testing.
const DEPTH_AT = Math.max(0, Math.floor(Number(new URLSearchParams(location.search).get("depth"))) || 0);
const FLOOR_AT = Math.max(0, Math.min(6, Number(new URLSearchParams(location.search).get("floor")) || 0)), MONSTER_AT = new URLSearchParams(location.search).get("monster");
// rift: into the Legendary Rift (riftOf), at its depth.
function descend(depth, mode, rift) {
  if (descending()) return;
  // Achievements earned since the last descent play first, one card each (DESIGN.md §14.1).
  const cards = achievementQueue();
  if (cards.length) { achievementCards(cards, 0, { mode, done: () => descend(depth, mode, rift) }); return; }
  const d = depth || DEPTH_AT || deepest(wing(), progress), enter = mode === "enter";
  if (GLASS) farFor(wing().id); // the fight's backdrop decodes during the fall
  G.onMenu = false; // no update reload, no stratum double-tap, mid-descent
  stopSpeech(); openingLines(enter, d, rift);
  const ov = $("ov");
  ov.classList.add("leaving");
  const fell = setTimeout(() => { ov.classList.remove("leaving"); hide(); }, reduced() ? 0 : 450);
  // A mega boss's depth says so as it lands (DESIGN.md §4.3), and so does the Legend (§14.2).
  playDescent({ wing: wing(), depth: d, mode, reduced: reduced(), scene: enter ? sceneNow() : null, title: enter ? PHRASE.enter : `Depth ${d}`, sub: enter ? `${wing().name} · Depth ${d}` : wing().name, mega: rift ? "🌀 " + PHRASE.rift : legendNow(wing(), d) ? "🌟 " + PHRASE.legendAwaits : isMega(d) ? "👑 " + PHRASE.megaAhead : "", legend: !!rift || legendNow(wing(), d), golden: WINGS.filter((x) => legendBeaten(x, progress)).map((x) => x.id) },
    () => { clearTimeout(fell); ov.classList.remove("leaving"); start(d, enter, true, reduced() ? 300 : AFTER_DESCENT_MS, rift); });
}
// What's said as a run begins: "Now entering the Sumgeon!" (from the start screen), then the depth.
function openingLines(enter, d, rift) {
  if (enter) say("p", PHRASE.enter, false, null, ENTER_FX);
  const w = wing();
  say("p", wingEnter(w), false, null, ENTER_FX); // "The Balance Hall stratum!", echoing like the entrance
  if (d > 1 && d <= DEPTH_MAX_SPOKEN) say("p", depthLine(d), false, null, ENTER_FX); // "Depth two!" echoes like the entrance
  if (rift) say("p", PHRASE.rift, false, null, ENTER_FX);
  else if (legendNow(w, d)) say("p", PHRASE.legendAwaits, false, null, ENTER_FX);
  else if (isMega(d)) say("p", PHRASE.megaAhead, false, null, ENTER_FX);
}
// enter: from the start screen's "Enter the dungeon", which says so first. voiced: the descent
// already said the opening lines.
// pause (ms): after the descent, the room shows empty for a moment before the first monster
// arrives (AFTER_DESCENT_MS), so the landing and the monster don't run together.
function start(depth, enter, voiced, pause, rift) {
  G.onMenu = false;
  G.rift = !!rift; // the Legendary Rift (riftOf): one floor, nothing lost, its best score kept
  const old = store.player(PID).get("run", null);
  if (old) dropRun(old); // a run left behind isn't picked up: its armed items go back in the bag
  shareRun(null); // nor is one exited on another device
  hide(); hideScene();
  newRun(depth, G.rift); farIn();
  G.waitFrom = G.rift ? null : waitFrom(PATHS[wing().id], stepsNow().window);
  if (!G.rift) shopRestock(); // Trollar's clothing changes after each run
  G.shopping = null;
  Object.assign(G, { hearts: band().hearts, streak: 0, solved: 0, tries: 0, running: true, retry: [], recent: [], next: false, paused: null, runStars: 0,
    fx: {}, chest: null, news: [] });
  MR = freshRun();
  musicNow();
  if (!voiced) { stopSpeech(); openingLines(enter, G.depth, G.rift); }
  const go = () => {
    if (!G.running) return;
    // ?monster=Tick-Tockus puts that monster on the first floor (or the ?floor= one); ?floor=4
    // starts on that floor. For testing.
    if (MONSTER_AT) { const m = MON.find((x) => x.n === MONSTER_AT) || allLooks().find((x) => x.n === MONSTER_AT); if (m) G.floors[FLOOR_AT ? FLOOR_AT - 1 : 0] = m; }
    loadMonster(FLOOR_AT ? FLOOR_AT - 1 : 0);
    // The player's first fight: how to attack, before the first problem is read (until they answer).
    if (once("hit")) say("p", PHRASE.hitHow, false, () => !G.tries && G.running);
    newProblem();
  };
  // The last run's problem goes, whatever it was: its answer, a spell's pad and its drawing, an
  // open hint, a badge (after a boss, Go deeper showed the winning answer, or the spell, for a
  // moment before the new run's first problem).
  clearProblem();
  if (!pause) return go();
  // The room shows empty: the nameplate too, which still named the start screen's monster, and
  // the run's own hearts (they showed the last run's until the monster came).
  G.busy = true; $("mon").innerHTML = ""; $("prob").innerHTML = "";
  heartsUI(); streakUI();
  $("arena").classList.add("empty");
  setTimeout(() => { $("arena").classList.remove("empty"); go(); }, pause);
}

/* ---------- update checking ----------
   When the game wakes up (back to the tab or the Home Screen app) and every 15 minutes, it asks
   for version.json (written by scripts/stamp.mjs). If a newer version is deployed, it reloads at
   the next safe moment: on the start screen, never during a run. Progress is saved as it goes.
   Locally the badge reads the stand-in (DEV_SHA, js/build.js) and there's nothing to check. */
const BUILD = $("buildSha") ? $("buildSha").textContent.trim() : DEV_SHA;
let updateReady = false, lastCheck = 0;
async function checkUpdate() {
  if (BUILD === DEV_SHA || updateReady || Date.now() - lastCheck < 5e3) return; // not twice in a moment (focus and wake arrive together)
  lastCheck = Date.now();
  try {
    const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return;
    const v = await r.json();
    // Once per new version: if the page still looks old after reloading for it, don't loop.
    let tried = null;
    try { tried = sessionStorage.getItem("sumgeon:update"); } catch (e) { /* no session storage */ }
    if (v.sha && v.sha !== BUILD && tried !== v.sha) { updateReady = v.sha; applyUpdate(); }
  } catch (e) { /* offline: try again later */ }
}
// Reloads if an update is waiting and the start screen is up. The address gets the new version,
// so the browser can't hand back its cached copy of the old page.
function reloadForUpdate() {
  try { sessionStorage.setItem("sumgeon:update", updateReady); } catch (e) { /* fine */ }
  const u = new URL(location.href);
  u.searchParams.set("v", updateReady);
  // A short fade to the launch color first (styles.css html.reloading), where the new page fades
  // in from, so the start screen doesn't blink off and on.
  const go = () => location.replace(u.toString());
  if (reduced() || document.hidden) return go();
  document.documentElement.classList.add("reloading");
  setTimeout(go, 160);
  setTimeout(() => document.documentElement.classList.remove("reloading"), 4000); // if the reload never comes
}
function applyUpdate() { if (updateReady && !G.running && G.onMenu) reloadForUpdate(); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
addEventListener("focus", checkUpdate);
addEventListener("pageshow", checkUpdate);
setInterval(checkUpdate, 15 * 60e3);

/* ---------- offline play ----------
   sw.js keeps the game and its voice for offline play (CLAUDE.md "Offline"). A new version takes
   over as soon as it's installed: every file the page loads is stamped with its version, so an
   open page keeps working, and checkUpdate still reloads at the start screen as above. Locally
   ("dev") the worker is network-first for everything; the page tells it what loaded before it took
   over, so even the first visit works offline. */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* no offline play: the game still works */ });
  if (BUILD === DEV_SHA) navigator.serviceWorker.ready.then((reg) => {
    const here = location.origin, urls = [location.href].concat(performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.startsWith(here)));
    if (reg.active) reg.active.postMessage({ warm: urls });
  }).catch(() => {});
}

/* ---------- no accidental zoom ----------
   Safari zooms on a pinch even with maximum-scale=1, so pinches are stopped here. Double-tap zoom
   is off through touch-action: manipulation in styles.css, which keeps fast taps (1, 1 for 11)
   working. Kids tap fast and rest a second finger on the screen. */
// iPadOS still zoomed now and then (seen twice on an iPad mini): its pinch is stopped at every
// stage, and double-tap is off on every element (styles.css *), not just the page, since a
// scrolling box doesn't take it from the page. (A second finger's touchstart is left alone: a kid's
// tap with another finger resting on the screen still counts.)
for (const g of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(g, (e) => e.preventDefault(), { passive: false });
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

/* ---------- Chompers acts out the symbol (🐊 Big Bite; poses in chomp.js) ----------
   His mouth is the < or > symbol. A tap on < = > turns him (a quick flip, mirrored on x) so the
   mouth opens to the side the symbol opens to, or shuts it flat for =. The problem line keeps the
   plain symbol. Hit! plays the act: a right answer chomps the bigger side (it shrinks away
   toward him, then its digits fly as usual), a right = is a happy bounce, and
   a wrong one snaps at the picked side, clacks and turns the right way before the miss. "Which
   is more" (the Cellar) turns and chomps when the answer goes in. With reduced motion, only the
   end pose. Input waits (G.busy) through the act, about half a second. */
const onChompers = () => { const m = G.floors && G.floors[G.floor]; return !!m && (m.base || m.n) === "Chompers" && G.hp > 0; };
let chompSeq = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// The pose for the answer typed, or null (not Chompers, or not a comparison).
function chompFor(p, input) {
  if (!onChompers()) return null;
  if (p.op === "○" && p.sym) return chompPose(input, p.sym);
  if (p.op === "more") return morePose(p.x, p.y, input);
  if (p.op === "less") return lessPose(p.x, p.y, input);
  return null;
}
// Draws him with his mouth opening "left" or "right", or "shut" (=, keeping the way he faced),
// its jaws k open (1 open, 0 closed).
function chompDraw(mouth, k = 1) {
  const el = $("mon"), m = G.floors[G.floor], face = mouth === "shut" ? G.chompFace : mouth;
  el.innerHTML = monsterArt(Object.assign({}, m, { jaw: mouth === "shut" ? { o: 0, gap: CHOMP_SHUT.gap * k } : { o: k } }));
  el.classList.toggle("face-l", face === "left");
  G.chomp = mouth; G.chompFace = face;
  return el.querySelector("svg");
}
// Turns him to a pose: squeezed edge-on, the drawing swapped, and out again (FLIP_MS). Opening or
// shutting while facing the same way is a squash instead.
function chompTurn(mouth) {
  if (!onChompers() || !mouth || mouth === G.chomp) return Promise.resolve();
  const seq = ++chompSeq, sv = $("mon").querySelector("svg"), face = mouth === "shut" ? G.chompFace : mouth;
  if (reduced() || !sv || !sv.animate) { chompDraw(mouth); return Promise.resolve(); }
  const s0 = G.chompFace === "left" ? -1 : 1, s1 = face === "left" ? -1 : 1, mid = s0 !== s1 ? "scaleX(0)" : `scale(${s0 * 1.08}, .8)`;
  return sv.animate([{ transform: `scaleX(${s0})` }, { transform: mid }], { duration: FLIP_MS / 2, easing: "ease-in", fill: "forwards" }).finished.then(() => {
    if (seq !== chompSeq || !onChompers()) return;
    return chompDraw(mouth).animate([{ transform: mid }, { transform: `scaleX(${s1})` }], { duration: FLIP_MS / 2, easing: "ease-out" }).finished;
  }).catch(() => {});
}
// The bigger number eaten: it shrinks away toward Chompers.
function eatSide(side) {
  const el = side && $("prob").querySelector(`.side[data-side="${side[0]}"]`);
  if (!el) return Promise.resolve();
  if (reduced() || !el.animate) { el.style.visibility = "hidden"; return Promise.resolve(); }
  const a = centerOf(el), b = centerOf($("mon"));
  return el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(0)`, opacity: 0.3 }],
    { duration: EAT_MS, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
}
// Plays the act for a pose (chomp.js chompPose). Resolves when the hit (or the miss) can go on.
async function chompAct(pose) {
  if (!pose || !onChompers()) return;
  if (reduced()) {
    if (pose.act === "chomp") { sfx.chomp(); eatSide(pose.eat); } else if (pose.act === "bounce") sfx.chomp(true); else sfx.clack();
    chompDraw(pose.right ? pose.mouth : pose.settle || G.chomp);
    return;
  }
  await chompTurn(pose.mouth); // already turned by the tap; "which is more" turns now
  const el = $("mon"), mouth = G.chomp;
  if (pose.act === "bounce") {
    sfx.chomp(true);
    await el.animate([{ transform: "none" }, { transform: "translateY(-12%) scale(1.04, .96)", offset: 0.3 }, { transform: "translateY(0) scale(1.06, .9)", offset: 0.55 },
      { transform: "translateY(-5%)", offset: 0.8 }, { transform: "none" }], { duration: 420, easing: "ease-out" }).finished.catch(() => {});
    return;
  }
  // Snap: the jaws open and shut twice, lunging at the side bitten (or in place).
  const dir = pose.bite === "left" ? -1 : pose.bite === "right" ? 1 : 0, snapMs = SNAP.length * SNAP_MS;
  el.animate([{ transform: "none" }, { transform: `translateX(${dir * 14}%) rotate(${dir * 3}deg)`, offset: 0.35 }, { transform: `translateX(${dir * 10}%)`, offset: 0.75 }, { transform: "none" }],
    { duration: snapMs + 140, easing: "ease-out" });
  const eaten = pose.eat ? eatSide(pose.eat) : Promise.resolve();
  for (let i = 0; i < SNAP.length; i++) {
    chompDraw(mouth, SNAP[i]);
    if (i === 1) { if (pose.act === "chomp") sfx.chomp(); else sfx.clack(); }
    await wait(SNAP_MS);
  }
  chompDraw(mouth, pose.right ? 1 : mouth === "shut" ? 1 : 0.6);
  if (pose.right) { await eaten; await wait(90); return; }
  // Wrong: a sad beat, then he turns the right way as the miss shows the answer.
  await wait(150);
  if (pose.settle === G.chomp) chompDraw(pose.settle); else await chompTurn(pose.settle);
}

/* ---------- input ---------- */
// How many digits can be typed: four, or seven for the Forge's big numbers (a problem with a
// number past 999, or an answer past 9999), so the box never tells how long the answer is.
// Up to 10 digits for 5th grade's billions (fifth.js: 2,000,450,000).
const digitsMax = (p) => { const n = p ? Math.max(p.x || 0, p.y || 0, Number(p.ans) || 0, p.n || 0, p.whole || 0) : 0; return n >= 1e6 ? 10 : n >= 1000 ? 7 : 4; };
function press(k) {
  if (G.next && k === "go") return nextAfterMiss();
  if (G.busy) return;
  if (G.cur && (G.cur.spell || G.cur.draw)) {
    if (k === "go") return G.cur.draw ? castShape() : castSpell();
    if (k === "clear" || k === "del") { sfx.tick(); sigilReset(); }
    return; // digits wait for the number pad
  }
  // The coordinate plane (the Pyramid's): Clear takes the dot away, Hit! answers once there is one.
  if (G.cur && G.cur.grid) {
    if (k === "go") return G.point ? submit() : undefined;
    if (k === "clear" || k === "del") { sfx.tick(); G.point = null; G.input = ""; planeUI(); }
    return;
  }
  if (G.cur && G.cur.slots && G.slot) return slotPress(k);
  if (G.cur && G.cur.make && G.make) return makeTap(k);
  // Three keys (Bigger, Smaller, Same; Always, Sometimes, Never): a tap answers, as True or False.
  if (G.cur && G.cur.choices) return tfPress(key3Of(G.cur.choices, k) || k);
  // A decimal (the Pyramid's . key): one point, to the thousandths (keypads.js typeDecimal).
  if (G.cur && G.cur.dec && k !== "go") { if (!/^[0-9.]$/.test(k) && k !== "del") return; sfx.tick(); G.input = typeDecimal(G.input, k); return ansUI(); }
  // True or false: a tap answers at once, after a brief press on the key (no Hit!, no delete).
  if (G.cur && (G.cur.op === "✓" || G.cur.op === "P" || (G.cur.op === "ℓ" && G.cur.sym) || (G.cur.op === "◇" && (G.cur.kind === "which" || G.cur.kind === "is")))) return tfPress(k);
  if (G.fix && !G.fix.swapped && k !== "go") fixSwap();
  if (k === "go") return submit();
  const cmp = !!(G.cur && G.cur.sym), sym = "<=>".includes(k);
  if (k !== "del" && sym !== cmp) return; // digits for numbers, < = > for comparisons
  sfx.tick();
  // Ones first (onesFirst: stacked in columns, or anything on Margot-Rythm's floor): typed right to
  // left, as it's worked on paper. Each digit goes in the next column to the left; delete takes back
  // the last one typed.
  const rtl = onesFirst(G.cur);
  if (k === "del") G.input = rtl ? G.input.slice(1) : G.input.slice(0, -1);
  else if (sym) { G.input = k; chompTurn(mouthOf(k)); }
  else if (rtl) { if (G.input.length < stackWidth(G.cur)) G.input = k + G.input; }
  else if (G.input.length < digitsMax(G.cur)) G.input = (G.input === "0" ? "" : G.input) + k;
  ansUI();
}
// True or false (the Equal Twins): T or F, the key pressed in for a moment while the pad takes no
// more taps, then it's answered.
const TF_PRESS_MS = 160;
function tfPress(k) {
  // A 3D shape: a tile, or 1 to 4 on a keyboard (the tiles in order).
  if (G.cur.op === "◇" && G.cur.kind === "which" && /^[1-4]$/.test(k)) k = pickOrder(G.cur)[Number(k) - 1];
  const keys = G.cur.choices ? keys3(G.cur.choices).map((x) => x[0]) : G.cur.op === "◇" && G.cur.kind === "which" ? SOLID_IDS : [...(isYesNo(G.cur) ? "YN" : G.cur.op === "P" ? "PC" : G.cur.op === "ℓ" ? lengthKeys(G.cur).map((x) => x[0]).join("") : "TF")];
  if (!keys.includes(k)) return;
  sfx.tick();
  G.input = k; G.busy = true;
  const pad = $("pad"), key = pad.querySelector(`[data-k="${k}"]`);
  if (key) key.classList.add("pressed");
  pad.classList.add("locked");
  setTimeout(() => { pad.classList.remove("locked"); if (key) key.classList.remove("pressed"); G.busy = false; submit(); }, TF_PRESS_MS);
}
// Making an amount (Trollar, coins.js makeFact): a coin in the tray ("c:q") goes on the counter,
// up to MAKE_MAX; a coin on the counter ("t:3") comes back; Clear takes them all, delete (a
// keyboard's Backspace) the last; Make! answers with what they make, as if it were typed (so a
// right one hits for the amount and its digits fly). The total is never shown: counting it is
// the math.
function makeTap(k) {
  if (k === "go") {
    if (!G.make.length) return;
    G.input = String(worth(countCoins(G.make)));
    return submit();
  }
  if (k.startsWith("c:")) {
    if (!G.cur.use.includes(k[2]) || G.make.length >= MAKE_MAX) return;
    G.make.push(k[2]); sfx.coins(1);
  } else if (k.startsWith("t:")) { G.make.splice(Number(k.slice(2)), 1); sfx.tick(); }
  else if (k === "clear") { if (!G.make.length) return; G.make = []; sfx.tick(); }
  else if (k === "del") { if (!G.make.pop()) return; sfx.tick(); }
  else return;
  $("hintBtn").classList.remove("nudge");
  makeUI(k.startsWith("c:"));
}
const countCoins = (list) => { const c = { q: 0, d: 0, n: 0, p: 0 }; list.forEach((k) => c[k]++); return c; };
// The counter: each coin put down, in the order it went down, a button that takes it back. Smaller
// once there are many, so all of them fit its two rows on an iPhone SE.
function makeUI(added) {
  const box = $("mkCounter");
  if (!box || !G.make) return;
  box.classList.toggle("many", G.make.length > 14);
  box.innerHTML = G.make.map((k, i) => `<button type="button" data-k="t:${i}" class="mkc mk-${k}${added && i === G.make.length - 1 && !reduced() ? " pop" : ""}" aria-label="${coinOf(k).name}, tap to take it back">${coinsSvg([{ k, tails: false }])}</button>`).join("");
}
// The four 3D shapes' tiles, in an order kept on the problem (so a redraw, the hint, keeps it).
function pickOrder(p) {
  if (!p.order) { const a = [...SOLID_IDS]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } p.order = a; }
  return p.order;
}
// Fix it: the wrong number lifts out and the □ takes its place.
const FIX_SWAP_MS = 1000;
function fixSwap() { G.fix.swapped = true; probUI(); ansUI(); }
// A whole time in two slots (Tick-Tockus): digits go in the slot being typed (two at most); Hit!
// ("Hour ✓") moves on to the minutes, delete in an empty slot goes back, and Hit! ("Minutes!")
// answers. The first couple of times, the voice says "Now the minutes!".
function slotPress(k) {
  const s = G.slot, cur = s.vals[s.at];
  if (k === "go") {
    if (s.at === s.vals.length - 1) return submit();
    if (!cur) return;
    sfx.tick(); s.at++; ansUI();
    if (s.at > 1) return; // a mixed number's third slot: said once, by its first
    if (G.cur.slotSay === "nowRemainder") { if (once("remainder", 2)) say("p", PHRASE.nowRemainder, false, asked(G.cur)); }
    else if (G.cur.slotSay === "nowY") { if (once("nowY", 2)) say("p", PHRASE.nowY, false, asked(G.cur)); }
    else if (G.cur.slotSay === "nowDenominator") { if (once("denominator", 2)) say("p", PHRASE.nowDenominator, false, asked(G.cur)); }
    else if (G.cur.slotSay === "nowOnes") { if (once("nowOnes", 2)) say("p", PHRASE.nowOnes, false, asked(G.cur)); }
    else if (G.cur.slotSay) { if (once("numerator", 2)) say("p", PHRASE.nowNumerator, false, asked(G.cur)); }
    else if (G.cur.op === "$") { if (once("cents", 2)) say("p", PHRASE.nowCents, false, asked(G.cur)); }
    else if (once("minutes", 2)) say("p", PHRASE.nowMinutes, false, asked(G.cur));
    return;
  }
  if (k !== "del" && !/^[0-9]$/.test(k)) return;
  sfx.tick();
  if (k === "del") { if (cur) s.vals[s.at] = cur.slice(0, -1); else if (s.at) s.at--; }
  else if (cur.length < (G.cur.slotMax || [2, 2])[s.at]) s.vals[s.at] = (s.at === 0 && cur === "0" ? "" : cur) + k;
  G.input = s.vals.join("");
  ansUI();
}
/* ---------- spell casting ----------
   Now and then the answer is drawn instead of typed (newProblem): the number pad becomes a
   glowing drawing pad in the same space, and sigil.js reads the drawing knowing the answer
   (judge in sigil.js):
   - A good match for the answer: it hits, and it's saved as one of the player's own templates
     (3 per digit), so it learns their handwriting.
   - A poor match, but closer to the answer than to anything else (or nearly): the math was right,
     so it hits for full damage, but it isn't learned, and the school-style digit (handwriting.js)
     is drawn over theirs: "Here's how to write a four." So an odd shape gets taught, not kept.
   - Right but clearly backwards: half damage, the digit shown the right way round, and "Your 3
     is facing backwards." Each player's reversals are counted per digit (spells.reversed).
   - Read clearly as another digit: a wrong answer, as on the pad. Only a clear read is wrong.
   - Can't read it: "Incantation failed!", no heart lost, try again; after two, the number pad.
   Spells are only on touch screens (any-pointer: coarse): drawing with a mouse isn't writing. */
// Skipping ahead's tally (learnFrom), per player and band, so slow coin probes don't cut short
// a run of fluent sums, and kept from run to run while the game is open.
const flows = {};
function flowOf(bk) { return (flows[PID + ":" + bk] ||= { fluent: 0, cool: 0, hist: [], on: false, leap: 1 }); }
// How lines sound (speech.js say's fx): "Now entering the Sumgeon!" echoes like a cavern; the
// captain line on picking a hero is the quip's boost without its echo.
const ENTER_FX = { gain: 1.3, echo: 0.45, delay: 0.2 }, PICK_FX = { gain: 1.5, echo: 0 };
// A cursed hero's arrival on the rescue floor: the quips' light echo, at normal volume.
const CURSED_FX = { gain: 1, echo: 0.1 };
// The share of problems that prefer an answer with the captain's digit until its first moment (learn.js choose).
const CAPTAIN_BIAS = 0.35;
// In the first fight (nothing beaten yet, so no Hero Moments), the share that avoid it instead,
// so the captain's first answer, and its first moment, come in the fight after.
const CAPTAIN_HOLD = 0.85;
const firstFight = () => !Object.values(seen).some((s) => s.beaten > 0);
// The lean toward the captain's digit lasts until that captain's first Hero Moment (moments.js
// saves it in captains), at any depth; a new captain gets it again.
const captainLean = () => hasCaptain() && !firstFight() && !(MS.captains || []).includes(team.captain);
// SPELL_MEMORY: how many of the last spells (across runs) aren't cast again (spellKey in learn.js).
const SPELL_MEMORY = 6;
const SPELL_SHARE = 1 / 6, SPELLS_ALWAYS = new URLSearchParams(location.search).has("spells");
const canSpell = () => SPELLS_ALWAYS || matchMedia("(any-pointer: coarse)").matches;
const spellsOf = () => Object.assign({ templates: {}, reversed: {}, cast: 0 }, store.player(PID).get("spells", {}));
let strokes = [], drawing = null;
function sigilSetup() {
  const c = $("sigil");
  sigilReset();
  c.onpointerdown = (e) => { if (G.busy) return; e.preventDefault(); c.setPointerCapture(e.pointerId); drawing = [sigilPoint(e)]; strokes.push(drawing); paintSigil(); };
  c.onpointermove = (e) => { if (!drawing) return; drawing.push(sigilPoint(e)); paintSigil(); };
  c.onpointerup = c.onpointercancel = () => { drawing = null; };
}
function sigilPoint(e) { const r = $("sigil").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
function sigilReset() { strokes = []; drawing = null; paintSigil(); }
// Did the drawing run off the pad (sigil.js offEdge)? sigilPoint doesn't clamp, so with pointer
// capture a stroke that slides off keeps its points outside the box.
function sigilOffEdge() { const c = $("sigil"); if (!c) return false; const r = c.getBoundingClientRect(); return offEdge(strokes, r.width, r.height); }
// The strokes, glowing gold; extra draws more on top (the right way round, after a reversal),
// with the strokes dimmed to dim (0–1) when given.
function paintSigil(extra, dim = 1) {
  const c = $("sigil");
  if (!c) return;
  const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, r.width, r.height);
  // A shape to cut (cutting into equal parts): its outline, filled faintly, under the strokes.
  if (G.cur && G.cur.kind === "cut") paintCutShape(g, cutGuide(G.cur.whole, r.width, r.height));
  if (G.cur && G.cur.op === "⌚" && G.cur.draw) paintClockFace(g, clockGuide(r.width, r.height));
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "#fff1b8"; g.shadowColor = "#ffc93c"; g.shadowBlur = 16;
  g.globalAlpha = dim;
  for (const s of strokes) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (s.length === 1) g.lineTo(s[0][0] + 0.5, s[0][1]);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (extra) extra(g, r);
}
// Drawing the hands: a clock face with its numbers and its middle, and no hands.
function paintClockFace(g, c) {
  g.save();
  g.beginPath(); g.arc(c.cx, c.cy, c.r, 0, Math.PI * 2); g.fillStyle = "#f3efe4"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#ff7aa8"; g.stroke();
  g.fillStyle = "#0c171c"; g.font = `400 ${Math.round(c.r * 0.22)}px Bungee, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  for (let n = 1; n <= 12; n++) { const a = (n * 30 * Math.PI) / 180; g.fillText(String(n), c.cx + Math.sin(a) * c.num, c.cy - Math.cos(a) * c.num + 1); }
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r0 = c.r * (i % 5 ? 0.93 : 0.88); g.beginPath(); g.moveTo(c.cx + Math.sin(a) * r0, c.cy - Math.cos(a) * r0); g.lineTo(c.cx + Math.sin(a) * c.r * 0.98, c.cy - Math.cos(a) * c.r * 0.98); g.lineWidth = i % 5 ? 1.5 : 3; g.strokeStyle = "#0c171c"; g.stroke(); }
  g.beginPath(); g.arc(c.cx, c.cy, Math.max(5, c.r * 0.06), 0, Math.PI * 2); g.fillStyle = "#ffc93c"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#0c171c"; g.stroke();
  g.restore();
}
function paintCutShape(g, c) {
  g.save(); g.beginPath();
  if (c.kind === "circle") g.arc(c.cx, c.cy, c.r, 0, Math.PI * 2); else g.rect(c.x, c.y, c.w, c.h);
  g.fillStyle = "rgba(92,200,255,.22)"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#5cc8ff"; g.stroke(); g.restore();
}
// After a reversal: the digit the right way round, glowing, with an arrow.
function showRightWay(d) {
  paintSigil((g, r) => {
    g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.fillStyle = "#e8ffe9";
    g.font = `400 ${Math.round(r.height * 0.72)}px Bungee, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(d), r.width * 0.72, r.height * 0.55);
    g.font = `400 ${Math.round(r.height * 0.3)}px Bungee, sans-serif`; g.fillText("→", r.width * 0.9, r.height * 0.55);
  });
}
// After a poor match: the school-style digit (handwriting.js) written glowing over theirs, stroke
// by stroke, as a teacher shows it: each stroke drawn in order at an even speed, a gold pen dot at
// its tip and a breath between strokes, then held a moment. done() runs when it's finished (the
// attack waits for it). With reduced motion it's drawn whole at once.
const WRITE_SPEED = 0.16, WRITE_GAP_MS = 220, WRITE_HOLD_MS = 500; // speed: of the digit's box (100) per ms
function showHowToWrite(d, done) {
  const strokesOf = HANDWRITING[d], len = (s) => s.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  const lens = strokesOf.map(len), durs = lens.map((l) => Math.max(180, l / WRITE_SPEED));
  const total = durs.reduce((t, x) => t + x, 0) + WRITE_GAP_MS * (strokesOf.length - 1);
  // Draws the digit as written up to time t (ms), with the pen at its tip.
  const frame = (t) => paintSigil((g, r) => {
    const k = Math.min(r.width, r.height) * 0.8 / 100, x0 = (r.width - 100 * k) / 2, y0 = (r.height - 100 * k) / 2, X = (x) => x0 + x * k, Y = (y) => y0 + y * k;
    g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.strokeStyle = "#e8ffe9"; g.lineWidth = 10;
    let at = t, pen = null;
    strokesOf.forEach((s, n) => {
      if (at <= 0) return;
      const want = Math.min(1, at / durs[n]) * lens[n];
      at -= durs[n] + WRITE_GAP_MS;
      g.beginPath(); g.moveTo(X(s[0][0]), Y(s[0][1]));
      let got = 0, tip = s[0];
      for (let i = 1; i < s.length && got < want; i++) {
        const a = s[i - 1], b = s[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(1, (want - got) / (seg || 1));
        tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; g.lineTo(X(tip[0]), Y(tip[1])); got += seg;
      }
      g.stroke();
      if (want < lens[n]) pen = tip;
    });
    if (pen) { g.shadowColor = "#ffc93c"; g.shadowBlur = 14; g.fillStyle = "#ffc93c"; g.beginPath(); g.arc(X(pen[0]), Y(pen[1]), 7, 0, Math.PI * 2); g.fill(); }
  }, 0.35);
  if (reduced()) { frame(Infinity); if (done) setTimeout(done, 600); return; }
  const t0 = performance.now();
  const step = (now) => {
    const t = now - t0;
    frame(t);
    if (t < total) requestAnimationFrame(step);
    else if (done) setTimeout(done, WRITE_HOLD_MS);
  };
  requestAnimationFrame(step);
}
function castSpell() {
  if (G.busy || !strokes.length) return;
  const sp = spellsOf(), mine = Object.entries(sp.templates).flatMap(([d, list]) => list.map((points) => ({ digit: Number(d), points })));
  const ans = G.cur.ans, r = readSigil(strokes, mine), edge = sigilOffEdge();
  let j = judgeSigil(r, ans, undefined, edge);
  // Before learning it, the built-in templates alone: a drawing they read clearly as another
  // digit is never learned (a read takes a few ms, so only then).
  if (j.learn && mine.length) j = judgeSigil(r, ans, readSigil(strokes), edge);
  if (j.outcome === "retry") {
    G.spellFails++;
    sfx.crack();
    say("p", PHRASE.spellFail, true);
    if (G.spellFails >= 2) { G.cur.spell = false; padUI("num"); setMsg("Incantation failed! Use the number pad.", "bad"); say("p", PHRASE.spellPad); }
    else if (j.edge) { setMsg("Stay inside the box! Try again.", "bad"); sigilReset(); say("p", PHRASE.drawEdge); }
    else { setMsg("Incantation failed! Try again.", "bad"); sigilReset(); say("p", PHRASE.spellAgain); }
    return;
  }
  if (j.outcome !== "wrong") {
    sp.cast++;
    if (j.outcome === "backwards") {
      G.cur.reversed = true;
      sp.reversed[ans] = (sp.reversed[ans] || 0) + 1;
      showRightWay(ans);
      say("p", reversedLine(ans));
    } else if (j.outcome === "show") {
      G.cur.howTo = true;
      setMsg("Here's how to write it.", "good");
      say("p", howToWriteLine(ans));
    } else if (j.learn) {
      // Their handwriting: keep their last 3 good matches of each digit.
      sp.templates[ans] = (sp.templates[ans] || []).concat([r.points.map((p) => ({ x: +p.x.toFixed(3), y: +p.y.toFixed(3), id: p.id }))]).slice(-3);
    }
    store.player(PID).set("spells", sp);
  }
  // A good spell throws the drawing itself at the monster (fly): the kid's own handwriting is the
  // attack. A backwards or poorly matched one throws the plain digit, since its drawing is the
  // one being corrected.
  G.spellShot = j.outcome !== "wrong" && !G.cur.reversed && !G.cur.howTo ? drawingShot() : null;
  // A wrong answer goes in as the digit it was read as.
  G.input = String(j.outcome === "wrong" ? r.digit : ans); ansUI();
  // A poor match is written out stroke by stroke first, and the hit waits for it.
  if (j.outcome === "show") { G.busy = true; showHowToWrite(ans, () => { G.busy = false; submit(); }); return; }
  submit();
}
// The strokes alone (no hint or correction drawn over them), cropped to what was drawn and
// glowing as on the pad, as an image, with where its middle is on screen.
function drawingShot() {
  const c = $("sigil");
  if (!c || !strokes.length) return null;
  const pts = strokes.flat(), pad = 14;
  const x0 = Math.min(...pts.map((p) => p[0])) - pad, y0 = Math.min(...pts.map((p) => p[1])) - pad;
  const w = Math.max(...pts.map((p) => p[0])) - x0 + pad, h = Math.max(...pts.map((p) => p[1])) - y0 + pad;
  const dpr = devicePixelRatio || 1, o = document.createElement("canvas");
  o.width = Math.ceil(w * dpr); o.height = Math.ceil(h * dpr);
  const g = o.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "#fff1b8"; g.shadowColor = "#ffc93c"; g.shadowBlur = 16;
  for (const st of strokes) {
    g.beginPath();
    st.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (st.length === 1) g.lineTo(st[0][0] + 0.5, st[0][1]);
    g.stroke();
  }
  const r = c.getBoundingClientRect();
  return { src: o.toDataURL(), w, h, x: r.left + x0 + w / 2, y: r.top + y0 + h / 2 };
}

/* ---------- drawing a shape (Polly-Gon, js/shapes.js) ----------
   "Draw a triangle!" on the spell pad, read with the shape templates and judged knowing the shape
   asked (shapes.js judgeShape), as a spell is. Unlike a spell it's the math here, so it records
   the fact like any answer. Touch screens only (canSpell).
   - Right (a good or a rough match, or a square for "rectangle"): a hit, for the strand's typical
     answer (learn.js drawHit), and a clean shape glows over the drawing.
   - Read clearly as another shape: a miss, "That looks like a square!", with the right shape
     glowing over it and the worked hint on the Oops card.
   - Can't tell: try again, no cost; after two, a counting problem about it instead, the way a
     spell falls back to the number pad. */
const drawable = (kinds) => (canSpell() ? kinds : (o, key) => kinds(o, key) && !isDrawKey(key));
// A counting problem in place of a drawing: the shape's own sides or corners when its strand has
// them open, else any counting problem open there.
function countFor(p, bk) {
  if (p.op === "⌚") { const own = pool(bk).find((f) => f.key === "⌚t" + digital(p.h, p.m)) || pool(bk).find((f) => f.key === "⌚h" + p.h + (p.m ? ":30" : "")); return own ? own.key : pool(bk).find((f) => !isDrawKey(f.key)).key; }
  const code = Object.keys(SHAPE_CODE).find((c) => SHAPE_CODE[c] === p.shape), lv = levelsFor(bk).levels;
  const counts = pool(bk).filter((f) => f.op === "◇" && !isDrawKey(f.key)), open = counts.filter((f) => lv.includes(f.level));
  const own = open.filter((f) => (p.kind === "cut" ? f.key.startsWith(`◇parts:${p.whole === "circle" ? "circle" : "rect"}${p.n}`) : f.key === "◇sides:" + code || f.key === "◇corners:" + code));
  const list = own.length ? own : open.length ? open : counts.length ? counts : pool("shapesK").filter((f) => !isDrawKey(f.key));
  return list[Math.floor(Math.random() * list.length)].key;
}
function castShape() {
  if (G.busy || !strokes.length) return;
  if ((G.cur.kind === "cut")) return castCut();
  if (G.cur.op === "⌚") return castHands();
  const p = G.cur, strict = !!(BANDS[curBand()] || {}).strict;
  const r = readShape(strokes, { strict }), j = judgeShape(r, p.shape, strict, sigilOffEdge());
  if (j.outcome === "retry") {
    G.drawFails++;
    sfx.crack();
    if (G.drawFails >= 2) return drawToCount();
    setMsg(j.edge ? "Stay inside the box! Try again." : "Hmm, I can't tell what that is. Try again!", "bad"); sigilReset();
    if (j.edge) say("p", PHRASE.drawEdge, true);
    else say("p", PHRASE.spellAgain, true);
    return;
  }
  // The clean shape glows over the drawing, theirs dimmed: what they drew when it counts, or the
  // shape asked. A tiny drawing gets it in the middle of the pad.
  const c = $("sigil").getBoundingClientRect(), pts = strokes.flat(), xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const box = w + h > 40 ? { x: Math.min(...xs), y: Math.min(...ys), w, h } : { x: c.width * 0.3, y: c.height * 0.15, w: c.width * 0.4, h: c.height * 0.7 };
  const clean = cleanFor(j.outcome === "wrong" ? null : r, p.shape, box);
  paintSigil((g) => {
    g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.strokeStyle = "#e8ffe9"; g.lineWidth = 7;
    for (const s of clean) { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  }, 0.35);
  G.drawn = j.outcome === "wrong" ? "wrong" : "right";
  G.drawRead = j.outcome === "wrong" ? r.shape : null;
  G.input = "◇";
  submit();
}
// Cutting a shape into equal parts (shapes.js judgeCut): right, the clean cut glows along their
// lines; equal parts but the wrong number, a miss, the usual cut shown; anything else, try again
// (a bent line, parts not the same size), and after two, counting its parts instead.
function castCut() {
  const p = G.cur, r = $("sigil").getBoundingClientRect(), guide = cutGuide(p.whole, r.width, r.height), j = judgeCut(strokes, guide, p.n);
  if (j.outcome === "retry") {
    G.drawFails++;
    sfx.crack();
    if (G.drawFails >= 2) return drawToCount();
    if (j.why === "straight") { setMsg("Draw straight lines! Try again.", "bad"); say("p", PHRASE.cutStraight, true); }
    else if (j.why === "same") { setMsg("Make the parts the same size! Try again.", "bad"); say("p", PHRASE.cutSame, true); }
    else { setMsg("Cut all the way across! Try again.", "bad"); say("p", PHRASE.spellAgain, true); }
    sigilReset();
    return;
  }
  const segs = j.outcome === "right" ? j.lines.map((L) => cutSegment(guide, L)).filter(Boolean) : standardCut(guide, p.n);
  paintSigil((g) => {
    g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.strokeStyle = "#e8ffe9"; g.lineWidth = 7; g.lineCap = "round";
    for (const [[x1, y1], [x2, y2]] of segs) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  }, 0.35);
  G.drawn = j.outcome === "wrong" ? "wrong" : "right";
  G.drawRead = j.outcome === "wrong" ? j.parts : null;
  G.input = "◇";
  submit();
}
// Drawing the hands (clock.js judgeHands): right, the hands glow where they belong over theirs;
// two hands clearly read but wrong, a miss, the right hands shown; one hand, or two the same
// length, try again, and after two, telling the time the usual way.
function castHands() {
  const p = G.cur, r = $("sigil").getBoundingClientRect(), face = clockGuide(r.width, r.height), j = judgeHands(strokes, face, p.h, p.m);
  if (j.outcome === "retry") {
    G.drawFails++;
    sfx.crack();
    if (G.drawFails >= 2) return drawToCount();
    if (j.why === "same") { setMsg("Make the short hand shorter! Try again.", "bad"); say("p", PHRASE.handsSame, true); }
    else { setMsg("Draw both hands from the middle! Try again.", "bad"); say("p", PHRASE.handsTwo, true); }
    sigilReset();
    return;
  }
  paintSigil((g) => {
    g.shadowColor = "#7fdc8a"; g.shadowBlur = 20; g.strokeStyle = "#e8ffe9"; g.lineCap = "round";
    handSegments(face, p.h, p.m).forEach(([[x1, y1], [x2, y2]], i) => { g.lineWidth = i ? 10 : 7; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
  }, 0.35);
  G.drawn = j.outcome === "wrong" ? "wrong" : "right";
  G.drawRead = null;
  G.input = "◇";
  submit();
}
// Two drawings that couldn't be read: a counting problem takes its place (no heart lost, and the
// drawing's record unchanged).
function drawToCount() {
  const key = countFor(G.cur, curBand());
  G.cur = factOf(key);
  G.recent = [key].concat(G.recent).slice(0, RECENT);
  G.input = ""; G.hinted = false; G.drawn = null; G.t0 = performance.now();
  probUI(); ansUI();
  pollySquawk(G.cur, true);
  setMsg("Let's count instead!", "bad");
  say("p", PHRASE.countInstead, true);
  say("q", spokenProblem(G.cur), false, asked(G.cur));
  showHelp(helpFor(recs[key]));
}

/* ---------- Polly-Gon's squawk ----------
   Before each of its problems, Polly-Gon squawks the shape it wants ("Squawk! Polly want a
   triangle!"). Quiet: just the sound (a counting problem taking a drawing's place). */
const onPolly = () => { const m = G.floors && G.floors[G.floor]; return !!m && (m.base || m.n) === "Polly-Gon" && G.hp > 0; };
function pollySquawk(p, quiet) {
  if (!onPolly() || !p || p.op !== "◇") return;
  sfx.squawk();
  if (!quiet) say("m", squawk(p), false, asked(p));
}

/* ---------- the scratch pad ----------
   Paper-work problems (learn.js scratchable: 4th grade's big + and −, × and ÷, remainders and
   multi-step problems; any + or − of numbers of 10 or more that regroups; several two-digit numbers
   added up) get a ✏️ by the problem. It turns the monster's box into a chalkboard to write on with
   a finger (or a mouse) in the player's chalk color, while the problem, the answer and the number
   pad stay where they are. A chest's lock gets one too (chestScratch). The game never reads it: it
   isn't a hint, and changes no timing, record, damage or star. Never saved. It clears and closes
   with the problem (the next one, a hit or a miss); the pause hides it, and Keep fighting brings it
   back as it was. Its strokes are kept in CSS px, so a resize (a hint opening on a phone) repaints. */
const scratch = { open: false, strokes: [], drawing: null };
const SCRATCH_CHALK = "#f3efe4";
// The strokes of a board (b: { strokes }) on its canvas, in chalk.
function paintBoard(c, b) {
  if (!c || !c.isConnected) return;
  const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  if (!r.width || !r.height) return;
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, r.width, r.height);
  // The board scrolls (two fingers, or a wheel): it's BOARD_PAGES screens tall, b.y down from the
  // top. The frame and the strokes scroll together; the Scratch tag and the buttons stay.
  b.y = Math.max(0, Math.min(b.y || 0, boardMax(r.height)));
  g.save(); g.translate(0, -b.y);
  if (b.frame) paintFrame(g, r.width, r.height, b.frame, b.top || 44);
  // Chalk: the player's color, a soft edge, a little see-through.
  const ink = team.color || SCRATCH_CHALK;
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = ink; g.shadowColor = ink; g.shadowBlur = 2; g.globalAlpha = 0.92;
  for (const s of b.strokes) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (s.length === 1) g.lineTo(s[0][0] + 0.5, s[0][1]);
    g.stroke();
  }
  g.restore();
  // A thin scroll bar at the right edge: where this screen is on the whole board.
  const H = r.height, total = H + boardMax(H), barH = Math.max(28, H * H / total), barY = 6 + (H - 12 - barH) * (b.y / boardMax(H));
  g.fillStyle = "rgba(243,239,228,.22)";
  g.beginPath(); g.roundRect ? g.roundRect(r.width - 7, barY, 4, barH, 2) : g.rect(r.width - 7, barY, 4, barH); g.fill();
  // The thumbwheel's ridges roll with the board.
  const tr = c.parentElement && c.parentElement.querySelector(".sw-track");
  if (tr) tr.style.backgroundPositionY = `${-(b.y || 0) / 1.6}px`;
}
const BOARD_PAGES = 3, boardMax = (h) => h * (BOARD_PAGES - 1);
// The area model's frame (learn.js scratchFrame) under the chalk: the rectangle cut by place,
// each side's parts written along it, its boxes empty, in faint dashed chalk; and under it (beside
// it on a wide board) the workspace, as classrooms do it: a row for each box's product, lined up on
// the right in place-value columns, a "+" and a line, and the total under it. top: where it starts
// (below the Scratch tag and its buttons). Only a guide: Clear leaves it, and nothing reads it.
function paintFrame(g, w, h, f, top) {
  const n = f.cols.length * f.rows.length, digits = String(f.cols.reduce((a, c) => a + c, 0) * f.rows.reduce((a, c) => a + c, 0)).length;
  const cell = Math.max(22, Math.min(40, (w - WHEEL_W) / 13)), wsW = cell * (digits + 1), left = 44 + WHEEL_W, labelH = 22, avail = h - top - labelH - 10;
  // Under the rectangle (beside it on a wide board); on a short board the workspace runs on below
  // the screen, since the board scrolls.
  const underH = Math.min(64 * f.rows.length + 16, avail * 0.42);
  const beside = w >= 2 * wsW + 380;
  const W = Math.min(w - left - 16 - (beside ? wsW + 34 : 0), 520), H = beside ? Math.min(64 * f.rows.length + 16, avail) : underH;
  if (W < 80 || H < 30) return;
  const x0 = left, y0 = top + labelH, big = f.cols.reduce((a, c) => a + c, 0), smallT = f.rows.reduce((a, c) => a + c, 0);
  const share = (parts, total, size, min) => { const raw = parts.map((p) => Math.max(min, size * p / total)), k = size / raw.reduce((a, b) => a + b, 0); return raw.map((v) => v * k); };
  const cw = share(f.cols, big, W, 48), rh = share(f.rows, smallT, H, 44);
  g.save();
  g.strokeStyle = "rgba(243,239,228,.32)"; g.fillStyle = "rgba(243,239,228,.5)"; g.lineWidth = 2; g.setLineDash([6, 5]);
  g.font = "800 15px Nunito, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  let x = x0;
  f.cols.forEach((c, i) => { g.fillText(String(c), x + cw[i] / 2, y0 - 7); x += cw[i]; });
  let y = y0;
  g.textAlign = "right";
  f.rows.forEach((r, j) => { g.fillText(String(r), x0 - 8, y + rh[j] / 2 + 5); y += rh[j]; });
  g.strokeRect(x0, y0, W, H);
  x = x0; for (let i = 0; i < f.cols.length - 1; i++) { x += cw[i]; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + H); g.stroke(); }
  y = y0; for (let j = 0; j < f.rows.length - 1; j++) { y += rh[j]; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + W, y); g.stroke(); }
  // The workspace: n rows and the total, right-aligned with the rectangle (or beside it).
  const wsRight = beside ? w - 16 : x0 + W, wsLeft = wsRight - wsW, wsTop = beside ? y0 - 6 : y0 + H + 18;
  const rowH = Math.max(cell * 1.3, Math.min(cell * 1.6, (h - wsTop - 10) / (n + 1.4)));
  {
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    // Place-value columns, faint and dotted, so the digits line up.
    g.save(); g.strokeStyle = "rgba(243,239,228,.13)"; g.setLineDash([2, 5]); g.lineWidth = 1.5;
    for (let k = 1; k <= digits; k++) line(wsRight - k * cell, wsTop + 2, wsRight - k * cell, wsTop + rowH * (n + 1.25));
    g.restore();
    for (let k = 1; k < n; k++) line(wsLeft, wsTop + k * rowH, wsRight, wsTop + k * rowH);
    g.textAlign = "center"; g.font = `800 ${Math.round(cell * 0.8)}px Nunito, sans-serif`;
    g.fillText("+", wsLeft - cell * 0.4, wsTop + n * rowH - rowH * 0.25);
    g.setLineDash([]); g.lineWidth = 2.5; g.strokeStyle = "rgba(243,239,228,.45)";
    line(wsLeft - cell * 0.8, wsTop + n * rowH + 5, wsRight, wsTop + n * rowH + 5);
  }
  g.restore();
}
// The thumbwheel down the board's left edge (styles.css .scratch-wheel): drag it with one finger
// to roll the board, its ridges rolling with it, or tap ▲ and ▼ for a step. Two fingers on the
// board scroll it too, but a kid wouldn't think to try that. On the left, where a right-handed
// kid's free hand is; the right has Clear and ✕, and the workspace.
const WHEEL_HTML = `<div class="scratch-wheel" aria-hidden="true"><button type="button" class="sw-up" tabindex="-1">▲</button><div class="sw-track"></div><button type="button" class="sw-down" tabindex="-1">▼</button></div>`;
const WHEEL_W = 34; // the strip and its gap: the frame starts this much further right
function wireWheel(c, b, can) {
  const box = c.parentElement, w = box && box.querySelector(".scratch-wheel");
  if (!w) return;
  const step = (d) => { if (!can()) return; b.y = (b.y || 0) + d * c.clientHeight * 0.5; paintBoard(c, b); };
  w.querySelector(".sw-up").addEventListener("click", () => step(-1));
  w.querySelector(".sw-down").addEventListener("click", () => step(1));
  const t = w.querySelector(".sw-track");
  let drag = null;
  t.addEventListener("pointerdown", (e) => { if (!can()) return; e.preventDefault(); t.setPointerCapture(e.pointerId); drag = { id: e.pointerId, y: e.clientY, from: b.y || 0 }; t.classList.add("on"); });
  // Rolling the wheel up rolls the board up (content moves with the finger, like a page), a bit
  // faster than the finger so the whole board is a couple of strokes.
  t.addEventListener("pointermove", (e) => { if (!drag || drag.id !== e.pointerId) return; b.y = drag.from - (e.clientY - drag.y) * 1.6; paintBoard(c, b); });
  const end = (e) => { if (drag && drag.id === e.pointerId) { drag = null; t.classList.remove("on"); } };
  t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
}
// Drawing on a board's canvas with one finger, a pen or a mouse; can() says whether it may now.
// A second finger adds no stroke (two fingers are the pinch blocking's).
function wireBoard(c, b, can) {
  // Points are kept in board coordinates (b.y added), so a stroke stays put as the board scrolls.
  const at = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top + (b.y || 0)]; };
  // Two fingers scroll the board: the second finger down takes back a stroke the first only just
  // began (the two touched together), and the pair's middle drags it. One finger, a pen or a mouse
  // writes.
  const down = new Map(); let pan = null;
  const mid = () => { const ys = [...down.values()]; return ys.reduce((a, v) => a + v, 0) / ys.length; };
  c.addEventListener("pointerdown", (e) => {
    if (!can() || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault(); c.setPointerCapture(e.pointerId);
    down.set(e.pointerId, e.clientY);
    if (down.size >= 2) {
      if (b.drawing) { if (performance.now() - b.drawing.t0 < 400 || b.drawing.pts.length < 8) b.strokes.splice(b.strokes.indexOf(b.drawing.pts), 1); b.drawing = null; }
      pan = { y: b.y || 0, m: mid() }; paintBoard(c, b);
      return;
    }
    b.drawing = { id: e.pointerId, pts: [at(e)], t0: performance.now() }; b.strokes.push(b.drawing.pts); paintBoard(c, b);
  });
  c.addEventListener("pointermove", (e) => {
    if (down.has(e.pointerId)) down.set(e.pointerId, e.clientY);
    if (pan) { b.y = pan.y - (mid() - pan.m); paintBoard(c, b); return; }
    if (!b.drawing || b.drawing.id !== e.pointerId) return; b.drawing.pts.push(at(e)); paintBoard(c, b);
  });
  const up = (e) => { down.delete(e.pointerId); if (!down.size) pan = null; else if (pan) pan = { y: b.y || 0, m: mid() }; if (b.drawing && b.drawing.id === e.pointerId) b.drawing = null; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  // A wheel or a trackpad scrolls it too.
  c.addEventListener("wheel", (e) => { if (!can()) return; e.preventDefault(); b.y = (b.y || 0) + e.deltaY; paintBoard(c, b); }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(() => paintBoard(c, b)).observe(c);
  wireWheel(c, b, can);
}
function scratchUI() {
  const own = !!G.cur && !G.cur.spell && !G.cur.draw, board = own && scratchable(G.cur, curBand()), frames = own && !board && tenFrameable(G.cur);
  const can = board || frames;
  scratch.mode = frames ? "frames" : "board";
  scratch.frame = board ? scratchFrame(G.cur) : null;
  $("scratchBtn").hidden = !can;
  $("scratchBtn").setAttribute("aria-label", frames ? "Ten frames" : "Scratch pad");
  $("scratchBtn").parentElement.classList.toggle("scratchy", can); // the buttons stack (styles.css)
  if (!can) scratchClose(true);
  requestAnimationFrame(fitProb);
}
function scratchOpen() {
  if (G.busy || !G.running || scratch.open) return;
  scratch.open = true;
  $("scratchBtn").setAttribute("aria-pressed", "true"); $("scratchBtn").classList.remove("nudge");
  if (scratch.mode === "frames") return framesOpen();
  $("scratch").hidden = false;
  paintScratch();
  if (once("scratch")) say("p", PHRASE.scratchHow, false, asked(G.cur));
}
// ✕ (or ✏️ again) puts it away, the work kept for this problem; wipe also clears it (the next
// problem, a hit or a miss).
function scratchClose(wipe) {
  scratch.open = false; scratch.drawing = null;
  if (wipe) { scratch.strokes = []; scratch.y = 0; scratch.tf = null; $("scratchBtn").classList.remove("nudge"); }
  $("scratch").hidden = true; $("tenPad").hidden = true; $("scratchBtn").setAttribute("aria-pressed", "false");
}
// The scratch pad's element for this problem: the chalkboard, or the ten frames.
const scratchEl = () => $(scratch.mode === "frames" ? "tenPad" : "scratch");
// Is anything on it? (The 💡 nudge waits while they're working.)
const scratchUsed = () => scratch.strokes.length > 0 || (!!scratch.tf && TF.total(scratch.tf) > 0);
function paintScratch() { if (!$("scratch").hidden) paintBoard($("scratchPad"), scratch); }
wireBoard($("scratchPad"), scratch, () => scratch.open && !G.paused);
$("scratchBtn").onclick = () => (scratch.open ? scratchClose() : scratchOpen());
$("scratchClear").onclick = () => { scratch.strokes = []; scratch.drawing = null; paintScratch(); };
$("scratchClose").onclick = () => scratchClose();

/* ---------- the ten-frame pad ----------
   Make-10 and crossing-10 problems (learn.js tenFrameable: 7 + □ = 10, 10 + 4, 9 + 5, 8 + 8,
   4 + 6 + 3, 13 − 4) get a ✏️ that opens two empty ten-frames over the monster's box instead of the
   chalkboard, and the kid fills them, as in class (the rules in tenframe.js): a tap on an empty
   square puts a counter in the next square in order (gold for the first number, then coral, then
   teal for a third), a tap on a counter takes one of that color away, and Clear empties them. No
   total is ever shown or said: the kid counts. Like the chalkboard it isn't a hint and changes
   nothing (record, timing, damage, streak, stars); the problem, answer and number pad stay put, and
   it clears with the problem. The first time a player meets one, the ✏️ nudges and the voice says
   "Tap the pencil to use ten frames!" (once("tenFrame")). */
function framesOpen() {
  if (!scratch.tf) scratch.tf = TF.fresh(TF.groupsOf(G.cur));
  const box = $("tfFrames");
  if (!box.children.length) {
    box.innerHTML = [0, 1].map((f) => `<div class="tf-frame">${Array.from({ length: 10 }, (_, i) => `<button type="button" class="tf-sq" data-i="${f * 10 + i}"></button>`).join("")}</div>`).join("");
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".tf-sq");
      if (!b || !scratch.tf || !scratch.open || G.paused || G.busy) return;
      const i = Number(b.dataset.i), did = TF.tap(scratch.tf, i);
      if (did === "full") return;
      const at = did === "fill" ? TF.total(scratch.tf) - 1 : -1;
      paintFrames(at);
      sfx.tick();
      // The focus follows the counter just placed, so a keyboard or switch user hears what it did.
      if (at >= 0 && at !== i && document.activeElement === b) box.querySelector(`[data-i="${at}"]`).focus();
    });
  }
  $("tenPad").hidden = false;
  fitFrames(); paintFrames();
}
// Each square's color and name; at: the square just filled (it pops in, unless reduced motion).
function paintFrames(at = -1) {
  const s = scratch.tf; if (!s) return;
  const cs = TF.cells(s);
  $("tfFrames").querySelectorAll(".tf-sq").forEach((b) => {
    const i = Number(b.dataset.i), c = cs[i];
    b.className = "tf-sq" + (c >= 0 ? " " + TF.COLORS[c] : "");
    b.setAttribute("aria-label", TF.squareLabel(s, i));
    if (i === at && !reduced() && b.animate) b.animate([{ transform: "scale(.4)" }, { transform: "none" }], { duration: 180, easing: "ease-out" });
  });
}
// The squares as big as the box allows: side by side when that's roomy, otherwise (a narrow phone
// box) one frame over the other, if that makes them a good deal bigger.
function fitFrames() {
  const el = $("tenPad"); if (el.hidden) return;
  const W = el.clientWidth - 20, H = el.clientHeight - 58;
  if (W <= 0 || H <= 0) return;
  const side = Math.min(W / 11.9, H / 2.7), stack = Math.min(W / 5.7, H / 5.9);
  const stacked = side < 48 && stack > side * 1.15;
  el.classList.toggle("stack", stacked);
  el.style.setProperty("--sq", Math.floor(Math.max(24, Math.min(84, stacked ? stack : side))) + "px");
}
if (window.ResizeObserver) new ResizeObserver(fitFrames).observe($("tenPad"));
$("tfClear").onclick = () => { if (scratch.tf && !G.paused) { TF.clear(scratch.tf); paintFrames(); } };
$("tfClose").onclick = () => scratchClose();

// The number pad, or for a comparison (Chompers) the < = > keys, filling the same space.
// Delete is drawn (a ⌫ from a font came out far smaller than the Bungee digits), sized in em so
// it scales with the pad's digits on every layout.
const DEL_ICON = `<svg class="del-icon" viewBox="0 0 30 22" aria-hidden="true"><path d="M10 2.5h16a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H10L1.8 11z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M14 7l8 8M22 7l-8 8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
const KEY_LABEL = { del: [DEL_ICON, "Delete"], go: ["Hit!", "Attack"], "<": ["<", "Less than"], "=": ["=", "Equal to"], ">": [">", "Greater than"] };
// mode: "num", "cmp", "tf" (True and False, two big keys filling the pad), "spell" (the drawing
// pad) or "draw" (the same pad, for a shape: Polly-Gon).
function padUI(mode) {
  const pad = $("pad"), cmp = mode === "cmp", drawn = mode === "spell" || mode === "draw";
  if (pad.dataset.mode === mode) { if (drawn) sigilReset(); return; }
  pad.dataset.mode = mode; pad.classList.toggle("cmp", cmp); pad.classList.toggle("spell", drawn); pad.classList.toggle("tfpad", mode === "tf"); pad.classList.toggle("pcpad", mode === "pc"); pad.classList.remove("pickpad", "makepad", "decpad", "tripad", "gridpad");
  // The Pyramid's (5th grade, keypads.js): the number pad with a . key, Hit! a tall key beside it.
  if (mode === "dec") {
    pad.classList.add("decpad");
    pad.innerHTML = DEC_KEYS.map((k) => { const [t, a] = KEY_LABEL[k] || (k === "." ? [".", "Point"] : [k, k]); return `<button type="button" data-k="${k}" class="${k === "go" ? "go" : k === "del" ? "del" : k === "." ? "dot" : ""}" aria-label="${a}">${t}</button>`; }).join("");
    return;
  }
  // Three big keys, each a mark over its word, as True and False's two.
  if (mode.startsWith("tri:")) {
    pad.classList.add("tfpad", "tripad");
    pad.innerHTML = keys3(mode.slice(4)).map(([k, word, mark, tone]) => `<button type="button" data-k="${k}" class="tfk k3 ${tone}" aria-label="${word}"><b>${mark}</b>${word}</button>`).join("");
    return;
  }
  // The coordinate plane: tap where the point goes (the nearest crossing), Clear, Hit!.
  if (mode.startsWith("grid:")) {
    pad.classList.add("gridpad");
    pad.innerHTML = `<div class="planebox" id="plane"></div><button type="button" data-k="clear" class="del" aria-label="Clear the point">Clear</button><button type="button" data-k="go" class="go" aria-label="Attack">Hit!</button>`;
    planeUI();
    return;
  }
  if (mode === "tf") {
    pad.innerHTML = `<button type="button" data-k="T" class="tfk yes" aria-label="True"><b>✓</b>True</button><button type="button" data-k="F" class="tfk no" aria-label="False"><b>✗</b>False</button>`;
    return;
  }
  // Prime or composite (4th grade): the same two big keys, an A or B answer. Prime's mark is one
  // long row (one rectangle), Composite's a grid (more than one).
  if (mode === "pc") {
    pad.classList.add("tfpad");
    pad.innerHTML = `<button type="button" data-k="P" class="tfk yes" aria-label="Prime"><b>▬</b>Prime</button><button type="button" data-k="C" class="tfk no" aria-label="Composite"><b>▦</b>Composite</button>`;
    return;
  }
  // Length's two keys (Longer and Shorter, Yes and No, More and Fewer), the same two big keys.
  if (mode.startsWith("len:")) {
    pad.classList.add("tfpad");
    const icon = { L: "▬▬", S: "▬", Y: "✓", N: "✗", M: "▮▮▮", F: "▮" }, word = { L: "Longer", S: "Shorter", Y: "Yes", N: "No", M: "More", F: "Fewer" };
    pad.innerHTML = [...mode.slice(4)].map((k, i) => `<button type="button" data-k="${k}" class="tfk ${k === "Y" ? "yes" : k === "N" ? "no" : "len" + (i ? " two" : "")}" aria-label="${word[k]}"><b>${icon[k]}</b>${word[k]}</button>`).join("");
    return;
  }
  // Which 3D shape? Four tiles, each a shape turning (solidgl.js; a finger spins it, a tap picks
  // it), in an order of their own each problem (pickOrder).
  if (mode.startsWith("pick:")) {
    pad.classList.add("pickpad");
    const ids = mode.slice(5).split(",");
    pad.innerHTML = ids.map((id, i) => `<button type="button" data-k="${id}" class="pick" aria-label="${["First", "Second", "Third", "Fourth"][i]} shape"><span class="pickview"></span></button>`).join("");
    pad.querySelectorAll(".pickview").forEach((el, i) => solidView(el, ids[i], { yaw: 0.6 + i * 0.9 }));
    return;
  }
  // Making an amount (Trollar): the counter over the tray of coins to use, then Clear and Make!.
  if (mode.startsWith("make:")) {
    const use = COINS.filter((c) => mode.slice(5).includes(c.k));
    pad.classList.add("makepad");
    pad.innerHTML = `<div class="mkcounter" id="mkCounter" role="group" aria-label="Your coins"></div>`
      + use.map((c) => `<button type="button" data-k="c:${c.k}" class="mkcoin" style="grid-column:span ${12 / use.length}" aria-label="${c.name[0].toUpperCase() + c.name.slice(1)}">${coinsSvg([{ k: c.k, tails: false }])}</button>`).join("")
      + `<button type="button" data-k="clear" class="del" aria-label="Take every coin back">Clear</button><button type="button" data-k="go" class="go" aria-label="Make the amount">Make!</button>`;
    return;
  }
  if (drawn) {
    const shape = mode === "draw";
    pad.innerHTML = `<canvas id="sigil" class="sigil" aria-label="${shape ? "Draw the shape here" : "Draw the answer here"}"></canvas><button type="button" data-k="clear" class="del" aria-label="Clear the drawing">Clear</button><button type="button" data-k="go" class="go" aria-label="${shape ? "Cast the shape" : "Cast the spell"}">Cast!</button>`;
    sigilSetup();
    return;
  }
  pad.innerHTML = padKeysHTML(mode);
}
// The keys, for the game's pad and a chest's (whose go key says goLabel, "Open!").
function padKeysHTML(mode, goLabel) {
  const keys = mode === "cmp" ? ["<", "=", ">", "del", "go"] : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "go"];
  return keys.map((k) => { const [t, a] = k === "go" && goLabel ? [goLabel, goLabel] : KEY_LABEL[k] || [k, k];
    return `<button type="button" data-k="${k}" class="${k === "go" ? "go" : k === "del" ? "del" : "<=>".includes(k) ? "sym" : ""}" aria-label="${a}">${t}</button>`; }).join("");
}
padUI("num");
$("pad").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) press(b.dataset.k); });
// The coordinate plane in the pad (keypads.js gridSvg): the dot placed, and once answered the right
// point too. A tap on it puts the dot on the nearest crossing.
function planeUI(answered) {
  const el = $("plane");
  if (!el || !G.cur || !G.cur.grid) return;
  el.innerHTML = gridSvg(G.cur.grid, { point: G.point, answer: answered ? G.cur.point : null, label: G.point ? `The point (${G.point.x}, ${G.point.y})` : "The coordinate plane: tap where the point goes" });
}
$("pad").addEventListener("pointerdown", (e) => {
  const svgEl = e.target.closest && e.target.closest("#plane svg");
  if (!svgEl || !G.cur || !G.cur.grid || G.busy) return;
  const r = svgEl.getBoundingClientRect(), k = GRID_BOX / Math.min(r.width, r.height);
  const pt = snapPoint(G.cur.grid, (e.clientX - r.left - (r.width - Math.min(r.width, r.height)) / 2) * k, (e.clientY - r.top - (r.height - Math.min(r.width, r.height)) / 2) * k);
  if (!pt) return;
  e.preventDefault(); sfx.tick(); G.point = pt; G.input = `${pt.x},${pt.y}`; planeUI();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (G.paused) { if ($("resume")) resume(); } else if ($("ov").hidden) pause(); return; }
  // A chest's lock takes the keyboard while its pad is up.
  if (G.chest && $("chestPad") && !$("ov").hidden) {
    const k = /^[0-9]$/.test(e.key) || (e.key && "<=>".includes(e.key)) ? e.key : { ",": "<", ".": ">", Backspace: "del", Enter: "go" }[e.key];
    if (k) { e.preventDefault(); chestPress(k); }
    return;
  }
  if (!$("ov").hidden) return;
  if (/^[0-9]$/.test(e.key)) press(e.key);
  else if ("<=>".includes(e.key) && e.key) press(e.key);
  else if (e.key === ",") press("<");
  else if (e.key === ".") press(G.cur && G.cur.dec ? "." : ">");
  else if (e.key === "Backspace") press("del");
  else if (e.key === "Enter") { e.preventDefault(); press("go"); }
  // Length's two keys on a keyboard: L and S, Y and N, M and F.
  else if (G.cur && G.cur.op === "ℓ" && G.cur.sym && /^[lsynmf]$/i.test(e.key)) press(e.key.toUpperCase());
  // A shape category's Yes and No: Y and N.
  else if (isYesNo(G.cur) && /^[yn]$/i.test(e.key)) press(e.key.toUpperCase());
  // Making an amount: Q, D, N and P put a coin down (Backspace takes the last back, Enter makes it).
  else if (G.cur && G.cur.make && /^[qdnp]$/i.test(e.key)) press("c:" + e.key.toLowerCase());
  // True or false on a keyboard: T and F.
  else if (/^[tf]$/i.test(e.key)) { if (G.cur && G.cur.op === "✓") press(e.key.toUpperCase()); }
  // Prime or composite: P or C.
  else if (/^[pc]$/i.test(e.key)) { if (G.cur && G.cur.op === "P") press(e.key.toUpperCase()); }
  // ":" after the hour moves on to the minutes, as on a clock.
  else if (e.key === ":") { if (G.cur && G.slot && G.slot.at === 0) press("go"); }
  // R after the quotient moves on to the remainder (29 ÷ 4 = 7 R 1), as it's written.
  else if (e.key === "r" || e.key === "R") { if (G.cur && G.cur.op === "R" && G.slot && G.slot.at === 0) press("go"); }
  // ? opens the hint, like tapping 💡, when this problem has one.
  else if (e.key === "?") { if (!$("hintBtn").hidden) { e.preventDefault(); $("hintBtn").click(); } }
});

// ?debug lets a test script read the game's state (window.sumgeonState()): the problem, the floor,
// the open steps. For testing only; nothing reads it otherwise.
if (new URLSearchParams(location.search).has("debug")) window.sumgeonState = () => ({ G, steps: stepsNow(), chapter: chapterNow(), progress, music: musicState(), audio: sfx.status() });

loadPlayer();
// ?stratum=hall (testing, with ?enter; the fight picker builds it): plays that stratum, open or not,
// without saving the pick.
{
  const s = new URLSearchParams(location.search).get("stratum"), w = s && WINGS.find((x) => x.id === s);
  if (w) { st.band = w.band; G.chose = PID; }
}
newRun();
loadMonster(0, true);
$("prob").textContent = "7 + 8 =";
menu();
// ?enter=3 (testing, for the iOS Simulator, which can't be tapped by a script here): picks grade 3
// and a hero when there are none, then taps Enter the dungeon, as a player would.
{
  const g = new URLSearchParams(location.search).get("enter");
  if (g != null) setTimeout(() => {
    const tap = (sel) => { const b = document.querySelector(sel); if (b) b.click(); };
    tap(`.gpick[data-g="${Number(g) || 0}"]`);
    setTimeout(() => { if (!hasCaptain()) tap(".hpick:not([disabled])"); G.chose = PID; setTimeout(() => tap("#go"), 300); setTimeout(() => { if (!G.running && !descending()) tap("#go"); }, 1200); }, 300);
  }, 500);
}
welcomeLink();
syncAll(); // a linked player syncs at launch
// The page shows (index.html's "boot") once the start screen is drawn and its fonts are in, or
// after a moment without them. Before, a slow load (or iOS reloading the Home Screen app in the
// background) showed the bare markup: a dimmed, half-drawn fight with an empty card, the footer
// and "7 + 8 =". The scene is drawn again with the fonts in, since its horizon is measured from
// the card's text; a font that arrives later redraws it too. Removing "boot" is also what fades
// out index.html's loading splash.
{
  const booted = () => {
    const h = document.documentElement;
    if (!h.classList.contains("boot")) return;
    if (sceneOn() && !descending()) drawScene();
    h.classList.remove("boot");
    if (!reduced()) { h.classList.add("booted"); setTimeout(() => h.classList.remove("booted"), 300); } // a short fade in from the launch color
  };
  const fonts = document.fonts ? Promise.all(["400 1em Bungee", "600 1em Nunito"].map((f) => document.fonts.load(f))) : Promise.resolve();
  Promise.race([fonts, wait(1200)]).then(booted, booted);
  if (document.fonts) document.fonts.addEventListener("loadingdone", redrawScene);
}
