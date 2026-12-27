// Energy rings: nine wearer types (each with a passive and an on-hit rule) and the hard-light
// constructs they make. Constructs are spells that use the ring's style instead of a school.

// passive: text only. dmg/def: damage dealt and taken. tick: every step.
const RINGS = {
  determination: { n: "Determination", t: "Below a third health you hit harder. Hits break barriers.", c1: "#ff8a1f", c2: "#ffe2b0", dmg: (f) => f.hp < f.c.hp * .35 ? 1.28 : 1, hit: (a, v) => { v.ward = null; } },
  fear: { n: "Fear", t: "A nearby rival hits weaker. Hits make them flinch and lose meter.", c1: "#7a3ac8", c2: "#e2c4ff", tick: (f, o) => { if (Math.abs(o.x - f.x) < 220) o.curse = Math.max(o.curse || 0, 2); }, hit: (a, v) => { v.sn += 8; gain(v.side, -15); } },
  rage: { n: "Rage", t: "The more hurt you are, the harder you hit. Hits burn.", c1: "#d8202a", c2: "#ffb0a0", dmg: (f) => 1 + .35 * (1 - f.hp / f.c.hp), hit: (a, v) => { v.burn = 84; } },
  hope: { n: "Hope", t: "Constructs recharge twice as fast. Hits add extra meter.", c1: "#ffd83a", c2: "#fffbe0", quick: true, hit: (a) => gain(a.side, 10) },
  compassion: { n: "Compassion", t: "You take less damage. Hits heal you a little.", c1: "#20c8a0", c2: "#d0fff0", def: .84, hit: (a, v, d) => heal(a, d * .25) },
  love: { n: "Love", t: "Attackers feel some of your pain. Hits flip the rival's left and right.", c1: "#ff5ab0", c2: "#ffe0f2", thorns: .18, hit: (a, v) => { v.confuse = 55; } },
  greed: { n: "Greed", t: "Meter fills on its own. Hits steal the rival's meter.", c1: "#a8c818", c2: "#f4ffb0", tick: (f) => { if (phase == "go") gain(f.side, .12); }, hit: (a, v) => { gain(v.side, -22); gain(a.side, 22); } },
  life: { n: "Life", t: "You slowly heal. Hits lift the rival off the ground.", c1: "#e8f4ff", c2: "#8affc0", tick: (f) => { if (phase == "go") heal(f, .1); }, hit: (a, v) => launch(v, -6) },
  darkness: { n: "Darkness", t: "Hurts through blocks. Hits curse the rival.", c1: "#2c2458", c2: "#9a86ff", hit: (a, v) => { v.curse = 200; } }
};
const RLOOK = {
  rstyle: ["Ring", ["band", "signet", "gem", "twin"]],
  design: ["Construct design", ["solid", "crystal", "mechanical", "outline"]],
  raura: ["Aura", ["halo", "flame", "pulse", "none"]],
  rbeast: ["Construct creature", ["hound", "drake", "golem"]]
};
const ringOn = (m) => !!(m && m.pw && m.pw.some((k) => k.startsWith("r_")));
const ringOf = (f) => ringOn(f.c.custom) ? RINGS[f.c.custom.ring] || RINGS.determination : null;
const rstyle = (f) => {
  const m = f.c.custom || {}, id = RINGS[m.ring] ? m.ring : "determination", R0 = RINGS[id];
  return { id, c1: m.rc1 || R0.c1, c2: m.rc2 || R0.c2, design: m.design || "solid", beast: m.rbeast || "hound", spark: "diamond", ring: "double", rune: "waves", trail: "ribbon", impact: "burst", glow: m.rglow ?? 1 };
};
const ringDmg = (f) => { const r = ringOf(f); return r && r.dmg ? r.dmg(f) : 1; };
const ringDef = (f) => { const r = ringOf(f); return r && r.def || 1; };

// ---------- Hard light: every construct is drawn through this, so the design choice applies to all ----------
const solid = (g, p, st) => {
  let cx = 0, cy = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { cx += p[i] / n; cy += p[i + 1] / n; }
  const path = (q) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(cx + (p[i] - cx) * q, cy + (p[i + 1] - cy) * q); g.closePath(); };
  const a = g.globalAlpha;
  g.lineJoin = "round"; path(1); g.fillStyle = st.c1; g.globalAlpha = a * (st.design == "outline" ? .2 : .68); g.fill();
  // Light pools along the top, the far edge falls into shadow, and scan lines drift through it
  if (st.design != "outline") { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } g.save(); g.clip(); g.globalAlpha = a * .5; g.fillStyle = shade2(st.c1, -.5); g.beginPath(); g.moveTo(x1 + 2, y0); g.lineTo(x1 + 2, y1 + 2); g.lineTo(x0, y1 + 2); g.lineTo(x0, lerp(y0, y1, .8)); g.quadraticCurveTo(lerp(x0, x1, .8), lerp(y0, y1, .76), lerp(x0, x1, .86), y0); g.fill(); g.globalAlpha = a * .75; g.fillStyle = st.c2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, .7), y0); g.quadraticCurveTo(lerp(x0, x1, .3), lerp(y0, y1, .16), x0, lerp(y0, y1, .5)); g.fill(); g.globalAlpha = a * .22; g.fillStyle = "#ffffff"; for (let y = y0 + (T * .5) % 7; y < y1; y += 7) g.fillRect(x0, y, x1 - x0, 1.6); g.restore(); path(1); }
  g.globalAlpha = a; g.strokeStyle = shade2(st.c1, -.68); g.lineWidth = 5; g.stroke(); g.strokeStyle = st.c2; g.lineWidth = 2.2; g.stroke();
  if (st.design == "crystal") { g.lineWidth = 1.2; g.globalAlpha = a * .7; g.beginPath(); for (let i = 0; i < p.length; i += 2) { g.moveTo(cx, cy); g.lineTo(p[i], p[i + 1]); } g.stroke(); path(.5); g.fillStyle = st.c2; g.globalAlpha = a * .35; g.fill(); }
  else if (st.design == "mechanical") { g.lineWidth = 1.4; path(.66); g.stroke(); g.fillStyle = st.c2; for (let i = 0; i < p.length; i += 2) g.fillRect(cx + (p[i] - cx) * .83 - 2, cy + (p[i + 1] - cy) * .83 - 2, 4, 4); }
  else if (st.design == "outline") { g.lineWidth = 1.4; path(.74); g.stroke(); }
  else { path(.55); g.fillStyle = st.c2; g.globalAlpha = a * .3; g.fill(); }
  g.globalAlpha = a;
};
const box = (g, x, y, w, h, st) => solid(g, [x, y, x + w, y, x + w, y + h, x, y + h], st);
// A clenched hand of light, knuckles forward, with a banded cuff
const fistShape = (g, s, st) => {
  box(g, -s * 1.7, -s * .66, s * .62, s * 1.32, st); g.save(); const a = g.globalAlpha; g.globalAlpha = a * (st.design == "outline" ? .5 : .92); g.rotate(-Math.PI / 2); g.scale(1, 1.12); fistOf(g, s * .98, st.c1); g.globalAlpha = a; g.strokeStyle = st.c2; g.lineWidth = 2; blob(g, [[-s * .74, -s * .74], [s * .5, -s * .78], [s * .94, -s * .3], [s * .96, s * .4], [s * .56, s * .94], [-s * .4, s], [-s * .94, s * .5], [-s * .96, -s * .2]]); g.stroke(); g.restore();
};

// ---------- Constructs ----------
const rhit = (e, o, d, more = {}) => {
  const r = hurt2(e.f, o, { d: d * (e.bk || 1), st: 20, kb: 5, vx: Math.sign(o.x - e.f.x) || e.dir, rk: 4, school: e.st.id, ...more }, o.x, o.y - 70, true);
  if (r === true) impact(e.st, o.x, o.y - 70);
  return r;
};
const make = (f, k, life, more) => place(f, k, life, { st: rstyle(f), ...more });
const rorb = (f, more) => { const st = rstyle(f); orb(f, { st, c: st.c1, c2: st.c2, school: st.id, ...more }); };
const CONSTRUCTS = {
  fist: { n: "Giant fist", t: "A huge fist punches across the screen.", s: 12, r: 22, cd: 90, go: (f) => make(f, "rfist", 34, { step: (e, o) => { e.x += e.dir * 11; if (!e.hit && Math.abs(e.x + e.dir * 30 - o.x) < 55 && o.y > -150) e.hit = rhit(e, o, 84, { kb: 11 }); }, y: -82 }) },
  sword: { n: "Great sword", t: "A towering blade chops down from overhead.", s: 14, r: 24, cd: 90, go: (f) => make(f, "rsword", 30, { step: (e, o) => { e.x = e.f.x; if (e.t == 13 && inFront(e, o, -30, 210)) rhit(e, o, 98, { kb: 6 }); } }) },
  hammer: { n: "Great hammer", t: "Slams the ground. The shockwave catches anyone standing.", s: 16, r: 26, cd: 150, go: (f) => make(f, "rhammer", 36, { step: (e, o) => { e.x = e.f.x; if (e.t == 16) { shake = 10; if (!o.air && inFront(e, o, -20, 260)) rhit(e, o, 90, { la: -10, kb: 2 }); } } }) },
  shield: { n: "Tower shield", t: "A shield moves with you and stops shots from the front.", s: 5, r: 10, cd: 420, go: (f) => make(f, "rshield", 220, { step: (e, o) => { const q = e.f; e.dir = q.dir; e.x = q.x + q.dir * 54; e.y = q.y; for (const p of pr) if (p.s != e.side && !p.su && Math.abs(p.x - e.x) < p.r + 12 && Math.abs(p.y - (q.y - 80)) < 110) { p.l = 0; burst2(p.x, p.y, e.st.c1, 22); } const d = (o.x - e.x) * q.dir; if (Math.abs(d) < 24 && o.y > q.y - 160) o.x = e.x + q.dir * (d > 0 ? 24 : -24); } }) },
  chains: { n: "Light chains", t: "Coils around the rival and holds them still.", s: 11, r: 22, cd: 270, go: (f) => make(f, "rchains", 100, { step: (e, o) => { e.x = o.x; if (e.t == 9) { if (inFront(e, o, 0, 340) && rhit(e, o, 30, { kb: 0 }) === true) { o.root = 90; e.v = o; } else e.life = 26; } if (e.v && (e.v != o || o.root <= 0)) e.life = e.t; } }) },
  cage: { n: "Cage", t: "Drops on the rival. Get out from under it or be trapped.", s: 12, r: 20, cd: 480, go: (f, o) => make(f, "rcage", 130, { x: o.x, step: (e, q) => { if (e.t == 24 && Math.abs(q.x - e.x) < 58 && rhit(e, q, 24, { kb: 0 }) === true) { q.root = 100; e.v = q; } if (e.t == 26 && !e.v) e.life = 40; if (e.v == q) { q.x = clamp(q.x, e.x - 22, e.x + 22); if (e.t == 120) rhit(e, q, 60, { la: -8 }); } } }) },
  cannon: { n: "Cannon", t: "Builds a turret that fires three heavy shots.", s: 14, r: 18, cd: 390, go: (f) => make(f, "rcannon", 100, { x: clamp(f.x - f.dir * 40, 40, SW - 40), step: (e, o) => { e.dir = o.x >= e.x ? 1 : -1; if (e.t == 24 || e.t == 48 || e.t == 72) { e.kick = e.t; rorb(e.f, { x: e.x + e.dir * 44, y: -62, vx: e.dir * 9, vy: 0, d: 44, r: 15 }); } } }) },
  missiles: { n: "Missiles", t: "Four missiles that steer toward the rival.", s: 12, r: 20, cd: 240, go: (f) => { for (let i = 0; i < 4; i++) rorb(f, { x: f.x - f.dir * 10, y: f.y - 110 - i * 14, vx: f.dir * (3 + i), vy: -3 + i * .6, r: 10, d: 30, l: 110, shape: "missile" }); make(f, "rguide", 80, { step: (e, o) => { if (e.t > 12) for (const p of pr) if (p.s == e.side && p.shape == "missile") { p.vx = clamp(p.vx + Math.sign(o.x - p.x) * .5, -9, 9); p.vy = clamp(p.vy + Math.sign(o.y - 70 - p.y) * .4, -6, 6); } } }); } },
  armor: { n: "Battle armor", t: "Light plates: take less damage and hit harder for a while.", s: 12, r: 12, cd: 720, go: (f) => { const st = rstyle(f), c = f.base || f.c; transform(f, { time: 420, def: .66, dmg: 1.15, gear: "armor", look: c.look && { armor: "full", col: { ...c.look.col, armor: st.c1 } } }); } },
  platform: { n: "Platform", t: "Raises you on a ledge of light.", s: 8, r: 10, cd: 420, go: (f) => { const e = make(f, "rplat", 300, { x: f.x, y: -92 }); f.perch = e; f.y = -92; f.air = false; f.vy = f.vx = 0; set(f, "idle"); } },
  beast: { n: "Construct creature", t: "A creature of light fights beside you.", s: 16, r: 22, cd: 540, go: (f) => { const st = rstyle(f); summon(f, { time: 450, creature: st.beast, st, ...CREATURES[st.beast] }); } },
  giant: { n: "Colossal stomp", t: "A giant boot falls over a wide area. Run!", s: 24, r: 30, cd: 840, go: (f, o) => make(f, "rgiant", 70, { x: o.x, step: (e, q) => { if (e.t == 36) { shake = 18; burst2(e.x, -10, e.st.c1, 90); if (Math.abs(q.x - e.x) < 120) rhit(e, q, 150, { la: -9, kb: 4 }); } } }) },
  wings: { n: "Light wings", t: "Fly: jump, then hold Up.", s: 8, r: 8, cd: 600, go: (f) => transform(f, { time: 480, spd: 1.15, fly: true, gear: "wings" }) }
};
for (const id in CONSTRUCTS) { SPELLS["r_" + id] = { ...CONSTRUCTS[id], ring: true }; ABILITIES["r_" + id] = { n: CONSTRUCTS[id].n, t: CONSTRUCTS[id].t, kind: "spell", spell: "r_" + id, ring: true }; }
CREATURES.drake = { every: 60, shot: { vx: 9, kind: "blast", r: 13 }, d: 34 };

// A rider leaves the ledge when it ends, when they step off or when they are knocked away
const perchStep = (f) => {
  const e = f.perch;
  if (e && (!magic.includes(e) || Math.abs(f.x - e.x) > 66 || f.air || f.st == "hit" || f.st == "fall")) f.perch = null;
  if (!f.perch && !f.air && f.y < 0) { f.air = true; f.vy = 0; }
};

// ---------- Picture ----------
const emblem = (g, x, y, r, st) => { for (const [q, c, w] of [[1, st.c1, 4], [1, st.c2, 1.4], [.55, st.c2, 2]]) ringAt(g, x, y, r * q, r * q, c, w); };
// Aura, casting flash and the gear of an active form
const ringFxAt = (g, f) => {
  const R0 = ringOf(f); if (!R0 || f.gone || f.hp <= 0) return;
  const st = rstyle(f), x = f.x, y = f.y + FL, s = f.c.s, kind = f.c.custom.raura || "halo", gl = st.glow;
  if (kind == "halo") { ringAt(g, x, y - 134 * s, 17, 5, st.c1, 4); ringAt(g, x, y - 134 * s, 17, 5, st.c2, 1.4); bloom(g, x, y - 70 * s, 62 * gl, st.c1, .25 * gl); }
  else if (kind == "flame") for (let i = 0; i < 7; i++) { const q = (T * .02 + i / 7) % 1; g.save(); g.globalAlpha = .7 * (1 - q); mote(g, x + Math.sin(i * 2.4 + T * .05) * 34, y - q * 130 * s, 6 * gl * (1 - q) + 1, "wisp", i % 2 ? st.c1 : st.c2); g.restore(); }
  else if (kind == "pulse") for (let i = 0; i < 2; i++) { const q = (T * .012 + i / 2) % 1; g.save(); g.globalAlpha = 1 - q; ringAt(g, x, y - 62 * s, 28 + q * 40 * gl, 66 * s + q * 30 * gl, i ? st.c1 : st.c2, 2.4); g.restore(); }
  const m = f.st == "atk" ? f.mv : null;
  if (m && m.spell && SPELLS[m.spell].ring) { const k = clamp(f.t / m.s, 0, 1), a = f.t < m.s ? 1 : Math.max(0, 1 - (f.t - m.s) / m.r), hx = x + f.dir * 46, hy = y - 84 * s; bloom(g, hx, hy, 50 * gl, st.c1, .9 * a); g.save(); g.globalAlpha = a; emblem(g, hx, hy, 6 + 20 * k, st); if (f.t < m.s) line(g, [hx, hy, hx + f.dir * 30 * k, hy - 8], st.c2, 4); g.restore(); }
  if (f.base && f.c.gear == "armor") bloom(g, x, y - 66 * s, 74, st.c1, .4 + .15 * Math.sin(T * .1));
  if (f.base && f.c.gear == "wings") for (const q of [-1, 1]) { const flap = Math.sin(T * (f.flying ? .25 : .08)) * 14; g.save(); g.globalAlpha = .8; const px = x - f.dir * 14, py = y - 90 * s; solid(g, [px, py, px + q * 46, py - 40 - flap, px + q * 92, py - 26 - flap * 1.4, px + q * 66, py - 10 - flap * .6, px + q * 74, py + 6, px + q * 36, py + 4], st); g.restore(); }
};
const RFX = {
  rfist: (g, e, x, y) => { g.translate(x, y); g.scale(e.dir, 1); bloom(g, 0, 0, 74, e.st.c1, .7 * e.st.glow); for (let i = 1; i < 4; i++) line(g, [-40 - i * 26, -16 + i * 9, -40 - i * 4, -16 + i * 9], e.st.c2, 3); fistShape(g, 32, e.st); },
  rsword: (g, e) => { const f = e.f, a = lerp(-2.3, .42, clamp((e.t - 6) / 8, 0, 1)); g.translate(f.x + e.dir * 10, f.y + FL - 100); g.scale(e.dir, 1); g.rotate(a); g.scale(Math.min(1, e.t / 6), 1); bloom(g, 110, 0, 110, e.st.c1, .6 * e.st.glow); solid(g, [30, -17, 180, -15, 214, 0, 180, 15, 30, 17], e.st); solid(g, [14, -36, 30, -36, 30, 36, 14, 36], e.st); box(g, -22, -8, 36, 16, e.st); },
  rhammer: (g, e) => { const f = e.f, a = lerp(-2.1, .62, clamp((e.t - 9) / 7, 0, 1)); if (e.t >= 16) { const q = (e.t - 16) / 20; for (const k of [1, .6]) ringAt(g, f.x + e.dir * 150, FL, 130 * q * k, 30 * q * k, e.st.c2, 5 * (1 - q) + 1); } g.translate(f.x + e.dir * 14, f.y + FL - 96); g.scale(e.dir, 1); g.rotate(a); box(g, 0, -7, 132, 14, e.st); box(g, 128, -44, 56, 88, e.st); box(g, 184, -34, 10, 68, e.st); },
  rshield: (g, e, x) => { const y = e.f.y + FL - 70, q = Math.min(1, e.t / 8); g.translate(x, y); g.scale(e.dir * q, q); solid(g, [-9, -82, 13, -70, 15, 34, 2, 72, -11, 34], e.st); emblem(g, 2, -14, 9, e.st); },
  rchains: (g, e, x) => { if (e.t < 9 || !e.v) { const f = e.f, len = Math.min(1, e.t / 9) * 260; for (let i = 0; i < len; i += 16) ringAt(g, f.x + e.dir * (36 + i), f.y + FL - 84 + Math.sin(i * .1) * 6, 9, i % 32 ? 3 : 6, i % 32 ? e.st.c2 : e.st.c1, 3); return; } const y = e.v.y + FL; for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + e.t * .06 * (k % 2 ? 1 : -1); ringAt(g, x + Math.cos(a) * 34, y - 34 - k * 32 + Math.sin(a) * 9, 7, 5, i % 2 ? e.st.c2 : e.st.c1, 3); } },
  rcage: (g, e, x) => { const drop = Math.min(1, e.t / 24), base = FL + 4 - (1 - drop * drop) * 320; box(g, x - 52, base - 166, 104, 14, e.st); box(g, x - 52, base - 10, 104, 10, e.st); for (let i = 0; i < 6; i++) box(g, x - 48 + i * 18.4, base - 152, 5, 142, e.st); emblem(g, x, base - 176, 10, e.st); },
  rcannon: (g, e, x) => { const q = Math.min(1, e.t / 14), back = e.kick && e.t - e.kick < 8 ? 9 - (e.t - e.kick) : 0; g.translate(x, FL); g.scale(e.dir * q, q); solid(g, [-30, 0, -18, -34, 18, -34, 30, 0], e.st); box(g, -26 - back, -78, 66, 34, e.st); box(g, 40 - back, -83, 14, 44, e.st); emblem(g, -4 - back, -61, 10, e.st); if (back > 4) bloom(g, 60, -61, 44, e.st.c2, 1); },
  rplat: (g, e, x) => { const y = FL + e.y + 4, q = Math.min(1, e.t / 8), fade = Math.min(1, (e.life - e.t) / 40); if (e.life - e.t < 60 && e.t % 10 < 4) g.globalAlpha = .4; else g.globalAlpha = fade; bloom(g, x, y + 8, 70, e.st.c1, .5 * e.st.glow); solid(g, [x - 70 * q, y, x + 70 * q, y, x + 52 * q, y + 14, x - 52 * q, y + 14], e.st); for (const s of [-1, 0, 1]) line(g, [x + s * 34, y + 16, x + s * 34, FL], e.st.c1, 1.5); },
  rgiant: (g, e, x) => { if (e.t < 36) { g.globalAlpha = .25 + .5 * e.t / 36; ringAt(g, x, FL + 4, 120, 26, e.st.c2, 3); g.globalAlpha = 1; } const q = clamp((e.t - 22) / 14, 0, 1), base = FL + 6 - (1 - q * q) * 420; g.globalAlpha = Math.min(1, (e.life - e.t) / 16); g.translate(x, base); g.scale(e.dir, 1); solid(g, [-62, -250, 34, -250, 40, -96, 108, -64, 114, -26, -66, -26], e.st); box(g, -74, -26, 196, 26, e.st); box(g, -68, -262, 108, 22, e.st); emblem(g, -10, -160, 30, e.st); }
};
