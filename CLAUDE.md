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
- Creator options are tables. Look parts: `PARTS`/`RANGES`/`COLORS` (`57-fighter-parts.js`, extended in `57-z-styles.js` and drawn in `57-z-wear.js`). Finishes: `MATERIALS`, `PATTERNS`, `SLOTS2`. Emblems: `EMSHAPES`, `EMSPOTS`. Animation and power looks: `57-z-motion.js`. Tabs: `64-creator-kit.js`. Add a row and its drawing; saving, validation, thumbnails and the smoke test pick it up.
- The first row of each `PARTS` list is not always the default; defaults live in `BASELOOK`, `MORELOOK` and `NEWMOVES`.
- Glows drawn while a fighter is painted (`bloom`) are queued and added after the outline.
- `node scripts/build.mjs` joins `src/game/*.js` in name order into one scope: no two files may use the same top-level name.
- Do not paste or filter a player's photo onto a fighter. Photos only choose parts and colors.
- `public/vision/` is left out of the offline precache on purpose (see `src/sw.js`).
- The view is always 360 units tall. `VW` is its width, `HM`/`TM`/`BM` are notch margins, and `TL` means touch controls in landscape.
- `W` is the low-resolution fight canvas, `G` the full canvas for menus and the HUD.
- Logic runs at 60 steps a second in `tick2()`. Fighter `hp`, `st` (state) and `mv` (current move) drive everything.
- `window.LC` is a small test hook: `LC.tick()`, `LC.set(mode, teamA, teamB, stage)`, `LC.hp(side, value)`.
- Names ending in 2 (`fight2`, `hurt2`) are the only versions. There is no first one.

## Pixel art rules

- The whole game is drawn on one grid, `PX` (.75) art pixels per game unit, and finished in `29-pixel.js`. Never draw at another pixel size, and never turn image smoothing on for the final picture.
- `W` is the world, or its effects layer between `fxBegin()` and `fxEnd()`. `G` is the interface layer. `pixelate` finishes a layer: 12-bit color, hard edges, light in four dithered strengths. Lettering goes through `later()` so it stays sharp and lands on top.
- Fighters and animals go through `toSprite`: a per-fighter palette, one outline, one light from the upper left. Draw them with `figure2` or `beastDraw`; a bigger figure gets more detail, not bigger pixels.
- Bodies move by held key frames (`pose2`), not by easing between poses.
- `over()` draws parts that sit in front of the body and gives them a cast shadow.

Map previews: after adding or changing an arena, run `node scripts/thumbs.mjs` to redraw `public/maps.webp`.
- Damage tuning lives in src/game/58-balance.js; read BALANCE.md before changing it. Touch buttons, keys and pad actions share the letters in B (20-input.js).
