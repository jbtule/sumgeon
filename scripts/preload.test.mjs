// The module preloads (CLAUDE.md "Publishing"): the stamped page preloads exactly the modules the
// game imports statically from js/app.js, each at the address the browser asks for, so a first
// visit fetches them all at once (no import waterfall) and nothing twice.
// The list stamping.mjs makes (moduleGraph, a quick scan of the import lines) is checked against
// Node's own ES module loader, which links the whole static graph before running any of it: app.js
// then throws (no DOM), but every module it imports has been resolved by then.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, relative } from "node:path";
import { moduleGraph, stampGame, shellFiles, PRELOAD_MARK } from "./stamping.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const v = "abc1234", q = "?v=" + v;

// What Node's loader loads for js/app.js (lazy import()s never run: app.js stops at its first line).
const loaded = new Set();
const hooks = registerHooks({
  load(url, context, next) {
    if (url.startsWith("file:")) loaded.add(relative(root, fileURLToPath(url)).replace(/\\/g, "/"));
    return next(url, context);
  },
});
try { await import(pathToFileURL(join(root, "js", "app.js")).href + "?graph"); } catch (e) { /* no DOM in Node */ }
hooks.deregister();
loaded.delete("js/app.js?graph");
loaded.add("js/app.js");

const graph = moduleGraph(root);
assert.equal(graph[0], "js/app.js");
assert.equal(new Set(graph).size, graph.length, "no module twice");
assert.deepEqual([...graph].sort(), [...loaded].sort(), "moduleGraph is app.js's static import graph, as Node loads it");
for (const lazy of ["js/scan.js", "vendor/qrcode-1.5.4.js", "vendor/jsqr-1.4.0.js"]) assert.ok(!graph.includes(lazy), `${lazy} stays lazy`);

// The stamped page: a preload for each, none missing or extra, each stamped, in the head after the
// import map (a module fetch before the map would void it), and the page's other references to
// those modules (the script, the map) at the very same addresses.
const src = readFileSync(join(root, "index.html"), "utf8");
assert.equal(src.split(PRELOAD_MARK).length, 2, "index.html marks where the preloads go, once");
const page = stampGame(src, root, v, v);
const head = page.slice(0, page.indexOf("</head>"));
const hrefs = [...page.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]);
assert.equal(hrefs.length, [...head.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].length, "every preload is in the head");
assert.ok(head.indexOf("modulepreload") > head.indexOf('<script type="importmap">'), "the preloads come after the import map");
assert.deepEqual(hrefs, graph.map((f) => f + q), "exactly the graph, each stamped");
const map = JSON.parse(page.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
for (const f of graph) assert.equal(map["./" + f], "./" + f + q, `${f}: the import map asks for the preloaded address`);
assert.ok(page.includes(`src="js/app.js${q}"`), "the page's script is the preloaded app.js");
// The splash counts the preloads (index.html), and the worker's shell holds every one.
const shell = shellFiles(root, v);
for (const h of hrefs) assert.ok(shell.includes(h), `${h} is in the offline shell`);
// The unstamped source has none (a plain static server still works, with no progress to count).
assert.ok(!/<link rel="modulepreload"/.test(src));

console.log(`✓ preload: ${graph.length} modules preloaded, matching the static import graph`);
