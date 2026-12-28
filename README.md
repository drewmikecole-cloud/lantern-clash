# Lantern Clash

A pixel-art arcade tag-team fighting game that runs in any modern browser, on phones, tablets and computers. Plain HTML, CSS and JavaScript, with no framework, server or outside services.

## Change the game

Every push to `main` is built, tested and published to the same address by `.github/workflows/deploy.yml`. If a test fails, the live site stays as it was.

| To change | Edit |
| --- | --- |
| Fighter stats, poses, standard moves | `src/game/10-fighters.js` |
| Fighter outfits, hair and faces | `src/game/45-sprites.js` |
| Pixel finish: grid, palettes, outlines, dither | `src/game/29-pixel.js` |
| Auras, beams, projectiles | `src/game/50-effects.js` |
| Arenas | `src/game/55-stages.js`, `55-z-maps.js` |
| Fighting rules | `src/game/30-fight.js` |
| Computer opponent | `src/game/35-cpu.js` |
| Controls | `src/game/20-input.js` |
| Custom fighter powers, weapons, shields, fighting styles | `src/game/60-creator.js` |
| Magic schools, spells and their effects | `src/game/59-magic.js` |
| Energy ring types and constructs | `src/game/59-rings.js` |
| Elemental powers | `src/game/59-z-elements.js` |
| Movement powers (air and double-tap) | `src/game/59-z-movement.js` |
| Gadgets, weapon materials, shapes and finishers | `src/game/59-z-weapons.js` |
| The wand and the Wizard class | `src/game/59-zzzzzz-zzzwand.js` |
| Superhuman powers and transformations | `src/game/59-zz-superhuman.js` |
| Earth hurl and deep-sea supers, sonar and bat auras | `src/game/59-zz-supers.js` |
| Cinematic supers | `src/game/59-zzz-cinema.js` |
| Custom fighter faces, hair, clothes and colors | `src/game/57-fighter-parts.js` |
| Turning a photo into a fighter | `src/game/62-photo.js` |
| The fighter creator screen | `src/game/65-creator-screen.js` |
| Health bars, lettering, buttons | `src/game/70-interface.js` |
| Menus and screens | `src/game/75-screens.js` |

## Run it on your own computer

Needs [Node.js](https://nodejs.org) 20.12 or newer.

- `npm run dev`: play at http://localhost:8000, rebuilds as you edit
- `npm install`, then `npx playwright install chromium` once, then `npm test`: run the automatic check
- `npm run build`: write the finished site to `dist/`

## Photo to fighter

A photo is measured on the player's device (face shape, hair, colors, clothes), and the game picks and colors matching parts from its own art. It is image analysis plus part assembly, not AI image generation. No server, account, API key or fee is involved, and the photo is never uploaded or saved.

The measuring uses MediaPipe files in `public/vision/` (about 20 MB). A device downloads them the first time someone uses a photo, then keeps them. See `public/vision/NOTICE.txt` for the license and why the version is pinned.

It gives a starting point, and every part can be changed afterwards. It does not detect tattoos, scars, jewelry or other fine details, and it can get hairstyle or clothing wrong.

## Saves

Progress, settings and custom fighters are kept in each player's browser.

Fonts: Press Start 2P and Jersey 10. Their licenses are in `public/fonts`.
