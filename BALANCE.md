# Balance

All tuning lives in `src/game/58-balance.js` (supers, powers, classes, the worn-out rule) and the `WEAPONS` row in `60-creator.js`.
`src/game/35-cpu.js` holds how each class plays (`CPUWAY`).

Method: 22 fixed move sets, each playing every other in computer-against-computer matches (924 matches per run), health and style equal.
Win rates, first run then last:

| Set | Before | After | | Set | Before | After |
|---|---|---|---|---|---|---|
| Illusionist | 87 | 70 | | Prowler | 49 | 42 |
| Basic beams | 80 | 53 | | Swords (class) | 42 | 48 |
| Symbiote | 80 | 61 | | Berserker | 42 | 47 |
| Shields | 66 | 53 | | Rings | 38 | 44 |
| Metal | 66 | 59 | | Stretch | 38 | 47 |
| Gadgets | 66 | 67 | | Archer | 34 | 33 |
| Mind force | 60 | 47 | | Mixed elements (basic) | 31 | 33 |
| Gauntlet | 60 | 54 | | Hammer, 3 powers | 28 | 32 |
| Magic | 58 | 69 | | Fire | 28 | 47 |
| Brute | 53 | 51 | | Sword, 4 powers | 19 | 34 |
| Tentacle host | 50 | 61 | | Speedster | 12 | 36 |

Expect about 6 points of noise. Much of what is left is how the computer plays: with identical playing styles the illusionist is average.
Supers: 121 to 296 damage before, 159 to 234 after.

The Wizard (wand class) was added later and checked separately: about 64% over 107 matches against nine other classes, after its wand bolts and spells were turned down from 68%.
