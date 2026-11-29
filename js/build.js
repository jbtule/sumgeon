// The version a page shows before it's deployed. scripts/stamp.mjs replaces it with the short sha
// on deploy; locally (the dev server, a static server) it stays this stand-in, seven characters
// like a real short sha, so anything that shows the version (the foot of the start screen, the
// pause card, the door's totem) looks as it will. The one place it's written down: the pages'
// badges, the stamping, the check and app.js's "not deployed" tests all use it.
export const DEV_SHA = "devsha2";
