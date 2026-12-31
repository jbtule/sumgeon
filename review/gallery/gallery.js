// The monster gallery (gallery/, a grown-up page like the listen check): every monster drawn big,
// the new ones (NEW_MON, not in the game yet) first, then the game's own (MON), then the heroes
// for comparison, then the retired ones (RETIRED, out of the game). Each can be shown on its stratum's wall, every wall, or plain, and at the small
// sizes the game uses, to judge contrast and readability. Flags like the moments page's: ⚑ marks
// a drawing with tags and a note, and Report copies the flags or opens a GitHub issue.
// Marks live in localStorage ("sumgeon:gallery"), keyed by name: { s: "bad", tags, note, t }.
// Boss forms: each boss, powering up (depths 3 and 4 of a chapter), its mega form (depth 5) and
// its Legend form (monsters.js BOSS_FORMS), with their names, traits and lines, always at the
// small sizes too.
// Clothing (clothes.js, not in the game yet): every piece on its own, then all ten heroes in one
// outfit, picked with three selects (head, face, neck) or stepped through sample outfits, big and
// at the small sizes. The plushies (plushie.js): the ten picked, each on a wall, at the small
// sizes, with its hero and price; then every candidate tried and not picked, with why.
import { MON, NEW_MON, RETIRED, LOOKS, svg, bossForm } from "../../js/monsters.js";
import { HEROES, heroSvg, dressed } from "../../js/heroes.js";
import { CLOTHES, SPOTS, pieceSvg } from "../../js/clothes.js";
import { TRAITS } from "../../js/traits.js";
import { plushSvg, PLUSHIES, CANDIDATES, heroOfPlush } from "../../js/plushie.js";
import { monsterName, monsterCleared, monsterWon } from "../../js/lines.js";
import { pieceSvg as mapPiece, farSvg, SPRITE_DEFS, PORTAL_H, LEVEL_H, LEGEND_H, PASS_H, ROCK_H, FLOORS, RESCUE_FLOOR, bossId, lookId, W as MAP_W } from "../../js/map.js";
import { farArt } from "../../js/backdrop.js";

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const STORE = "sumgeon:gallery";
const TAGS = ["Symbol", "Creature", "Color", "Small size", "Style", "Too scary", "Quip"];
const WALLS = { cellar: "The Counting Cellar", hall: "The Balance Hall", mines: "The Crystal Mines", tower: "The Tables Tower", forge: "The Fraction Forge", pyramid: "The Parenthesis Pyramid", plain: "Plain" };
const ALL_WALLS = ["cellar", "hall", "mines", "tower", "forge", "pyramid"];
const SHORT = { cellar: "Cellar", hall: "Hall", mines: "Mines", tower: "Tower", forge: "Forge", pyramid: "Pyramid" };

// The game's own monsters: their symbol and their strata in the grade plan (DESIGN.md §4.1).
// Kept here rather than read from wings.js, which is being restructured.
const OLD = {
  Plusquito: ["+", "cellar"], Minustaur: ["−", "cellar"], Trollar: ["$", "cellar, mines"], "Make-Ten Golem": ["10", "cellar"],
  Quizard: ["?", "hall"], Chompers: ["< >", "hall, cellar"], "Equal Twins": ["=", "hall"], "Judo Judy": ["⇄", "hall"],
  Haberhasher: ["#", "mines"], "The Centipede": ["¢ 100", "mines"], Timesaur: ["×", "tower"], Divvy: ["÷", "tower"], Starbot: ["*", "tower"], "Sigma Rex": ["Σ", "tower"],
  Sevenstein: ["7", "cursed"], Octoloop: ["8", "cursed"]
};
const strataOf = (m) => (m.stratum || (OLD[m.n] || [])[1] || "plain").split(", ");
const homeWall = (m) => strataOf(m).find((s) => WALLS[s]) || "plain";
const NEW_NAMES = new Set(NEW_MON.map((m) => m.n));
const traitOf = (m) => m.trait || TRAITS[m.n] || (OLD[m.n] && OLD[m.n][1] === "cursed" ? { icon: "🍀", name: "Lucky Number", text: `A cursed digit: answers with a ${OLD[m.n][0]} hit double` } : null);

let marks = {};
try { marks = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { marks = {}; }
function save() { try { localStorage.setItem(STORE, JSON.stringify(marks)); } catch (e) { /* this visit only */ } reportUI(); }
const view = { wall: "home", small: false };
try { Object.assign(view, JSON.parse(localStorage.getItem(STORE + ":view")) || {}); } catch (e) { /* defaults */ }
const keepView = () => { try { localStorage.setItem(STORE + ":view", JSON.stringify(view)); } catch (e) { /* this visit only */ } };

/* ---------- the cards ---------- */
// One item: { key, name, art: (cls) => svg, isNew, boss, sym, strata, trait, quip, color, sub }.
const monItem = (m) => ({ key: m.n, name: m.n, art: () => svg(m), isNew: NEW_NAMES.has(m.n), boss: m.boss, retired: m.retired, sym: m.sym || (OLD[m.n] || [])[0] || m.op,
  strata: strataOf(m), home: homeWall(m), trait: traitOf(m), quip: `${m.n} ${m.quip}`, color: m.c,
  // A new monster's looks, drawn small under it (the game's own are in the Numbernomicon).
  looks: NEW_NAMES.has(m.n) && !m.boss ? (LOOKS[m.n] || []).map(([name, look]) => ({ name, art: svg({ ...m, n: name, base: m.n, look }) })) : null });
const heroItem = (h) => ({ key: "hero:" + h.n, name: h.n, art: () => heroSvg(h), sym: String(h.d), strata: [], home: "plain",
  trait: { icon: "🦸", name: h.cls, text: h.move }, color: h.c });

function stage(it, wall, three) {
  const small = view.small ? `<div class="g-smalls"><span class="g-s72">${it.art()}</span><span class="g-s26">${it.art()}</span></div>` : "";
  return `<div class="g-stage" style="--wall:var(--wall-${wall})">${three ? `<span class="g-wname">${esc(SHORT[wall])}</span>` : ""}<div class="g-big">${it.art()}</div>${small}</div>`;
}
function card(it) {
  const k = marks[it.key], walls = view.wall === "all" ? ALL_WALLS : [view.wall === "home" ? it.home : view.wall];
  const where = it.strata.map((s) => WALLS[s] || (s === "cursed" ? "Cursed digit (a rescue floor)" : s)).join(", ");
  return `<article class="gcard${k ? " g-bad" : ""}" data-key="${esc(it.key)}">
    <div class="g-stages${walls.length > 1 ? " g-three" : ""}">${walls.map((w) => stage(it, w, walls.length > 1)).join("")}</div>
    <div class="g-info">
      <div class="g-title"><b>${esc(it.name)}</b>${it.isNew ? `<span class="g-new">New</span>` : ""}${it.boss ? `<span class="g-boss">Boss</span>` : ""}${it.retired ? `<span class="g-retired">Retired</span>` : ""}<span class="g-sym" title="Its symbol">${esc(it.sym)}</span></div>
      ${where ? `<div class="g-meta">${esc(where)}</div>` : ""}
      ${it.trait ? `<div class="g-trait">${esc(it.trait.icon)} <b>${esc(it.trait.name)}</b>: ${esc(it.trait.text)}</div>` : `<div class="g-trait g-meta">No trait (the tutorial monster)</div>`}
      ${it.quip ? `<div class="g-quip">"${esc(it.quip)}"</div>` : ""}
      ${it.looks && it.looks.length ? `<div class="g-looks">${it.looks.map((l) => `<span>${l.art}<i>${esc(l.name)}</i></span>`).join("")}</div>` : ""}
      ${k ? `<div class="g-note">⚑ ${esc([...(k.tags || []), k.note].filter(Boolean).join(" · ") || "Flagged")}</div>` : ""}
      <div class="g-row"><span class="g-swatch"><i style="background:${it.color}"></i>${esc(it.color)}</span>
        <span>${k ? `<button type="button" class="flagbtn g-ok" data-act="ok">✓ Fine now</button> ` : ""}<button type="button" class="flagbtn" data-act="flag">⚑ ${k ? "Edit" : "Flag"}</button></span></div>
    </div></article>`;
}
const ITEMS = { newGrid: NEW_MON.map(monItem), oldGrid: MON.map(monItem), heroGrid: HEROES.map(heroItem), retiredGrid: RETIRED.map(monItem) };

/* ---------- boss forms ---------- */
// One row per boss: the boss, powering up 1 and 2, its mega form and its Legend form, side by
// side on its stratum's wall (or the wall picked above; "All four" keeps its own), big and at
// 72 px and 26 px.
const BOSS_ORDER = ["Make-Ten Golem", "Judo Judy", "The Centipede", "Sigma Rex", "The Denominator", "Shoutandcomma"];
const BOSSES = [...MON, ...NEW_MON].filter((m) => m.boss).sort((a, b) => BOSS_ORDER.indexOf(a.n) - BOSS_ORDER.indexOf(b.n));
const FORM_TAG = { boss: ["g-boss", "Boss"], unwrapped: ["g-power", "Unwrapped (half HP)"], power1: ["g-power", "Powering up 1"], power2: ["g-power", "Powering up 2"], mega: ["g-mega", "Mega"], legend: ["g-legend", "Legend"] };
// A boss powering up keeps its name (and lines), so its key and tag carry the stage.
const formOf = (m) => (m.form === "power" ? "power" + m.stage : m.form || "boss");
const formItem = (m) => ({ key: m.form === "power" ? "form:" + formOf(m) + ":" + m.n : m.form ? "form:" + m.n : m.n, name: m.n, m, isForm: m.form === "mega" || m.form === "legend", form: formOf(m) });
const FORMS = BOSSES.map((b) => [b, bossForm(b, "unwrapped"), bossForm(b, "power", 1), bossForm(b, "power", 2), bossForm(b, "mega"), bossForm(b, "legend")].filter(Boolean).map(formItem));
function formCol(it, wall) {
  const k = marks[it.key], m = it.m, t = traitOf([...MON, ...NEW_MON].find((x) => x.n === (m.base || m.n)));
  const lines = [monsterName(m), monsterCleared(m), monsterWon(m)];
  return `<div class="g-form${k ? " g-bad" : ""}" data-key="${esc(it.key)}">
    <div class="g-stage" style="--wall:var(--wall-${wall})"><div class="g-big">${svg(m)}</div>
      <div class="g-smalls"><span class="g-s72">${svg(m)}</span><span class="g-s26">${svg(m)}</span></div></div>
    <div class="g-info">
      <div class="g-title"><b>${esc(it.name)}</b><span class="${FORM_TAG[it.form][0]}">${esc(FORM_TAG[it.form][1])}</span></div>
      ${t ? `<div class="g-trait">${esc(t.icon)} <b>${esc(t.name)}</b>: ${esc(t.text)}</div>` : ""}
      ${m.trait2 ? `<div class="g-trait">+ ${esc(m.trait2.icon)} <b>${esc(m.trait2.name)}</b>: ${esc(m.trait2.text)}</div>` : ""}
      ${m.form === "power" ? `<div class="g-meta">Depth ${m.stage + 2} of each chapter: "I'm getting stronger!"</div>` : ""}
      ${it.isForm ? `<div class="g-lines">${lines.map((l) => `<div class="g-quip">"${esc(l)}"</div>`).join("")}</div>` : `<div class="g-quip">"${esc(lines[1])}"</div>`}
      ${k ? `<div class="g-note">⚑ ${esc([...(k.tags || []), k.note].filter(Boolean).join(" · ") || "Flagged")}</div>` : ""}
      <div class="g-row"><span></span><span>${k ? `<button type="button" class="flagbtn g-ok" data-act="ok">✓ Fine now</button> ` : ""}<button type="button" class="flagbtn" data-act="flag">⚑ ${k ? "Edit" : "Flag"}</button></span></div>
    </div></div>`;
}
function formsHTML() {
  return FORMS.map((row) => {
    const home = homeWall(row[0].m), wall = view.wall === "home" || view.wall === "all" ? home : view.wall;
    return `<article class="g-formrow">${row.map((it) => formCol(it, wall)).join("")}</article>`;
  }).join("");
}

const byKey = Object.fromEntries(Object.values(ITEMS).concat(FORMS).flat().map((it) => [it.key, it]));
function render() {
  for (const [id, items] of Object.entries(ITEMS)) $(id).innerHTML = items.map(card).join("");
  $("formsGrid").innerHTML = formsHTML();
  document.querySelectorAll("#walls button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.wall === view.wall)));
  document.querySelectorAll("#sizes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.small === (view.small ? "1" : "0"))));
}
$("walls").onclick = (e) => { const b = e.target.closest("button"); if (b) { view.wall = b.dataset.wall; keepView(); render(); } };
$("sizes").onclick = (e) => { const b = e.target.closest("button"); if (b) { view.small = b.dataset.small === "1"; keepView(); render(); } };
document.querySelector(".wrap").addEventListener("click", (e) => {
  const b = e.target.closest(".flagbtn"), c = b && b.closest("[data-key]");
  if (!c) return;
  const key = c.dataset.key;
  if (b.dataset.act === "ok") { delete marks[key]; save(); render(); } else flag(key);
});

/* ---------- flagging ---------- */
let flagFor = null;
function flag(key) {
  flagFor = key;
  const k = marks[key] || {};
  $("flagWhat").textContent = `What's wrong with ${byKey[key].name}?`;
  $("tags").innerHTML = TAGS.map((t) => `<button type="button" aria-pressed="${(k.tags || []).includes(t)}">${t}</button>`).join("");
  $("tags").querySelectorAll("button").forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"))));
  $("note").value = k.note || "";
  $("flagform").hidden = false; $("note").focus();
}
function closeFlag(saveIt) {
  if (saveIt && flagFor) {
    const tags = [...$("tags").querySelectorAll('button[aria-pressed="true"]')].map((b) => b.textContent);
    marks[flagFor] = { s: "bad", tags, note: $("note").value.trim(), t: Date.now() };
    save(); render();
  }
  $("flagform").hidden = true; flagFor = null;
}
$("saveFlag").onclick = () => closeFlag(true);
$("cancelFlag").onclick = () => closeFlag(false);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("flagform").hidden) closeFlag(false); });

/* ---------- reporting ---------- */
function report() {
  return Object.entries(marks).filter(([, m]) => m.s === "bad").map(([key, m]) => {
    const it = byKey[key], name = it ? it.name + (it.isNew ? " (new)" : key.startsWith("hero:") ? " (hero)" : "") : key;
    return `- ${name}${m.tags && m.tags.length ? " — " + m.tags.join(", ") : ""}${m.note ? ": " + m.note : ""}`;
  }).join("\n");
}
function reportUI() {
  const n = Object.values(marks).filter((m) => m.s === "bad").length;
  $("copyBtn").textContent = n ? `Copy ${n} issue${n > 1 ? "s" : ""}` : "No issues yet";
  $("copyBtn").disabled = $("issueBtn").disabled = !n;
}
$("copyBtn").onclick = () => {
  const r = report();
  if (!r) { $("status").textContent = "No issues flagged."; return; }
  const manual = () => { const t = $("reportText"); t.value = r; t.hidden = false; t.focus(); t.select(); $("status").textContent = "Select it and copy:"; };
  if (!navigator.clipboard) return manual();
  navigator.clipboard.writeText(r).then(() => { $("status").textContent = "Copied."; $("reportText").hidden = true; }, manual);
};
$("issueBtn").onclick = () => {
  const r = report();
  if (!r) { $("status").textContent = "No issues flagged."; return; }
  const body = "Monster art flagged on the gallery page:\n\n" + r;
  window.open("https://github.com/jbtule/sumgeon/issues/new?title=" + encodeURIComponent("Monster art: to fix") + "&body=" + encodeURIComponent(body.slice(0, 6000)), "_blank", "noopener");
};

/* ---------- clothing ---------- */
const TIER = { common: "Common", fancy: "Fancy", special: "★ Special" };
$("piecesGrid").innerHTML = CLOTHES.map((p) => `<div class="c-piece${p.tier === "special" ? " c-special" : ""}">${pieceSvg(p.id)}<b>${esc(p.name)}</b>
  <small>${esc(p.spot)} · ${TIER[p.tier]}${p.price ? ` · ${p.price}¢` : ""}</small></div>`).join("");
const SAMPLES = [
  { head: "partyhat", face: "glasses", neck: "bowtie" }, { head: "tophat", face: "monocle", neck: "necktie" },
  { head: "wizardhat", face: "starglasses", neck: "cape" }, { head: "crown", face: "sunglasses", neck: "medal" },
  { head: "piratehat", face: "eyepatch", neck: "bandana" }, { head: "beanie", face: "mask", neck: "scarf" },
  { head: "cowboyhat", face: "mustache", neck: "bandana" }, { head: "propellercap", face: "glasses", neck: "scarf" },
  { head: "bunnyears", face: "starglasses", neck: "bowtie" }, { head: "flowercrown", face: "sunglasses", neck: "medal" },
  { head: "chefhat", face: "mustache", neck: "necktie" }, { head: "headband", face: "mask", neck: "cape" },
  { head: "legend-cellar", neck: "badge-cellar" }, { head: "legend-hall", neck: "badge-hall" },
  { head: "legend-mines", neck: "badge-mines" }, { head: "legend-tower", neck: "badge-tower" },
  { head: "legend-forge", neck: "badge-forge" }, { head: "crown", neck: "champcape" }
];
const SEL = { head: $("wearHead"), face: $("wearFace"), neck: $("wearNeck") };
for (const s of SPOTS) SEL[s].innerHTML = `<option value="">None</option>` + CLOTHES.filter((p) => p.spot === s).map((p) => `<option value="${p.id}">${esc(p.name)}${p.tier === "special" ? " ★" : ""}</option>`).join("");
let sample = 0;
const wearing = () => Object.fromEntries(SPOTS.map((s) => [s, SEL[s].value]).filter(([, v]) => v));
function dressUI() {
  const w = wearing();
  $("dressGrid").innerHTML = HEROES.map((h) => `<div>${dressed(h.d, w)}<span>${esc(h.n)}</span></div>`).join("");
  $("dressSmall").innerHTML = HEROES.map((h) => `<span><i class="s72">${dressed(h.d, w)}</i><i class="s40">${dressed(h.d, w)}</i></span>`).join("");
}
function setWear(w) { for (const s of SPOTS) SEL[s].value = (w && w[s]) || ""; dressUI(); }
for (const s of SPOTS) SEL[s].onchange = dressUI;
$("wearNext").onclick = () => { sample = (sample + 1) % SAMPLES.length; setWear(SAMPLES[sample]); };
$("wearNone").onclick = () => setWear(null);
setWear(SAMPLES[0]);

/* ---------- the plushies (plushie.js) ---------- */
const plushCard = (p, i) => {
  const w = ALL_WALLS[i % ALL_WALLS.length], d = heroOfPlush(p.id), art = plushSvg(p.id);
  return `<div class="p-card${p.picked ? "" : " p-not"}"><div class="p-wall" data-stratum="${w}" style="background:var(--wall-${w})"><span class="p-big">${art}</span></div>
    <div class="p-smalls">${[72, 40, 26].map((n) => `<i style="width:${n}px;height:${n}px">${art}</i>`).join("")}</div>
    <b>${p.picked ? "" : "✗ "}${esc(p.name)}</b><small>${esc(p.of)}${d != null ? ` · ${esc(HEROES[d].n)}'s favorite` : ""}${p.price ? ` · ${p.price}¢ (K: 25¢)` : p.picked ? " · everyone has it" : ""}</small><small class="p-why">${esc(p.why)}</small></div>`;
};
$("plushGrid").innerHTML = PLUSHIES.map(plushCard).join("");
$("plushTried").innerHTML = CANDIDATES.filter((p) => !p.picked).map(plushCard).join("");
// Each hero with their favorite, as on the start scene.
$("plushHeroes").innerHTML = HEROES.map((h) => { const p = PLUSHIES.find((x) => heroOfPlush(x.id) === h.d);
  return `<div><span class="p-pair">${heroSvg(h)}<i>${plushSvg(p.id)}</i></span><small>${esc(h.n)} · ${esc(p.name)}</small></div>`; }).join("");

render(); reportUI();

/* ---------- the Parenthesis Pyramid, ahead of the game ----------
   5th grade's stratum (DESIGN.md §4.7), with Parenthesaurus (chapter 5, not in the game yet): here are its
   wall and palette behind a fight, and its pieces of the 🗺 Map (map.js), drawn from made-up
   progress: the pass down from the Forge, its portal (open and sealed), a few depths (cleared, the
   one you're on with a monster about, a mega boss's, unexplored) and the Legend's door. */
{
  const PAL = { bg: "#19140d", panel: "#162b2a", line: "#2a4745", btn: "#1e3a38", btn2: "#264745", edge: "#3b625e", muted: "#c8c0aa", dark: "#0c0a06" };
  const boss = MON.find((m) => m.n === "Shoutandcomma"), mon = NEW_MON.find((m) => m.n === "Parenthesaurus");
  const sym = (id, svgStr) => { const m = /^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svgStr); return m ? `<symbol id="${id}" viewBox="${m[1]}">${m[2]}</symbol>` : ""; };
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${SPRITE_DEFS}</defs>`
    + sym(bossId("pyramid", 3), svg(bossForm(boss, "mega"))) + sym("map-legend-pyramid", svg(bossForm(boss, "legend")))
    + sym(lookId(mon.n, 0), svg(mon)) + sym("map-cap", heroSvg(HEROES[5])) + `</svg>`;
  const floors = (state, now) => Array.from({ length: FLOORS }, (_, k) => ({ i: k + 1, kind: k + 1 === FLOORS ? "boss" : k + 1 === RESCUE_FLOOR ? "rescue" : "floor",
    state: now == null ? state : k < now ? "done" : k === now ? "now" : "plain" }));
  const level = (n, state, o = {}) => Object.assign({ kind: "level", n, h: LEVEL_H, state, right: n % 2 === 1, stars: state === "done" ? 14 : 0, max: 18, stage: n % 5 === 0 ? 3 : 0,
    floors: floors(state, o.now), dark: o.dark || 0, hits: [{ label: `Depth ${n}` }] }, o);
  const S = { id: "pyramid", name: "The Parenthesis Pyramid", grade: "Grade 5", open: true, current: true, legend: { state: "locked" }, lock: { after: "The Fraction Forge" } };
  const pieces = [{ kind: "pass", h: PASS_H, from: "forge", to: "pyramid", hits: [] }, { kind: "portal", h: PORTAL_H, open: true, hits: [{ label: S.name }] },
    level(4, "done"), level(5, "done"), level(6, "here", { now: 2, figure: { n: mon.n, met: true, look: 0, spot: "under", size: 40, flip: false } }), level(7, "dark", { dark: 0.3 }), level(8, "dark", { dark: 0.7 }),
    { kind: "legend", h: LEGEND_H, hits: [{ label: "The Legend's door" }] }];
  S.pieces = pieces; S.h = pieces.reduce((t, p) => t + p.h, 0);
  const sealed = Object.assign({}, S, { open: false }), sealedPieces = [{ kind: "portal", h: PORTAL_H, open: false, hits: [{ label: "Sealed" }] }, { kind: "rock", h: ROCK_H, hits: [] }];
  const fight = `<div class="py-fight" style="background-color:${PAL.bg};background-image:url(&quot;data:image/svg+xml,${encodeURIComponent(farArt("pyramid"))}&quot;)">
      <div class="py-box"><div class="py-name"><b>${esc(mon.n)}</b><span>🦴</span><i></i></div>${svg(mon)}</div>
      <div class="py-side" style="background:${PAL.panel}cc;border-color:${PAL.edge}"><div class="py-prob">(6 + 4) × 3 = <span style="border-color:${PAL.edge}">□</span></div>
        <div class="py-pad">${["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "⌫"].map((k) => `<span style="background:${PAL.btn2};border-color:${PAL.edge}">${k}</span>`).join("")}</div></div></div>`;
  const swatches = Object.entries(PAL).map(([k, v]) => `<span class="g-swatch"><i style="background:${v}"></i>--${k} ${v}</span>`).join(" ");
  const map = (Sx) => `<div class="py-map">${Sx.pieces.map((p) => mapPiece(Sx, p)).join("")}</div>`;
  document.getElementById("pyramidGrid").innerHTML = sprite
    + `<div class="py-row"><div><h3>The fight</h3>${fight}<p class="g-meta">The wall behind the monster, its far layer drifting round the panels (as the game's frosted glass), and the palette: ${swatches}</p>`
    + `<div class="g-stage py-tile" style="--wall:var(--wall-pyramid)"></div><p class="g-meta">The wall alone (design/walls/pyramid.mjs).</p></div>`
    + `<div><h3>On the map</h3>${map(Object.assign(sealed, { pieces: sealedPieces, h: PORTAL_H + ROCK_H }))}<p class="g-meta">Sealed, before it opens.</p>${map(S)}<p class="g-meta">Open: the pass from the Forge, its pylon, depths 4–8 (depth 5 a mega boss's) and the Legend's door, locked.</p></div>`
    + `<div><h3>Far layer</h3><div class="py-far">${farSvg(S)}</div></div></div>`;
}
