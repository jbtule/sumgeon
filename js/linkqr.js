// No DOM. Send's link code (Settings → Players → Play on another device too), drawn from the
// vendored qrcode library's grid (vendor/qrcode-1.5.4.js) in Sumgeon's colors, as Sound Box's
// linkqr.js draws its own: square chalk-slate modules on chalk (round dots, once, read worse on an iPad mini), square corner eyes, all dark ink (a
// thin coral edge on each center), and a gold key in the middle, since the code carries the player's key. The middle covers
// a few percent of the code, which error correction H (up to 30%) reads through. Fixed colors,
// light behind dark, whatever the stratum's palette, so any camera reads it (the end-to-end check
// decodes a rendered one with jsQR).
const INK = "#12242b", CORAL = "#d9402f", GOLD = "#e0a400", PAPER = "#f3efe4";

// Share Sumgeon (the start screen's QR icon, for other families): only the game's public address,
// the same anywhere it's opened (a local or preview copy still shares this one).
export const SHARE_URL = "https://tools.tuley.name/sumgeon/";

// Q: the qrcode library. Returns an SVG string. key: false leaves out the gold key in the middle
// (the share code carries no key, so it mustn't look like a link code), with error correction M.
export function linkQR(Q, text, { key = true } = {}) {
  const qr = Q.create(text, { errorCorrectionLevel: key ? "H" : "M" });
  // A quiet border of 4 modules, as the QR standard asks (2 was too little for an iPad mini's
  // camera against the dark card around it).
  const n = qr.modules.size, bits = qr.modules.data, pad = 4, size = n + 2 * pad;
  const eyeAt = [[0, 0], [0, n - 7], [n - 7, 0]];
  const inEye = (r, c) => eyeAt.some(([er, ec]) => r >= er && r < er + 7 && c >= ec && c < ec + 7);
  // The middle: an odd number of modules, about a fifth of the code across.
  const k = Math.max(5, Math.round(n / 5) | 1), lo = (n - k) / 2;
  const inMiddle = (r, c) => key && r >= lo && r < lo + k && c >= lo && c < lo + k;
  const dots = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!bits[r * n + c] || inEye(r, c) || inMiddle(r, c)) continue;
      // Square modules (round dots read worse blurred, as a camera held close sees them).
      dots.push(`M${c + pad} ${r + pad}h1v1h-1z`);
    }
  }
  const eyes = eyeAt.map(([r, c]) => {
    const x = c + pad, y = r + pad;
    // Dark ink, as dark as the dots: a reader finds the code by these three squares (dark, light,
    // dark), and a coral center reads as mid-grey to a camera, so on an iPad it never found them.
    // The coral is only a thin edge around the center now. Little rounding, for the same reason.
    return `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1" fill="none" stroke="${INK}" stroke-width="1"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.5" fill="${INK}" stroke="${CORAL}" stroke-width="0.25"/>`;
  }).join("");
  // The key in the middle: a gold ring, then the shaft and two teeth.
  const m = lo + pad, s = k, cy = m + s / 2, w = s * 0.09;
  const rx = m + s * 0.3, r = s * 0.15, end = m + s * 0.86;
  const middle = !key ? "" : `<rect x="${m}" y="${m}" width="${s}" height="${s}" rx="${s * 0.22}" fill="${PAPER}"/>` +
    `<circle cx="${rx}" cy="${cy}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="${w * 1.2}"/>` +
    `<path d="M${rx + r + w * 0.6} ${cy}H${end}M${end - w / 2} ${cy}v${s * 0.15}M${end - s * 0.16} ${cy}v${s * 0.11}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="geometricPrecision">` +
    `<rect width="${size}" height="${size}" rx="1.5" fill="${PAPER}"/><path fill="${INK}" d="${dots.join("")}"/>${eyes}${middle}</svg>`;
}

// The share code (app.js shareFamilies): a plain, typical QR code (square black modules on white,
// square eyes), unlike the device-link code's chalk-slate ink, coral-edged eyes and gold key, so the two
// are never mixed up.
export function plainQR(Q, text) {
  const qr = Q.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size, bits = qr.modules.data, pad = 4, size = n + 2 * pad;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (bits[r * n + c]) d += `M${c + pad} ${r + pad}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}
