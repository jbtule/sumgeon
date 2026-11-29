// Share Sumgeon with other families (the start screen's QR, app.js shareFamilies): its code is
// the game's public address, read back with jsQR from the module grid, and it carries no key
// (no gold key in the middle, unlike a device link's code).
import assert from "node:assert/strict";
import * as Q from "../vendor/qrcode-1.5.4.js";
import jsQR from "../vendor/jsqr-1.4.0.js";
import { linkQR, plainQR, SHARE_URL } from "../js/linkqr.js";

assert.equal(SHARE_URL, "https://tools.tuley.name/sumgeon/");

// Decode the grid the share code is drawn from, as a camera would see it (4 px a module, a quiet zone).
const qr = Q.create(SHARE_URL, { errorCorrectionLevel: "M" });
const n = qr.modules.size, px = 4, pad = 4, size = (n + 2 * pad) * px;
const img = new Uint8ClampedArray(size * size * 4).fill(255);
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
  if (!qr.modules.data[r * n + c]) continue;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const i = (((r + pad) * px + y) * size + (c + pad) * px + x) * 4;
    img[i] = img[i + 1] = img[i + 2] = 0;
  }
}
assert.equal(jsQR(img, size, size).data, SHARE_URL);

// The share code is a plain, typical QR: square black modules on white, no dots, key or coral.
const svg = plainQR(Q, SHARE_URL);
assert.ok(svg.startsWith("<svg") && !svg.includes("NaN"));
assert.ok(!svg.includes("#e0a400") && !svg.includes("a0.42") && svg.includes('fill="#000"'), "a plain code: square modules, no key, no dots");
assert.ok(linkQR(Q, SHARE_URL).includes("#e0a400"), "a link code keeps its key");
console.log("sharefam: ok");
