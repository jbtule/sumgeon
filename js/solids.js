// 3D shapes (1st grade, the school's guide: "3D: Cube, Cone, Cylinder, Sphere", recognized "from
// different perspectives and orientations", 1.GM.A.3): their meshes for the WebGL renderer
// (solidgl.js), flat drawings for hints and for a device without WebGL, and their words. No DOM,
// so the tests run in Node.
//
// Two kinds of problem (shapes.js facts, Polly-Gon in the Hall):
// - "◇which:cone": "Tap the cone!", four shapes turning slowly in the pad's place, tap one. The one
//   kind of answer in the game that's a choice: a shape's name isn't a number (the user, 2026-11-30:
//   no multiple choice where a number can answer).
// - "◇flat:cylinder": "How many flat faces does this cylinder have?", one shape turning over the
//   line, typed (cube 6, cylinder 2, cone 1, sphere 0).

export const SOLID_IDS = ["cube", "cylinder", "cone", "sphere"];
export const SOLIDS = {
  cube: { name: "cube", flat: 6, color: [0.36, 0.78, 1], look: "A cube has 6 flat faces, all squares, like a block." },
  cylinder: { name: "cylinder", flat: 2, color: [0.5, 0.86, 0.35], look: "A cylinder is like a can: round, with a flat circle at each end." },
  cone: { name: "cone", flat: 1, color: [1, 0.79, 0.24], look: "A cone is like an ice cream cone: a point, and a flat circle at the bottom." },
  sphere: { name: "sphere", flat: 0, color: [1, 0.35, 0.31], look: "A sphere is like a ball: round all over, with no flat faces." }
};

/* ---------- meshes ----------
   { pos, nrm, flat, out } as flat arrays, three floats a vertex (flat one a vertex: 1 on a flat
   face, 0 on a curved one), triangles in order. nrm is the shading normal; out is the outline's
   (the inverted hull's) push direction, smooth across the cube's edges so its outline doesn't
   crack. Every shape fits in a unit sphere, centered. */
function builder() {
  const pos = [], nrm = [], flat = [], out = [];
  const v = (p, n, f, o) => { pos.push(...p); nrm.push(...n); flat.push(f); out.push(...(o || n)); };
  // Every triangle wound counter-clockwise seen from outside (its normals' side), so the renderer
  // can cull back faces and draw the outline as the inverted hull.
  const orient = () => {
    for (let t = 0; t < flat.length; t += 3) {
      const P = (k) => pos.slice((t + k) * 3, (t + k) * 3 + 3), a = P(0), b2 = P(1), c = P(2);
      const u = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const n = [0, 1, 2].map((i) => nrm[t * 3 + i] + nrm[t * 3 + 3 + i] + nrm[t * 3 + 6 + i]);
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) for (const arr of [pos, nrm, out]) for (let i = 0; i < 3; i++) { const x = arr[(t + 1) * 3 + i]; arr[(t + 1) * 3 + i] = arr[(t + 2) * 3 + i]; arr[(t + 2) * 3 + i] = x; }
      if (flat[t + 1] !== flat[t + 2]) { const x = flat[t + 1]; flat[t + 1] = flat[t + 2]; flat[t + 2] = x; }
    }
  };
  return { pos, nrm, flat, out, v, mesh: () => (orient(), { pos: new Float32Array(pos), nrm: new Float32Array(nrm), flat: new Float32Array(flat), out: new Float32Array(out), count: flat.length }) };
}
const norm = (p) => { const l = Math.hypot(...p) || 1; return p.map((x) => x / l); };
export function meshOf(id, seg = 40) {
  const b = builder();
  if (id === "cube") {
    const s = 0.55;
    const faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, -1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
    for (const [n, u, w] of faces) {
      const c = (a, bb) => n.map((x, i) => (x + a * u[i] + bb * w[i]) * s);
      const q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)];
      for (const k of [0, 1, 2, 0, 2, 3]) b.v(q[k], n, 1, norm(q[k]));
    }
    return b.mesh();
  }
  if (id === "sphere") {
    const r = 0.62, rows = seg / 2;
    const P = (i, j) => { const t = (i / rows) * Math.PI, f = (j / seg) * Math.PI * 2; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; };
    for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) {
      const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1);
      for (const p of [a, c, d, a, d, e]) b.v(p.map((x) => x * r), p, 0);
    }
    return b.mesh();
  }
  // A cylinder or a cone: round about the y axis, flat circle(s) at the ends.
  const r = id === "cone" ? 0.55 : 0.48, h = id === "cone" ? 1.05 : 1.0, y0 = -h / 2, y1 = h / 2;
  const ring = (j, y, rr) => { const f = (j / seg) * Math.PI * 2; return [Math.cos(f) * rr, y, Math.sin(f) * rr]; };
  const slope = id === "cone" ? r / h : 0;
  for (let j = 0; j < seg; j++) {
    const f0 = (j / seg) * Math.PI * 2, f1 = ((j + 1) / seg) * Math.PI * 2;
    const n0 = norm([Math.cos(f0), slope, Math.sin(f0)]), n1 = norm([Math.cos(f1), slope, Math.sin(f1)]);
    const top = id === "cone" ? 0 : r;
    const a = ring(j, y0, r), c = ring(j + 1, y0, r), d = ring(j + 1, y1, top), e = ring(j, y1, top);
    // The cone's outline pushes straight out from its middle: along its slanted normals, the far
    // side's outline poked through the near side by the point.
    for (const [p, n] of [[a, n0], [c, n1], [d, n1], [a, n0], [d, n1], [e, n0]]) b.v(p, n, 0, id === "cone" ? norm(p) : n);
    // The bottom circle (and the cylinder's top): flat.
    b.v([0, y0, 0], [0, -1, 0], 1, [0, -1, 0]); b.v(c, [0, -1, 0], 1, norm(c)); b.v(a, [0, -1, 0], 1, norm(a));
    if (id === "cylinder") { b.v([0, y1, 0], [0, 1, 0], 1, [0, 1, 0]); b.v(e, [0, 1, 0], 1, norm(e)); b.v(d, [0, 1, 0], 1, norm(d)); }
  }
  return b.mesh();
}

/* ---------- flat drawings ----------
   For the Oops card and How the hints work (an SVG, like every hint's drawing), and for a device
   without WebGL: the shape at a slant, outlined, its flat faces lighter. hint: the flat faces in
   gold, numbered partway (worked, all). */
const DK = "#0c171c", GOLD = "#ffc93c", CREAM = "#f3efe4";
const hex = (c, k = 1) => "#" + c.map((x) => Math.round(Math.min(1, x * k) * 255).toString(16).padStart(2, "0")).join("");
const out = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${DK}" stroke-width="6" stroke-linejoin="round"/>`;
const tag = (x, y, t, strong) => `<circle cx="${x}" cy="${y}" r="13" fill="${strong ? GOLD : DK}" stroke="${GOLD}" stroke-width="2.5"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="${strong ? DK : GOLD}">${t}</text>`;
export function solidSvg(id, opt = {}) {
  const c = SOLIDS[id].color, base = hex(c), lite = hex(c, 1.25), dark = hex(c, 0.75), flatFill = opt.hint ? GOLD : lite;
  const n = SOLIDS[id].flat, shown = opt.worked ? n : Math.floor(n / 2);
  let s = "";
  if (id === "cube") {
    s += out("M30 70 L130 70 L130 170 L30 170 Z", opt.hint ? GOLD : base) + out("M30 70 L75 30 L175 30 L130 70 Z", flatFill) + out("M130 70 L175 30 L175 130 L130 170 Z", opt.hint ? GOLD : dark);
    if (opt.hint) [[80, 120], [104, 50], [152, 100]].forEach(([x, y], i) => { if (i < shown) s += tag(x, y, i + 1); });
    if (opt.hint) s += `<text x="100" y="196" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="${CREAM}">${opt.worked ? "3 more hide on the back" : "Some hide on the back"}</text>`;
  } else if (id === "cylinder") {
    s += out("M45 50 L45 150 A55 18 0 0 0 155 150 L155 50", base) + `<ellipse cx="100" cy="50" rx="55" ry="18" fill="${flatFill}" stroke="${DK}" stroke-width="6"/>`;
    s += `<path d="M45 150 A55 18 0 0 1 155 150" fill="none" stroke="${opt.hint ? GOLD : CREAM}" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/>`;
    if (opt.hint) { if (shown >= 1) s += tag(100, 50, 1); if (opt.worked) s += tag(100, 150, 2); }
  } else if (id === "cone") {
    s += out("M100 20 L45 150 A55 18 0 0 0 155 150 Z", base) + `<path d="M45 150 A55 18 0 0 1 155 150" fill="none" stroke="${opt.hint ? GOLD : CREAM}" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/>`;
    if (opt.hint && opt.worked) s += tag(100, 150, 1);
  } else {
    s += `<circle cx="100" cy="100" r="72" fill="${base}" stroke="${DK}" stroke-width="6"/><ellipse cx="78" cy="72" rx="22" ry="14" fill="#fff" opacity=".35"/>`;
  }
  return `<svg viewBox="0 0 200 ${id === "cube" ? 206 : 200}" class="solid" role="img" aria-label="${opt.label || "a " + id}">${s}</svg>`;
}

// The everyday thing each one is like (the guide's real-world examples), for "which one?"'s hint:
// a block with a letter, a can, an ice cream cone, a beach ball. Drawn, not the shape itself.
export function thingSvg(id) {
  let s = "";
  if (id === "cube") s = out("M40 75 L125 75 L125 160 L40 160 Z", "#e8a33c") + out("M40 75 L75 42 L160 42 L125 75 Z", "#f4c46a") + out("M125 75 L160 42 L160 127 L125 160 Z", "#b8761f")
    + `<text x="82" y="118" dy=".35em" text-anchor="middle" font-family="Bungee, sans-serif" font-size="44" fill="${DK}">A</text>`;
  else if (id === "cylinder") s = out("M55 45 L55 160 A45 14 0 0 0 145 160 L145 45", "#c9d3d8") + `<path d="M55 80 L55 128 A45 14 0 0 0 145 128 L145 80 A45 14 0 0 1 55 80 Z" fill="#ff5a4e" stroke="${DK}" stroke-width="4"/>`
    + `<ellipse cx="100" cy="45" rx="45" ry="14" fill="#e6ecef" stroke="${DK}" stroke-width="6"/><circle cx="118" cy="44" r="5" fill="none" stroke="${DK}" stroke-width="3"/>`;
  else if (id === "cone") s = `<circle cx="100" cy="62" r="40" fill="#ffb3c7" stroke="${DK}" stroke-width="6"/><circle cx="86" cy="50" r="4" fill="#5ad1ff"/><circle cx="110" cy="44" r="4" fill="#ffc93c"/><circle cx="104" cy="66" r="4" fill="#7fdc8a"/>`
    + out("M60 78 L100 186 L140 78 A40 10 0 0 1 60 78 Z", "#e0a050") + `<path d="M70 100 L120 140 M130 100 L80 140 M75 120 L112 160" stroke="${DK}" stroke-width="3" opacity=".45"/>`;
  else s = `<circle cx="100" cy="100" r="72" fill="#fff" stroke="${DK}" stroke-width="6"/><path d="M100 28 A72 72 0 0 1 172 100 L100 100 Z" fill="#ff5a4e"/><path d="M100 172 A72 72 0 0 1 28 100 L100 100 Z" fill="#5ad1ff"/>`
    + `<path d="M172 100 A72 72 0 0 1 100 172 L100 100 Z" fill="#ffc93c"/><circle cx="100" cy="100" r="72" fill="none" stroke="${DK}" stroke-width="6"/><ellipse cx="74" cy="66" rx="18" ry="11" fill="#fff" opacity=".5"/>`;
  return `<svg viewBox="0 0 200 200" class="solid" role="img" aria-label="${{ cube: "a toy block", cylinder: "a can", cone: "an ice cream cone", sphere: "a beach ball" }[id]}">${s}</svg>`;
}

/* ---------- words ---------- */
export const sayWhich = (id) => `Tap the ${id}!`;
export const sayFlat = (id) => `How many flat faces does this ${id} have?`;
export const answerWhich = (id) => `This is a ${id}.`;
export const answerFlat = (id) => { const n = SOLIDS[id].flat; return `A ${id} has ${n === 0 ? "no" : ["", "one", "two", "", "", "", "six"][n]} flat face${n === 1 ? "" : "s"}.`; };
// The hint: what the shape looks like (the guide's real-world examples), never which tile; for
// flat faces, where to look, counted partway.
export function solidHint(kind, id, worked) {
  const S = SOLIDS[id];
  if (kind === "which") return { say: worked ? `${S.look} This is a ${id}.` : `${S.look} Which one is it?` };
  const n = S.flat;
  if (worked) return { say: n ? `A ${id} has ${n} flat face${n === 1 ? "" : "s"}.` : `A ${id} has no flat faces: 0. It's round all over.` };
  return { say: id === "sphere" ? "Turn it all the way round. Is any part flat? How many?" : "A flat face is flat like a table. Turn it to see the back too. How many?" };
}
