// The creator's extension pack. Everything is data: add a row to a table and it shows up in the
// creator, is saved, and is drawn in every pose. Old saves simply get each option's default.
// Anatomy, materials, patterns, robot limbs, faces, tails, more clothes and layered emblems.

const more = (k, rows) => PARTS[k].push(...rows);
// ---------- New slots: [saved value, label]; the first row is the default ----------
Object.assign(PARTS, {
  form: [["natural", "Natural"], ["feminine", "Feminine"], ["robot", "Robot"], ["alien", "Alien"], ["monster", "Monster"], ["skeletal", "Skeleton"]],
  eyefx: [["none", "Normal"], ["glow", "Glowing"], ["robot", "Robot optics"], ["slit", "Slit pupils"], ["void", "Solid black"], ["flame", "Burning"], ["four", "Four eyes"], ["cyclops", "One great eye"]],
  earz: [["human", "Human"], ["pointed", "Pointed"], ["elf", "Long elf"], ["fin", "Fins"], ["cat", "Cat"], ["robot", "Receivers"], ["none", "None"]],
  feat: [["none", "None"], ["antennae", "Antennae"], ["ridges", "Brow ridges"], ["tendrils", "Chin tendrils"], ["mandibles", "Mandibles"], ["thirdeye", "Third eye"], ["gem", "Forehead gem"], ["tusks", "Tusks"], ["snout", "Snout"], ["implant", "Face implant"]],
  half: [["none", "None"], ["ninja", "Ninja mask"], ["bandana", "Bandana"], ["respirator", "Respirator"], ["jawguard", "Steel jaw guard"], ["skulljaw", "Skull jaw"], ["phantom", "Half-face mask"], ["bandage", "Bandaged"]],
  armN: [["none", "Same as body"], ["mech", "Mechanical"], ["plated", "Plated"], ["stone", "Rock"], ["energy", "Pure energy"], ["crystal", "Crystal"], ["bone", "Bone"], ["beast", "Beast claw"], ["cannon", "Arm cannon"]],
  legN: [["none", "Same as body"], ["mech", "Mechanical"], ["plated", "Plated"], ["stone", "Rock"], ["energy", "Pure energy"], ["crystal", "Crystal"], ["bone", "Bone"], ["beast", "Beast leg"]],
  padside: [["both", "Both sides"], ["near", "Near side only"], ["far", "Far side only"]],
  gloveside: [["both", "Both hands"], ["near", "Near hand only"], ["far", "Far hand only"]],
  tail: [["none", "None"], ["cat", "Cat"], ["lizard", "Lizard"], ["devil", "Devil"], ["fox", "Fox"], ["scorpion", "Scorpion"], ["mech", "Mechanical"], ["dragon", "Spiked dragon"]],
  capes: [["full", "Full"], ["half", "One shoulder"], ["split", "Split tails"], ["tattered", "Tattered"], ["collar", "High collar"], ["short", "Mantle"]],
  extra: [["none", "None"], ["circuits", "Glowing circuits"], ["core", "Chest core"], ["vents", "Heat vents"], ["cables", "Cables"], ["pouches", "Pouches"], ["bandolier", "Bandolier"], ["spikes", "Spine spikes"], ["runes", "Glowing runes"], ["trophies", "Bone necklace"]]
});
PARTS.armF = PARTS.armN; PARTS.legF = PARTS.legN;
more("shape", [["angular", "Angular"], ["wide", "Wide jaw"], ["narrow", "Narrow chin"]]);
more("nose", [["flat", "Flat"], ["none", "No nose"]]);
more("eyes", [["almond", "Almond"], ["fierce", "Fierce"], ["tiny", "Small"]]);
more("mouth", [["fangs", "Fangs"], ["grit", "Gritted teeth"], ["grille", "Metal grille"], ["none", "No mouth"]]);
more("glasses", [["goggles", "Goggles"], ["patch", "Eye patch"], ["monocle", "Monocle"], ["scouter", "Eye scanner"], ["cyber", "Cyber eye"], ["blind", "Blindfold"]]);
more("hat", [["wrap", "Head wrap"], ["cowboy", "Cowboy hat"], ["wizard", "Wizard hat"], ["tophat", "Top hat"], ["beret", "Beret"], ["tiara", "Tiara"], ["laurel", "Laurel crown"], ["oni", "Oni mask"], ["skull", "Skull mask"], ["gas", "Gas mask"], ["bot", "Robot head: dome"], ["bot2", "Robot head: angular"], ["bot3", "Robot head: screen"], ["pharaoh", "Royal headdress"], ["plume", "Feather crest"], ["antlers", "Antlers"]]);
more("torso", [["body", "Bodysuit"], ["panel", "Panel suit"], ["vneck", "Deep V suit"], ["chevron", "Chevron suit"], ["split", "Two-tone suit"], ["gi", "Martial arts gi"], ["tunic", "Tunic"], ["mech", "Robot chassis"], ["wrapped", "Wrapped chest"], ["bare", "Bare chest"], ["tactic", "Tactical suit"], ["ribs", "Rib suit"]]);
more("coat", [["lab", "Lab coat"], ["poncho", "Poncho"], ["kimono", "Long kimono"], ["cardigan", "Open cardigan"]]);
more("hands", [["fingerless", "Fingerless"], ["claws", "Clawed gloves"], ["mechg", "Power fists"], ["studded", "Studded gloves"], ["bracers", "Bracers"]]);
more("legs", [["armored", "Armored legs"], ["hakama", "Hakama"], ["ripped", "Torn trousers"], ["loin", "Loincloth"], ["stripe", "Side stripe"]]);
more("feet", [["tall", "Tall boots"], ["rocket", "Rocket boots"], ["bare", "Bare feet"], ["sandals", "Sandals"], ["claw", "Clawed feet"], ["hoof", "Hooves"], ["split", "Ninja boots"]]);
more("belt", [["utility", "Utility belt"], ["rope", "Rope"], ["chain", "Chain"], ["skullb", "Skull buckle"], ["tabard", "Tabard"]]);
more("armor", [["round", "Round shoulders"], ["winged", "Winged shoulders"], ["layered", "Layered shoulders"], ["cuirass", "Muscle cuirass"], ["mechp", "Mech plating"], ["bones", "Bone armor"]]);
more("back", [["tentacles", "Tentacles"], ["feather", "Feathered wings"], ["bat", "Bat wings"], ["mechw", "Steel wings"], ["fairy", "Insect wings"], ["pack", "Backpack"], ["quiver", "Quiver"], ["blades", "Crossed swords"], ["arms", "Tentacles"], ["banner", "War banner"], ["shell", "Shell"], ["reactor", "Reactor pack"]]);
Object.assign(COLORS, { mech: "Robot parts", glow2: "Glow and energy", tail: "Tail", feat: "Face feature", half: "Half mask", extra: "Accent" });
// Sliders: [least, most, label]
Object.assign(RANGES, { head: [.75, 1.35, "Head size"], tall: [.8, 1.22, "Height"], shoulders: [.7, 1.5, "Shoulders"], leg: [.82, 1.2, "Leg length"], girth: [.75, 1.5, "Weight"], muscle: [.2, 1.7, "Muscle"], armlen: [.84, 1.2, "Arm length"], handz: [.7, 1.8, "Hand size"], footz: [.7, 1.7, "Foot size"], hips: [.8, 1.4, "Hips"], bust: [0, 1, "Chest shape"], hatz: [.8, 1.3, "Headwear size"], eyez: [.7, 1.5, "Eye size"], capel: [.4, 1.2, "Cape length"], capew: [.6, 1.5, "Cape width"], tailz: [.6, 1.5, "Tail size"], backz: [.6, 1.4, "Back item size"], padz: [.7, 1.7, "Shoulder pad size"], haty: [-5, 5, "Headwear up or down"], maskz: [.7, 1.3, "Mask coverage"], masky: [-4, 4, "Mask up or down"], glassz: [.75, 1.3, "Glasses size"], backy: [-16, 16, "Back item up or down"], beltz: [.7, 1.5, "Belt size"],
  // Where each part of the face sits. X: across, Y: up or down, Z: size, R: tilt, W: width, G: gap
  mouthZ: [.4, 1.7, "Mouth size"], mouthW: [.6, 1.6, "Mouth width"], mouthY: [-7, 4, "Mouth up or down"], mouthX: [-7, 7, "Mouth back or forward"], mouthR: [-30, 30, "Mouth tilt"],
  eyeY: [-6, 6, "Eyes up or down"], eyeX: [-5, 1.6, "Eyes back or forward"], eyeG: [-2, 3.5, "Space between eyes"], eyeR: [-35, 35, "Eye tilt"],
  browY: [-6, 6, "Eyebrows up or down"], browX: [-5, 1.6, "Eyebrows back or forward"], browZ: [.6, 1.4, "Eyebrow size"], browR: [-30, 30, "Eyebrow tilt"],
  noseY: [-6, 6, "Nose up or down"], noseX: [-5, 5, "Nose back or forward"], noseZ: [.5, 2, "Nose size"],
  earY: [-8, 8, "Ears up or down"], earX: [-6, 6, "Ears back or forward"], earS: [.5, 1.9, "Ear size"], earR: [-45, 45, "Ear tilt"],
  beardY: [-6, 6, "Facial hair up or down"], beardX: [-5, 5, "Facial hair back or forward"], beardZ: [.6, 1.6, "Facial hair size"],
  markY: [-9, 9, "Marks up or down"], markX: [-9, 9, "Marks back or forward"], markZ: [.5, 1.7, "Marks size"], markR: [-90, 90, "Marks tilt"],
  featY: [-9, 9, "Feature up or down"], featX: [-9, 9, "Feature back or forward"], featZ: [.5, 1.8, "Feature size"],
  glassY: [-6, 6, "Glasses up or down"], glassX: [-5, 5, "Glasses back or forward"], maskx: [-5, 5, "Half mask back or forward"] });
Object.assign(SHAPES, { angular: [.8, .7], wide: [1, -.4], narrow: [.02, .8] });

// ---------- Materials and patterns: one of each per slot, freely combined ----------
const SLOTS2 = { skin: "Skin", top: "Top", sleeve: "Sleeves", hands: "Gloves", pants: "Legs", shoes: "Shoes", belt: "Belt", armor: "Armor", hat: "Headwear", back: "Back", coat: "Coat", mech: "Robot parts" };
const MATERIALS = { none: "Plain", leather: "Leather", rubber: "Rubber", metal: "Metal", chrome: "Chrome", glass: "Glass", stone: "Stone", energy: "Energy", glow: "Glowing", satin: "Satin", carbon: "Carbon", rust: "Rusted" };
const PATTERNS = { none: "None", stripes: "Stripes", bands: "Bands", diagonal: "Diagonals", checks: "Checks", dots: "Dots", hex: "Hex cells", scales: "Scales", camo: "Camo", panels: "Panel lines", circuits: "Circuits", tiger: "Tiger", stars: "Stars", flames: "Flames", web: "Web lines", runes: "Runes", worn: "Battle damage", split: "Half and half" };
const MORELOOK = () => ({ layers: [], burn: [], smoke: 0, smokeat: "both", bubz: 0, form: "natural", eyefx: "none", earz: "human", feat: "none", half: "none", armN: "none", armF: "none", legN: "none", legF: "none", padside: "both", gloveside: "both", tail: "none", capes: "full", capeat: "shoulders", extra: "none", girth: 1, muscle: 1, armlen: 1, handz: 1, footz: 1, hips: 1, bust: 0, hatz: 1, eyez: 1, capel: 1, capew: 1, tailz: 1, backz: 1, padz: 1, haty: 0, maskz: 1, masky: 0, glassz: 1, backy: 0, beltz: 1, mouthZ: 1, mouthW: 1, mouthY: 0, mouthX: 0, mouthR: 0, eyeY: 0, eyeX: 0, eyeG: 0, eyeR: 0, browY: 0, browX: 0, browZ: 1, browR: 0, noseY: 0, noseX: 0, noseZ: 1, earY: 0, earX: 0, earS: 1, earR: 0, beardY: 0, beardX: 0, beardZ: 1, markY: 0, markX: 0, markZ: 1, markR: 0, featY: 0, featX: 0, featZ: 1, glassY: 0, glassX: 0, maskx: 0, mat: {}, pat: {}, patc: {}, em: [] });
const MORECOL = { mech: "#8a94a8", glow2: "#3ae0ff", tail: "#8a4a2c", feat: "#8a6a5a", half: "#22242e", extra: "#c8a040" };
const cleanMore = (L, n) => {
  cleanLayers(L.layers, n);
  for (const k in SLOTS2) { if (L.mat && Object.hasOwn(MATERIALS, L.mat[k]) && L.mat[k] != "none") n.mat[k] = L.mat[k]; if (L.pat && Object.hasOwn(PATTERNS, L.pat[k]) && L.pat[k] != "none") n.pat[k] = L.pat[k]; if (L.patc && /^#[0-9a-f]{6}$/i.test(L.patc[k])) n.patc[k] = L.patc[k]; }
  const num = (v, a, b, d) => typeof v == "number" && v >= a && v <= b ? v : d;
  if (Array.isArray(L.em)) n.em = L.em.slice(0, MAXEM).filter((e) => e && typeof e == "object" && (BADGES[e.s] || /^[A-Z0-9]$/.test(e.s) || EMSHAPES[e.s])).map((e) => ({ s: e.s, c: /^#[0-9a-f]{6}$/i.test(e.c) ? e.c : "#ffd23a", x: num(e.x, -1, 1, 0), y: num(e.y, -1, 1, 0), z: num(e.z, .15, 2.4, 1), r: num(e.r, -180, 180, 0), m: e.m ? 1 : 0, o: e.o === 0 ? 0 : 1, at: EMSPOTS[e.at] ? e.at : "chest" }));
};

// While a fighter is drawn, colors of finished slots carry a tiny mark, so any shape filled with them gets the finish
let MATS = null;
const tagged = new WeakMap();
const dressed = (L) => {
  const key = JSON.stringify(L); let d = tagged.get(L); if (d && d.key == key) return d;
  const col = { ...MORECOL, ...L.col }, map = new Map(); let i = 0;
  for (const k in SLOTS2) { i++; const m = L.mat && L.mat[k], p = L.pat && L.pat[k]; if (!m && !p) continue; const n = parseInt(col[k].slice(1), 16) & ~0x030303 | (i & 3) << 16 | (i >> 2 & 3) << 8 | (i & 1); col[k] = "#" + n.toString(16).padStart(6, "0"); const q = { m, p, c: L.patc && L.patc[k] || shade2(col[k], .45), k }; map.set(col[k], q); map.set(shade22(col[k]), { ...q, c: shade22(q.c), dark: 1 }); }
  d = { key, map: map.size ? map : null, L: { ...MORELOOK(), ...L, col } }; tagged.set(L, d); return d;
};
const finishOf = (c) => MATS && MATS.get(c);
// Paints a slot's finish inside the current clip. Box: x, y, w, h in the current space.
const finish = (g, c, x, y, w, h) => {
  const f = finishOf(c); if (!f) return; g.save(); g.lineCap = "butt"; const cx = x + w / 2, cy = y + h / 2, pc2 = f.c, s = Math.max(w, h);
  const each = (step, fn) => { for (let i = -Math.ceil(s / step); i <= s / step; i++) fn(cx + i * step, i); }, grid = (a, b, fn) => { for (let j = Math.floor((y - 2) / b); j * b < y + h + b; j++) for (let i = Math.floor((x - 2) / a); i * a < x + w + a; i++) fn(i * a, j * b, i, j); };
  g.fillStyle = g.strokeStyle = pc2;
  switch (f.p) {
    case "stripes": each(6, (q) => g.fillRect(q - 1.3, y - 2, 2.6, h + 4)); break;
    case "bands": for (let q = y + 3; q < y + h; q += 8) g.fillRect(x - 2, q, w + 4, 3.4); break;
    case "diagonal": g.lineWidth = 2.8; g.beginPath(); each(8, (q) => { g.moveTo(q - s, cy + s); g.lineTo(q + s, cy - s); }); g.stroke(); break;
    case "checks": grid(6, 6, (a, b, i, j) => (i + j) % 2 && g.fillRect(a, b, 6, 6)); break;
    case "dots": grid(6.4, 6.4, (a, b, i, j) => { g.beginPath(); g.arc(a + (j % 2) * 3.2, b, 1.5, 0, TAU); g.fill(); }); break;
    case "hex": g.lineWidth = .9; grid(7, 6, (a, b, i, j) => { g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(a + (j % 2) * 3.5 + Math.cos(k * TAU / 6 + .52) * 3.7, b + Math.sin(k * TAU / 6 + .52) * 3.7); g.stroke(); }); break;
    case "scales": g.lineWidth = 1; grid(6, 4, (a, b, i, j) => { g.beginPath(); g.arc(a + (j % 2) * 3, b, 3.3, .1, Math.PI - .1); g.stroke(); }); break;
    case "camo": grid(11, 9, (a, b, i, j) => { const v = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43.7) % 1; g.fillStyle = v < .5 ? pc2 : shade2(pc2, -.4); g.beginPath(); g.ellipse(a + v * 5, b + v * 4, 5.4, 2.9, v * 6, 0, TAU); g.fill(); }); break;
    case "panels": g.lineWidth = 1.1; g.beginPath(); for (let q = y + h * .2; q < y + h; q += Math.max(9, h * .28)) { g.moveTo(x, q); g.lineTo(cx - 1, q); g.lineTo(cx + 2, q + 3); g.lineTo(x + w, q + 3); } g.moveTo(cx, y); g.lineTo(cx, y + h * .2); g.stroke(); break;
    case "circuits": g.lineWidth = 1; grid(10, 10, (a, b, i, j) => { const v = Math.abs(i * 7 + j * 3) % 3; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 5, b); g.lineTo(a + (v ? 8 : 5), b + (v == 2 ? -4 : 5)); g.stroke(); g.fillRect(a - 1.2, b - 1.2, 2.4, 2.4); }); bloom(g, cx, cy, s * .5, pc2, .22 + .12 * Math.sin(T * .08)); break;
    case "tiger": for (let q = y + 2, i = 0; q < y + h; q += 6, i++) { const l = i % 2; brush(g, l ? x - 1 : x + w + 1, q, cx + (l ? -w * .1 : w * .1), q + 2.4, l ? cx + w * .12 : cx - w * .12, q + 5, 1.5, pc2); } break;
    case "stars": grid(10, 9, (a, b, i, j) => { a += (j % 2) * 5; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.2 : 2.9; g.lineTo(a + Math.sin(k * Math.PI / 5) * r, b - Math.cos(k * Math.PI / 5) * r); } g.fill(); }); break;
    case "flames": for (const [z, v] of [[1, pc2], [.6, shade2(pc2, .5)]]) { g.fillStyle = v; g.beginPath(); g.moveTo(x - 2, y + h + 2); for (let i = 0; i <= 6; i++) { const q = x + w * i / 6; g.quadraticCurveTo(q - w * .05, y + h - h * .3 * z, q + (i % 2 ? 1.6 : -1), y + h - h * (i % 2 ? .62 : .38) * z); g.lineTo(q + w * .08, y + h - h * .16 * z); } g.lineTo(x + w + 2, y + h + 2); g.fill(); } break;
    case "web": g.lineWidth = .8; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); g.stroke(); } for (let r = 4; r < s; r += 4.6) { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i * TAU / 12; g[i ? "quadraticCurveTo" : "moveTo"](...(i ? [cx + Math.cos(a - .26) * r * .84, cy + Math.sin(a - .26) * r * .84] : []), cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke(); } break;
    case "runes": grid(11, 13, (a, b, i, j) => glyph(g, a + (j % 2) * 5, b, 3.4, "runes", Math.abs(i * 3 + j), pc2)); bloom(g, cx, cy, s * .5, pc2, .25); break;
    case "worn": for (let i = 0; i < 7; i++) { const a = x + (i * .618 % 1) * w, b = y + (i * .377 % 1) * h; brush(g, a, b, a + 2, b + 2.6, a + 6, b + 4, .9, "rgba(20,10,20,.7)"); brush(g, a - .6, b - .8, a + 1.6, b + 1.6, a + 5, b + 2.8, .4, "rgba(255,255,255,.55)"); } g.fillStyle = "rgba(30,14,10,.22)"; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + (i * .43 % 1) * w, y + (i * .71 % 1) * h, 4.4, 2.6, i, 0, TAU); g.fill(); } break;
    case "split": g.fillRect(cx, y - 2, w, h + 4); break;
  }
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([a, v]) => q.addColorStop(a, v)); g.fillStyle = q; g.fillRect(x - 2, y - 2, w + 4, h + 4); };
  switch (f.m) {
    case "leather": g.fillStyle = "rgba(20,8,10,.28)"; grid(3.2, 3, (a, b, i, j) => (i * 5 + j * 3) % 4 == 0 && g.fillRect(a, b, 1.3, .9)); lin(x, y, x + w * .8, y + h * .3, [[0, "rgba(255,240,220,.34)"], [.4, "rgba(255,240,220,.05)"], [1, "rgba(20,6,20,.2)"]]); break;
    case "rubber": lin(x, y, x + w, y, [[0, "rgba(0,0,0,.15)"], [.16, "rgba(255,255,255,0)"], [.24, "rgba(255,255,255,.85)"], [.32, "rgba(255,255,255,0)"], [.74, "rgba(0,0,10,.34)"], [.92, "rgba(170,200,255,.35)"], [1, "rgba(0,0,0,.2)"]]); break;
    case "metal": lin(x, y, x + w, y + h * .24, [[0, "rgba(255,255,255,.5)"], [.22, "rgba(255,255,255,0)"], [.42, "rgba(10,10,40,.36)"], [.56, "rgba(255,255,255,.44)"], [.66, "rgba(255,255,255,0)"], [1, "rgba(10,10,40,.46)"]]); break;
    case "chrome": lin(x, y, x + w * .35, y + h, [[0, "rgba(255,255,255,.95)"], [.3, "rgba(150,200,255,.6)"], [.47, "rgba(20,30,70,.85)"], [.52, "rgba(255,236,200,.9)"], [.7, "rgba(190,150,110,.45)"], [1, "rgba(255,255,255,.7)"]]); break;
    case "glass": lin(x, y, x + w, y + h, [[0, "rgba(255,255,255,.6)"], [.3, "rgba(220,245,255,.25)"], [.34, "rgba(255,255,255,.75)"], [.44, "rgba(220,245,255,.18)"], [1, "rgba(120,190,255,.35)"]]); break;
    case "stone": g.strokeStyle = "rgba(14,8,20,.6)"; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const a = x + (i * .618 % 1) * w, b = y + (i * .377 % 1) * h; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 4, b + 3); g.lineTo(a + 2, b + 7); g.lineTo(a + 7, b + 11); g.stroke(); } grid(4, 4, (a, b, i, j) => { const v = Math.abs(Math.sin(i * 9.1 + j * 5.3)); if (v > .55) { g.fillStyle = v > .8 ? "rgba(255,255,255,.3)" : "rgba(10,6,20,.26)"; g.fillRect(a, b, 1.8, 1.4); } }); break;
    case "energy": g.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const q = ((T * .012 + i / 4) % 1) * (h + 16) + y - 8; g.fillStyle = "rgba(255,255,255," + (.2 + .1 * Math.sin(i + T * .1)) + ")"; g.beginPath(); g.moveTo(x - 2, q); g.quadraticCurveTo(cx, q + 7 * Math.sin(T * .06 + i), x + w + 2, q - 3); g.lineTo(x + w + 2, q + 3); g.quadraticCurveTo(cx, q + 12 * Math.sin(T * .06 + i), x - 2, q + 6); g.fill(); } bloom(g, cx, cy, s * .75, c, .6); break;
    case "glow": g.globalCompositeOperation = "lighter"; { const q = g.createRadialGradient(cx, cy, 1, cx, cy, s * .7); q.addColorStop(0, "rgba(255,255,255,.5)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(x - 2, y - 2, w + 4, h + 4); } bloom(g, cx, cy, s, c, .6); break;
    case "satin": lin(x, y, x + w, y + h * .5, [[0, "rgba(255,255,255,.1)"], [.3, "rgba(255,250,240,.5)"], [.52, "rgba(20,0,30,.16)"], [.72, "rgba(255,250,240,.3)"], [1, "rgba(20,0,30,.24)"]]); break;
    case "carbon": grid(3, 3, (a, b, i, j) => { g.fillStyle = (i + j) % 2 ? "rgba(0,0,10,.34)" : "rgba(255,255,255,.13)"; g.fillRect(a, b, 3, 3); }); lin(x, y, x + w, y, [[0, "rgba(255,255,255,0)"], [.3, "rgba(255,255,255,.4)"], [.5, "rgba(255,255,255,0)"], [1, "rgba(0,0,10,.3)"]]); break;
    case "rust": lin(x, y, x + w, y + h, [[0, "rgba(255,220,190,.2)"], [1, "rgba(40,14,6,.35)"]]); grid(6, 5, (a, b, i, j) => { const v = Math.abs(Math.sin(i * 4.7 + j * 9.7)); if (v > .45) { g.fillStyle = v > .75 ? "rgba(214,98,30,.7)" : "rgba(120,48,18,.6)"; g.beginPath(); g.ellipse(a, b, v * 3.6, v * 2.2, v * 9, 0, TAU); g.fill(); } }); break;
  }
  g.restore();
};

// ---------- Layered emblems ----------
const MAXEM = 10, EMSPOTS = { chest: "Chest", back: "Cape", belt: "Belt", padN: "Near shoulder", padF: "Far shoulder", armN: "Near forearm", legN: "Near thigh", legF: "Far thigh", hat: "Forehead" };
const EMSHAPES = {
  disc: "Disc", oval: "Oval", square: "Square", bar: "Bar", shieldp: "Shield plate", pent: "Pentagon plate", tri: "Wedge", hexp: "Hexagon", ringp: "Thin ring", chev: "Chevron", burst: "Burst", fang: "Fang", drop: "Drop", cres: "Crescent", wingp: "Wing", eyep: "Eye", swirl: "Swirl", claw: "Claw marks", arrow: "Arrow", crown: "Crown"
};
const emPath = (g, s) => {
  const P2 = (a) => { g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); }, arc = (r, a0 = 0, a1 = TAU, w = 0) => { g.beginPath(); g.arc(0, 0, r, a0, a1); if (w) { g.lineWidth = w; g.stroke(); } else g.fill(); };
  const poly = (n, r, t = -Math.PI / 2, q = 1) => { const a = []; for (let i = 0; i < n * (q < 1 ? 2 : 1); i++) { const k = i * TAU / (n * (q < 1 ? 2 : 1)) + t, z = q < 1 && i % 2 ? r * q : r; a.push(Math.cos(k) * z, Math.sin(k) * z); } P2(a); };
  switch (s) {
    case "disc": arc(.5); break; case "oval": g.beginPath(); g.ellipse(0, 0, .56, .34, 0, 0, TAU); g.fill(); break; case "square": P2([-.45, -.45, .45, -.45, .45, .45, -.45, .45]); break; case "bar": P2([-.6, -.12, .6, -.12, .6, .12, -.6, .12]); break;
    case "shieldp": g.beginPath(); g.moveTo(-.46, -.5); g.quadraticCurveTo(0, -.38, .46, -.5); g.quadraticCurveTo(.5, .2, 0, .58); g.quadraticCurveTo(-.5, .2, -.46, -.5); g.fill(); break;
    case "pent": P2([-.4, -.46, .4, -.46, .62, -.14, 0, .56, -.62, -.14]); break; case "tri": P2([-.55, -.42, .55, -.42, 0, .55]); break; case "hexp": poly(6, .55); break; case "ringp": arc(.46, 0, TAU, .1); break; case "chev": P2([-.55, -.3, 0, .16, .55, -.3, .55, 0, 0, .5, -.55, 0]); break; case "burst": poly(10, .6, 0, .6); break;
    case "fang": g.beginPath(); g.moveTo(-.2, -.5); g.quadraticCurveTo(.3, -.3, .16, .58); g.quadraticCurveTo(-.26, .2, -.2, -.5); g.fill(); break; case "drop": g.beginPath(); g.moveTo(0, -.58); g.quadraticCurveTo(.5, .06, .3, .34); g.quadraticCurveTo(0, .64, -.3, .34); g.quadraticCurveTo(-.5, .06, 0, -.58); g.fill(); break;
    case "cres": g.beginPath(); g.arc(0, 0, .52, .7, 5.58); g.arc(.2, 0, .4, 5.3, .98, true); g.fill(); break; case "wingp": g.beginPath(); g.moveTo(-.6, .3); g.quadraticCurveTo(-.3, -.5, .64, -.46); for (const [a, b] of [[.34, -.16], [.44, .0], [.16, .1], [.22, .26], [-.1, .28]]) g.lineTo(a, b); g.quadraticCurveTo(-.3, .46, -.6, .3); g.fill(); break;
    case "eyep": g.beginPath(); g.moveTo(-.6, 0); g.quadraticCurveTo(0, -.56, .6, 0); g.quadraticCurveTo(0, .56, -.6, 0); g.arc(0, 0, .2, 0, TAU, true); g.fill("evenodd"); break; case "swirl": g.lineWidth = .14; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .3, r = .04 + i * .012; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); break;
    case "claw": for (const q of [-.3, 0, .3]) brush(g, q + .14, -.55, q, 0, q - .14, .55, .15, g.fillStyle); break; case "arrow": P2([0, -.56, .42, -.06, .16, -.06, .16, .54, -.16, .54, -.16, -.06, -.42, -.06]); break; case "crown": P2([-.5, .36, -.56, -.3, -.26, .02, 0, -.44, .26, .02, .56, -.3, .5, .36]); break;
    default: if (/^[A-Z0-9]$/.test(s)) { g.save(); g.scale(.02, .02); g.font = "900 italic 50px \"Kanit Heavy\",Impact,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; if (mirrored) g.scale(-1, 1); g.fillText(s, 0, 3); g.restore(); } else if (BADGES[s]) { const rows = BADGES[s].split("|"), k = 1 / Math.max(rows.length, rows[0].length); g.imageSmoothingEnabled = true; g.drawImage(smoothMap(rows, { "#": g.fillStyle }, s + g.fillStyle), -rows[0].length * k / 2, -rows.length * k / 2, rows[0].length * k, rows.length * k); }
  }
};
// Draws every layer meant for one spot. r: the spot's half width.
const emblemAt = (g, L, at, x, y, r, dark) => { for (const e of L.em || []) if (e.at == at) { const z = r * 2 * e.z; for (const [dx, dy, col] of e.o ? [[-.7, 0, 1], [.7, 0, 1], [0, -.7, 1], [0, .7, 1], [0, 0, 0]] : [[0, 0, 0]]) { g.save(); g.translate(x + e.x * r * 1.6 + dx, y + e.y * r * 1.6 + dy); g.rotate(e.r * Math.PI / 180); g.scale(e.m ? -z : z, z); g.fillStyle = g.strokeStyle = col ? ink(e.c) : dark ? shade22(e.c) : e.c; emPath(g, e.s); g.restore(); } } };

// ---------- Replacement limbs ----------
// One segment from x1,y1 to x2,y2. kind picks the build; the hand or foot is still drawn by the caller.
const ROBO = {
  mech: (g, x1, y1, x2, y2, r, C, dk) => {
    const c = dk ? shade22(C.mech) : C.mech, d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1); g.save(); g.translate(x1, y1); g.rotate(a);
    line(g, [0, 0, d, 0], "#1a1420", r * 1.1); line(g, [2, -r * .5, d - 2, -r * .42], shade2(c, .5), 1.8); line(g, [2, r * .5, d - 2, r * .42], shade2(c, -.4), 1.8);
    pg(g, [d * .14, -r * .98, d * .56, -r * 1.12, d * .84, -r * .7, d * .84, r * .7, d * .56, r * 1.04, d * .14, r * .92], c, 1.6); line(g, [d * .36, -r, d * .4, r * .96], shade2(c, -.6), 1.1); brush(g, d * .2, -r * .5, d * .46, -r * .74, d * .74, -r * .44, 1.5, shade2(c, .6)); g.fillStyle = C.glow2; g.fillRect(d * .5, -1.2, d * .2, 2.4); bloom(g, d * .6, 0, r * 1.5, C.glow2, .8); for (const q of [.22, .76]) { g.fillStyle = shade2(c, -.6); g.beginPath(); g.arc(d * q, r * .44, 1, 0, TAU); g.fill(); } g.restore();
    orb3(g, x1, y1, r * .86, shade2(c, -.25)); orb3(g, x1, y1, r * .4, C.glow2);
  },
  plated: (g, x1, y1, x2, y2, r, C, dk) => { const c = dk ? shade22(C.mech) : C.mech, d = Math.hypot(x2 - x1, y2 - y1); flesh2(g, ["fore", x1, y1, r * .92, x2, y2, r * .82, shade2(c, -.35), .5]); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); for (let i = 0; i < 3; i++) { const q = d * (.04 + i * .3); pg(g, [q, -r * 1.12, q + d * .3, -r * (1.04 - i * .08), q + d * .35, 0, q + d * .3, r * (1.04 - i * .08), q, r * 1.12, q + d * .06, 0], i % 2 ? shade2(c, .12) : c, 1.5); line(g, [q + 2, -r * .7, q + d * .24, -r * .66], shade2(c, .6), 1.4); } g.restore(); },
  stone: (g, x1, y1, x2, y2, r, C, dk) => { const c = dk ? shade22(C.mech) : C.mech; for (const [q, z, t] of [[.12, 1.16, .3], [.5, 1.08, 1.2], [.88, .94, 2.2]]) stoneAt(g, lerp(x1, x2, q), lerp(y1, y2, q), r * z, c, t); line(g, [lerp(x1, x2, .3), lerp(y1, y2, .3), lerp(x1, x2, .34) + 3, lerp(y1, y2, .34)], C.glow2, 2); },
  energy: (g, x1, y1, x2, y2, r, C, dk) => { const c = C.glow2; g.save(); if (dk) g.globalAlpha = .8; bloom(g, (x1 + x2) / 2, (y1 + y2) / 2, r * 3.4, c, .8); flesh2(g, ["fore", x1, y1, r, x2, y2, r * .82, c, .8]); g.lineCap = "round"; line(g, [x1, y1, x2, y2], "#ffffff", r * .7); for (let i = 0; i < 3; i++) { const q = (T * .03 + i / 3) % 1; ringAt(g, lerp(x1, x2, q), lerp(y1, y2, q), r * 1.1, r * .5, "#ffffff", 1.2); } g.restore(); },
  crystal: (g, x1, y1, x2, y2, r, C, dk) => { const c = dk ? shade22(C.glow2) : C.glow2, d = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); bloom(g, d / 2, 0, d * .8, c, .5); pg(g, [-r * .5, 0, d * .16, -r * 1.2, d * .7, -r * .96, d + r * .4, 0, d * .66, r * .96, d * .2, r * 1.1], c, 1.8); pg(g, [0, 0, d * .18, -r, d * .66, -r * .8, d * .42, -r * .1], shade2(c, .6), 0); pg(g, [d * .42, -r * .1, d, 0, d * .64, r * .8, d * .24, r * .9], shade2(c, -.34), 0); line(g, [0, 0, d * .42, -r * .1, d, 0], "#ffffff", 1); pg(g, [d * .2, -r, d * .1, -r * 2, d * .36, -r * 1.06], shade2(c, .3), 1.4); g.restore(); },
  bone: (g, x1, y1, x2, y2, r, C, dk) => { const c = dk ? "#b8a888" : "#f0e6cc", d = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); for (const q of [-r * .3, r * .3]) tube(g, 0, q, r * .4, d, q * .8, r * .36, c, 0); for (const q of [0, d]) for (const s of [-1, 1]) orb3(g, q, s * r * .44, r * .52, c); g.restore(); },
  beast: (g, x1, y1, x2, y2, r, C, dk) => { const c = dk ? shade22(C.tail) : C.tail; flesh2(g, ["fore", x1, y1, r * 1.16, x2, y2, r * 1.05, c, 1.3]); for (let i = 0; i < 6; i++) { const q = .1 + i * .15, x = lerp(x1, x2, q), y = lerp(y1, y2, q), a = Math.atan2(y2 - y1, x2 - x1) + 2.3; brush(g, x, y, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, 1.8, i % 2 ? shade2(c, -.3) : c); } }
};
// Claws, cannons and robot hands at the end of a replaced arm. Same space as fistOf.
const roboHand = (g, kind, z, C, open, dk) => {
  const c = dk ? shade22(C.mech) : C.mech;
  if (kind == "cannon") { pg(g, [-z * 1.2, -z * 1.3, z * 1.2, -z * 1.3, z * 1.36, z * 1.1, z, z * 1.7, -z, z * 1.7, -z * 1.36, z * 1.1], c, 1.8); g.fillStyle = "#140c1c"; g.beginPath(); g.ellipse(0, z * 1.6, z * .8, z * .34, 0, 0, TAU); g.fill(); g.fillStyle = C.glow2; g.beginPath(); g.ellipse(0, z * 1.6, z * .5, z * .2, 0, 0, TAU); g.fill(); bloom(g, 0, z * 1.6, z * 2.2, C.glow2, .9); line(g, [-z, -z * .5, z, -z * .5], C.glow2, 1.8); return; }
  if (kind == "beast") { fistOf(g, z * 1.1, dk ? shade22(C.tail) : C.tail, 0); for (const q of [-.5, -.05, .4, .8]) { curve(g, z * q, z * .8, z * (q + .2), z * 1.4, z * (q - .1), z * 1.8, "#140c1c", 4); curve(g, z * q, z * .8, z * (q + .2), z * 1.4, z * (q - .1), z * 1.75, "#f4ecd4", 2.2); } return; }
  if (kind == "bone") { for (const q of [-.55, -.15, .25, .6]) { curve(g, z * q, 0, z * q * 1.2, z * .6, z * q * (open ? 1.6 : .8), z * (open ? 1.5 : 1), "#140c1c", 3.8); curve(g, z * q, 0, z * q * 1.2, z * .6, z * q * (open ? 1.6 : .8), z * (open ? 1.5 : 1), "#f0e6cc", 2.2); } orb3(g, 0, -z * .1, z * .56, "#f0e6cc"); return; }
  if (kind == "stone") return stoneAt(g, 0, z * .2, z * 1.2, c, .4);
  if (kind == "energy" || kind == "crystal") { bloom(g, 0, 0, z * 2.6, C.glow2, .8); return fistOf(g, z, C.glow2, open); }
  fistOf(g, z * 1.06, c, open); line(g, [-z * .8, -z * .66, z * .7, -z * .7], C.glow2, 1.8);
};

// A smooth tapering tube through a list of points. Gives back both edges.
const taper = (g, pts, wid, c) => {
  const n = pts.length - 1, a = [], b = []; for (let i = 0; i <= n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, r = wid(i / n); a.push([pts[i][0] + nx * r, pts[i][1] + ny * r]); b.unshift([pts[i][0] - nx * r, pts[i][1] - ny * r]); }
  blob(g, [...a, ...b]); g.fillStyle = shade2(c, -.38); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2; g.stroke(); g.save(); g.clip(); g.translate(1.2, -2.2); blob(g, [...a, ...b]); g.fillStyle = c; g.fill(); g.restore(); return [a, b];
};
// ---------- Tails: a tapering chain that sways behind the hips ----------
const tailFx = (g, L, x, y, t, w) => {
  const k = L.tail, C = L.col, c = k == "mech" ? C.mech : C.tail, z = L.tailz, n = k == "scorpion" ? 17 : 11, pts = []; if (k == "none") return;
  for (let i = 0; i <= n; i++) { const q = i / n, up = k == "scorpion" ? -Math.pow(q, 1.4) * 96 : k == "fox" ? 18 * q - 44 * q * q : k == "cat" ? 22 * q - 62 * q * q * q : 30 * q - 12 * q * q; pts.push([x - (q * 56 * (k == "scorpion" ? Math.sin(q * 2.6) * 1.3 : 1) + q * w * 2) * z, y + up * z + Math.sin(t * .09 - q * 3.4) * 7 * q]); }
  const wid = (q) => (k == "fox" ? 4 + Math.sin(Math.min(1, q * 1.1) * 3.1) * 11 : k == "cat" || k == "devil" ? 4 * (1 - q * .55) : 8.6 * (1 - q * .82)) * z;
  if (k == "mech" || k == "scorpion") for (let i = n; i >= 0; i--) { const q = i / n; orb3(g, ...pts[i], (k == "mech" ? 6 : 8.4) * (1 - q * .4) * z, i % 2 ? c : shade2(c, -.24)); if (k == "mech" && i % 2) { g.fillStyle = C.glow2; g.beginPath(); g.arc(...pts[i], 1.7, 0, TAU); g.fill(); } }
  else { const [a, b] = taper(g, pts, wid, c);
    if (k == "fox") { const p = pts[n], q = pts[n - 2]; blob(g, [[q[0], q[1] - 7 * z], [q[0] + 4, q[1] + 6 * z], [p[0], p[1] + 4], [p[0] - 6 * z, p[1] - 3]]); g.fillStyle = "#fff6e8"; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.2; g.stroke(); } if (k == "lizard" || k == "dragon") for (let i = 1; i < n; i++) { const p = pts[i], r = wid(i / n); curve(g, p[0] - r * .5, p[1] + r * .8, p[0], p[1] + r * .2, p[0] + r * .5, p[1] + r * .8, shade2(c, -.6), 1); if (k == "dragon" && i % 2) pg(g, [p[0] + 4, p[1] - r * .7, p[0] - 2, p[1] - r - 9 * z, p[0] - 5, p[1] - r * .6], shade2(c, .4), 1.3); } if (k == "cat") for (let i = 3; i < n; i += 2) curve(g, ...a[i], ...pts[i], ...b[n - i], shade2(c, -.5), 1.6); }
  const e = pts[n], p = pts[n - 1], an = Math.atan2(e[1] - p[1], e[0] - p[0]); g.save(); g.translate(...e); g.rotate(an); if (k == "devil") pg(g, [-2, 0, 0, -9 * z, 15 * z, 0, 0, 9 * z], c, 1.7); if (k == "scorpion") { orb3(g, 3, 0, 7 * z, c); pg(g, [6, -4, 22 * z, 6, 8, 5], shade2(c, .4), 1.6); } if (k == "mech") for (const s of [-1, 0, 1]) pg(g, [0, s * 3 - 2, 14 * z, s * 9, 0, s * 3 + 2], shade2(c, .3), 1.3); g.restore();
};

// ---------- More things to wear on the back ----------
const BACKS = {
  feather: (g, C, t, q, z) => { for (const [r, c, k] of [[.3, shade22(C.back), .92], [0, C.back, 1]]) { g.save(); g.rotate(r + q); g.scale(k * z, k * z);
    const arm = (u) => u < .5 ? [lerp(0, -26, u * 2), lerp(4, -46, u * 2)] : [lerp(-26, -62, u * 2 - 1), lerp(-46, -58, u * 2 - 1)];
    // Long flight feathers, then two rows of shorter ones over their roots
    for (const [n, l0, l1, w, v] of [[9, 40, 66, 6, 0], [8, 26, 38, 5.4, .16], [7, 14, 20, 4.8, .3]]) for (let i = 0; i < n; i++) { const u = .06 + i / (n - 1) * .92, [x, y] = arm(u), a = lerp(1.75, 2.75, u), l = lerp(l0, l1, u), tx = x + Math.cos(a) * l, ty = y + Math.sin(a) * l, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, col = v ? shade2(c, v) : i % 2 ? c : shade2(c, -.1); blob(g, [[x + nx * .6, y + ny * .6], [lerp(x, tx, .55) + nx, lerp(y, ty, .55) + ny], [tx + nx * .3, ty + ny * .3], [tx, ty], [lerp(x, tx, .6) - nx * .8, lerp(y, ty, .6) - ny * .8], [x - nx * .6, y - ny * .6]]); g.fillStyle = col; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.3; g.stroke(); curve(g, x, y, lerp(x, tx, .5) + nx * .2, lerp(y, ty, .5) + ny * .2, tx, ty, shade2(col, -.4), .8); }
    curve(g, 0, 4, -20, -40, -28, -46, ink(c), 11); curve(g, -28, -46, -44, -58, -62, -58, ink(c), 9); curve(g, 0, 4, -20, -40, -28, -46, shade2(c, .34), 8); curve(g, -28, -46, -44, -58, -62, -58, shade2(c, .34), 6); g.restore(); } },
  bat: (g, C, t, q, z) => { for (const [r, c, k] of [[.36, shade22(C.back), .9], [0, C.back, 1]]) { g.save(); g.rotate(r + q); g.scale(k * z, k * z); const tips = [[-88, -46], [-84, -8], [-62, 18], [-36, 30], [-10, 22]]; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-14, -44, -46, -70); g.quadraticCurveTo(-72, -64, -88, -46); for (let i = 1; i < 5; i++) g.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 + 13, (tips[i - 1][1] + tips[i][1]) / 2 - 5, ...tips[i]); g.closePath(); g.fillStyle = shade2(c, -.3); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.2; g.stroke(); g.save(); g.clip(); for (let i = 0; i < 5; i++) brush(g, -46, -68, (tips[i][0] - 46) / 2 + 6, (tips[i][1] - 68) / 2, tips[i][0] + 8, tips[i][1] - 4, 6, c); g.restore(); for (const p of tips) curve(g, -46, -69, (p[0] - 46) / 2 - 5, (p[1] - 72) / 2, ...p, shade2(c, -.65), 2.6); brush(g, 2, 4, -20, -46, -47, -71, 6, shade2(c, .24)); pg(g, [-49, -68, -46, -84, -42, -69], C.back2, 1.3); g.restore(); } },
  mechw: (g, C, t, q, z) => { for (const [r, d, k] of [[.32, 1, .92], [0, 0, 1]]) { const c = d ? shade22(C.mech) : C.mech; g.save(); g.rotate(r + q * .6); g.scale(k * z, k * z); for (let i = 5; i >= 0; i--) { g.save(); g.translate(-6 - i * 8, -8 - i * 9); g.rotate(.5 + i * .13); pg(g, [0, -4, -54 + i * 2, -7, -66 + i * 2, 0, -54 + i * 2, 6, 0, 5], i % 2 ? c : shade2(c, .14), 1.6); line(g, [-8, -1, -52, -1], C.glow2, 1.6); g.restore(); } pg(g, [4, 6, -14, -20, -52, -60, -60, -56, -26, -8, -4, 10], shade2(c, -.1), 1.8); orb3(g, -2, -2, 6.4, c); orb3(g, -2, -2, 3, C.glow2); g.restore(); } },
  fairy: (g, C, t, q, z) => { const f = Math.sin(t * .5) * .14; for (const [a, l, w] of [[-2.35, 78, 17], [-2.85, 66, 14], [2.75, 50, 12]]) { g.save(); g.rotate(a + f); g.scale(z, z); g.globalAlpha = .72; blob(g, [[0, 0], [l * .3, -w * .7], [l * .8, -w], [l, 0], [l * .8, w * .7], [l * .3, w * .5]]); g.fillStyle = C.back; g.fill(); g.globalAlpha = 1; g.strokeStyle = shade2(C.back, -.6); g.lineWidth = 1.5; g.stroke(); for (const s of [-.6, 0, .5]) curve(g, 2, 0, l * .5, w * s * 1.1, l * .92, w * s * .5, shade2(C.back, -.4), .9); brush(g, l * .2, -w * .3, l * .5, -w * .6, l * .84, -w * .5, 2, "rgba(255,255,255,.8)"); g.restore(); } },
  pack: (g, C, t, q, z) => { g.scale(z, z); blob(g, [[-6, -20], [-24, -22], [-33, -8], [-34, 22], [-26, 34], [-6, 32]]); g.fillStyle = C.back; g.fill(); g.strokeStyle = ink(C.back); g.lineWidth = 2; g.stroke(); pg(g, [-33, 4, -18, 4, -17, 24, -32, 24], shade2(C.back, -.2), 1.4); pg(g, [-30, -26, -6, -26, -5, -17, -31, -17], C.back2, 1.5); line(g, [-26, 6, -26, 14], C.back2, 2); brush(g, -28, -14, -30, 0, -29, 2, 2, shade2(C.back, .4)); },
  quiver: (g, C, t, q, z) => { g.scale(z, z); g.rotate(-.42); for (let i = 0; i < 5; i++) { line(g, [-18 + i * 3.4, -20, -19 + i * 3.6, -44 - (i % 2) * 5], "#7a5434", 2); pg(g, [-22 + i * 3.6, -52 - (i % 2) * 5, -15 + i * 3.6, -52 - (i % 2) * 5, -18.6 + i * 3.6, -40 - (i % 2) * 5], i % 2 ? C.back2 : "#f0e8d8", 1.1); } pg(g, [-22, -22, -2, -22, -5, 32, -18, 32], C.back, 1.9); pg(g, [-23, -22, -1, -22, -2, -14, -22, -14], C.back2, 1.4); },
  blades: (g, C, t, q, z) => { g.scale(z, z); for (const s of [-1, 1]) { g.save(); g.translate(-10, 6); g.rotate(s * .62); pg(g, [-4, 40, -4.6, -24, 4.6, -24, 4, 40, 0, 47], C.back, 1.7); line(g, [-1.6, 34, -1.6, -18], shade2(C.back, .5), 1.4); pg(g, [-11, -24, 11, -24, 11, -29, -11, -29], C.back2, 1.4); pg(g, [-3, -29, 3, -29, 3, -47, -3, -47], "#3a2430", 1.4); orb3(g, 0, -48, 3.6, C.back2); g.restore(); } },
  arms: (g, C, t, q, z) => { for (let k = 0; k < 4; k++) { const pts = [], n = 14, up = k % 2 ? -78 : -30; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-6 - (Math.sin(u * 2.4) * (46 + k * 9) - (k % 2 ? u * u * 58 : u * u * 24)) * z, u * up * z + Math.sin(t * .07 + k * 1.7 + u * 3) * 9 * u]); } const c = k < 2 ? shade22(C.back) : C.back, [a, b] = taper(g, pts, (u) => (7.6 - u * 5) * z, c); for (let i = 2; i < n; i++) { g.fillStyle = C.back2; g.beginPath(); g.arc(lerp(pts[i][0], b[n - i][0], .55), lerp(pts[i][1], b[n - i][1], .55), Math.max(.8, (2.2 - i * .1) * z), 0, TAU); g.fill(); } } },
  banner: (g, C, t, q, z) => { g.scale(z, z); line(g, [-14, 40, -20, -96], INK1, 6); line(g, [-14, 40, -20, -96], "#a8743c", 3.2); const p = []; for (let i = 0; i <= 8; i++) p.push(-20 - i * 5, -92 + Math.sin(t * .1 + i * .7) * i * .7); for (let i = 8; i >= 0; i--) p.push(-18 - i * 5 + (i == 8 ? 6 : 0), -40 + Math.sin(t * .1 + i * .7) * i * .8 + (i % 2) * 4); pg(g, p, C.back, 2); orb3(g, -41, -66 + Math.sin(t * .1 + 3) * 3, 8, C.back2); pg(g, [-24, -96, -20, -110, -16, -96], C.back2, 1.5); },
  shell: (g, C, t, q, z) => { g.scale(z, z); blob(g, [[0, -26], [-24, -28], [-42, -8], [-44, 18], [-28, 40], [0, 38]]); g.fillStyle = C.back; g.fill(); g.strokeStyle = ink(C.back); g.lineWidth = 2.4; g.stroke(); g.save(); g.clip(); for (const [x, y, r] of [[-22, 4, 13], [-34, -14, 9], [-36, 18, 9], [-14, -18, 9], [-18, 28, 9]]) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r); g.closePath(); g.fillStyle = shade2(C.back, .2); g.fill(); g.strokeStyle = shade2(C.back, -.55); g.lineWidth = 1.8; g.stroke(); brush(g, x - r * .5, y - r * .2, x - r * .2, y - r * .7, x + r * .3, y - r * .6, 1.4, shade2(C.back, .6)); } g.restore(); line(g, [0, -26, 0, 38], C.back2, 4); },
  reactor: (g, C, t, q, z) => { g.scale(z, z); pg(g, [-6, -24, -28, -20, -36, 4, -28, 28, -6, 30], C.mech, 2); ringAt(g, -20, 3, 12, 12, "#1a1420", 7); ringAt(g, -20, 3, 12, 12, C.glow2, 3); orb3(g, -20, 3, 6, C.glow2); bloom(g, -20, 3, 34 + Math.sin(t * .1) * 5, C.glow2, .9); for (let i = 0; i < 3; i++) { const a = t * .05 + i * TAU / 3; line(g, [-20, 3, -20 + Math.cos(a) * 12, 3 + Math.sin(a) * 12], "#ffffff", 1.4); } for (const y of [-14, 20]) pg(g, [-34, y, -44, y - 3, -44, y + 6, -33, y + 6], shade2(C.mech, -.3), 1.4); }
};
