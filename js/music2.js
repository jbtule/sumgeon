// Upbeat background music: three friendly styles, each with a version for every stratum, made
// live with Web Audio (no files, no samples), like sfx.js and music.js. The game's jukebox
// (Settings → Game → Music, saved per player as settings.music: "off" or a style) plays it in a
// run, a tune per stratum and depth (tuneSeed); auditioned on review/music/.
//
// It's composed, not looped from a list: each stratum has a key, a tempo, a little swing and a
// flavor; each style has its instruments and its bass, comp and drum patterns. A song is 32 bars
// in four 8-bar sections, A A B A (about 65–85 s), in a major key with a pentatonic tune:
//   - the A tune grows from a two-bar motif (said, repeated with a new ending, moved up or down,
//     then a cadence home), from the seed, so it's the same tune every time round;
//   - each time round the A's endings change a little, the B section is new, the lead swaps to
//     its second instrument, and the drums sit out a B now and then.
// No drones, pads, noise or long reverbs: short struck and plucked sounds in a small room.
//
//   plan(style, id, seed, seconds, { sprinkles })  the notes, in time order (pure, no audio;
//     scripts/music2.test.mjs)
//   start(ctx, style, id, dest, { seed, level, fadeIn, from, sprinkles, onEvent })  plays it, and
//     returns { stop(fadeMs), setLevel(v), duck(on), style, id, seed }. duck(true) drops it
//     about 11 dB, for the voice (the game calls it from speech.js onTalk and for Hero Moments).
//   musicChoice(v)  a saved setting as "off" or a style (anything else, an old save's true, is "off")
//   tuneSeed(id, depth)  the tune for a stratum's depth: the same every time, another one deeper
// Sprinkles are the accents the user liked in music.js (a water drop, a music-box chime), now
// and then, in key, on the beat.

export const DEFAULT_LEVEL = 0.5;
export const DUCK = 0.28; // about −11 dB under a voice
export const IDS = ["cellar", "hall", "mines", "tower", "forge"];
export const STYLE_IDS = ["toybox", "march", "chip"];
export const BARS = 32; // a song: A A B A, 8 bars each
export const SECTIONS = ["A", "A", "B", "A"];

/* ---------- the jukebox (the game's setting) ---------- */
export const MUSIC_OFF = "off";
export const MUSIC_CHOICES = [MUSIC_OFF, "toybox", "march", "chip"]; // Settings' order: Off first, the default
export const musicChoice = (v) => (MUSIC_CHOICES.includes(v) ? v : MUSIC_OFF);
export const PREVIEW_MS = 6000; // a style tapped in Settings plays this long, then fades
// Each stratum's depth has its own tune, the same every time: the seed is the stratum and the depth
// (song() mixes the stratum and the style in again, so one seed makes different tunes in each).
export function tuneSeed(id, depth) {
  const d = Math.max(1, Math.floor(+depth || 1));
  const h = [...String(id)].reduce((a, c) => (Math.imul(a ^ c.charCodeAt(0), 16777619)) >>> 0, 2166136261);
  return (seedOf(h, d, 0x7e57) % 999983) + 1;
}

// A small seeded RNG (mulberry32), as in music.js: r() is in [0, 1).
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const between = (r, a, b) => a + (b - a) * r();
export const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/* ---------- harmony ---------- */
// Notes are scale degrees of the major scale (0 = the tonic, 7 = an octave up), turned into
// MIDI at the end. Tunes keep to the major pentatonic (degrees 1 2 3 5 6), which never clashes.
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PENT = [0, 1, 2, 4, 5];
const mod7 = (d) => ((d % 7) + 7) % 7;
export const midiOf = (root, deg) => root + 12 * Math.floor(deg / 7) + MAJOR[mod7(deg)];
export const inPent = (d) => PENT.includes(mod7(d));
const isTone = (chord, d) => [0, 2, 4].includes(mod7(d - chord));
// Chords by their root degree: I 0, ii 1, IV 3, V 4, vi 5. A ends home on I; B ends on V, to lead back.
const A_PROGS = [[0, 3, 0, 4, 0, 3, 4, 0], [0, 5, 3, 4, 0, 5, 4, 0], [0, 0, 3, 0, 0, 4, 4, 0], [0, 3, 5, 4, 0, 3, 4, 0]];
const B_PROGS = [[3, 3, 0, 0, 1, 1, 4, 4], [5, 3, 0, 4, 5, 3, 1, 4], [3, 4, 0, 5, 3, 4, 1, 4], [3, 0, 3, 0, 5, 1, 4, 4]];
// A bar's onsets, in eighths. HALF ones leave the bar's second half for an answer (the Hall).
const RHYTHMS = [[0, 2, 4, 6], [0, 3, 6], [0, 1, 2, 4], [0, 2, 3, 4, 6], [0, 4, 6, 7], [0, 1, 3, 4, 6], [2, 4, 6], [0, 2, 4]];
const HALF = [[0, 2], [0, 1, 2], [0, 2, 3], [0, 3], [1, 2, 3]];
const LO = 0, HI = 9; // the tune's range: the tonic to the third an octave up

function snap(d, dir) { while (!inPent(d)) d += dir || 1; return Math.max(LO, Math.min(HI, d)); }
// The nearest chord tone (in the pentatonic) to d, for strong beats.
function toneNear(chord, d) {
  let best = null;
  for (let k = d - 4; k <= d + 4; k++) if (k >= LO && k <= HI && inPent(k) && isTone(chord, k) && (best == null || Math.abs(k - d) < Math.abs(best - d))) best = k;
  return best == null ? snap(d) : best;
}
function walk(r, d) { const s = pick(r, [-2, -1, -1, 1, 1, 2]); return snap(d + s, s < 0 ? -1 : 1); }

// A two-bar motif: [{ s: eighth 0–15, d }].
function motif(r, half) {
  const out = [];
  let d = pick(r, [2, 4, 4, 7]);
  [0, 1].forEach((b) => pick(r, half ? HALF : RHYTHMS).forEach((s) => { d = walk(r, d); out.push({ s: b * 8 + s, d }); }));
  return out;
}
// An 8-bar phrase over prog from a motif: said, said again with a new ending, moved (a sequence),
// then a cadence onto home (I) or, for B, onto V. Strong beats land on chord tones.
function phrase(r, prog, m, end, half) {
  const notes = [], put = (bar0, list) => list.forEach((n) => {
    const s = bar0 * 8 + n.s, chord = prog[Math.floor(s / 8)];
    notes.push({ s, d: n.s % 4 === 0 ? toneNear(chord, n.d) : snap(n.d) });
  });
  put(0, m);
  let d = m[m.length - 1].d;
  put(2, m.map((n, i) => (i < m.length - 2 ? n : { s: n.s, d: (d = walk(r, d)) })));
  const shift = pick(r, [1, 2, -1, -2, 3]);
  put(4, m.map((n) => ({ s: n.s, d: snap(n.d + shift, shift < 0 ? -1 : 1) })));
  // The cadence: stepping toward the goal, then one long note on it.
  const goal = end === "home" ? (d > 4 ? 7 : 0) : toneNear(prog[7], 4);
  d = notes[notes.length - 1].d;
  (half ? [0, 2] : [0, 2, 4, 6]).forEach((s) => { d = snap(d + Math.sign(goal - d) * pick(r, [1, 1, 2]), goal < d ? -1 : 1); notes.push({ s: 48 + s, d: toneNear(prog[6], d) }); });
  notes.push({ s: 56, d: goal, long: true });
  // Each note lasts to the next (at most half a bar); the last one most of a bar.
  notes.forEach((n, i) => { n.len = n.long ? 6 : Math.min(4, (notes[i + 1] ? notes[i + 1].s : 64) - n.s); });
  return notes;
}

/* ---------- the strata and the styles ---------- */
// Each stratum: its key (root, MIDI), tempo, swing (how late the off-beat eighths come, a share
// of an eighth) and its flavor, a part of its own in every style.
export const STRATA = {
  cellar: { name: "The Counting Cellar", root: 60, bpm: 96, swing: 0.16, trim: 1.3, flavor: "simple", about: "C major, 96 a minute, a gentle swing. The simplest: fewer parts, a soft bass, nothing on top." },
  hall: { name: "The Balance Hall", root: 65, bpm: 104, swing: 0, flavor: "answer", about: "F major, 104, straight. Call and response: the tune plays in each bar's first half and a second instrument answers it, a third higher, in the second (balance)." },
  mines: { name: "The Crystal Mines", root: 62, bpm: 108, swing: 0.08, flavor: "sparkle", lead: 12, about: "D major, 108, a little swing, the tune an octave up. Crystal bells run up the chord every other bar." },
  tower: { name: "The Tables Tower", root: 58, bpm: 92, swing: 0, flavor: "fanfare", about: "B♭ major, 92, the grandest: a soft brass chord on every bar's downbeat and a low tom roll into each new section." },
  forge: { name: "The Fraction Forge", root: 55, bpm: 116, swing: 0, flavor: "anvil", lead: 12, about: "G major, 116, the busiest: a bright little anvil taps a rhythm (tonic and fifth) under the tune." }
};
// Each style: the lead and its second instrument (they swap each time round; a stratum can have
// its own), the bass and comp patterns ([eighth, chord tone 0 root/1 third/2 fifth, octave]),
// drums (16ths, "x" loud, "o" soft) and its tempo against the stratum's.
export const STYLES = {
  toybox: {
    name: "Toy box", tempo: 1, trim: 2.7, trims: { tower: 1.3 },
    about: "Kalimba and music box over light pizzicato. Like a wind-up toy: plinky and cozy, with only a soft tick for a drum. The lead swaps between kalimba and music box each time round (the Mines: music box and crystal bell; the Tower: marimba).",
    lead: { default: "kalimba", mines: "musicbox", tower: "marimba" }, alt: { default: "musicbox", mines: "bell", tower: "kalimba" },
    bass: { voice: "pizz", pat: [[0, 0, 0], [4, 2, 0]] },
    comp: { voice: "pizz", pat: [[2, 1, 1], [3, 2, 1], [6, 1, 1], [7, 2, 1]] },
    drums: { tick: "....o.......o..." }
  },
  march: {
    name: "Adventure march", tempo: 1.04, trim: 3.7, trims: { mines: 0.9 },
    about: "Cheerful plucked strings with a strummed chord on 2 and 4, a walking pizzicato bass, a soft kick and woodblock. A bit heroic, like setting off on a quest. The Tower's lead is a soft horn.",
    lead: { default: "pluck", tower: "horn" }, alt: { default: "marimba", tower: "pluck" },
    bass: { voice: "pizz", pat: [[0, 0, 0], [4, 2, 0], [6, 1, 0]] },
    comp: { voice: "strum", pat: [[2, 0, 1], [6, 0, 1]] },
    drums: { kick: "x.......o.......", block: "....x..o....x.o." }
  },
  chip: {
    name: "Chiptune lite", tempo: 1.08, trim: 1.5,
    about: "A soft square-wave tune (filtered, so it isn't buzzy) over a bouncing triangle bass in octaves and little off-beat chord blips, with a tiny kick and tick. Like an old handheld game, turned down.",
    lead: { default: "square" }, alt: { default: "tri" },
    bass: { voice: "tribass", pat: [[0, 0, 0], [1, 0, 1], [2, 0, 0], [3, 0, 1], [4, 2, 0], [5, 0, 1], [6, 2, 0], [7, 0, 1]] },
    comp: { voice: "blip", pat: [[2, 1, 1], [6, 2, 1]] },
    drums: { kick: "x.......x.......", tick: "..o...o...o...o." }
  }
};

/* ---------- composing ---------- */
export function loopSeconds(style, id) { return (BARS * 4 * 60) / bpmOf(style, id); }
// The first time round opens with two bars of bass and comp before the tune: a preview skips them.
export function introSeconds(style, id) { return (2 * 4 * 60) / bpmOf(style, id); }
const bpmOf = (style, id) => STRATA[id].bpm * STYLES[style].tempo;
function check(style, id) {
  if (!STYLES[style]) throw new Error("music2: no style " + style);
  if (!STRATA[id]) throw new Error("music2: no stratum " + id);
}
const seedOf = (...xs) => xs.reduce((a, x) => (Math.imul(a ^ (x >>> 0), 2654435761) + 0x9e3779b9) >>> 0, 0x1234567);

// One time round the song (loop k): every note, t in seconds from the loop's start.
export function song(style, id, seed, k) {
  check(style, id);
  const S = STYLES[style], Z = STRATA[id], base = rng(seedOf(seed, IDS.indexOf(id), STYLE_IDS.indexOf(style)));
  const r = rng(seedOf(seed, k + 1, IDS.indexOf(id), STYLE_IDS.indexOf(style), 77));
  const bar = (4 * 60) / bpmOf(style, id), eighth = bar / 8, half = Z.flavor === "answer";
  const when = (b, pos) => b * bar + pos * eighth + (pos % 1 === 0 && pos % 2 === 1 ? Z.swing * eighth : 0);
  const leadRoot = Z.root + (Z.lead || 0), lo = Z.root - 12;
  const leadVoice = (k % 2 ? S.alt : S.lead), lead = leadVoice[id] || leadVoice.default;
  const other = ((k % 2 ? S.lead : S.alt)[id] || (k % 2 ? S.lead : S.alt).default);
  // The A tune and chords are the seed's (the same every time round); B is new each time.
  const aProg = pick(base, A_PROGS), aMotif = motif(base, half);
  const ev = [], add = (e) => ev.push(Object.assign({ pan: 0 }, e, { vel: Math.max(0.2, Math.min(1, e.vel + between(r, -0.08, 0.08))) }));
  SECTIONS.forEach((sec, si) => {
    const b0 = si * 8, prog = sec === "A" ? aProg : pick(r, B_PROGS);
    const tune = sec === "A" ? phrase(r, prog, aMotif, "home", half) : phrase(r, prog, motif(r, half), "open", half);
    const breakdown = sec === "B" && k % 2 === 1; // drums sit out, the second instrument takes the tune
    const intro = k === 0 && si === 0;
    tune.forEach((n) => {
      if (intro && n.s < 16) return; // the first time, two bars of bass and comp before the tune
      add({ t: when(b0, n.s), part: "lead", voice: breakdown ? other : lead, note: midiOf(leadRoot, n.d), dur: n.len * eighth, vel: n.s % 8 === 0 ? 0.9 : 0.75, pan: -0.1 });
    });
    for (let b = 0; b < 8; b++) {
      const c = prog[b], at = b0 + b, tone = (i, oct) => midiOf(lo, c + i * 2 + oct * 7);
      // The bass (the Cellar's only on the strong beats), then the comp.
      S.bass.pat.forEach(([s, i, oct]) => { if (Z.flavor !== "simple" || s % 4 === 0) add({ t: when(at, s), part: "bass", voice: S.bass.voice, note: tone(i, oct), dur: eighth * (S.bass.pat.length > 4 ? 0.9 : 1.8), vel: s === 0 ? 0.9 : 0.7 }); });
      S.comp.pat.forEach(([s, i, oct]) => {
        if (Z.flavor === "simple" && s % 2 === 1) return;
        const notes = S.comp.voice === "strum" ? [0, 1, 2].map((j) => tone(j, oct)) : [tone(i, oct)];
        notes.forEach((note, j) => add({ t: when(at, s) + j * 0.018, part: "comp", voice: S.comp.voice, note, dur: eighth * 1.5, vel: 0.6, pan: 0.25 }));
      });
      // Drums.
      if (!breakdown && Z.flavor !== "simple") Object.entries(S.drums).forEach(([v, pat]) => [...pat].forEach((ch, i) => {
        if (ch !== ".") add({ t: when(at, i / 2), part: "drums", voice: v, note: null, dur: 0.1, vel: ch === "x" ? 0.85 : 0.55, pan: v === "tick" ? 0.3 : 0 });
      }));
      if (Z.flavor === "simple" && style !== "toybox" && b % 2 === 0) add({ t: when(at, 0), part: "drums", voice: style === "chip" ? "kick" : "block", note: null, dur: 0.1, vel: 0.55 });
      // The stratum's own part.
      if (Z.flavor === "sparkle" && b % 2 === 1) [0, 1, 2, 3].forEach((j) => add({ t: when(at, 4 + j), part: "flavor", voice: "bell", note: midiOf(Z.root + 12, c + [0, 2, 4, 7][j]), dur: eighth, vel: 0.45 + j * 0.08, pan: 0.4 }));
      if (Z.flavor === "fanfare") {
        [0, 2, 4].forEach((j) => add({ t: when(at, 0), part: "flavor", voice: "horn", note: midiOf(lo, c + j), dur: bar * 0.45, vel: 0.5, pan: 0.15 }));
        if (b === 7) [4, 5, 6, 7].forEach((s) => add({ t: when(at, s), part: "flavor", voice: "tom", note: midiOf(lo - 12, s === 7 ? 4 : 0), dur: 0.3, vel: 0.5 + (s - 4) * 0.1 }));
      }
      if (Z.flavor === "anvil" && !breakdown) [..."..x...x...x..xx."].forEach((ch, i) => {
        if (ch === "x") add({ t: when(at, i / 2), part: "flavor", voice: "anvil", note: midiOf(Z.root + 24, i === 13 ? 4 : 0), dur: 0.2, vel: i === 2 ? 0.7 : 0.5, pan: 0.35 });
      });
    }
    // The Hall's answer: each bar's first half again, a third up, on the other instrument.
    if (half) tune.forEach((n) => {
      if (n.long || n.s >= 48 || (intro && n.s < 16)) return;
      add({ t: when(b0, n.s + 4), part: "flavor", voice: other, note: midiOf(leadRoot, snap(n.d + 2)), dur: n.len * eighth, vel: 0.6, pan: 0.35 });
    });
  });
  return ev.sort((a, b) => a.t - b.t);
}

// The sprinkles (music.js's accents, liked by the user): a water drop or a two- or three-note
// music-box chime in the key, now and then, on the beat. Their own stream, apart from the song.
function sprinkles(id, seed, seconds, beat) {
  const r = rng(seedOf(seed, IDS.indexOf(id), 99)), Z = STRATA[id], out = [];
  for (let t = between(r, 4, 8); t < seconds; t += between(r, 7, 15)) {
    const at = Math.round(t / beat) * beat + beat / 2; // on an off-beat, apart from the kick and bass
    if (r() < 0.45) out.push({ t: at, part: "sprinkle", voice: "drop", note: null, f: between(r, 1100, 2000), dur: 0.3, vel: between(r, 0.6, 1), pan: between(r, -0.6, 0.6) });
    else {
      let d = pick(r, [0, 1, 2, 4, 5]);
      const n = 2 + Math.floor(r() * 2), pan = between(r, -0.5, 0.5);
      for (let i = 0; i < n; i++) { out.push({ t: at + i * beat / 2, part: "sprinkle", voice: "chime", note: midiOf(Z.root + (Z.root >= 62 ? 12 : 24), d), dur: 1, vel: 0.7, pan }); d = snap(d + pick(r, [1, 2, -1]), 1); if (d > 7) d = pick(r, [0, 1, 2]); }
    }
  }
  return out;
}

// Every note in the first `seconds`, in time order (no audio).
export function plan(style, id, seed, seconds, opts) {
  check(style, id);
  seed = seed == null ? 1 : seed;
  const L = loopSeconds(style, id), out = [];
  for (let k = 0; k * L < seconds; k++) song(style, id, seed, k).forEach((e) => { if (e.t + k * L < seconds) out.push(Object.assign(e, { t: e.t + k * L, loop: k })); });
  if (opts && opts.sprinkles) sprinkles(id, seed, seconds, 60 / bpmOf(style, id)).forEach((e) => { if (e.t < seconds) out.push(e); });
  return out.sort((a, b) => a.t - b.t);
}

/* ---------- sound ---------- */
// How loud each instrument is (before the level and the duck), so the parts sit right.
const LOUD = { kalimba: 0.11, musicbox: 0.08, marimba: 0.065, bell: 0.05, pizz: 0.085, pluck: 0.058, strum: 0.025, horn: 0.035, square: 0.035, tri: 0.12, tribass: 0.14, blip: 0.025, kick: 0.05, block: 0.06, tick: 0.025, tom: 0.11, anvil: 0.035, drop: 0.065, chime: 0.05 };
const SEND = { kalimba: 0.3, musicbox: 0.35, marimba: 0.25, bell: 0.4, pizz: 0.15, pluck: 0.2, strum: 0.2, horn: 0.3, square: 0.2, tri: 0.2, tribass: 0.05, blip: 0.2, kick: 0, block: 0.15, tick: 0.1, tom: 0.2, anvil: 0.3, drop: 0.6, chime: 0.45 };

// A small room: a stereo impulse of short, darkening noise (only for the reverb, never heard as air).
function room(ctx, r, seconds) {
  const n = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let y = 0;
    for (let i = 0; i < n; i++) { const k = i / n; y += (r() * 2 - 1 - y) * (0.3 + 0.6 * k); d[i] = y * Math.pow(1 - k, 3); }
  }
  return b;
}
function env(g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setTargetAtTime(0, t + attack, decay / 6.9);
}
function tone(ctx, dest, t, f, type, peak, attack, decay) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  env(g, t, peak, attack, decay);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + attack + decay + 0.05);
  return o;
}
// A struck sound from partials: [[ratio, amp, decay share]].
function struck(ctx, dest, t, f, peak, decay, parts) {
  parts.forEach(([k, a, d]) => { if (f * k < ctx.sampleRate / 2.2) tone(ctx, dest, t, f * k, "sine", peak * a, 0.003, decay * d); });
}
// A held note with a filter: attack, hold for dur, release.
function held(ctx, dest, t, f, type, peak, dur, cut, attack, release) {
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  lp.type = "lowpass"; lp.frequency.value = cut; lp.Q.value = 0.4;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setTargetAtTime(peak * 0.7, t + attack, 0.08);
  g.gain.setTargetAtTime(0, t + Math.max(attack, dur), release / 4);
  o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + Math.max(attack, dur) + release + 0.05);
}
// A pluck: bright, then dark, quickly (the filter closes as it fades).
function pluck(ctx, dest, t, f, peak, decay, type, from) {
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  lp.type = "lowpass"; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(Math.min(from, ctx.sampleRate / 2.2), t);
  lp.frequency.setTargetAtTime(Math.max(f * 1.5, 300), t, decay / 5);
  env(g, t, peak, 0.004, decay);
  o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + decay + 0.05);
}
function thump(ctx, dest, t, from, to, peak, decay) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + decay * 0.5);
  env(g, t, peak, 0.004, decay);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + decay + 0.05);
}
// Each instrument: (ctx, dest, t, f, peak, dur, ev).
const VOICES = {
  kalimba: (c, d, t, f, p) => struck(c, d, t, f, p, 1.3, [[1, 1, 1], [5.95, 0.12, 0.12], [3, 0.05, 0.3]]),
  musicbox: (c, d, t, f, p) => struck(c, d, t, f, p, 1.5, [[1, 1, 1], [3, 0.16, 0.35], [5.4, 0.05, 0.2]]),
  marimba: (c, d, t, f, p) => struck(c, d, t, f, p, 0.7, [[1, 1, 1], [4, 0.22, 0.25], [9.9, 0.03, 0.1]]),
  bell: (c, d, t, f, p) => struck(c, d, t, f, p, 1.6, [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.12, 0.3]]),
  chime: (c, d, t, f, p) => struck(c, d, t, f, p, 1.8, [[1, 1, 1], [3, 0.16, 0.35], [5.4, 0.05, 0.2]]),
  anvil: (c, d, t, f, p) => struck(c, d, t, f, p, 0.45, [[1, 1, 1], [2.76, 0.5, 0.5], [5.4, 0.22, 0.3], [8.9, 0.08, 0.15]]),
  pizz: (c, d, t, f, p) => pluck(c, d, t, f, p, 0.35, "triangle", 2400),
  pluck: (c, d, t, f, p, dur) => pluck(c, d, t, f, p, Math.min(0.9, 0.35 + dur), "sawtooth", 2600),
  strum: (c, d, t, f, p) => pluck(c, d, t, f, p, 0.4, "sawtooth", 2200),
  horn: (c, d, t, f, p, dur) => held(c, d, t, f, "sawtooth", p, dur, 1100, 0.05, 0.25),
  square: (c, d, t, f, p, dur) => held(c, d, t, f, "square", p, dur * 0.85, 2400, 0.008, 0.08),
  tri: (c, d, t, f, p, dur) => held(c, d, t, f, "triangle", p, dur * 0.85, 5000, 0.008, 0.08),
  tribass: (c, d, t, f, p, dur) => held(c, d, t, f, "triangle", p, dur * 0.7, 3000, 0.005, 0.05),
  blip: (c, d, t, f, p) => held(c, d, t, f, "square", p, 0.06, 1800, 0.004, 0.05),
  kick: (c, d, t, f, p) => thump(c, d, t, 150, 50, p, 0.18),
  tom: (c, d, t, f, p) => thump(c, d, t, f * 1.3, f, p, 0.35),
  block: (c, d, t, f, p) => { tone(c, d, t, 820, "sine", p, 0.002, 0.06); tone(c, d, t, 1960, "sine", p * 0.4, 0.002, 0.04); },
  tick: (c, d, t, f, p) => tone(c, d, t, 2900, "sine", p, 0.002, 0.03),
  // music.js's water drop: a sine that rises as it fades.
  drop: (c, d, t, f, p) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, 0.025);
    o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.3);
  }
};
export const VOICE_NAMES = Object.keys(VOICES);

// Plays a style's version of a stratum into dest. opts: seed (1), level (DEFAULT_LEVEL), fadeIn
// (ms, 1500), from (seconds into the song to start at, 0), sprinkles (false), onEvent(ev, at) as
// each note is scheduled.
export function start(ctx, style, id, dest, opts) {
  check(style, id);
  opts = opts || {};
  const seed = opts.seed == null ? 1 : opts.seed, now = ctx.currentTime;
  const levelG = ctx.createGain(), duckG = ctx.createGain(), fadeG = ctx.createGain(), hp = ctx.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = 60; hp.Q.value = 0.5; // nothing a phone can't play
  // So every option comes out about as loud (measured: scripts/music-browser.mjs --upbeat).
  const trim = STYLES[style].trim * (STRATA[id].trim || 1) * ((STYLES[style].trims || {})[id] || 1);
  levelG.gain.value = (opts.level == null ? DEFAULT_LEVEL : opts.level) * trim;
  fadeG.gain.setValueAtTime(0, now);
  fadeG.gain.linearRampToValueAtTime(1, now + (opts.fadeIn == null ? 1500 : opts.fadeIn) / 1000);
  const dry = ctx.createGain(), verb = ctx.createConvolver(), vg = ctx.createGain();
  verb.buffer = room(ctx, rng(seed), 1.1); vg.gain.value = 0.35;
  dry.connect(levelG); verb.connect(vg); vg.connect(levelG);
  levelG.connect(duckG); duckG.connect(fadeG); fadeG.connect(hp); hp.connect(dest || ctx.destination);
  const pans = {};
  const inlet = (v, pan) => {
    const key = v + "|" + pan.toFixed(2);
    if (pans[key]) return pans[key];
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), s = ctx.createGain();
    if (p.pan) p.pan.value = pan;
    s.gain.value = SEND[v];
    p.connect(dry); p.connect(s); s.connect(verb);
    return (pans[key] = p);
  };
  const L = loopSeconds(style, id), from = Math.max(0, +opts.from || 0), t0 = now + 0.1 - from;
  let k = 0, queue = [], qi = 0, timer = null, stopped = false, sprk = opts.sprinkles ? sprinkles(id, seed, 36000, 60 / bpmOf(style, id)) : [], si = 0;
  const play = (e, at) => {
    VOICES[e.voice](ctx, inlet(e.voice, Math.round(e.pan * 4) / 4), at, e.f || (e.note == null ? 440 : hz(e.note)), LOUD[e.voice] * e.vel, e.dur, e);
    if (opts.onEvent) opts.onEvent(e, at);
  };
  function pump(until) {
    const late = ctx.currentTime - t0;
    for (;;) {
      if (qi >= queue.length) { if (queue.length && k * L >= until) break; queue = song(style, id, seed, k).map((e) => Object.assign(e, { t: e.t + k * L })); qi = 0; k++; continue; }
      const e = queue[qi];
      if (e.t >= until) break;
      qi++;
      if (e.t >= late - 0.05) play(e, t0 + Math.max(e.t, late)); // fell behind (a throttled timer): skip, don't pile up
    }
    while (si < sprk.length && sprk[si].t < until) { const e = sprk[si++]; if (e.t >= late - 0.05) play(e, t0 + Math.max(e.t, late)); }
  }
  const offline = typeof ctx.length === "number"; // an OfflineAudioContext: all of it at once
  if (offline) pump(from + ctx.length / ctx.sampleRate);
  else { pump(from + 3); timer = setInterval(() => { if (!stopped) pump(ctx.currentTime - t0 + 3); }, 500); }
  return {
    style, id, seed, loop: L,
    setLevel: (v) => levelG.gain.setTargetAtTime(Math.max(0, v) * trim, ctx.currentTime, 0.08),
    duck: (on) => duckG.gain.setTargetAtTime(on ? DUCK : 1, ctx.currentTime, on ? 0.06 : 0.4),
    stop(fadeMs) {
      if (stopped) return Promise.resolve();
      stopped = true; clearInterval(timer);
      const t = ctx.currentTime, s = (fadeMs == null ? 1200 : fadeMs) / 1000;
      fadeG.gain.cancelScheduledValues(t); fadeG.gain.setValueAtTime(fadeG.gain.value, t); fadeG.gain.linearRampToValueAtTime(0, t + s);
      return new Promise((done) => setTimeout(() => { try { hp.disconnect(); } catch (e) { /* gone */ } done(); }, s * 1000 + 100));
    }
  };
}
