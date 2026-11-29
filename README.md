# Sumgeon

A math-practice dungeon crawler: the answer to each problem is your attack. See `DESIGN.md`
for where it's going.

To run it locally, serve the folder with any static server, e.g. `python3 -m http.server 8791`,
then open http://localhost:8791. `npm run check` runs the tests (no install needed).

Will be live at https://tools.tuley.name/sumgeon/.

## License

Copyright © 2026 James Tuley. Licensed under the
[PolyForm Noncommercial License 1.0.0](LICENSE.md): free to use, change and share for
any noncommercial purpose, including personal use, families, schools and other
educational or charitable organizations. Commercial use needs separate permission.

This covers the code and the monster and hero art. Third-party parts keep their own
licenses:

- [Bungee](https://fonts.google.com/specimen/Bungee) and
  [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License 1.1), from Google
  Fonts, served with the game for offline play (`fonts/`, with their license texts,
  `fonts/Bungee-OFL.txt` and `fonts/Nunito-OFL.txt`).
- The coin portraits in `js/coins.js` (Washington, Roosevelt, Jefferson, Lincoln) are traced
  from photos of US Mint coins on Wikimedia Commons, which are in the public domain as works of
  the US government: "2006 Quarter Proof.png", "Dime Obverse 13.png",
  "Jefferson-Nickel-Unc-Obv.jpg" and "US One Cent Obv.png". The coin backs are drawn for the
  game.
- The dollar bills in `js/dollars.js` (the prototype page so far) reuse two of those traces,
  Washington (the quarter's) on the $1 and Lincoln (the penny's) on the $5. Hamilton ($10) and
  Jackson ($20) are traced from the Bureau of Engraving and Printing's engraved portraits on
  Wikimedia Commons, in the public domain as works of the US government: "HAMILTON,
  Alexander-Treasury (BEP engraved portrait) (cropped).jpg" and "JACKSON, Andrew-President (BEP
  engraved portrait).jpg" (`design/bills/` has how). The bills are drawn for the game, stylized to stay within the US rules
  on illustrations of currency: the front only, one green tint, far under real size, and no
  lettering but the numerals.
- [qrcode](https://github.com/soldair/node-qrcode) 1.5.4 (MIT), with its dependency
  [dijkstrajs](https://github.com/tcort/dijkstrajs) 1.0.3 (MIT), draws the code that links a player to
  another device (and the start screen's code for sharing the game's address), and [jsQR](https://github.com/cozmo/jsQR) 1.4.0 (Apache License 2.0) reads it
  with the camera. They're served with the game from `vendor/`, with their license texts.
- The recorded voice is made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
  (Apache License 2.0), voice `af_heart`. The heroes' quips use a second voice from the same
  model, `af_bella` (same license).

Settings → About in the game repeats these credits.
