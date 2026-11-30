// The 3D shapes, drawn live with WebGL (solids.js meshes) in the house style: a toon-shaded fill in
// a few bands, a dark outline (the inverted hull), and a soft sheen. One WebGL context for every
// view on the page (iOS allows only a handful): each frame each view is rendered on the shared
// canvas, then copied into its own 2D canvas. Views turn slowly by themselves (none with reduced
// motion) and a finger drag spins them; hint: true lights the flat faces gold.
// Without WebGL a view shows the flat drawing (solids.js solidSvg) instead.
import { meshOf, SOLIDS, solidSvg } from "./solids.js";

let gl = null, glCanvas = null, prog = null, buffers = {}, failed = false;
const views = new Set();
let raf = 0, last = 0;
const NOD = 0.75;
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const VS = `attribute vec3 p; attribute vec3 n; attribute float f; attribute vec3 o;
uniform mat3 R; uniform float push; uniform float aspect; uniform float zoom;
varying vec3 vn; varying float vf; varying vec3 vp;
void main() { vec3 q = R * (p + o * push); vn = R * n; vf = f; vp = p;
  gl_Position = vec4(q.x * zoom / aspect, q.y * zoom, -q.z * 0.4, 1.0); }`;
// A curved surface's normal is worked out per pixel from where it is (shape: 1 a cylinder, 2 a
// cone, 3 a sphere), so the toon bands follow the true surface; interpolated, they broke into
// stripes near the cone's point.
const FS = `precision mediump float; varying vec3 vn; varying float vf; varying vec3 vp;
uniform mat3 Rf; uniform vec3 col; uniform float outline; uniform float glow; uniform float shape; uniform float slope;
void main() {
  if (outline > 0.5) { gl_FragColor = vec4(0.047, 0.09, 0.11, 1.0); return; }
  vec3 n = normalize(vn);
  if (vf < 0.5 && shape > 0.5) n = normalize(Rf * (shape > 2.5 ? vp : vec3(vp.x, slope * length(vp.xz), vp.z)));
  float l = dot(n, normalize(vec3(-0.45, 0.7, 0.55)));
  float band = l > 0.55 ? 1.0 : l > 0.1 ? 0.82 : 0.64;
  vec3 c = mix(col, vec3(1.0, 0.79, 0.24), glow * vf) * band;
  // The sphere's seams, faint, like a ball's: without a mark it looks still however it turns.
  if (shape > 2.5) { vec3 u = normalize(vp); float seam = min(abs(u.x), abs(u.z)); c *= mix(0.78, 1.0, smoothstep(0.03, 0.07, seam)); }
  float rim = pow(max(0.0, dot(n, normalize(vec3(-0.3, 0.6, 0.75)))), 24.0);
  gl_FragColor = vec4(c + rim * 0.35, 1.0); }`;

function init() {
  if (gl || failed) return !!gl;
  try {
    glCanvas = document.createElement("canvas");
    gl = glCanvas.getContext("webgl", { antialias: true, depth: true, preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error("no webgl");
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    glCanvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gl = null; buffers = {}; });
    return true;
  } catch (e) { failed = true; gl = null; if (typeof console !== "undefined") console.warn("solidgl:", e && e.message); return false; }
}
function meshBuffers(id) {
  if (buffers[id]) return buffers[id];
  const m = meshOf(id), mk = (a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; };
  return (buffers[id] = { p: mk(m.pos), n: mk(m.nrm), f: mk(m.flat), o: mk(m.out), count: m.count });
}
function attr(name, buf, size) { const at = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0); }
// A rotation: yaw about y, then pitch about x (column-major mat3).
function rot(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return new Float32Array([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
}
function render(v) {
  const c = v.canvas, w = c.width, h = c.height;
  if (!w || !h) return;
  if (glCanvas.width !== w || glCanvas.height !== h) { glCanvas.width = w; glCanvas.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(prog);
  const b = meshBuffers(v.id), U = (n) => gl.getUniformLocation(prog, n);
  attr("p", b.p, 3); attr("n", b.n, 3); attr("f", b.f, 1); attr("o", b.o, 3);
  const M = rot(v.yaw, v.pitch);
  gl.uniformMatrix3fv(U("R"), false, M); gl.uniformMatrix3fv(U("Rf"), false, M); // the same, for each shader (their precisions differ)
  gl.uniform1f(U("aspect"), w / h); gl.uniform1f(U("zoom"), v.zoom || 1.15);
  gl.uniform3fv(U("col"), SOLIDS[v.id].color); gl.uniform1f(U("glow"), v.hint ? 1 : 0);
  gl.uniform1f(U("shape"), { cube: 0, cylinder: 1, cone: 2, sphere: 3 }[v.id]); gl.uniform1f(U("slope"), v.id === "cone" ? 0.55 / 1.05 : 0);
  // The outline: the hull pushed out, its front faces culled, dark.
  // The shape first, then the hull behind it (pushed back in depth too, so it never shows
  // through the surface where front and back meet, as at the cone's point).
  gl.cullFace(gl.BACK); gl.uniform1f(U("outline"), 0); gl.uniform1f(U("push"), 0); gl.drawArrays(gl.TRIANGLES, 0, b.count);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
  gl.cullFace(gl.FRONT); gl.uniform1f(U("outline"), 1); gl.uniform1f(U("push"), 0.045); gl.drawArrays(gl.TRIANGLES, 0, b.count);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  const g = c.getContext("2d"); g.clearRect(0, 0, w, h); g.drawImage(glCanvas, 0, 0);
}
function tick(t) {
  raf = 0;
  const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
  for (const v of [...views]) {
    if (!v.canvas.isConnected) { views.delete(v); continue; }
    // Turning by itself: round about, and nodding forward and back, so a cylinder's ends and a
    // cone's bottom come and go (round about alone, only the cube looked as if it moved).
    if (!v.drag && !reduced()) { v.t += dt; v.yaw += dt * 0.6; v.pitch = v.pitch0 + NOD * Math.sin(v.t * 0.8 + v.phase); }
    render(v);
  }
  if (views.size) raf = requestAnimationFrame(tick);
}
// A live 3D shape in el (a box sized by the page): { set(opts), destroy() }. opts: { hint, zoom,
// yaw, pitch }. Without WebGL, the flat drawing.
export function solidView(el, id, opts = {}) {
  if (!init()) { el.innerHTML = solidSvg(id, { hint: opts.hint }); return { set() {}, destroy() {} }; }
  const canvas = document.createElement("canvas");
  canvas.className = "solid3d"; canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none"; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", `a ${id}`);
  el.innerHTML = ""; el.appendChild(canvas);
  const v = { id, canvas, yaw: opts.yaw != null ? opts.yaw : 0.6, pitch: opts.pitch != null ? opts.pitch : 0.42, hint: !!opts.hint, zoom: opts.zoom, drag: null, t: 0, phase: (opts.yaw || 0) * 1.7 };
  v.pitch0 = v.pitch;
  const size = () => { const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d)); };
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(el);
  // A drag spins it (a tap still taps: the drag only counts once it has moved).
  canvas.addEventListener("pointerdown", (e) => { v.drag = { x: e.clientX, y: e.clientY, yaw: v.yaw, pitch: v.pitch, moved: false, id: e.pointerId }; });
  canvas.addEventListener("pointermove", (e) => {
    const d = v.drag; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    if (!d.moved) { d.moved = true; try { canvas.setPointerCapture(e.pointerId); } catch {} }
    v.yaw = d.yaw + dx * 0.012; v.pitch = Math.max(-1.3, Math.min(1.3, d.pitch + dy * 0.012));
    if (!raf) raf = requestAnimationFrame(tick);
  });
  // Let go, it nods on from where the finger left it.
  canvas.addEventListener("pointerup", () => { v.dragged = !!(v.drag && v.drag.moved); v.drag = null; v.pitch0 = v.pitch - NOD * Math.sin(v.t * 0.8 + v.phase); });
  canvas.addEventListener("pointercancel", () => (v.drag = null));
  // A drag that moved isn't a tap on the tile under it.
  canvas.addEventListener("click", (e) => { if (v.dragged) { e.stopPropagation(); e.preventDefault(); } v.dragged = false; }, true);
  views.add(v);
  render(v);
  if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  return { set(o) { if ("hint" in o) v.hint = !!o.hint; render(v); }, destroy() { views.delete(v); } };
}
