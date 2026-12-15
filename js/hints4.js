// 4th grade's hints (DESIGN.md §4.4, the Fraction Forge), in the school's 4th grade guide's models
// and words: the area model and partial products, partial quotients, equal groups and what's
// left, the standard algorithm in place-value words, fraction bars, a hundred grid, the conversion
// table, the protractor. Like hints.js (which sends 4th grade's facts here): { model, say,
// grownups }, the drawing an SVG string; worked false never shows the answer.
import { angleSvg, angleHint } from "./angles.js";
import { rectSvg, STORIES } from "./third.js";
import { UNITS, factorPairs, moneyText4 } from "./fourth.js";
import { STORIES as WORD } from "./stories.js";

const C = { a: "var(--gold)", b: "var(--coral)", line: "var(--hint-line)", ink: "var(--ink)", muted: "var(--muted)", empty: "var(--hint-empty)" };
const SCALE = 1.5;
const f1 = (n) => Math.round(n * 10) / 10;
const svg = (w, h, body, label) => `<svg viewBox="0 0 ${f1(w)} ${f1(h)}" width="${f1(w * SCALE)}" height="${f1(h * SCALE)}" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, t, size, color, anchor) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor || "middle"}" fill="${color || C.ink}" font-size="${size || 14}" font-weight="900">${t}</text>`;
// A drawing made elsewhere (angles.js, third.js), kept short: its own viewBox nested inside one
// no taller than maxH.
function fitted(inner, maxH, label) {
  const m = inner.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/), w = Number(m[3]), h = Number(m[4]), k = Math.min(1, maxH / h), W = f1(w * k), H = f1(h * k);
  const body = inner.replace(/^<svg[^>]*>/, `<svg x="0" y="0" width="${W}" height="${H}" viewBox="${m[1]} ${m[2]} ${w} ${h}" overflow="visible">`);
  return svg(W, H, body, label);
}
// A number's places, biggest first: 243 → [200, 40, 3] (no zeros).
const places = (n) => { const s = String(n); return [...s].map((d, i) => Number(d) * 10 ** (s.length - 1 - i)).filter(Boolean); };

/* ---------- multiplying (4.NBT.A.6) ---------- */
// × 10, 100, 1000: the one-digit fact, in tens, hundreds or thousands. 6 × 300 is 6 × 3 hundreds.
const PLACE = { 10: "tens", 100: "hundreds", 1000: "thousands" };
function timesPlaceHint(f, worked) {
  const [a, b] = [f.x, f.y].sort((p, q) => String(p).replace(/0+$/, "").length - String(q).replace(/0+$/, "").length || p - q);
  const zeros = (n) => (String(n).match(/0+$/) || [""])[0].length, za = zeros(a), zb = zeros(b), da = a / 10 ** za, db = b / 10 ** zb, z = za + zb, unit = 10 ** z;
  const end = worked ? f.ans : "?";
  // Tens × tens (40 × 70): 4 × 7, and tens × tens are hundreds. Before answering, only the fact to
  // use and the place it's in, never its product: "28 hundreds" would be the answer in words.
  const P = PLACE[unit] || "", prod = worked ? da * db : "?";
  const say = za && zb
    ? (worked ? `${da} × ${db} = ${da * db}. Tens × tens are hundreds: ${da * db} hundreds. ${f.x} × ${f.y} = ${end}` : `Use ${da} × ${db}. Tens × tens are hundreds. ${f.x} × ${f.y} = ${end}`)
    : (worked ? `${da} × ${db} ${P} is ${da * db} ${P}. ${f.x} × ${f.y} = ${end}` : `Use ${da} × ${db}, in ${P}. ${f.x} × ${f.y} = ${end}`);
  let s = txt(10, 22, `${da} × ${db}`, 18, C.a, "start") + txt(10, 48, `${prod} ${P}`, 16, C.b, "start");
  const model = svg(150, 56, s, `${da} times ${db}, in ${PLACE[unit] || "ones"}`);
  return { model, say: say.replace(/\s+/g, " "), grownups: "Multiplying by 10, 100 and 1000: kids use the fact they know (6 × 3 = 18) and the place: 6 × 3 hundreds is 18 hundreds, 1800. It's place value, not \"add zeros\"." };
}
// The area model: a rectangle cut by place, each part's product in it, the parts added. 243 × 6
// is 200 × 6 + 40 × 6 + 3 × 6; 27 × 23 is four boxes. Before answering only the first box is
// worked (the biggest part), the others "?", so the multiplying is the kid's, not just the adding.
function areaModelHint(f, worked) {
  const big = Math.max(f.x, f.y), small = Math.min(f.x, f.y), cols = places(big), rows = small >= 10 ? places(small) : [small];
  const W = 220, x0 = 30, y0 = 18, rh = rows.length > 1 ? 26 : 40, widths = cols.map((c) => Math.max(34, W * c / big)), tot = widths.reduce((a, b) => a + b, 0), sc = W / tot;
  let s = "", x = x0;
  const parts = [];
  // With only two boxes (31 × 8), the first box's product left one trivial step (240 + 8), so
  // before answering none is worked.
  const two = cols.length * rows.length <= 2, first = (i, j) => !two && !i && !j;
  rows.forEach((r, j) => { x = x0; cols.forEach((c, i) => { const w = widths[i] * sc, y = y0 + j * rh; parts.push([c, r]);
    s += `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="${rh}" fill="${(i + j) % 2 ? C.b : C.a}" fill-opacity=".25" stroke="${C.ink}" stroke-width="2"/>` + txt(x + w / 2, y + rh / 2 + 5, worked || first(i, j) ? c * r : "?", 12, worked || first(i, j) ? C.ink : C.b);
    if (!j) s += txt(x + w / 2, y0 - 5, c, 12, C.a); x += w; }); s += txt(x0 - 8, y0 + j * rh + rh / 2 + 5, r, 12, C.b, "end"); });
  const sum = parts.map(([c, r]) => c * r);
  const words = parts.map(([c, r]) => `${c} × ${r} = ${c * r}`).join(", ");
  const [c0, r0] = parts[0];
  const say = worked ? `Break it apart by place: ${words}. ${sum.join(" + ")} = ${f.ans}` : two ? `Break it apart by place: ${parts.map(([c, r]) => `${c} × ${r}`).join(" and ")}. Multiply each box, then add them. ${f.x} × ${f.y} = ?` : `Break it apart by place: ${c0} × ${r0} = ${c0 * r0}. Multiply each other box, then add them all. ${f.x} × ${f.y} = ?`;
  const model = svg(x0 + W + 8, y0 + rows.length * rh + 6, s, `the area model: ${big} times ${small}, broken apart by place`);
  return { model, say, grownups: "The area model (partial products): a rectangle split by place value, so 27 × 23 is four easy products, 20 × 20, 20 × 3, 7 × 20 and 7 × 3, added up. Kids write each part down, then add them." };
}

/* ---------- dividing (4.NBT.A.7) ---------- */
// Partial quotients: take away the biggest easy part, place by place. 936 ÷ 3: 900, 30 and 6.
function chunks(x, y) {
  const out = [];
  let rest = x;
  for (let p = 10 ** (String(x).length - 1); p >= 1; p /= 10) { const k = Math.floor(rest / (y * p)) * y * p; if (k) { out.push(k); rest -= k; } }
  return { out, rest };
}
// One part only (200 ÷ 5 is 40 fives): split off a friendly part first, a multiple of ten groups
// about half the way (5 × 20 = 100), so the parts never show the answer before answering.
function friendly(out, y, quo) {
  if (out.length !== 1) return out;
  // (Not a part that is the answer itself: 81 ÷ 2 is 40 twos, and 2 × 20 is 40.)
  const p = 10 ** Math.max(1, String(quo).length - 1), q0 = [Math.max(p, Math.floor(quo / 2 / p) * p), p].find((q) => q * y < out[0] && q * y !== quo);
  return q0 ? [q0 * y, out[0] - q0 * y] : out;
}
function partialHint(f, worked) {
  const out = friendly(chunks(f.x, f.y).out, f.y, f.ans);
  const qs = out.map((k) => k / f.y);
  const W = 220, x0 = 30, y0 = 18, H = 40, widths = out.map((k) => Math.max(40, W * k / f.x)), sc = W / widths.reduce((a, b) => a + b, 0);
  // Before answering, the first part is taken away and its groups counted; the rest of the parts
  // (their size and how many groups) and adding the groups up are the kid's.
  let s = txt(x0 - 8, y0 + H / 2 + 5, f.y, 14, C.b, "end"), x = x0;
  // With two parts, what's left after the first was the last part whole (303 ÷ 3: 3 left, "how
  // many 3s in 3?"), so it's left for the kid to take away too.
  const showLeft = out.length > 2;
  out.forEach((k, i) => { const w = widths[i] * sc, on = worked || !i; s += `<rect x="${f1(x)}" y="${y0}" width="${f1(w)}" height="${H}" fill="${i % 2 ? C.b : C.a}" fill-opacity=".25" stroke="${C.ink}" stroke-width="2"/>` + txt(x + w / 2, y0 + H / 2 + 5, on ? k : i === 1 && showLeft ? f.x - out[0] : "", 13) + txt(x + w / 2, y0 - 5, on ? qs[i] : "?", 12, on ? C.a : C.b); x += w; });
  const left = f.x - out[0];
  const say = worked
    ? `Take away groups of ${f.y}: ${out.map((k, i) => `${f.y} × ${qs[i]} = ${k}`).join(", ")}. ${qs.join(" + ")} = ${f.ans}`
    : showLeft ? `Take away groups of ${f.y}: ${f.y} × ${qs[0]} = ${out[0]}. ${f.x} − ${out[0]} = ${left}. How many ${f.y}s in ${left}? ${f.x} ÷ ${f.y} = ?`
    : `Take away groups of ${f.y}: ${f.y} × ${qs[0]} = ${out[0]}. Take that from ${f.x}. How many ${f.y}s are left? Add up the groups. ${f.x} ÷ ${f.y} = ?`;
  return { model: svg(x0 + W + 8, y0 + H + 6, s, `${f.x} split into parts, each divided by ${f.y}`), say,
    grownups: "Dividing by taking away (partial quotients): kids take away a big easy group (140 is 20 sevens), see what's left, take away more groups, then add up how many groups they took. On the area model, it's the missing side of a rectangle." };
}
// Remainders: equal groups, as many as fit, and what's left. Small numbers as dots in rows of the
// divisor, some rows ringed and counted; bigger ones by partial quotients. Never the quotient or
// the remainder before answering.
function remHint(f, worked) {
  const why = "Remainders: sharing into equal groups, as many as fit; what can't make another whole group is left over, the remainder (29 ÷ 4 is 7 groups of 4, and 1 left). It's always less than the number in a group.";
  if (Math.ceil(f.x / f.y) <= 10) {
    // Each group a line of f.y dots, ringed: columns side by side when there are many groups, rows
    // when there are few, so the drawing stays wide and short.
    const n = Math.ceil(f.x / f.y), across = n >= f.y, ringed = worked ? f.quo : Math.floor(f.quo / 2), gap = 14, rh = 11;
    const at = (g, i) => (across ? [10 + g * gap, 8 + i * rh] : [10 + i * gap, 8 + g * rh]);
    const w = across ? n * gap + 6 : f.y * gap + 22, h = across ? f.y * rh + 20 : n * rh + 6, k = Math.min(1, 120 / h);
    let s = "";
    for (let i = 0; i < f.x; i++) {
      const g = Math.floor(i / f.y), left = g >= f.quo, [x, y] = at(g, i % f.y);
      s += `<circle cx="${x}" cy="${y}" r="4.5" fill="${left && worked ? C.b : C.a}" opacity="${worked || g < ringed ? 1 : 0.45}"/>`;
    }
    for (let g = 0; g < ringed; g++) {
      const [x, y] = at(g, 0);
      s += across ? `<rect x="${x - 7}" y="2" width="14" height="${f.y * rh + 1}" rx="7" fill="none" stroke="${C.line}" stroke-width="1.5"/>` + txt(x, f.y * rh + 16, g + 1, 10, C.a)
        : `<rect x="3" y="${y - 6}" width="${f.y * gap + 1}" height="12" rx="6" fill="none" stroke="${C.line}" stroke-width="1.5"/>` + txt(f.y * gap + 14, y + 4, g + 1, 10, C.a);
    }
    const body = `<g transform="scale(${f1(k)})">${s}</g>`;
    return { model: svg(f1(w * k), f1(h * k), body, `${f.x} dots in groups of ${f.y}`),
      say: worked ? `${f.quo} groups of ${f.y} is ${f.quo * f.y}. ${f.x} − ${f.quo * f.y} = ${f.rem} left: ${f.quo} R ${f.rem}.` : `Ring groups of ${f.y}. How many groups? How many left over?`, grownups: why };
  }
  // Before answering only the first part, as partialHint (every part but the last left one small
  // step); a single part (81 ÷ 2 is 40 twos) is split off friendly first (2 × 20).
  const { rest } = chunks(f.x, f.y), out = friendly(chunks(f.x, f.y).out, f.y, f.quo), qs = out.map((k) => k / f.y), first = worked ? out.slice(0, -1) : out.slice(0, 1), done = first.reduce((a, b) => a + b, 0);
  const showLeft = out.length > 2;
  let s = "", y = 16;
  first.forEach((k, i) => { s += txt(8, y, `${f.y} × ${qs[i]} = ${k}`, 13, C.a, "start"); y += 18; });
  s += txt(8, y, worked ? `${f.y} × ${qs[qs.length - 1]} = ${out[out.length - 1]}, ${rest} left` : showLeft ? `${f.x - done} left: how many ${f.y}s?` : `Take it away. How many more ${f.y}s?`, 13, C.b, "start");
  return { model: svg(220, y + 8, s, `partial quotients for ${f.x} divided by ${f.y}`),
    say: worked ? `${qs.join(" + ")} = ${f.quo} groups of ${f.y}, and ${rest} left: ${f.quo} R ${f.rem}.` : `Take away groups of ${f.y}: ${f.y} × ${qs[0]} = ${out[0]}. ${showLeft ? `${f.x} − ${done} = ${f.x - done}. ` : `Take that from ${f.x}. `}How many more ${f.y}s, and what's left?`, grownups: why };
}

/* ---------- adding and subtracting to a million: the standard algorithm ---------- */
// Column by column from the ones, in place-value words, regrouping as it goes. Before answering,
// only how to start: the ones column ringed, its sum or difference as "= ?" and the rule for
// regrouping, with no digit of the answer written (the answer is typed ones first, so even the
// ones digit would give it away); worked, every column.
const NAMES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
const one = (n) => n.replace(/s$/, "").replace(/ thousand$/, " thousand");
function algorithmHint(f, worked) {
  const sub = f.op === "-", a = sub ? f.x : Math.max(f.x, f.y), b = sub ? f.y : Math.min(f.x, f.y), n = String(Math.max(a, f.ans)).length;
  const A = String(a).padStart(n, "0").split("").map(Number).reverse(), B = String(b).padStart(n, "0").split("").map(Number).reverse();
  const steps = [], marks = [];
  let carry = 0;
  const top = A.slice();
  for (let i = 0; i < n; i++) {
    const nm = NAMES[i] || "";
    if (!sub) {
      const t = A[i] + B[i] + carry, parts = [A[i], B[i]].concat(carry ? [carry] : []).filter(Boolean);
      const sum = parts.length > 1 ? `${parts.join(" + ")} = ${t}` : String(t);
      steps.push(t >= 10 ? `${cap(nm)}: ${sum}. Write ${t % 10}, regroup 1 ${one(NAMES[i + 1] || "")}.` : `${cap(nm)}: ${sum}.`);
      marks.push(carry); carry = t >= 10 ? 1 : 0;
    } else {
      if (top[i] < B[i]) {
        let j = i + 1;
        while (top[j] === 0) j++;
        top[j]--; for (let k = j - 1; k > i; k--) top[k] = 9;
        steps.push(`${cap(nm)}: ${top[i]} is less than ${B[i]}, so regroup: ${top[i] + 10} − ${B[i]} = ${top[i] + 10 - B[i]}.`);
        top[i] += 10;
      } else steps.push(`${cap(nm)}: ${top[i]} − ${B[i]} = ${top[i] - B[i]}.`);
    }
    if (i + 1 >= String(a).length && !carry && (sub || i + 1 >= String(b).length)) break;
  }
  // Before answering: the ones only, as a question, and what to do when a place makes ten or more
  // (adding) or hasn't enough (taking away).
  // Regrouping comes from the next place that has some: 4000 − 1368 has no tens or hundreds, so 1
  // thousand is regrouped down the places.
  const from = A.findIndex((d, i) => i > 0 && d > 0), none = NAMES.slice(1, from);
  const regroup = from === 1 ? "so regroup 1 ten" : `and there are no ${none.join(" or ")}: regroup 1 ${one(NAMES[from])} down the places`;
  const start = sub
    ? `Start with the ones: ${A[0] < B[0] ? `${A[0]} is less than ${B[0]}, ${regroup}, and take ${B[0]} from ${A[0] + 10}` : `take ${B[0]} from ${A[0]}`}. Then each place to the left. ${f.x} − ${f.y} = ?`
    : `Start with the ones: add ${A[0]} and ${B[0]}. Ten or more? Write the ones, regroup 1 to the next place. Then each place to the left. ${f.x} + ${f.y} = ?`;
  // The drawing: the two numbers in columns, the place names over them, and the answer row filled
  // only as far as the steps shown.
  const cw = 22, w = n * cw + 40, x = (i) => w - 14 - i * cw;
  let s = "";
  for (let i = 0; i < n; i++) {
    s += txt(x(i), 12, ["1", "10", "100", "1k", "10k", "100k"][i] || "", 8, C.muted);
    if (i < String(a).length) s += txt(x(i), 32, A[i], 17);
    if (i < String(b).length) s += txt(x(i), 52, B[i], 17);
    if (worked && !sub && marks[i]) s += txt(x(i), 20, "1", 10, C.b);
    if (worked) s += txt(x(i), 80, String(f.ans).split("").reverse()[i] ?? "", 17, C.a);
    else if (i === 0) s += txt(x(i), 80, "?", 15, C.b);
  }
  // Before answering, the ones column ringed: where to start.
  if (!worked) s += `<rect x="${f1(x(0) - 11)}" y="16" width="22" height="70" rx="8" fill="none" stroke="${C.a}" stroke-width="2.5"/>`;
  s += txt(12, 52, sub ? "−" : "+", 17) + `<line x1="8" y1="60" x2="${w - 4}" y2="60" stroke="${C.ink}" stroke-width="2"/>`;
  return { model: svg(w, 88, s, `${a} ${sub ? "minus" : "plus"} ${b}, in columns`),
    say: (worked ? `${steps.join(" ")} ${f.x} ${sub ? "−" : "+"} ${f.y} = ${f.ans}` : start).replace(/\s+/g, " "),
    grownups: "Adding and subtracting by place value (4th grade: \"use place value to add\" and to subtract, in columns): place by place from the ones. Ten in a place regroups to one of the next place; not enough in a place regroups one from the next place into ten. The words are the place values, not \"carry\" and \"borrow\"." };
}
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
// "1 tenth", "9 tenths".
const pl = (n, one) => `${n} ${n === 1 ? one : one + "s"}`;

/* ---------- comparing to a million ---------- */
function bigCompareHint(f, worked) {
  const a = String(f.l), b = String(f.r), n = Math.max(a.length, b.length), A = a.padStart(n, " "), B = b.padStart(n, " ");
  const at = [...A].findIndex((c, i) => c !== B[i]), names = NAMES.slice(0, n).reverse(), cw = 34;
  let s = "";
  names.forEach((nm, i) => {
    const x = 8 + i * cw, on = i === at;
    s += txt(x + cw / 2 - 2, 11, nm.replace("hundred thousands", "100,000s").replace("ten thousands", "10,000s").replace("thousands", "1000s").replace("hundreds", "100s"), 8, C.muted);
    if (on) s += `<rect x="${x}" y="15" width="${cw - 4}" height="56" rx="7" fill="none" stroke="${C.b}" stroke-width="3"/>`;
    [[A[i], 36], [B[i], 64]].forEach(([d, y], k) => { const bigger = worked && on && Number(d) > Number((k ? A : B)[i]); s += txt(x + cw / 2 - 2, y, d.trim(), 18, bigger ? C.a : C.ink); });
  });
  const first = at < 0 ? "Every place is the same." : at === 0 && a.length !== b.length ? "One number has more digits." : `Start at the biggest place. The first one that's different: ${A[at].trim() || 0} and ${B[at].trim() || 0} ${names[at]}.`;
  return { model: svg(n * cw + 12, 76, s, `${f.l} and ${f.r} in a place-value chart`), say: `${first} ${worked ? f.l + " " + f.sym + " " + f.r : f.l + " ? " + f.r}`,
    grownups: "Comparing big numbers: line them up by place. The one with more digits is bigger; otherwise look at the biggest place first, then the next, until one is different." };
}

/* ---------- fractions ---------- */
// Fraction bars of the same whole, each in parts, some shaded.
function bars(rows, W = 200) {
  const X0 = 50;
  let s = "";
  rows.forEach(([label, d, shaded, color, wholes = 1], j) => {
    const y = 4 + j * 32, ww = W / Math.max(1, wholes);
    s += txt(X0 - 8, y + 18, label, 13, color, "end");
    for (let w = 0; w < wholes; w++) for (let i = 0; i < d; i++) { const k = w * d + i; s += `<rect x="${f1(X0 + w * ww + i * ww / d)}" y="${y}" width="${f1(ww / d)}" height="24" fill="${k < shaded ? color : "none"}" stroke="${C.ink}" stroke-width="${d > 12 ? 0.8 : 1.8}"/>`; }
    // Each whole outlined, so 2 1/8 reads as two wholes and a piece.
    if (wholes > 1) for (let w = 0; w < wholes; w++) s += `<rect x="${f1(X0 + w * ww + 1.5)}" y="${y - 1}" width="${f1(ww - 3)}" height="26" rx="2" fill="none" stroke="${C.ink}" stroke-width="3"/>`;
  });
  return { s, w: X0 + W + 6, h: rows.length * 32 + 4 };
}
// Equivalent fractions: multiply (or divide) the top and the bottom by the same number.
function equivHint(f, worked) {
  const up = f.d > f.b, k = up ? f.d / f.b : f.b / f.d, end = worked ? f.ans : "?";
  // When that number is the answer too (1/2 = 6/12), it's a □ until answered.
  const n = k === f.ans && !worked ? "□" : k, sign = up ? "×" : "÷";
  // Before answering, finding the number is the kid's: "3 × ? = 9. Do the same to the top."
  const say = worked ? `${f.b} ${sign} ${n} = ${f.d}, so the top ${sign} ${n} too: ${f.a} ${sign} ${n} = ${end}` : `${f.b} ${sign} what = ${f.d}? Do the same to the top. ${f.a}/${f.b} = □/${f.d}, □ = ?`;
  const B = bars([[`${f.a}/${f.b}`, f.b, f.a, C.a], [`${worked ? f.ans : "□"}/${f.d}`, f.d, worked ? f.ans : 0, C.b]]);
  return { model: svg(B.w, B.h, B.s, `fraction bars: ${f.a}/${f.b} and ${f.d} parts`), say,
    grownups: "Equivalent fractions: multiplying the top and the bottom by the same number cuts every piece into that many smaller ones, so it's the same amount: 3/4 = 6/8. Dividing both (8/12 = 2/3) puts pieces back together." };
}
// Comparing with unlike denominators: make the bottoms the same, or compare to 1/2.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// The 4th grade guide's denominators: a common one is picked from these, or a benchmark is used.
export const DENS4 = [2, 3, 4, 5, 6, 8, 10, 12, 100];
const PIECES = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths", 100: "hundredths" };
const halfOf = (d) => (d % 2 ? `half of ${d} is between ${(d - 1) / 2} and ${(d + 1) / 2}` : `half of ${d} is ${d / 2}`);
// How to compare two fractions with different bottoms, on the guide's terms (4.NF.A.2):
// - "half": one is 1/2, or one is more than half and the other less: compare each to 1/2;
// - "den": a common bottom on the guide's list (2/3 and 3/4 in twelfths, 7/10 and 3/4 in hundredths);
// - "one": each is one piece short of 1 (5/6, 7/8): how far from 1;
// - "num": a common top, both bottoms on the list (1/6 and 2/10 as 2/12 and 2/10);
// - "mid": otherwise how far each is from 1/2 (2/3 is 1/6 past half, 5/8 is 1/8 past).
export function fracWay(l, r) {
  const [ln, ld] = l.split("/").map(Number), [rn, rd] = r.split("/").map(Number), side = (n, d) => Math.sign(2 * n - d);
  if (side(ln, ld) === 0 || side(rn, rd) === 0 || side(ln, ld) * side(rn, rd) < 0) return { way: "half" };
  const D = DENS4.find((m) => m % ld === 0 && m % rd === 0);
  if (D) return { way: "den", D };
  if (ln === ld - 1 && rn === rd - 1) return { way: "one" };
  const N = ln * rn / gcd(ln, rn);
  if (DENS4.includes(ld * N / ln) && DENS4.includes(rd * N / rn)) return { way: "num", N };
  return { way: "mid" };
}
function fracCompare4Hint(f, worked) {
  const [ln, ld] = f.l.split("/").map(Number), [rn, rd] = f.r.split("/").map(Number), w = fracWay(f.l, f.r);
  // Before answering each step is a question, never "3/5 = 6/10" (for an equal pair, that's the
  // answer) and never a denominator off the guide's list.
  let say;
  const half = (n, d) => (2 * n > d ? "more" : "less");
  // Against 1/2 itself ("half of 2 is 1" said nothing): is the other more or less than half?
  if (w.way === "half") {
    const other = f.l === "1/2" ? [f.r, rd] : f.r === "1/2" ? [f.l, ld] : null;
    say = other ? `Compare to 1/2: is ${other[0]} more or less than half? ${cap(halfOf(other[1]))}.` : `Compare each to 1/2: more or less than half? ${cap([...new Set([ld, rd])].map(halfOf).join(", "))}.`;
  }
  else if (w.way === "den") {
    const { D } = w, P = PIECES[D], over = [[f.l, ln, ld], [f.r, rn, rd]].filter(([, , d]) => d !== D);
    say = worked ? `Make the bottoms the same, in ${P}: ${over.map(([t, n, d]) => `${t} = ${n * D / d}/${D}`).join(", ")}.`
      : `Make the bottoms the same, in ${P}. ${over.map(([t]) => `How many ${P} is ${t}?`).join(" ")}`;
  } else if (w.way === "one") say = worked ? `How far from 1? ${f.l} is 1/${ld} away, ${f.r} is 1/${rd} away. Less away is closer to 1.` : `Each is one piece away from 1. Which piece is smaller?`;
  else if (w.way === "num") {
    const { N } = w, over = [[f.l, ln, ld], [f.r, rn, rd]].filter(([, n]) => n !== N);
    say = worked ? `Make the tops the same: ${over.map(([t, n, d]) => `${t} = ${N}/${d * N / n}`).join(", ")}. Same number of pieces: bigger pieces is more.`
      : `Make the tops the same: ${over.map(([t]) => `${t} is ${N}/what?`).join(" ")} Then bigger pieces is more.`;
  } else {
    // How far from 1/2: |2n − d| / 2d, in lowest terms (2/3 is 1/6 past half, 5/8 is 1/8 past).
    const away = (n, d) => { const t = Math.abs(2 * n - d), b = 2 * d, g = gcd(t, b); return `${t / g}/${b / g}`; };
    say = worked ? `How far from 1/2? ${f.l} is ${away(ln, ld)} ${2 * ln > ld ? "past" : "short of"} half, ${f.r} is ${away(rn, rd)} ${2 * rn > rd ? "past" : "short of"} half.`
      : `Both are ${half(ln, ld)} than half. How far is each from 1/2?`;
  }
  const B = bars([[f.l, ld, ln, C.a], [f.r, rd, rn, C.b]]);
  let s = B.s;
  if (worked) { const i = f.sym === "<" ? 1 : 0; s += `<rect x="46" y="${i * 32}" width="208" height="32" rx="6" fill="none" stroke="${C.a}" stroke-width="3"/>`; }
  return { model: svg(B.w, B.h, s, `fraction bars: ${f.l} and ${f.r}`), say: `${say} ${worked ? f.l + " " + f.sym + " " + f.r : f.l + " ? " + f.r}`,
    grownups: "Comparing fractions with different bottoms: make them the same (2/3 = 8/12 and 3/4 = 9/12, so 3/4 is more), or compare each to a benchmark like 1/2 (5/8 is more than half, 3/8 less)." };
}
// Adding and subtracting, unit fractions, a fraction times a whole, and tenths with hundredths.
function fracOpHint(f, worked) {
  const end = worked ? f.ans : "?", why = "Adding and subtracting fractions with the same bottom: the pieces are the same size, so add or take away the tops; the bottom (the size of the pieces) stays. Mixed numbers: the wholes, then the pieces. 4th grade doesn't simplify (5 3/3 is fine).";
  if (f.kind === "times") {
    const B = bars(Array.from({ length: Math.min(f.k, 3) }, (_, i) => [`${f.n}/${f.d}`, f.d, f.n, i % 2 ? C.b : C.a]));
    return { model: svg(B.w, B.h + (f.k > 3 ? 16 : 0), B.s + (f.k > 3 ? txt(150, B.h + 12, `… ${f.k} of them`, 12, C.muted) : ""), `${f.k} groups of ${f.n}/${f.d}`),
      say: `${f.k} × ${f.n}/${f.d} is ${Array(f.k).fill(f.n + "/" + f.d).join(" + ")}. The tops: ${f.k} × ${f.n} = ${end}`,
      grownups: "A fraction times a whole number: 3 × 2/5 is three groups of 2/5, so 2/5 + 2/5 + 2/5, which is 6 fifths. Multiply the top; the size of the pieces stays." };
  }
  if (f.kind === "tenths") {
    const B = bars([[`${f.a}/10`, 10, f.a, C.a], [`${f.a * 10}/100`, 10, f.a, C.a]]);
    return { model: svg(B.w, B.h, B.s.replace(`>${f.a * 10}/100<`, worked ? `>${f.a * 10}/100<` : ">□/100<"), "tenths as hundredths"), say: worked ? `1 tenth is 10 hundredths: ${f.a}/10 = ${f.a * 10}/100. ${f.a * 10} + ${f.b} = ${end}` : f.a === 1 ? `How many hundredths make 1 tenth? Then add ${f.b}. □ = ?` : `1 tenth is 10 hundredths. ${f.a} tenths is how many hundredths? Then add ${f.b}. □ = ?`,
      grownups: "Tenths and hundredths: to add 3/10 and 4/100, make the tenths hundredths first (3/10 = 30/100), then add the tops: 34/100." };
  }
  if (f.kind === "split") {
    const B = bars([[`${f.n}/${f.d}`, f.d, f.n, C.a], [`${f.a}/${f.d} + ${f.b}/${f.d}`, f.d, f.a + f.b, C.b]]);
    return { model: svg(B.w, B.h, B.s, `${f.n}/${f.d} as parts`), say: `Build it from pieces: ${f.n} − ${f.a} − ${f.b} = ${end}`, grownups: "Building fractions from unit fractions: 5/8 is five 1/8 pieces, so it can be split up any way the tops add to 5: 1/8 + 2/8 + 2/8." };
  }
  if (!f.slots) {
    const sub = f.kind === "sub", B = bars(sub ? [[`${f.l.n}/${f.d}`, f.d, f.l.n, C.a]] : [[`${f.l.n}/${f.d}`, f.d, f.l.n, C.a], [`${f.r.n}/${f.d}`, f.d, f.r.n, C.b]]);
    return { model: svg(B.w, B.h, B.s, "fraction bars"), say: `Same size pieces: ${sub ? "take away" : "add"} the tops. ${f.l.n} ${sub ? "−" : "+"} ${f.r.n} = ${end}`, grownups: why };
  }
  const sub = f.kind === "msub", B = bars([[`${f.l.w} ${f.l.n}/${f.d}`, f.d, f.l.w * f.d + f.l.n, C.a, f.l.w + 1], [`${f.r.w ? f.r.w + " " : ""}${f.r.n}/${f.d}`, f.d, f.r.w * f.d + f.r.n, C.b, f.l.w + 1]], 220);
  return { model: svg(B.w, B.h, B.s, "wholes and fraction bars"),
    say: worked ? `The wholes: ${f.r.w ? `${f.l.w} ${sub ? "−" : "+"} ${f.r.w} = ${f.whole}` : f.whole}. The pieces: ${f.l.n} ${sub ? "−" : "+"} ${f.r.n} = ${f.num}. ${f.whole} and ${f.num}/${f.d}.` : `${sub ? "Take away" : "Add"} the wholes, then the pieces. How many wholes? How many ${f.d}ths?`.replace(/(\d)ths/, (m, d) => ({ 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths" }[d] || m)),
    grownups: why };
}
// Decimals: tenths and hundredths in a place-value chart, and on a hundred grid.
function grid(cells, x0, color) {
  let s = "";
  for (let i = 0; i < 100; i++) { const c = Math.floor(i / 10), r = i % 10; s += `<rect x="${x0 + c * 6}" y="${4 + r * 6}" width="6" height="6" fill="${i < cells ? color : "none"}" stroke="${C.line}" stroke-width=".6"/>`; }
  return s + `<rect x="${x0}" y="4" width="60" height="60" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`;
}
function decHint(f, worked) {
  const [, frac] = f.dec.split("."), t = Number(frac[0]), h = frac[1] != null ? Number(frac[1]) : null, end = worked ? f.ans : "?";
  const say = f.d === 10 ? `The first place after the point is tenths. Tenths = ${end}` : h == null ? `${f.dec} is ${pl(t, "tenth")}, and 1 tenth is 10 hundredths. Hundredths = ${end}` : t ? (worked ? `${f.dec} is ${pl(t, "tenth")} and ${pl(h, "hundredth")}. ${t * 10} + ${h} = ${end}` : `${f.dec} is ${pl(t, "tenth")} and ${pl(h, "hundredth")}. 1 tenth is 10 hundredths. Hundredths = ?`) : `${f.dec} has no tenths, just hundredths. Hundredths = ${end}`;
  const s = grid(worked ? Math.round(Number(f.dec) * 100) : t * 10, 8, C.a) + txt(120, 26, f.dec, 18, C.a) + txt(120, 50, worked ? `${f.ans}/${f.d}` : `□/${f.d}`, 16, C.b);
  return { model: svg(160, 68, s, `${f.dec} on a hundred grid`), say,
    grownups: "Decimals: the first place after the point is tenths, the next hundredths. On a hundred grid a tenth is a column of ten squares, so 0.47 is 4 columns and 7 squares: 47 hundredths." };
}
function decCompareHint(f, worked) {
  const a = Math.round(Number(f.l) * 100), b = Math.round(Number(f.r) * 100);
  let s = grid(a, 8, C.a) + grid(b, 96, C.b) + txt(38, 76, f.l, 12, C.a) + txt(126, 76, f.r, 12, C.b);
  if (worked) s += compareRing(f.sym === "<" ? 92 : 4);
  // Before answering it's a question: "0.7 is 0.70" was the answer when the other is 0.70.
  const tenths = [f.l, f.r].filter((t) => t.split(".")[1].length === 1);
  const same = !tenths.length ? "" : worked ? `Write them as hundredths: ${tenths.map((t) => `${t} is ${t}0`).join(", ")}. ` : `Write them as hundredths: ${tenths.map((t) => `${t} is how many hundredths?`).join(" ")} `;
  return { model: svg(164, 82, s, `${f.l} and ${f.r} on hundred grids`), say: `${same}Which grid shades more? ${worked ? f.l + " " + f.sym + " " + f.r : f.l + " ? " + f.r}`,
    grownups: "Comparing decimals: line up the points and compare tenths, then hundredths. 0.5 is 0.50, fifty hundredths, more than 0.45. A longer decimal isn't bigger." };
}
const compareRing = (x) => `<rect x="${x}" y="0" width="68" height="68" rx="6" fill="none" stroke="${C.a}" stroke-width="3"/>`;

/* ---------- algebraic thinking ---------- */
// 3rd grade's two steps (third.js twoStepFacts): the guide's "solve two-step problems", one step
// at a time. Drawn: the problem as an equation (a story's written out for it), the first step
// underlined with what it makes under it, then the second step under that, "?" until answered.
// Said: "First 3 × 7 = 21. Then 30 − 21 = ?": the first step done, the second left to do.
const SG = { "+": "+", "-": "−", "×": "×", "÷": "÷" };
// The drawing: the equation (line), its first step (one) underlined with what it makes (first)
// under it, then the second step (two) under that, "= ?" until answered.
export function stepsSvg(line, one, first, two, end, worked) {
  const size = 17;
  // Where the first step sits in the line, from its characters' widths, estimated (bold at 17: a
  // digit or sign about 9.6, a space 4.6).
  const wOf = (t) => [...t].reduce((w, ch) => w + (ch === " " ? 4.6 : 9.6), 0);
  const at = wOf(line.slice(0, line.indexOf(one))), W = Math.max(wOf(line), wOf(two) + 40) + 24, x0 = 12;
  let s = txt(x0, 22, line, size, C.ink, "start");
  const ux = x0 + at, uw = wOf(one);
  s += `<path d="M${f1(ux)} 30 h${f1(uw)}" stroke="${C.a}" stroke-width="3" stroke-linecap="round"/>` + txt(ux + uw / 2, 48, `${first}`, 15, C.a);
  s += txt(x0, 76, `${two} = ${end}`, size, worked ? C.b : C.ink, "start");
  return svg(W, 84, s, "two steps, the first underlined");
}
function twoStepHint(f, worked) {
  const end = worked ? f.ans : "?", [x1, p1, y1] = f.step1, [x2, p2, y2] = f.step2;
  const one = `${x1} ${SG[p1]} ${y1}`, two = `${x2} ${SG[p2]} ${y2}`;
  const unit = f.story ? " " + STORIES[f.story].unit : "";
  const say = `${f.story ? `Write it: ${f.eq}. ` : ""}First ${one} = ${f.first}${f.story && p1 !== "÷" ? unit : ""}. Then ${two} = ${end}`;
  return { model: stepsSvg(f.eq, one, f.first, two, end, worked), say,
    grownups: "Two-step problems: find the first step (the multiplying or dividing, wherever it is, or else left to right), work it out, then use what it makes in the second step. A letter, n, stands for the number to find; a story is written as an equation first." };
}
/* ---------- word problems (stories.js, 4th grade) ----------
   The guide's "Identify the steps needed to solve a problem": the story written as an equation
   with a letter (n) for the number to find, then worked a step at a time, as 3rd grade's two-step
   stories are (twoStepHint's drawing). Before answering, only the first step is worked:
   - two steps: "Write it: 8 × 23 − 90 = n. First 8 × 23 = 184. Then 184 − 90 = ?";
   - a measurement: the smaller unit first, "1 foot is 12 inches. 4 × 12 = 48 inches. Then
     48 − 40 = ?" (the conversion table's first row, then the story's step);
   - times as many: a bar model (the guide's "write and solve multiplicative comparison problems"):
     one bar for the smaller amount, and the bigger as that bar so many times; "6 times as many:
     6 groups of 22. 6 × 22 = ?";
   - a remainder: equal groups ringed partway (remHint's drawing), and what the story does with
     what's left: one more boat, only full bags, or the leftovers are the answer. Never the
     quotient or the remainder before answering. */
const WORD_WHY = {
  two: "Word problems: kids find the steps the story needs, write it as an equation with a letter for the unknown (n), then work it one step at a time. Estimating first (about 8 × 20 = 160) checks the answer makes sense.",
  conv: "Measurement problems: change the bigger unit to the smaller one first (1 foot is 12 inches, so 4 feet is 4 × 12 inches), then add or take away in the same unit.",
  cmp: "Times as many (multiplicative comparison): a bar model shows the smaller amount as one bar and the bigger as that bar several times. Finding the bigger multiplies; finding the smaller, or how many times, divides.",
  rem: "Remainders in a story: divide, then decide what the leftovers mean. Knights still need a boat (round up), a bag must be full (drop them), or the question is what's left over (the remainder is the answer)."
};
// Bars to compare (times as many): rows of [name, [label, dashed] × parts, total], each part one
// small amount wide.
function compareBars(rows, label) {
  const parts = Math.max(...rows.map((r) => r[1].length)), name = 56, unit = Math.min(30, 200 / parts), H = 24, gap = 8;
  let s = "";
  rows.forEach(([who, segs, total], i) => {
    const y = 4 + i * (H + gap);
    s += txt(name - 6, y + H / 2 + 5, who, 12, C.ink, "end");
    segs.forEach(([t, dashed], j) => {
      s += `<rect x="${f1(name + j * unit)}" y="${y}" width="${f1(unit)}" height="${H}" rx="3" fill="${C.a}" fill-opacity="${dashed ? 0 : 0.35}" stroke="${dashed ? C.ink : C.line}" stroke-width="1.5"${dashed ? ' stroke-dasharray="4 3"' : ""}/>`;
      if (t !== "") s += txt(name + (j + 0.5) * unit, y + H / 2 + 5, t, unit < 24 ? 10 : 12, C.ink);
    });
    if (total !== "") s += txt(name + segs.length * unit + 6, y + H / 2 + 5, total, 13, C.b, "start");
  });
  return svg(name + parts * unit + 50, 8 + rows.length * H + (rows.length - 1) * gap, s, label);
}
function wordHint(f, worked) {
  const st = WORD[f.story], e = f.eq, end = worked ? f.ans : "?", unit = st.unit;
  if (e.rem) {
    const r = remHint({ op: "R", x: e.x, y: e.y, quo: e.quo, rem: e.r }, worked);
    // Before answering, a leftover asked for has no counts beside the groups (one could be it).
    const model = !worked && e.rem === "left" ? r.model.replace(/<text[^>]*>\d+<\/text>/g, "") : r.model;
    const one = unit.replace(/s$/, "");
    const what = { up: `The ${e.r} left ${e.r === 1 ? "needs" : "need"} a ${one} too: ${e.quo} + 1.`, down: `The ${e.r} left ${e.r === 1 ? "isn't" : "aren't"} enough for one more ${one}.`, left: `What's left is the answer.` }[e.rem];
    const how = { up: `The ones left over need a ${one} too.`, down: "Only full groups count.", left: "The answer is what's left over." }[e.rem];
    const cap = unit[0].toUpperCase() + unit.slice(1);
    return { model, say: worked ? `${e.x} ÷ ${e.y} is ${e.quo} R ${e.r}. ${what} ${cap} = ${end}` : `Divide: ${e.x} ÷ ${e.y}. Ring groups of ${e.y}. ${how} ${cap} = ?`, grownups: WORD_WHY.rem };
  }
  if (e.cmp) {
    const [small, big] = st.who, many = e.cmp === "times" ? e.x : e.cmp === "timesOf" ? e.y : worked ? f.ans : 2;
    const one = e.cmp === "times" ? e.y : e.cmp === "timesOf" ? (worked ? f.ans : "?") : e.y;
    const bigRow = [big, Array.from({ length: many }, (_, i) => [e.cmp === "howTimes" && !worked && i ? "" : one, e.cmp === "howTimes" && !worked && i > 0]), e.cmp === "times" ? end : e.cmp === "howTimes" && !worked ? "… " + e.x : e.x];
    // The small amount first (the goblin, the troll), the big one under it, so many times.
    const smallRow = [small, [[one, false]], ""];
    const model = compareBars([smallRow, bigRow], `${small} and ${big} compared`);
    const say = e.cmp === "times" ? `${e.x} times as many: ${e.x} groups of ${e.y}. ${e.x} × ${e.y} = ${end}`
      : e.cmp === "timesOf" ? `${e.x} is ${e.y} equal parts. Find one part. ${e.x} ÷ ${e.y} = ${end}`
      : `How many ${e.y}s make ${e.x}? ${e.x} ÷ ${e.y} = ${end}`;
    return { model, say, grownups: WORD_WHY.cmp };
  }
  const [x1, p1, y1] = e.step1, [x2, p2, y2] = e.step2, one = `${x1} ${SG[p1]} ${y1}`, two = `${x2} ${SG[p2]} ${y2}`;
  const line = f.q.replace(/ = □$/, "");
  const model = stepsSvg(line, one, e.first, two, end, worked);
  if (e.conv) {
    const [b1] = st.big;
    return { model, say: `1 ${b1} is ${st.per} ${st.small}. Change ${x1} ${st.big[1]}: ${one} = ${e.first}. Then ${two} = ${end}`, grownups: WORD_WHY.conv };
  }
  return { model, say: `Write it: ${line} = n. First ${one} = ${e.first}. Then ${two} = ${end}`, grownups: WORD_WHY.two };
}
function exprHint(f, worked) {
  if (f.grade3) return twoStepHint(f, worked);
  const end = worked ? f.ans : "?";
  if (f.kind === "n") {
    const inv = { "+": ["−", f.b - f.a], "-": ["+", f.b + f.a], "÷": ["×", f.b * f.a], "×": ["÷", f.b / f.a] }[f.vop];
    const say = f.vop === "×" ? `n is how many ${f.a}s make ${f.b}. ${f.b} ÷ ${f.a} = ${end}` : `Undo it: ${f.b} ${inv[0]} ${f.a} = ${end}`;
    return { model: svg(200, 40, txt(100, 26, f.eq.replace("n", "□"), 18, C.a), "the equation with n as a box"), say,
      grownups: "A letter for a number: n − 15 = 27 asks what number, take away 15, is 27. Kids undo it with the opposite operation (27 + 15) and check by putting the answer back in." };
  }
  // The first step underlined: its width estimated from the characters (Bungee-free bold text,
  // about 9.5 units a character at 17).
  const firstText = `${f.a} ${f.o1} ${f.b}`, cw = 9.5, x0 = 100 - (f.q.length * cw) / 2, uw = firstText.length * cw;
  const s = txt(x0, 22, f.q, 17, C.a, "start") + `<path d="M${f1(x0)} 30 h${f1(uw)}" stroke="${C.b}" stroke-width="3"/>` + txt(x0 + uw / 2, 48, "first", 12, C.b);
  return { model: svg(200, 56, s, "two steps, the first underlined"), say: worked ? `First ${f.a} ${f.o1} ${f.b} = ${f.first}. Then ${f.first} ${f.o2 === "-" ? "−" : f.o2} ${f.c} = ${end}` : `First ${f.a} ${f.o1} ${f.b}. Then ${f.o2 === "-" ? "take away" : f.o2 === "+" ? "add" : f.o2 === "×" ? "times" : "divide by"} ${f.c}. ${f.q.replace(/ =.*/, "")} = ?`,
    grownups: "Multi-step problems: do one step at a time, the multiplying or dividing first, and write each step down." };
}
function factorHint(f, worked) {
  const W = 150, H = 44, x0 = 28, y0 = 20;
  const s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="2" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2.5"/>` + txt(x0 - 12, y0 + H / 2 + 5, f.a) + txt(x0 + W / 2, y0 - 6, worked ? f.ans : "?", 14, C.b) + txt(x0 + W / 2, y0 + H / 2 + 6, f.n, 17);
  return { model: svg(x0 + W + 8, y0 + H + 6, s, `${f.a} by what makes ${f.n}`), say: `How many ${f.a}s make ${f.n}? ${f.n} ÷ ${f.a} = ${worked ? f.ans : "?"}`,
    grownups: "Factor pairs: two numbers that multiply to make it. Kids find the other factor by dividing, or with a rectangle of that area and one side known." };
}

/* ---------- measurement and area ---------- */
function unitHint(f, worked) {
  const U = UNITS[f.pair], rows = Math.min(4, f.n + 1), show = worked ? rows : Math.max(1, Math.min(2, rows - 2, f.n - 2));
  let s = txt(40, 14, U[5], 12, C.a) + txt(110, 14, U[6], 12, C.b) + `<line x1="6" y1="20" x2="150" y2="20" stroke="${C.line}" stroke-width="1.5"/><line x1="76" y1="4" x2="76" y2="${24 + rows * 16}" stroke="${C.line}" stroke-width="1.5"/>`;
  const list = [1, 2, 3].filter((k) => k < f.n).slice(0, rows - 1).concat([f.n]);
  list.forEach((k, i) => { const y = 36 + i * 16; s += txt(40, y, k, 13) + txt(110, y, k === f.n ? (worked ? f.ans : "?") : i < show ? k * U[0] : "", 13, k === f.n ? C.b : C.ink); });
  return { model: svg(156, 30 + list.length * 16, s, `a table: ${U[5]} and ${U[6]}`), say: `1 ${U[5] === "days" ? "day" : U[5]} = ${U[0]} ${U[6]}. ${f.n} × ${U[0]} = ${worked ? f.ans : "?"}`.replace("1 $ =", "$1 is").replace(/ ¢/g, "¢"),
    grownups: "Converting units: a bigger unit is several smaller ones (1 ft = 12 in), so kids make a table, 1 ft is 12 in, 2 ft 24 in, 3 ft 36 in, and see it's multiplying by 12." };
}
function rect4Hint(f, worked) {
  const end = worked ? f.ans : "?", model = fitted(rectSvg(f, { worked }), 100, "a rectangle");
  if (f.kind === "s") return { model, say: `Area = length × width. ${f.h} × □ = ${f.area}. ${f.area} ÷ ${f.h} = ${end}`, grownups: "A missing side from the area: area = length × width, so the other side is the area divided by the side you know." };
  // Before answering the taking away is the kid's too ("30 − 12 = 18. 18 ÷ 2" left only halving).
  if (f.kind === "q") return { model, say: worked ? `Take away the two sides you know: ${f.per} − ${2 * f.h} = ${f.per - 2 * f.h}. ${f.per - 2 * f.h} ÷ 2 = ${end}` : `Take away the two sides you know, ${f.h} and ${f.h}, from ${f.per}. The other two sides are the same: halve what's left. Side = ?`, grownups: "A missing side from the perimeter: take away the two sides you know, and the other two are equal, so halve what's left." };
  if (f.kind === "a") return { model, say: `Area = length × width: ${f.w} × ${f.h} = ${end}`, grownups: "The area formula: A = l × w, the rows and columns of squares, without drawing them." };
  return { model, say: `Perimeter = length + width + length + width: ${f.w} + ${f.h} + ${f.w} + ${f.h} = ${end}`, grownups: "The perimeter formula: all four sides, P = l + w + l + w, or 2 × l + 2 × w." };
}


/* ---------- prime or composite (4.RA.B) ----------
   Factor pairs as rectangles of the same area: n squares as 1 row of n, and every other way to make
   equal rows. Before answering, only the 1 × n rectangle, and the question whether another can be
   made (never "prime" or "composite"); worked, every rectangle, and which it is. */
function primeHint(f, worked) {
  const pairs = factorPairs(f.n), shown = worked ? pairs : pairs.slice(0, 1), k = 170 / f.n;
  let s = "", y = 4;
  for (const [a, b] of shown) {
    const w = Math.max(4, b * k), h = Math.max(5, a * k);
    s += `<rect x="6" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`;
    s += txt(w + 14, y + h / 2 + 5, `${a} × ${b}`, 12, C.ink, "start");
    y += h + 8;
  }
  if (!worked) { s += `<rect x="6" y="${f1(y)}" width="40" height="18" fill="none" stroke="${C.b}" stroke-width="2" stroke-dasharray="4 3"/>` + txt(26, y + 14, "?", 13, C.b); y += 26; }
  const ds = [2, 3, 5, 7].filter((d) => d < f.n), smalls = ds.length > 1 ? ds.slice(0, -1).join(", ") + " or " + ds[ds.length - 1] : ds.join("");
  const say = worked
    ? (f.sym === "P" ? `${f.n} is only 1 × ${f.n}: one rectangle. ${f.n} is prime.` : `${f.n} is ${pairs.slice(1).map(([a, b]) => `${a} × ${b}`).join(", ")} too: more than one rectangle. ${f.n} is composite.`)
    : `1 × ${f.n} makes one rectangle. Can ${smalls || "another number"} make equal rows too?`;
  return { model: svg(250, Math.max(y, 30), s, `factor pairs of ${f.n} as rectangles`), say,
    grownups: "Prime or composite: a prime number has exactly two factors, 1 and itself, so its squares make only one rectangle (1 row). A composite number has more factor pairs, so it makes more than one rectangle. 1 is neither." };
}

/* ---------- money with a decimal point (4.GM.C.7) ----------
   Count on, as with the Mines' dollars: from the first amount, the dollars, then the cents (hops on
   an open line). Making change counts up from the price to the next dollar, then to what was paid.
   Before answering the last stop is "?"; worked, every stop. */
const M = (c) => moneyText4(c);
const C$ = (c) => (c >= 100 ? M(c) : c + "¢");
function moneyHint(f, worked) {
  const why = "Money with a decimal point: dollars before the point, cents after it, and 100 cents make a dollar. Kids count on from the biggest amount, the dollars first, then the cents; for change they count up from the price to the next dollar, then to what was paid.";
  if (f.kind === "cents") {
    const d = Math.floor(f.a / 100), k = f.a % 100;
    return { model: svg(200, 40, txt(100, 26, `${M(f.a)} = ${worked ? f.ans : "□"}¢`, 18, C.a), "dollars as cents"),
      // Before answering how many cents the dollars make is the kid's ("$3 is 300¢. 300 + 25" left one step).
      say: worked ? `$1 is 100¢${d > 1 ? `, so $${d} is ${d * 100}¢` : ""}. ${d * 100} + ${k} = ${f.ans}` : d > 1 ? `$1 is 100¢. How many cents in $${d}? Then add the ${k}¢. □ = ?` : `$1 is 100¢. Then add the ${k}¢. □ = ?`, grownups: why };
  }
  let stops, labels;
  if (f.kind === "change" && f.a % 100 === 0) {
    const next = Math.ceil(f.b / 100) * 100;
    stops = [f.b, next, f.a].filter((v, i, a) => i === 0 || v !== a[i - 1]);
    labels = stops.slice(1).map((v, i) => "+" + C$(v - stops[i]));
  } else if (f.kind === "change") {
    const mid = f.a - Math.floor(f.b / 100) * 100;
    stops = [f.a, mid, f.ans]; labels = ["−" + C$(Math.floor(f.b / 100) * 100), "−" + C$(f.b % 100)];
  } else {
    const mid = f.a + Math.floor(f.b / 100) * 100;
    stops = [f.a, mid, f.ans]; labels = ["+" + C$(Math.floor(f.b / 100) * 100), "+" + C$(f.b % 100)];
  }
  const n = stops.length, W = 230, x = (i) => 20 + i * (W - 40) / (n - 1), changeUp = f.kind === "change" && f.a % 100 === 0;
  let s = `<line x1="10" y1="40" x2="${W - 10}" y2="40" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>`;
  stops.forEach((v, i) => {
    // Before answering:
    // - making change: every hop is "+?" (the cents hop "+?¢": its cents were the answer's), the
    //   stop between them hidden; the first and last stops (the price, what was paid) show;
    // - adding and taking away: the first hop (the dollars) is labeled but its stop is "?" (its
    //   dollars were the answer's), and the last stop is left blank.
    const last = i === n - 1, mid = i > 0 && !last;
    const t = worked ? M(v) : changeUp ? (mid ? "?" : M(v)) : last ? "" : mid ? "?" : M(v);
    s += `<circle cx="${f1(x(i))}" cy="40" r="4.5" fill="${last ? C.b : C.a}"/>` + txt(x(i), 62, t, 12, last || t === "?" ? C.b : C.ink);
    const hidden = !worked && changeUp, cents = stops[i] - stops[i - 1] < 100;
    if (i) s += `<path d="M${f1(x(i - 1) + 6)} 34 Q${f1((x(i - 1) + x(i)) / 2)} 6 ${f1(x(i) - 6)} 34" fill="none" stroke="${C.a}" stroke-width="2"/>` + txt((x(i - 1) + x(i)) / 2, 14, hidden ? (changeUp && cents ? "+?¢" : changeUp ? "+?" : labels[i - 1][0] + "?") : labels[i - 1], 11, hidden ? C.b : C.a);
  });
  let say;
  if (f.kind === "change" && f.a % 100 === 0) {
    const parts = labels.map((l) => l.slice(1));
    say = worked ? `Count up from ${M(f.b)}: ${stops.slice(1).map((v, i) => `${labels[i]} is ${M(v)}`).join(", ")}. ${parts.join(" and ")} is ${M(f.ans)}` : stops.length > 2 ? `Count up from ${M(f.b)} to the next dollar. Then up to ${M(f.a)}. How much did you count up?` : `Count up from ${M(f.b)} to ${M(f.a)}. How much is that?`;
  } else {
    say = worked ? `Start at ${M(f.a)}. ${labels[0]} is ${M(stops[1])}. ${labels[1]} is ${M(f.ans)}` : `Start at ${M(f.a)}. Count ${f.kind === "add" ? "on" : "back"} ${labels[0]}, then ${labels[1]}. Where do you land?`;
  }
  return { model: svg(W, 70, s, "counting on with money"), say, grownups: why };
}

/* ---------- which of 4th grade's facts this module hints ---------- */
export function isFourthHint(f) {
  if ("REFƒdu∠PD".includes(f.op)) return true;
  if (f.op === "W") return f.grade === 4;
  if (f.op === "○") return !!(f.big || f.dec || (f.frac && f.frac === "eq" && f.sym !== "=" && !(f.l === "2/4" || f.r === "2/4")) || (f.frac && /\/(5|9|10|12)\b/.test(f.l + "," + f.r)));
  if (f.op === "/") return [5, 9, 10, 12, 100].includes(f.d) || [5, 9, 10, 12, 100].includes(f.b);
  if (f.op === "▭") return !"dPc".includes(f.kind) && (f.kind === "s" || f.kind === "q" || Math.max(f.w, f.h) > 9);
  if (f.blank) return false;
  if (f.op === "+" || f.op === "-") return Math.max(f.x, f.y) >= 1000;
  if (f.op === "×") { const a = Math.min(f.x, f.y), b = Math.max(f.x, f.y); if (b <= 12) return false; return !(a < 10 && b < 100 && b % 10 === 0); }
  if (f.op === "÷") return f.x > 144 || (f.ans > 12 && f.y <= 9);
  return false;
}
export function fourthHint(f, worked) {
  if (f.op === "∠") { const h = angleHint(f, worked); return { model: fitted(angleSvg(f, { hint: true, worked }), 120, "the hint, drawn on the picture"), say: h.say, grownups: h.grownups }; }
  if (f.op === "R") return remHint(f, worked);
  if (f.op === "P") return primeHint(f, worked);
  if (f.op === "D") return moneyHint(f, worked);
  if (f.op === "E") return exprHint(f, worked);
  if (f.op === "W") return wordHint(f, worked);
  if (f.op === "F") return factorHint(f, worked);
  if (f.op === "ƒ") return fracOpHint(f, worked);
  if (f.op === "d") return decHint(f, worked);
  if (f.op === "u") return unitHint(f, worked);
  if (f.op === "▭") return rect4Hint(f, worked);
  if (f.op === "○") return f.big ? bigCompareHint(f, worked) : f.dec ? decCompareHint(f, worked) : fracCompare4Hint(f, worked);
  if (f.op === "/") return equivHint(f, worked);
  if (f.op === "+" || f.op === "-") return algorithmHint(f, worked);
  if (f.op === "÷") return partialHint(f, worked);
  const a = Math.min(f.x, f.y), b = Math.max(f.x, f.y), nz = (n) => String(n).replace(/0+$/, "").length;
  if (nz(a) === 1 && nz(b) === 1) return timesPlaceHint(f, worked);
  return areaModelHint(f, worked);
}
// 5th grade's hints (hints5.js) draw with the same helpers.
export { C, svg, txt, fitted, grid, areaModelHint, partialHint };
