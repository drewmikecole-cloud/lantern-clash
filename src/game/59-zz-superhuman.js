// Superhuman powers and transformations. All are Special moves on the spell engine.

const hst = (c1, c2 = "#ffffff") => ({ id: "", hum: true, c1, c2, trail: "particles", portal: "swirl", ward: "bubble", ring: "spiral", rune: "waves", spark: "shard", impact: "burst", glow: 1 });
const hput = (f, k, c, life, more) => place(f, k, life, { st: hst(c), ...more });
const hshot = (f, c, more) => { const st = hst(c); orb(f, { st, c: st.c1, c2: st.c2, school: "", ...more }); };
// Damage over time: never finishes a fighter off
const drain = (o, n) => { if (o.hp > 1 && o.inv <= 0 && phase == "go") o.hp = Math.max(1, o.hp - n); };
const near = (e, o, r) => Math.abs(o.x - e.f.x) < r && o.y > -130;
const poison = (f, c) => (o) => hput(f, "hdot", c, 240, { step: (e, q) => { if (e.t % 8 == 0) drain(q, 4); } });
const ALOOK = (c, o) => { const L = (c.base || c).look; return L ? { col: { ...L.col, ...o.col }, ...o.parts } : null; };

// ---------- Forms: name, text, color, second color, aura, stats, look, extra each step ----------
const ALL = Object.keys(COLORS).filter((k) => !["glasses", "ears"].includes(k));
const elemental = (a, b) => ({ col: Object.fromEntries(ALL.map((k) => [k, ["skin", "hair", "eye", "eye2", "brow", "beard", "lips", "top2"].includes(k) ? b : a])) });
const FORMS = {
  flame: ["Living flame", "Hit harder and faster. Burns anyone close.", "#ff6a1a", "#ffd24a", "flames", { dmg: 1.15, spd: 1.15 }, elemental, (e, f, o) => { if (e.t % 24 == 0 && near(e, o, 90)) drain(o, 5); }],
  storm: ["Living lightning", "Much faster attacks. Shocks anyone close.", "#ffe22a", "#8fe8ff", "bolt", { spd: 1.5, fast: true, stance: "stSwift" }, elemental, (e, f, o) => { if (e.t % 130 == 40 && near(e, o, 150)) rhit(e, o, 18, { kb: 1, st: 18 }); }],
  shade: ["Shadow form", "Quick, hard to see, and drains life up close.", "#4a2a7a", "#c060ff", "shadow", { spd: 1.25, def: .9, stance: "stSwift" }, elemental, (e, f, o) => { if (f.st != "atk") f.fadeT = 2; if (e.t % 30 == 0 && near(e, o, 100)) { drain(o, 4); f.hp = Math.min(f.c.hp, f.hp + 4); } }],
  energy: ["Energy form", "Fly, and fire bolts on your own.", "#38c8ff", "#ffffff", "cosmic", { fly: true, def: .9, hover: 8 }, elemental, (e, f) => { if (e.t % 150 == 45 && f.st != "hit") hshot(f, e.st.c1, { vx: f.dir * 11, r: 10, d: 24 }); }],
  giant: ["Muscle giant", "Huge: much stronger and tougher, a bit slower.", "#5aa04a", "#3a2a5a", "none", { size: 1.34, dmg: 1.3, def: .82, spd: .85, stance: "stPower" }, (a, b) => ({ col: { skin: a, pants: b, top: a, sleeve: a }, parts: { build: "heavy", torso: "bare", hands: "bare" } })],
  armored: ["Armored form", "Full plate: take far less damage.", "#9aa8c0", "#ffcf3a", "none", { def: .55, spd: .85, stance: "stPower" }, (a, b) => ({ col: { armor: a, hat: a, hands: a, shoes: a, sleeve: a, pants: a, belt: b }, parts: { armor: "full", hat: "helm", hands: "gaunt" } })],
  beast: ["Beast form", "Ears, claws and a tail. Wild speed and power.", "#8a5a30", "#ffd27a", "none", { dmg: 1.2, spd: 1.35, stance: "stSwift" }, (a, b) => ({ col: { skin: a, hair: a, eye: b, hands: a }, parts: { hands: "bare", hair: "messy", hat: "none" } }), (e, f, o) => { if (f.st == "atk" && !f.mv.spell && f.t == f.mv.s + 1 && near(e, o, 120)) drain(o, 9); }],
  cosmic: ["Cosmic form", "Starry skin, flight and falling stars.", "#1a1450", "#ff8ad8", "cosmic", { fly: true, dmg: 1.2, hover: 10 }, elemental, (e, f, o) => { if (e.t % 170 == 60) gshot(f, "gslug", { x: o.x, y: -310, vx: 0, vy: 13, r: 12, d: 34 }); }],
  spirit: ["Spirit form", "A pale floating ghost that shrugs off blows.", "#bfeeff", "#ffffff", "holy", { def: .7, fly: true, hover: 14, alpha: .66 }, elemental],
  stone: ["Stone form", "Rock solid and slow. Your stomps shake the floor.", "#8a7a6a", "#d8c8a8", "none", { def: .5, spd: .72, dmg: 1.2, stance: "stPower" }, elemental, (e, f, o) => { if (e.t % 170 == 80 && !o.air && near(e, o, 190)) { shake = 9; rhit(e, o, 40, { la: -7 }); } }],
  ice: ["Ice form", "Armor of ice that chills anyone close.", "#7ad8ff", "#e8fbff", "ice", { def: .75, dmg: 1.05 }, elemental, (e, f, o) => { if (near(e, o, 100)) o.chill = Math.max(o.chill || 0, 4); }],
  symbiote: ["Symbiote", "A living black suit: tendrils lash and it heals you.", "#17121f", "#e8e8f8", "none", { spd: 1.2, dmg: 1.15, stance: "stSwift" }, (a, b) => ({ col: { ...elemental(a, a).col, eye: b, eye2: b }, parts: { hat: "cowl", hands: "bare" } }), (e, f, o) => { if (e.t % 20 == 0) f.hp = Math.min(f.c.hp, f.hp + 1); if (e.t % 160 == 50 && near(e, o, 210)) { e.lash = e.t; rhit(e, o, 30, { kb: -6 }); } }]
};
const morph = (f, id) => {
  const [, , c1, c2, aura, stats, paint, each] = FORMS[id], m = f.c.custom || {}, a = (m.fc || {})[id] || c1, b = (m.fc2 || {})[id] || c2, fx = (m.ffx || {})[id] || aura;
  revert(f);
  const lk = paint(a, b);
  transform(f, { time: 540, dmg: stats.dmg, def: stats.def, spd: stats.spd, size: stats.size, fly: stats.fly, glow: a == "#17121f" ? b : a, gear: "x_" + id, look: ALOOK(f.c, { col: lk.col, parts: lk.parts }) });
  Object.assign(f.c, { fx, c2: b, form1: a, stance: stats.stance || f.c.stance, fast: stats.fast || f.c.fast, hover: stats.hover || 0, alpha: stats.alpha || 1 });
  burst2(f.x, f.y - 60, a, 90); burst2(f.x, f.y - 60, b, 50); shake = 8;
  const st = hst(a, b);
  place(f, "hform", 540, { st, step: (e, o) => { if (!e.f.base || e.f.c.gear != "x_" + id) return e.life = e.t; if (each && e.f.hp > 0 && o.hp > 0) each(e, e.f, o); } });
};

// ---------- Powers ----------
const HUMAN = {
  invuln: ["Invulnerability", "Nothing can hurt you for a moment.", 4, 10, 600, (f) => { f.inv = Math.max(f.inv, 80); hput(f, "haura", "#ffe27a", 80); }],
  phase: ["Intangibility", "Attacks pass through you unless you strike.", 6, 10, 720, (f) => hput(f, "hphase", "#bfeeff", 160, { step: (e) => { if (e.f.st != "atk") { e.f.inv = Math.max(e.f.inv, 2); e.f.fadeT = Math.max(e.f.fadeT || 0, 2); } } })],
  invis: ["Invisibility", "Nearly vanish. The computer loses track of you.", 8, 8, 600, (f) => { f.fadeT = 260; burst2(f.x, f.y - 70, "#c8d8ff", 40); }],
  mind: ["Mind blast", "A psychic strike that reverses their controls.", 14, 22, 420, (f, o) => hput(f, "hmind", "#e060ff", 36, { step: (e, q) => { if (e.t == 10 && Math.abs(q.x - f.x) < 320 && rhit(e, q, 44) === true) q.confuse = 120; } })],
  scream: ["Sonic scream", "Rings of sound that shatter shots.", 10, 30, 210, (f) => hput(f, "hscream", "#8fe8ff", 34, { step: (e, o) => { const far = 40 + e.t * 9; for (let i = pr.length - 1; i >= 0; i--) if (pr[i].s != e.side && (pr[i].x - e.f.x) * e.dir > 0 && Math.abs(pr[i].x - e.f.x) < far) pr.splice(i, 1); if (e.t % 9 == 4 && inFront(e, o, -20, far)) rhit(e, o, 22, { kb: 5, st: 16 }); } })],
  absorb: ["Energy absorption", "Swallow incoming shots for health and meter.", 6, 12, 420, (f) => hput(f, "habsorb", "#40ffb0", 150, { step: (e) => { for (let i = pr.length - 1; i >= 0; i--) { const p = pr[i]; if (p.s != e.side && Math.abs(p.x - e.f.x) < 80) { pr.splice(i, 1); e.f.hp = Math.min(e.f.c.hp, e.f.hp + 45); teams[e.side].mt = Math.min(300, teams[e.side].mt + 30); burst2(p.x, p.y, "#40ffb0", 30); } } } })],
  kinetic: ["Kinetic absorption", "Soak up hits, then release it all as a blast.", 6, 10, 480, (f) => hput(f, "hkin", "#ff9a3a", 190, { was: f.hp, got: 0, step: (e, o) => { const lost = Math.max(0, e.was - e.f.hp); if (lost && e.f.hp > 0) { e.got += lost; e.f.hp += lost * .4; } e.was = e.f.hp; if (e.t == 189) boom(e.f, e.f.x, e.f.y - 70, clamp(50 + e.got, 50, 170), 150, o); } })],
  copy: ["Power copy", "Use one of the rival's powers against them.", 10, 18, 300, (f, o) => { const list = ((o.c.custom || {}).pw || []).map((k) => ABILITIES[k] && ABILITIES[k].spell).filter((k) => k && k != "h_copy"); burst2(f.x, f.y - 90, o.c.glow, 50); if (list.length) SPELLS[list[R() * list.length | 0]].go(f, o); else hshot(f, o.c.glow, { vx: f.dir * 10, r: 16, d: 66 }); }],
  shift: ["Shapeshift", "Take the rival's appearance and confuse them.", 12, 12, 720, (f, o) => { const mine = f.base || f.c; if (mine.look) { transform(f, { time: 420, glow: o.c.glow, look: o.c.look || ALOOK(f.c, { col: { skin: o.c.skin, top: o.c.a, legs: o.c.b, boots: o.c.c, hands: o.c.c, hair: o.c.c } }) }); burst2(f.x, f.y - 70, o.c.glow, 70); o.confuse = 90; } }],
  grow: ["Grow", "Get big: stronger and harder to knock down.", 12, 10, 600, (f) => { transform(f, GROWN); burst2(f.x, f.y - 90, f.c.glow, 60); }],
  shrink: ["Shrink", "Get tiny: shots and high hits miss you.", 6, 8, 600, (f) => { transform(f, SHRUNK); burst2(f.x, f.y - 30, f.c.glow, 40); }],
  stretch: ["Elastic punch", "Your arm stretches across the arena.", 8, 22, 90, (f) => hput(f, "hstretch", "#ff6aa8", 24, { step: (e, o) => { e.x = e.f.x; if (e.t == 9 && inFront(e, o, 0, 320)) rhit(e, o, 62, { kb: 9 }); } })],
  magnet: ["Magnetism", "Drag the rival in and crush them with scrap.", 12, 20, 300, (f) => hput(f, "hmagnet", "#ff4a5a", 46, { step: (e, o) => { if (e.t < 36 && inFront(e, o, 70, 420)) o.x = lerp(o.x, e.f.x + e.dir * 80, .09); if (e.t == 38 && inFront(e, o, -20, 130)) rhit(e, o, 58, { la: -8 }); } })],
  gravity: ["Gravity well", "Pins the rival under crushing weight.", 14, 18, 420, (f, o) => hput(f, "hgravity", "#8a5aff", 130, { x: o.x, step: (e, q) => { if (Math.abs(q.x - e.x) < 85) { q.slow = Math.max(q.slow || 0, 4); if (q.y < 0) q.vy = Math.max(q.vy, 7); if (e.t % 12 == 0) drain(q, 9); } } })],
  rads: ["Radiation", "A sickly field around you that eats health.", 10, 12, 480, (f) => hput(f, "hrads", "#9aff3a", 200, { step: (e, o) => { if (e.t % 10 == 0 && near(e, o, 150)) drain(o, 7); } })],
  poison: ["Poison dart", "Keeps hurting for four seconds.", 9, 18, 240, (f) => hshot(f, "#7ae03a", { vx: f.dir * 13, r: 9, d: 14, on: poison(f, "#7ae03a") })],
  shadows: ["Shadow grasp", "Hands reach up and hold the rival down.", 14, 20, 360, (f, o) => hput(f, "hshadow", "#7a3aff", 70, { x: o.x, step: (e, q) => { if (e.t == 18 && !q.air && Math.abs(q.x - e.x) < 60 && rhit(e, q, 40, { kb: 0 }) === true) q.root = 75; } })],
  flash: ["Light burst", "A blinding flash. Block it or lose your bearings.", 12, 18, 360, (f) => hput(f, "hflash", "#fff6b0", 26, { step: (e, o) => { if (e.t == 4 && Math.abs(o.x - e.f.x) < 380 && rhit(e, o, 30) === true) { o.confuse = 80; o.sn += 16; } } })],
  wolf: ["Wolf rush", "Turn into a wolf and charge through.", 6, 30, 210, (f) => beastRun(f, "hwolf", 0)],
  hawk: ["Hawk dive", "Turn into a hawk and swoop down.", 8, 30, 240, (f) => beastRun(f, "hhawk", 1)],
  rage: ["Rage", "Hit much harder and move faster, but take more.", 14, 8, 600, (f) => { transform(f, { time: 420, dmg: 1.4, def: 1.18, spd: 1.2, glow: "#ff2a2a" }); Object.assign(f.c, { fx: "flames", stance: "stPower" }); shake = 9; burst2(f.x, f.y - 70, "#ff2a2a", 80); }],
  cyber: ["Cyber targeting", "A scanner locks on and fires lasers for you.", 10, 10, 600, (f) => hput(f, "hcyber", "#ff3a3a", 330, { step: (e) => { if (e.t % 55 == 30 && phase == "go" && e.f.st != "hit" && e.f.st != "down") { const o = A(1 - e.side); hshot(e.f, "#ff3a3a", { y: e.f.y - 108 * e.f.c.s, vx: e.dir * 16, vy: clamp((o.y - 70 - (e.f.y - 108)) / 16, -6, 6), r: 7, d: 24 }); } } })],
  touch: ["Explosive touch", "Mark them up close. The mark blows a second later.", 8, 18, 240, (f) => hput(f, "htouch", "#ff8a1a", 70, { step: (e, o) => { if (e.t == 3 && inFront(e, o, -20, 105)) e.on = rhit(e, o, 18, { kb: 0 }) === true; if (e.on && e.t == 66) { e.on = 0; boom(e.f, o.x, o.y - 70, 96, 70, o); } } })],
  force: ["Force field", "A dome that soaks up a lot of damage.", 10, 10, 660, (f) => { raise(f, { hp: 240, time: 420 }); f.ward.st = hst("#50c8ff"); }],
  crystal: ["Crystal spikes", "Crystals burst up under the rival.", 16, 20, 240, (f, o) => hput(f, "hcrystal", "#c88aff", 50, { x: o.x, step: (e, q) => { if (e.t == 16 && Math.abs(q.x - e.x) < 62 && q.y > -90) rhit(e, q, 72, { la: -10 }); } })],
  vines: ["Vine snare", "Vines wrap the rival and squeeze.", 14, 20, 420, (f, o) => hput(f, "hvines", "#3ac850", 100, { x: o.x, step: (e, q) => { if (e.t == 14 && !q.air && Math.abs(q.x - e.x) < 70 && rhit(e, q, 24, { kb: 0 }) === true) { q.root = 85; e.on = 1; } if (e.on && e.t % 14 == 0) drain(q, 8); } })],
  hack: ["Tech hack", "Jams their powers, helpers and suits.", 14, 20, 600, (f) => hput(f, "hhack", "#30ffd0", 34, { step: (e, o) => { if (e.t == 12 && rhit(e, o, 26) === true) { summons[o.side] = null; if (o.formId == "g_mecha") { unform(o); o.formCd = FORMCD; } for (const m of magic) if (m.side == o.side && (m.k == "gmine" || m.k == "hcyber")) m.life = m.t; o.cds = o.cds || {}; for (const k of (o.c.custom || {}).pw || []) if (ABILITIES[k] && ABILITIES[k].spell) o.cds[ABILITIES[k].spell] = 300; } } })]
};
const beastRun = (f, kind, air) => {
  f.hideT = 30; f.inv = Math.max(f.inv, 14);
  hput(f, kind, f.c.glow, 30, { x: f.x, y: air ? -190 : 0, step: (e, o) => { e.x = e.f.x = clamp(e.f.x + e.dir * (air ? 10 : 12), 30, SW - 30); if (air) e.y = -190 + Math.sin(Math.PI * Math.min(1, e.t / 30)) * 150; e.f.hideT = e.t < 29 ? 3 : 0; if (!e.hit && Math.abs(o.x - e.x) < 60 && o.y > -150) e.hit = rhit(e, o, air ? 68 : 60, { kb: 8, la: -7 }); } });
};

for (const id in HUMAN) { const [n, t, s, r, cd, go] = HUMAN[id]; SPELLS["h_" + id] = { n, t, s, r, cd, go, hum: true }; ABILITIES["h_" + id] = { n, t, kind: "spell", spell: "h_" + id, hum: true }; }
for (const id in FORMS) { const [n, t] = FORMS[id]; SPELLS["x_" + id] = { n, t, s: 20, r: 12, cd: 900, go: (f) => morph(f, id), hum: true }; ABILITIES["x_" + id] = { n, t, kind: "spell", spell: "x_" + id, form: id }; }

// ---------- Pictures ----------
const beast = (g, e, x, y, hawk) => {
  g.translate(x, y); g.scale(e.dir, 1); const c = e.st.c1, q = Math.sin(e.t * .9);
  bloom(g, 0, -30, 70, c, .6);
  if (hawk) { pg(g, [30, -30, 6, -40, -18, -34, -36, -24, -10, -24, 8, -18], "#8a5a30", 2); pg(g, [8, -34, -20, -70 - q * 22, -28, -40], "#6a4020", 2); pg(g, [30, -30, 40, -27, 30, -23], "#ffcf3a", 1); orb3(g, 24, -32, 3, "#ffe04a"); }
  else { for (const [lx, p] of [[-24, q], [-10, -q], [14, -q], [28, q]]) pg(g, [lx - 5, -24, lx + 5, -24, lx + p * 12 + 3, 0, lx + p * 12 - 5, 0], "#4a4a5a", 1.6); pg(g, [-32, -40, 14, -46, 32, -34, 24, -18, -26, -18], "#6a6a7c", 2); pg(g, [20, -46, 36, -62, 40, -48, 56, -36, 40, -28, 24, -30], "#6a6a7c", 2); pg(g, [-30, -38, -56, -54 + q * 6, -34, -26], "#5a5a6a", 1.6); orb3(g, 40, -42, 3, c); }
};
Object.assign(GFX, {
  hform: (g, e) => { const f = e.f, c = e.st.c1, x = f.x, y = f.y + FL; if (e.lash && e.t - e.lash < 14) { const o = A(1 - e.side); for (let i = -1; i < 2; i++) { g.strokeStyle = "#17121f"; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y - 70); g.quadraticCurveTo((x + o.x) / 2, y - 70 + i * 60, o.x, o.y + FL - 70 + i * 24); g.stroke(); g.strokeStyle = "#9a8ab8"; g.lineWidth = 1.6; g.stroke(); } } if (e.t < 30) { const q = e.t / 30; g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - q; ringAt(g, x, y - 60, 30 + q * 120, 30 + q * 120, c, 6); bloom(g, x, y - 60, 150, c, 1 - q); } },
  hdot: (g, e) => { const o = A(1 - e.side); for (let i = 0; i < 4; i++) { const ph = (e.t * .03 + i * .27) % 1; g.globalAlpha = 1 - ph; orb3(g, o.x + Math.sin(i * 3 + e.t * .1) * 22, o.y + FL - 40 - ph * 80, 3 + i % 2 * 2, e.st.c1); } },
  haura: (g, e) => { const f = e.f, y = f.y + FL - 62; g.globalCompositeOperation = "lighter"; bloom(g, f.x, y, 90, e.st.c1, .6); for (let i = 0; i < 6; i++) { const a = e.t * .12 + i * TAU / 6; mote(g, f.x + Math.cos(a) * 46, y + Math.sin(a) * 66, 6, "star", e.st.c1); } },
  hphase: (g, e) => { const f = e.f; g.globalAlpha = .5; for (let i = 0; i < 3; i++) ringAt(g, f.x, f.y + FL - ((e.t * 2 + i * 44) % 132), 34, 8, e.st.c1, 2); },
  hmind: (g, e) => { const o = A(1 - e.side), x = o.x, y = o.y + FL - 118, a = Math.min(1, e.t / 8); g.globalAlpha = a * Math.min(1, (e.life - e.t) / 10); for (let i = 0; i < 4; i++) ringAt(g, x, y, (e.t * 2 + i * 14) % 56, ((e.t * 2 + i * 14) % 56) * .55, e.st.c1, 3); bloom(g, x, y, 50, e.st.c1, .8); },
  hscream: (g, e) => { const f = e.f; for (let i = 0; i < 4; i++) { const d = (e.t * 9 - i * 34); if (d < 10) continue; g.globalAlpha = clamp(1 - d / 340, 0, 1); g.strokeStyle = i % 2 ? "#ffffff" : e.st.c1; g.lineWidth = 5; g.beginPath(); const x = f.x + e.dir * (20 + d), r = 18 + d * .16; g.ellipse(x, f.y + FL - 96, r * .5, r, 0, e.dir > 0 ? -1.3 : Math.PI - 1.3, e.dir > 0 ? 1.3 : Math.PI + 1.3); g.stroke(); } },
  habsorb: (g, e) => { const f = e.f, y = f.y + FL - 66; g.globalCompositeOperation = "lighter"; bloom(g, f.x, y, 80, e.st.c1, .35); for (let i = 0; i < 12; i++) { const a = i * .52 + e.t * .05, r = 74 * (1 - (e.t * .03 + i * .17) % 1); g.fillStyle = e.st.c1; g.fillRect(f.x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 4); } },
  hkin: (g, e) => { const f = e.f, q = clamp(e.got / 120, 0, 1), y = f.y + FL - 66; g.globalCompositeOperation = "lighter"; bloom(g, f.x, y, 60 + q * 60, e.st.c1, .3 + q * .5); ringAt(g, f.x, y, 40 + Math.sin(e.t * .3) * 4, 68, e.st.c1, 2 + q * 5); },
  hstretch: (g, e) => { const f = e.f, k = Math.sin(Math.PI * clamp(e.t / 20, 0, 1)), x0 = f.x + e.dir * 24, x1 = x0 + e.dir * 300 * k, y = f.y + FL - 86, col = (f.c.look && f.c.look.col.skin) || f.c.skin; if (k < .02) return; const L = f.c.look, sl = L && L.sleeves == "long" ? L.col.sleeve : col, gl = L && L.hands != "bare" ? L.col.hands : col, wob = Math.sin(e.t * .8) * 7 * k, my = y + wob; g.lineCap = "round"; for (const [w, v, o] of [[17, "#160d14", 0], [13, shade2(sl, -.34), 0], [10, sl, -1.4], [3, shade2(sl, .4), -4]]) { g.strokeStyle = v; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y + o); g.quadraticCurveTo((x0 + x1) / 2, my + o, x1, y + o); g.stroke(); } for (let i = 1; i < 9; i++) { const u = i / 9, px = lerp(x0, x1, u), py = y + wob * 2 * u * (1 - u); curve(g, px - 2, py - 6, px + e.dir * 3, py, px - 2, py + 6, shade2(sl, -.55), 1.1); } for (const s of [-1, 1]) line(g, [x1 - e.dir * 90 * k, y + s * 16, x1 - e.dir * 24, y + s * 13], "#ffffff", 2); g.save(); g.translate(x1, y); g.scale(e.dir, 1); g.rotate(-Math.PI / 2); fistOf(g, 15 + 5 * k, gl); g.restore(); },
  hmagnet: (g, e) => { const f = e.f, o = A(1 - e.side), y = f.y + FL - 80; g.globalAlpha = Math.min(1, (e.life - e.t) / 10); for (let i = -1; i < 2; i++) { g.strokeStyle = i ? "#4a9aff" : e.st.c1; g.lineWidth = 2.5; g.beginPath(); g.moveTo(f.x + e.dir * 30, y); g.quadraticCurveTo((f.x + o.x) / 2, y + i * 70, o.x, o.y + FL - 70); g.stroke(); } for (let i = 0; i < 7; i++) { const a = e.t * .2 + i, r = 56 * clamp(1 - (e.t - 28) / 10, .2, 1); pg(g, [o.x + Math.cos(a) * r - 6, o.y + FL - 70 + Math.sin(a) * r, o.x + Math.cos(a) * r, o.y + FL - 78 + Math.sin(a) * r, o.x + Math.cos(a) * r + 7, o.y + FL - 68 + Math.sin(a) * r], "#9aa0b0", 1.4); } },
  hgravity: (g, e, x) => { g.globalAlpha = Math.min(1, e.t / 8, (e.life - e.t) / 14); bloom(g, x, FL - 70, 110, e.st.c1, .4); for (let i = 0; i < 6; i++) { const q = (e.t * .025 + i / 6) % 1; ringAt(g, x, FL - 200 + q * 204, 84 - q * 20, 12, e.st.c1, 1 + q * 4); } },
  hrads: (g, e) => { const f = e.f, y = f.y + FL - 60; g.globalCompositeOperation = "lighter"; bloom(g, f.x, y, 160, e.st.c1, .3); for (let i = 0; i < 3; i++) { const q = (e.t * .02 + i / 3) % 1; g.globalAlpha = 1 - q; ringAt(g, f.x, y, q * 150, q * 90, e.st.c1, 4); } g.globalAlpha = .7; for (let i = 0; i < 3; i++) { const a = e.t * .06 + i * TAU / 3; g.fillStyle = e.st.c1; g.beginPath(); g.moveTo(f.x, y - 90); g.arc(f.x, y - 90, 16, a - .5, a + .5); g.fill(); } },
  hshadow: (g, e, x) => { const a = Math.min(1, e.t / 14, (e.life - e.t) / 14); g.globalAlpha = a; g.fillStyle = "#12061f"; g.beginPath(); g.ellipse(x, FL + 3, 74, 12, 0, 0, TAU); g.fill(); for (let i = -2; i <= 2; i++) { const h = 70 * a * clamp((e.t - 10) / 10, 0, 1) * (1 - Math.abs(i) * .12), bx = x + i * 26; pg(g, [bx - 6, FL + 2, bx - 4 + Math.sin(e.t * .15 + i) * 6, FL - h, bx - 10, FL - h - 14, bx - 1, FL - h - 6, bx + 2, FL - h - 18, bx + 5, FL - h - 6, bx + 12, FL - h - 12, bx + 6, FL - h, bx + 7, FL + 2], "#1c0c30", 1.4); } ringAt(g, x, FL + 3, 70, 11, e.st.c1, 2); },
  hflash: (g, e) => { const f = e.f, q = e.t / e.life, x = f.x, y = f.y + FL - 90; g.globalCompositeOperation = "lighter"; bloom(g, x, y, 420 * (.4 + q), e.st.c1, 1 - q); g.globalAlpha = 1 - q; g.fillStyle = "#ffffff"; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - .05) * 300, y + Math.sin(a - .05) * 300); g.lineTo(x + Math.cos(a + .05) * 300, y + Math.sin(a + .05) * 300); g.fill(); } },
  hwolf: (g, e, x, y) => beast(g, e, x, y, 0),
  hhawk: (g, e, x, y) => beast(g, e, x, y, 1),
  hcyber: (g, e) => { const f = e.f, o = A(1 - e.side), x = o.x, y = o.y + FL - 74, r = 26 + Math.sin(e.t * .15) * 4; g.globalAlpha = .85; ringAt(g, x, y, r, r, e.st.c1, 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + e.t * .03; line(g, [x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5], e.st.c1, 2); } const hx = f.x + f.dir * 9, hy = f.y + FL - 112 * f.c.s; pg(g, [hx - 4, hy - 4, hx + 8, hy - 4, hx + 8, hy + 3, hx - 4, hy + 3], "#3a3f50", 1); orb3(g, hx + 4, hy, 3, e.st.c1); },
  htouch: (g, e) => { if (!e.on) return; const o = A(1 - e.side), y = o.y + FL - 74, q = e.t % 12 < 6; bloom(g, o.x, y, 30 + e.t * .5, e.st.c1, q ? .9 : .4); orb3(g, o.x, y, 7, q ? "#ffe88a" : e.st.c1); },
  hcrystal: (g, e, x) => { const q = clamp((e.t - 10) / 8, 0, 1), a = Math.min(1, (e.life - e.t) / 10); g.globalAlpha = a; if (e.t < 16) ringAt(g, x, FL + 3, 50, 9, e.st.c1, 3); for (const [dx, h, w] of [[-40, 60, 11], [-18, 112, 15], [8, 88, 13], [32, 70, 12], [50, 38, 9]]) { const hh = h * q; pg(g, [x + dx - w, FL + 4, x + dx - w * .6, FL - hh * .7, x + dx + 3, FL - hh, x + dx + w * .8, FL - hh * .6, x + dx + w, FL + 4], e.st.c1, 1.6); pg(g, [x + dx - w * .4, FL, x + dx, FL - hh * .8, x + dx, FL], "#ecd8ff", 0); } },
  hvines: (g, e, x) => { const o = A(1 - e.side), bx = e.on ? o.x : x, a = Math.min(1, (e.life - e.t) / 12), h = 96 * clamp(e.t / 16, 0, 1); g.globalAlpha = a; for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 10; i++) pts.push(bx + Math.sin(i * .9 + k * 2.1 + e.t * .06) * (34 - i * 1.6), FL + 2 - h * i / 10); line(g, pts, "#160d14", 7); line(g, pts, k % 2 ? "#2a8a3a" : e.st.c1, 4); for (let i = 3; i < 10; i += 3) pg(g, [pts[i * 2], pts[i * 2 + 1], pts[i * 2] + 11, pts[i * 2 + 1] - 7, pts[i * 2] + 5, pts[i * 2 + 1] + 4], "#5ae05a", 1); } },
  hhack: (g, e) => { const o = A(1 - e.side); g.globalAlpha = Math.min(1, (e.life - e.t) / 8); for (let i = 0; i < 16; i++) { const bx = o.x - 40 + (i * 37 + e.t * 7) % 80, by = o.y + FL - 140 + (i * 53 + e.t * 3) % 140; g.fillStyle = i % 3 ? e.st.c1 : "#ffffff"; g.fillRect(bx, by, 4 + i % 4 * 5, 3); } ringAt(g, o.x, o.y + FL - 70, 46, 72, e.st.c1, 2); }
});

// ---------- Form parts drawn on the sprite itself, in body coordinates ----------
const formBehind = (g, c, cx, cy, hy, t) => {
  const k = c.gear.slice(2), a = c.form1, b = c.c2, q = Math.sin(t * .2);
  if (k == "flame") for (let i = 0; i < 5; i++) lock(g, cx - 10 + i * 5, cy + 6, cx - 26 + i * 9, cy - 30 - (i % 2) * 14 - Math.sin(t * .25 + i) * 7, 8, i % 2 ? b : a, 4);
  else if (k == "storm") for (let i = 0; i < 3; i++) { const s = (t >> 3) + i; bolt(g, cx - 8, cy + 8, cx - 34 + (s * 17) % 30, cy - 30 + (s * 29) % 56, a, 1.6, 14); }
  else if (k == "shade") for (let i = 0; i < 5; i++) lock(g, cx - 6, cy + 4 + i * 6, cx - 40 - i * 3 + q * 5, cy - 8 + i * 17 + Math.sin(t * .12 + i) * 8, 7, i % 2 ? b : a, -12);
  else if (k == "energy" || k == "spirit") { g.save(); g.globalAlpha = .7; for (let i = 0; i < 4; i++) lock(g, cx - 6 + i * 3, hy, cx - 24 + i * 9 + Math.sin(t * .14 + i) * 7, hy + 34 + i * 4, 9, i % 2 ? b : a, -6); g.restore(); }
  else if (k == "cosmic") for (let i = 0; i < 8; i++) { const an = t * .03 + i * .8; mote(g, cx + Math.cos(an) * 34, cy + 10 + Math.sin(an) * 46, 4, "star", i % 2 ? b : "#ffffff"); }
  else if (k == "beast") lock(g, -6, hy, -42 - q * 6, hy - 22 + q * 8, 8, a, 16);
  else if (k == "symbiote") for (let i = 0; i < 4; i++) lock(g, cx - 4, cy + 8 + i * 5, cx - 44 + Math.sin(t * .15 + i * 2) * 9, cy - 26 + i * 22 + Math.cos(t * .1 + i) * 9, 5, a, i % 2 ? 14 : -14);
};
const formFront = (g, c, cx, cy, hy, t) => {
  const k = c.gear.slice(2), a = c.form1, b = c.c2, top = cy - 32;
  if (k == "flame") for (let i = 0; i < 5; i++) lock(g, cx - 7 + i * 4.5, top + 8, cx - 16 + i * 8, top - 14 - (i % 2) * 9 - Math.sin(t * .3 + i * 2) * 5, 5, i % 2 ? a : b);
  else if (k == "storm") for (let i = 0; i < 4; i++) pg(g, [cx - 9 + i * 6, top + 8, cx - 18 + i * 8, top - 10 - (t >> 2 & 1) * 3 - i % 2 * 6, cx - 3 + i * 6, top + 5], i % 2 ? b : a, 1.2);
  else if (k == "beast") { for (const x of [-7, 9]) pg(g, [cx + x - 5, top + 10, cx + x - 1, top - 9, cx + x + 6, top + 7], a, 1.6); pg(g, [cx - 3, top + 4, cx + 1, top - 2, cx + 5, top + 4], b, 0); }
  else if (k == "stone") { for (const [x, y, r] of [[-17, 6, 9], [16, 7, 8], [-8, 24, 6], [7, 32, 5]]) pg(g, [cx + x - r, cy + y, cx + x - r * .3, cy + y - r, cx + x + r, cy + y - r * .4, cx + x + r * .7, cy + y + r * .7, cx + x - r * .4, cy + y + r * .8], x > 0 ? b : a, 1.8); }
  else if (k == "ice") { for (const [x, y, h, lean] of [[-16, 8, 26, -9], [-9, 4, 18, -3], [16, 8, 20, 8]]) pg(g, [cx + x - 5, cy + y, cx + x + lean, cy + y - h, cx + x + 5, cy + y], a, 1.4); for (let i = 0; i < 3; i++) pg(g, [cx - 8 + i * 8, top + 7, cx - 6 + i * 8, top - 4 - (i == 1) * 6, cx - 2 + i * 8, top + 7], b, 1.2); }
  else if (k == "cosmic") for (let i = 0; i < 6; i++) { if ((t >> 3) % 6 == i) continue; g.fillStyle = i % 2 ? "#ffffff" : b; g.fillRect(cx - 10 + (i * 23) % 22, cy + 4 + (i * 31) % 34, 2.6, 2.6); }
  else if (k == "spirit") { g.strokeStyle = b; g.lineWidth = 2.4; g.beginPath(); g.ellipse(cx + 3, top - 6 + Math.sin(t * .1) * 1.5, 14, 4, 0, 0, TAU); g.stroke(); }
  else if (k == "energy") { orb3(g, cx + 2, cy + 14, 6, b); }
  else if (k == "shade") { g.fillStyle = b; g.fillRect(cx + 4, cy - 15, 4, 2.4); g.fillRect(cx + 11, cy - 15, 3, 2.4); }
};
