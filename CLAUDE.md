# Working on Lantern Clash

Static browser game. Published by GitHub Pages from `main` through `.github/workflows/deploy.yml`. See README.md for which file holds what.

## Rules
- Files in `src/game/` are joined in name order inside one block, so they share one scope. Do not add `import` or `export`, and do not declare the same name twice. `80-boot.js` stays last.
- Edit `src/` and `public/`, never `dist/`. `dist/` is made by the build and is not committed.
- Keep the game free of outside requests, accounts and services. The test fails on any request to another site.
- Use relative paths only. The site lives in a subfolder (`/<repository>/`).
- Saves must keep loading. Storage keys are `lanternclash.v1` and `lanternclash.custom.v1`; new fields need a default in `load()` or `cleanC()`. Do not reorder the built-in fighters: saves refer to them by position.
- Fighters are original. Do not add characters, names or logos from other games, shows or comics.
- Run `npm test` before pushing. For anything visual, also look at it at 568x320, 844x390 and 390x844.

## Good to know
- Custom fighters have `look` (appearance, `57-fighter-parts.js`) and `moves` (combat, `60-creator.js`). Keep them separate. All use the same hitbox.
- Do not paste or filter a player's photo onto a fighter. Photos only choose parts and colors.
- `public/vision/` is left out of the offline precache on purpose (see `src/sw.js`).
- The view is always 360 units tall. `VW` is its width, `HM`/`TM`/`BM` are notch margins, and `TL` means touch controls in landscape.
- `W` is the low-resolution fight canvas, `G` the full canvas for menus and the HUD.
- Logic runs at 60 steps a second in `tick2()`. Fighter `hp`, `st` (state) and `mv` (current move) drive everything.
- `window.LC` is a small test hook: `LC.tick()`, `LC.set(mode, teamA, teamB, stage)`, `LC.hp(side, value)`.
- Names ending in 2 (`fight2`, `hurt2`) are the only versions. There is no first one.
