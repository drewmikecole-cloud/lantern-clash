// Custom fighters: powers, weapons, elements, shields and how they work in a fight.
// ---------- Fighter creator: data, moves and drawing ----------
const CKEY = "lanternclash.custom.v1", MAXC = 100, BASE = 8;
let editing = false, customs = [];
const POWERS = Object.fromEntries(Object.entries(ABILITIES).filter(([, a]) => !a.hidden).map(([k, a]) => [k, [a.n, a.t]]));
const PASSIVE = ["fly", "speed", "strong", "tough", "heal", "energy", "rubber"], ACTIVE = Object.keys(POWERS).filter((k) => !PASSIVE.includes(k));
const SPELLKEYS = ACTIVE.filter((k) => ABILITIES[k].magic), RINGKEYS = ACTIVE.filter((k) => ABILITIES[k].ring), ELEMKEYS = ACTIVE.filter((k) => ABILITIES[k].elem), GADKEYS = ACTIVE.filter((k) => ABILITIES[k].gad), HUMKEYS = ACTIVE.filter((k) => ABILITIES[k].hum), FORMKEYS = ACTIVE.filter((k) => ABILITIES[k].form);
const SLOT = ["Special", "Forward + Special", "Down + Special", "Back + Special", "Air: Special", "Air: Forward + Special", "Air: Down + Special", "Air: Back + Special"];
const WEAPONS = { none: ["Bare hands"], ...Object.fromEntries(Object.entries(LASH_WEAPONS).map(([k, row]) => [k, [row[0], 0, 1, 0, 0, 21]])), ...Object.fromEntries(Object.entries(GUNNER_WEAPONS).map(([k, gun]) => [k, [gun.n, 0, 1, 0, 0, 19]])), prismeyes: ["Prism Eye Lasers", 0, 1, 0, 0, 18], crescent: ["Crescent Scepter", 28, 1.17, 1, 2], twinsteel: ["Twinsteel Blade", 38, 1.4, 3, 4], dualenergy: ["Dual-sided Energy Sword", 34, 1.28, 1, 2], ...Object.fromEntries(Object.keys(TOSS).map((k) => [k, [TOSSN[k], 0, 1, 0, 0, 6]])), sword: ["Sword", 24, 1.28, 0, 1], great: ["Greatsword", 38, 1.5, 3, 4], hammer: ["War hammer", 28, 1.65, 4, 6], axe: ["Battle axe", 30, 1.52, 3, 5], crowbar: ["Crowbar", 26, 1.38, 1, 1], trident: ["Trident", 48, 1.2, 1, 3], spear: ["Spear", 52, 1.1, 1, 2], pistol: ["Blaster", 0, 1, 0, 0, 1], twin: ["Twin blasters", 0, 1, 0, 0, 2], rifle: ["Blast rifle", 0, 1, 0, 0, 3], bow: ["Bow and arrow", 0, 1, 0, 0, 4], katana: ["Katana", 34, 1.3, 0, 1], saber: ["Energy sword", 34, 1.32, 0, 1], relic: ["Six-stone gauntlet", 0, 1, 0, 0, 5], rings: ["Ten iron rings", 14, 1.15, 0, 0], cards: ["Throwing cards", 0, 1, 0, 0, 6], onecard: ["Single card", 0, 1, 0, 0, 6], staff: ["Energy staff", 50, 1.12, 1, 2], baton: ["Shock baton", 16, 1.2, 0, 0], knife: ["Knife", 6, 1.08, -2, -3], claws: ["Claws", 10, 1.18, -1, -2], arms: ["Mechanical Arms", 0, 1, 0, 0, 20], webshot: ["Web blasters", 0, 1, 0, 0, 7], webline: ["Web strings", 50, 1.05, 0, 2], blaster: ["Laser blaster", 0, 1, 0, 0, 8], armblast: ["Arm blasts", 0, 1, 0, 0, 8], spellbolt: ["Spell hands", 0, 1, 0, 0, 8], shrinker: ["Shrink strike", 0, 1, 0, 0, 9], grower: ["Giant fist", 0, 1, 0, 0, 10], shieldw: ["Throwing shield", 0, 1, 0, 0, 11], metalw: ["Ground metal", 0, 1, 0, 0, 12], firefists: ["Flaming Fists", 0, 1, 0, 0, 17], fireblast: ["Fire blast", 0, 1, 0, 0, 8], firebeam: ["Fire beam", 0, 1, 0, 0, 13], tentw: ["Back tentacles", 0, 1, 0, 0, 14], sigilw: ["Palm sigils", 0, 1, 0, 0, 15], smokeb: ["Smoke bombs", 0, 1, 0, 0, 15], rod: ["Starheart rod", 18, 1.14, 0, 1], wand: ["Magic wand", 0, 1, 0, 0, 16] };
// Weapons that can be carried one or two at a time
const PAIRED = { katana: 1, saber: 1, sword: 1, knife: 1, baton: 1, crowbar: 1 };
const ELEM = { plain: ["Plain", ""], fire: ["Flaming", "#ff7a1f"], bolt: ["Electric", "#5ad0ff"], ice: ["Ice", "#a8f0ff"], water: ["Water", "#2f9bff"] };
const SUPERS = { none: "No Super", stingerlock: "Stinger Lock", infernocoil: "Inferno Coil", beam: "Mega beam", thunderfall: "Thunderfall", riglock: "Hydraulic Lockdown", frenzy: "Feeding frenzy", maul: "Savage frenzy", phoenix: "Phoenix burst", nighthunt: "Night hunt", unmake: "Unmake", fullstretch: "Full stretch", polarstorm: "Polar storm", writhe: "Writhing storm", serpents: "Serpent throne", doubles: "Hall of doubles", duel: "Wizards' duel", rain: "Meteor storm", flurry: "Hyper combo", water: "Tsunami", quake: "Earth hurl", abyss: "Thing from the deep", wolfpack: "Wolf pack", shrinkstorm: "Tiny terror", fulldeck: "Full deck", energydrain: "Energy Drain", prismstorm: "Prism Convergence", gunnerbarrage: "Full Salvo", webslam: "Web slam", electricweb: "Electric Web", furnace: "Furnace Barrage", tenrings: "Ten ring storm", mindstorm: "Mind storm", shieldstorm: "Shield barrage", cuts: "Thousand cuts", arrowstorm: "Arrow storm", stampede: "Stampede", rampage: "Rampage", blitz: "Speed blitz", ...Object.fromEntries(Object.entries(CINE).map(([k, v]) => [k, v[0]])) };
const STYLES = {
  balanced: { n: "Balanced", t: "Even speed, strength and health.", spd: 3, hp: 1000, dmg: 1 },
  boxer: { n: "Boxer", t: "Fast light attacks and quick feet. Shorter reach.", spd: 3.3, hp: 980, dmg: 1, jab: 1, stance: "stBoxer" },
  kicker: { n: "Kicker", t: "Heavy attacks become long kicks.", spd: 3.1, hp: 960, dmg: 1.04, kick: 1, stance: "stKicker" },
  power: { n: "Powerhouse", t: "Slow, tough and hits hard.", spd: 2.3, hp: 1150, dmg: 1.16, stance: "stPower" },
  swift: { n: "Swift", t: "Very fast with less health.", spd: 3.8, hp: 900, dmg: .95, stance: "stSwift" }
};
const AURAS = { flames: "Flames", bolt: "Lightning", ice: "Frost", water: "Water", stars: "Star dust", shadow: "Shadow", rainbow: "Rainbow", rune: "Rune magic", cosmic: "Cosmic", holy: "Halo light", petals: "Petal storm", sonar: "Echo waves", bats: "Bats", metal: "Flying metal", ...MAURAN, none: "None" };
const OPTS = { mount: Object.keys(MOUNTS), carry: ["swap", "both"], fx2: ["none", ...Object.keys(MAURAN)], shand: Object.keys(HANDN), wand: Object.keys(WANDS), sig: Object.keys(SIGILS), tstyle: Object.keys(TSTYLES), tn: ["2", "4", "6"], glove: ["stones", "shards"], wph: ["same", ...Object.keys(WEAPONS)], borig: ["hands", "chest", "eyes"], swing: ["auto", "on", "off"], hand: ["right", "left"], style: Object.keys(STYLES), fx: Object.keys(AURAS), wp: Object.keys(WEAPONS), el: Object.keys(ELEM), shield: ["none", "round", "kite", "tower", "hex"], em: ["none", "bolt", "star", "cross", "flame", "eye"], su: Object.keys(SUPERS), orig: ["hands", "chest", "eyes"], sfin: Object.keys(FINISHES), school: Object.keys(SCHOOLS), ring: Object.keys(RINGS), air: Object.keys(AIRS), dash: Object.keys(DASHES), wmat: Object.keys(WMATS), wshape: Object.keys(WSHAPES), gtrail: Object.keys(GTRAILS), stance: Object.keys(STANCES), vic: Object.keys(VICS), flyp: Object.keys(FLIES), atk: Object.keys(ATTACKS), shp: Object.keys(SHOTS2), imp: IMPKEYS, wfin: Object.keys(MATERIALS), ...Object.fromEntries(Object.entries(RLOOK).map(([k, v]) => [k, v[1]])), ...Object.fromEntries(Object.entries(MLOOK).map(([k, v]) => [k, v[1]])) };
// Effects the player can recolor: [key, label, normal color]
const PCOLORS = [["stingPlate", "Tail plates", ""], ["stingJoint", "Tail joints", ""], ["stingtail", "Stinger glow", LASH_WEAPONS.stingtail[4]], ["flamechain", "Chain flame color", LASH_WEAPONS.flamechain[4]], ["mountBody", "Mount body", ""], ["mountLight", "Mount glow", ""], ["rigMetal", "Mechanical arm plates", RIG_METAL], ["rigJoint", "Mechanical arm joints", RIG_JOINT], ["rigLight", "Mechanical claw lights", RIG_LIGHT], ["gunner", "Gunner tracer color", GUNNER_COLOR], ["prism", "Prism laser color", PRISM_COLOR], ...Object.values(WEAPON_PALETTES).flat(), ["gorilla", "Gorilla form", "#4a4650"], ["panther", "Panther form", "#2c2838"], ["bull", "Spirit bull", "#7a3a2a"], ["brute", "Rage skin and brute moves", "#5aa84a"], ["speed", "Speedster lightning", "#ffd83a"], ["elast", "Stretch impact", "#ff9ac0"], ["metal", "Magnetic field", MAGC], ["metal2", "Metal you bend", STEELC], ["pulse", "Metal aura pulse", MAGC], ["firew", "Fire blast and fire beam", "#ff6a1a"], ["fx2", "Second aura", "#b45aff"], ["wiz", "Wizard charms", WIZC.wiz], ["wiz1", "Wizard dueling light", WIZC.wiz1], ["wiz2", "Wizard curses and potions", WIZC.wiz2], ["wiz3", "Silver guardian", WIZC.wiz3], ["trick", "Illusion smoke", TRICKC], ["trick2", "Illusion sigils", SIGILC], ["feral", "Berserker claws", "#ffa62a"], ["prowl", "Prowler moonlight", "#4ab8ff"], ...CRYSTALS.map(([k, n, c]) => [k, n + " crystal", c]), ["symb", "Symbiote ooze", "#1f6a66"], ["symb2", "Symbiote eyes", "#ffc23a"], ["tent", "Tentacles", "#3a2844"], ["tent2", "Tentacle suckers and barbs", "#d85a6a"], ["blade", "Sword moves", "#9ad8ff"], ["archer", "Arrow moves", "#7aff8a"], ["force", "Mind force", "#7ab8ff"], ["hawk", "Hawk form", "#9a6432"], ["bear", "Bear form and attacks", "#6e4a2c"], ["wolf", "Wolf form and pack", "#8a93a8"], ["eblast", "Energy blast", ""], ["lblast", "Laser blast", "#ff3040"], ["sblast", "Spell bolt", "#b060ff"], ["tblast", "Triple blast", ""], ["laser", "Laser vision", "#ff2a2a"], ["chest", "Chest blast", ""], ["fists", "Fist blasts", ""], ["fire", "Fireball", "#ff7a1f"], ["ice", "Ice breath", "#a8f0ff"], ["bolt", "Lightning strike", "#5ad0ff"], ["water", "Water blast", "#2f9bff"], ["tide", "Tidal wave", "#2f9bff"], ["super", "Super move", ""], ["weapon", "Weapon shots and glow", ""]];
// A saved fighter: look (appearance only) and moves (combat only). Neither affects the other.
const NEWMOVES = () => ({ mount: "none", carry: "swap", fx2: "none", shand: "spark", wand: "oak", sig: "eye", tstyle: "ooze", tn: "4", glove: "stones", wph: "same", borig: "hands", laser: "#ff3040", swing: "auto", hand: "right", style: "balanced", pw: ["laser", "fists", "chest"], su: "beam", orig: "hands", sfin: "burst", fx: "flames", glow: "#38c8ff", wp: "none", el: "plain", wc: "#cfd8e6", shield: "none", s1: "#b3272f", s2: "#f0e6c8", em: "bolt", sz: 1, school: "arcane", mc1: "", mc2: "", glowAmt: 1, ring: "determination", rc1: "", rc2: "", rglow: 1, ecol: {}, eglow: 1, pcol: {}, fc: {}, fc2: {}, ffx: {}, wmat: "steel", wshape: "standard", gc: "", card: "#e83a9a", gtrail: "spark", stance: "auto", vic: "auto", flyp: "auto", atk: "auto", shp: "auto", imp: "auto", wfin: "none", wsz: 1, wt: "", air: "none", dash: "none", mvc: "", wq: 1, bc: "#30d0ff", ...Object.fromEntries(Object.entries(RLOOK).map(([k, v]) => [k, v[1][0]])), ...Object.fromEntries(Object.entries(MLOOK).map(([k, v]) => [k, v[1][0]])) });
const NEWC = () => ({ v: 2, name: "New hero", look: NEWLOOK(), moves: NEWMOVES() });
const HEX = /^#[0-9a-f]{6}$/i;
// Fighters made with the first creator are converted: same colors, powers and gear, new art
const oldFighter = (d) => {
  const L = NEWLOOK(), c = (k, f) => HEX.test(d[k]) ? d[k] : f, a = c("c1", "#28407a"), b = c("c2", "#c4382f"), e = c("c3", "#ffc83a"), hc = c("hc", "#2a1a24");
  Object.assign(L, { hair: { none: "bald", spiky: "spiky", long: "long", short: "short", mohawk: "mohawk" }[d.hair] || "short", hat: d.gear, build: { slim: "slim", heavy: "heavy" }[d.body] || "athletic", torso: { suit: "hero", armor: "hero", jacket: "jacket", coat: "robe" }[d.out] || "hero", armor: d.out == "armor" ? "full" : "none", back: d.back });
  Object.assign(L.col, { skin: c("skin", L.col.skin), hair: hc, brow: hc, beard: hc, top: a, sleeve: d.out == "jacket" ? b : a, top2: b, hands: b, shoes: b, back: b, neck: b, hat: e, belt: e, armor: e, pants: shade22(a) });
  return { name: d.name, look: L, moves: { ...d } };
};
const MAXFITS = 8;
const cleanLook = (L) => {
  const n = { look: NEWLOOK() };
  for (const k in PARTS) if (PARTS[k].some((o) => o[0] == L[k])) n.look[k] = L[k];
  for (const k in RANGES) if (typeof L[k] == "number" && L[k] >= RANGES[k][0] && L[k] <= RANGES[k][1]) n.look[k] = L[k];
  for (const k in COLORS) if (L.col && HEX.test(L.col[k])) n.look.col[k] = L.col[k];
  // Capes saved before they had a second color were trimmed in the belt color
  if (!(L.col && HEX.test(L.col.back2))) n.look.col.back2 = n.look.col.belt;
  cleanMore(L, n.look);
  if (Array.isArray(L.burn)) n.look.burn = burnParts(L.burn);
  if (L.col && HEX.test(L.col.burn)) n.look.col.burn = L.col.burn;
  if (typeof L.smoke == "number" && L.smoke > 0) n.look.smoke = clamp(L.smoke, .3, 2.5); if (Object.hasOwn(SMOKEAT, L.smokeat)) n.look.smokeat = L.smokeat;
  if (L.col && HEX.test(L.col.smoke)) n.look.col.smoke = L.col.smoke;
  return n.look;
};
// Body flames are worn, like gear. They used to be an aura, so fighters saved that way have them moved over.
const burnParts = (a) => TORCHPARTS.map((v) => v[0]).filter((v) => a.includes(v));
const oldTorch = (m, look, moves) => { if (m.fx != "torch") return; const on = Array.isArray(m.flame) ? burnParts(m.flame) : []; look.burn = on.length ? on : TORCHPARTS.map((v) => v[0]); if (m.pcol && HEX.test(m.pcol.torch)) look.col.burn = m.pcol.torch; moves.fx = "none"; };
// Saved data is checked field by field before it is used
const cleanC = (d) => {
  const n = NEWC(); if (!d || typeof d != "object") return n; if (!d.look) d = oldFighter(d);
  const L = d.look || {}, m = d.moves || {};
  n.look = cleanLook(L);
  if (Array.isArray(d.fits) && d.fits.length) {
    n.fits = d.fits.slice(0, MAXFITS).map((q, i) => ({ n: String(q && q.n || "Outfit " + (i + 1)).slice(0, 18), look: cleanLook((q && q.look) || {}), moves: cleanC({ look: {}, moves: (q && q.moves) || m }).moves }));
    n.fits.forEach((q, i) => oldTorch((d.fits[i] && d.fits[i].moves) || m, q.look, q.moves));
    n.wear = clamp(d.wear | 0, 0, n.fits.length - 1);
  }
  for (const k in OPTS) if (OPTS[k].includes(m[k])) n.moves[k] = m[k];
  oldTorch(m, n.look, n.moves);
  for (const k of ["glow", "wc", "s1", "s2"]) if (HEX.test(m[k])) n.moves[k] = m[k];
  if (d.fav) n.fav = true;
  if (typeof d.name == "string") n.name = d.name.trim() || "Hero";
  if (Array.isArray(m.pw)) n.moves.pw = [...new Set(m.pw.filter((k) => Object.hasOwn(POWERS, k)))];
  if (Array.isArray(m.map)) n.moves.map = Array.from({ length: 8 }, (_, i) => Object.hasOwn(POWERS, m.map[i]) ? m.map[i] : "");
  if (m.sz >= .7 && m.sz <= 1.4) n.moves.sz = +m.sz;
  if (m.rglow >= .3 && m.rglow <= 1.8) n.moves.rglow = +m.rglow;
  if (m.eglow >= .3 && m.eglow <= 1.8) n.moves.eglow = +m.eglow;
  if (m.wsz >= .6 && m.wsz <= 1.6) n.moves.wsz = +m.wsz;
  if (m.wq == 2) n.moves.wq = 2;
  if (HEX.test(m.bc)) n.moves.bc = m.bc;
  n.moves.ecol = {};
  n.moves.pcol = {}; n.moves.fc = {}; n.moves.fc2 = {}; n.moves.ffx = {};
  for (const k in FORMS) { if (m.fc && HEX.test(m.fc[k])) n.moves.fc[k] = m.fc[k]; if (m.fc2 && HEX.test(m.fc2[k])) n.moves.fc2[k] = m.fc2[k]; if (m.ffx && AURAS[m.ffx[k]]) n.moves.ffx[k] = m.ffx[k]; }
  for (const [k] of PCOLORS) if (m.pcol && HEX.test(m.pcol[k])) n.moves.pcol[k] = m.pcol[k];
  for (const k in ELEMS) for (const q of [1, 2]) if (m.ecol && HEX.test(m.ecol[k + q])) n.moves.ecol[k + q] = m.ecol[k + q];
  for (const k of ["mc1", "mc2", "rc1", "rc2", "mvc", "gc", "card", "laser", "wt"]) if (HEX.test(m[k])) n.moves[k] = m[k];
  if (m.glowAmt >= .3 && m.glowAmt <= 1.8) n.moves.glowAmt = +m.glowAmt;
  return n;
};
const actives = (m) => m.pw.filter((k) => ACTIVE.includes(k) && (k != "toss" || m.shield != "none")).slice(0, 8);
// What each of the eight Special inputs does. Without a saved map, powers fill them in order.
const slotsOf = (m) => {
  const act = actives(m); if (!m.map) return act;
  const s = Array(8).fill("");
  m.map.forEach((k, i) => { if (act.includes(k) && !s.includes(k)) s[i] = k; });
  for (const k of act) if (!s.includes(k)) s[s.indexOf("")] = k;
  return s;
};
// Put a power on a button (or clear it with ""). A power already elsewhere swaps places.
const mapSlot = (m, i, k) => {
  const s = Array.from({ length: 8 }, (_, j) => slotsOf(m)[j] || ""), had = s.indexOf(k), old = s[i];
  if (k && had >= 0) s[had] = old;
  s[i] = k;
  m.pw = m.pw.filter((p) => !actives(m).includes(p) || s.includes(p));
  if (k && !m.pw.includes(k)) m.pw.push(k);
  if (k == "toss" && m.shield == "none") m.shield = "round";
  m.map = s;
};
// The power an input fires. An empty button falls back: air to ground, then to the first power.
const slotPick = (act, i, air) => (air && act[4 + i]) || act[i] || (act.length < 8 && act[i % act.length]) || act.find(Boolean) || "ball";
// Every input and what it does, for the creator and the in-fight list
const HEAVYTHROW = {
  hammer: { name: "Hammer throw", speed: 11, damage: 64, start: 13 },
  axe: { name: "Axe throw", speed: 14, damage: 56, start: 10 }
};
const buttonList = (m) => {
  const s = slotsOf(m), nm = (i) => !s.some(Boolean) ? "No Special equipped" : s[i] ? ABILITIES[s[i]].n : "Also " + ABILITIES[slotPick(s, i % 4, i > 3)].n;
  const hk = heavyWp(m), split = hk != m.wp, kind = (k) => [WEAPONS[k], k != "none" && WEAPONS[k][5]];
  const light = ([w, gun], k) => k == "stingtail" ? "Stinger jab" : k == "flamechain" ? "Flaming whip" : k == "arms" ? "Piston claw" : gun == 19 ? w[0] + " shot" : k == "prismeyes" ? "Quick eye lasers" : k == "firefists" ? "Flaming punch" : gun == 16 ? "Wand spark" : gun == 15 ? k == "smokeb" ? "Smoke bomb" : "Trick bolt" : gun == 14 ? "Tentacle stab" : gun == 12 ? "Hurl scrap" : gun == 13 ? "Fire jet" : k == "fireblast" ? "Fire blast" : gun == 11 ? "Shield bash" : gun > 8 ? "Punch" : gun == 8 ? "Blast" : gun == 6 ? "Throw a card" : k == "none" || gun ? "Punch" : w[0] + " swing";
  const heavy = ([w, gun], k) => k == "stingtail" ? "Tail sweep" : k == "flamechain" ? "Double chain sweep" : k == "arms" ? "Twin claw slam" : gun == 19 ? w[0] + " power shot" : k == "prismeyes" ? "Split eye lasers" : k == "crescent" ? "Crystal bolt" : k == "firefists" ? "Flame shot" : k == "rod" ? "Star blast" : gun == 16 ? "Wand bolt" : gun == 15 ? k == "smokeb" ? "Dream bomb" : "Watching sigil" : gun == 14 ? "Tentacle smash" : gun == 12 ? "Hurl a huge piece" : gun == 13 ? "Fire beam" : k == "fireblast" ? "Big fire blast" : gun == 11 ? "Throw the shield" : gun == 9 ? "Shrink, then punch" : gun == 10 ? "Giant punch" : gun == 8 ? "Big blast" : gun == 7 ? "Web shot" : gun == 6 && split ? "Throw a card" : gun && gun != 6 ? w[0] + " shot" : k == "none" || gun ? "Heavy hit" : w[0] + " heavy swing";
  return [["Light", light(kind(m.wp), m.wp)], ["Heavy", HEAVYTHROW[hk]?.name || heavy(kind(hk), hk)],
    ["Down + Heavy", "Launcher"], ...SLOT.map((n, i) => [n, nm(i), i]), ["Super", SUPERS[m.su]], ["Tag", "Swap partner"], ["Light + Heavy", "Throw"], ["Hold away", "Block"], ["Dodge", "Any way, ground or air"]];
};
// Size and reach are the same for every custom fighter, whatever they look like
const makeFighter = (d, id) => {
  const m = d.moves, L = d.look, has = (k) => m.pw.includes(k), act = slotsOf(m), on = act.filter(Boolean), nm = (k) => ABILITIES[k || "ball"].n, y = STYLES[m.style];
  const c = { id, custom: { ...m, c3: m.wt || L.col.belt }, look: L, act, n: d.name, tag: y.n + " style", s: 1, w: 1, spd: y.spd * MOUNTS[m.mount || "none"][3], hp: y.hp, skin: L.col.skin, a: L.col.top, b: L.col.top, c: L.col.belt, glow: m.glow, fx: m.fx, stance: STANCES[m.stance] && STANCES[m.stance][1] ? m.stance : y.stance, hover: m.mount && m.mount != "none" ? MOUNTS[m.mount][2] : rigEquipped(m) ? 34 : STANCES[m.stance] && STANCES[m.stance][2] || 0, kick: y.kick, jab: y.jab, fly: false, fast: false, dmg: y.dmg, def: 1, heal: false, energy: false, shield: m.shield != "none",
    sp: { k: "proj", n: nm(on[0]), o: { vx: 6, vy: 0, r: 16, d: 66, life: 110, kind: "fireball", n: 1 } }, sp2: { k: "rush", n: nm(on[1] || on[0]), v: 8, d: 80 }, su: { k: m.su, n: SUPERS[m.su] }, fin: "Legendary" };
  // Passive powers are data too: spd, dmg and def multiply, the rest switch things on
  for (const k in ABILITIES) { const q = ABILITIES[k].mods; if (q && has(k)) for (const n in q) c[n] = typeof q[n] == "number" ? c[n] * q[n] : q[n]; }
  return c;
};
// Favorites first, then A to Z. Lists only show this order; the saved order never changes, so picks stay valid.
let shelf = [];
const shelve = () => shelf = customs.map((d, i) => [d, i]).sort((x, y) => !!y[0].fav - !!x[0].fav || x[0].name.localeCompare(y[0].name, undefined, { sensitivity: "base", numeric: true })).map((v) => v[1]);
let drawn = [];
const install = () => {
  CH.length = BASE;
  // Only redraw portraits of fighters that changed
  const now = customs.map((d) => JSON.stringify(d));
  for (const k in pc) { const i = parseInt(k) - BASE; if (i >= 0 && now[i] !== drawn[i]) delete pc[k]; }
  drawn = now;
  customs.forEach((d, i) => CH.push(makeFighter(d, "cu" + i))); shelve();
};
const copyLook = (l) => JSON.parse(JSON.stringify(l));
// Change clothes: keep what's on now in its own place, then put the other outfit on
const copyMoves = (m) => JSON.parse(JSON.stringify(m));
const keepFit = (d) => { const q = d.fits[d.wear]; q.look = copyLook(d.look); q.moves = copyMoves(d.moves); };
const putOn = (d, i) => { d.wear = i; d.look = copyLook(d.fits[i].look); d.moves = copyMoves(d.fits[i].moves || d.moves); };
const wearFit = (d, i) => { keepFit(d); putOn(d, i); };
const addFit = (d) => { if (!d.fits) { d.fits = [{ n: "Outfit 1", look: copyLook(d.look), moves: copyMoves(d.moves) }]; d.wear = 0; } if (d.fits.length >= MAXFITS) return; let k = d.fits.length + 1; while (d.fits.some((q) => q.n == "Outfit " + k)) k++; keepFit(d); d.fits.push({ n: "Outfit " + k, look: copyLook(d.look), moves: copyMoves(d.moves) }); d.wear = d.fits.length - 1; };
// ---------- The rival in different clothes ----------
// The other side can wear any outfit without touching what you have on. A dressed copy sits in CH under a negative number,
// so rosters, saves and lists never see it. "alt" is the same fighter in swapped colors, and works for everyone.
const fitSel = {}, keepCol = ["skin", "hair", "brow", "eye", "eye2", "lips", "teeth", "tongue", "beard", "mark", "mark2"];
const fitsOf = (id) => { const d = customs[id - BASE], L = d && d.fits && d.fits.length > 1 ? d.fits.map((q, i) => i) : [d ? d.wear | 0 : 0]; return [...L, "alt"]; };
const wornFit = (id) => { const d = customs[id - BASE]; return d && d.fits && d.fits.length > 1 ? d.wear : d ? d.wear | 0 : 0; };
const rivalFit = (id) => { const L = fitsOf(id); if (L.includes(fitSel[id])) return fitSel[id]; if (!pick[0].includes(id)) return wornFit(id); return L.find((v) => v != wornFit(id)); };
const fitName = (id, v) => { const d = customs[id - BASE]; return v == "alt" ? "Swapped colors" : d && d.fits && d.fits[v] ? d.fits[v].n : "Normal colors"; };
const dressId = (id) => {
  if (id < 0 || !CH[id]) return id; const v = rivalFit(id), d = customs[id - BASE]; if (v === wornFit(id)) return id; const n = -(1000 + id * 20 + (v == "alt" ? 19 : v)); let c;
  if (!d) c = { ...CH[id], alt: 1, glow: turnHue(CH[id].glow) };
  else { const q = v == "alt" ? d : d.fits[v], look = copyLook(q.look), moves = copyMoves(q.moves || d.moves); if (v == "alt") { for (const k in look.col) if (!keepCol.includes(k)) look.col[k] = turnHue(look.col[k]); for (const k in look.patc) look.patc[k] = turnHue(look.patc[k]); for (const q of look.layers) for (const k in q.c) if (!keepCol.includes(k)) q.c[k] = turnHue(q.c[k]); moves.glow = turnHue(moves.glow); } c = makeFighter({ ...d, look, moves }, "cu" + (id - BASE) + "f" + v); }
  const key = d ? JSON.stringify([c.look, c.custom, c.n]) : "b"; if (!CH[n] || CH[n].key2 != key) { c.key2 = key; CH[n] = c; for (const k in pc) if (parseInt(k) == n) delete pc[k]; } return n;
};
const dropFit = (d) => { if (!d.fits || d.fits.length < 2) return; d.fits.splice(d.wear, 1); putOn(d, Math.max(0, d.wear - 1)); };
const saveC = () => { try { localStorage.setItem(CKEY, JSON.stringify(customs)); return true; } catch (e) { return false; } };
const loadC = () => { try { const d = JSON.parse(localStorage.getItem(CKEY)); if (Array.isArray(d)) customs = d.slice(0, MAXC).map(cleanC); } catch (e) {} install(); };
const customBack = (g, d, x, y, t, f) => {
  if (d.back == "wings") for (const [r, c] of [[.3, shade22(d.c2)], [0, d.c2]]) { const q = Math.sin(t * (f.flying ? .4 : .13)) * (f.flying ? .4 : .13); g.save(); g.translate(x - 4, y); g.rotate(r + q); for (let i = 5; i >= 0; i--) lock(g, -6 - i * 3, -4 - i * 2, -30 - i * 9, 30 - i * 17, 7, c, -5); pg(g, [0, 2, -10, -16, -34, -40, -46, -52, -36, -30, -16, -2], d.c3, 1.4); g.restore(); }
  else { for (const o of [-20, -9]) { pg(g, [x + o - 5, y - 10, x + o + 5, y - 10, x + o + 6, y + 20, x + o - 6, y + 20], "#8a93a8"); pg(g, [x + o - 5, y - 10, x + o, y - 19, x + o + 5, y - 10], d.c2); const k = f.flying || f.air ? 26 : 9; lock(g, x + o, y + 21, x + o - 3, y + 24 + k + (t >> 1) % 3 * 4, 5.4, "#ff7a2a"); lock(g, x + o, y + 21, x + o - 2, y + 22 + k * .5, 3, "#ffe45a"); } }
};
// Weapon along +y from the hand
// An original armored glove with one large crystal in a claw setting
// A full armored glove: cuff, knuckle plates, fingers, thumb, and six stones set into it
const STONES = ["#b04aff", "#2f7bff", "#ff2a4a", "#ff8a1a", "#2ae06a"];
const drawRelic = (g, d, z, t = 0, hot) => {
  if (d.glove == "shards") return drawShardGlove(g, d, z, t, hot);
  const m = d.wc, q = z * 1.34, hi = mixHex(m, "#ffffff", .5), lo = shade2(m, -.34), P = (a, c, o = 1.4) => pg(g, a.map((v) => v * q), c, o);
  // Flared cuff running up the forearm
  P([-1.25, -2.9, 1.25, -2.9, .82, -1.1, -.82, -1.1], m); P([-1.25, -2.9, 1.25, -2.9, 1.16, -2.45, -1.16, -2.45], hi, 0); P([-1.05, -2.1, 1.05, -2.1, .95, -1.75, -.95, -1.75], lo, 0);
  P([-.95, -1.3, .95, -1.3, 1.15, .2, .95, .75, -.95, .75, -1.15, .2], m); P([-.85, -1.15, -.25, -1.15, -.4, .1, -.95, .2], hi, 0);
  for (let i = 0; i < 4; i++) { const x = -1.02 + i * .52; P([x, .65, x + .5, .65, x + .46, 1.6, x + .06, 1.6], m, 1.2); P([x + .06, 1.05, x + .46, 1.05, x + .46, 1.22, x + .06, 1.22], lo, 0); }
  P([1.0, -.75, 1.75, -.1, 1.55, .8, 1.1, .7, 1.2, 0], m, 1.2);
  // Each stone is a square of whole pixels, so none gets smoothed away
  const gem = (x, y, r, c) => {
    const k = g.getTransform(), px = Math.round(k.a * x * q + k.c * y * q + k.e), py = Math.round(k.b * x * q + k.d * y * q + k.f), n = r > .4 ? 4 : 3;
    if (hot || t % 90 < 8) bloom(g, x * q, y * q, q * (hot ? .8 : .5), c, .8);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#160d14"; g.fillRect(px - 2, py - 2, n + 2, n + 2); g.fillStyle = c; g.fillRect(px - 1, py - 1, n, n); g.fillStyle = "#ffffff"; g.fillRect(px - 1, py - 1, 1, 1); g.restore();
  };
  STONES.forEach((c, i) => i < 4 ? gem(-.77 + i * .52, .5, .27, c) : gem(1.42, .05, .27, c)); gem(0, -.45, .5, d.bc);
};
const q2 = (t) => (t % 3) * 4 - 4;
const drawCard = (g, c, q) => { pg(g, [-8 * q, -12 * q, 8 * q, -12 * q, 8 * q, 12 * q, -8 * q, 12 * q], c, 1.8); pg(g, [-5 * q, -8.6 * q, 5 * q, -8.6 * q, 5 * q, 8.6 * q, -5 * q, 8.6 * q], "#fbf6ea", 0); pg(g, [0, -5 * q, 3.4 * q, 0, 0, 5 * q, -3.4 * q, 0], c, 0); };
// A shield held as a weapon is noted here and painted after both arms, so the fist stays behind it
let heldShield = null;
const paintHeldShield = (g) => { const h = heldShield; if (!h) return; heldShield = null; g.save(); g.setTransform(h.at); g.translate(3, 4); g.rotate(h.atk ? -.3 : 0); g.scale(.85, 1); drawShield(g, shieldDef({ c: { custom: h.d } }), h.atk ? 25 : 21); g.restore(); };
// The Starheart rod: a short scepter whose open prongs hold a small star that never touches them
const drawRod = (g, d, t, hot, len) => {
  const m = d.wc, c = d.bc, hi = mixHex(c, "#ffffff", .6), lit = shade2(m, .5), lo = shade2(m, -.4), k = d.wshape == "broad" ? 5 : 3.6, y = len - 5, r = (hot ? 7.4 : 5.6) + Math.sin(t * .16) * .6, out = d.wshape == "curved" ? 15 : 11;
  pg(g, [-k, -17, k, -17, k, len - 19, -k, len - 19], m, 1.4); pg(g, [-k * .7, -16, -k * .1, -16, -k * .1, len - 20, -k * .7, len - 20], lit, 0); pg(g, [k * .4, -16, k, -16, k, len - 20, k * .4, len - 20], lo, 0);
  g.fillStyle = "#241a26"; for (let i = 0; i < 3; i++) g.fillRect(-k, -11 + i * 5, k * 2, 2.4);
  // A slit down the shaft shows the light inside, climbing toward the star
  g.fillStyle = shade2(c, -.3); g.fillRect(-1.2, 7, 2.4, len - 28); g.fillStyle = hi; g.fillRect(-1.2, 7 + (t * .5) % (len - 33), 2.4, 5);
  diamond(g, 0, -20, 4, 6, 0, c); pg(g, [-k - 2.4, len - 22, k + 2.4, len - 22, k + 1.4, len - 16, -k - 1.4, len - 16], d.c3, 1.2);
  bloom(g, 0, y, hot ? 30 : 19, c, hot ? 1 : .7);
  for (const s of [-1, 1]) { pg(g, [s * 2, len - 18, s * out, y - 4, s * out, y + 5, s * (out - 4), y + 15, s * (out - 2.6), y + 4, s * (out - 2.6), y - 2, s * 2, len - 13], s < 0 ? m : lo, 1.2); if (d.wshape == "jagged") pg(g, [s * (out - 1), y - 4, s * (out + 7), y - 1, s * (out - 1), y + 3], lit, 1); }
  // Solid color with a small white heart, so it reads as a star and not as more metal
  dot(g, 0, y + 1, r, c); spark4(g, 0, y + 1, r * 1.1, hi); dot(g, 0, y + 1, r * .36, "#ffffff");
};
// What it fires: a star with a ring round it, dragging a tail of smaller stars
const rodShot = (g, r, t, c) => {
  const hi = mixHex(c, "#ffffff", .6); bloom(g, 0, 0, r * 3.2, c, .8);
  pg(g, [-r * 4.4, Math.sin(t * .5) * 3, -r * .4, -r * .85, r * .5, 0, -r * .4, r * .85], shade2(c, -.3), 0); pg(g, [-r * 3, Math.sin(t * .5 + 1) * 2, -r * .3, -r * .5, r * .4, 0, -r * .3, r * .5], c, 0);
  for (let i = 0; i < 6; i++) { const u = (t * .07 + i / 6) % 1; spark4(g, -r * (1 + u * 4), Math.sin(i * 2.4 + t * .2) * r * (.4 + u * .7), r * .42 * (1 - u) + 1, i % 2 ? "#ffffff" : hi); }
  dot(g, 0, 0, r * .8, c); g.save(); g.rotate(t * .12); spark4(g, 0, 0, r * 1.6, hi); g.restore(); dot(g, 0, 0, r * .42, "#ffffff"); g.save(); g.rotate(-.4); ringAt(g, 0, 0, r * 1.5, r * .5, hi, 1.8); g.restore();
};
const drawWeapon = (g, d, t, f) => {
  if (d.wp == "flamechain") return chainInHand(g, d, t);
  if (d.wp == "stingtail") return;
  if (GUNNER_WEAPONS[d.wp]) return drawGunnerWeapon(g, d);
  if (d.wp == "prismeyes") return;
  if (WEAPON_PALETTES[d.wp]) return drawPaletteWeapon(g, d, t);
  if (TOSS[d.wp]) { g.save(); g.translate(0, 9); g.rotate(d.wp == "kunai" ? Math.PI / 2 : .6); TOSS[d.wp](g, d.wc, d.c3); g.restore(); return; }
  const w = d.wp, m = d.wc, e = d.el, tr = d.c3, wood = "#7a4a2c", lit = shade2(m, .5), len = { sword: 52, great: 70, hammer: 36, axe: 56, trident: 68, spear: 74, katana: 62, saber: 62, staff: 66, baton: 34, knife: 28, crowbar: 50, rod: 46 }[w];
  if (w == "bow") {
    // The limbs stand upright in the fist; the string draws back while aiming
    const pull = f.st == "atk" && f.mv && f.mv.sh && f.mv.sh.kind == "arrow" && f.t < f.mv.s ? Math.min(1, f.t / f.mv.s) : 0, hi = (d.pcol || {}).weapon || ELEM[e][1];
    g.save(); g.translate(0, 8);
    const limb = (c, q) => { g.strokeStyle = c; g.lineWidth = q; g.lineCap = "round"; g.beginPath(); g.moveTo(-27, -5); g.quadraticCurveTo(-14, 12, 0, 7); g.quadraticCurveTo(14, 12, 27, -5); g.stroke(); };
    limb("#160d14", 8); limb(m, 4.6); limb(lit, 1.4); pg(g, [-6, 5, 6, 5, 6, 11, -6, 11], tr, 1);
    g.strokeStyle = "#e8e4d8"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-26, -5); g.lineTo(0, -5 - pull * 16); g.lineTo(26, -5); g.stroke();
    if (pull) { pg(g, [-1.2, -6 - pull * 16, 1.2, -6 - pull * 16, 1.2, 22, -1.2, 22], wood, 1); pg(g, [-4, 20, 0, 30, 4, 20], hi || "#cfd8e6", 1); }
    if (hi) for (const x of [-26, 26]) { g.fillStyle = hi; g.fillRect(x - 2.5, -9, 5, 5); }
    g.restore(); return;
  }
  if (w == "webshot") {
    // A shooter strapped to the wrist, with the nozzle under the palm
    pg(g, [-6.4, -12, 6.4, -12, 6, -4, -6, -4], "#2a2f3e", 1.4); pg(g, [-6.4, -10, 6.4, -10, 6.4, -7.6, -6.4, -7.6], m, 0); pg(g, [-3, -4, 3, -4, 2, 4, -2, 4], "#8a93a8", 1.2); g.fillStyle = m; g.fillRect(-1.4, 3, 2.8, 3);
    if (f.st == "atk" && f.mv && f.mv.sh && f.mv.sh.kind == "web") line(g, [0, 6, 0, 24], m, 2.4); return;
  }
  if (w == "spellbolt" && drawSpellHand(g, d, t, f)) return;
  if (w == "armblast" || w == "spellbolt") {
    // No gun: a band on the wrist and the charge held in the hand
    const c = d.laser; pg(g, [-6.4, -11, 6.4, -11, 6, -5, -6, -5], w == "armblast" ? "#2a2f3e" : shade22(c), 1.4); pg(g, [-6.4, -9, 6.4, -9, 6.4, -7, -6.4, -7], c, 0);
    bloom(g, 0, 8, f.st == "atk" ? 17 : 10, c, .85); g.fillStyle = "#ffffff"; g.fillRect(-2, 6, 4, 4);
    if (w == "spellbolt") { g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 4; i++) { const a = t * .06 + i * TAU / 4; g.lineTo(Math.cos(a) * 11, 8 + Math.sin(a) * 11); } g.stroke(); }
    return;
  }
  if (w == "shrinker" || w == "grower") {
    // A size band on the wrist: green shrinks, orange grows
    const c = w == "shrinker" ? "#8affd8" : "#ffa83a"; pg(g, [-7, -11, 7, -11, 6.4, -3, -6.4, -3], "#2a2f3e", 1.4); pg(g, [-7, -8.4, 7, -8.4, 7, -5.6, -7, -5.6], c, 0); bloom(g, 0, -7, 11, c, .75);
    if (w == "grower") pg(g, [-7, -1, 7, -1, 8, 7, 3, 11, -6, 9], "#c8702a", 1.6); return;
  }
  if (w == "blaster") {
    const c = d.laser;
    pg(g, [-5, -10, 5, -10, 6, 22, -5, 22], "#4a5268"); pg(g, [-3.4, -8, -.6, -8, -.6, 20, -3.4, 20], "#aab4cc", 0); pg(g, [5, -7, 14, -10, 15, -3, 6, 3], "#2a2f3e"); pg(g, [-4, 22, 5, 22, 4, 30, -3, 30], "#8a93a8", 1.2);
    g.fillStyle = c; for (let i = 0; i < 3; i++) g.fillRect(-1, 2 + i * 6, 6, 3.4); g.fillRect(-2, 29, 5, 4);
    if (f.st == "atk" && f.mv && f.mv.sh && f.mv.sh.kind == "laser") bloom(g, 0, 33, 13, c, .9); return;
  }
  if (w == "webline") {
    const hot = f.st == "atk", L2 = hot ? 26 : 40;
    for (const [q, c] of [[3.6, "#160d14"], [1.7, m]]) for (let i = -1; i < 2; i++) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = "round"; g.beginPath(); g.moveTo(i * 2, 2); g.quadraticCurveTo(i * 9 + Math.sin(t * .1 + i) * 6, L2 * .6, i * 5 + Math.sin(t * .13 + i * 2) * 9, L2 + i * 4); g.stroke(); }
    return;
  }
  if (w == "wand") return drawWand(g, d, t, f.st == "atk");
  if (w == "tentw") return;
  if (w == "metalw") return drawPull(g, d, t, f);
  if (w == "sigilw" || w == "smokeb") return drawTrickHand(g, d, t, f);
  if (w == "firefists") return drawEmberFist(g, d, t, f);
  if (FIREWP[w]) return drawFireHand(g, d, t, f);
  if (w == "shieldw") { if (f.ro != "shield" && !f.sw) heldShield = { at: g.getTransform(), d, atk: f.st == "atk" }; return; }
  if (w == "onecard") { g.save(); g.translate(1, 9); g.rotate(.15); drawCard(g, d.card, 1.05); g.restore(); bloom(g, 0, 10, f.st == "atk" ? 26 : 13, d.card, f.st == "atk" ? .9 : .45); return; }
  if (w == "cards") { for (const [a, x] of [[-.45, -5], [0, 0], [.45, 5]]) { g.save(); g.translate(x, 9 - Math.abs(x) * .3); g.rotate(a); drawCard(g, d.card, .85); g.restore(); } if (f.st == "atk") bloom(g, 0, 10, 26, d.card, .8); return; }
  if (!len) {
    const L = w == "rifle" ? 40 : 22; g.save(); g.translate(0, 2);
    pg(g, [-4, -8, 4, -8, 5, L, -4, L], m); pg(g, [-3, -6, 0, -6, 0, L - 2, -3, L - 2], lit, 0); pg(g, [4, -6, 13, -9, 14, -3, 5, 3], "#3a3f4e"); pg(g, [-2, L, 3, L, 3, L + 5, -2, L + 5], tr, 1); if (w == "rifle") { pg(g, [-8, 6, -4, 6, -4, 20, -8, 20], "#3a3f4e", 1); pg(g, [-4, -8, 5, -8, 8, -24, -2, -24], shade22(m)); }
    if (e != "plain") { g.fillStyle = (d.pcol || {}).weapon || ELEM[e][1]; for (let i = 0; i < 3; i++) g.fillRect(-1, 2 + i * 6, 4, 3); if (f.st == "atk") lock(g, 0, L + 5, (t % 3) * 2 - 2, L + 17, 4, (d.pcol || {}).weapon || ELEM[e][1]); } g.restore(); return;
  }
  if (w == "katana") {
    blade(g, { ...d, wshape: d.wshape == "standard" ? "curved" : d.wshape }, len, 3.6, 10);
    pg(g, [-7, 1, 7, 1, 7, 5, -7, 5], tr, 1.2); pg(g, [-2.8, -16, 2.8, -16, 2.8, 1, -2.8, 1], "#241a26", 1.2); g.fillStyle = tr; for (let i = 0; i < 3; i++) g.fillRect(-2.6, -13 + i * 4.6, 5.2, 1.8);
  }
  else if (w == "knife") { blade(g, d, len, 3.6, 9); pg(g, [-6, 1, 6, 1, 6, 5, -6, 5], tr, 1.2); pg(g, [-2.8, -10, 2.8, -10, 2.8, 1, -2.8, 1], "#241a26", 1.2); }
  else if (w == "baton") { const k = d.wshape == "broad" ? 5.4 : 3.8; pg(g, [-k, -12, k, -12, k, len, -k, len], m, 1.4); g.fillStyle = "#241a26"; for (let i = 0; i < 3; i++) g.fillRect(-k, -10 + i * 4.4, k * 2, 2); pg(g, [-k - 1, len - 8, k + 1, len - 8, k, len + 3, -k, len + 3], d.bc, 1); if (d.wshape == "jagged") for (const q of [-1, 1]) pg(g, [q * k, len - 22, q * (k + 7), len - 18, q * k, len - 14], m, 1); if (t % 8 < 4) lock(g, 0, len + 2, q2(t), len + 14, 3.4, d.bc); }
  else if (w == "crowbar") {
    // Six-sided bar, a chisel end below the fist, and a gooseneck that ends in a split claw
    const k = d.wshape == "broad" ? 4.6 : 3.2, h = d.wshape == "curved" ? 1.35 : 1, lo = shade2(m, -.4), dark = "#160d14", neck = (c, q, o = 0) => { g.strokeStyle = c; g.lineWidth = q; g.lineCap = "butt"; g.lineJoin = "round"; g.beginPath(); g.moveTo(o, len - 14); g.lineTo(o, len - 4); g.quadraticCurveTo(o, len + 9 * h - o, 9 * h, len + 9 * h - o); g.quadraticCurveTo(17 * h - o, len + 8 * h - o, 18 * h - o, len - 3); g.stroke(); };
    pg(g, [-k, -18, k, -18, k + 1.6, -25, k + 3.4, -31, k - 1, -31, -k, -25], lit, 1.4); neck(dark, k * 2 + 3); pg(g, [-k, -19, k, -19, k, len - 10, -k, len - 10], m, 1.5); neck(m, k * 2); neck(lo, k * .8, k * .5);
    pg(g, [k * .3, -18, k, -18, k, len - 10, k * .3, len - 10], lo, 0); pg(g, [-k * .7, -18, -k * .1, -18, -k * .1, len - 6, -k * .7, len - 6], lit, 0);
    const x = 18 * h, y = len - 2; pg(g, [x - k - .6, y, x + k + .6, y, x + k + 3, y - 14, x + 1.6, y - 10, x, y - 4, x - 1.6, y - 10, x - k, y - 14], lit, 1.4); g.fillStyle = "#ffffff"; g.fillRect(x + k, y - 11, 1.6, 6);
    g.fillStyle = tr; for (let i = 0; i < 4; i++) g.fillRect(-k, -13 + i * 4.6, k * 2, 2.6); g.fillStyle = lo; for (const [a, b] of [[-1, 16], [1, 27], [-2, 35]]) g.fillRect(a, b, 2, 1.6);
    if (d.wshape == "jagged") for (const q of [-1, 1]) for (const b of [len - 30, len - 20]) pg(g, [q * k, b - 4, q * (k + 8), b + 3, q * k, b + 3], m, 1);
  }
  else if (w == "rod") drawRod(g, d, t, f.st == "atk", len);
  else if (w == "staff") {
    const k = d.wshape == "broad" ? 4.4 : 2.8, bend = d.wshape == "curved" ? 12 : 0;
    pg(g, [-k, -44, k, -44, k + bend * .2, 10, k + bend, len - 8, -k + bend, len - 8, -k + bend * .2, 10], m, 1.4); g.fillStyle = tr; for (const y of [-30, -4, 24]) g.fillRect(-k, y, k * 2, 4);
    for (const [x, y] of [[0, -50], [bend, len - 2]]) { if (d.wshape == "jagged") pg(g, [x, y - 13, x + 9, y, x, y + 13, x - 9, y], d.bc, 1.4); else orb3(g, x, y, 8, d.bc); g.fillStyle = "#ffffff"; g.fillRect(x - 2, y - 3, 3, 3); }
  }
  else if (w == "saber") {
    pg(g, [-3.6, -14, 3.6, -14, 3.6, 5, -3.6, 5], m, 1.4); g.fillStyle = "#241a26"; for (let i = 0; i < 3; i++) g.fillRect(-3.6, -11 + i * 4.6, 7.2, 2);
    pg(g, [-4.6, 5, 4.6, 5, 4.6, len - 4, 2.4, len + 2, -2.4, len + 2, -4.6, len - 4], d.bc, 1); pg(g, [-1.8, 6, 1.8, 6, 1.8, len - 3, 0, len - 1, -1.8, len - 3], mixHex(d.bc, "#ffffff", .85), 0);
  }
  else if (w == "sword" || w == "great") { const b = w == "great" ? 8 : 4.6; if (d.wshape != "standard" || d.wmat != "steel") { blade(g, d, len, b, 12); pg(g, [-b * 2.1, 0, b * 2.1, 0, b * 1.8, 5, -b * 1.8, 5], tr, 1.2); pg(g, [-2.6, -14, 2.6, -14, 2.6, 0, -2.6, 0], wood, 1.2); } else { pg(g, [-b, 4, b, 4, b, len - 12, 0, len, -b, len - 12], m); pg(g, [-b, 5, 0, 5, 0, len - 2, -b, len - 12], lit, 0); pg(g, [-b * 2.1, 0, b * 2.1, 0, b * 1.8, 5, -b * 1.8, 5], tr, 1.2); pg(g, [-2, -11, 2, -11, 2, 0, -2, 0], wood, 1); } }
  else {
    if (d.wshape == "broad") g.scale(1.35, 1); else if (d.wshape == "curved") g.transform(1, 0, .14, 1, 0, 0);
    if (d.wshape == "jagged") for (const q of [-1, 1]) for (const y of [len - 34, len - 22]) pg(g, [q * 2, y - 5, q * 13, y + 3, q * 2, y + 4], m, 1);
    const butt = w == "hammer" ? -15 : -26;
    pg(g, [-2.2, butt, 2.2, butt, 2.2, len - 6, -2.2, len - 6], wood, 1.2);
    if (w == "hammer") { pg(g, [-3, butt - 3, 3, butt - 3, 3, butt + 1, -3, butt + 1], tr, 1); line(g, [0, butt - 3, -6, butt - 9, 1, butt - 11, 3, butt - 5], "#4a2c1a", 1.8); }
    if (w == "hammer") { pg(g, [-17, len - 18, 17, len - 18, 19, len - 14, 19, len + 2, 17, len + 6, -17, len + 6, -19, len + 2, -19, len - 14], m); pg(g, [-17, len - 16, -3, len - 16, -3, len + 4, -17, len + 4], lit, 0); pg(g, [-5, len - 19, 5, len - 19, 5, len + 7, -5, len + 7], tr, 1.2); }
    if (w == "axe") { for (const q of [-1, 1]) { pg(g, [q * 2, len - 22, q * 14, len - 30, q * 22, len - 14, q * 14, len + 4, q * 2, len - 6], m); pg(g, [q * 14, len - 28, q * 21, len - 14, q * 14, len + 2, q * 16, len - 14], lit, 0); } pg(g, [-4, len - 24, 4, len - 24, 4, len - 4, -4, len - 4], tr, 1.2); }
    if (w == "trident") { pg(g, [-15, len - 18, -11, len - 18, -9, len - 10, 9, len - 10, 11, len - 18, 15, len - 18, 13, len + 6, 9, len - 4, 3, len - 4, 0, len + 14, -3, len - 4, -9, len - 4, -13, len + 6].map((v, i) => i % 2 ? v - 4 : v), m); pg(g, [-3, len - 18, 3, len - 18, 3, len - 12, -3, len - 12], tr, 1); }
    if (w == "spear") { pg(g, [-6, len - 16, 0, len - 22, 6, len - 16, 0, len + 8], m); pg(g, [-6, len - 16, 0, len - 20, 0, len + 5], lit, 0); lock(g, 0, len - 22, -10, len - 34, 3, tr); }
  }
  const z0 = w == "sword" || w == "great" ? 10 : len - 26, z1 = len;
  // The element flares while swinging
  const hot = f.st == "atk", elc = ELEM[e][1];
  if (elc) for (let i = 0; i < (hot ? 7 : 3); i++) { const k = (t * .06 + i * .31) % 1, x = Math.sin(i * 7.3 + t * .11) * (8 + k * 12), y = lerp(z0, z1, (i * .37) % 1); g.fillStyle = k < .4 ? "#ffffff" : elc; g.fillRect(x - 1.5, y - k * 22, 3, 3); }
  if (hot && !elc) { const k = (t * .12) % 1; g.fillStyle = "#ffffff"; g.fillRect(-1, lerp(z0, z1, k) - 5, 2.4, 10); g.fillRect(-5, lerp(z0, z1, k) - 1, 10, 2.4); }
  if (e == "fire") for (let i = 0; i < 6; i++) { const y = lerp(z0, z1, i / 5), q = i % 2 ? 1 : -1, k = 9 + (t * 3 + i * 5) % 9; lock(g, q * 4, y, q * (6 + k * .7), y - k * .5 + 9, 4.6, i % 3 ? "#ff7a1f" : "#ffd23a", q * 3); }
  if (e == "bolt") { g.lineWidth = 2; for (const [c, o] of [["#5ad0ff", 0], ["#ffffff", 3]]) { g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(((i * 7 + (t >> 2) * 5 + o) % 5 - 2) * 5, lerp(z0 - 4, z1 + 4, i / 6)); g.stroke(); } }
  if (e == "water") { g.lineWidth = 3; for (const [c, o] of [["#2f9bff", 0], ["#e8fbff", Math.PI]]) { g.strokeStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(Math.sin(i * .9 - t * .3 + o) * 9, lerp(z0 - 4, z1 + 4, i / 14)); g.stroke(); } for (let i = 0; i < 4; i++) { const k = (t * .05 + i * .27) % 1; orb3(g, (i % 2 ? 1 : -1) * (8 + k * 8), lerp(z1, z0, i / 4) + k * 14, 3.4 * (1 - k * .5), "#2f9bff"); } }
  if (e == "ice") for (let i = 0; i < 5; i++) { const y = lerp(z0, z1, i / 4), q = i % 2 ? 1 : -1; pg(g, [q * 3, y - 4, q * (12 + i % 3 * 3), y + 4, q * 3, y + 4], i % 2 ? "#a8f0ff" : "#e8fdff", 1); }
};
// The streak a weapon leaves through the air, dressed in its element. Drawn over the fighters.
const weaponArc = (f) => {
  const m = f.mv, d = armed(f, f.c.custom), W0 = d && WEAPONS[d.wp]; if (!W0 || d.wp == "none" || W0[5] || m.sh || m.sup || !m.a || f.t < m.s || f.t >= m.s + m.a + 6) return;
  const p = Math.min(1, (f.t - m.s + 1) / (m.a + 1)), fade = f.t < m.s + m.a ? 1 : 1 - (f.t - m.s - m.a) / 6, up = m.w == "upW", e = d.el;
  const c = ELEM[e][1] || m.col || d.wc, a0 = up ? 1.25 : -1.7, a1 = up ? -1.45 : 1, head = lerp(a0, a1, p), tail = lerp(a0, a1, Math.max(0, p - .85)), r = Math.max(56, m.re * .82);
  const x = f.x + f.dir * 14, y = FL + f.y - 78 * f.c.s, q = (a, k) => [x + f.dir * Math.cos(a) * r * k, y + Math.sin(a) * r * k * .92];
  return { c, e, fade, head, tail, q };
};
// The ten rings fly off the arm, loop round the rival and come back
const ringLash = (g, f, d) => {
  const m = f.mv; if (m.sh || m.sup || !m.a) return;
  const t = f.t - m.s + 3, span = m.a + 6; if (t < 0 || t > span + 10) return;
  const o = A(1 - f.side), c = d.wc, x0 = f.x + f.dir * 30, y0 = FL + f.y - 84 * f.c.s, gap = (o.x - f.x) * f.dir, near = gap > 0 && gap < m.re + 60;
  const reach = near ? Math.max(30, gap - 30) : Math.max(60, m.re - 30), ty = near ? clamp(FL + o.y - 70, y0 - 60, y0 + 50) : y0;
  for (let i = 0; i < 7; i++) {
    const u = (t - i * 1.3) / span; if (u <= 0 || u >= 1) continue;
    const at = (v) => { const k = Math.sin(Math.PI * v); return [x0 + f.dir * reach * k, lerp(y0, ty, k) + Math.sin(v * TAU + i * 1.8) * (16 + i * 4)]; };
    for (let j = 3; j > 0; j--) { g.save(); g.globalAlpha = .26; ring10(g, ...at(Math.max(0, u - j * .06)), c, f.t * .6 + i - j, 11); g.restore(); }
    const [x, y] = at(u); bloom(g, x, y, 20, c, .6); ring10(g, x, y, c, f.t * .6 + i, 12);
    if (near && Math.abs(u - .5) < .1) { bloom(g, x, y, 30, "#ffffff", .75); ringAt(g, x, y, 19, 19, c, 3); }
  }
};
// The shield sweeps through the air, leaving copies of itself and a wake in its colors
const shieldSwing = (g, f) => {
  const m = f.mv; if (!m.sw || m.sh || m.sup) return;
  const t = f.t - m.s + 3; if (f.st != "atk") return;
  const d = shieldDef(f), big = m.sw == 3, [a0, a1] = big ? [-2.5, 1.15] : m.sw == 2 ? [1.4, -1.35] : [-2.1, .75];
  // The one shield travels on the end of the swinging arm for the whole move
  const x = f.x + f.dir * 10, y = FL + f.y - 84 * f.c.s, r = big ? 62 : 50, head = clamp(t / (m.a + 2), 0, 1), fade = clamp(1 - (t - m.a - 2) / 7, 0, 1);
  const at = (k, q = 1) => { const a = lerp(a0, a1, k); return [x + f.dir * Math.cos(a) * r * q, y + Math.sin(a) * r * q * .92]; };
  const tail = Math.max(0, head - .8), band = (q0, q1, col) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push(...at(lerp(tail, head, i / 10), q1)); for (let i = 10; i >= 0; i--) pts.push(...at(lerp(tail, head, i / 10), lerp(q1, q0, i / 10))); pg(g, pts, col, 0); };
  g.save(); g.globalAlpha *= fade * .7; if (head > 0) { band(.72, 1.45, d.s1); band(1.05, 1.38, d.s2); band(1.34, 1.48, "#ffffff"); } g.restore();
  const [hx, hy] = at(head);
  const sx = f.x + f.dir * 6, sy = y - 6, sleeve = ((f.c.look || {}).col || {}).sleeve || f.c.b;
  line(g, [sx, sy, hx, hy], "#160d14", 15); line(g, [sx, sy, hx, hy], sleeve, 10);
  g.save(); bloom(g, hx, hy, big ? 42 : 28, d.s2, .6 * fade); g.translate(hx, hy); g.rotate(lerp(a0, a1, head) * f.dir * .4); g.scale(.85, 1); drawShield(g, d, big ? 30 : 22); g.restore();
  if (big && head == 1 && t < m.a + 12) { const k = clamp((t - m.a - 2) / 10, 0, 1); ringAt(g, hx, FL + 2, 20 + k * 90, 8 + k * 16, d.s2, 5 * (1 - k) + 1); for (let i = -2; i <= 2; i++) line(g, [hx + i * 14, FL - 4, hx + i * (22 + k * 40), FL - 16 - (2 - Math.abs(i)) * 14 * k], "#ffffff", 3 * (1 - k)); }
};
const drawArc = (g, f) => {
  if (armed(f, f.c.custom)?.wp == "shieldw") return shieldSwing(g, f);
  if (armed(f, f.c.custom)?.wp == "rings") return ringLash(g, f, armed(f, f.c.custom));
  if (armed(f, f.c.custom)?.wp == "webline") return webLash(g, f);
  const A = weaponArc(f); if (!A) return; const { c, e, fade, head, tail, q } = A, N = 12, pts = [], t = f.t * 3, at = (i) => lerp(tail, head, i / N);
  for (let i = 0; i <= N; i++) pts.push(...q(at(i), 1.06)); for (let i = N; i >= 0; i--) pts.push(...q(at(i), 1.06 - .36 * (i / N)));
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = .75 * fade; pg(g, pts, c, 0);
  g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); for (let i = 4; i <= N; i++) g.lineTo(...q(at(i), 1.03)); g.stroke(); g.globalAlpha = fade;
  const [hx, hy] = q(head, .98); bloom(g, hx, hy, 34, c, fade);
  for (let i = 2; i <= N; i += 2) {
    const [px, py] = q(at(i), 1.1), [ox, oy] = q(at(i), 1.34), j = Math.sin(i * 5.1 + t);
    if (e == "fire") { pg(g, [...q(at(i) - .09, 1.02), ox + j * 4, oy - 12 - j * 5, ...q(at(i) + .09, 1.02)], i % 4 ? "#ff7a1f" : "#ffd23a", 0); bloom(g, px, py, 14, "#ff5a14", .5 * fade); }
    else if (e == "bolt") bolt(g, px, py, ox + j * 10, oy - j * 10, "#5ad0ff", 1.6, 9);
    else if (e == "ice") pg(g, [...q(at(i) - .06, 1.04), ox, oy, ...q(at(i) + .06, 1.04)], i % 4 ? "#a8f0ff" : "#ffffff", 0);
    else if (e == "water") { g.fillStyle = "#2f9bff"; g.beginPath(); g.arc(ox + j * 4, oy + j * 6, 4.4 - i * .15, 0, TAU); g.fill(); bloom(g, ox, oy, 10, "#8fd8ff", .6 * fade); }
    else { g.fillStyle = "#ffffff"; g.fillRect(ox - 1 + j * 5, oy - 1, 3, 3); }
  }
  g.restore();
};
// A rope of webbing: two threads twisting round each other, tied across, with sticky beads
const webStrand = (g, x0, y0, x1, y1, c, t = 0, w = 1) => {
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < 2) return;
  const n = Math.max(5, len / 13 | 0), nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  const at = (i, s) => { const k = i / n, q = s * Math.sin(i * 1.25 + t * .12) * 4.6 * w * Math.min(1, Math.min(k, 1 - k) * 6 + .15); return [lerp(x0, x1, k) + nx * q, lerp(y0, y1, k) + ny * q + Math.sin(k * Math.PI) * 3]; };
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [wd, col] of [[3.8 * w, "#160d14"], [1.6 * w, c]]) for (const s of [-1, 1]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...at(i, s)); g.stroke(); }
  g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 1; i < n; i++) { g.moveTo(...at(i - .5, 1.3)); g.lineTo(...at(i + .5, -1.3)); } g.moveTo(x0, y0); g.lineTo(x1, y1 + 0); g.stroke();
  g.fillStyle = "#ffffff"; for (let i = 3; i < n; i += 4) { const [a, b] = at(i, 1); g.fillRect(a - 1.5, b - 1.5, 3, 3); }
  g.restore();
};
// A spider net: spokes with rings that sag between them
const webNet = (g, x, y, r, c, rot = 0, spokes = 8, rings = 3) => {
  const P = (i, q) => [x + Math.cos(rot + i * TAU / spokes) * r * q, y + Math.sin(rot + i * TAU / spokes) * r * q];
  g.save(); g.lineCap = "round";
  for (const [wd, col] of [[3.4, "#160d14"], [1.4, c]]) {
    g.strokeStyle = col; g.lineWidth = wd; g.beginPath();
    for (let i = 0; i < spokes; i++) { g.moveTo(x, y); g.lineTo(...P(i, 1.15)); }
    for (let j = 1; j <= rings; j++) { const q = j / rings; g.moveTo(...P(0, q)); for (let i = 0; i < spokes; i++) g.quadraticCurveTo(...P(i + .5, q * .68), ...P(i + 1, q)); }
    g.stroke();
  }
  g.restore();
};
// Web strings whip out to the end of their reach and back, with cross strands between
const webLash = (g, f) => {
  const m = f.mv; if (m.sh || m.sup || !m.a || f.t < m.s - 2 || f.t >= m.s + m.a + 7) return;
  const k = f.t < m.s + m.a ? Math.min(1, (f.t - m.s + 3) / 4) : 1 - (f.t - m.s - m.a) / 7, c = f.c.custom.wc, x = f.x + f.dir * 40, y = FL + f.y - 84 * f.c.s, len = Math.max(60, m.re) * k, up = m.w == "upW" ? -46 : 0, pts = (i) => Array.from({ length: 9 }, (_, j) => [x + f.dir * len * j / 8, y + up * j / 8 + Math.sin(j * 1.3 + f.t * .9 + i * 2) * 7 * (1 - j / 10) + (i - 1) * 16 * j / 8]);
  for (let i = 0; i < 2; i++) { const p = pts(i * 2); webStrand(g, ...p[0], ...p[4], c, f.t * 6 + i * 9, .9); webStrand(g, ...p[4], ...p[8], c, f.t * 6 + i * 9 + 4, .9); }
  for (let j = 2; j < 9; j += 2) line(g, [...pts(0)[j], ...pts(1)[j - 1], ...pts(2)[j]], c, 1.4);
  webNet(g, ...pts(1)[8], 8 + 14 * k, c, f.t * .25);
};
// Anyone caught in a web is bound up in a cocoon of it
const webWrap = (g, f) => {
  if (!(f.webbed > 0)) return; g.save(); g.globalAlpha = Math.min(1, f.webbed / 20);
  const y = FL + f.y;
  for (let i = 0; i < 7; i++) { const h = y - 18 - i * 15, w = 25 - Math.abs(i - 3) * 2, s = i % 2 ? 1 : -1; g.strokeStyle = "#f4f7ff"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(f.x - w, h + s * 5); g.quadraticCurveTo(f.x, h + 13, f.x + w, h - s * 5); g.stroke(); line(g, [f.x - w, h + s * 5, f.x + w * .4, h - 9], "#dbe4f4", 1); }
  webNet(g, f.x + 4, y - 74, 22, "#f4f7ff", .4, 7, 3); webNet(g, f.x - 9, y - 28, 13, "#f4f7ff", 1.1, 6, 2); g.restore();
};
const drawShield = (g, d, r = 20) => {
  const k = r * d.sz, sh = d.shield, pts = sh == "kite" ? [-.85, -.95, 0, -1.15, .85, -.95, .8, .1, 0, 1.35, -.8, .1] : sh == "tower" ? [-.75, -1.25, .75, -1.25, .85, -1, .85, 1.15, .7, 1.35, -.7, 1.35, -.85, 1.15, -.85, -1] : Array.from({ length: sh == "hex" ? 6 : 18 }, (_, i, n = sh == "hex" ? 6 : 18) => [Math.cos(i * TAU / n), Math.sin(i * TAU / n)]).flat();
  const s = (z, dx = 0) => pts.map((v, i) => v * k * z + (i % 2 ? 0 : dx)), clip = (z) => { g.save(); g.beginPath(); s(z).forEach((v, i, a) => i % 2 || g.lineTo(v, a[i + 1])); g.clip(); };
  // Thick edge behind, metal rim, raised face, rivets and a glint
  pg(g, s(1.04, -k * .17), shade2(d.s2, -.58), 2); pg(g, s(1), shade2(d.s2, -.2), 2); clip(1); pg(g, [-k * 1.2, -k * 1.5, k * .5, -k * 1.5, -k * 1.2, k * .6], shade2(d.s2, .34), 0); g.restore();
  pg(g, s(.77), shade2(d.s1, -.5), 0); pg(g, s(.7), d.s1, 0); clip(.7); pg(g, [-k, -k * 1.5, k * .05, -k * 1.5, -k * .75, k * 1.5, -k, k * 1.5], shade2(d.s1, .28), 0); pg(g, [k, -k * .4, k, k * 1.5, -k * .5, k * 1.5], shade2(d.s1, -.28), 0); pg(g, [k * .25, -k * 1.5, k * .48, -k * 1.5, -k * .42, k * 1.5, -k * .65, k * 1.5], "rgba(255,255,255,.3)", 0); g.restore();
  for (let i = 0; i < pts.length; i += sh == "round" ? 6 : 2) orb3(g, pts[i] * k * .875, pts[i + 1] * k * .875, k * .085, shade2(d.s2, .45));
  const e = d.em, u = k * .5, c = d.s2;
  if (e == "bolt") pg(g, [.2, -1, -.6, .15, -.05, .15, -.25, 1, .6, -.2, .08, -.2, .5, -1].map((v) => v * u), c, 1);
  if (e == "star") pg(g, Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 - Math.PI / 2, q = i % 2 ? .36 : 1; return [Math.cos(a) * q * u, Math.sin(a) * q * u]; }).flat(), c, 1);
  if (e == "cross") pg(g, [-.25, -1, .25, -1, .25, -.25, .9, -.25, .9, .25, .25, .25, .25, 1, -.25, 1, -.25, .25, -.9, .25, -.9, -.25, -.25, -.25].map((v) => v * u), c, 1);
  if (e == "flame") pg(g, [0, -1.1, .35, -.4, .7, -.5, .65, .5, 0, 1, -.65, .5, -.6, -.2, -.25, -.1].map((v) => v * u), c, 1);
  if (e == "none") orb3(g, 0, 0, k * .24, d.s2);
  if (e == "eye") { pg(g, [-1, 0, 0, -.6, 1, 0, 0, .6].map((v) => v * u), c, 1); orb3(g, 0, 0, u * .34, d.glow); }
};
P.stBoxer = [.24, .45, 2.05, 1, 1.95, .6, -.1, -.45, -.7];
P.stKicker = [.02, 0, 1.5, .6, 1.8, 1.05, .3, -.3, -.5];
P.stPower = [.12, .75, 1.7, .25, 1.2, 1, 0, -.8, -.9];
P.stSwift = [.42, -.5, .5, .8, 1.6, 1.15, -.3, -.7, -1.15];
P.fly = [.8, 1.75, 1.65, -.8, -.6, -.55, -.95, -.95, -1.3];
P.chest = [-.3, -.85, -.5, -1.2, -.9, .75, 0, -.5, -.6];
P.eyes = [.28, -.5, .4, -.9, -.2, .8, 0, -.5, -.7];
P.swing = [.45, 1.35, 1.2, -1, -.2, .95, .05, -.8, -.8];
// Heavy attacks may carry a different weapon from Light
const heavyWp = (d) => d.wph && d.wph != "same" ? d.wph : d.wp;
const handWeapon = (w) => !["stingtail", "flamechain", "prismeyes", "relic", "arms", "rings", "claws", "twin", "webshot", "armblast", "spellbolt", "metalw", "sigilw", "tentw", "shrinker", "grower", "smokeb"].includes(w) && !FIREWP[w];
const carriesBoth = (d) => d?.carry == "both" && handWeapon(d.wp) && handWeapon(heavyWp(d));
const gunnerCastHands = (f) => f.gunnerCast || f.st == "atk" && f.mv?.sup == "gunnerbarrage";
// The weapon in the fighter's hands right now: it swaps for the length of a Heavy attack
const armed = (f, d) => d && (f.rodCast || f.st == "atk" && f.mv?.sup == "energydrain") ? { ...d, wp: "rod" } : d && heavyWp(d) != d.wp && (f.hw || f.st == "atk" && f.mv && f.mv.hv) ? { ...d, wp: heavyWp(d) } : d;
// Turn the standard moves into this fighter's own
const tune = (f, m) => {
  const c = f.c; let d = c.custom; if (!d || c.beast) return m;
  const heavy = m == M.H || m == M.FH || m == M.AH || m == M.CH, split = heavyWp(d) != d.wp, hv = split && (heavy || c.tiny && (WEAPONS[heavyWp(d)] || [])[5] == 9);
  if (hv) d = { ...d, wp: heavyWp(d) };
  const base = m == M.L || m == M.H || m == M.FH || m == M.CL || m == M.CH || m == M.AL || m == M.AH, W0 = WEAPONS[d.wp]; let n = m;
  if (c.kick && (m == M.H || m == M.FH)) n = { ...m, re: m.re + 14, y0: 30, w: "kickW", p: "kick" };
  if (c.jab && (m == M.L || m == M.CL || m == M.AL)) n = { ...m, s: 3, r: 6, re: m.re - 5, d: m.d * 1.1 };
  if (base && d.wp != "none") {
    const col = (WEAPON_PALETTES[d.wp] ? paletteColor(d, WEAPON_PALETTES[d.wp][d.wp == "crescent" ? 3 : 0]) : d.wp == "saber" || d.wp == "relic" || d.wp == "staff" || d.wp == "baton" || d.wp == "rod" ? d.bc : (d.pcol || {}).weapon) || ELEM[d.el][1] || undefined, el = d.el == "plain" ? "" : d.el;
    // Web blasters fire a glob that snares; web strings lash at range and snare too
    if (W0[5] == 7) { if (m == M.H || m == M.FH || m == M.AH) n = { ...m, s: 7, a: 6, r: 14, re: 0, w: "cast", p: "cast", keep: 1, sh: { vx: 14, vy: 0, r: 10, d: 34, life: 55, kind: "web", n: 1, el: "web", c: d.wc } }; }
    else if (d.wp == "webline") n = { ...m, re: m.re + W0[1], d: m.d * W0[2], r: m.r + 2, y0: m.y0 - 6, y1: m.y1 + 10, el: "web", col: d.wc, p: m == M.L || m == M.H || m == M.FH ? "swing" : m.p };
    // Throwing shield: Light bashes with it, Heavy throws it
    else if (W0[5] == 11) n = m == M.H || m == M.FH || m == M.AH ? { ...m, s: 8, a: 2, r: 16, d: 0, re: 0, w: "hvW", p: "cast", keep: 1, bfx: throwShield } : magic.some((e) => e.away == "shield" && e.f == f) ? m : m == M.L ? f.ch == 3 ? { ...m, s: 11, a: 7, r: 20, go: 6, re: m.re + 66, d: m.d * 2, y0: 0, y1: m.y1 + 40, kb: 11, la: -10, w: "upW", p: "asmash", sw: 3 } : { ...m, s: 5, a: 6, re: m.re + 42, d: m.d * 1.25, kb: 1, go: 4, y1: m.y1 + 20, w: f.ch == 2 ? "low" : "hvW", p: f.ch == 2 ? "up" : "swing", sw: f.ch == 2 ? 2 : 1 } : { ...m, re: m.re + 16, d: m.d * 1.2, kb: (m.kb || 4) + 3 };
    else if (HEAVYTHROW[d.wp] && m != M.CH && heavy) {
      const q = HEAVYTHROW[d.wp];
      n = { ...m, s: q.start, a: 4, r: 22, re: 0, w: "cast", p: "cast", keep: 1,
        sh: { vx: q.speed, vy: m == M.AH ? 4 : 0, r: 14, d: q.damage, life: 55, kind: "toss", tw: d.wp, tz: d.wsz, n: 1, el, c: d.wc, h: d.c3 } };
    }
    else if (d.wp == "crescent" && (m == M.H || m == M.FH || m == M.AH)) n = { ...m, s: 10, a: 4, r: 19, re: 0, w: "cast", p: "cast", keep: 1, sh: { vx: 13, vy: 0, r: 12, d: 55, life: 62, kind: "wandb", n: 1, el, c: col } };
    // Starheart rod: Light and the launcher swing it, every other Heavy fires its star
    else if (d.wp == "rod" && (m == M.H || m == M.FH || m == M.AH)) n = { ...m, s: 10, a: 5, r: 19, re: 0, w: "cast", p: "cast", keep: 1, sh: { vx: 12, vy: m == M.AH ? 4 : 0, r: 13, d: 58, life: 75, kind: "cosmo", n: 1, el, c: d.bc } };
    else if (d.wp == "rings") n = { ...m, re: m.re + 70, d: m.d * W0[2], y0: m.y0 - 10, y1: m.y1 + 18, el: "", col: d.wc, p: m == M.L || m == M.H || m == M.FH ? "swing" : m.p };
    // Blasters, arm blasts and spell hands: every Light or Heavy press fires exactly one bolt
    else if (W0[5] == 8) { const big = m == M.H || m == M.FH || m == M.AH; if (big || m == M.L || m == M.CL || m == M.AL) n = { ...m, s: big ? 8 : 3, a: big ? 5 : 3, r: big ? 18 : 10, re: 0, w: "cast", p: "cast", keep: 1, sh: { vx: big ? 15 : 17, vy: 0, r: (big ? 11 : 7) * (d.wp == "fireblast" ? 1.6 : 1), d: big ? 50 : 24, life: 60, kind: d.wp == "fireblast" ? "fireball" : d.wp == "spellbolt" ? "sbolt" : d.wp == "armblast" ? el == "fire" ? "fireball" : el == "water" ? "water" : "blast" : "laser", n: 1, low: m == M.CL, el: d.wp == "fireblast" ? "fire" : el, c: d.wp == "fireblast" ? fireCol(d) : d.laser } };
      // Blasts can leave from the eyes or chest instead of the hand
      if (n.sh && d.borig != "hands") n = { ...n, w: d.borig, p: d.borig, sh: { ...n.sh, from: d.borig, low: false } }; }
    // Ground metal: every Light and Heavy tears something out of the floor and throws it
    else if (W0[5] == 12) n = ripMove(f, m, d);
    // Fire beam: Light is a quick jet, Heavy a long roaring beam
    else if (W0[5] == 13) n = jetMove(f, m, d);
    else if (d.wp == "firefists") n = emberMove(m, d);
    else if (d.wp == "prismeyes") n = prismMove(m);
    else if (W0[5] == 19) n = gunnerMove(m, d);
    else if (d.wp == "arms") n = rigMove(m);
    else if (W0[5] == 21) n = lashMove(m, d.wp);
    // Back tentacles do the hitting, from farther off than any fist
    else if (W0[5] == 14) n = tentMove(f, m);
    // Palm sigils and smoke bombs: aimed at them, but by a route nobody can guess
    else if (W0[5] == 15) n = trickMove(f, m, d);
    // Magic wand: sparks on Light, a bolt on Heavy
    else if (W0[5] == 16) n = wandMove(f, m, d);
    // Shrink strike: Heavy shrinks you; the next punch pops you back to full size and hits hard
    else if (W0[5] == 9) { const big = m == M.H || m == M.FH || m == M.AH; if (c.tiny) n = { ...m, d: m.d * 1.9, la: m.la || -9, kb: (m.kb || 4) + 4, pop: 1 }; else if (big) n = { ...m, s: 6, a: 1, r: 6, d: 0, re: 0, w: "castW", p: "cast", keep: 1, form: TINY }; }
    // Giant fist: Heavy makes you huge as the punch lands
    else if (W0[5] == 10) { if (m == M.H || m == M.FH || m == M.AH) n = { ...m, s: m.s + 3, r: m.r + 4, d: m.d * 1.5, re: m.re + 30, y0: 20, y1: m.y1 + 60, kb: (m.kb || 4) + 3, form: GIANTFIST }; }
    // Cards are thrown with Light; every third throw in a row fans out. Heavy still hits by hand.
    // Cards picked for Heavy are thrown with Heavy, one harder card at a time
    else if (W0[5] == 6 && hv) { if (heavy) n = { ...m, s: 6, a: 4, r: 15, re: 0, w: "cast", p: "jab", keep: 1, sh: { vx: 14, vy: m == M.AH ? 5 : 0, r: 10, d: 46, life: 60, kind: TOSS[d.wp] ? "toss" : "card", tw: d.wp, tz: d.wsz, n: 1, low: m == M.CH, el, c: TOSS[d.wp] ? d.wc : d.card, h: d.c3 } }; }
    else if (W0[5] == 6) { if (m == M.L || m == M.CL || m == M.AL) { const fan = (d.wp == "cards" || d.wp == "star5" || d.wp == "kunai") && (f.thrown = (f.thrown || 0) + 1) % 3 == 0; n = { ...m, s: 4, a: 4, r: fan ? 16 : 10, re: 0, w: "cast", p: "jab", keep: 1, sh: { vx: 13, vy: m == M.AL ? 5 : 0, r: 9, d: fan ? 22 : 30, life: 60, kind: TOSS[d.wp] ? "toss" : "card", tw: d.wp, tz: d.wsz, n: fan ? 3 : 1, fan: fan ? 1.7 : 0, low: m == M.CL, el, c: TOSS[d.wp] ? d.wc : d.card, h: d.c3 } }; } }
    else if (W0[5]) { if (m == M.H || m == M.FH || m == M.AH) { const q = W0[5]; n = { ...m, s: 7, a: q == 1 ? 6 : 14, r: 14, re: 0, w: "cast", p: "cast", keep: 1, sh: q == 5 ? { vx: 9, vy: 0, r: 18, d: 78, life: 80, kind: "blast", n: 1, gap: 4, el, c: d.bc } : q == 4 ? { vx: 14, vy: 0, r: 8, d: 72, life: 70, kind: "arrow", n: 1, gap: 4, el, c: col } : { vx: q == 3 ? 15 : 12, vy: 0, r: 7, d: q == 3 ? 34 : q == 2 ? 36 : 62, life: 60, kind: "bullet", n: q == 1 ? 1 : q, gap: 4, el, c: col } }; if (q == 4) n.s = 11; } }
    else n = { ...m, re: m.re + W0[1], d: m.d * W0[2], s: m.s + (m.d > 40 ? W0[3] : W0[3] >> 1), r: m.r + (m.d > 40 ? W0[4] : W0[4] >> 1), y0: m.y0 - 6, y1: m.y1 + 14, el, col, p: m == M.L || m == M.H || m == M.FH ? "swing" : m.p, w: m == M.H || m == M.FH ? "upW" : m.w };
    // A heavy crowbar swing pries barriers open
    if (d.wp == "crowbar" && heavy) n = { ...n, pry: 1, st: (m.st || 18) + 5 };
  }
  // A second blade recovers faster and hits a little harder
  if (base && !carriesBoth(c.custom) && d.wq == 2 && PAIRED[d.wp]) n = { ...n, r: Math.max(4, n.r - 3), d: n.d * 1.08 };
  if (base && d.wp != "none") n = { ...n, s: Math.max(2, n.s), r: Math.max(4, n.r) };
  if (m == M.L && f.ch == 3 && (W0 || [])[5] != 6 && d.wp != "shieldw" && d.wp != "metalw" && !FIREWP[d.wp] && d.wp != "tentw" && (W0 || [])[5] != 15) n = finisher(f, n);
  const rub = base && c.rubber && d.wp == "none";
  if (rub) n = { ...n, re: n.re + (m == M.CH ? 20 : 105), y1: n.y1 + (m == M.CH ? 40 : 0), s: n.s + 1, p: m == M.CL ? n.p : m == M.CH ? "up" : "jab" };
  if (c.fast) n = { ...n, s: Math.max(2, Math.round(n.s * .65)), r: Math.round(n.r * .65) };
  if (rub) rubberHit(f, m, n);
  if (base && d.wp == "tentw" && phase == "go") tentHit(f, m, n);
  if (hv) n = { ...n, hv: 1 };
  if (base && (carriesBoth(c.custom) || GUNNER_WEAPONS[d.wp])) {
    const handSlot = Number((d.hand == "left") != (carriesBoth(c.custom) && heavy));
    n = { ...n, handSlot, sh: n.sh && (n.sh.from ? n.sh : { ...n.sh, handSlot }) };
  }
  return n;
};
const power = (f, i) => {
  const act = f.c.act;
  cast(f, slotPick(act, i, f.air));
};
const fly = (f, i, o) => {
  if (!f.c.fly || airOf(f)) return; const m = f.mv;
  if (!f.air || f.st == "fall" || f.st == "hit" || f.st == "down") { f.flying = false; if (!f.air) f.fuel = Math.min(330, (f.fuel ?? 330) + 3); return; }
  if (m && (m.go || m.rise || m.leap)) return;
  if (!f.flying && i.y < 0 && f.vy > -4 && f.fuel > 30) f.flying = true;
  if (f.flying) { f.fuel--; f.vx = lerp(f.vx, i.x * f.c.spd * 1.3, .2); f.vy = lerp(f.vy, i.y * 4.2, .22); if (f.y < -122 && f.vy < 0) f.vy = 0; if (f.st == "jump") f.dir = o.x >= f.x ? 1 : -1; if (f.fuel <= 0) f.flying = false; }
};
// Runs every step: burning, chill, healing, energy
const status = (f) => {
  const c = f.c; if (f.hp <= 0) { f.burn = f.chill = f.webbed = 0; return; }
  if (f.webbed > 0) { f.webbed--; if (!f.air && f.st == "walk") f.vx *= STATUS.web.slow; }
  if (f.burn > 0) { if (--f.burn % STATUS.fire.every == 0) f.hp = Math.max(1, f.hp - STATUS.fire.dmg); if (f.burn % 4 == 0) emit(f.x + (R() - .5) * 36, f.y - R() * 110, 0, -2.4, 16, 18, "#ff7a1f", 5); }
  if (f.chill > 0) { f.chill--; if (!f.air && f.st == "walk") f.vx *= STATUS.ice.slow; if (f.chill % 6 == 0) emit(f.x + (R() - .5) * 40, f.y - R() * 110, 0, .6, 18, 20, "#a8f0ff", 4); }
  if (f.formT > 0 && --f.formT <= 0) revert(f);
  if (f.ward && --f.ward.t <= 0) f.ward = null;
  if (c.heal && phase == "go") { f.hp = Math.min(c.hp, f.hp + .09); f.red = Math.max(f.red, f.hp); }
  if (c.energy && phase == "go") teams[f.side].mt = Math.min(300, teams[f.side].mt + .16);
  if (c.fast && f.st == "walk" && T % 5 == 0) ghost(f, .8);
};
const reachOk = (f, o, m, dx) => !m.ray || Math.abs(o.y - f.y) < Math.max(34, dx * .9);
const rayFx = (f, m) => {
  const g = W, o = opp(f), ch = m.ray == "chest", ice = m.ray == "ice", x = f.x + f.dir * (ch ? 14 : 18) * f.c.s, y = f.y + FL - (ch ? 78 : 112) * f.c.s, k = Math.min(1, (f.t - m.s + 1) / 4, (m.a - (f.t - m.s)) / 5), c = m.col || f.c.glow, dx = (o.x - f.x) * f.dir;
  if (k <= 0) return; const dy = o.y + FL - 74 - y, a = dx > 20 && reachOk(f, o, m, dx) && dx < m.re ? Math.atan2(dy, dx) : 0, len = ice ? 185 : Math.min(620, a && !ch ? Math.hypot(dx, dy) + 14 : 620);
  if (!ice && !ch) {
    // One thin beam out of each eye, meeting at the target
    const E = eyesOf(f).map(([ex, ey]) => [f.x + f.dir * ex, f.y + FL + ey]), mx = (E[0][0] + E[1][0]) / 2, my = (E[0][1] + E[1][1]) / 2;
    const end = [mx + f.dir * Math.cos(a) * len, my + Math.sin(a) * len];
    g.save(); g.lineCap = "round";
    for (const [w, v, al] of [[11, c, .3], [8, shade2(okHex(c), -.55), .9], [5.4, c, 1], [2, "#fff", 1]]) { g.globalAlpha = al * k; g.strokeStyle = v; g.lineWidth = w; for (const [ex, ey] of E) { g.beginPath(); g.moveTo(ex, ey); g.lineTo(end[0], end[1]); g.stroke(); } }
    g.globalAlpha = 1; for (const [ex, ey] of E) { bloom(g, ex, ey, 11, c, k); g.fillStyle = "#fff"; g.fillRect(ex - 1.5, ey - 1.5, 3, 3); } bloom(g, end[0], end[1], 46, c, .9); if (a) { g.save(); g.translate(end[0], end[1]); g.rotate(T * .3); g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i * TAU / 16, z = i % 2 ? 4 : 13 + 5 * Math.sin(T + i); g.lineTo(Math.cos(q) * z, Math.sin(q) * z); } g.fill(); g.restore(); }
    if (T % 2) emit(end[0], end[1] - FL, -f.dir * R() * 4, -R() * 5, 12, 14, c, 4, .2);
    return g.restore();
  }
  g.save(); g.translate(x, y); g.scale(f.dir, 1); g.rotate(a);
  if (ice) frostCone(g, len, okHex(m.tint, "#8fe4ff"), k);
  else if (ch) energyBeam(g, 640, 58, c, k);
  g.restore();
};
const newShots = (g, p, d) => {
  const r = p.r, t = p.t, k = p.k;
  if (shapedShot(g, p, d)) return true;
  if (k == "toss") {
    const z = p.tz || 1;
    g.scale(d * z, z);
    if (HEAVYTHROW[p.tw]) {
      g.rotate(p.t * (p.tw == "hammer" ? .24 : .36));
      g.scale(.75, .75);
      g.translate(0, -14);
      drawWeapon(g, { wp: p.tw, wc: p.c, c3: p.h || "#3a2430", el: p.el || "plain" }, p.t, { st: "" });
    } else {
      g.rotate(p.tw == "kunai" ? Math.atan2(p.vy, Math.abs(p.vx)) : p.t * .55);
      (TOSS[p.tw] || TOSS.star5)(g, p.c, p.h || "#3a2430");
    }
    return true;
  }
  if (k == "wandb") { wandBolt(g, r, t, d, p.c); return true; }
  if (k == "cosmo") { g.scale(d, 1); rodShot(g, r, t, p.c); return true; }
  if (k == "blast") { SHOTART.blast(g, r, t, p.c); return true; }
  if (k == "fireball") { g.scale(d, 1); SHOTART.fireball(g, r, t, p.tint || p.c); return true; }
  if (k == "water") { g.scale(d, 1); SHOTART.water(g, r, t, p.tint || "#2f9bff"); return true; }
  if (k == "tide") { g.scale(d, 1); const q = Math.sin(t * .3) * 3; for (const [z, c] of [[1, p.tint ? mixHex(p.tint, "#000000", .45) : "#14508f"], [.82, p.tint || "#2f9bff"], [.55, p.tint ? mixHex(p.tint, "#ffffff", .5) : "#8fd8ff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-r * 2.2, r * 1.1); g.quadraticCurveTo(-r * .9, r * .8, -r * .5 * z, -r * 1.2 * z + q); g.quadraticCurveTo(r * .5 * z, -r * 1.9 * z + q, r * 1.3 * z, -r * .7 * z); g.quadraticCurveTo(r * .5 * z, -r * .8 * z, r * .7 * z, -r * .15 * z); g.quadraticCurveTo(r * 1.2 * z, r * .5, r * z, r * 1.1); g.closePath(); g.fill(); } for (let i = 0; i < 5; i++) orb3(g, r * (.2 + i * .25), -r * (1.25 - i * .16) + q + Math.sin(t * .6 + i) * 3, 3.6, "#e8fbff"); return true; }
  if (k == "magic") { magicShot(g, p, d); return true; }
  if (k == "web") { g.scale(d, 1); webStrand(g, -r * 5.4, Math.sin(t * .6) * 3, -r * .6, 0, p.c, t * 5, .8); webNet(g, 0, 0, r * 1.6, p.c, t * .1); return true; }
  if (k == "laser") { g.rotate(Math.atan2(p.vy, p.vx)); bloom(g, 0, 0, r * 4, p.c, .8); for (const [w, h, c] of [[r * 4.2, r * .9, p.c], [r * 3.2, r * .36, "#ffffff"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(-r, 0, w, h, 0, 0, TAU); g.fill(); } return true; }
  if (k == "sbolt") { bloom(g, 0, 0, r * 3.4, p.c, .7); for (let i = 1; i < 4; i++) orb3(g, -d * r * i * 1.1, Math.sin(t * .4 + i * 2) * r * .5, r * (.5 - i * .1), p.c); if (spellShot(g, p, r, t, d)) return true; orb3(g, 0, 0, r * .8, p.c); orb3(g, 0, 0, r * .38, "#ffffff"); g.rotate(t * .18); for (const q of [0, Math.PI / 4]) { g.strokeStyle = p.c; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 4; i++) { const a = q + i * TAU / 4; g.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); } g.stroke(); } return true; }
  if (k == "card") { g.rotate(p.t * .45 * d); drawCard(g, p.c, 1); bloom(g, 0, 0, 24, p.c, .7); }
  else if (k == "arrow") { g.rotate(Math.atan2(p.vy, p.vx)); line(g, [-26, 0, 8, 0], "#160d14", 5); line(g, [-26, 0, 8, 0], "#c8955a", 2.4); pg(g, [6, -6, 20, 0, 6, 6], p.c, 1.4); for (const q of [-1, 1]) pg(g, [-28, 0, -20, q * 7, -14, 0], p.c, 1); if (p.el) { bloom(g, 12, 0, 22, p.c, .8); for (let i = 1; i < 4; i++) mote(g, -26 - i * 9, Math.sin(t * .6 + i) * 3, 4 - i * .8, "diamond", p.c); } return true; }
  if (k == "bullet") { g.rotate(Math.atan2(p.vy, p.vx)); pg(g, [-16, -2.4, 4, -3.4, 10, 0, 4, 3.4, -16, 2.4], p.c, 1); pg(g, [-6, -1.2, 7, 0, -6, 1.2], "#fff", 0); return true; }
  if (k == "thunder") { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) bolt(g, (R() - .5) * 40, -340, 0, 0, i ? p.tint || "#5ad0ff" : p.c, 4 - i, 46); g.restore(); bloom(g, 0, 0, 90, p.tint || "#8fdcff", 1); return true; }
  if (k == "shield") { g.scale(Math.cos(t * .5) * .35 + .75, 1); g.rotate(t * .5); if (p.own) drawShield(g, p.own, 17); return true; }
  return false;
};
