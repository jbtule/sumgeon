// The Parenthesis Pyramid's wall (DESIGN.md §4.7): sandstone blocks in staggered courses, a few
// carved with math glyphs as hieroglyphs ((), ^, ², !, ×), and a faint band of teal paint on every
// other course, torchlit from above (a lighter top edge, a darker foot). Toned down to stay calm
// behind a fight: dark sand, the glyphs faint, teal never bright enough to read as a button.
// node design/walls/pyramid.mjs [full] [out.svg]: writes --wall-pyramid into styles.css ("full"
// draws the glyphs and paint brighter, to compare).
import { readFileSync, writeFileSync } from "node:fs";

const FULL = process.argv[2] === "full";
const W = 128, H = 96, ROW = 32, BLOCK = 64;
const SAND = "#3e2f1e", SAND2 = "#463522", SAND3 = "#392b1b", MORTAR = "#22180e";
const GLYPH = FULL ? "#e8cf9a" : "#a58a5c", GLYPH_A = FULL ? 0.8 : 0.32, TEAL = "#1f9e95", TEAL_A = FULL ? 0.45 : 0.16;
const out = [`<rect width='${W}' height='${H}' fill='${MORTAR}'/>`];
const block = (x, y, w, h, fill) => {
  out.push(`<rect x='${x + 1.5}' y='${y + 1.5}' width='${w - 3}' height='${h - 3}' rx='1.5' fill='${fill}'/>`);
  out.push(`<rect x='${x + 1.5}' y='${y + 1.5}' width='${w - 3}' height='2' fill='#ffd9a0' opacity='.07'/>`);
  out.push(`<rect x='${x + 1.5}' y='${y + h - 3.5}' width='${w - 3}' height='2' fill='#000' opacity='.2'/>`);
};
// Three courses, each offset by half a block from the one above (wrapping round the tile's edges).
const COURSES = [[0, SAND, SAND2], [-BLOCK / 2, SAND2, SAND3], [0, SAND3, SAND]];
COURSES.forEach(([off, a, b], r) => { for (let k = -1; k < 3; k++) block(off + k * BLOCK, r * ROW, BLOCK, ROW, k % 2 ? b : a); });
// A thin band of teal paint along the top of the middle course, as on a painted tomb wall.
out.push(`<rect x='0' y='${ROW + 3}' width='${W}' height='2.5' fill='${TEAL}' opacity='${TEAL_A}'/>`);
// Carved glyphs: a dark groove under a light edge, two on the tile so the pattern doesn't stripe.
const carve = (d) => { out.push(`<path d='${d}' stroke='#000' stroke-width='2.6' fill='none' stroke-linecap='round' stroke-linejoin='round' opacity='${GLYPH_A}' transform='translate(.7 .9)'/>`); out.push(`<path d='${d}' stroke='${GLYPH}' stroke-width='1.3' fill='none' stroke-linecap='round' stroke-linejoin='round' opacity='${GLYPH_A}'/>`); };
// ( ) on the first course's first block, ^ and ² on the second course's, ! and × on the third's.
carve(`M27 9 Q21 16 27 23 M37 9 Q43 16 37 23`);
carve(`M${BLOCK + 22} ${ROW + 21} L${BLOCK + 28} ${ROW + 12} L${BLOCK + 34} ${ROW + 21} M${BLOCK + 40} ${ROW + 13} Q${BLOCK + 40} ${ROW + 10} ${BLOCK + 43} ${ROW + 10} Q${BLOCK + 46} ${ROW + 10} ${BLOCK + 45} ${ROW + 13} L${BLOCK + 40} ${ROW + 17} H${BLOCK + 46}`);
carve(`M${BLOCK / 2 + 14} ${2 * ROW + 9} V${2 * ROW + 19} M${BLOCK / 2 + 14} ${2 * ROW + 23} V${2 * ROW + 23.5} M${BLOCK / 2 + 30} ${2 * ROW + 10} L${BLOCK / 2 + 40} ${2 * ROW + 22} M${BLOCK / 2 + 40} ${2 * ROW + 10} L${BLOCK / 2 + 30} ${2 * ROW + 22}`);

const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>${out.join("")}</svg>`;
if (process.argv[3]) writeFileSync(process.argv[3], svg + "\n");
const url = `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23")}")`;
const css = new URL("../../styles.css", import.meta.url);
const was = readFileSync(css, "utf8"), now = was.replace(/--wall-pyramid:url\("[^"]*"\)/, () => `--wall-pyramid:${url}`);
if (now === was) console.log("styles.css already has this wall"); else { writeFileSync(css, now); console.log("wrote --wall-pyramid into styles.css"); }
