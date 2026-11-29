// The fight's backdrop (CLAUDE.md "Fight backdrops and frosted glass"): behind the monster, a far
// layer in the stratum's style, blurred and dim (adapted from the map's far layer, map.js farSvg),
// with the stratum's wall in front of it, thinning toward the middle so the far layer shows through.
// The two drift a few px against each other over many seconds, or follow the device's tilt when the
// player turned "Tilt to look around" on. This module has the art and the motion's arithmetic; no
// DOM (app.js moves the layers; styles.css draws them and the frosted glass).

export const FAR_W = 400, FAR_H = 300;

// The drift (styles.css @keyframes bdfar, bdnear): how far each layer travels, end to end, and how
// long a pass takes. The two periods never line up, so the motion doesn't repeat visibly.
export const DRIFT = { farPx: 16, nearPx: 6, farS: 38, nearS: 53 };

// Tilt: degrees of tilt for the full shift (more is clamped), the most each layer moves (px, either
// way), how quickly it follows (a share of the gap a frame), and how quickly a held angle becomes
// the new level (so a kid holding the iPad at a slant sees it settle back to the middle).
export const TILT = { maxDeg: 18, farPx: 12, nearPx: 4, smooth: 0.1, recenter: 0.006, minPx: 0.05 };

const r1 = (n) => Math.round(n * 10) / 10;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The device's tilt as screen axes, in degrees (x: right side down is +, y: top toward you is +),
// whichever way the screen is turned (screen.orientation.angle). beta and gamma are the event's.
export function axes(beta, gamma, angle = 0) {
  const a = ((Math.round(angle / 90) * 90) % 360 + 360) % 360;
  if (a === 90) return { x: beta, y: -gamma };
  if (a === 270) return { x: -beta, y: gamma };
  if (a === 180) return { x: -gamma, y: -beta };
  return { x: gamma, y: beta };
}

// One frame of tilt: the level (base) eases toward the device's angle (raw), the target is how far
// from level it is (-1 to 1 each way, clamped), and the shown value (cur) eases toward the target.
// Returns the new { base, cur }. recenter 0 keeps the level fixed (the desktop simulation).
export function tiltStep({ base, cur }, raw, opts = TILT) {
  const k = opts.recenter, b = { x: base.x + (raw.x - base.x) * k, y: base.y + (raw.y - base.y) * k };
  const t = { x: clamp((raw.x - b.x) / opts.maxDeg, -1, 1), y: clamp((raw.y - b.y) / opts.maxDeg, -1, 1) };
  const c = { x: cur.x + (t.x - cur.x) * opts.smooth, y: cur.y + (t.y - cur.y) * opts.smooth };
  return { base: b, cur: c, target: t };
}

// Each layer's shift for a tilt (cur, -1 to 1): the far layer moves furthest, both against the tilt,
// as if looking past the wall into the distance. Rounded to 0.1 px.
export function shifts(cur, opts = TILT) {
  return { far: { x: r1(-cur.x * opts.farPx), y: r1(-cur.y * opts.farPx) }, near: { x: r1(-cur.x * opts.nearPx), y: r1(-cur.y * opts.nearPx) } };
}

// Whether a new shift is worth writing (it's moved at least minPx), so a still device writes nothing.
export function moved(a, b, minPx = TILT.minPx) {
  return !a || Math.abs(a.far.x - b.far.x) >= minPx || Math.abs(a.far.y - b.far.y) >= minPx || Math.abs(a.near.x - b.near.x) >= minPx || Math.abs(a.near.y - b.near.y) >= minPx;
}

/* ---------- the far layers ----------
   One picture per stratum, FAR_W × FAR_H (drawn to cover the monster's box), blurred inside the SVG
   so the browser rasterizes the blur once, not every frame it moves. Its rock in wavy bands (the
   map's colors), and the place far off: the Cellar's vaults going back, the Hall's colonnade, the
   Mines' stalactites and crystal glows, other towers hanging in the dark, the Forge's lava glow and
   chains. */
const BANDS = { cellar: ["#2a1913", "#3a2620", "#21140f"], hall: ["#1d2537", "#2a3346", "#141a28"], mines: ["#14163a", "#1f2250", "#0d0f24"], tower: ["#1c2528", "#2c3a40", "#121a1c"], forge: ["#231512", "#3a1f18", "#170d0a"] };

const vault = (cx, by, w, h, fill) => `<path d="M${r1(cx - w / 2)} ${by} V${r1(by - h + w / 2)} A${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(cx + w / 2)} ${r1(by - h + w / 2)} V${by}Z" fill="${fill}"/>`;

const FAR = {
  // A vaulted cellar going back: arches inside arches, darker as they go, and a pair of side vaults.
  cellar: () => {
    let s = "";
    [[340, 360, "#3a2620"], [280, 280, "#2a1913"], [220, 214, "#21140f"], [164, 160, "#170e0a"], [112, 112, "#100906"]].forEach(([w, h, c]) => { s += vault(200, 280, w, h, c); });
    s += vault(36, 250, 44, 90, "#120a07") + vault(364, 250, 44, 90, "#120a07");
    s += `<ellipse cx="200" cy="200" rx="34" ry="24" fill="#ffb877" opacity=".12"/>`;
    return s;
  },
  // A colonnade: a far row of thin columns, a nearer row of thick ones, each under its lintel.
  // Light falls between them from the far side, so the columns stand out as shapes.
  hall: () => {
    let s = `<ellipse cx="200" cy="170" rx="210" ry="110" fill="#5a6c96" opacity=".35"/>`;
    s += `<rect x="0" y="60" width="400" height="10" fill="#1a2132"/>`;
    for (let x = 12; x < 400; x += 46) s += `<rect x="${x}" y="70" width="12" height="170" fill="#1a2132"/>`;
    s += `<rect x="0" y="22" width="400" height="16" fill="#111724"/>`;
    for (let x = -10; x < 400; x += 92) s += `<rect x="${x}" y="38" width="26" height="240" fill="#111724"/><rect x="${x - 4}" y="38" width="34" height="8" fill="#0d121c"/>`;
    s += `<rect x="0" y="240" width="400" height="60" fill="#141a28"/>`;
    return s;
  },
  // Stalactites and stalagmites in the dark, and crystal glows between them.
  mines: () => {
    let s = "";
    [[30, 70], [92, 110], [150, 60], [236, 96], [300, 72], [370, 120]].forEach(([x, h]) => { s += `<path d="M${x - 16} 0 L${x} ${h} L${x + 16} 0Z" fill="#090a1d"/>`; });
    [[60, 80], [128, 50], [214, 70], [340, 90]].forEach(([x, h]) => { s += `<path d="M${x - 14} 300 L${x} ${300 - h} L${x + 14} 300Z" fill="#090a1d"/>`; });
    [[96, 210, 26, "#e0457b"], [270, 160, 22, "#8f5cff"], [330, 240, 18, "#e0457b"], [40, 150, 16, "#8f5cff"], [190, 250, 14, "#a03a78"]].forEach(([x, y, r, c]) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".3"/>`; });
    return s;
  },
  // Other towers hanging down in the dark, each with a lit window or two.
  tower: () => {
    let s = `<ellipse cx="200" cy="140" rx="200" ry="120" fill="#4f6670" opacity=".35"/>`;
    [[60, -20, 160, 18], [150, -40, 120, 12], [250, -10, 190, 22], [345, -30, 140, 14]].forEach(([x, y, h, w]) => {
      s += `<path d="M${x - w} ${y} H${x + w} L${x + w * 0.65} ${y + h} H${x - w * 0.65}Z M${x - w * 0.8} ${y + h} h${w * 1.6} l-4 10 h${-(w * 1.6 - 8)}z" fill="#0b1012"/>`;
      s += `<rect x="${x - 2}" y="${y + h * 0.45}" width="4" height="8" fill="#ffd98a" opacity=".45"/>`;
    });
    return s;
  },
  // A lava glow low down, and chains hanging in front of it.
  forge: () => {
    let s = `<ellipse cx="200" cy="300" rx="260" ry="90" fill="#ff6a1a" opacity=".18"/>`;
    [[80, 230, 50], [300, 250, 60], [190, 270, 40]].forEach(([x, y, r]) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff6a1a" opacity=".16"/>`; });
    [60, 140, 250, 340].forEach((x, k) => { s += `<path d="M${x} 0 V${120 + k * 22}" stroke="#2a1d18" stroke-width="7" stroke-dasharray="7 5"/>`; });
    return s;
  },
};

// The far layer's SVG, for a stratum id (WINGS). A dark veil over it keeps it behind the wall.
export function farArt(id) {
  const band = BANDS[id] || BANDS.cellar, draw = FAR[id] || FAR.cellar;
  let s = `<rect width="${FAR_W}" height="${FAR_H}" fill="${band[2]}"/>`;
  for (let y = 0, k = 0; y < FAR_H; y += 46, k++) s += `<path d="M0 ${y} Q100 ${y + 14} 200 ${y + 4} T${FAR_W} ${y + 8} V${y + 30} Q300 ${y + 40} 200 ${y + 30} T0 ${y + 34}Z" fill="${band[k % 2]}" opacity=".9"/>`;
  s += draw();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FAR_W} ${FAR_H}" preserveAspectRatio="xMidYMid slice"><defs><filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><g filter="url(#b)">${s}</g><rect width="${FAR_W}" height="${FAR_H}" fill="#05090b" opacity=".28"/></svg>`;
}

// As a CSS url() for a background-image.
export const farUrl = (id) => `url("data:image/svg+xml,${encodeURIComponent(farArt(id))}")`;
