// How a custom fighter moves and what their powers look like: stances, victory poses, flight,
// attack styles, shot shapes, hit effects and thrown weapons. All tables: add a row to add an option.
// Pose numbers: lean, near arm (upper, lower), far arm (upper, lower), near leg (thigh, shin), far leg (thigh, shin)
const STANCES = {
  auto: ["From fighting style"], sGuard: ["High guard", [.12, .95, 2.75, 1.15, 2.7, .5, -.14, -.42, -.7]], sTiger: ["Tiger", [.42, .7, 1.95, 1.35, 2.3, .95, -.4, -.55, -1.15]], sCrane: ["Crane", [-.04, 1.9, 2.8, -1.7, -2.6, 1.75, -.35, .02, -.04]], sHero: ["Heroic", [-.08, -.75, .75, .75, -.75, .26, .06, -.28, -.2]],
  sLow: ["Low wide", [.36, .45, 1.6, 1.2, 1.75, 1.12, -.25, -.95, -.7]], sSword: ["Swordsman", [.1, 1.05, 1.9, .8, 1.95, .62, -.1, -.58, -.74]], sWild: ["Feral", [.66, .5, .95, .95, 1.35, .9, -.55, -.35, -1.1]], sGun: ["Marksman", [.02, 1.42, 1.56, 1.2, 1.8, .42, .02, -.4, -.5]], sMage: ["Spellcaster", [-.02, -.3, 1.4, 1.35, 2.3, .38, -.06, -.36, -.42]],
  sCool: ["Arms folded", [-.08, .5, 2.05, .2, 1.95, .22, .06, -.2, -.16]], sRobot: ["Machine", [.0, .1, 1.5, .1, 1.5, .24, 0, -.24, 0]], sFloat: ["Floating", [.08, -.5, .1, .6, .7, .5, -.5, -.08, -.72], 12]
};
const VICS = {
  auto: ["Fist up"], vArms: ["Both arms up", [[-.1, 3.5, 3.7, 2.5, 2.4, .3, .02, -.3, -.22]]], vFold: ["Arms folded", [[-.1, .5, 2.05, .2, 1.95, .24, .06, -.22, -.16]]], vFlex: ["Flex", [[-.06, -1.5, -3.05, 1.5, 3.05, .34, .02, -.34, -.2], [.1, -.8, -2.1, .8, 2.1, .4, .02, -.4, -.24]]], vPoint: ["Point ahead", [[.06, 1.52, 1.54, -.5, .6, .34, .02, -.4, -.3]]],
  vKneel: ["Kneel", [[.24, .5, 1.5, -.3, .3, 1.5, -.05, .1, -1.5]]], vBow: ["Bow", [[.9, -.2, .2, .2, .5, .06, .04, -.06, -.04], [.1, .4, 2.2, -.4, -2.2, .06, .04, -.06, -.04]]], vDance: ["Dance", [[.2, 2.4, 2.9, .9, 2.2, .7, -.2, -.3, -.6], [-.2, .9, 2.2, -2.4, -2.9, .2, -.6, -.7, .2]]], vFloat: ["Rise up", [[-.14, -1.1, -.7, 1.1, .7, .3, -.35, -.05, -.5]]], vSpin: ["Shadow punches", [[.34, 1.56, 1.58, -.45, 1.6, .76, 0, -.62, -.78], [.2, -.45, 1.6, 1.56, 1.58, .76, 0, -.62, -.78], [-.06, 1.25, 2.72, -.55, 1.2, .66, -.2, -.36, -.86]]], vSalute: ["Salute", [[-.04, .1, .06, 1.5, 3.6, .1, .04, -.1, -.06]]]
};
const FLIES = { auto: ["Fists first"], fOne: ["One fist", [.95, 2.4, 2.42, -.55, -.35, -1.0, -1.2, -.95, -1.25]], fSwept: ["Arms back", [1.05, -.85, -.65, -.95, -.75, -1.05, -1.2, -1.0, -1.25]], fStand: ["Upright", [.12, -.5, .2, .7, .9, .35, -.6, -.1, -.85]], fSuper: ["Knee up", [.7, 1.9, 1.95, -.4, .5, .8, -1.0, -.95, -1.2]], fGlide: ["Wings out", [.85, 1.35, 1.5, -1.1, -1.2, -.8, -1.0, -.95, -1.2]] };
const ATTACKS = {
  auto: ["Brawler", {}], boxing: ["Boxing", { hv: "aHaymaker", up: "hook" }], karate: ["Karate chops", { jab: "aChop", hv: "aPalm", cross: "aPalm" }], kicks: ["Kick fighter", { jab: "aLowKick", cross: "kick", hook: "knee" }], feral: ["Claw swipes", { jab: "aSwipe", cross: "aSwipe2", hv: "aPounce" }], elegant: ["Fencer", { jab: "aLunge", hv: "aLunge", cross: "aChop" }], robot: ["Piston", { jab: "aPiston", cross: "aPiston", hv: "aPiston2" }], mystic: ["Mystic", { jab: "aPalm", hv: "cast", cross: "aPalm" }]
};
Object.assign(P, { aHaymaker: [.78, 1.95, 1.35, -1.4, -.6, 1.2, .1, -1.0, -1.1], aChop: [.3, 1.9, 1.2, -.3, 1.5, .8, .02, -.6, -.76], aPalm: [.42, 1.5, 1.56, .3, 1.9, .95, .02, -.76, -.9], aLowKick: [-.3, .4, 2.1, -.7, 1.4, 1.05, .95, -.16, -.12], aSwipe: [.52, 1.85, 1.15, -.9, -.2, .95, -.1, -.6, -1.0], aSwipe2: [.46, -.7, .3, 1.85, 1.15, .9, -.1, -.6, -1.0], aPounce: [.8, 1.7, 1.2, 1.5, 1.1, 1.15, -.3, -.9, -1.2], aLunge: [.5, 1.52, 1.52, -1.7, -1.3, 1.25, .0, -1.0, -1.1], aPiston: [.1, 1.57, 1.57, -.6, 1.5, .5, 0, -.5, -.5], aPiston2: [.2, 1.57, 1.57, 1.57, 1.57, .7, 0, -.7, -.7] });
for (const T0 of [STANCES, FLIES]) for (const k in T0) if (T0[k][1]) P[k] = T0[k][1];
for (const k in VICS) if (VICS[k][1]) VICS[k][1].forEach((p, i) => { P[k + i] = p; });
// Which drawn pose stands in for a named one, for this fighter
const poseFor = (f, n) => {
  const m = f.c.custom; if (!m || f.c.beast) return n;
  if ((n == "fly" || f.flying && ["rise", "drop", "jump"].includes(n)) && metalRider(f.c)) return "slab";
  if (n == "win" && VICS[m.vic] && VICS[m.vic][1]) return m.vic + (T / 22 | 0) % VICS[m.vic][1].length;
  if (n == "fly" && FLIES[m.flyp] && FLIES[m.flyp][1]) return m.flyp;
  if (f.st == "atk" && ATTACKS[m.atk] && !(f.mv && (f.mv.sh || f.mv.sup || f.mv.sp)) && ATTACKS[m.atk][1][n]) return ATTACKS[m.atk][1][n];
  return n;
};

// ---------- What a blast looks like in flight. Drawn facing +x; r is its size ----------
const SHOTS2 = {
  auto: ["Normal"], orb: ["Orb", (g, r, t, c) => { ringAt(g, 0, 0, r * 1.5, r * 1.5 * Math.abs(Math.sin(t * .1)) + 1, c, 2); orb3(g, 0, 0, r, c); orb3(g, -r * .2, -r * .2, r * .44, "#ffffff"); }],
  star: ["Star", (g, r, t, c) => { g.rotate(t * .2); const s = (z, v) => { const p = []; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, q = r * z * (i % 2 ? .55 : 1.35); p.push(Math.cos(a) * q, Math.sin(a) * q); } pg(g, p, v, 2); }; s(1, c); s(.55, "#ffffff"); }],
  skull: ["Skull", (g, r, t, c) => { for (let i = 0; i < 4; i++) lock(g, -r * .3, (i - 1.5) * r * .5, -r * (2.4 + i % 2 * .6), (i - 1.5) * r * .8 + Math.sin(t * .4 + i) * 4, r * .4, c, 3); blob(g, [[-r, -r * .2], [-r * .4, -r], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .4], [r * .7, r], [-r * .1, r], [-r * .3, r * .4]]); g.fillStyle = mixHex(c, "#ffffff", .6); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2; g.stroke(); g.fillStyle = "#140a18"; for (const x of [-.05, .66]) { g.beginPath(); g.ellipse(r * x, -r * .1, r * .25, r * .3, 0, 0, TAU); g.fill(); } for (const x of [.1, .34, .58]) line(g, [r * x, r * .5, r * x, r * .95], "#140a18", 1.4); }],
  dragon: ["Dragon", (g, r, t, c) => { const pts = []; for (let i = 0; i < 12; i++) pts.push([-i * r * .42, Math.sin(t * .35 - i * .6) * r * .5 * Math.min(1, i * .3)]); taper(g, pts, (u) => r * (.72 - u * .62), c); for (let i = 1; i < 9; i += 2) pg(g, [pts[i][0] + 3, pts[i][1] - r * .4, pts[i][0] - 5, pts[i][1] - r, pts[i][0] - 5, pts[i][1] - r * .3], shade2(c, .4), 1.2); pg(g, [-r * .6, -r * .6, r * .4, -r * .8, r * 1.7, -r * .3, r * .7, -r * .05, r * 1.4, r * .35, r * .2, r * .7, -r * .6, r * .5], c, 2); pg(g, [-r * .2, -r * .7, -r * 1.2, -r * 1.4, -r * .6, -r * .5], shade2(c, .5), 1.4); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(r * .4, -r * .4, r * .16, 0, TAU); g.fill(); }],
  disc: ["Disc", (g, r, t, c) => { g.rotate(t * .5); ringAt(g, 0, 0, r * 1.1, r * 1.1, "#1a0c20", r * .62); ringAt(g, 0, 0, r * 1.1, r * 1.1, c, r * .42); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; pg(g, [Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, Math.cos(a + .3) * r * 1.75, Math.sin(a + .3) * r * 1.75, Math.cos(a + .5) * r * 1.2, Math.sin(a + .5) * r * 1.2], "#ffffff", 1.2); } }],
  spear: ["Spear", (g, r, t, c) => { pg(g, [-r * 3, -r * .22, r * .4, -r * .3, r * .2, -r * .8, r * 2.2, 0, r * .2, r * .8, r * .4, r * .3, -r * 3, r * .22], c, 2); line(g, [-r * 2.6, 0, r * 1.4, 0], "#ffffff", r * .2); }],
  sigil: ["Magic circle", (g, r, t, c) => { ringAt(g, 0, 0, r * .8, r * 1.6, c, 2.6); ringAt(g, 0, 0, r * .55, r * 1.15, "#ffffff", 1.4); g.save(); g.scale(.5, 1); g.rotate(t * .1); const p = []; for (let i = 0; i <= 5; i++) { const a = i * 2 * TAU / 5; p.push(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); } line(g, p, c, 2); g.restore(); orb3(g, r * .3, 0, r * .4, "#ffffff"); }],
  heart: ["Heart", (g, r, t, c) => { const z = r * (1 + Math.sin(t * .4) * .1); g.beginPath(); g.moveTo(0, z * 1.1); g.bezierCurveTo(-z * 1.9, -z * .1, -z * .9, -z * 1.5, 0, -z * .5); g.bezierCurveTo(z * .9, -z * 1.5, z * 1.9, -z * .1, 0, z * 1.1); g.fillStyle = c; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.2; g.stroke(); brush(g, -z * .9, -z * .1, -z * .8, -z * .7, -z * .4, -z * .7, z * .16, "#ffffff"); }],
  crystal: ["Crystal", (g, r, t, c) => { pg(g, [-r * 1.4, 0, -r * .3, -r * .9, r * 1.8, 0, -r * .3, r * .9], c, 2); pg(g, [-r * 1.2, 0, -r * .3, -r * .8, r * .1, 0], shade2(c, .6), 0); pg(g, [r * .1, 0, r * 1.6, 0, -r * .3, r * .8], shade2(c, -.34), 0); line(g, [-r * 1.2, 0, r * 1.5, 0], "#ffffff", 1.2); }],
  fist: ["Fist", (g, r, t, c) => { for (let i = 0; i < 3; i++) brush(g, -r * .6, (i - 1) * r * .6, -r * 1.8, (i - 1) * r * .6, -r * 3, (i - 1) * r * .5, r * .18, c); g.rotate(-Math.PI / 2); fistOf(g, r * 1.15, c, 0); }],
  gear: ["Gear", (g, r, t, c) => { g.rotate(t * .25); const p = []; for (let i = 0; i < 32; i++) { const a = i * TAU / 32, q = r * (i % 4 < 2 ? 1.4 : 1.02); p.push(Math.cos(a) * q, Math.sin(a) * q); } pg(g, p, c, 2); orb3(g, 0, 0, r * .46, "#1a1420"); ringAt(g, 0, 0, r * .72, r * .72, shade2(c, .5), 1.6); }],
  bird: ["Phoenix", (g, r, t, c) => { const w = Math.sin(t * .4); for (const s of [-1, 1]) { const y = s < 0 ? -1.7 - w * .6 : -1.2 + w * .7; pg(g, [r * .4, 0, -r * .3, r * y, -r * 1.9, r * (y - .3), -r * 1.2, r * y * .5, -r * 1.5, r * y * .3, -r * .6, r * .2], s < 0 ? shade2(c, -.2) : c, 1.8); } lock(g, -r * .4, 0, -r * 2.8, r * .5, r * .4, c, 4); pg(g, [-r * .8, r * .1, r * .3, -r * .5, r * 1.6, -r * .1, r * .4, r * .5], c, 2); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(r * .7, -r * .16, r * .13, 0, TAU); g.fill(); }]
};
const SHAPED = { blast: 1, fireball: 1, water: 1, sbolt: 1, laser: 1, bullet: 1 };
const shapedShot = (g, p, d) => {
  const f = A(p.s), m = f && f.c.custom; if (!SHAPED[p.k] || !m || !SHOTS2[m.shp] || !SHOTS2[m.shp][1]) return false;
  const c = okHex(p.tint || p.c, "#38c8ff"), r = Math.max(9, p.r * (p.k == "laser" || p.k == "bullet" ? 1.3 : 1)); g.scale(d, 1); bloom(g, 0, 0, r * 3.4, c, .8); g.rotate(Math.atan2(p.vy, Math.abs(p.vx)) || 0); SHOTS2[m.shp][1](g, r, p.t, c); return true;
};

// ---------- What a landed hit throws out. k runs from 1 to 0 ----------
const ringOut = (n, fn) => { for (let i = 0; i < n; i++) fn(i * TAU / n, i); };
const IMPACTS = {
  auto: ["Comic burst"], petals: ["Petals", (g, r, k, c) => ringOut(9, (a, i) => { const q = r * (1.2 + (1 - k) * 2.6), x = Math.cos(a + k) * q, y = Math.sin(a + k) * q; g.save(); g.translate(x, y); g.rotate(a + k * 5); g.fillStyle = i % 2 ? c : shade2(c, .5); g.beginPath(); g.ellipse(0, 0, r * .4 * k + 1, r * .2 * k + .5, 0, 0, TAU); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1; g.stroke(); g.restore(); })],
  bolts: ["Lightning", (g, r, k, c) => ringOut(6, (a, i) => { const p = []; for (let j = 0; j < 5; j++) { const q = r * (.5 + j * .62), s = (j % 2 ? .22 : -.22) * r; p.push(Math.cos(a) * q - Math.sin(a) * s, Math.sin(a) * q + Math.cos(a) * s); } line(g, p, "#1a0820", 5 * k + 1.6); line(g, p, i % 2 ? "#ffffff" : c, 3 * k + .4); })],
  shatter: ["Glass shards", (g, r, k, c) => ringOut(11, (a, i) => { const q = r * (.8 + (1 - k) * (2 + i % 3)), z = r * .36 * k + 1; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q); g.rotate(a + (1 - k) * 4); pg(g, [-z, 0, 0, -z * .5, z * 1.7, 0, 0, z * .5], i % 2 ? c : "#ffffff", 1); g.restore(); })],
  runes: ["Runes", (g, r, k, c) => { ringAt(g, 0, 0, r * (2.4 - k), r * (2.4 - k), c, 3 * k + .6); ringOut(6, (a, i) => glyph(g, Math.cos(a + k) * r * (2.4 - k), Math.sin(a + k) * r * (2.4 - k), 7 * k + 2, "runes", i, "#ffffff")); }],
  stars: ["Stars", (g, r, k, c) => ringOut(7, (a, i) => glint(g, Math.cos(a) * r * (2.9 - k * 2), Math.sin(a) * r * (2.9 - k * 2), r * .7 * k + 2, i % 2 ? "#ffffff" : c))],
  sparks: ["Metal sparks", (g, r, k, c) => ringOut(16, (a, i) => { const q = r * (.8 + (1 - k) * (1.4 + i % 4 * .6)); brush(g, Math.cos(a) * q, Math.sin(a) * q + (1 - k) * (1 - k) * 22, Math.cos(a) * (q + r * .5 * k), Math.sin(a) * (q + r * .5 * k) + (1 - k) * 12, Math.cos(a) * (q + r * k), Math.sin(a) * (q + r * k) + (1 - k) * 18, 1.6, i % 3 ? "#ffd24a" : "#ffffff"); })],
  smoke: ["Shadow smoke", (g, r, k, c) => ringOut(7, (a, i) => { const q = r * (1.8 - k); g.globalAlpha = Math.min(1, k * 1.6) * .85; g.fillStyle = i % 2 ? shade2(c, -.65) : shade2(c, -.4); g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q - (1 - k) * 12, r * (.36 + (1 - k) * .4), 0, TAU); g.fill(); g.globalAlpha = 1; })],
  ripple: ["Shock rings", (g, r, k, c) => { for (const q of [1, .7, .4]) ringAt(g, 0, 0, r * (3 - k * 2) * q, r * (3 - k * 2) * q * .8, q == .7 ? "#ffffff" : c, 5 * k + .6); }],
  hearts: ["Hearts", (g, r, k, c) => ringOut(6, (a) => { const q = r * (2.6 - k * 1.6), z = r * .32 * k + 2; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q - (1 - k) * 14); SHOTS2.heart[1](g, z, 0, c); g.restore(); })]
};
const IMPKEYS = Object.keys(IMPACTS);
const impactOf = (f, x, y, big) => { const m = f.c.custom, i = m ? IMPKEYS.indexOf(m.imp) : 0; if (i > 0) emit(x, y, 0, 0, 16, 16, okHex(f.c.glow, "#38c8ff"), big ? 26 : 17, 0, "i", i); };

// ---------- Thrown weapons, drawn both in the hand and in the air ----------
const TOSS = {
  boomer: (g, c, h) => { g.beginPath(); g.moveTo(-14, 12); g.quadraticCurveTo(-13, -11, 13, -14); g.quadraticCurveTo(19, -12, 14, -7); g.quadraticCurveTo(-4, -4, -7, 14); g.quadraticCurveTo(-11, 19, -14, 12); g.fillStyle = c; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2; g.stroke(); curve(g, -10, 10, -8, -7, 11, -11, shade2(c, .5), 2); line(g, [-13, 7, -7, 8], h, 2.4); line(g, [8, -13, 9, -6], h, 2.4); },
  star5: (g, c, h) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 4.6 : 14; p.push(Math.cos(a) * r, Math.sin(a) * r); } pg(g, p, c, 1.8); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; line(g, [Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 11, Math.sin(a) * 11], shade2(c, .5), 1.2); } orb3(g, 0, 0, 3, h); },
  disc2: (g, c, h) => { orb3(g, 0, 0, 13, c); ringAt(g, 0, 0, 9, 9, h, 2.4); orb3(g, 0, 0, 4, h); },
  kunai: (g, c, h) => { pg(g, [18, 0, 2, -5, -3, 0, 2, 5], c, 1.7); line(g, [0, 0, 14, 0], shade2(c, .5), 1.3); line(g, [-3, 0, -12, 0], ink(h), 5); line(g, [-3, 0, -12, 0], h, 3); ringAt(g, -15, 0, 3, 3, c, 1.8); }
};
const TOSSN = { boomer: "Boomerang", star5: "Throwing stars", disc2: "War discs", kunai: "Throwing knives" };
