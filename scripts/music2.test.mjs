// The upbeat background music (js/music2.js): every style's version of every stratum composes a
// valid song (no NaN, notes in range and in key, the loop as long as intended, seeded, varying
// each time round), and plays on a stand-in AudioContext with sane values. How it sounds and how
// loud it is need a real browser: scripts/music-browser.mjs --upbeat.
import assert from "node:assert/strict";
import { STYLES, STYLE_IDS, STRATA, IDS, BARS, plan, song, start, loopSeconds, introSeconds, midiOf, inPent, DEFAULT_LEVEL, DUCK, VOICE_NAMES, MUSIC_CHOICES, musicChoice, tuneSeed, PREVIEW_MS } from "../js/music2.js";
import { DEFAULT_SETTINGS } from "../js/store.js";

assert.deepEqual(Object.keys(STYLES), STYLE_IDS);
assert.deepEqual(Object.keys(STRATA), IDS);
assert.ok(DEFAULT_LEVEL > 0 && DEFAULT_LEVEL <= 1 && DUCK > 0 && DUCK < 0.4);
const pc = (n) => ((n % 12) + 12) % 12;
const key = (root, degs) => new Set(degs.map((d) => pc(midiOf(root, d))));
const MAJOR = [0, 1, 2, 3, 4, 5, 6], PENT = [0, 1, 2, 4, 5];

for (const s of STYLE_IDS) for (const id of IDS) {
  const L = loopSeconds(s, id), where = `${s}/${id}`, Z = STRATA[id];
  // A loop of 32 bars, between half a minute and a minute and a half.
  assert.ok(L >= 45 && L <= 90, `${where}: a loop of ${L.toFixed(1)} s`);
  const one = song(s, id, 1, 0), p = plan(s, id, 1, L * 3, { sprinkles: true });
  assert.deepEqual(plan(s, id, 1, L * 3, { sprinkles: true }), p, `${where}: repeatable`);
  assert.ok(p.every((e, i) => i === 0 || e.t >= p[i - 1].t), `${where}: in time order`);
  for (const e of p) {
    assert.ok(VOICE_NAMES.includes(e.voice), `${where}: an instrument ${e.voice}`);
    for (const k of ["t", "dur", "vel", "pan"]) assert.ok(Number.isFinite(e[k]), `${where}: ${k} ${e[k]}`);
    assert.ok(e.t >= 0 && e.t < L * 3 && e.dur > 0 && e.dur < 5 && e.vel > 0 && e.vel <= 1 && Math.abs(e.pan) <= 1, `${where}: ${JSON.stringify(e)}`);
    if (e.voice === "drop") assert.ok(e.f > 500 && e.f < 3000);
    else if (e.note != null) assert.ok(Number.isInteger(e.note) && e.note >= 28 && e.note <= 100, `${where}: note ${e.note} out of range`);
  }
  // Every note of the loop starts within it; the song spans it (its last note in its last bar).
  assert.ok(one.every((e) => e.t >= 0 && e.t < L), `${where}: a note outside its loop`);
  assert.ok(one[one.length - 1].t > L * (BARS - 1) / BARS, `${where}: the song fills its loop`);
  // In key: the tune in the major pentatonic, everything pitched in the major scale.
  const tune = p.filter((e) => e.part === "lead" || e.part === "sprinkle" && e.note != null);
  assert.ok(tune.every((e) => key(Z.root, PENT).has(pc(e.note))), `${where}: the tune keeps to the pentatonic`);
  assert.ok(p.every((e) => e.note == null || key(Z.root, MAJOR).has(pc(e.note))), `${where}: a note out of the key`);
  // Every part plays; the drums sit out sometimes (or always, in the Cellar).
  const parts = new Set(p.map((e) => e.part));
  for (const part of ["lead", "bass", "comp", "sprinkle"]) assert.ok(parts.has(part), `${where}: no ${part}`);
  if (Z.flavor !== "simple") assert.ok(parts.has("flavor"), `${where}: no ${Z.flavor}`);
  // Not too busy: a calm number of notes a second.
  assert.ok(p.length / (L * 3) < 16, `${where}: ${(p.length / (L * 3)).toFixed(1)} notes a second`);
  // Generative: the A tune comes back each time round, the B section is new.
  const lead = (k, from, to) => song(s, id, 1, k).filter((e) => e.part === "lead" && e.t >= from * L / 4 && e.t < to * L / 4).map((e) => e.note);
  assert.deepEqual(lead(1, 0, 0.25), lead(2, 0, 0.25), `${where}: the A tune's first two bars are the same each time round`);
  assert.notDeepEqual(lead(1, 2, 3), lead(2, 2, 3), `${where}: the B section changes`);
  assert.notDeepEqual(plan(s, id, 2, L).map((e) => e.note), plan(s, id, 1, L).map((e) => e.note), `${where}: another seed, another tune`);
}
// The Hall's answer comes in the bar's second half, after the tune's first half.
{
  const bar = loopSeconds("toybox", "hall") / BARS, ev = song("toybox", "hall", 3, 1), pos = (e) => Math.round(e.t / (bar / 8)) % 8;
  const answers = ev.filter((e) => e.part === "flavor"), calls = ev.filter((e) => e.part === "lead" && e.t < bar * 24);
  assert.ok(answers.length > 20 && answers.every((e) => pos(e) >= 3.99), "the Hall's answers are in the second half");
  assert.ok(calls.filter((e) => Math.round(e.t / bar) % 8 < 6).every((e) => pos(e) < 4.01), "the Hall's tune is in the first half");
}
// A cadence: each A section's tune ends on the tonic.
for (const s of STYLE_IDS) for (const id of IDS) {
  const L = loopSeconds(s, id), ev = song(s, id, 5, 1).filter((e) => e.part === "lead" && e.t < L / 4);
  assert.equal(pc(ev[ev.length - 1].note), pc(STRATA[id].root), `${s}/${id}: the A tune ends home`);
}
assert.ok(inPent(0) && !inPent(3) && !inPent(6));
assert.throws(() => plan("polka", "cellar", 1, 10));
assert.throws(() => plan("toybox", "attic", 1, 10));

/* ---------- on a stand-in AudioContext ---------- */
function fakeContext(seconds) {
  const sampleRate = 44100, nodes = [], problems = [];
  const check = (what, v) => { if (!Number.isFinite(v)) problems.push(`${what} = ${v}`); };
  const param = (name) => ({
    value: 0,
    setValueAtTime(v, t) { check(name, v); check(name + " time", t); },
    linearRampToValueAtTime(v, t) { check(name, v); check(name + " time", t); },
    exponentialRampToValueAtTime(v, t) { check(name, v); if (!(v > 0)) problems.push(`${name} exponential to ${v}`); },
    setTargetAtTime(v, t, tau) { check(name, v); check(name + " time", t); if (!(tau > 0)) problems.push(`${name} time constant ${tau}`); },
    cancelScheduledValues() {}
  });
  const node = (kind, params, extra) => {
    const n = Object.assign({ kind, connect: (d) => d, disconnect() {} }, extra);
    for (const p of params) n[p] = param(kind + "." + p);
    nodes.push(n);
    return n;
  };
  const source = (kind, params) => node(kind, params, {
    start(t) { this.started = t || 0; check(kind + " start", this.started); },
    stop(t) { this.stopped = t; check(kind + " stop", t); if (t < this.started) problems.push(`${kind} stops before it starts`); }
  });
  return {
    sampleRate, currentTime: 0, length: sampleRate * seconds, destination: node("destination", []), nodes, problems,
    createOscillator: () => source("osc", ["frequency", "detune"]),
    createGain: () => node("gain", ["gain"]),
    createBiquadFilter: () => node("filter", ["frequency", "Q", "gain"]),
    createStereoPanner: () => node("pan", ["pan"]),
    createConvolver: () => node("convolver", []),
    createDynamicsCompressor: () => node("comp", ["threshold", "ratio", "attack", "release", "knee"]),
    createBuffer: (ch, n, sr) => { const d = Array.from({ length: ch }, () => new Float32Array(n)); return { numberOfChannels: ch, length: n, sampleRate: sr, getChannelData: (c) => d[c] }; }
  };
}
for (const s of STYLE_IDS) for (const id of IDS) {
  const secs = 100, ctx = fakeContext(secs), seen = [];
  const h = start(ctx, s, id, ctx.destination, { seed: 1, sprinkles: true, onEvent: (e) => seen.push(e) });
  assert.deepEqual(ctx.problems, [], `${s}/${id}: bad values`);
  assert.equal(seen.length, plan(s, id, 1, secs, { sprinkles: true }).length, `${s}/${id}: the whole plan is scheduled offline`);
  const oscs = ctx.nodes.filter((n) => n.kind === "osc");
  assert.ok(oscs.every((o) => o.frequency.value < ctx.sampleRate / 2 && o.stopped != null), `${s}/${id}: every sound ends`);
  h.setLevel(0.3); h.duck(true); h.duck(false);
  assert.deepEqual(ctx.problems, [], `${s}/${id}: bad values after level and duck`);
}

// Starting partway (Settings' preview skips the intro): only the notes from there on, scheduled from now.
{
  const ctx = fakeContext(10), seen = [], from = introSeconds("march", "hall");
  start(ctx, "march", "hall", ctx.destination, { seed: 4, from, onEvent: (e, at) => seen.push([e, at]) });
  assert.deepEqual(ctx.problems, []);
  assert.ok(seen.length > 10 && seen.every(([e, at]) => e.t >= from - 0.15 && at >= 0), "from: nothing before it, nothing in the past");
  assert.ok(seen.some(([e]) => e.part === "lead" && e.t < from + 1), "from the intro's end, the tune comes in at once");
}

/* ---------- the jukebox setting and the tune per depth ---------- */
assert.deepEqual(MUSIC_CHOICES, ["off", ...STYLE_IDS]);
assert.equal(MUSIC_CHOICES[0], "off");
// Off is the default: none saved, an old save's true or false, or anything unknown.
for (const v of [undefined, null, true, false, "", "polka", 3]) assert.equal(musicChoice(v), "off", `musicChoice(${v})`);
for (const s of MUSIC_CHOICES) assert.equal(musicChoice(s), s);
assert.equal(DEFAULT_SETTINGS.music, "off");
assert.ok(PREVIEW_MS >= 3000 && PREVIEW_MS <= 10000, "a preview of a few seconds");
// Each stratum's depth: the same tune every time, a different one at the next depth and in each stratum.
for (const id of IDS) {
  const seeds = Array.from({ length: 30 }, (_, i) => tuneSeed(id, i + 1));
  assert.ok(seeds.every((x) => Number.isInteger(x) && x >= 1), `${id}: seeds are whole numbers from 1`);
  assert.equal(new Set(seeds).size, seeds.length, `${id}: every depth its own tune`);
  assert.deepEqual(seeds, Array.from({ length: 30 }, (_, i) => tuneSeed(id, i + 1)), `${id}: repeatable`);
  for (const s of STYLE_IDS) {
    const notes = (d) => plan(s, id, tuneSeed(id, d), 20).filter((e) => e.part === "lead").map((e) => e.note);
    assert.notDeepEqual(notes(3), notes(4), `${s}/${id}: depth 4 isn't depth 3's tune`);
  }
}
assert.notEqual(tuneSeed("cellar", 3), tuneSeed("hall", 3));
assert.equal(tuneSeed("cellar", undefined), tuneSeed("cellar", 1)); // no depth yet: depth 1's

console.log(`✓ music2: ${STYLE_IDS.length} styles × ${IDS.length} strata compose in key, loop and vary; every note plays; the jukebox's setting and tunes per depth`);
