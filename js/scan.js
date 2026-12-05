// Reads a QR code with the camera, for Settings → Players → Get a player from another device.
// Copied from sound-box-crosswords' scan.js. Loaded only then. The
// reading is done by jsQR (vendored in vendor/, loaded only here), since Safari has no
// BarcodeDetector. The Home Screen app needs its own scanner: the Camera app would open the
// link in Safari, whose storage is separate.
//
// scan(video, found): shows the back camera in `video` and calls found(text, freeze) for
// each code read; found returns true to stop. freeze(color) gives the frame it was read
// from, as a canvas, with the code outlined in `color`, to show in place of the camera so
// the moment it's found is plain to see. Resolves to stop(), which turns the camera off.
//
// Focus: an iPhone Pro's main camera can't focus closer than about 20 cm (its Camera app
// switches to the macro lens, which a page can't pick), so a code held close stays blurry.
// So it asks for a sharp picture, tries 2× zoom where the camera allows it (and 1× when that
// doesn't read: below), and reads the middle at full detail.
// debug(info, canvas), if given (?scandebug): after each read, what the camera gives and what the
// reader saw, to find out why a device doesn't read a clear code.
const ZOOM_TRY = 3000;
export async function scan(video, found, debug) {
  const m = await import("../vendor/jsqr-1.4.0.js");
  const jsQR = m.default || m;
  // As sharp as the camera gives (up to 4K), so the middle still has detail when it's cropped.
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment", width: { ideal: 3840 }, height: { ideal: 2160 } }, audio: false
  });
  const track = stream.getVideoTracks()[0];
  // Zoom: 2× helps a phone whose main camera can't focus close (an iPhone Pro: held farther, it's
  // sharp). On a camera whose zoom is only a digital crop (an iPad mini) 2× halves the detail and
  // the code never reads, even held still. So it starts at 2× and, with nothing read for ZOOM_TRY
  // ms, switches between 2× and 1×: whichever suits the camera reads it.
  let zoomCap = null, zoomed = false, since = 0;
  try { zoomCap = track.getCapabilities && track.getCapabilities().zoom; } catch (e) { /* none */ }
  const canZoom = !!(zoomCap && zoomCap.max >= 2);
  const setZoom = async (on) => {
    zoomed = on;
    try { await track.applyConstraints({ advanced: [{ zoom: on ? Math.max(zoomCap.min, 2) : Math.max(zoomCap.min, 1) }] }); } catch (e) { /* not every camera or browser can zoom */ }
  };
  if (canZoom) await setZoom(true);
  video.srcObject = stream;
  await video.play();
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
  let stopped = false, last = 0, turn = 0;
  function stop() {
    stopped = true;
    stream.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  }
  function tick(t) {
    if (stopped) return;
    if (t - last > 200 && video.videoWidth) { // 5 a second is plenty, and spares the battery
      last = t; turn++;
      if (!since) since = t;
      if (canZoom && t - since > ZOOM_TRY) { since = t; setZoom(!zoomed); }
      // The square the page shows (.scan-view, object-fit: cover: the whole middle square), so a
      // code held to fill it is read whole. It used to read only the middle 80%, which cut off
      // the corner squares of a code held to fill the view (an iPad mini never read it). Every
      // other read is the middle 60%, at full detail, for a code held farther away.
      // And every other pair of reads at about 420 pixels: a slightly soft picture (an iPhone's
      // screen through an iPad mini's camera) reads better shrunk, its edges crisper, than at full
      // detail, where jsQR missed it every time.
      const vw = video.videoWidth, vh = video.videoHeight, side = Math.min(vw, vh) * (turn % 2 ? 1 : 0.6);
      const small = Math.floor(turn / 2) % 2 === 1;
      const w = Math.min(small ? 420 : 900, Math.round(side));
      canvas.width = w; canvas.height = w;
      ctx.drawImage(video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, w, w);
      const t0 = performance.now(), data = ctx.getImageData(0, 0, w, w).data;
      const code = jsQR(data, w, w, { inversionAttempts: "attemptBoth" });
      if (debug) {
        let sum = 0, lo = 255, hi = 0;
        for (let i = 0; i < data.length; i += 4 * 97) { const v = data[i]; sum += v; if (v < lo) lo = v; if (v > hi) hi = v; }
        // Sharpness: the mean step between neighboring pixels along a few rows (a blurry code has
        // soft edges, so small steps).
        let edge = 0, ne = 0;
        for (let y = Math.round(w * 0.2); y < w * 0.8; y += Math.round(w / 12)) for (let x = 0; x < w - 1; x++) { const i = (y * w + x) * 4; edge += Math.abs(data[i + 1] - data[i + 5]); ne++; }
        let st = {}; try { st = track.getSettings ? track.getSettings() : {}; } catch (e) { /* none */ }
        debug({ zoom: canZoom ? (zoomed ? "2×" : "1×") : "none", sharp: Math.round(edge / Math.max(1, ne) * 10) / 10, video: vw + "×" + vh, read: w + (turn % 2 ? " (whole)" : " (middle)"), size: small ? "small" : "full", ms: Math.round(performance.now() - t0), luma: Math.round(sum / (data.length / (4 * 97))) + " (" + lo + "–" + hi + ")", found: code ? code.data.slice(0, 40) : "none", track: [st.width, st.height, st.zoom, st.facingMode].join(" ") + (canZoom ? " (zoom " + zoomCap.min + "–" + zoomCap.max + ")" : " (no zoom)"), frames: turn }, canvas);
      }
      if (code && found(code.data, freezer(code.location, vw, vh, side, w))) { stop(); return; }
    }
    requestAnimationFrame(tick);
  }
  // The whole frame, at most 960 pixels wide, with the code's corners (found in the middle
  // square) traced around it.
  function freezer(loc, vw, vh, side, w) {
    return function (color) {
      const k = Math.min(1, 960 / vw), out = document.createElement("canvas");
      out.width = Math.round(vw * k); out.height = Math.round(vh * k);
      const c = out.getContext("2d");
      c.drawImage(video, 0, 0, out.width, out.height);
      const at = (p) => [((vw - side) / 2 + p.x * side / w) * k, ((vh - side) / 2 + p.y * side / w) * k];
      c.beginPath();
      [loc.topLeftCorner, loc.topRightCorner, loc.bottomRightCorner, loc.bottomLeftCorner].forEach((p, i) => {
        const [x, y] = at(p);
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      });
      c.closePath();
      c.lineJoin = "round"; c.lineWidth = Math.max(4, out.width / 80); c.strokeStyle = color;
      c.stroke();
      return out;
    };
  }
  requestAnimationFrame(tick);
  return stop;
}
