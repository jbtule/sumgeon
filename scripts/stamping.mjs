// Cache busting, shared by the deploy (scripts/stamp.mjs) and the local dev server
// (scripts/dev-server.mjs): every local file a page loads gets ?v=<version>, the attributes in
// STAMPED and every js/*.js module through the page's import map (modules import each other by
// plain relative paths, and the map points each one at its stamped address).
import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
// The badge as the pages have it before stamping: js/build.js's DEV_SHA, the stand-in. Read from
// the file rather than imported, so loading this script doesn't load a game module (the preload
// test watches which game modules Node loads).
export const DEV_SHA = readFileSync(new URL("../js/build.js", import.meta.url), "utf8").match(/DEV_SHA = "([^"]+)"/)[1];
export const BADGE = `<span id="buildSha">${DEV_SHA}</span>`;

// Attributes in index.html that load a local file, e.g. 'src="js/app.js"'. The icons too:
// browsers, Safari most of all, keep an icon long after it changes, but fetch a new address.
export const STAMPED = ['href="styles.css"', 'src="js/app.js"', 'href="manifest.webmanifest"', 'href="favicon.svg"', 'href="apple-touch-icon.png"', 'href="fonts/bungee-latin.woff2"', 'href="fonts/nunito-latin.woff2"'];
// The grown-up pages: [folder, script]. Each loads the game's modules through its own import map.
export const PAGES = [["review/listen", "listen.js"], ["review/spell", "spell.js"], ["review/moments", "moments.js"], ["review/gallery", "gallery.js"], ["review/proto", "proto.js"], ["review/music", "music.js"], ["review/fight", "fight.js"]];
// Other local files a grown-up page loads (the moments page, the gallery, the prototype and the music page use
// the game's stylesheet).
const PAGE_EXTRA = { "review/moments": ['href="../../styles.css"'], "review/gallery": ['href="../../styles.css"'], "review/proto": ['href="../../styles.css"'], "review/music": ['href="../../styles.css"'] };

const modules = (root) => readdirSync(join(root, "js")).filter((f) => f.endsWith(".js"));

// Replaces from with to exactly once, so a markup change can't silently skip one.
function swapOnce(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`stamp: expected 1 match for ${JSON.stringify(from)} in ${where}, found ${n}`);
  return text.replace(from, to);
}
function withMap(text, map, where) {
  const m = text.match(/<script type="importmap">([\s\S]*?)<\/script>/);
  if (!m) throw new Error(`stamp: no import map in ${where}`);
  return text.replace(m[1], "\n" + JSON.stringify(map, null, 2) + "\n");
}

// The modules the game loads before its start screen: js/app.js and everything it imports
// statically, breadth first ("js/app.js", "js/monsters.js", …). Lazy import()s (the QR code, the
// scanner) aren't followed. The page preloads exactly these (modulepreload, below), so the browser
// fetches them all at once instead of finding them one level of imports at a time.
// scripts/preload.test.mjs checks this list against Node's own module loader.
const STATIC_IMPORT = /(?:^|[;}\n])\s*(?:import|export)\s*(?:[\w$*{},\s]+?\s*from\s*)?["'](\.{1,2}\/[^"'\n]+)["']/g;
export function moduleGraph(root, entry = "js/app.js") {
  const seen = [entry];
  for (let i = 0; i < seen.length; i++) {
    const src = readFileSync(join(root, seen[i]), "utf8");
    for (const m of src.matchAll(STATIC_IMPORT)) {
      const f = posix.normalize(posix.join(posix.dirname(seen[i]), m[1]));
      if (!seen.includes(f)) seen.push(f);
    }
  }
  return seen;
}
// The preload links for those modules, stamped (q is "?v=<version>"), put where index.html has
// <!-- modulepreload --> (after the import map: a module fetch before it would void the map).
// Each href is exactly the address the browser asks for (the import map points every ./js/
// module there), or it would fetch it twice.
export const PRELOAD_MARK = "<!-- modulepreload -->";
export function preloads(root, q) {
  return moduleGraph(root).map((f) => `<link rel="modulepreload" href="${f}${q}">`).join("\n");
}

// The game's index.html, stamped with version v (e.g. a short sha) and showing badge on the
// footer's GitHub badge.
export function stampGame(html, root, v, badge) {
  const q = "?v=" + v;
  for (const attr of STAMPED) html = swapOnce(html, attr, attr.replace(/"$/, q + '"'), "index.html");
  const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for (const f of modules(root)) map.imports[`./js/${f}`] = `./js/${f}${q}`;
  html = withMap(html, map, "index.html");
  html = swapOnce(html, PRELOAD_MARK, preloads(root, q), "index.html");
  return swapOnce(html, BADGE, `<span id="buildSha">${badge}</span>`, "index.html");
}

// A grown-up page's index.html (dir: "review/listen", "review/spell", "review/moments" or "review/gallery"), stamped the same way.
export function stampPage(page, root, dir, v, badge) {
  const q = "?v=" + v, where = `${dir}/index.html`, script = (PAGES.find((p) => p[0] === dir) || [])[1];
  const map = { imports: {} };
  for (const f of modules(root)) map.imports[`../../js/${f}`] = `../../js/${f}${q}`;
  page = withMap(page, map, where);
  const extra = (PAGE_EXTRA[dir] || []).map((a) => [a, a.replace(/"$/, q + '"')]);
  for (const [from, to] of [[BADGE, `<span id="buildSha">${badge}</span>`], [`src="${script}"`, `src="${script}${q}"`], ...extra]) {
    page = swapOnce(page, from, to, where);
  }
  return page;
}

// The fonts styles.css loads (url("fonts/…")), stamped the same way at deploy, so the service
// worker can keep them cache-first like the rest of the game.
const FONT_URL = /url\("(fonts\/[^"?]+)"\)/g;
export function cssFonts(css) { return [...css.matchAll(FONT_URL)].map((m) => m[1]); }
export function stampCss(css, v) {
  if (!cssFonts(css).length) throw new Error("stamp: styles.css loads no fonts/ files");
  return css.replace(FONT_URL, (all, f) => `url("${f}?v=${v}")`);
}

// The game's shell for offline play: every file index.html loads, as the stamped page asks for it
// ("./" is the page itself). The service worker (sw.js) precaches these for each deployed version.
export function shellFiles(root, v) {
  const q = "?v=" + v, files = ["./"];
  for (const attr of STAMPED) files.push(attr.match(/"([^"]+)"/)[1] + q);
  for (const f of modules(root)) files.push(`js/${f}${q}`);
  const manifest = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
  for (const i of manifest.icons) files.push(i.src + q);
  for (const f of cssFonts(readFileSync(join(root, "styles.css"), "utf8"))) files.push(f + q);
  return [...new Set(files)];
}

// sw.js with the deployed version and its shell filled in (the source reads "dev" and an empty
// list: the dev server serves it as it is, and the worker then works in dev mode).
export function stampWorker(src, root, v) {
  src = swapOnce(src, 'var VERSION = "dev";', `var VERSION = ${JSON.stringify(v)};`, "sw.js");
  return swapOnce(src, "var SHELL = [];", `var SHELL = ${JSON.stringify(shellFiles(root, v))};`, "sw.js");
}
