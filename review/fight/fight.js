// The fight picker (review/fight/): a stratum, one of its monsters (its pool and its boss), a
// floor (6 is the boss's), a depth, and one of the problems that monster asks (its strand's in that
// stratum, or the stratum's band's, grouped by level), or any. "Fight!" opens the game with its
// test aids: ?enter (the stratum's grade, for a device with no player yet), ?stratum, ?monster,
// ?floor, ?depth, ?fact and ?again (that problem every time), and ?spells, ?moments, ?chest and
// ?stacked. The picks are kept on this device (sumgeon:fight) for next time.
import { WINGS, bandOf } from "../../js/wings.js";
import { BANDS, pool, factOf } from "../../js/learn.js";
import { asks } from "../../js/traits.js";
import { MON } from "../../js/monsters.js";

const $ = (id) => document.getElementById(id), KEY = "sumgeon:fight";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const opts = (el, list, pick) => { el.innerHTML = list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(""); if (pick != null && list.some(([v]) => v === pick)) el.value = pick; };

opts($("stratum"), WINGS.map((w) => [w.id, w.name]), saved.stratum);
const wing = () => WINGS.find((w) => w.id === $("stratum").value);
function monsters() {
  const w = wing();
  opts($("monster"), [...w.pool.map((n) => [n, n]), [w.boss, `${w.boss} (boss)`]], saved.monster);
  floors();
}
function floors() {
  const boss = $("monster").value === wing().boss;
  opts($("floor"), boss ? [["6", "6: the boss"]] : [1, 2, 3, 4, 5].map((n) => [String(n), n === 3 ? "3 (the rescue floor's place)" : String(n)]), saved.floor);
  facts();
}
function facts() {
  const w = wing(), name = $("monster").value, m = MON.find((x) => x.n === name) || { n: name }, bk = bandOf(w, m) || w.band, band = BANDS[bk];
  const test = asks(m), list = pool(bk).filter((f) => !test || test(f.op, f.key));
  let html = `<option value="">Any (as the game picks)</option>`;
  band.levels.forEach((l, i) => {
    const here = list.filter((f) => f.level === i);
    if (here.length) html += `<optgroup label="${esc(l.name)}">${here.map((f) => { let q = ""; try { q = factOf(f.key, () => 0.5).q || ""; } catch {} return `<option value="${esc(f.key)}">${esc(q ? `${q}  ·  ${f.key}` : f.key)}</option>`; }).join("")}</optgroup>`;
  });
  $("fact").innerHTML = html;
  if (saved.fact && list.some((f) => f.key === saved.fact)) $("fact").value = saved.fact;
  url();
}
function url() {
  const w = wing(), q = new URLSearchParams();
  q.set("enter", String(WINGS.indexOf(w)));
  q.set("stratum", w.id); q.set("monster", $("monster").value); q.set("floor", $("floor").value);
  const d = Math.max(1, Math.round(Number($("depth").value) || 1)); if (d > 1) q.set("depth", String(d));
  if ($("fact").value) q.set("fact", $("fact").value);
  for (const k of ["again", "spells", "moments", "chest", "stacked"]) if ($(k).checked && (k !== "again" || $("fact").value)) q.set(k, "");
  const href = "../../?" + q.toString().replace(/=(&|$)/g, "$1");
  $("go").href = href; $("url").textContent = href.slice(5);
  saved = { stratum: w.id, monster: $("monster").value, floor: $("floor").value, depth: d, fact: $("fact").value, checks: ["again", "spells", "moments", "chest", "stacked"].filter((k) => $(k).checked) };
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
}
$("depth").value = saved.depth || 1;
for (const k of saved.checks || []) if ($(k)) $(k).checked = true;
$("stratum").onchange = () => { saved.monster = saved.floor = saved.fact = null; monsters(); };
$("monster").onchange = () => { saved.floor = saved.fact = null; floors(); };
$("floor").onchange = url; $("fact").onchange = url; $("depth").oninput = url;
for (const k of ["again", "spells", "moments", "chest", "stacked"]) $(k).onchange = url;
monsters();
