# Merge Kingdom

[Play Merge Kingdom](https://kingsman112.github.io/merge-kingdom/)

Turn a meadow into a Sky Palace in this single-player pixel-art game. Drag matching tiles together, or tap one and then the other. For a quick first quest on a fresh board, merge the two cottages to build a windmill.

## Play offline

Download the repository ZIP, unzip it, and open `index.html` in a modern browser. Everything the game needs is in that file. If your browser restricts local files, run `python3 -m http.server 8000` in the extracted directory and open `http://localhost:8000/`.

Progress, sound and effects preferences are saved in the current browser when storage is available. Saves are local to the browser and site. The original game's valid saves keep their board positions, tier numbers, coins and move count. Some tier names and artwork have changed. Undo remembers the last 32 actions for the current session, including reset.

## Controls and progression

- Tap an empty plot to plant one seed. **Plant Seeds** fills up to three plots for free. Most seeds grow into sprouts. Occasionally you get a bush or oak.
- Move a tile onto an empty plot to rearrange the board. Any matching pair can merge. Each planting, relocation or merge costs one move. A full board always has a matching pair.
- Each merge pays coins and XP. Every 100 XP adds a level and 20 coins. Merge the requested tile to complete the Royal Quest. Use the coin counter to shop. Purchases do not complete quests.
- The **Journal** shows the nine tiers, a daily challenge that resets at midnight UTC, and scenery unlocked by discovering a Windmill or Keep.
- Build a Sky Palace to win. Keep playing or start again. Two palaces merge into one to free a plot, and quests repeat.
- Keyboard controls include arrow keys and Enter or Space on the board. P plants, Z undoes, M toggles sound, J opens the Journal, ? opens help and Escape cancels a drag, selection or dialog.

## Develop and verify

Use Node.js 24 and npm in the repository root. The shipped game has no runtime dependencies.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run check:browser
```

Alternatively, set `CHROMIUM_PATH` to a local Chromium executable for the browser test. The test serves the generated file on loopback by default. Set `GAME_URL` to test a published build in an isolated browser context.

- `src/game.ts` handles rules, rewards, validation and migration. Randomness and the date are injectable for deterministic tests.
- `src/app.ts`, `input.ts` and `dialogs.ts` connect state to accessible HTML buttons, pointer capture, keyboard controls and modal views.
- `src/pixel.ts`, `world.ts`, `tiles.ts` and `icons.ts` draw original pixel art on small canvases. The background redraws only when the scene or dimensions change. `effects.ts` generates sounds and short animations.
- `art/font.mjs` creates a bitmap-style font. `build.mjs` embeds it with CSS and compiled TypeScript in `index.html`. Edit the source and rebuild before committing.
- GitHub Pages serves the root of `main`. The verification workflow tests the game and checks that a rebuild reproduces the committed HTML.

## QA log

1. The original board ran out of tiles before the final discovery. Added free planting and tested a full win even when every seed yields only a sprout.
2. Inspected desktop, tablet and phone renders. Reworked the short landscape layout, grounded the castle on its hillside and added shadows to tile art.
3. Quest notifications covered the hint. Both now share one area. Adjusted the move counter, added click feedback and replaced a board-wide blur with static shadows.
4. Tested a full playthrough, storage denial, reload, cancel, shop, reset, undo, rewards and 17 viewport sizes in Chromium. Unit tests cover legacy and malformed saves, full boards, invalid moves and UTC rollover.
