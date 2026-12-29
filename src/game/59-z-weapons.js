// Weapons and gadgets: gadgets are Special moves on the spell engine; held weapons get their
// own shapes, materials and a third-hit finisher.

const WMATS = { steel: ["Steel", "#cfd8e6"], gold: ["Gold", "#ffcf3a"], obsidian: ["Obsidian", "#3a2f52"], wood: ["Wood", "#a86a3a"], crystal: ["Crystal", "#8fe8ff"], crimson: ["Crimson", "#c8283a"] };
const WSHAPES = { standard: "Standard", broad: "Broad", curved: "Curved", jagged: "Jagged" };
const GTRAILS = { spark: "Sparks", smoke: "Smoke", glow: "Glow", none: "Clean" };

const WEAPON_PALETTES = {
  crescent: [
    ["csShaft", "Scepter shaft", "#915038"], ["csHead", "Crescent head", "#bdc7dd"],
    ["csBand", "Scepter fittings", "#e6a349"], ["csGem", "Crystal and bolt", "#4ab5ff"]
  ],
  twinsteel: [
    ["tsFirst", "First steel blade", "#c5d1df"], ["tsSecond", "Second steel blade", "#9aacc4"],
    ["tsEdge", "Blade inlays", "#6c7d98"], ["tsGuard", "Steel guards", "#daa04b"], ["tsGrip", "Steel grip", "#4b3341"]
  ],
  dualenergy: [
    ["deFirst", "First energy blade", "#36ddff"], ["deSecond", "Second energy blade", "#b961ff"],
    ["deBody", "Energy hilt", "#68758e"], ["deRing", "Emitter rings", "#e4c785"], ["deGrip", "Energy grip", "#313048"]
  ]
};
const paletteColor = (d, [key, , fallback]) => d.pcol?.[key] || fallback;
const drawPaletteWeapon = (g, d, t) => {
  const [a, b, c, trim, grip] = WEAPON_PALETTES[d.wp].map((row) => paletteColor(d, row));
  if (d.wp == "crescent") {
    pg(g, [-4, -40, 5, -39, 4, 28, -3, 32], a, 1.4);
    line(g, [-1, -36, 0, 29], shade2(a, .38), 1.7);
    for (const y of [-34, -12, 16, 24]) pg(g, [-5, y, 5, y + 2, 5, y + 6, -5, y + 4], c, 1);
    pg(g, [-5, 23, -19, 36, -17, 62, -3, 56, -9, 49, -11, 39, 1, 29], b, 1.4);
    pg(g, [0, 23, 15, 33, 23, 51, 19, 68, 7, 78, 11, 61, 11, 49, 7, 39], b, 1.5);
    line(g, [13, 40, 19, 51, 16, 64, 9, 74], shade2(b, .45), 2.3);
    bloom(g, 0, 47, 28, trim, .68);
    pg(g, [-8, 45, -2, 56, 6, 52, 9, 44, 2, 35, -4, 37], trim, 1.35);
    pg(g, [-5, 45, 0, 53, 3, 50, 1, 40], mixHex(trim, "#ffffff", .65), 0);
    dot(g, 2, 49, 1.7 + .5 * Math.sin(t * .18), "#ffffff");
    return;
  }
  pg(g, [-5.5, -19, 5.5, -19, 5.5, 19, -5.5, 19], grip, 1.4);
  for (const y of [-12, -7, -2, 3, 8]) line(g, [-4, y, 4, y + 1], shade2(grip, .48), 1.8);
  for (const [dir, color] of [[1, a], [-1, b]]) {
    g.save();
    if (dir < 0) g.rotate(Math.PI);
    if (d.wp == "dualenergy") {
      bloom(g, 0, 42, 28, color, .55);
      pg(g, [-6, 18, 6, 18, 5, 62, 2, 69, -2, 69, -5, 62], color, 0);
      pg(g, [-2.5, 20, 2.5, 20, 2, 63, 0, 67, -2, 63], mixHex(color, "#ffffff", .78), 0);
      pg(g, [-8, 12, 8, 12, 9, 23, -9, 23], c, 1.4);
      pg(g, [-8.5, 18, 8.5, 18, 9.5, 23, -9.5, 23], trim, 1);
    } else {
      pg(g, [-8, 17, 10, 17, 13, 48, 8, 65, -4, 72, -10, 68, -13, 55, -10, 30], color, 1.6);
      pg(g, [5, 23, 8, 25, 10, 48, 6, 64, -4, 70, 2, 58], shade2(color, .45), 0);
      pg(g, [-5, 25, 1, 27, 3, 46, -3, 60, -6, 53], c, 0);
      pg(g, [-15, 13, -9, 11, 9, 11, 15, 13, 10, 21, -10, 21], trim, 1.4);
    }
    g.restore();
  }
};

// Third light attack in a row: each weapon ends its combo its own way
const FINISH = {
  crescent: { d: 1.22, la: -8, r: 5, p: "swing", w: "upW" },
  twinsteel: { multi: 2, ev: 6, a: 13, d: .82, re: 12, p: "swing", w: "upW" },
  dualenergy: { multi: 3, ev: 4, a: 13, d: .62, re: 9, p: "swing", w: "upW" },
  sword: { multi: 2, ev: 6, a: 12, d: .75, p: "swing", w: "upW" }, great: { la: -10, d: 1.35, r: 10, w: "upW", p: "swing" }, hammer: { la: -11, d: 1.35, r: 10, w: "upW", p: "asmash", quake: 1 }, axe: { la: -9, d: 1.3, p: "swing", w: "upW" },
  trident: { go: 8, a: 9, d: 1.2, re: 30 }, spear: { go: 10, a: 9, d: 1.15, re: 30 }, katana: { go: 11, a: 9, d: 1.25, p: "swing", w: "hvW" }, saber: { multi: 3, ev: 5, a: 16, d: .6, p: "swing", w: "upW", spin: 1 },
  staff: { multi: 3, ev: 5, a: 18, d: .55, re: 16, p: "swing", w: "hvW", spin: 1 }, crowbar: { multi: 2, ev: 7, a: 14, d: .78, st: 26, la: -7, p: "swing", w: "upW" }, baton: { st: 34, d: 1.15, el: "bolt", p: "swing", w: "hvW" }, knife: { multi: 4, ev: 3, a: 14, d: .5, go: 3 }, claws: { multi: 3, ev: 4, a: 13, d: .6, go: 5 },
  rod: { multi: 2, ev: 6, a: 13, d: .72, re: 14, la: -7, p: "swing", w: "upW", spin: 1 },
  rings: { multi: 5, ev: 3, a: 18, d: .45, re: 26, p: "swing", w: "upW", spin: 1 },
  arms: { re: 40, kb: 9, d: 1.3, p: "asmash", w: "upW" }, relic: { kb: 12, d: 1.4, la: -7, r: 10 }
};
const finisher = (f, n) => {
  const d = f.c.custom, F = d && FINISH[d.wp]; if (!F) return n;
  const o = { ...n, ...F, d: n.d * F.d, r: n.r + (F.r || 0), re: n.re + (F.re || 0), finish: 1 };
  if (F.spin) f.flip = 24;
  if (F.quake) shake = 8;
  return o;
};

const gstyle = (f) => {
  const m = f.c.custom || {};
  return { id: "", gad: true, c1: m.gc || "#ff5a3a", c2: "#ffe88a", trail: m.gtrail || "spark", portal: "swirl", ward: "bubble", ring: "hex", rune: "gears", spark: "shard", impact: "burst", glow: 1 };
};
const gmake = (f, k, life, more) => place(f, k, life, { st: gstyle(f), ...more });
// A real projectile, so shields, walls and reflection all work on it
const gshot = (f, shape, more) => { const st = gstyle(f); orb(f, { st, c: st.c1, c2: st.c2, school: "", shape, ...more }); };
const boom = (f, x, y, d, reach, o) => {
  const st = gstyle(f);
  burst2(x, y, st.c1, 70); burst2(x, y, "#ffe88a", 40); shake = Math.max(shake, 9);
  magic.push({ k: "gboom", side: -1, t: 0, life: 20, st, x, y, r: reach });
  if (o && Math.hypot(o.x - x, o.y - 70 - y) < reach + 20) hurt2(f, o, { d, st: 22, kb: 7, la: -7, vx: Math.sign(o.x - x) || f.dir, rk: 4 }, o.x, o.y - 70, true);
};
const arrow = (f, mark, d, on, more) => gshot(f, "garrow", { vx: f.dir * 13, r: 10, d, mark, on, ...more });
const lob = (f, k, life, o, more, land) => gmake(f, k, life, { x: f.x + f.dir * 30, y: -100, vx: clamp((o.x - f.x) / 36, -13, 13), vy: -7, ...more, step: (e, q) => { if (e.down) return; e.x += e.vx; e.y += e.vy; e.vy += .5; if (e.y >= -6 || Math.hypot(q.x - e.x, q.y - 60 - e.y) < 34) { e.down = e.t; land(e, q); } } });

// name, text, startup, recovery, cooldown, go
const GADGETS = {
  cards: ["Charged cards", "Three playing cards that burst on contact.", 8, 18, 60, (f) => { for (const vy of [-1.6, 0, 1.6]) gshot(f, "gcard", { mark: (f.c.custom || {}).card, vx: f.dir * 10, vy, r: 9, d: 22, on: (o, p) => boom(f, p.x, p.y, 8, 34, o) }); }],
  cardbomb: ["Charged ace", "A quick string of cards, then a big ace that sticks to the rival and explodes.", 8, 22, 210, (f) => gmake(f, "gace", 150, { x: f.x + f.dir * 40, y: -78, mark: (f.c.custom || {}).card || "#e83a9a", step: (e, o) => {
    if (e.t < 17 && e.t % 4 == 1) gshot(e.f, "gcard", { mark: e.mark, vx: e.dir * 12, y: e.f.y - 70 - (e.t % 8) * 4, vy: 0, r: 8, d: 12 });
    if (e.t < 18) { e.x = e.f.x + e.dir * 40; return; }
    if (!e.stuck) { e.x += e.dir * 11; if (Math.abs(o.x - e.x) < 34 && o.y > -110) { if (rhit(e, o, 18, { kb: 0, st: 14 }) === true) e.stuck = e.t; else e.life = e.t; } else if (e.x < 14 || e.x > SW - 14) { boom(e.f, e.x, e.y, 0, 60); e.life = e.t; } return; }
    e.x = o.x; e.y = o.y - 72;
    if (e.t - e.stuck >= 40) { boom(e.f, e.x, e.y, 110, 90, o); shake = 14; burst2(e.x, e.y, e.mark, 60); e.life = e.t; }
  } })],
  curve: ["Curved blades", "Two hooked blades, one high and one low.", 9, 20, 75, (f) => { gshot(f, "gcurve", { vx: f.dir * 11, y: f.y - 104, r: 12, d: 38 }); gshot(f, "gcurve", { vx: f.dir * 9, y: f.y - 46, r: 12, d: 38 }); }],
  knives: ["Throwing knives", "Three fast knives. Little damage each.", 6, 16, 45, (f) => { for (let i = 0; i < 3; i++) gshot(f, "gknife", { x: f.x + f.dir * (40 - i * 26), y: f.y - 70 - i * 16, vx: f.dir * 16, r: 7, d: 19 }); }],
  boomerang: ["Boomerang", "Flies out and comes back. It can hit both ways.", 10, 18, 120, (f) => gmake(f, "gboomer", 90, { x: f.x + f.dir * 40, y: -80, step: (e, o) => { e.x += e.dir * (13 - e.t * .3); if (e.t == 44) e.hit = 0; if (!e.hit && Math.abs(e.x - o.x) < 36 && o.y > -140) e.hit = rhit(e, o, 46); if (e.t > 50 && Math.abs(e.x - e.f.x) < 40) e.life = e.t; } })],
  grenade: ["Grenade", "Lobbed in an arc. Big blast where it lands.", 12, 22, 180, (f, o) => lob(f, "gnade", 70, o, {}, (e, q) => { boom(f, e.x, e.y - 14, 96, 100, q); e.life = e.t; })],
  mine: ["Proximity mine", "Stays on the floor until someone steps close.", 10, 16, 150, (f) => { const old = magic.filter((e) => e.k == "gmine" && e.side == f.side); if (old.length > 1) old[0].life = 0; gmake(f, "gmine", 700, { x: clamp(f.x + f.dir * 110, 40, SW - 40), step: (e, o) => { if (e.t > 30 && !o.air && Math.abs(o.x - e.x) < 46) { boom(f, e.x, -16, 90, 70, o); e.life = e.t; } } }); }],
  smoke: ["Smoke bomb", "Vanish, step back, and leave the rival lost.", 6, 14, 300, (f, o) => { gmake(f, "gsmoke", 100, { x: f.x, step: (e, q) => { if (e.t == 4 && Math.abs(q.x - e.x) < 130) q.confuse = 90; } }); f.hideT = 20; f.inv = 24; f.x = clamp(f.x - f.dir * 190, 30, SW - 30); }],
  xarrow: ["Explosive arrow", "An arrow with a blast on the tip.", 14, 22, 150, (f) => arrow(f, "#ff5a14", 46, (o, p) => boom(f, p.x, p.y, 46, 70, o))],
  farrow: ["Frost arrow", "Freezes and slows.", 12, 20, 120, (f) => arrow(f, "#8fe8ff", 56, (o) => { o.chill = 150; }, { el: "ice" })],
  sarrow: ["Shock arrow", "Stuns for longer.", 12, 20, 150, (f) => arrow(f, "#ffe04a", 50, (o) => { o.sn += 22; burst2(o.x, o.y - 70, "#5ad0ff", 40); }, { el: "bolt" })],
  narrow: ["Net arrow", "Tangles the rival where they stand.", 14, 24, 300, (f) => arrow(f, "#d8d0b0", 24, (o, p, hr) => { if (hr === true) o.root = 100; })],
  volley: ["Ten ring volley", "Ten iron rings fly out in a spread.", 10, 24, 240, (f) => { for (let i = 0; i < 10; i++) gshot(f, "gring", { st: { ...gstyle(f), c1: iron(f) }, c: iron(f), x: f.x + f.dir * (44 - (i % 5) * 22), y: f.y - 66 - (i / 5 | 0) * 30, vx: f.dir * 11, vy: (i % 5 - 2) * .35, r: 9, d: 9 }); }],
  wrist: ["Wrist cannon", "A rapid burst from your forearm.", 7, 36, 90, (f) => gmake(f, "gwrist", 30, { step: (e) => { if (e.t % 6 == 1 && e.f.st == "atk") gshot(e.f, "gslug", { x: e.f.x + e.dir * 46, vx: e.dir * 15, r: 7, d: 17 }); } })],
  missiles: ["Shoulder missiles", "Four small missiles that steer in.", 14, 22, 300, (f) => { for (let i = 0; i < 4; i++) gshot(f, "missile", { x: f.x - f.dir * 6, y: f.y - 124 - i * 10, vx: f.dir * (2 + i), vy: -4 + i * .5, r: 9, d: 24, l: 110 }); gmake(f, "gguide", 80, { step: (e, o) => { if (e.t > 14) for (const p of pr) if (p.s == e.side && p.shape == "missile") { p.vx = clamp(p.vx + Math.sign(o.x - p.x) * .5, -9, 9); p.vy = clamp(p.vy + Math.sign(o.y - 70 - p.y) * .4, -6, 6); } } }); }],
  drone: ["Drone", "A flying helper that shoots for you.", 14, 18, 600, (f) => summon(f, { time: 500, creature: "drone", st: gstyle(f), every: 46, shot: { vx: 11, kind: "bullet", r: 7 }, d: 20 })],
  mecha: ["Mechanical armor", "A powered suit: tougher, stronger, with shoulder guns.", 18, 14, 900, (f) => { const st = gstyle(f), c = f.base || f.c; transform(f, { time: 420, def: .65, dmg: 1.15, spd: .9, gear: "mecha", look: c.look && { armor: "full", col: { ...c.look.col, armor: st.c1 } } }); gmake(f, "gmecha", 420, { step: (e, o) => { if (!e.f.base || e.f.c.gear != "mecha") return e.life = e.t; if (e.t % 110 == 30 && phase == "go") gshot(e.f, "gslug", { x: e.f.x + e.f.dir * 30, y: e.f.y - 128, vx: e.f.dir * 12, vy: clamp((o.y - 70 - (e.f.y - 128)) / 20, -5, 5), r: 8, d: 22 }); } }); }],
  armory: ["Summoned arsenal", "Weapons rain down where the rival stands.", 18, 24, 450, (f, o) => gmake(f, "garmory", 90, { x: o.x, step: (e, q) => { if (e.t % 12 == 0 && e.t <= 60) { const i = e.t / 12, x = e.x + [0, -60, 55, -28, 30][i - 1]; gshot(f, "gfall", { x, y: -300, vx: 0, vy: 15, r: 14, d: 30, n2: i }); } } })],
  hook: ["Hook line", "Yanks the rival to you. A block stops it.", 10, 24, 150, (f) => gmake(f, "ghook", 30, { step: (e, o) => { if (e.t == 9 && inFront(e, o, 0, 370) && rhit(e, o, 30, { kb: 0, st: 34 }) === true) e.held = 1; if (e.held && e.t > 10) o.x = lerp(o.x, clamp(f.x + f.dir * 68, 28, SW - 28), .24); } })]
};
for (const id in GADGETS) {
  const [n, t, s, r, cd, go] = GADGETS[id];
  SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true };
  ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true };
}

// ---------- Powers of the ten iron rings ----------
const iron = (f) => { const d = f.c.custom || {}; return d.gc || (d.wp == "rings" || d.wph == "rings" ? d.wc : "#ffcf3a"); };
// A thrown iron ring: it tumbles as it flies
const ring10 = (g, x, y, c, spin, r = 13) => hoop(g, x, y, r, 3 + Math.abs(Math.sin(spin)) * (r - 3), c, spin * .35);
const imake = (f, k, life, more) => place(f, k, life, { st: { ...gstyle(f), c1: iron(f) }, ...more });
const hoop = (g, x, y, rx, ry, c, rot = 0) => { for (const [w, col] of [[6, "#160d14"], [3.6, c], [1.2, "#ffffff"]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.stroke(); } };
const IRON = {
  ringbeam: ["Ring beam", "The ten rings line up and fire through.", 14, 30, 270, (f) => imake(f, "ibeam", 44, { step: (e, o) => { if (e.t >= 10 && e.t % 9 == 1 && inFront(e, o, 0, 520)) rhit(e, o, 27, { kb: 2, st: 14 }); } })],
  ringguard: ["Ring guard", "Rings circle you: a shield that also cuts.", 8, 10, 540, (f) => { raise(f, { hp: 190, time: 300 }); f.ward.st = { ...hst(iron(f)), ward: "none" }; imake(f, "iguard", 300, { step: (e, o) => { if (!e.f.ward) return e.life = e.t; if (e.t % 30 == 0 && near(e, o, 84)) rhit(e, o, 18, { kb: 7 }); } }); }],
  ringchain: ["Ring chain", "Linked rings lash out and drag them in.", 10, 24, 210, (f) => imake(f, "ichain", 30, { step: (e, o) => { if (e.t == 9 && inFront(e, o, 0, 330) && rhit(e, o, 46, { kb: 0, st: 30 }) === true) e.held = 1; if (e.held && e.t > 10) o.x = lerp(o.x, clamp(e.f.x + e.dir * 70, 28, SW - 28), .22); } })],
  ringstomp: ["Ring shockwave", "Slam the rings down. Jump it.", 16, 26, 240, (f) => imake(f, "istomp", 40, { x: f.x, step: (e, o) => { if (e.t == 2) shake = 12; if (!e.hit && !o.air && Math.abs(Math.abs(o.x - e.x) - e.t * 11) < 34) e.hit = rhit(e, o, 82, { la: -10 }); } })],
  ringbind: ["Ring bind", "Rings snap shut around the rival.", 14, 20, 420, (f, o) => imake(f, "ibind", 100, { x: o.x, step: (e, q) => { if (e.t == 16 && Math.abs(q.x - e.x) < 70 && rhit(e, q, 40, { kb: 0 }) === true) { q.root = 80; e.on = 1; } } })],
  ringbarrage: ["Ring barrage", "Rings fly out one after another and bounce off the rival.", 12, 24, 300, (f) => imake(f, "ibarrage", 62, { step: (e, o) => { if (e.t >= 14 && e.t <= 50 && e.t % 6 == 2 && inFront(e, o, 0, 460)) rhit(e, o, 21, { kb: 1, st: 14 }); } })],
  ringrise: ["Ring launcher", "Rings rise under the rival and throw them into the air.", 14, 24, 330, (f, o) => imake(f, "irise", 44, { x: o.x, step: (e, q) => { if (e.t < 12) e.x = lerp(e.x, q.x, .3); if (e.t == 18 && Math.abs(q.x - e.x) < 64) rhit(e, q, 84, { la: -12, kb: 2 }); } })],
  ringstorm: ["Ring storm", "All ten spin around the rival and strike.", 18, 22, 600, (f, o) => imake(f, "istorm", 110, { x: o.x, step: (e, q) => { e.x = lerp(e.x, q.x, .05); if (e.t > 20 && e.t % 16 == 0 && Math.abs(q.x - e.x) < 90) rhit(e, q, 22, { kb: .5, st: 14 }); } })]
};
for (const id in IRON) GADGETS[id] = IRON[id];
for (const id in IRON) { const [n, t, s, r, cd, go] = IRON[id]; SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true }; ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, iron: 1 }; }
ABILITIES.g_volley.iron = 1;

// ---------- Pictures ----------
const trailOf = (g, st, d, vy, t) => {
  if (st.trail == "none") return;
  for (let i = 1; i < 6; i++) {
    const x = -d * (10 + i * 9), y = -vy * i * 1.4;
    if (st.trail == "smoke") { g.save(); g.globalAlpha *= .5 - i * .07; matte(g, x, y + Math.sin(t * .3 + i) * 3, 3 + i, "#b8b8c8"); g.restore(); }
    else if (st.trail == "glow") bloom(g, x, y, 16 - i * 2, st.c1, .7 - i * .11);
    else mote(g, x, y + Math.sin(t * .7 + i * 2) * 5, 3.4 - i * .5, "star", i % 2 ? st.c1 : st.c2);
  }
};
const gadShot = (g, p, d) => {
  const st = p.st, t = p.t, s = p.shape;
  if (s == "wzap") return wandBolt(g, p.r, t, d, st.c1);
  if (s == "gfall") { const i = p.n2 % 3; trailOf(g, st, 0, p.vy, t); if (i == 0) { pg(g, [-6, -30, 6, -30, 5, 12, 0, 24, -5, 12], "#cfd8e6"); pg(g, [-13, -32, 13, -32, 11, -26, -11, -26], st.c1); } else if (i == 1) { pg(g, [-3, -34, 3, -34, 3, 10, -3, 10], "#7a4a2c"); pg(g, [3, -4, 20, -12, 22, 14, 3, 8], "#cfd8e6"); } else { pg(g, [-2.5, -34, 2.5, -34, 2.5, 12, -2.5, 12], "#7a4a2c"); pg(g, [-9, 8, 0, 28, 9, 8, 0, 14], st.c1); } return; }
  trailOf(g, st, d, p.vy, t);
  if (s == "gring") { for (const [w, c] of [[6, "#160d14"], [3.6, st.c1], [1.2, "#ffffff"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, 9, 11 + Math.sin(t * .5) * 2, t * .2, 0, TAU); g.stroke(); } bloom(g, 0, 0, 20, st.c1, .5); }
  else if (s == "gcard") {
    const k = p.mark || st.c1; g.rotate(t * .35 * d); drawCard(g, k, 1); bloom(g, 0, 0, 22, k, .6);
  }
  else if (s == "gcard0") { g.rotate(t * .35 * d); pg(g, [-8, -12, 8, -12, 8, 12, -8, 12], "#f8f4ea", 1.6); pg(g, [0, -6, 4, 0, 0, 6, -4, 0], st.c1, 0); g.strokeStyle = st.c1; g.lineWidth = 1.4; g.strokeRect(-6, -10, 12, 20); bloom(g, 0, 0, 20, st.c1, .5); }
  else if (s == "kwave") { g.scale(d, 1); bloom(g, 0, 0, 46, st.c1, .7); for (const [w, c] of [[13, "#160d14"], [9, st.c1], [3, "#ffffff"]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.ellipse(-12, 0, 22, 40, 0, -1.25, 1.25); g.stroke(); } }
  else if (s == "mrock") { g.rotate(t * .16 * d); boulder(g, 0, 0, 30, 0); pg(g, [-10, 6, 6, 2, 14, 14, -4, 20], "#5a3a24", 0); }
  else if (s == "krock") { g.rotate(t * .3 * d); bloom(g, 0, 0, 30, "#7ab8ff", .5); pg(g, [-14, -4, -4, -14, 10, -10, 14, 3, 4, 14, -10, 8], "#7a5434", 2); pg(g, [-14, -4, -4, -14, 10, -10, 1, -3], "#a8784a", 0); }
  else if (s == "gcurve") { g.rotate(t * .5 * d); pg(g, [-16, 2, -9, -9, 3, -13, 16, -8, 5, -5, -3, 1, -6, 10], "#cfd8e6", 1.6); pg(g, [-6, 10, -3, 1, 4, 5, 0, 12], st.c1, 1); }
  else if (s == "gslug") { g.rotate(Math.atan2(p.vy, p.vx)); pg(g, [-10, -3, 4, -4, 10, 0, 4, 4, -10, 3], st.c1, 1); pg(g, [-4, -1.4, 6, 0, -4, 1.4], "#ffffff", 0); }
  else { g.rotate(Math.atan2(p.vy, p.vx)); const c = p.mark || st.c1; if (s == "gknife") { pg(g, [-6, -3.4, 12, -2, 18, 0, 12, 3, -6, 3.4], "#cfd8e6", 1.2); pg(g, [-14, -2.6, -6, -2.6, -6, 2.6, -14, 2.6], st.c1, 1); return; } line(g, [-26, 0, 8, 0], "#160d14", 5); line(g, [-26, 0, 8, 0], "#c8955a", 2.4); orb3(g, 12, 0, 6, c); bloom(g, 12, 0, 20, c, .8); for (const q of [-1, 1]) pg(g, [-28, 0, -20, q * 7, -14, 0], c, 1); }
};
const GFX = {
  ibarrage: (g, e) => {
    const f = e.f, o = A(1 - e.side), c = e.st.c1, x0 = f.x + e.dir * 34, y0 = f.y + FL - 86, far = clamp((o.x - f.x) * e.dir - 34, 60, 430);
    for (let i = 0; i < 10; i++) {
      const u = (e.t - 4 - i * 3.6) / 20; if (u <= 0 || u >= 1) continue;
      const at = (v) => [x0 + e.dir * far * Math.sin(Math.PI * v), y0 + Math.sin(v * TAU + i * 1.9) * (20 + i % 3 * 16)];
      for (let j = 3; j > 0; j--) { g.save(); g.globalAlpha *= .25; ring10(g, ...at(Math.max(0, u - j * .05)), c, e.t * .5 + i - j); g.restore(); }
      const [x, y] = at(u); bloom(g, x, y, 22, c, .6); ring10(g, x, y, c, e.t * .5 + i);
      if (Math.abs(u - .5) < .09) { bloom(g, x, y, 34, "#ffffff", .8); ringAt(g, x, y, 22, 22, c, 3); }
    }
  },
  irise: (g, e, x) => {
    const c = e.st.c1, k = clamp((e.t - 10) / 14, 0, 1); g.globalAlpha = Math.min(1, e.t / 6, (e.life - e.t) / 10);
    for (let i = 0; i < 10; i++) { const a = e.t * .35 + i * TAU / 10, h = k * (30 + i * 17); ring10(g, x + Math.cos(a) * (46 - k * 24), FL - 8 - h + Math.sin(a) * 9, c, a); }
    ringAt(g, x, FL + 2, 58, 11, c, 4); if (k > 0) bloom(g, x, FL - k * 110, 70, c, .6 * (1 - k * .5));
  },
  gace: (g, e, x, y) => {
    if (e.t < 18) return;
    const k = e.mark, left = e.stuck ? clamp(1 - (e.t - e.stuck) / 40, 0, 1) : 1, hot = 1 - left;
    bloom(g, x, y, 34 + hot * 60 + Math.sin(e.t * (.4 + hot * 1.4)) * 8, k, .7 + hot * .3);
    if (e.stuck) for (let i = 0; i < 3; i++) ringAt(g, x, y, 18 + (left * 60 + i * 14), 18 + (left * 60 + i * 14), i == 1 ? "#ffffff" : k, 2);
    g.translate(x, y); g.rotate(e.stuck ? Math.sin(e.t * 1.6) * hot * .4 : e.t * .5 * e.dir); drawCard(g, k, 1.8 + hot * .6);
    if (hot > .5 && e.t % 4 < 2) { g.globalAlpha = .7; pg(g, [-16, -24, 16, -24, 16, 24, -16, 24], "#ffffff", 0); }
  },
  gboom: (g, e, x, y) => { const q = e.t / e.life; bloom(g, x, y, e.r * (.7 + q), "#ffb03a", 1 - q); ringAt(g, x, y, e.r * (.3 + q), e.r * (.3 + q), e.st.c1, 8 * (1 - q) + 1); for (let i = 0; i < 9; i++) { const a = i * .7; g.save(); g.globalAlpha = 1 - q; orb3(g, x + Math.cos(a) * e.r * q * .8, y + Math.sin(a) * e.r * q * .6 - q * 24, 6 + q * 10, i % 2 ? "#5a4a50" : e.st.c1); g.restore(); } },
  gboomer: (g, e, x, y) => { g.translate(x, y); g.rotate(e.t * .6 * e.dir); trailOf(g, e.st, 1, 0, e.t); pg(g, [-22, -14, -12, -18, 4, -2, 20, 10, 16, 20, -4, 8], e.st.c1, 2); pg(g, [-16, -13, -12, -14, 2, 0, -1, 2], "#ffffff", 0); },
  gnade: (g, e, x, y) => { g.translate(x, y); g.rotate(e.t * .3); orb3(g, 0, 0, 11, "#4a6a40"); pg(g, [-4, -16, 4, -16, 4, -9, -4, -9], "#cfd8e6", 1); if (e.t % 10 < 5) bloom(g, 0, -16, 14, e.st.c1, 1); },
  gmine: (g, e, x) => { pg(g, [x - 22, FL + 4, x - 14, FL - 7, x + 14, FL - 7, x + 22, FL + 4], "#4a5060", 1.6); orb3(g, x, FL - 8, 6, e.t < 30 ? "#ffe04a" : e.t % 40 < 20 ? e.st.c1 : "#6a2a2a"); if (e.t > 30 && e.t % 40 < 20) bloom(g, x, FL - 8, 24, e.st.c1, .7); },
  gsmoke: (g, e, x) => { const a = Math.min(1, e.t / 6, (e.life - e.t) / 30); g.globalAlpha = .85 * a; for (let i = 0; i < 16; i++) { const q = Math.min(1, e.t / 30), an = i * 2.4; matte(g, x + Math.cos(an) * q * (30 + i * 6), FL - 40 - Math.abs(Math.sin(an)) * q * 80 - (e.t * .2) - (i % 3) * 8, 16 + (i % 4) * 6, i % 2 ? "#8a8a9a" : "#6a6a7c"); } },
  gwrist: (g, e) => { const f = e.f, x = f.x + e.dir * 40, y = f.y + FL - 84; g.translate(x, y); g.scale(e.dir, 1); pg(g, [-18, -9, 6, -9, 14, -6, 14, 2, -18, 4], "#4a5060", 1.6); pg(g, [-14, -7, 2, -7, 2, -4, -14, -4], e.st.c1, 0); if (e.t % 6 < 3) bloom(g, 20, -3, 22, e.st.c2, 1); },
  ghook: (g, e) => { const f = e.f, o = A(1 - e.side), x0 = f.x + e.dir * 34, y = f.y + FL - 84, len = e.held ? Math.abs(o.x - x0) : 370 * Math.sin(Math.PI * clamp(e.t / 28, 0, 1)), x1 = x0 + e.dir * len; line(g, [x0, y, x1, y], "#160d14", 5); line(g, [x0, y, x1, y], e.st.c1, 2); pg(g, [x1 - e.dir * 8, y - 12, x1 + e.dir * 10, y, x1 - e.dir * 8, y + 12, x1, y], "#cfd8e6", 1.6); },
  gmecha: (g, e) => { const f = e.f; if (!f.base) return; const y = f.y + FL - 126 * f.c.s; for (const q of [-1, 1]) { const x = f.x + q * 30; pg(g, [x - 9, y - 9, x + 9, y - 9, x + 9, y + 7, x - 9, y + 7], e.st.c1, 2); pg(g, [x + f.dir * 6, y - 5, x + f.dir * 22, y - 5, x + f.dir * 22, y + 2, x + f.dir * 6, y + 2], "#4a5060", 1.4); } bloom(g, f.x, f.y + FL - 66, 66, e.st.c1, .3); },
  garmory: (g, e, x) => { g.globalAlpha = Math.min(1, e.t / 8, (e.life - e.t) / 16) * .8; ringAt(g, x, FL + 4, 78, 16, e.st.c1, 3); ringAt(g, x, FL - 290, 90, 20, e.st.c1, 4); ringAt(g, x, FL - 290, 60, 13, e.st.c2, 2, e.t * .2, e.t * .2 + 4); }
};

Object.assign(GFX, {
  ibeam: (g, e) => { const f = e.f, c = e.st.c1, y = f.y + FL - 82, d = e.dir, a = Math.min(1, e.t / 8, (e.life - e.t) / 8); g.globalAlpha = a; if (e.t >= 10) { g.save(); g.globalCompositeOperation = "lighter"; for (const [w, col] of [[30, c], [16, c], [6, "#ffffff"]]) { g.strokeStyle = col; g.lineWidth = w + Math.sin(e.t) * 3; g.beginPath(); g.moveTo(f.x + d * 40, y); g.lineTo(f.x + d * 560, y); g.stroke(); } g.restore(); } for (let i = 0; i < 10; i++) { const k = Math.min(1, e.t / 10); hoop(g, f.x + d * (34 + i * 26 * k), y, 5, 24 - i + Math.sin(e.t * .4 + i) * 3, c); } },
  iguard: (g, e) => { const f = e.f, y = f.y + FL - 62; g.globalAlpha = Math.min(1, (e.life - e.t) / 16); bloom(g, f.x, y, 80, e.st.c1, .3); for (let i = 0; i < 10; i++) { const a = e.t * .08 + i * TAU / 10; hoop(g, f.x + Math.cos(a) * 58, y + Math.sin(a) * 68, 11, 13, e.st.c1, a); } },
  ichain: (g, e) => { const f = e.f, o = A(1 - e.side), x0 = f.x + e.dir * 34, y = f.y + FL - 84, len = e.held ? Math.abs(o.x - x0) : 330 * Math.sin(Math.PI * clamp(e.t / 28, 0, 1)); for (let i = 0; i < 10; i++) { const k = (i + 1) / 10; hoop(g, x0 + e.dir * len * k, y + Math.sin(k * 6 + e.t * .5) * 10 * (1 - k), Math.max(6, len / 19), i % 2 ? 6 : 11, e.st.c1); } },
  istomp: (g, e, x) => { g.globalAlpha = clamp(1 - e.t / e.life, 0, 1); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const d = e.t * 11 - i * 22; if (d > 0) hoop(g, x + s * d, FL - 14, 8, 24 - i * 3, e.st.c1, s * .3); } ringAt(g, x, FL + 3, e.t * 11, 14, e.st.c1, 5); },
  ibind: (g, e, x) => { const o = A(1 - e.side), k = clamp(e.t / 16, 0, 1), bx = e.on ? o.x : x, by = e.on ? o.y + FL : FL; g.globalAlpha = Math.min(1, (e.life - e.t) / 12); for (let i = 0; i < 5; i++) hoop(g, bx, by - 14 - i * 27, lerp(90, 34 - (i % 2) * 4, k), lerp(20, 9, k), e.st.c1, Math.sin(e.t * .1 + i) * .12); },
  istorm: (g, e, x) => { const a0 = e.t * .16, k = Math.min(1, e.t / 20); g.globalAlpha = Math.min(1, e.t / 8, (e.life - e.t) / 12); bloom(g, x, FL - 80, 110, e.st.c1, .25); for (let i = 0; i < 10; i++) { const a = a0 + i * TAU / 10, r = 112 - 54 * k + Math.sin(e.t * .25 + i) * 14; hoop(g, x + Math.cos(a) * r, FL - 80 + Math.sin(a * 1.3 + i) * 66, 12, 8, e.st.c1, a); } }
});

// Materials and shapes for held weapons
const blade = (g, d, len, b, tip) => {
  const bend = d.wshape == "curved" ? 16 : 0, wide = d.wshape == "broad" ? 1.6 : 1, at = (x, y) => [x * wide + bend * Math.pow(Math.max(0, y) / len, 2), y], L = [], R = [];
  for (let i = 0; i <= 5; i++) { const y = 4 + (len - tip - 4) * i / 5, t = d.wshape == "jagged" && i % 2 ? 1.75 : 1; L.push(...at(-b, y)); R.unshift(...at(b * t, y)); }
  pg(g, [...L, ...at(0, len), ...R], d.wc);
  pg(g, [...at(-b, 6), ...at(0, 6), ...at(0, len - 3), ...at(-b, len - tip)], shade2(d.wc, .5), 0);
  if (d.wmat == "crystal") { g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(-b, len * .3)); g.lineTo(...at(b, len * .5)); g.lineTo(...at(-b, len * .7)); g.stroke(); }
  if (d.wmat == "wood") { g.strokeStyle = shade2(d.wc, -.4); g.lineWidth = 1; g.beginPath(); g.moveTo(...at(-b * .3, 8)); g.lineTo(...at(b * .3, len * .7)); g.stroke(); }
  if (d.wmat == "gold") { g.fillStyle = "#ffffff"; g.fillRect(at(0, len * .55)[0] - 2, len * .55, 4, 4); }
};
const drawClaws = (g, d, z) => {
  const b = d.wshape == "curved" ? 8 : d.wshape == "broad" ? 0 : 3, w = d.wshape == "broad" ? 3.6 : 2.4, len = d.wshape == "jagged" ? 26 : 22;
  for (const x of [-z * .65, 0, z * .65]) { pg(g, [x - w, z * .5, x + w, z * .5, x + b + .6, z + len, x + b - .6, z + len], d.wc, 1.2); if (d.el != "plain") { g.fillStyle = (d.pcol || {}).weapon || ELEM[d.el][1]; g.fillRect(x + b - 1.5, z + len - 6, 3, 5); } }
  pg(g, [-z, z * .3, z, z * .3, z * .9, z * .75, -z * .9, z * .75], d.c3, 1);
};
// Five iron rings on each forearm (drawn in the hand's frame: the arm runs upward)
const drawRings = (g, d, z, t, live) => {
  for (let i = 0; i < 5; i++) { const y = -z + 1 - i * 4.8; for (const [w, c] of [[4.6, "#160d14"], [2.4, d.wc]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, y, z * 1.05, 2.2, 0, -.3, Math.PI + .3); g.stroke(); } }
  if (live) bloom(g, 0, -z - 9, 20, d.wc, .8);
};
// Extra robot arms that reach over the shoulders
const mechArms = (g, d, cx, cy, t, f) => {
  const hit = f.st == "atk" && f.mv && !f.mv.spell && f.t >= f.mv.s && f.t < f.mv.s + f.mv.a + 4 ? 1 : 0;
  for (const [i, q] of [[0, -1], [1, 1]]) {
    const sway = Math.sin(t * .09 + i * 2) * 4, ex = cx - 30 + i * 8 + hit * 16, ey = cy - 34 - i * 6 + sway, hx = cx + (hit ? 62 + i * 14 : 6 + i * 30) + sway, hy = cy - (hit ? 8 - i * 30 : 46 - i * 4);
    tube(g, cx - 8, cy + 10, 4.4, ex, ey, 3.8, d.wc, 1.6); tube(g, ex, ey, 3.8, hx, hy, 3.2, d.wc, 1.6); orb3(g, ex, ey, 5, d.c3);
    pg(g, [hx - 4, hy - 7, hx + 12, hy - 9, hx + 5, hy - 2, hx + 12, hy + 7, hx - 4, hy + 6], d.c3, 1.6);
  }
};
