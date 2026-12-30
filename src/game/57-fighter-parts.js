// Custom fighter art: independent, recolorable parts on the same skeleton as the roster.
// Everything here is drawn with the roster's own tools (tube, lock, orb3, pg), so outline,
// three-tone shading, light from the upper left and pixel size match the built-in fighters.
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join(""); };
// Every part the creator offers: [saved value, label]
const PARTS = {
  shape: [["oval", "Oval"], ["round", "Round"], ["square", "Square"], ["heart", "Heart"], ["long", "Long"]],
  hair: [["bald", "Bald"], ["buzz", "Buzz cut"], ["receding", "Receding"], ["short", "Short"], ["side", "Side part"], ["slick", "Slicked back"], ["quiff", "Quiff"], ["messy", "Messy"], ["spiky", "Spiky"], ["curly", "Curly"], ["afro", "Afro"], ["undercut", "Undercut"], ["mohawk", "Mohawk"], ["bob", "Bob"], ["shoulder", "Shoulder length"], ["long", "Long straight"], ["wavy", "Long wavy"], ["ponytail", "Ponytail"], ["bun", "Bun"], ["braids", "Braids"], ["locs", "Locs"], ["mullet", "Burst fade mullet"], ["crop", "Textured crop fade"], ["swept", "Swept, silver sides"], ["tousled", "Tousled fringe"], ["curtains", "Curtains"], ["pomp", "Pompadour"], ["flattop", "Flat top"], ["curltop", "Curly top fade"], ["wolf", "Wolf cut"], ["sweep", "Long side sweep"], ["pixie", "Pixie"], ["bangs", "Long with bangs"], ["manbun", "Man bun"], ["cornrows", "Cornrows"], ["highpony", "High ponytail"], ["pigtails", "Pigtails"], ["spacebuns", "Space buns"]],
  brows: [["angry", "Fierce"], ["flat", "Straight"], ["arched", "Arched"], ["thick", "Thick"], ["none", "None"]],
  eyes: [["sharp", "Sharp"], ["round", "Round"], ["narrow", "Narrow"], ["wide", "Wide"], ["sleepy", "Heavy lid"], ["lash", "Long lashes"]],
  nose: [["small", "Small"], ["straight", "Straight"], ["broad", "Broad"], ["pointed", "Pointed"], ["hooked", "Hooked"]],
  mouth: [["neutral", "Neutral"], ["smile", "Smile"], ["grin", "Grin"], ["frown", "Frown"], ["full", "Full lips"], ["smirk", "Smirk"], ["wide", "Huge grin"], ["maw", "Monster jaws"]],
  beard: [["none", "None"], ["stubble", "Stubble"], ["moustache", "Mustache"], ["thick", "Thick mustache"], ["goatee", "Goatee"], ["short", "Short beard"], ["full", "Full beard"], ["long", "Long beard"], ["burns", "Sideburns"]],
  marks: [["none", "None"], ["freckles", "Freckles"], ["mole", "Beauty mark"], ["scar", "Scar"], ["paint", "War paint"], ["cracked", "Cracked dark eyes"], ["brand", "Carved forehead mark"], ["claws", "Claw slashes"], ["gash", "Slash over one eye"], ["stitch", "Stitched scars"], ["burn", "Burn scars"], ["veins", "Glowing veins"], ["battle", "Battle worn"]],
  glasses: [["none", "None"], ["round", "Round"], ["square", "Square"], ["shades", "Sunglasses"], ["domino", "Hero mask"], ["visor", "Visor"]],
  hat: [["none", "None"], ["band", "Headband"], ["cap", "Cap"], ["beanie", "Beanie"], ["hood", "Hood"], ["phones", "Headphones"], ["crown", "Crown"], ["horns", "Horns"], ["halo", "Halo"], ["cowl", "Cowl"], ["eared", "Eared cowl"], ["horned", "Horned cowl"], ["warhelm", "War helm"], ["helm", "Full helmet"], ["mask", "Blank mask"], ["open", "Open-face cowl"], ["finmask", "Finned cowl"], ["winged", "Winged helmet"], ["army", "Army helmet + goggles"], ["knight", "Knight great helm"], ["spartan", "Crested war helm"], ["samurai", "Samurai helmet"], ["viking", "Viking helmet"], ["space", "Space bubble"], ["biker", "Racing helmet"], ["merc", "Stitched merc mask"]],
  decal: [["none", "None"], ["star", "Star"], ["circle", "Circle"], ["ring", "Ring"], ["spider", "Spider"], ["crest", "Sunburst hero crest"], ["if", "Letters IF"], ["bolt", "Bolt"], ["cross", "Cross"], ["diamond", "Diamond"], ["heart", "Heart"], ["triangle", "Triangle"], ["moon", "Moon"], ["flame", "Flame"], ["skull", "Skull"], ["wings", "Wings"], ["paw", "Paw"], ["radiation", "Hazard symbol"], ["nova", "Nova star"]],
  dspot: [["chest", "Middle of chest"], ["pocket", "One side of chest"], ["shoulders", "Shoulders"], ["belt", "Belt"], ["knees", "Knees"], ["all", "All over"]],
  ears: [["none", "None"], ["stud", "Studs"], ["hoop", "Hoops"]],
  neck: [["none", "None"], ["scarf", "Scarf"], ["chain", "Chain"], ["medal", "Medal"]],
  build: [["slim", "Slim"], ["athletic", "Athletic"], ["strong", "Strong"], ["heavy", "Heavy"]],
  torso: [["tee", "T-shirt"], ["shirt", "Button shirt"], ["polo", "Polo"], ["stripe", "Striped top"], ["hoodie", "Hoodie"], ["jacket", "Open jacket"], ["suit", "Suit and tie"], ["dress", "Dress"], ["robe", "Fighter robe"], ["hero", "Hero suit"], ["astro", "Space leotard"], ["tank", "Tank top"], ["turtle", "Turtleneck"], ["plaid", "Plaid shirt"]],
  coat: [["none", "None"], ["duster", "Duster"], ["trench", "Trench coat"], ["biker", "Leather jacket"], ["bomber", "Bomber"], ["blazer", "Blazer"], ["vest", "Vest"], ["fur", "Fur-collar coat"]],
  sleeves: [["none", "Sleeveless"], ["short", "Short"], ["long", "Long"]],
  hands: [["bare", "Bare"], ["gloves", "Gloves"], ["wraps", "Hand wraps"], ["gaunt", "Gauntlets"], ["long", "Long gloves"]],
  legs: [["trousers", "Trousers"], ["jeans", "Jeans"], ["cargo", "Cargo pants"], ["shorts", "Shorts"], ["fitted", "Leggings"], ["skirt", "Skirt"], ["thigh", "Thigh boots"]],
  feet: [["sneakers", "Sneakers"], ["boots", "Boots"], ["heavy", "Armored boots"], ["dress", "Dress shoes"]],
  belt: [["none", "None"], ["belt", "Belt"], ["sash", "Sash"], ["champion", "Gold champion belt"]],
  armor: [["none", "None"], ["pads", "Shoulders"], ["chest", "Chest plate"], ["knees", "Knees"], ["full", "Full set"], ["tactical", "Tactical vest"], ["harness", "Harness"], ["scale", "Scale mail"], ["lamellar", "Samurai plates"], ["spiked", "Spiked shoulders"]],
  back: [["none", "None"], ["cape", "Cape"], ["wings", "Wings"], ["jetpack", "Jetpack"]]
};
PARTS.blogo = PARTS.decal;
const COLORS = { skin: "Skin", hair: "Hair", brow: "Eyebrows", eye: "Iris", eye2: "Eye white", lips: "Mouth", teeth: "Teeth", tongue: "Tongue", beard: "Facial hair", glasses: "Glasses", lens: "Visor lens", hat: "Headwear", hat2: "Headwear trim", bubble: "Bubble glass", mark: "Scars and marks", mark2: "Mark glow", rim: "Mask eye rims", decal: "Decal", blogo: "Belt logo", ears: "Earrings", top: "Top", top2: "Top detail", sleeve: "Sleeves", hands: "Hand wear", pants: "Pants", shoes: "Shoes", belt: "Belt", armor: "Armor", neck: "Neckwear", back: "Back", back2: "Cape lining", coat: "Coat", coat2: "Coat trim" };
const RANGES = { bubz: [0, 1, "Glass tint"], jaw: [0, 1, "Jaw width"], len: [-1, 1, "Face length"], head: [.9, 1.15, "Head size"], tall: [.92, 1.08, "Height"], shoulders: [.85, 1.2, "Shoulders"], leg: [.92, 1.08, "Leg length"], dsize: [.4, 1.8, "Logo size"] };
const SHAPES = { oval: [.5, .2], round: [.68, -.8], square: [1, .1], heart: [.12, .3], long: [.42, 1] };
const NEWLOOK = () => { const n = BASELOOK(); return { ...n, ...MORELOOK(), col: { ...n.col, ...MORECOL, burn: "#ff6a1a", smoke: "#7fe0a0", bubble: "#6a5aff" } }; };
const BASELOOK = () => ({ blogo: "none", decal: "none", dspot: "chest", dsize: 1, shape: "oval", hair: "short", brows: "angry", eyes: "sharp", nose: "straight", mouth: "neutral", beard: "none", marks: "none", glasses: "none", hat: "none", ears: "none", neck: "none", build: "athletic", torso: "jacket", sleeves: "long", hands: "gloves", legs: "trousers", feet: "boots", belt: "belt", armor: "none", back: "none", coat: "none", jaw: .5, len: .2, head: 1, tall: 1, shoulders: 1, leg: 1,
  col: { skin: "#c98a5e", hair: "#3a2418", brow: "#2a1810", eye: "#7a4a24", eye2: "#ffffff", lips: "#8a4038", teeth: "#fff4dc", tongue: "#d02a40", beard: "#3a2418", glasses: "#1c1c28", lens: "#ff2a2a", hat: "#c4382f", hat2: "#e8e4d8", mark: "#171017", mark2: "#e02a8a", rim: "#0c0a10", decal: "#ffd23a", blogo: "#8a1c10", ears: "#ffd24a", top: "#28508a", top2: "#e8e4d8", sleeve: "#28508a", hands: "#c4382f", pants: "#2a2f48", shoes: "#c4382f", belt: "#ffc83a", armor: "#9aa8bc", neck: "#c4382f", back: "#c4382f", back2: "#ffc83a", coat: "#6a4428", coat2: "#c8a060" } });

// ----- Hair: h.back is drawn behind the head, h.front over it. Head space: neck at 0,0, face looks right -----
const skull = (g, c, up = 0, fr = -18) => { pg(g, [-8, -6, -12, -11, -13, -21, -9.5, -28 - up, -1, -31 - up, 7, -30.4 - up, 13, -26 - up * .6, 15.4, -19, 13.4, fr, 9, -21.6, 1, -22, -4, -20, -5.6, -14, -6, -8], c); pg(g, [-10.6, -21, -7.6, -27 - up, -.6, -29.4 - up, 4, -28 - up, -4, -24.4, -8, -19], shade2(c, .34), 0); pg(g, [-11.6, -12, -7, -15, -6, -8, -8, -7], shade2(c, -.4), 0); };
const locks = (g, c, list) => { for (const v of list) lock(g, v[0], v[1], v[2], v[3], v[4], c, v[5] || 0); };
const puff = (g, c, list) => { for (const v of list) orb3(g, v[0], v[1], v[2], c); };
const HAIRDO = {
  bald: {},
  buzz: { front(g, c, t, w, skin) { const b = mixHex(c, skin, .3); pg(g, [-7, -9, -11, -12, -11.6, -21, -8, -27, 0, -29, 7, -28.4, 12, -24, 13.6, -18.6, 9, -21, 1, -21.6, -4.4, -19.6, -5.6, -13], b); pg(g, [-9.6, -21, -6.6, -25.6, 0, -27.4, 3, -26, -4, -23, -7.6, -18], shade2(b, .25), 0); } },
  receding: { front(g, c) { pg(g, [-7, -7, -11.6, -11, -12.6, -21, -8.6, -27, -2, -28.6, -5, -23, -5, -14, -6, -8], c); pg(g, [-10.6, -20, -7.4, -25.4, -5, -26, -7, -20, -8, -15], shade2(c, .34), 0); locks(g, c, [[-4, -27, 6, -28.6, 2.4, 2]]); } },
  short: { front(g, c) { skull(g, c, .5, -18); locks(g, c, [[-3, -27.6, 3, -18.6, 4.2], [4, -28.6, 9.6, -18.4, 4.2], [10, -27, 15.4, -17, 3.4], [-9, -24, -12.6, -13, 3.6]]); } },
  side: { front(g, c) { skull(g, c, 1.4, -17); locks(g, c, [[-9, -24, -12.4, -11, 3.8], [-5, -30, 16.6, -21, 6, -6], [-6, -28, 11, -19, 4.4, -4]]); } },
  slick: { front(g, c, t, w) { locks(g, c, [[-6, -22, -17 - w * .3, -8, 5.4, -3], [-4, -25, -18 - w * .4, -16, 5.4, -4]]); skull(g, c, 1, -20.6); g.strokeStyle = shade2(c, -.45); g.lineWidth = 1.5; for (const k of [0, 4, 8]) { g.beginPath(); g.moveTo(11 - k * .4, -22.4 - k * .7); g.quadraticCurveTo(0, -29.6 + k * .7, -11, -20 + k * .9); g.stroke(); } } },
  quiff: { front(g, c) { skull(g, c, 0, -18); locks(g, c, [[-9, -24, -12.4, -12, 3.6], [-6, -27, 3, -38, 6, -4], [0, -28, 12, -39, 6.6, -5], [7, -27, 19.6, -33, 5.6, -5]]); } },
  messy: { front(g, c, t) { const q = Math.sin(t * .1); locks(g, c, [[-9, -22, -19, -14 + q, 5, 3], [-8, -26, -18, -29 + q, 5, 3]]); skull(g, c, 1, -18); locks(g, c, [[-5, -29, -9, -37, 4.4], [2, -30, 6, -38 + q, 4.6, 2], [8, -28, 18, -32, 4.6, 2], [-3, -28, 1, -16, 4.4, 1], [4, -29, 7, -15.6, 4.4, -1], [10, -27, 16.6, -15, 4, 1]]); } },
  spiky: { back(g, c, t, w) { for (let i = 0; i < 6; i++) { const a = -3.35 + i * .37; lock(g, Math.cos(a) * 6, -17 + Math.sin(a) * 7, Math.cos(a) * (28 + i % 2 * 6) - w * .6, -17 + Math.sin(a) * (26 + i % 2 * 6), 5.6, c, 3); } }, front(g, c) { skull(g, c, 0, -18); locks(g, c, [[-9, -23, -12.6, -10, 4], [-3, -28, 1, -15.6, 4.4], [4, -29, 8, -15.6, 4.4], [10, -27, 16, -14, 3.8]]); } },
  curly: { back(g, c) { puff(g, c, [[-13, -13, 5.4], [-15, -20, 5.8], [-12, -27, 5.8], [-9, -8, 4.4]]); }, front(g, c) { skull(g, c, 0, -19); puff(g, c, [[-10, -29, 5], [-4, -33, 5.6], [3, -34, 5.6], [10, -31, 5.4], [14.6, -25, 4.6], [-9, -21, 4.6], [-3, -25, 4.8], [4, -26, 4.8], [10, -24, 4.4], [-9.6, -14, 3.6]]); } },
  afro: { back(g, c) { orb3(g, 0, -25, 23.5, c); for (let i = 0; i < 11; i++) { const a = 2.5 + i * .44; orb3(g, Math.cos(a) * 20, -25 + Math.sin(a) * 20, 6.4, c); } }, front(g, c) { puff(g, c, [[-10, -17, 5], [-8, -24, 5.6], [-1, -27, 5.8], [6, -27, 5.8], [12, -24, 5]]); } },
  undercut: { front(g, c, t, w, skin) { HAIRDO.buzz.front(g, c, t, w, skin); locks(g, c, [[-8, -26, 6, -35, 6, -3], [-6, -28, 17, -30, 6.6, -5], [0, -28, 18, -20, 6, -6]]); } },
  mohawk: { front(g, c, t, w, skin) { HAIRDO.buzz.front(g, mixHex(c, skin, .45), t, w, skin); for (let i = 0; i < 6; i++) lock(g, -11 + i * 4.6, -25 - Math.sin(i / 5 * 3.14) * 4, -19 + i * 5.4 - w * .5, -45 + Math.abs(i - 2.6) * 4, 5, c, 2); } },
  bob: { back(g, c, t, w) { pg(g, [4, -28, -9, -28, -16, -20, -18.6 - w * .15, -6, -16.6 - w * .2, 3, -8, 5.6, -2, 2, 0, -14], c); pg(g, [-9, -25, -14, -18, -16, -6, -13, -2, -11, -16], shade2(c, .34), 0); }, front(g, c) { skull(g, c, 1, -17.4); locks(g, c, [[-7, -24, -8.6, 3.4, 5, 2], [-3, -28, 1, -16.6, 4.6], [3, -29, 7, -16.4, 4.6], [9, -28, 14, -15.6, 4.4]]); } },
  shoulder: { back(g, c, t, w) { for (let i = 0; i < 4; i++) lock(g, -8 + i, -22 + i * 2, -21 + i * 5 - w * .5, 10 + i * 1.5 + Math.sin(t * .09 + i) * 1.6, 7, i % 2 ? shade22(c) : c, -4); }, front(g, c) { skull(g, c, 1, -18.6); locks(g, c, [[-7, -25, -9.6, 7, 5, 3], [2, -30, -4.4, -13, 4.6, 3], [2, -30, 15.6, -13, 5, -6]]); } },
  long: { back(g, c, t, w) { for (let i = 0; i < 5; i++) lock(g, -8 + i * .8, -22 + i * 2, -26 + i * 5 - w, 30 + i * 2 + Math.sin(t * .09 + i) * 3, 7, i % 2 ? shade22(c) : c, -6); }, front(g, c, t, w) { skull(g, c, 1, -18.6); locks(g, c, [[-7, -25, -11 - w * .2, 16, 5, 3], [2, -30, -4.6, -13, 4.6, 3], [2, -30, 15.6, -12, 5, -6]]); } },
  wavy: { back(g, c, t, w) { for (let i = 0; i < 5; i++) { const q = Math.sin(t * .09 + i) * 2.4, x = -13 + i * 2.4 - w * .4, d = i % 2 ? shade22(c) : c; lock(g, -7 + i, -21 + i * 2, x - 6, 8 + q, 7.4, d, -7); lock(g, x - 3, -2, x - 5 - w * .5, 27 + i + q, 6.6, d, i % 2 ? 7 : -7); } }, front(g, c, t) { skull(g, c, 1.6, -18.6); const q = Math.sin(t * .09); locks(g, c, [[-8, -25, -12, -5, 5.4, 5], [-10, -9, -9 + q, 13, 4.8, -5], [1, -31, -5, -13, 4.8, 4], [1, -31, 16.6, -14, 5.6, -7]]); } },
  ponytail: { back(g, c, t, w) { lock(g, -10, -25, -33 - w * 1.2, 4 + Math.sin(t * .11) * 4, 7.4, c, -11); lock(g, -10, -24, -26 - w, 14 + Math.sin(t * .11 + 1) * 4, 5.6, shade22(c), -9); }, front(g, c) { skull(g, c, .4, -20); locks(g, c, [[4, -28, 14.6, -15, 3.8, -4], [-6, -20, -8.6, -6, 2.8]]); orb3(g, -11, -25, 3.6, shade22(c)); } },
  bun: { back(g, c) { orb3(g, -8, -35, 8.4, c); }, front(g, c) { skull(g, c, .4, -20); locks(g, c, [[-6, -20, -8.6, -5, 2.6], [4, -28, 14, -16, 3.4, -4]]); } },
  braids: { back(g, c, t, w) { for (let i = 0; i < 6; i++) orb3(g, -13 - i * .8 - w * i * .12, -11 + i * 6.4, 4.6 - i * .3, i % 2 ? shade22(c) : c); }, front(g, c, t, w) { skull(g, c, .6, -19); locks(g, c, [[2, -30, -4, -15, 4, 3], [2, -30, 15, -15, 4.4, -5]]); for (let i = 0; i < 6; i++) orb3(g, -7.6 - w * i * .08, -11 + i * 5.6, 3.8 - i * .22, i % 2 ? shade22(c) : c); } },
  locs: { back(g, c, t, w) { for (let i = 0; i < 6; i++) lock(g, -9 + i * .6, -22 + i * 2, -25 + i * 4 - w * .8, 12 + (i % 3) * 5 + Math.sin(t * .1 + i) * 2.4, 3.8, i % 2 ? shade22(c) : c, -5); }, front(g, c, t, w) { skull(g, c, 1.6, -19); locks(g, c, [[-7, -24, -13 - w * .2, 8, 3.4, 3], [-5, -25, -8, 11, 3.4, 2], [-2, -29, -4, -10, 3.2, 1], [4, -30, 8, -16, 3.2, -1], [9, -28, 16, -11, 3.2, -2]]); } }
};
// Short sides: hair fading into skin, with an optional arc shaved round the ear
const fade = (g, c, skin, burst) => {
  pg(g, [-7, -7, -11.4, -12, -12.4, -21, -8.6, -27, 0, -29, 8, -28, 12.6, -23, 13.4, -19, 6, -21, -4, -19.6, -5.6, -13], mixHex(c, skin, .42), 0);
  if (burst) { for (const [r, k] of [[7.4, .62], [5.4, .85]]) { g.fillStyle = mixHex(c, skin, k); g.beginPath(); g.ellipse(-7.6, -10.6, r, r * 1.15, 0, -2.5, .7); g.lineTo(-7.6, -10.6); g.fill(); } pg(g, [-6, -13.6, -9.6, -14, -10.4, -10, -8, -6.6, -5.4, -8], skin, 1.2); }
};
// Hair on top only, so faded sides stay visible
const crown = (g, c, up = 0) => { pg(g, [-10.6, -21.6, -9.5, -28 - up, -1, -31 - up, 7, -30.4 - up, 13, -26 - up * .6, 15.4, -19, 13.4, -20, 9, -23, 1, -23.6, -5, -22], c); pg(g, [-8, -24, -6, -27.6 - up, 0, -29 - up, 4, -28 - up, -3, -25.6], shade2(c, .34), 0); };
const tail = (g, c, x, y, tx, ty, w, bend) => { lock(g, x, y, tx, ty, w, c, bend); lock(g, x, y + 1, lerp(x, tx, .75), lerp(y, ty, .9), w * .6, shade22(c), bend * .7); orb3(g, x, y, w * .45, shade22(c)); };
Object.assign(HAIRDO, {
  mullet: { back(g, c, t, w) { for (let i = 0; i < 5; i++) lock(g, -10 + i * .8, -20 + i * 2.4, -19 + i * 2.6 - w * .5, 3 + i * 2 + Math.sin(t * .1 + i) * 1.4, 4.6, i % 2 ? shade22(c) : c, -4); }, front(g, c, t, w, skin) { fade(g, c, skin, 1); locks(g, c, [[-10, -22, -15, -8, 3.6, 3], [-7, -27, 0, -33, 4.6, -2], [-2, -29, 7, -35, 4.8, -2], [3, -29, 13, -33, 4.6, -2], [8, -27, 17, -24, 4, -2], [-9, -24, -11, -31, 3.6]]); crown(g, c); locks(g, c, [[-2, -28, 8, -24, 2.6], [4, -29, 14, -22, 2.6]]); } },
  crop: { front(g, c, t, w, skin) { fade(g, c, skin); crown(g, c, .4); locks(g, c, [[-7, -26, -3, -35, 3.6], [-2, -28, 3, -37, 3.8], [3, -28, 9, -36, 3.8], [8, -27, 14, -32, 3.4], [-4, -25, 3, -20.6, 2.6], [2, -26, 9, -20.6, 2.6], [8, -25, 15, -19.6, 2.4]]); } },
  swept: { front(g, c) { skull(g, c, 1.6, -19); pg(g, [-10.4, -10, -12.6, -18, -10, -25, -5, -24, -5.6, -15], "#b8bcc8", 1); pg(g, [-10, -18, -8, -23, -6, -22, -8, -15], "#e4e8f0", 0); locks(g, c, [[-7, -28, 10, -36, 6, -5], [-2, -30, 17, -30, 6.4, -6], [4, -30, 17, -19, 4.6, -5], [8, -28, 12, -15, 2.2, -3], [-9, -24, -13, -16, 3]]); g.strokeStyle = shade2(c, .34); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, -29); g.quadraticCurveTo(4, -36, 13, -29); g.stroke(); } },
  tousled: { front(g, c, t) { const q = Math.sin(t * .1); skull(g, c, 2, -19); locks(g, c, [[-9, -24, -14, -15 + q, 4.4, 3], [-7, -28, -10, -36, 4.6, -2], [-1, -30, 4, -38 + q, 5, -3], [5, -29, 14, -34, 5, -3], [-4, -29, 3, -17, 4.2, 3], [1, -30, 10, -17 + q, 4.6, 3], [7, -28, 16.6, -16, 4, 2]]); } },
  curtains: { front(g, c, t, w) { skull(g, c, 2, -20); locks(g, c, [[1, -31, -11, -9 - w * .2, 6, 6], [1, -31, -5, -15, 4.4, 4], [3, -31, 17, -10, 5.6, -7], [3, -31, 12, -18, 3.6, -3]]); } },
  pomp: { front(g, c, t, w, skin) { fade(g, c, skin); locks(g, c, [[-8, -25, 6, -36, 6, -4], [-3, -26, 17, -37, 8, -9], [3, -25, 19, -27, 6.4, -9]]); crown(g, c); g.strokeStyle = shade2(c, .45); g.lineWidth = 1.3; g.beginPath(); g.moveTo(-5, -28); g.quadraticCurveTo(6, -40, 16, -34); g.stroke(); } },
  flattop: { front(g, c, t, w, skin) { fade(g, c, skin); pg(g, [-10, -21, -12, -37, 14, -38, 13.4, -21, 4, -23, -5, -21], c); pg(g, [-10.6, -35, -9, -36, 12, -36.6, 12, -33.6, -10, -33], shade2(c, .34), 0); } },
  curltop: { front(g, c, t, w, skin) { fade(g, c, skin, 1); puff(g, c, [[-7, -29, 4.6], [-1, -33, 5.4], [6, -33.6, 5.4], [12, -30, 5], [-4, -26, 4.4], [3, -28, 5], [9.6, -25, 4.4], [13.6, -23, 3.6]]); } },
  wolf: { back(g, c, t, w) { for (let i = 0; i < 6; i++) lock(g, -9 + i, -24 + i * 2.6, -24 + i * 3 - w * .7, -6 + i * 5 + Math.sin(t * .1 + i) * 2, 5.4, i % 2 ? shade22(c) : c, 4); }, front(g, c, t) { skull(g, c, 2.4, -19); locks(g, c, [[-8, -26, -13, 1, 4.6, 5], [-6, -29, -14, -35, 4.6], [0, -31, 0, -39, 4.4, -3], [-3, -29, 1, -16, 4.6, 2], [3, -30, 9, -15.6, 4.6], [8, -28, 17, -12, 4.2, -4]]); } },
  sweep: { back(g, c, t, w) { for (let i = 0; i < 4; i++) lock(g, -8 + i, -22 + i * 3, -24 + i * 3 - w, 20 + i * 4 + Math.sin(t * .09 + i) * 2.4, 7.4, i % 2 ? shade22(c) : c, -7); }, front(g, c, t, w) { skull(g, c, 2, -18); locks(g, c, [[-6, -31, 17, -9, 8, -10], [-6, -30, -12, 6 - w * .1, 5, 4], [0, -31, 15, -20, 4.4, -5]]); } },
  pixie: { front(g, c) { skull(g, c, 1.2, -19); locks(g, c, [[-9, -23, -12, -8, 3.6, 2], [-5, -30, 15, -17, 6, -7], [2, -30, 17, -23, 4, -3], [-8, -28, -15, -29, 3.4]]); } },
  bangs: { back(g, c, t, w) { for (let i = 0; i < 5; i++) lock(g, -8 + i * .8, -22 + i * 2, -26 + i * 5 - w, 26 + i * 2 + Math.sin(t * .09 + i) * 3, 7, i % 2 ? shade22(c) : c, -6); }, front(g, c, t, w) { skull(g, c, 1, -18); locks(g, c, [[-7, -25, -10 - w * .2, 14, 5, 3]]); pg(g, [-9, -20, -6, -29, 4, -31, 14, -27, 16.6, -17.4, 13, -19.6, 10, -17, 6.6, -19.6, 3, -17, -.6, -19.6, -4, -17], c, 1.4); } },
  manbun: { back(g, c) { orb3(g, -11, -31, 6.4, c); orb3(g, -9, -29, 2.6, shade22(c)); }, front(g, c, t, w, skin) { fade(g, c, skin); crown(g, c, .6); g.strokeStyle = shade2(c, -.45); g.lineWidth = 1.3; for (const k of [0, 5]) { g.beginPath(); g.moveTo(11 - k, -23 - k * .6); g.quadraticCurveTo(0, -31 + k, -9, -28 + k); g.stroke(); } } },
  cornrows: { back(g, c, t, w) { for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) orb3(g, -11 - i * 3 - j * 1.4 - w * j * .1, -9 + i * 2 + j * 5.4, 2.8 - j * .3, c); }, front(g, c, t, w, skin) { skull(g, c, -1, -21); g.strokeStyle = mixHex(c, skin, .55); g.lineWidth = 1.4; for (const k of [0, 4.6, 9.2]) { g.beginPath(); g.moveTo(12 - k * .5, -22.4 - k * .6); g.quadraticCurveTo(1 - k * .4, -31 + k, -11, -19 + k * 1.1); g.stroke(); } } },
  highpony: { back(g, c, t, w) { const q = Math.sin(t * .11) * 4; tail(g, c, -9, -29, -30 - w * 1.2, 2 + q, 8, -5); }, front(g, c) { skull(g, c, .4, -20); locks(g, c, [[-6, -20, -8.6, -5, 2.8], [3, -29, 14, -15, 3.8, -4]]); orb3(g, -10, -28, 3, "#e8485a"); } },
  pigtails: { back(g, c, t, w) { const q = Math.sin(t * .11) * 3; tail(g, c, -11, -21, -25 - w, 9 + q, 6.4, -8); tail(g, c, 12, -22, 23 - w * .5, 6 - q, 5.4, 7); }, front(g, c) { skull(g, c, .8, -19); locks(g, c, [[2, -30, -4, -16, 4.2, 3], [2, -30, 15, -16, 4.4, -5]]); for (const x of [-11, 12.4]) orb3(g, x, -21.6, 2.8, "#e8485a"); } },
  spacebuns: { back(g, c) { orb3(g, -10, -33, 7, c); orb3(g, 10, -34, 6.4, c); }, front(g, c) { skull(g, c, .6, -19); locks(g, c, [[2, -30, -4, -16, 4, 3], [2, -30, 14.6, -16, 4.2, -4], [-8, -22, -9.6, -2, 2.4, 2]]); for (const [x, y] of [[-8.6, -28.6], [8.6, -29.6]]) orb3(g, x, y, 2.4, "#e8485a"); } }
});

// Hats that sit over the hair hide its top; the sides and back still show
const COVERS = { cap: 1, beanie: 1, hood: 1, warhelm: 1, army: 1, spartan: 1, samurai: 1, viking: 1 };
// These hide the hair completely; the eyes are painted onto them
const SEALED = { cowl: 1, eared: 1, horned: 1, helm: 1, mask: 1, finmask: 1, winged: 1, knight: 1, biker: 1, merc: 1 };
// Sealed over the hair, but the nose and mouth stay out
const HELMS = { finmask: 1, winged: 1 };

// Badges stitched or painted onto clothes and armor, set out pixel by pixel so they stay sharp
const BADGES = { radiation: "...#####...|...#####...|....###....|....#.#....|.....#.....|###.###.###|####.#.####|####...####|.###...###.|..#.....#..|...........", nova: ".....#.....|.....#.....|..#..#..#..|...#####...|...#####...|###########|...#####...|...#####...|..#..#..#..|.....#.....|.....#.....",
  star: "....#....|....#....|...###...|#########|.#######.|..#####..|..#####..|.###.###.|.#.....#.",
  circle: "..#####..|.#######.|#########|#########|#########|#########|#########|.#######.|..#####..",
  ring: "..#####..|.##...##.|##.....##|#.......#|#.......#|#.......#|##.....##|.##...##.|..#####..",
  if: "###.######|###.######|.#..##....|.#..##....|.#..#####.|.#..#####.|.#..##....|.#..##....|###.##....|###.##....",
  crest: "###########|#....#....#|#.#..#..#.#|#..#.#.#..#|#...###...#|#.#######.#|.#.#####.#.|.#########.|..#######..|...#####...|....###....",
  spider: "#.........#|.#..###..#.|..#.###.#..|...#####...|###.###.###|...#####...|..#.###.#..|.#...#...#.|#.........#",
  bolt: ".....###.|....###..|...###...|..######.|.######..|...###...|..###....|.###.....|.#.......",
  cross: "...###...|...###...|...###...|#########|#########|#########|...###...|...###...|...###...",
  diamond: "....#....|...###...|..#####..|.#######.|#########|.#######.|..#####..|...###...|....#....",
  heart: ".##...##.|####.####|#########|#########|#########|.#######.|..#####..|...###...|....#....",
  triangle: "....#....|....#....|...###...|...###...|..#####..|..#####..|.#######.|.#######.|#########",
  moon: "...####..|..###....|.###.....|###......|###......|###......|.###.....|..###....|...####..",
  flame: "....#....|....##...|...###.#.|.#.######|.########|###.#####|##...####|.##..###.|..#####..",
  skull: "..#####..|.#######.|#########|#..###..#|#..###..#|####.####|.#######.|..#.#.#..|..#.#.#..",
  wings: "#.............#|##...........##|###.........###|#####.....#####|.#############.|..####.#.####..|...###.#.###...|....##.#.##....",
  paw: ".##...##.|.##...##.|##.....##|##.###.##|..#####..|.#######.|#########|#########|.##...##."
};
let mirrored = false;
// A broad gold belt: studded band, a big round plate and a flap hanging in front
const goldBelt = (g, c, B) => {
  const hi = mixHex(c, "#ffffff", .45), lo = shade2(c, -.34);
  pg(g, [-4, 6, 12, 6, 10, 19, 4, 25, -1, 19], c, 1.4); pg(g, [-2, 8, 2, 8, 2.4, 20, .6, 18.4], hi, 0); pg(g, [7, 8, 10.6, 8, 8.8, 18, 6, 22], lo, 0);
  pg(g, [-B - 2.5, -5.4, B + 2.5, -5.4, B + 2, 7, -B - 2, 7], c, 1.4); pg(g, [-B - 1, -4, B + 1, -4, B + 1, -2.4, -B - 1, -2.4], hi, 0); pg(g, [-B - 1, 4, B + 1, 4, B + 1, 5.8, -B - 1, 5.8], lo, 0);
  for (const x of [-B + 1.5, B - 1]) pg(g, [x - 1.6, .6, x, -1, x + 1.6, .6, x, 2.2], hi, .8);
  pg(g, [-3, -11.6, 10, -11.6, 16.4, -4.6, 16.4, 8, 10, 15, -3, 15, -9.4, 8, -9.4, -4.6], c, 1.6);
  pg(g, [-1.6, -9.4, 8.6, -9.4, 14, -3.6, 14, 7, 8.6, 12.8, -1.6, 12.8, -7, 7, -7, -3.6], hi, 0);
};
// Logos are smoothed up from their maps and follow the cloth they sit on
const decal = (g, kind, x, y, r, c, bare) => {
  const map = BADGES[kind]; if (!map) return; let rows = map.split("|"); if (mirrored && kind == "if") rows = rows.map((r) => [...r].reverse().join(""));
  const z = r * 2.2 / 9, w = rows[0].length * z, h = rows.length * z, id = kind + (mirrored && kind == "if" ? "m" : ""); g.save(); g.imageSmoothingEnabled = true;
  if (!bare && kind != "spider") { const o = smoothMap(rows, { "#": ink(c) }, id + ink(c)), q = Math.min(1.2, r * .2); for (const [a, b] of [[-q, 0], [q, 0], [0, -q], [0, q], [-q, -q], [q, q], [q, -q], [-q, q]]) g.drawImage(o, x - w / 2 + a, y - h / 2 + b, w, h); }
  g.drawImage(smoothMap(rows, { "#": c }, id + c), x - w / 2, y - h / 2, w, h); g.restore();
};
const faceTone = (c) => c;
const COWLS = { merc: 1, finmask: 1, winged: 1, open: 1, mask: 1, cowl: 1, eared: 1, horned: 1 };
const neckOf = (g, L) => tube(g, -2, 9, 6.4, .6, -3, 5.6, shade22(COWLS[L.hat] ? L.col.hat : L.form == "robot" ? L.col.mech : L.form == "skeletal" ? "#efe4c8" : L.col.skin), 0);
const hairBack = (g, L, t, w) => {
  const C = L.col, do_ = HAIRDO[L.hair] || HAIRDO.short, hats = worn(L, "hat"), cover = hats.some((V) => COVERS[V.hat]), hooded = hats.some((V) => V.hat == "hood");
  for (const V of hats) if (V.hat == "hood") pg(g, [-8, 7, -17, 0, -19, -16, -13, -31, 0, -37, 12, -32, 12, -20, 4, 2], shade22(V.col.hat));
  if (do_.back && !SEALED[L.hat] && !(cover && (L.hair == "spiky" || L.hair == "bun")) && !hooded) do_.back(g, C.hair, t, w, C.skin);
};
// Teeth hang from (or rise out of) a line of points along one edge of the mouth
const teethRow = (g, pts, long, c, wide) => { for (let i = 0; i < pts.length - 2; i += 2) { const [x0, y0, x1, y1] = pts.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / wide)); for (let k = 0; k < n; k++) { const at = (u) => [lerp(x0, x1, u), lerp(y0, y1, u)], a = at(k / n), b = at((k + .92) / n), m = at((k + .46) / n), l = long * (.75 + .25 * ((i + k) % 2)); pg(g, long > 0 ? [a[0], a[1] - .6, b[0], b[1] - .6, m[0] + .3, m[1] + l] : [a[0], a[1] + .6, b[0], b[1] + .6, m[0] + .3, m[1] + l], c, 0); } } };
const BIGMOUTHS = {
  wide: (g, C, my, t) => {
    pg(g, [-5, -11.4, -.6, -8, 6, -6.6, 11.4, -7.8, 16.4, -12, 15, -4.4, 11.4, 1.4 + my, 5.8, 3.8 + my, .8, 2 + my, -2.8, -3.6], C.lips, 1.3);
    const top = [-2.6, -8, 1, -5.6, 6, -4.6, 11, -5.6, 14.4, -8.6], low = [-.6, -3.4, 2.4, -.2 + my, 5.8, 1.2 + my, 10.4, -.6 + my, 13, -4.2];
    pg(g, [...top, ...low.slice(8), ...low.slice(6, 8), ...low.slice(4, 6), ...low.slice(2, 4), ...low.slice(0, 2)], "#22080e", 0);
    teethRow(g, top, 4.2, C.teeth, 2.7); teethRow(g, low, -3.6, C.teeth, 2.7);
  },
  maw: (g, C, my, t) => {
    const sway = Math.sin(t * .09) * 1.6;
    pg(g, [-8, -14.4, -1.4, -9, 6, -7.4, 12, -8.8, 18, -15, 18.2, -4, 14, 5 + my, 9, 9.6 + my, 3, 9.6 + my, -2.6, 5 + my, -6.8, -4], C.lips, 1.4);
    pg(g, [-6, -11, -1, -7, 6, -5.4, 12, -6.8, 16.4, -11.6, 16.4, -4.4, 12.6, 3.4 + my, 8.4, 7.4 + my, 3.6, 7.4 + my, -1, 3.4 + my, -5, -3.8], "#22080e", 0);
    teethRow(g, [-5.6, -10.4, -1, -7, 6, -5.4, 12, -6.8, 16, -11], 6.4, C.teeth, 2.6);
    teethRow(g, [-4.6, -3.4, -1, 3.2 + my, 3.6, 7 + my, 8.4, 7 + my, 12.6, 3 + my, 16, -4.2], -5.4, C.teeth, 2.6);
    const tip = [13 + sway, 16 + my];
    pg(g, [1.6, -1, 8, -1.8, 11.4, 2, 12, 8 + my, 15.4 + sway, 12.6 + my, ...tip, 9.6 + sway, 17.4 + my, 7.4, 12 + my, 7, 6 + my, 2.4, 3], C.tongue, 1.2);
    line(g, [5.6, .4, 9, 4 + my, 9.6, 10 + my, 12 + sway, 14.6 + my], shade2(C.tongue, -.4), 1);
  }
};
const drawHead = (g, L, t, w, f, noNeck) => {
  const C = L.col, do_ = HAIRDO[L.hair] || HAIRDO.short, hats = worn(L, "hat"), cover = hats.some((V) => COVERS[V.hat]), hooded = hats.some((V) => V.hat == "hood"), base = faceTone(C.skin), dark = faceTone(shade2(C.skin, -.34)), line = ink(C.skin), blink = f.st == "hit" || f.st == "down" || f.st == "fall" || (t + 40) % 210 < 7;
  const jx = 6 + L.jaw * 4.6, bx = -2.6 - L.jaw * 3.4, cy = 1.8 + L.len * 2.4, my = L.len * 1;
  for (const V of hats) if (V.hat == "halo") { const y = -44 + Math.sin(t * .08) * 1.5; for (const [c, q] of [[shade2(V.col.hat, -.6), 6], [V.col.hat, 3]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.ellipse(1, y, 14, 4.4, 0, 0, TAU); g.stroke(); } }
  if (!noNeck) hairBack(g, L, t, w);
  const sealed = SEALED[L.hat];
  // Neck, ear, face
  if (!noNeck) neckOf(g, L);
  const face = [-10, -21, -7, -24, 9, -24, 13, -20, 14, -14, 13.4, -8, jx + 1.6, -.6 + my, 5.6, cy, 1.6, cy, bx, -1.8 + my * .6, -8.4, -9];
  const facePts = []; for (let i = 0; i < face.length; i += 2) facePts.push([face[i], face[i + 1]]);
  // Crown of the skull, so a bare or shaved head is round on top
  const bald = L.hair == "bald", dome = () => { const up = L.form == "alien" ? 5 : 0; blob(g, [[-8, -9], [-12.4 - up * .5, -17], [-10.6 - up * .6, -26 - up * .5], [-2, -31 - up], [7, -30 - up * .8], [13, -24.6], [14, -17], [6, -14]]); };
  if (bald && !sealed) { g.save(); dome(); g.fillStyle = shade2(C.skin, -.34); g.fill(); g.strokeStyle = line; g.lineWidth = 1.6; g.stroke(); g.clip(); g.translate(1.6, -1.2); dome(); g.fillStyle = base; g.fill(); finish(g, C.skin, -16, -34, 32, 26); brush(g, -7, -22, -5, -28, 3, -29, 1.7, shade2(C.skin, .36)); g.restore(); }
  g.save(); blob(g, facePts); g.fillStyle = base; g.fill(); if (!bald) { g.strokeStyle = line; g.lineWidth = 1.6; g.stroke(); } else { g.strokeStyle = line; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, -15); g.lineTo(13.4, -8); g.lineTo(jx + 1.6, -.6 + my); g.quadraticCurveTo(7, cy + 1, 5.6, cy); g.lineTo(1.6, cy); g.lineTo(bx, -1.8 + my * .6); g.lineTo(-8.4, -9); g.stroke(); } g.clip(); facePlanes(g, C.skin, jx, cy, my); finish(g, C.skin, -12, -26, 28, 30); if (bald) { g.fillStyle = base; g.fillRect(-12, -26, 30, 5); finish(g, C.skin, -12, -26, 28, 30); } else { g.fillStyle = shade2(C.skin, -.3); g.fillRect(-12, -26, 30, 6.2); } g.restore();
  // Moves, sizes and tilts one feature about its own middle
  const posd = (k, cx2, cy2, fn, size = "Z") => { const x = L[k + "X"] || 0, y = L[k + "Y"] || 0, z = L[k + size] ?? 1, r = L[k + "R"] || 0, wd = L[k + "W"] ?? 1; if (!x && !y && z == 1 && !r && wd == 1) return fn(); g.save(); g.translate(cx2 + x, cy2 + y); g.rotate(r * Math.PI / 180); g.scale(z * wd, z); g.translate(-cx2, -cy2); fn(); g.restore(); };
  posd("ear", -8, -10, () => {
  if (L.earz == "human") { pg(g, [-6, -13.6, -9.6, -14, -10.4, -10, -8, -6.6, -5.4, -8], C.skin, 1.2); curve(g, -6.4, -12, -9, -11.4, -7, -8.4, shade2(C.skin, -.45), .9); } 
  for (const V of worn(L, "ears")) if (V.ears == "stud") { g.fillStyle = V.col.ears; g.fillRect(-9.6, -7.4, 2.6, 2.6); }
  for (const V of worn(L, "ears")) if (V.ears == "hoop") { g.strokeStyle = V.col.ears; g.lineWidth = 1.7; g.beginPath(); g.arc(-8, -3.6, 3, 0, TAU); g.stroke(); }
  }, "S");
  // Facial hair follows the jaw line
  const bc = C.beard, fuzz = faceTone(mixHex(C.skin, bc, .42)), b = L.beard, tones = [base, dark];
  posd("beard", 5, -2, () => {
  if (b == "stubble") { pg(g, [-7.6, -9, -4, -7, 2, -5.6, 12.6, -7, jx + 1, -.8 + my, 5.4, cy - .4, 1.8, cy - .4, bx + .6, -2 + my * .6], fuzz, 0); tones.push(fuzz); }
  if (b == "burns" || b == "short" || b == "full" || b == "long") pg(g, [-8.4, -15, -5, -15, -3.6, -4, bx + 1, -1 + my, -8.6, -8], bc, 1);
  if (b == "short" || b == "full" || b == "long") {
    const q = b == "short" ? 1.6 : 4.6; if (b == "long") locks(g, bc, [[0, cy, -2, cy + 15, 4.4], [4, cy, 4 + Math.sin(t * .08), cy + 19, 5], [8, cy - 1, 9, cy + 14, 4.4]]);
    pg(g, [-7, -9, -4, -5.4, 1.4, -5, 4, -6.6, 11, -7, 13, -5.4, jx + 1.6 + q * .5, .4 + my, 6 + q * .3, cy + q, 1, cy + q, bx - q * .4, .4 + my * .6], bc); pg(g, [-5.6, -6.6, -2, -3, 3, -2, 1, cy, bx + 1.4, -1], shade2(bc, .28), 0); tones.push(bc, shade2(bc, .28));
  }
  });
  const mood = moodOf(f), solidEye = C.eye2.toLowerCase() == C.eye.toLowerCase(), helmet = L.hat == "helm" || L.hat == "knight" || L.hat == "biker", lensed = L.hat == "mask" || L.hat == "merc";
  // Eyes, brows, nose, mouth, marks and glasses. Bare faces get them under the hair; masks get them on top.
  const features = () => {
    const bigM = !helmet && BIGMOUTHS[L.mouth], mouth = () => posd("mouth", 6.6, -2.4 + my, () => { if (L.feat == "snout" && !lensed) return; if (MOUTH2[L.mouth]) { if (!helmet) MOUTH2[L.mouth](g, C, my); } else if (bigM) bigM(g, { lips: C.lips, teeth: C.teeth || "#fff4dc", tongue: C.tongue || "#d02a40" }, my, t); else if (!helmet) inkMouth(g, L.mouth, C, my, mood, t); });
    if (HATS2[L.hat] && sealed) return;
    if (lensed) { if (bigM) mouth(); return; }
    if (L.hat == "eared") return mouth();
    for (const V of worn(L, "feat")) if (V.feat == "ridges" && !sealed) posd("feat", 6, -19, () => FEATS.ridges(g, V, my));
    const P0 = 1.29, palOf = (C) => ({ x: C.mark, z: mixHex(C.skin, C.mark, .55), y: C.mark2, r: mixHex(C.skin, "#8a1018", .72), s: shade2(C.skin, .28), b: mixHex(C.skin, "#a8383a", .42), K: "#120b16", S: shade2(C.skin, -.34), R: C.lips, Q: bc, F: C.glasses, H: mixHex(C.glasses, "#ffffff", .6), G: L.glasses == "shades" ? shade2(C.glasses, -.3) : C.glasses }); let pal = palOf(C);
    const put = (x, y, rows, dy = 0, dx = 0) => stampMap(g, x + dx * P0, y + dy * P0, rows, pal);
    const mk = (x, y, map, dx = 0, dy = 0) => put(x, y, map.split("|"), dy, dx);
    for (const V of worn(L, "marks")) { const k = V.marks; pal = palOf(V.col); posd("mark", 5, -11, () => {
    if (k == "cracked") {
      mk(.6, -14, "..z.z.z.z.z..|.z.z.z.z.z.z.|z...........z|.z...........|z...........z|.z...........|z............|.z.........z.|z...........z|.z.z.....z.z.|..z.z.z.z.z..|...z.z.z.z...|.z...z...z...", -5, -4); mk(9, -14, ".z.z.z.z.z..|z.z.z.z.z.z.|.........z.z|..........z.|...........z|..........z.|..........z.|.........z.z|..........z.|.z.......z..|..z.z.z.z...|....z...z...", -4, -3); mk(5.2, -22, ".r..r|..rr.|..rr.|.r..r", 0, 0);
      mk(.6, -14, "..x..x..x..x|.xxxxxxxxx..|xxxxxxxxxxx.|xxx......xxx|xx........xx|xx........xx|xxy......xxx|.xxyyxyyxxx.|x.xxyxxxxx.x|.x.x.xx.x.x.|x..x..x..x..|...x..x.....", -4, -3);
      mk(9, -14, ".x..x..x..|.xxxxxxxx.|xxxxxxxxxx|xx.....xxx|x.......xx|x.......xx|xx.....yxx|.xxxxyyxx.|x.xxxxxx.x|.x.x.x.x..|..x..x..x.|.....x....", -3, -3);
      brush(g, 1.4, -6.4, 2.8, -3, 1.6, .6, .9, pal.x); brush(g, 11.4, -6.6, 11.8, -3.6, 10.6, -1, .8, pal.x);
    }
    if (k == "brand") mk(3.4, -20.6, ".r...r|..r.r.|rrrrrr|..r.r.|.r...r|...r..", 0, -1);
    if (k == "claws") for (let i = 0; i < 3; i++) { brush(g, -4 + i * 3.4, -12 + i * .6, -1.6 + i * 3.4, -7, 1 + i * 3, -2.6, 1.3, pal.r); brush(g, -4.4 + i * 3.4, -11.6 + i * .6, -2.4 + i * 3.4, -7, .4 + i * 3, -3, .4, pal.s); }
    if (k == "gash") { brush(g, 1.4, -20.6, 3, -13, 8.4, -5.6, 1.6, pal.r); brush(g, 2, -19, 3.4, -13, 7.6, -6.6, .6, pal.x); brush(g, .8, -20, 2.2, -13, 7.6, -5.2, .5, pal.s); }
    if (k == "stitch") for (const [x0, y0, x1, y1] of [[-5, -7.6, 3, -5.4], [6.6, -18.8, 12.4, -18]]) { curve(g, x0, y0, (x0 + x1) / 2, y0 + 1.6, x1, y1, pal.r, 1.3); for (let i = 0; i < 4; i++) { const x = lerp(x0, x1, (i + .5) / 4), y = lerp(y0, y1, (i + .5) / 4) + .8; curve(g, x - .4, y - 1.7, x, y, x + .4, y + 1.7, pal.x, .9); } }
    if (k == "burn") mk(-5, -14, "..ss.....|.sbbs....|sbbbbs...|sbrbbbs..|.sbbrbs..|.sbbbbbs.|..sbrbbs.|..sbbbs..|...sbs...|....s....", -1, 0);
    if (k == "veins") for (const [x, y, d] of [[-5.6, -10, 1], [13.4, -9, -1], [2, -20, 1]]) { curve(g, x, y, x + d * 3, y + 1, x + d * 3.4, y + 5, pal.y, 1); curve(g, x + d * 2.4, y + 1.6, x + d * 5, y + 1.8, x + d * 6, y - .8, pal.y, .8); curve(g, x + d * 3, y + 3.4, x + d * 5.4, y + 4, x + d * 6, y + 6.4, pal.y, .8); }
    if (k == "battle") { brush(g, 2, -19, 4, -15.6, 6, -12.4, 1, pal.r); brush(g, -4, -8.4, 0, -7, 4, -4.6, 1.1, pal.r); brush(g, 11, -8, 12.6, -6.4, 14, -5.4, .9, pal.r); brush(g, 5, -4.4, 5.4, -3, 5.2, -1.4, .7, pal.r); }
    if (k == "freckles") { g.fillStyle = pal.S; for (const [x, y] of [[-.6, -8], [1.6, -7], [3.6, -8.2], [9.4, -7.6], [11.4, -8.4], [5.6, -6.8]]) { g.beginPath(); g.arc(x, y, .55, 0, TAU); g.fill(); } }
    if (k == "mole") { g.fillStyle = "#120b16"; g.beginPath(); g.arc(11.4, -4.2, .8, 0, TAU); g.fill(); }
    if (k == "paint") { brush(g, -.6, -9.4, 3, -7.4, 6.4, -9, 1.9, C.lips); brush(g, 9, -9, 11.6, -7.4, 13.6, -9.2, 1.7, C.lips); }
    }); }
    pal = palOf(C);
    if (!sealed || HELMS[L.hat]) posd("nose", 9, -8 + my * .4, () => { if (L.nose == "flat") for (const x of [8.6, 11]) { g.fillStyle = ink(C.skin); g.beginPath(); g.ellipse(x, -5.6 + my * .4, .7, 1.1, .3, 0, TAU); g.fill(); } else if (L.nose != "none" && L.feat != "snout") inkNose(g, L.nose, C.skin, my); });
    mouth();
    const my2 = my * .9; posd("beard", 5, -2, () => {
    if (b == "moustache" || b == "goatee") for (const [x1, s2] of [[2, -1], [11, 1]]) brush(g, 6.8, -5 + my2, 6.8 + s2 * 2.6, -5.4 + my2, x1, -2.8 + my2, 1.3, bc);
    if (b == "thick") for (const [x1, s2] of [[-.4, -1], [13, 1]]) brush(g, 7, -5.4 + my2, 7 + s2 * 3.8, -6.2 + my2, x1, -1.4 + my2, 2.8, bc);
    if (b == "goatee") { curve(g, 2.4, -3 + my2, 1.8, .4 + my2, 4.4, 1.6 + my2, bc, 1.7); curve(g, 10.8, -3 + my2, 11, .4 + my2, 8.6, 1.6 + my2, bc, 1.7); g.fillStyle = bc; blob(g, [[3.4, .2 + my2], [6.6, -.4 + my2], [9.6, .2 + my2], [8.4, cy + .8], [6, cy + 1.8], [3.8, cy + .8]]); g.fill(); }
    });
    const slim2 = L.eyes == "wide" ? .5 : 0; eyesDraw(g, L, blink, solidEye, slim2, t); for (const V of worn(L, "feat")) if (FEATS[V.feat] && V.feat != "ridges" && !sealed) posd("feat", 7, -10, () => FEATS[V.feat](g, V, my, t)); for (const V of worn(L, "half")) if (HALVES[V.half] && !sealed) { g.save(); g.translate(6 + L.maskx, cy + L.masky); g.scale(lerp(1, L.maskz, .5), L.maskz); g.translate(-6, -cy); HALVES[V.half](g, V, my, cy, t, w); g.restore(); }
    if (!sealed) posd("brow", 10, -15.6, () => inkBrow(g, L.brows, C.brow, mood));
    if (worn(L, "marks").some((V) => V.marks == "scar")) posd("mark", 3.4, -12, () => { brush(g, 2, -19, 2.4, -12, 5, -6, 1.1, pal.r); brush(g, 1.6, -18.6, 2, -12, 4.6, -6.2, .4, pal.s); });
    for (const V of worn(L, "glasses")) { const L = V, C = V.col; const gz = (L.glassz != 1 || L.glassX || L.glassY) && L.glasses != "none"; if (gz) { g.save(); g.translate(7 + L.glassX, -12 + L.glassY); g.scale(lerp(1, L.glassz, .6), L.glassz); g.translate(-7, 12); }
    if (L.glasses == "domino") { g.fillStyle = C.glasses; g.beginPath(); for (const e of [[[-4, -15.6], [2, -16.6], [7.4, -14.2], [11, -16.2], [16, -16.4], [15, -10], [11.4, -8.2], [8, -10.4], [3.4, -7.6], [-2, -8.6]]]) { const n = e.length; g.moveTo(...e[0]); for (let i = 0; i < n; i++) { const p = e[(i + n - 1) % n], a = e[i], c2 = e[(i + 1) % n], d2 = e[(i + 2) % n]; g.bezierCurveTo(a[0] + (c2[0] - p[0]) / 6, a[1] + (c2[1] - p[1]) / 6, c2[0] - (d2[0] - a[0]) / 6, c2[1] - (d2[1] - a[1]) / 6, c2[0], c2[1]); } g.closePath(); } g.ellipse(3.2, -11.7, 3.3, 1.9, .1, 0, TAU); g.ellipse(11, -11.7, 2.5, 1.8, -.1, 0, TAU); g.fill("evenodd"); g.strokeStyle = ink(C.glasses); g.lineWidth = .9; g.stroke(); brush(g, -2.4, -14.6, 1.6, -15.6, 5.6, -13.9, .5, shade2(C.glasses, .4)); }
    else if (GLASS2[L.glasses]) GLASS2[L.glasses](g, C, t, w);
    else if (L.glasses != "none" && L.glasses != "visor") {
      const rd = L.glasses == "round", dark2 = L.glasses == "shades"; curve(g, -7, -12.6, -3.6, -12.8, -1, -12.4, C.glasses, 1.3); curve(g, 6.6, -12.4, 7.6, -13.2, 8.6, -12.4, C.glasses, 1.3);
      for (const [x, w] of [[3, 3.9], [11.2, 3]]) { if (rd) { g.beginPath(); g.ellipse(x, -11.7, w, 3.7, 0, 0, TAU); } else blob(g, [[x - w, -14], [x + w, -14.4], [x + w * .94, -10], [x, -8.8], [x - w * .94, -9.8]]); g.fillStyle = dark2 ? C.glasses : "rgba(200,235,255,.22)"; g.fill(); g.strokeStyle = dark2 ? ink(C.glasses) : C.glasses; g.lineWidth = 1.25; g.stroke(); brush(g, x - w * .6, -10.4, x - w * .2, -12.4, x + w * .3, -13.4, .7, "rgba(255,255,255,.7)"); }
    }
    if (gz) g.restore(); }
  };
  const visorOf = (L) => {
    const C = L.col; if (L.glasses != "visor") return; const fr = C.glasses, ln = C.lens;
    blob(g, [[-1.6, -15.6], [6, -16.4], [13, -16], [16.6, -14.4], [16, -11.4], [11, -10.2], [4, -10.4], [-1.4, -11.2]]); g.fillStyle = ln; g.fill(); g.strokeStyle = ink(fr); g.lineWidth = 1.1; g.stroke(); bloom(g, 8, -13, 13, ln, .55);
    brush(g, 0, -14.6, 6, -15.6, 13.6, -14.4, 1, mixHex(ln, "#ffffff", .75)); brush(g, 1, -11.4, 8, -10.8, 14.6, -12, .6, shade2(ln, -.45)); brush(g, -8.6, -16, -5.4, -16.8, -2.4, -16.4, .8, shade2(fr, .5)); for (const x of [-7, -4.6]) curve(g, x, -15.4, x - .2, -13, x, -11, ink(fr), .9);
  };
  if (!sealed) features();
  // Hair, then headwear
  if (cover) { g.save(); g.beginPath(); g.rect(-60, -19, 120, 90); g.clip(); if (!hooded && do_.front) do_.front(g, C.hair, t, w, C.skin); g.restore(); }
  else if (do_.front && !sealed) do_.front(g, C.hair, t, w, C.skin);
  if (EARS2[L.earz] && !sealed && !(cover && L.earz == "cat") && !hooded) posd("ear", -8, -11, () => EARS2[L.earz](g, C.skin, L), "S");
  for (const V of worn(L, "feat")) if (FEATTOP[V.feat] && !sealed) FEATTOP[V.feat](g, V, t);
  const hatOf = (L) => {
  const C = L.col, H = C.hat, fit = (L.hatz != 1 || L.haty) && L.hat != "none"; if (fit) { g.save(); g.translate(1, -18 + L.haty); g.scale(L.hatz, L.hatz); g.translate(-1, 18); }
  if (HATS2[L.hat]) HATS2[L.hat](g, C, t, w, my, jx, cy);
  // One flat piece over the whole face: no nose, mouth or chin shading, just two plain lenses
  if (L.hat == "merc") {
    pg(g, [-11, -2, -14, -18, -9, -29, 2, -32.6, 12, -28, 15.4, -18, 14.4, -8, jx + 2.6, .4 + my, 6, cy + 1, 1, cy + 1, bx - 1, -.8 + my * .6, -8, -5], H);
    pg(g, [-11, -18, -7, -27, 1, -30.4, -3, -26, -8, -19], shade2(H, .3), 0);
    pg(g, [-13.6, -20, -5, -18, 1, -21.6, 7, -16, 11, -21, 16, -18, 14.8, -9, 10, -11.6, 6, -7, 1, -11, -6, -8.6, -4, -13, -13.4, -14], C.rim, 0);
    pg(g, [-3.6, -16, 4.4, -14.6, 3.4, -11.8, -2, -13], C.eye2, 0); pg(g, [9.2, -14.4, 14.8, -16, 14, -12.8, 10, -12], C.eye2, 0);
    g.strokeStyle = C.rim; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4, -31); g.lineTo(4, -22); g.moveTo(-3.6, -26.4); g.lineTo(.4, -29.6); g.moveTo(-.4, -23.4); g.lineTo(3.6, -26.6); g.moveTo(1, -5); g.lineTo(10, -3); g.moveTo(3, -7); g.lineTo(2.4, -2.6); g.moveTo(7, -6); g.lineTo(6.4, -1.6); g.stroke();
    tones.push(H, shade2(H, .3));
  } else if (L.hat == "mask") {
    pg(g, [-11, -2, -14, -18, -9, -29, 2, -32.6, 12, -28, 15.4, -18, 14.4, -8, jx + 2.6, .4 + my, 6, cy + 1, 1, cy + 1, bx - 1, -.8 + my * .6, -8, -5], H);
    pg(g, [-11, -18, -7, -27, 1, -30.4, -3, -26, -8, -19], shade2(H, .3), 0); tones.push(H, shade2(H, .3));
    // Big swept lenses inside a heavy rim
    pg(g, [-9.4, -22.4, -1, -19.6, 8.4, -11.6, 7.2, -6, 1.4, -4.4, -5.6, -5.8, -9.6, -12.4], C.rim, 0); pg(g, [-6.6, -18.4, -.6, -16.4, 5.4, -11.2, 4.6, -8.4, 1, -7.4, -3.4, -8.4, -6.2, -12.4], C.eye2, 0);
    pg(g, [17.6, -22, 12, -19, 8.2, -12, 9, -6.4, 12.4, -5.2, 15.4, -7, 17, -13], C.rim, 0); pg(g, [15.6, -18.2, 12.4, -16, 10, -11.6, 10.6, -8.6, 12.6, -8, 14.6, -9.4, 15.6, -13], C.eye2, 0); tones.push(C.rim, C.eye2);
  } else if (L.hat == "eared") {
    pg(g, [7, -30, 12.6, -48, 14.6, -36, 15, -24], shade22(H)); pg(g, [-12, -24, -11.4, -37, -8.6, -50, -5.4, -37, -.6, -31], H); pg(g, [-9.6, -30, -8.8, -43, -7, -33], shade2(H, .34), 0);
    pg(g, [-9, 2, -13, -9, -13, -24, -7, -31.6, 3, -34, 11.6, -30.6, 16, -22, 15.8, -9, 13, -6.6, 9, -8, 6, -6.4, 2, -6, -.6, -1.4, -3.4, 2.6], H);
    pg(g, [-11.4, -12, -11.2, -23, -6, -29.6, 1, -31.6, -5, -25, -7.6, -14], shade2(H, .3), 0);
    pg(g, [-6.4, -21.6, 2, -19.6, 6.8, -15.4, 10, -20, 17, -22.4, 16.2, -17.4, 10.4, -15.4, 7, -10.6, 3.4, -14.6, -5.4, -16.8], shade2(H, -.55), 0);
    pg(g, [-2.6, -15.8, 4.6, -13.6, 3.6, -10.8, -.6, -11.2], C.eye2, 0); pg(g, [9.6, -13.6, 15.4, -16.6, 14.6, -12.4, 10.8, -11], C.eye2, 0);
    pg(g, [-1, -9, 3, -7.6, 1.4, -4, -1.4, -4.6], shade22(H), 0);
    tones.push(H, shade2(H, .3));
  } else if (L.hat == "knight") {
    pg(g, [-12, 2, -14, -26, -8, -33, 4, -35, 14, -31, 17, -24, 16, 0, 10, 4.6, 0, 5], H); pg(g, [-11, -4, -12, -25, -7, -30, -2, -31, -5, -24, -6, -6], shade2(H, .34), 0);
    pg(g, [-3, -18, 17, -19, 16.6, -9, -2, -9.4], shade2(H, -.6), 0); pg(g, [5, -34, 9, -34, 10.4, 4, 6.6, 4], C.hat2, 1); for (let i = 0; i < 3; i++) { g.fillStyle = ink(H); g.fillRect(11 + i * 1.8, -5 + i, 1.4, 6); }
    pg(g, [5.6, -34, -6, -46, -20, -38, -12, -38, -18, -30, -2, -34], C.hat2, 1.2); tones.push(shade2(H, -.6));
  } else if (L.hat == "biker") {
    pg(g, [-11, 3, -15, -12, -13, -27, -4, -35, 7, -35, 15, -28, 18, -17, 17, -6, 13, 4, 3, 5.6, -5, 4], H); pg(g, [-11, -10, -11, -25, -4, -32, 3, -33, -4, -27, -7, -12], shade2(H, .36), 0);
    pg(g, [-1, -21, 16, -21.6, 18.4, -13, 16, -8.6, 2, -9], C.lens, 1.4); pg(g, [3, -19.6, 9, -20, 5, -11, 2.4, -11], mixHex(C.lens, "#ffffff", .65), 0); pg(g, [-13, -28, -3, -35.6, 5, -35.6, -8, -27, -13, -14], C.hat2, 0); pg(g, [4, -3, 16.6, -4, 14, 1.6, 6, 2.4], shade22(H), 1);
  } else if (sealed && !HELMS[L.hat] && !HATS2[L.hat]) {
    if (L.hat == "eared") for (const [x, d] of [[-8, -1], [7, 1]]) pg(g, [x - 5, -27, x + d * 3, -43, x + 5, -28], H);
    if (L.hat == "horned") for (const x of [-6, 9]) pg(g, [x - 4, -28, x + 1, -38, x + 4, -28], shade2(H, -.2));
    const shell = L.hat == "helm" ? [-13, 0, -15, -18, -10, -30, 2, -34, 13, -29, 16, -19, 15, -6, 12, 2 + my, 3, cy + 1.6, -7, 3] : [-9, -1, -11.4, -17, -8, -28, 2, -32, 12, -28, 15, -19, 14, -8, 7, -7, 2, -5, -1, -1, -5, 1];
    pg(g, shell, H); pg(g, [-12, -16, -8, -27, 1, -30.6, -3, -26, -8, -16], shade2(H, .3), 0); tones.push(H, shade2(H, .3));
    if (L.hat == "helm") { pg(g, [-2, -17, 15.6, -17, 15.4, -7.4, 0, -8.4], shade2(H, -.5), 0); pg(g, [1, -4, 13.6, -4, 12, 0, 3, 0], shade22(H), 1); tones.push(shade2(H, -.5)); }
  }
  if (L.hat == "army") {
    pg(g, [-13.4, -12, -15, -22, -10, -32, 1, -36.6, 12, -33.6, 17.4, -24, 19, -19, 14, -19.6, 0, -20.4, -8, -17, -9, -11], H);
    pg(g, [-12, -22, -8, -30, 0, -34, -3, -29, -8, -20], shade2(H, .34), 0); pg(g, [-14.4, -20.4, 2, -23, 19.4, -21, 19, -18, 2, -19.6, -14, -16.4], shade22(H), 1.2);
    pg(g, [-13.6, -28, 0, -31.6, 15, -30, 15.6, -26.6, 0, -27.8, -13.8, -23.6], "#3a2a1c", 1);
    for (const [x, r] of [[2, 5], [12.4, 4.2]]) { orb3(g, x, -29, r, "#c8ccd4"); g.fillStyle = "#5ab8d8"; g.beginPath(); g.arc(x, -29, r - 1.7, 0, TAU); g.fill(); g.fillStyle = "#ffffff"; g.fillRect(x - 1.8, -31, 2, 2); }
    g.strokeStyle = "#3a2a1c"; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, -14); g.lineTo(2.4, cy); g.stroke();
  }
  if (L.hat == "spartan") {
    pg(g, [-22, -12, -20, -34, -10, -46, 4, -48, 17, -40, 10, -36, 1, -38, -9, -33, -13, -22, -14, -10], C.hat2); pg(g, [-18, -18, -16, -33, -8, -42, 3, -44, -7, -37, -13, -28], shade2(C.hat2, .3), 0);
    pg(g, [-13, -2, -14.4, -23, -8, -32, 3, -35, 13, -30, 16.6, -21, 17, -18, 8, -19, 2, -18.4, -2, -13, -1, -2, -6, 3], H); pg(g, [-12, -22, -7, -29, 1, -32, -3, -26, -8, -18], shade2(H, .34), 0);
    pg(g, [7.6, -20, 10.4, -20, 10, -7, 8.4, -7], H, 1); pg(g, [-12, -23, 16.6, -23.6, 17, -20.6, -12, -19.6], shade22(H), 1);
  }
  if (L.hat == "samurai") {
    for (const q of [-1, 1]) pg(g, [3 + q * 3, -30, 3 + q * 17, -48, 3 + q * 13, -36, 3 + q * 7, -28], C.hat2, 1.2);
    pg(g, [-13, -19, -11, -31, 0, -37, 11, -33, 16, -20], H); pg(g, [-9, -22, -7, -30, 0, -34, -3, -29, -5, -23], shade2(H, .34), 0);
    pg(g, [-15, -22, 2, -24, 20, -21, 19, -18, 2, -19.6, -14, -17], shade22(H), 1.2);
    for (let i = 0; i < 3; i++) pg(g, [-13 - i * 2.4, -18 + i * 5.4, -4, -17 + i * 5.4, -4, -12.6 + i * 5.4, -14 - i * 2.4, -13 + i * 5.4], i % 2 ? shade22(H) : H, 1.2);
    orb3(g, 3, -27, 3.4, C.hat2);
  }
  if (L.hat == "viking") {
    for (const q of [-1, 1]) lock(g, 2 + q * 12, -23, 2 + q * 26, -44, 5.6, "#efe4cc", q * 10);
    pg(g, [-13, -18, -12, -30, -4, -36, 6, -36, 13.6, -30, 15.4, -18], H); pg(g, [-10, -21, -9, -29, -3, -33, 1, -33, -4, -28, -6, -21], shade2(H, .34), 0);
    pg(g, [-13.6, -22, 15.8, -22, 16, -17.4, -13.6, -16.6], C.hat2, 1.2); pg(g, [-1, -36.4, 4, -36.4, 4.4, -21, -.6, -21], C.hat2, 1); pg(g, [7.4, -18, 10.4, -18, 10, -9, 8.6, -9], C.hat2, 1);
  }
  if (L.hat == "space") {
    // Tinted glass: light at first, a solid mirror finish at full strength
    if (L.bubz > 0) { const B = C.bubble, a = g.globalAlpha, full = () => { g.beginPath(); g.arc(1, -14, 22.4, 0, TAU); g.fill(); }; g.save(); g.globalAlpha = a * (.16 + L.bubz * .84); g.fillStyle = B; full(); g.beginPath(); g.arc(1, -14, 22.4, 0, TAU); g.clip(); g.fillStyle = shade2(B, -.36); g.beginPath(); g.arc(1, -14, 23, 0, TAU); g.arc(-3.4, -19, 21.4, 0, TAU, true); g.fill(); g.fillStyle = shade2(B, .34); g.beginPath(); g.ellipse(-4, -26, 11.5, 5.6, -.42, 0, TAU); g.fill(); if (L.bubz > .55) { g.fillStyle = shade2(B, -.2); g.beginPath(); g.ellipse(4, -6, 13, 4, .1, 0, TAU); g.fill(); g.fillStyle = shade2(B, .5); g.fillRect(9, -20, 3, 6); } g.restore(); }
        g.strokeStyle = ink(H); g.lineWidth = 3.4; g.beginPath(); g.arc(1, -14, 23, 0, TAU); g.stroke(); g.strokeStyle = "#dff6ff"; g.lineWidth = 1.4; g.stroke(); g.lineWidth = 3; g.strokeStyle = "#ffffff"; g.beginPath(); g.arc(1, -14, 18, -2.7, -1.7); g.stroke();
    pg(g, [-15, 2, 17, 2, 20, 8, -18, 8], H, 1.4); pg(g, [-13, 3, -2, 3, -3, 5.6, -15, 6], shade2(H, .34), 0);
  }
  if (L.hat == "warhelm") { pg(g, [-14, -8, -15.6, -22, -9, -33, 3, -36, 13, -31, 17, -20, 9, -22, -1, -20.6, -4, -14, -3, -2, -10, 1], H); pg(g, [-12.6, -20, -7, -30, 2, -33, -2, -27, -9, -18], shade2(H, .34), 0); pg(g, [-4, -35, 1, -41, 9, -39, 14, -31, 8, -33, 1, -34], shade22(H), 1.3); pg(g, [-12, -23, 16.6, -23.6, 17, -20, -12, -19], shade22(H), 1); pg(g, [8, -2, 14, -10, 15.4, -3, 11, 2.4], shade22(H), 1); }
  // Wraps the neck, jaw, ears and forehead; the face and the top of the hair stay out
  if (L.hat == "open") {
    pg(g, [-10.6, -25.4, -12.4, -16, -10.6, -4, -6, 4, 2, 5, 3, cy + 1.4, jx + 2.4, .6 + my, 14.4, -7, 11.6, -4.6 + my, 7, -.4 + my, 1, -.6 + my, -3.6, -5, -5.4, -12, -4, -18.6, 3, -20, 14.6, -18.6, 14.6, -23, 7, -24.6, -2, -24.4], H);
    pg(g, [-10, -22, -11, -15, -10, -8, -8, -11, -8, -20], shade2(H, .3), 0); pg(g, [1, -20, 6, -17.4, 11, -20], H, 1); tones.push(H, shade2(H, .3));
  }
  const H2 = C.hat2;
  if (L.hat == "finmask") {
    pg(g, [8, -24, 13, -36, 22, -47, 20.6, -32, 16, -17], H2);
    pg(g, [-9, 1, -13, -13, -10.6, -28, 1, -33.4, 12, -30, 15.8, -20, 15, -8, 11, -6.6, 8.6, -9.4, 4, -6, -2, -5, -5.4, 0], H); pg(g, [-10.6, -15, -8, -26, 1, -30.6, -3, -26, -7, -15], shade2(H, .3), 0);
    pg(g, [-1, -16, 6, -18.4, 8.4, -15, 11, -18.6, 16, -19, 14.6, -10, 8.6, -10.4, 1, -9], H2, 1);
    pg(g, [3, -17, -5, -24, -12, -38, -23, -49, -20, -31, -15, -18, -6, -10, 1, -11], H2); pg(g, [-7, -22, -17, -38, -16, -27, -9, -18], shade2(H2, .3), 0);
    tones.push(H, shade2(H, .3), H2, shade2(H2, .3));
  }
  if (L.hat == "winged") {
    pg(g, [-9, 1, -13, -13, -10.6, -28, 1, -34, 12, -30, 15.8, -20, 15.6, -17, 4, -18.6, -3, -15, -4.4, -6, -5, 0], H); pg(g, [-10.6, -18, -7.6, -28, 1, -31.6, -3, -27, -7, -18], shade2(H, .34), 0);
    pg(g, [-12, -21.6, 0, -23.4, 16, -21.4, 16, -18, 0, -19.8, -12, -17.6], shade22(H), 1); pg(g, [-1, -33.6, 4, -34, 7, -23, 2, -23.4], H2, 1);
    g.strokeStyle = shade22(H); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-5, -3); g.lineTo(2.4, cy); g.stroke();
    pg(g, [-6, -13, -12, -24, -26, -35, -20, -25, -27, -25, -18, -18.6, -23, -16, -11, -10], H2); pg(g, [-9, -15, -20, -28, -14, -18], shade2(H2, -.22), 0); orb3(g, -8, -13, 3.4, H2);
    tones.push(H, shade2(H, .34), shade22(H));
  }
  if (L.glasses == "visor") pg(g, [-9.4, -17.6, 1, -19.4, 12, -19, 17.4, -17, 17.4, -10.4, 12, -8, 2, -8.6, -9.4, -10.2], faceTone(C.glasses), 1.4);
  if (L.hat == "band") { pg(g, [-13, -21.4, 0, -23, 15, -22, 15.4, -17.6, 0, -18.4, -13, -16.6], H, 1.3); pg(g, [-11, -20.6, 0, -22, 4, -22, 4, -20.6, -11, -19], shade2(H, .4), 0); locks(g, H, [[-12, -19, -32 - w, -21 + Math.sin(t * .14) * 5, 3.2, 4], [-12, -18, -27 - w, -12 + Math.sin(t * .14 + 1) * 5, 2.8, 3]]); }
  if (L.hat == "cap") { pg(g, [-13.6, -17, -13, -27, -6, -33.4, 5, -33.4, 13, -28, 15, -19, 1, -20.4], H); pg(g, [-11, -21, -9.6, -27, -4, -31.4, 1, -31.4, -4, -26, -6, -20.6], shade2(H, .34), 0); pg(g, [5, -21.6, 14.6, -21.6, 25, -17.4, 24, -14.6, 10, -17.4], shade22(H)); }
  if (L.hat == "beanie") { pg(g, [-13, -19, -12.6, -29, -5, -36, 5, -36, 12.6, -30, 14.4, -19], H); pg(g, [-11, -22, -9.6, -29, -4, -33.6, 0, -33.6, -5, -28, -6, -22], shade2(H, .34), 0); pg(g, [-14, -22.6, 15.4, -22.6, 15.8, -16.4, 0, -17.8, -14, -15.6], shade22(H), 1.3); }
  if (L.hat == "hood") { pg(g, [-9, 5, -15, -6, -14.6, -22, -7, -32, 4, -34, 14.6, -28, 16.6, -18, 11.6, -20.4, 2, -22, -4.6, -18, -6, -8, -2, 4], H); pg(g, [-12.6, -8, -12, -21, -6, -29, 0, -31, -5, -23, -8.6, -13], shade2(H, .34), 0); }
  if (L.hat == "phones") { g.lineJoin = "round"; for (const [c, q] of [[ink(H), 6], [H, 3.4]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.arc(-1, -16, 16.6, -2.9, -.7); g.stroke(); } orb3(g, -9, -11, 6.6, H); orb3(g, -9, -11, 3, shade22(H)); }
  if (L.hat == "crown") { pg(g, [-11, -24, -14, -38, -5, -31, 2, -43, 8, -31, 17, -38, 14, -24], H); pg(g, [-9, -26, -11, -33, -5, -28.6, 0, -37, 0, -26], shade2(H, .4), 0); }
  if (L.hat == "horns") for (const q of [-1, 1]) lock(g, 2 + q * 9, -26, 2 + q * 23, -49, 5.4, H, q * 9);
  if (fit) g.restore();
  };
  for (const V of hats) hatOf(V);
  if (sealed) features();
  for (const V of worn(L, "glasses")) visorOf(V); emblemAt(g, L, "hat", 4, -25, 6);
};

// ----- Body -----
const cuff = (g, x, y, dx, dy, r, c) => { const l = Math.hypot(dx, dy) || 1, ox = -dy / l * r, oy = dx / l * r; g.lineCap = "butt"; g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - ox, y - oy); g.lineTo(x + ox, y + oy); g.stroke(); };
const BULK = { slim: .55, athletic: .95, strong: 1.2, heavy: 1.35 }, LOOSE = { jacket: 1, suit: 1, shirt: 1, plaid: 1, hoodie: 1, robe: 1, polo: 1 };
// Where each thigh starts and how thick it is there. Hips never reach past the bottom of the torso, so the waist runs
// straight into the legs instead of stepping out over them; only the Hips setting adds width.
const hipAt = (L) => {
  const [m0, wide] = BUILD[L.build], m = m0 * lerp(1, L.girth, .55) * lerp(1, L.muscle, .22), wl = wide * .5 + .5, hb = (m0 < .9 ? 8.6 : m0 > 1.3 ? 15.4 : m0 > 1.1 ? 11.8 : 10.4) * wl * lerp(1, L.girth, .95), lx = 5 * wl * lerp(1, L.hips, .8) * lerp(1, L.girth, .5);
  const room = hb * 1.04 + .6 + Math.max(0, L.hips - 1) * 8, top = Math.min(7.6 * wl * m + 1.6, room * .84); return { lx: clamp(room - top, 1.2, lx), top };
};
const BUILD = { slim: [.82, .9], athletic: [1, 1], strong: [1.2, 1.16], heavy: [1.34, 1.3] };
// ---------- Outer layer: coats and jackets over the shirt and any armor ----------
// [hem drop below the hip as a share of the way to the floor, has sleeves]
const COATS = { duster: [.66, 1], trench: [.56, 1], fur: [.46, 1], blazer: [.24, 1], biker: [0, 1], bomber: [0, 1], vest: [0, 0] };
const coatBack = (g, L, hy, B, wind, t) => {
  const [drop] = COATS[L.coat]; if (!drop) return;
  const C = L.col, y = hy * (1 - drop), w = Math.max(wind, -3), q = Math.sin(t * .1) * 3, x = -B - 10 - w * 1.8 * drop;
  pg(g, [-B, hy - 8, 2, hy - 8, -3, y - 9, -9, y + 1, x + q, y + 2 - Math.max(0, w) * .6], shade2(C.coat, -.34), 2);
};
// Panels that hang outside each leg, so the legs still read in the open front
const coatFront = (g, L, hy, B, wind, F, K, o, T) => {
  const [drop] = COATS[L.coat]; if (!drop) return;
  const C = L.col, y = Math.min(-5, hy * (1 - drop)), w = Math.max(wind, -3), k = clamp((y - hy) / -hy, 0, 1);
  for (const [s, leg, x0] of [[-1, K, -o], [1, F, o]]) {
    const at = clamp(x0 + (k < .5 ? leg[0] * k * 2 : leg[0] + (leg[2] - leg[0]) * (k - .5) * 2), -B - 9, B + 9), ex = at + s * 9 - (s < 0 ? w * drop : w * drop * .3);
    pg(g, [s * (B + 1), hy - 7, s * 3, hy - 7, at + s * 1, y - 3, ex, y + (s < 0 ? 1 : -1)], s < 0 ? shade22(C.coat) : C.coat, 1.8);
    g.strokeStyle = C.coat2; g.lineWidth = 2; g.beginPath(); g.moveTo(s * 3, hy - 6); g.lineTo(at + s * 1, y - 4); g.lineTo(ex, y + (s < 0 ? 0 : -2)); g.stroke();
  }
};
// Drawn in torso space: hip at 0, shoulders at -N, front toward +x
const coatTorso = (g, L, S, B, N) => {
  const C = L.col, k = L.coat, c = C.coat, tr = C.coat2, hem = k == "vest" ? -3 : 4, shut = k == "bomber", gap = shut ? 0 : k == "biker" || k == "vest" ? 1 : .8;
  pg(g, [-B - 2, hem, -B * .98 - 2, -N * .3, -S - 1, -N * .8, -S * .72, -N - 6, -S * .24, -N - 6, -S * .06 * gap, -N * .45, -B * .14 * gap, hem], c, 2);
  pg(g, [S * .62, -N - 6, S * .8, -N - 6, S + 1, -N * .76, B + 2, -N * .3, B + 2, hem, B * .4 * gap, hem, S * .42 * gap, -N * .45], shade2(c, -.3), 2);
  pg(g, [-S * .9, -N * .8, -S * .5, -N - 3, -S * .4, -N * .7, -S * .72, -N * .34], shade2(c, .3), 0);
  if (shut) { pg(g, [-S * .2, -N - 6, S * .6, -N - 6, S * .3, -N * .2, B * .2, hem, -B * .2, hem], c, 0); g.fillStyle = tr; g.fillRect(S * .1, -N * .9, 2, N * .9); pg(g, [-B - 2, -5, B + 2, -5, B + 1, hem, -B - 1, hem], shade22(c), 1.4); }
  else if (k == "vest" || k == "duster") { g.fillStyle = tr; for (let i = 0; i < 3; i++) g.fillRect(S * .46, -N * .56 + i * 10, 3, 3); g.fillRect(-B * .8, -N * .26, B * .5, 2.2); }
  if (k == "biker") { g.strokeStyle = tr; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-B * .2, hem); g.lineTo(S * .06, -N * .5); g.moveTo(-B * .86, -N * .24); g.lineTo(-B * .34, -N * .36); g.stroke(); }
  if (k == "trench") { pg(g, [-B - 3, -8, B + 3, -8, B + 3, 0, -B - 3, 0], tr, 1.4); pg(g, [1, -9, 9, -9, 9, 1, 1, 1], shade22(tr), 1.2); g.fillStyle = tr; for (const y of [-.62, -.46]) g.fillRect(-S * .34, N * y, 3.2, 3.2); }
  if (k == "blazer") pg(g, [-S * .74, -N * .66, -S * .48, -N * .68, -S * .52, -N * .54], tr, 0);
};
// Lapels and collar sit over the neck line
const coatCollar = (g, L, S, N) => {
  const C = L.col, k = L.coat, c = C.coat, tr = C.coat2;
  if (k == "fur") { for (const [x, y, r] of [[-S * .78, -N * .9, 6], [-S * .54, -N - 3, 6.4], [-S * .2, -N - 4, 5.4], [S * .66, -N - 3, 5.6], [S * .9, -N * .9, 4.8], [-S * .34, -N * .84, 4.6]]) orb3(g, x, y, r, tr); return; }
  if (k == "bomber") { pg(g, [-S * .42, -N - 9, S * .7, -N - 9, S * .6, -N - 2, -S * .3, -N - 2], tr, 1.4); return; }
  const up = k == "duster" || k == "trench" ? 9 : 2;
  pg(g, [-S * .56, -N - 3 - up, -S * .1, -N - 5, -S * .02, -N * .62, -S * .44, -N * .72], tr, 1.6);
  pg(g, [S * .92, -N - 3 - up * .7, S * .56, -N - 5, S * .34, -N * .62, S * .82, -N * .72], shade22(tr), 1.6);
};

// A burning head: its normal eyes are left out, and where the head was drawn is kept for the fire ones (see emberEyes)
let headAt = null;
const headLit = (L) => !!L.burn && L.burn.includes("head");
// Where a fighter's two eyes are right now, as [forward, up-from-floor] pairs. Follows the drawn head.
const eyesOf = (f) => {
  const c = f.c, L = c.look, p = f.p;
  if (!L) return [[14 * c.s, -112 * c.s], [22 * c.s, -112 * c.s]];
  const s = 1.1 * L.tall, T0 = LEGL * L.leg, leg = (u, l) => Math.cos(u) * T0 + Math.cos(l) * T0, br = f.air ? 0 : Math.sin(T * .09);
  const hy = -Math.max(leg(p[5], p[6]), leg(p[7], p[8]), f.air ? 46 : 0) - 5 + br * .8 - (c.hover ? c.hover + Math.sin(T * .07) * 3 : 0);
  const x0 = Math.sin(p[0]) * TORL + 3, y0 = hy - Math.cos(p[0]) * TORL - 1 + br, a = p[0] * .3, k = HEADZ * L.head;
  const up = 12.4 - (L.eyeY || 0), gap = L.eyeG || 0; return [3 + (L.eyeX || 0) - gap, 10.6 + (L.eyeX || 0) + gap * .3].map((ex) => [s * (x0 + k * (Math.cos(a) * ex + Math.sin(a) * up)), s * (y0 + k * (Math.sin(a) * ex - Math.cos(a) * up))]);
};
const drawCustom = (g, c, p, t, f) => { const d = dressed(c.look); MATS = d.map; try { bodyOf(g, d.L == c.look ? c : { ...c, look: d.L }, p, t, f); } finally { MATS = null; } };
const bodyOf = (g, c, p, t, f) => {
  heldShield = null;
  mirrored = f.dir < 0;
  const L = c.look, C = L.col, d0 = armed(f, c.custom), [m0, wide] = BUILD[L.build], m = m0 * lerp(1, L.girth, .55) * lerp(1, L.muscle, .22), MU = clamp(BULK[L.build] * L.muscle * (L.form == "feminine" ? .7 : 1), .1, 1.8), s = 1.1 * L.tall, T = LEGL * L.leg, A = ARML * L.armlen, N = TORL, wl = wide * .5 + .5, HB = (m0 < .9 ? 8.6 : m0 > 1.3 ? 15.4 : m0 > 1.1 ? 11.8 : 10.4) * wl * lerp(1, L.girth, .95), { lx: LX, top: HT } = hipAt(L);
  g.save(); g.scale(s, s);
  // Skeleton: the same joints and pose angles as the roster
  const lg = (u, l) => [Math.sin(u) * T, Math.cos(u) * T, Math.sin(u) * T + Math.sin(l) * T, Math.cos(u) * T + Math.cos(l) * T, l], F = lg(p[5], p[6]), K = lg(p[7], p[8]);
  const br = f.air ? 0 : Math.sin(t * .09), hy = -Math.max(F[3], K[3], f.air ? 46 : 0) - 5 + br * .8 - (c.hover ? c.hover + Math.sin(t * .07) * 3 : 0);
  if (f.rot) { g.translate(0, -48 + Math.min(1, Math.abs(f.rot) / 1.5) * (f.air ? 0 : 34)); g.rotate(f.rot); g.translate(0, 48); }
  const cx = Math.sin(p[0]) * N, cy = hy - Math.cos(p[0]) * N, sh = (12.4 + 4 * (wide - .82) / .48 * 1.4) * L.shoulders * (.62 + wl * .4) * lerp(1, L.girth, .3) * lerp(1, L.muscle, .12) * (L.form == "feminine" ? .9 : 1), wind = clamp((f.vx || 0) * (f.dir || 1) * 2, -12, 16) + Math.sin(t * .1) * 2 + (f.air ? -clamp(f.vy || 0, -6, 6) * .4 : 0);
  const arm = (u, l, o) => { const x = cx + o, y = cy + 6 + br, ex = x + Math.sin(u) * A, ey = y + Math.cos(u) * A; return [x, y, ex, ey, ex + Math.sin(l) * A, ey + Math.cos(l) * A]; }, D = (k, d) => d ? shade22(k) : k;
  const coats = worn(L, "coat").filter((V) => COATS[V.coat]), coat = coats.length > 0, outer = coats.filter((V) => COATS[V.coat][1]).pop(), sleeved = !!outer, SC = (outer || L).col, arms2 = worn(L, "armor"), hasA = (...k) => arms2.find((V) => k.includes(V.armor)), plate = !!hasA("full"), isPad = (V) => ["pads", "lamellar", "spiked", "mechp", "full"].includes(V.armor) || !!PADS[V.armor], pads = arms2.some(isPad), chest = !!hasA("chest", "full"), knees = hasA("knees", "mechp", "full"), robe = L.torso == "robe", dress = L.torso == "dress";
  const xf = c.gear && c.gear.startsWith("x_"), gone = f.hide || "";
  // Behind the body. f.only draws a single piece (a hand or the head) for limbs that stretch.
  if (!f.only) {
  if (xf) formBehind(g, c, cx, cy, hy, t);
  if (rigEquipped(c.custom) || f.rigOut) drawRig(g, c.custom, cx, cy, t, f);
  if (tailArmed(c.custom) && !f.stingOut) curlTail(g, c.custom, -3, hy - 8, t);
  worn(L, "tail").forEach((V, i) => { if (V.tail != "none" && !(V.tail == "scorpion" && tailArmed(c.custom))) tailFx(g, V, -HB * .7 - i * 2, hy - 2 - i * 5, t + i * 23, wind + i * 5); });
  for (const V of worn(L, "back")) { const L = V, C = V.col;
  if (BACKS[L.back]) { g.save(); g.translate(cx - 5, cy + 9 + L.backy); BACKS[L.back](g, C, t, Math.sin(t * (f.flying ? .4 : .11)) * (f.flying ? .34 : .1), L.backz); g.restore(); }
  if (L.back == "wings" || L.back == "jetpack") customBack(g, { back: L.back, c2: C.back, c3: C.belt }, cx, cy + 6, t, f); }
  for (const V of coats) coatBack(g, V, hy, HB, wind, t);
  for (const V of worn(L, "back")) { const L = V, C = V.col;
  if (L.back == "cape") { const wy = L.capeat == "waist" ? hy + 2 : cy + 4, wx = L.capeat == "waist" ? 0 : cx; cloak(g, wx, wy, wind, t, C.back, C.back2, { l: L.capel, w: L.capew * (L.capeat == "neck" ? .8 : 1), k: L.capes, waist: L.capeat == "waist" }); emblemAt(g, L, "back", wx - 34 * L.capew - wind * 1.4, lerp(wy, -4, .5 * L.capel), 11); } }
  if (robe) for (let i = 0; i < 3; i++) lock(g, -4 + i, hy - 6, -18 - i * 5 - wind * 1.8, hy + 28 + i * 6 + Math.sin(t * .1 + i) * 4 - Math.abs(wind), 8, i % 2 ? shade22(C.top) : C.top, -5);
  for (const V of worn(L, "belt")) if (V.belt == "sash") locks(g, V.col.belt, [[-6, hy, -22 - wind * 1.6, hy + 22 + Math.sin(t * .12) * 4, 4.4, -5], [-6, hy, -14 - wind * 1.3, hy + 27 + Math.sin(t * .12 + 1) * 4, 4, -4]]);
  }
  // Which hand holds the weapon: the near one (right) or the far one (left). The shield takes the other.
  const lefty = d0 && d0.hand == "left", main = lefty ? 0 : 1;
  const carrying = !f.rodCast && carriesBoth(c.custom), salvo = !!d0 && gunnerCastHands(f);
  const hand = (x, y, a, front, d) => {
    g.save(); g.translate(x, y); g.rotate(-a);
    const heldWeapon = salvo ? "gunpistol" : carrying ? front == main ? c.custom.wp : heavyWp(c.custom) : "";
    if (heldWeapon && heldWeapon != "none") {
      g.save();
      g.scale(d0.wsz || 1, d0.wsz || 1);
      drawWeapon(g, { ...d0, wp: heldWeapon }, t, f);
      g.restore();
    } else if (!carrying && !salvo && d0 && d0.wp != "none" && !["relic", "claws", "arms", "rings", "tentw"].includes(d0.wp) && (front == main || d0.wp == "twin" || d0.wp == "flamechain" || d0.wp == "webshot" || d0.wp == "armblast" || d0.wp == "spellbolt" || d0.wp == "metalw" || d0.wp == "sigilw" || FIREWP[d0.wp] || d0.wp == "shrinker" || d0.wp == "grower" || d0.wq == 2 && PAIRED[d0.wp])) { const z = d0.wsz || 1, keep = MATS; if (d0.wfin && d0.wfin != "none") { MATS = new Map(MATS || []); const q = { m: d0.wfin }; for (const v of [d0.wc, shade22(d0.wc), shade2(d0.wc, -.1), shade2(d0.wc, .5)]) MATS.set(v, q); } g.save(); g.scale(z, z); drawWeapon(g, d0, t, f); g.restore(); MATS = keep; }
    const HK = handKind(L, d), rk = d ? L.armF : L.armN, z = (5.4 + m * 1.7 + (HK == "gaunt" ? 1.6 : HK == "mechg" ? 3.4 : 0)) * L.handz, col = HK == "bare" || HK == "fingerless" || HK == "bracers" ? C.skin : HK == "wraps" ? mixHex(C.hands, "#f0e8d8", .5) : C.hands;
    const armedHand = heldWeapon ? heldWeapon != "none" : d0 && d0.wp != "none" && !["relic", "claws", "arms", "rings", "cards", "onecard", "tentw", "sigilw"].includes(d0.wp) && front == main; const grip = armedHand ? 0 : f.hd || 0; if (rk != "none") roboHand(g, rk, z * .92, C, grip, d); else if (HK == "mechg") roboHand(g, "mech", z * .92, C, grip, d); else { fistOf(g, z * .92, D(col, d), grip); handMore(g, HK, z, C, d, D); }
    if (rk == "none" && HK == "gaunt") pg(g, [-z, -z * 1.3, z, -z * 1.3, z * .9, -z * .4, -z * .9, -z * .4], D(C.armor, d), 1.2);
    if (front && d0 && ringOn(d0)) { const k = d0.rc1 || (RINGS[d0.ring] || RINGS.determination).c1, hi = d0.rc2 || (RINGS[d0.ring] || RINGS.determination).c2, q = d0.rstyle; g.fillStyle = k; g.fillRect(-z * .95, z * .05, z * 1.9, q == "twin" ? 1.8 : 3); if (q == "twin") g.fillRect(-z * .95, z * .5, z * 1.9, 1.8); g.fillStyle = hi; if (q == "signet") g.fillRect(z * .05, -z * .15, 5, 5); else if (q == "gem") pg(g, [z * .35, -z * .55, z * .75, z * .1, z * .35, z * .7, -z * .05, z * .1], hi, 1); else g.fillRect(z * .2, z * .1, 2.4, 2.4); }
    if (!salvo && front == main && d0 && d0.wp == "relic") drawRelic(g, d0, z, t, f.st == "atk");
    if (!salvo && d0 && d0.wp == "rings" && f.ro != "rings") drawRings(g, d0, z, t, f.st == "atk");
    if (!salvo && d0 && d0.wp == "claws") drawClaws(g, d0, z);
    g.restore();
  };
  const doArm = (q, d, fr) => {
    const HK = handKind(L, d), rk = d ? L.armF : L.armN, r = 5 * wl * m, a = Math.atan2(q[4] - q[2], q[5] - q[3]), bare = D(C.skin, d), cloth = D(robe ? C.top : C.sleeve, d), lx = (k) => lerp(q[2], q[4], k), ly = (k) => lerp(q[3], q[5], k);
    const mu = MU, padHere = pads && (L.padside == "both" || L.padside == (d ? "far" : "near")), loose = rk != "none" ? 0 : L.sleeves == "long" && LOOSE[L.torso] ? 1 : 0; if (rk != "none") { const R = ROBO[rk] || ROBO.mech; R(g, q[2], q[3], q[4], q[5], r + 1.2, C, d); R(g, q[0], q[1], q[2], q[3], r + 2, C, d); } else flesh2(g, ["upper", q[0], q[1], r + 1.2, q[2], q[3], r + .1, L.sleeves == "none" || L.sleeves == "short" ? bare : cloth, mu, loose], ["fore", q[2], q[3], r + .3, q[4], q[5], r - (m < .9 ? 1.3 : .3), L.sleeves == "long" ? cloth : bare, mu, loose]);
    if (rk == "none") {
    if (L.sleeves == "short") tube(g, q[0], q[1], r + 2.4, lerp(q[0], q[2], .66), lerp(q[1], q[3], .66), r + 1.8, cloth, 1);
    if (L.sleeves == "long" && ["shirt", "suit", "jacket"].includes(L.torso)) tube(g, lx(.84), ly(.84), r - .6, lx(.96), ly(.96), r - .4, D(L.torso == "suit" ? C.top2 : shade22(C.sleeve), d), 0);
    }
    if (sleeved) { const cc = D(SC.coat, d); flesh2(g, ["upper", q[0], q[1], r + 2.2, q[2], q[3], r + 1.2, cc, mu, 1], ["fore", q[2], q[3], r + 1.4, lx(.9), ly(.9), r + 1.6, cc, mu * .6, 1]); tube(g, lx(.76), ly(.76), r + 1.2, lx(.9), ly(.9), r + 1.3, D(SC.coat2, d), 1); }
    if (!d && !(rk != "none" && !sleeved)) { const y = sleeved ? SC.coat : L.sleeves == "long" || L.sleeves == "short" ? cloth : L.torso == "bare" ? C.skin : ""; if (y) yoke(g, q, r + (sleeved ? 1.6 : 1), y, cx, cy); }
    if (rk == "none") {
    if (HK == "bracers") { const e = D(C.hands, d); plateLimb(g, q[2], q[3], q[4], q[5], r + .6, e, .24, .9); }
    if (hasA("mechp")) plateLimb(g, q[2], q[3], q[4], q[5], r + 1, D(C.armor, d), .12, .88, C.glow2);
    if (HK == "claws" || HK == "studded" || HK == "gloves" && L.sleeves != "long") { const e = D(C.hands, d); flesh2(g, ["fore", lx(.58), ly(.58), r + .7, q[4], q[5], r + .2, e, .2, 0]); }
    if (HK == "gaunt" || plate) tube(g, lx(.28), ly(.28), r + 1, lx(.86), ly(.86), r + 1.2, D(C.armor, d), 1);
    if (HK == "wraps") for (let i = 2; i < 6; i++) { g.strokeStyle = D(mixHex(C.hands, "#f0e8d8", .5), d); g.lineWidth = 2.6; const x = lx(i / 6), y = ly(i / 6); g.beginPath(); g.moveTo(x - Math.cos(a) * r, y + Math.sin(a) * r - 1); g.lineTo(x + Math.cos(a) * r, y - Math.sin(a) * r + 1); g.stroke(); }
    if (HK == "long") { const e = D(C.hands, d), ex = lerp(q[0], q[2], .72), ey = lerp(q[1], q[3], .72); tube(g, ex, ey, r + .9, q[2], q[3], r + .5, e, 1.4); tube(g, q[2], q[3], r + .6, q[4], q[5], r - .2, e, 1.6); cuff(g, ex, ey, q[2] - q[0], q[3] - q[1], r + .9, D(C.top2, d)); }
    }
    if (!d) emblemAt(g, L, "armN", lx(.45), ly(.45), 5);
    hand(q[4] + Math.sin(a) * 4, q[5] + Math.cos(a) * 4, a, fr, d);
    for (const V of arms2) { const L = V, C = V.col, padHere = pads && isPad(V) && (V.padside == "both" || V.padside == (d ? "far" : "near"));
    if (padHere && PADS[L.armor]) PADS[L.armor](g, q[0], q[1], (10.6 + m * 1.6) * L.padz, D(C.armor, d), C);
    else if (padHere) { const z = (10.5 + m * 1.4) * L.padz, e = D(C.armor, d); pg(g, [q[0] - z, q[1] + 4, q[0] - z * .9, q[1] - z * .6, q[0], q[1] - z, q[0] + z * .9, q[1] - z * .4, q[0] + z, q[1] + 5, q[0], q[1] + 1], e); pg(g, [q[0] - z * .7, q[1] - z * .4, q[0], q[1] - z * .8, q[0] + z * .3, q[1] - z * .5, q[0] - z * .4, q[1]], shade2(e, .4), 0);
      if (L.armor == "spiked") for (const [sx, sy] of [[-.8, -.5], [0, -1], [.75, -.55]]) pg(g, [q[0] + sx * z - 3, q[1] + sy * z + 2, q[0] + sx * z * 1.6, q[1] + sy * z - 9, q[0] + sx * z + 3, q[1] + sy * z + 2], shade2(e, .3), 1.2);
      if (L.armor == "lamellar") for (let i = 0; i < 3; i++) pg(g, [q[0] - z * .8, q[1] - 1 + i * 4, q[0] + z * .5, q[1] - 1 + i * 4, q[0] + z * .6, q[1] + 3 + i * 4, q[0] - z * .7, q[1] + 3 + i * 4], i % 2 ? shade22(e) : e, 1.2); } }
    emblemAt(g, L, d ? "padF" : "padN", q[0], q[1] + (padHere ? -1 : 3), 6.4, d);
    if (L.decal != "none" && (L.dspot == "shoulders" || L.dspot == "all")) decal(g, L.decal, q[0], q[1] + (pads ? -1 : 3), 5 * L.dsize, d ? shade22(C.decal) : C.decal);
  };
  const leg = (q, o, d) => {
    const r = 7.6 * wl * m, kx = o + q[0], ky = hy + q[1], bx = o + q[2], by = hy + q[3], P1 = D(C.pants, d), sk = D(C.skin, d), high = L.legs == "thigh", S1 = D(high ? C.pants : C.shoes, d), bareLeg = L.legs == "shorts" || L.legs == "loin" || L.legs == "ripped" || L.legs == "skirt" && !dress, rk = d ? L.legF : L.legN, FK = footKind(L, rk), u = (k) => [lerp(kx, bx, k), lerp(ky, by, k)], big = L.legs == "hakama" ? 3.4 : L.legs == "cargo" ? 1.6 : L.legs == "fitted" || L.legs == "armored" ? -.8 : 0;
    if (rk != "none") {
      const R = ROBO[rk] || ROBO.mech; R(g, kx, ky, bx, by - 3, r - .6, C, d); R(g, o, hy, kx, ky, Math.min(r + 1, HT), C, d);
      if (L.legs == "shorts" || L.legs == "ripped") tube(g, o, hy - 1, HT + 1, lerp(o, kx, .7), lerp(hy, ky, .7), r + 2, P1, 1.4);
      g.save(); g.translate(bx, by); g.rotate(footTurn(q[4], -5 - by)); const fz = (.9 + m * .14) * L.footz; if (rk == "beast") FEET2.claw(g, L, D(C.tail, d), fz); else if (rk == "bone") FEET2.claw(g, L, D("#efe4c8", d), fz * .9); else { footOf(g, D(rk == "energy" || rk == "crystal" ? C.glow2 : C.mech, d), "heavy", fz); if (rk == "mech" || rk == "plated") line(g, [-4, 0, 9, 1], C.glow2, 1.8); } g.restore();
      if (!d) emblemAt(g, L, "legN", lerp(o, kx, .5), lerp(hy, ky, .5), 6); else emblemAt(g, L, "legF", lerp(o, kx, .5), lerp(hy, ky, .5), 6, 1); return;
    }
    const mu = MU, loose = L.legs == "hakama" || L.legs == "ripped" ? 1 : L.legs == "cargo" || L.legs == "jeans" || L.legs == "trousers" && LOOSE[L.torso] ? 1 : 0;
    flesh2(g, ["thigh", o, hy - 1, HT + big * .4, kx, ky, r - .4 + big, L.legs == "shorts" || L.legs == "loin" || high ? sk : P1, mu, L.legs == "shorts" || L.legs == "loin" || high ? 0 : loose], ["calf", kx, ky, r - .2 + big, bx, by - 3, r - 1.6 + big * 1.3, bareLeg ? sk : P1, mu, bareLeg ? 0 : loose]);
    if (L.legs == "shorts") tube(g, o, hy - 1, HT + 1, lerp(o, kx, .82), lerp(hy, ky, .82), r + 1.4, P1, 1.4);
    legMore(g, L, C, d, D, { o, hy, kx, ky, bx, by, r, P1, big, wind, t });
    if (!d) emblemAt(g, L, "legN", lerp(o, kx, .5), lerp(hy, ky, .5), 6); else emblemAt(g, L, "legF", lerp(o, kx, .5), lerp(hy, ky, .5), 6, 1);
    if (high) {
      const hx = lerp(o, kx, .8), hy2 = lerp(hy, ky, .8);
      tube(g, o, hy - 4, HT, o + (kx - o) * .03, hy - 3, HT, P1, 1.2); tube(g, hx, hy2, r + .7, kx, ky, r - .6, P1, 1.6); tube(g, kx, ky, r - .6, bx, by - 3, r - 2.6, P1, 1.6);
      cuff(g, lerp(o, kx, .57), lerp(hy, ky, .57), kx - o, ky - hy, r - .2, D(C.top2, d)); g.strokeStyle = D(C.top2, d); g.lineWidth = 2; g.beginPath(); g.moveTo(kx + 3, ky + 2); g.lineTo(bx + 2, by - 7); g.stroke();
    }
    for (const V of lay(L, "legs")) {
      const P2 = D(V.col.pants, d), t2 = D(V.col.top2, d); if (V.legs == "shorts") tube(g, o, hy - 1, HT + 1.4, lerp(o, kx, .82), lerp(hy, ky, .82), r + 2, P2, 1.4);
      if (V.legs == "thigh") { const hx = lerp(o, kx, .8), hy2 = lerp(hy, ky, .8); tube(g, hx, hy2, r + 1.2, kx, ky, r, P2, 1.6); tube(g, kx, ky, r, bx, by - 3, r - 2, P2, 1.6); cuff(g, lerp(o, kx, .57), lerp(hy, ky, .57), kx - o, ky - hy, r + .3, t2); g.strokeStyle = t2; g.lineWidth = 2; g.beginPath(); g.moveTo(kx + 3, ky + 2); g.lineTo(bx + 2, by - 7); g.stroke(); }
    }
    if (L.legs == "jeans") { const [x, y] = u(.8); tube(g, x, y, r - 1.6, ...u(.92), r - 1.4, shade2(P1, .3)[0] == "#" ? P1 : mixHex(C.pants, "#ffffff", d ? .12 : .28), 0); }
    if (L.legs == "cargo") pg(g, [lerp(o, kx, .5) - 3, lerp(hy, ky, .5) - 3, lerp(o, kx, .5) + 6, lerp(hy, ky, .5) - 3, lerp(o, kx, .5) + 6, lerp(hy, ky, .5) + 7, lerp(o, kx, .5) - 3, lerp(hy, ky, .5) + 7], shade22(P1), 1.2);
    if (!high && (FK == "boots" || FK == "heavy" || FK == "tall" || FK == "rocket" || FK == "split")) flesh2(g, ["calf", ...u(FK == "tall" ? .1 : .4), r + .5, bx, by - 3, r - .9, S1, .3, 0]);
    g.save(); g.translate(bx, by); g.rotate(footTurn(q[4], -5 - by)); if (FEET2[FK]) { g.save(); FEET2[FK](g, L, FK == "hoof" ? P1 : sk, (.86 + m * .14) * L.footz); g.restore(); } else footOf(g, S1, FK, (.86 + m * .14) * L.footz); if (FK == "split") line(g, [11, 1, 17, 3.4], ink(S1), 1.4); if (FK == "rocket") { pg(g, [-9, -3, -3, -4, -3, 4, -9, 4], D(C.armor, d), 1.3); line(g, [0, -3, 9, 0], C.glow2, 1.6); rocketFire(g, f.air || f.flying, t); }
    if (FK == "heavy") pg(g, [-2, -7, 8, -5, 17, 0, 6, 1.6], D(C.armor, d), 1.3); g.restore();
    if (!high && (FK == "boots" || FK == "heavy" || FK == "tall")) { const [x, y] = u(FK == "tall" ? .14 : .44); curve(g, x - r * .9, y + 1, x, y + 3, x + r * .9, y + 1, mixHex(S1, "#ffffff", .3), 1.8); }
    const kd = () => { if (L.decal != "none" && (L.dspot == "knees" || L.dspot == "all")) decal(g, L.decal, kx + 1, ky, 4.4 * L.dsize, D(C.decal, d)); };
    if (knees) { const e = D(knees.col.armor, d); kneeOf(g, kx, ky, r, e); }
    kd();
  };
  const headSpace = (draw) => { g.save(); g.translate(cx + 3, cy - 1 + br); g.rotate(p[0] * .3); g.scale(HEADZ * L.head, HEADZ * L.head); if (f.portrait || headLit(L)) headAt = { m: g.getTransform(), L }; draw(); g.restore(); };
  if (f.only == "hand") { hand(0, 0, f.ha || 0, 1, 0); g.restore(); return; }
  if (f.only == "head") { g.scale(HEADZ * L.head, HEADZ * L.head); hairBack(g, L, t, wind); drawHead(g, L, t, wind, f, true); g.restore(); return; }
  if (!gone.includes("h")) headSpace(() => hairBack(g, L, t, wind));
  // One shield only: none on the arm while it is out, or while it is the weapon in the other hand
  const own = c.custom, held = d0 && d0.shield != "none" && !f.noShield && f.ro != "shield" && d0.wp != "shieldw" && own?.wp != "shieldw", up = held && (f.st == "block" || f.st == "crouch" && f.ix * f.dir < 0), bk = up ? [.6, 1.9] : [p[3], p[4]], swap = lefty && f.st == "atk" && f.mv && !f.mv.sup && !f.mv.sh, calm2 = !f.st || f.st == "idle" || f.st == "walk";
  // A left-handed attack swings the far arm instead
  const bp2 = up && lefty ? [.25, 1.45] : swap ? [p[1], p[2]] : bk, fp2 = up ? (lefty ? [.6, 1.9] : [.25, 1.45]) : swap ? [p[3], p[4]] : [p[1] - (calm2 ? .42 : 0), p[2] - (calm2 ? .62 : 0)];
  const bq = arm(bp2[0], bp2[1], sh * 1.02), fq = arm(fp2[0], fp2[1], -sh * 1.14), sq = lefty ? fq : bq, sa = lefty ? fp2 : bp2;
  if (!gone.includes("f")) doArm(bq, 1, 0); leg(K, -LX, 1); leg(F, LX, 0);
  if (L.legs == "hakama" || L.legs == "loin" || L.torso == "tunic") hemMore(g, L, C, { hy, F, K, LX, HB, wind, t });
  for (const V of lay(L, "legs")) if (V.legs == "hakama" || V.legs == "loin") hemMore(g, { ...V, torso: "tee" }, V.col, { hy, F, K, LX, HB, wind, t });
  // Skirt or dress hem follows both thighs, so it never floats
  for (const V of worn(L, "legs")) { const dr = dress && V == L, C = V.col; if (V.legs == "skirt" || dr) { const k = dr ? .86 : .66, a = [-LX + K[0] * k, hy + K[1] * k], b = [LX + F[0] * k, hy + F[1] * k], l = a[0] < b[0] ? a : b, r = a[0] < b[0] ? b : a, q = 9 * wl * m, col = dr ? C.top : C.pants; pg(g, [-q, hy - 5, q, hy - 5, r[0] + q * .95, r[1] + 3, (l[0] + r[0]) / 2, Math.max(l[1], r[1]) + 7, l[0] - q * .95 - wind * .3, l[1] + 3], col); pg(g, [-q * .8, hy - 3, -q * .1, hy - 3, l[0] + q * .1, l[1] + 3, l[0] - q * .7 - wind * .3, l[1] + 2], shade2(col, .3), 0); pg(g, [q * .5, hy - 3, q, hy - 3, r[0] + q * .9, r[1] + 3, r[0] + q * .2, r[1] + 5], shade2(col, -.42), 0); } }
  for (const V of coats) coatFront(g, V, hy, HB, wind, F, K, LX, T);
  if (!gone.includes("h")) headSpace(() => neckOf(g, L));
  // Standing or walking, the front fist rides low so the chest and outfit stay visible
  const calm = !f.st || f.st == "idle" || f.st == "walk";
  // Torso
  g.save(); g.translate(0, hy); g.rotate(p[0]);
  const S = sh + 5.5, B = HB, Z = L.torso == "bare" || L.torso == "wrapped" ? C.skin : L.torso == "mech" ? C.mech : C.top, Y = C.top2, bp = shapeTorso(torsoPath(S, B, N, LOOSE[L.torso] ? .3 : Math.min(1.3, MU)), L, S, B, N), neckline = (dp, col) => pg(g, [-S * .3, -N - 6, S * .62, -N - 6, S * .2, -N * dp], col, 1), hem = () => { g.fillStyle = shade2(Z, -.42); g.fillRect(-S, -1.6, S * 2, 1.6); };
  if (L.torso == "hoodie" && L.hat != "hood") pg(g, [-S * .95, -N + 3, -S * .9, -N - 9, 0, -N - 10, S * .5, -N - 3, 0, -N + 6], shade22(Z));
  g.save(); blob(g, bp); g.strokeStyle = ink(Z); g.lineWidth = 3; g.stroke(); g.fillStyle = Z; g.fill(); g.clip(); finish(g, Z, -S, -N - 8, S * 2, N + 14);
  const topDetail = (L, Z, Y) => {
  const C = L.col, robe = L.torso == "robe", dress = L.torso == "dress", hem = () => { g.fillStyle = shade2(Z, -.42); g.fillRect(-S, -1.6, S * 2, 1.6); };
  if (TOPS[L.torso]) TOPS[L.torso](g, C, S, B, N, Z, Y, t);
  const fold = () => { g.strokeStyle = shade2(Z, -.42); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-S * .7, -N * .5); g.lineTo(-S * .1, -N * .42); g.moveTo(-B * .8, -N * .2); g.lineTo(0, -N * .26); g.stroke(); };
  if (L.torso == "tank") { pg(g, [-S, -N - 8, -S * .5, -N - 8, -S * .66, -N * .66, -S - 2, -N * .6], C.skin, 1.2); pg(g, [S + 2, -N - 8, S * .8, -N - 8, S * .86, -N * .66, S + 2, -N * .6], shade22(C.skin), 1.2); neckline(.74, C.skin); hem(); }
  if (L.torso == "turtle") { pg(g, [-S * .34, -N - 9, S * .64, -N - 9, S * .56, -N * .86, -S * .24, -N * .86], Y, 1.4); g.fillStyle = shade2(Z, -.42); for (let i = 0; i < 3; i++) g.fillRect(-S * .7, -N * .62 + i * 9, S * 1.2, 1.4); hem(); }
  if (L.torso == "plaid") { g.fillStyle = shade2(Z, -.34); for (let i = 0; i < 3; i++) g.fillRect(-S - 2, -N * .7 + i * 11, S * 2 + 4, 3.4); for (let i = 0; i < 3; i++) g.fillRect(-S * .62 + i * S * .56, -N - 8, 3.4, N + 16); g.fillStyle = Y; for (let i = 0; i < 3; i++) g.fillRect(-S - 2, -N * .7 + i * 11 + 4.4, S * 2 + 4, 1.4); neckline(.8, C.skin); }
  if (L.torso == "tee" || dress) { neckline(.84, C.skin); fold(); if (!dress) hem(); }
  if (L.torso == "stripe") { g.fillStyle = Y; for (let i = 0; i < 4; i++) g.fillRect(-S - 2, -N * .82 + i * 9, S * 2 + 4, 4); g.globalAlpha = .4; pg(g, [S * .25, -N - 8, S + 4, -N - 8, S + 4, 8, B * .2, 8, S * .35, -N * .5], "#120b16", 0); g.globalAlpha = 1; neckline(.86, C.skin); }
  if (L.torso == "polo" || L.torso == "shirt") { neckline(.78, C.skin); pg(g, [-S * .5, -N - 6, -S * .1, -N - 6, S * .2, -N * .72, -S * .3, -N * .8], Y, 1.2); pg(g, [S * .76, -N - 6, S * .5, -N - 6, S * .2, -N * .72, S * .62, -N * .8], Y, 1.2); g.fillStyle = shade2(Z, -.42); g.fillRect(S * .2 - .8, -N * .72, 1.6, L.torso == "polo" ? N * .22 : N); g.fillStyle = Y; for (let i = 0; i < (L.torso == "polo" ? 2 : 4); i++) g.fillRect(S * .2 + 1, -N * .64 + i * 7, 2, 2); }
  if (L.torso == "hoodie") { neckline(.86, C.skin); pg(g, [-B * .7, -N * .3, B * .7, -N * .3, B * .95, -2, -B * .95, -2], shade22(Z), 1.2); g.fillStyle = Y; g.fillRect(-1, -N * .88, 1.7, 12); g.fillRect(S * .36, -N * .88, 1.7, 10); }
  if (L.torso == "jacket" || L.torso == "suit") {
    pg(g, [-S * .26, -N - 8, S * .66, -N - 8, S * .5, -N * .4, B * .34, 8, -B * .2, 8, -1, -N * .4], Y, 0); neckline(L.torso == "suit" ? .92 : .8, C.skin);
    if (L.torso == "suit") { pg(g, [S * .1, -N * .94, S * .34, -N * .94, S * .42, -N * .3, S * .2, -N * .16, S * .02, -N * .3], C.neck, 1.2); pg(g, [-S * .42, -N - 7, -S * .16, -N - 7, S * .12, -N * .28, -B * .2, 8, -S * .5, -N * .5], shade2(Z, .16), 1.2); pg(g, [S * .8, -N - 7, S * .6, -N - 7, S * .36, -N * .28, B * .36, 8, S * .8, -N * .5], shade22(Z), 1.2); }
    else { g.fillStyle = shade2(Z, .4); g.fillRect(-B * .22, -N * .7, 1.8, N); g.fillStyle = shade2(Z, -.5); g.fillRect(B * .4, -N * .7, 1.8, N); pg(g, [-S * .5, -N - 7, -S * .2, -N - 7, -2, -N * .62, -S * .5, -N * .74], shade22(Z), 1.2); pg(g, [S * .84, -N - 7, S * .56, -N - 7, S * .4, -N * .62, S * .8, -N * .74], shade22(Z), 1.2); }
  }
  if (robe) { neckline(.7, C.skin); pg(g, [-S * .5, -N - 7, -S * .1, -N - 7, B * .9, -N * .1, B * .4, 2], Y, 1.2); pg(g, [S * .8, -N - 7, S * .5, -N - 7, S * .02, -N * .62, S * .24, -N * .5], Y, 1.2); }
  if (L.torso == "hero") { pg(g, [-S, -N - 6, S, -N - 6, S * .8, -N * .72, 1, -N * .5, -S * .8, -N * .72], Y, 0); pg(g, [-S, -N * .8, 1, -N * .54, S, -N * .8, S, -N * .7, 1, -N * .42, -S, -N * .7], C.belt, 0); }
  if (L.torso == "astro") {
    // High neck, side panels, a slanted stripe and a shoulder clasp
    pg(g, [-S, -N * .72, -S * .46, -N * .62, -B * .5, -N * .2, -B * .8, 8, -S, 8], Y, 0); pg(g, [S, -N * .72, S * .66, -N * .6, B * .62, -N * .2, B * .86, 8, S, 8], shade2(Y, -.3), 0);
    pg(g, [-S * .7, -N * .94, -S * .34, -N - 2, B * .8, -N * .2, B * .5, -N * .08], C.belt, 1); pg(g, [-S * .3, -N - 8, S * .62, -N - 8, S * .5, -N * .9, -S * .2, -N * .9], shade22(Z), 1.2); orb3(g, -S * .56, -N * .9, 3.4, Y);
  }
  };
  topDetail(L, Z, Y);
  // Tops worn over it: cut lower at the neck and shoulders and shorter at the hem, so the one underneath still shows
  lay(L, "torso").forEach((V, i) => { const q = i * .1, z = V.col.top, cut = [[-S * (.74 - q), -N - 9], [-S * (.34 - q), -N - 9], [-S * .1, -N * (.72 - q)], [S * .3, -N * (.58 - q)], [S * .5, -N * (.74 - q)], [S * (.58 - q * .5), -N - 9], [S * (.86 - q), -N - 9], [S * (.8 - q), -N * .7], [B * 1.2, -N * .3], [B * 1.2, -N * (.13 + q)], [-B * 1.2, -N * (.13 + q)], [-B * 1.2, -N * .3], [-S * (.82 - q), -N * .7]].flat(); g.save(); pg(g, cut, z, 2.4); g.beginPath(); for (let k = 0; k < cut.length; k += 2) g.lineTo(cut[k], cut[k + 1]); g.closePath(); g.clip(); finish(g, z, -S, -N - 8, S * 2, N + 14); topDetail(V, z, V.col.top2); g.restore(); });
  // Muscle shows through tight clothes, folds gather in loose ones
  const show = { hero: 1, tank: .85, astro: .7, tee: .55, stripe: .5, turtle: .6, polo: .35, dress: .4, ...SHOWS }[L.torso] || 0;
  if (!chest && !hasA("scale", "lamellar") && L.torso != "mech" && L.torso != "ribs") { muscles(g, S, B, N, show * (coat ? .5 : 1) * clamp(L.muscle, .3, 1.25), MU); if (L.bust > .05) bustOf(g, S, B, N, L.bust); }
  if (LOOSE[L.torso] || show < .6 && L.torso != "mech" && L.torso != "ribs") { const e = shade2(Z, -.5); curve(g, -B * .9, -N * .3, -B * .3, -N * .2, B * .1, -N * .28, e, 1.2); curve(g, -B * .96, -N * .1, -B * .4, -1, B * .2, -N * .1, e, 1.2); curve(g, -S * .8, -N * .66, -S * .56, -N * .56, -S * .5, -N * .4, e, 1.1); curve(g, B * .92, -N * .22, B * .6, -N * .14, B * .42, -N * .2, e, 1.1); }
  torsoShade(g, S, B, N);
  for (const V of arms2) { const L = V, C = V.col, plate = L.armor == "full", chest = plate || L.armor == "chest";
  if (plate) { pg(g, [-B * .86, -N * .36, B * .8, -N * .36, B * .98, 0, -B * .98, 0], shade22(C.armor), 1.2); pg(g, [-B * .7, -N * .2, B * .66, -N * .2, B * .66, -N * .16, -B * .7, -N * .16], shade2(C.armor, .3), 0); }
  if (chest) { const e = C.armor; pg(g, [-S * .84, -N * .98, S * .84, -N * .98, S * .8, -N * .52, B * .3, -N * .28, -B * .5, -N * .32, -S * .8, -N * .54], e, 1.4); pg(g, [-S * .66, -N * .9, -1, -N * .9, -2, -N * .56, -S * .6, -N * .6], shade2(e, .38), 0); pg(g, [S * .3, -N * .9, S * .74, -N * .9, S * .7, -N * .56, S * .24, -N * .4], shade2(e, -.36), 0); }
  const a = C.armor;
  if (L.armor == "tactical") { pg(g, [-S * .8, -N * .94, -S * .4, -N - 4, -S * .2, -N * .72, S * .5, -N * .72, S * .66, -N - 4, S * .86, -N * .9, B * .96, -3, -B * .96, -3], a, 1.8); for (const x of [-.7, -.14, .42]) pg(g, [B * x, -N * .34, B * x + B * .46, -N * .34, B * x + B * .46, -N * .1, B * x, -N * .1], shade22(a), 1.4); g.fillStyle = shade2(a, .4); g.fillRect(-S * .6, -N * .6, S * 1.2, 2.4); }
  if (L.armor == "harness") { for (const [x0, x1] of [[-.82, .7], [.82, -.7]]) { g.strokeStyle = "#160d14"; g.lineWidth = 7; g.beginPath(); g.moveTo(S * x0, -N * .96); g.lineTo(B * x1, -5); g.stroke(); g.strokeStyle = a; g.lineWidth = 4.4; g.stroke(); } orb3(g, 1, -N * .52, 5, shade2(a, .3)); }
  if (L.armor == "scale") { pg(g, [-S * .84, -N * .96, S * .84, -N * .96, B * .96, -2, -B * .96, -2], shade22(a), 1.6); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const x = -B + i * B * .4 + (j % 2) * B * .2, y = -N * .84 + j * 7; pg(g, [x - 3.4, y, x + 3.4, y, x, y + 6], (i + j) % 3 ? a : shade2(a, .34), 0); } }
  if (L.armor == "lamellar") for (let j = 0; j < 4; j++) { const y = -N * .86 + j * N * .22, q = S * (.86 - j * .07); pg(g, [-q, y, q, y, q * .96, y + N * .18, -q * .96, y + N * .18], j % 2 ? shade22(a) : a, 1.4); g.fillStyle = C.belt; for (let i = -2; i <= 2; i++) g.fillRect(i * q * .38 - 1, y + 2, 2, 3); }
  if (PLATES[L.armor]) PLATES[L.armor](g, C, S, B, N); }
  for (const V of worn(L, "extra")) if (EXTRAS[V.extra]) EXTRAS[V.extra](g, V.col, S, B, N, t);
  for (const V of coats) if (V.coat != "poncho") coatTorso(g, V, S, B, N);
  g.restore();
  // The cowl ends as a yoke across the shoulders, under any coat collar
  if (COWLS[L.hat]) { pg(g, [-S * .56, -N - 6, S * .7, -N - 6, S * .46, -N * .86, S * .14, -N * .74, -S * .3, -N * .86], C.hat, 1.2); pg(g, [-S * .46, -N - 5, -S * .1, -N - 5, -S * .2, -N * .88], shade2(C.hat, .3), 0); }
  const bz = L.beltz != 1; if (bz) { g.save(); g.scale(1, L.beltz); }
  worn(L, "belt").forEach((V, i) => { const L = V, C = V.col; g.save(); g.translate(0, -i * 6.4);
  if (BELTS[L.belt]) BELTS[L.belt](g, C, B, t);
  else if (L.belt == "champion") goldBelt(g, C.belt, B);
  else if (L.belt != "none") { beltOf(g, B, L.belt == "sash" ? C.belt : shade22(C.belt), C.belt, L.belt == "belt"); if (L.belt != "belt") pg(g, [-B - 3, -5, -B + 5, -5, -B + 4, 6, -B - 2, 6], shade22(C.belt), 1.2); }
  g.restore(); });
  if (bz) g.restore();
  // A second logo, worn on the buckle
  if (L.belt != "none" && L.blogo && L.blogo != "none") decal(g, L.blogo, 3.5, L.belt == "champion" ? 1.6 : .5, (L.belt == "champion" ? 3.4 : 4.6) * Math.min(1, L.dsize), C.blogo || "#8a1c10", L.belt == "champion");
  for (const V of worn(L, "neck")) { const L = V, C = V.col; if (L.neck == "chain" || L.neck == "medal") { g.strokeStyle = C.neck; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-S * .4, -N - 3); g.quadraticCurveTo(S * .1, -N * .5, S * .62, -N - 3); g.stroke(); if (L.neck == "medal") orb3(g, S * .12, -N * .66, 4.6, C.neck); } }
  for (const V of worn(L, "extra")) { const L = V, C = V.col;
  if (L.extra == "pouches") for (const x of [-.95, .75]) pg(g, [B * x - 5, 3, B * x + 5, 3, B * x + 4.4, 14, B * x - 4.4, 14], C.extra, 1.5);
  if (L.extra == "spikes") for (let i = 0; i < 5; i++) { const y = -N * (.94 - i * .2), x = -lerp(S, B, i / 4) * .96; pg(g, [x + 3, y - 4, x - 13 + i, y - 7 + i, x + 3, y + 4], C.extra, 1.5); } }
  for (const V of coats) if (V.coat == "poncho") ponchoOf(g, V.col, S, B, N, t);
  emblemAt(g, L, "chest", S * .2, -N * .62, 9); emblemAt(g, L, "belt", 3.5, .5, 6);
  for (const V of coats) if (V.coat != "vest" && V.coat != "poncho" && V.coat != "cardigan") coatCollar(g, V, S, N);
  if (L.decal != "none") {
    const k = L.dsize, at = (x, y, r) => decal(g, L.decal, x, y, r * k, C.decal);
    if (L.dspot == "chest") at(S * .28, -N * .64, 7); if (L.dspot == "pocket") at(S * .55, -N * .72, 5); if (L.dspot == "belt") at(3.5, .5, 5.4);
    if (L.dspot == "all") for (const [x, y] of [[-.55, -.78], [.5, -.72], [-.05, -.42], [.58, -.14], [-.52, -.12]]) at(S * x, N * y, 4.4);
  }
  g.restore();
  for (const V of worn(L, "neck")) if (V.neck == "scarf") locks(g, V.col.neck, [[cx - 2, cy + 2, cx - 34 - wind * 1.8, cy + 2 + Math.sin(t * .13) * 7, 5.6, 7], [cx - 2, cy + 4, cx - 28 - wind * 1.6, cy + 16 + Math.sin(t * .13 + 1) * 7, 4.6, 5]]);
  // Head
  if (!gone.includes("h")) { const g0 = g; over(g, 1.6, 4.4, (g2) => { g = g2; headSpace(() => drawHead(g, L, t, wind, f, true)); }, .5); g = g0; }
  if (xf) formFront(g, c, cx, cy + br, hy, t);
  for (const V of worn(L, "neck")) if (V.neck == "scarf") pg(g, [cx - 10, cy - 2, cx + 13, cy - 3, cx + 12, cy + 6, cx - 9, cy + 7], V.col.neck);
  // The shield is drawn last, over both arms, so no hand or forearm shows through its face
  const shd = () => {
    if (!held) return; if (up) { g.save(); g.translate(sq[4] - 3, sq[5] + 1); g.scale(.82, 1); drawShield(g, d0, 26); g.restore(); return; }
    const x = sq[4] + Math.sin(sa[1]) * 4, y = sq[5] + Math.cos(sa[1]) * 4, w = d0.shield == "tower" ? .75 : d0.shield == "kite" ? .84 : 1;
    g.save(); g.translate(x + 21 * d0.sz * .82 * w - 7, y + 2); g.scale(.82, 1); drawShield(g, d0, 21); g.restore();
  };
  if (!gone.includes("n")) { const g0 = g; over(g, 2.4, 3.6, (g2) => { g = g2; doArm(fq, 0, 1); }); g = g0; } shd(); paintHeldShield(g); g.restore();
};
