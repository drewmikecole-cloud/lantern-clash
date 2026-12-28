// Balance, in one place. The numbers come from computer-against-computer matches between every class (see BALANCE.md):
// SUPBAL and POWBAL multiply damage, 1 is unchanged. Change them here instead of inside the moves.
const SUPBAL = { frenzy: .86, fullstretch: 1.42, doubles: 1.3, duel: 1.4, writhe: 1.25, serpents: 1.24, polarstorm: 1.24, beam: 1.24, flurry: 1.14, unmake: 1.1, blitz: 1.12, webslam: 1.08, portals: 1.07, orbital: .92, abyss: .92, comets: .91, grandspell: .9, titans: .88, stampede: .87, rampage: .88, quake: .87, elements: .86, water: .79 };
const POWBAL = {
  chest: .68, fists: .74, laser: .8, g_cards: .9, g_curve: .9, g_missiles: .86, g_knives: .9, g_grenade: .92, r_giant: .9, g_xball: .8, g_cardbomb: .88,
  ice: 1.15, bolt: 1.1, water: 1.25, slam: 1.12, dash: 1.18, rocket: 1.12, tele: 1.15,
  g_volley: 1.25, g_vtwister: 1.3, g_vshock: 1.25, g_vflurry: 1.25, g_vrush: 1.2, g_vbolt: 1.2, h_magnet: 1.2, g_nclaws: 1.15, g_narrow: 1.4
};
// Whole classes, by the tag their powers carry
const CLASSBAL = { trick: .72, wiz: .72, symb: .9, shielder: .8, metal: .82, force: .95, prowl: .88, magic: 1, speed: 1.75, archer: 1.46, blade: 1.18, elem: 1.42, ring: 1.32, elast: 1.18, feral: 1.45, stone: 1.1, brute: .95 };
const powBal = (id) => { const q = ABILITIES[id]; let k = POWBAL[id] || 1; for (const t in CLASSBAL) if (q && q[t]) { k *= CLASSBAL[t]; break; } return k; };
// Using one power over and over wears it out: full strength, then less each time. It comes back after two seconds, or by mixing.
const WORN = [1, .88, .78, .7];
const wornK = (f, id) => { const w = f.worn ||= { id: "", t: -999, n: 0 }; w.n = w.id == id && T - w.t < 150 ? Math.min(3, w.n + 1) : 0; w.id = id; w.t = T; return WORN[w.n]; };
// How much of its damage an attack does right now
const superK = (f) => f.supT > 0 ? SUPBAL[f.c.su.k] || 1 : 1;
