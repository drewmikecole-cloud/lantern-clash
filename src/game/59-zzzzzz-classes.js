// Two more fighter classes: Mind force (telekinesis) and the Shield thrower.

const forceCol = (f) => ((f.c.custom || {}).pcol || {}).force || "#7ab8ff";
const kmake = (f, k, life, more = {}) => place(f, k, life, { st: { ...sst(f, forceCol(f)), c1: forceCol(f), sup: false }, ...more });
const hand2 = (f) => [f.x + f.dir * 42, FL + f.y - 82 * f.c.s];
// Keep the rival hanging in the air
const holdAt = (o, x, y) => { if (o.st != "fall") set(o, "fall"); o.air = true; o.x = clamp(x, 30, SW - 30); o.y = Math.min(-1, y); o.vx = 0; o.vy = 0; };

// The thrower's own shield design, or a plain round one
const shieldDef = (f) => { const d = f.c.custom || {}, own = d.shield && d.shield != "none"; return { ...d, shield: own ? d.shield : "round", em: own ? d.em : "star", s1: d.s1 || "#b3272f", s2: d.s2 || "#f0e6c8", sz: 1, glow: d.glow || "#38c8ff" }; };
// A shield in flight: it spins edge to face, with a streak behind it
const flyShield = (g, d, x, y, t, r = 20, trail) => {
  if (trail) { g.save(); g.globalAlpha *= .5; line(g, [trail[0], trail[1], x, y], d.s2, r * .9); line(g, [trail[0], trail[1], x, y], d.s1, r * .45); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(t * .5); g.scale(1, .55 + Math.abs(Math.sin(t * .35)) * .45); drawShield(g, d, r); g.restore();
};
const shMake = (f, k, life, more = {}) => place(f, k, life, { st: sst(f, shieldDef(f).s1), d: shieldDef(f), away: k != "kbash" && k != "kwall", ...more });
// Throw it out and catch it again. Hits once going and once coming back.
const throwShield = (f) => {
  if (magic.some((e) => e.k == "kthrow" && e.side == f.side)) return;
  shMake(f, "kthrow", 70, { x: f.x + f.dir * 40, y: -80, step: (e, o) => {
    e.px = e.x; e.py = e.y;
    if (e.t <= 24) e.x += e.dir * (17 - e.t * .5);
    else { if (e.t == 25) e.hit = 0; const tx = e.f.x, ty = e.f.y - 80, d = Math.hypot(tx - e.x, ty - e.y), v = 6 + (e.t - 24) * .9; if (d < v + 24) { e.life = e.t; return; } e.x += (tx - e.x) / d * v; e.y += (ty - e.y) / d * v; }
    if (!e.hit && Math.abs(e.x - o.x) < 38 && Math.abs(e.y - (o.y - 70)) < 80) e.hit = rhit(e, o, e.t <= 24 ? 52 : 26, { kb: e.t <= 24 ? 7 : 2, st: 18 });
  } });
};
// Fly through a list of stops, hitting whenever the path crosses the rival
const bounce = (e, o, leg, pts, dmg, big) => {
  const i = Math.floor((e.t - 1) / leg); if (i >= pts.length - 1) { e.life = e.t; return false; }
  const k = (e.t - i * leg) / leg, a = typeof pts[i] == "function" ? pts[i](o) : pts[i], b = typeof pts[i + 1] == "function" ? pts[i + 1](o) : pts[i + 1];
  e.px = e.x; e.py = e.y; e.x = lerp(a[0], b[0], k); e.y = lerp(a[1], b[1], k);
  if (e.t % leg == 0 && typeof pts[i + 1] == "function") { rhit(e, o, dmg, { kb: big ? 8 : .6, st: 18, ...(big ? { la: -9 } : {}) }); e.clang = [e.x, e.y, e.t]; shake = Math.max(shake, 6); }
  return true;
};

// name, text, startup, recovery, cooldown, go
const MIND = {
  fpush: ["Mind push", "A wave of force throws the rival across the floor.", 10, 22, 180, (f) => kmake(f, "kpush", 30, { step: (e, o) => { if (e.t == 6 && inFront(e, o, -10, 390)) rhit(e, o, 66, { kb: 17, la: -6 }); } })],
  fpull: ["Mind pull", "Drag the rival right up to you.", 10, 20, 180, (f) => kmake(f, "kpull", 30, { step: (e, o) => { if (e.t == 6 && inFront(e, o, 0, 440) && rhit(e, o, 30, { kb: 0, st: 36 }) === true) e.held = 1; if (e.held && e.t > 6) o.x = lerp(o.x, clamp(e.f.x + e.dir * 66, 28, SW - 28), .22); } })],
  flift: ["Mind lift", "Hoist the rival up, hold them helpless, then slam them down.", 14, 26, 360, (f) => kmake(f, "klift", 66, { step: (e, o) => {
    if (e.v && (e.v != o || o.hp <= 0)) { e.life = e.t; return; }
    if (e.t == 6 && inFront(e, o, 0, 430) && rhit(e, o, 30, { kb: 0 }) === true) { e.v = o; e.x = o.x; }
    if (e.t == 6 && !e.v) e.life = 20;
    if (!e.v) return;
    if (e.t > 6 && e.t < 48) holdAt(o, e.x + Math.sin(e.t * .3) * 4, lerp(o.y, -105, .12));
    else if (e.t >= 48 && e.t < 56) holdAt(o, e.x, -105 + 104 * ((e.t - 48) / 8) ** 2);
    else if (e.t == 56) { o.y = -2; shake = 13; burst2(o.x, -6, "#d8c8a8", 40); rhit(e, o, 72, { kb: 3, la: -7 }); }
  } })],
  fbolts: ["Storm hands", "Forked lightning pours from your fingers.", 12, 30, 300, (f) => kmake(f, "kbolts", 46, { step: (e, o) => { if (e.t >= 8 && e.t % 7 == 1 && inFront(e, o, -10, 320)) rhit(e, o, 18, { kb: .6, st: 16 }); } })],
  fbarrier: ["Mind barrier", "A dome of force soaks up hits.", 6, 10, 540, (f) => { raise(f, { hp: 220, time: 280 }); f.ward.st = { ...hst(forceCol(f)), ward: "none" }; kmake(f, "kdome", 280, { step: (e) => { if (!e.f.ward) e.life = e.t; } }); }],
  ftoss: ["Debris toss", "Rip up rocks and hurl them one by one.", 16, 24, 270, (f) => kmake(f, "ktoss", 62, { step: (e, o) => { for (let i = 0; i < 3; i++) if (e.t == 26 + i * 9) { const x = e.f.x + e.dir * (10 - i * 30), y = -130 - i * 14, n = Math.max(8, Math.abs(o.x - x) / 14); gshot(e.f, "krock", { x, y, vx: e.dir * 14, vy: (o.y - 65 - y) / n, r: 14, d: 34 }); } } })]
};
const THROWER = {
  sthrow: ["Shield throw", "Throw your shield and catch it again. It hits both ways.", 8, 18, 90, throwShield],
  sric: ["Ricochet shield", "The shield rebounds around and strikes three times.", 10, 22, 300, (f, o) => shMake(f, "kric", 80, { x: f.x, y: -80, step: (e, q) => { const home = [e.f.x + e.dir * 30, e.f.y - 80], at = (p) => [p.x, p.y - 70]; bounce(e, q, 9, [home, at, [clamp(q.x + e.dir * 130, 20, SW - 20), -190], at, [clamp(q.x - e.dir * 90, 20, SW - 20), -10], at, home], 34); } })],
  sbash: ["Shield charge", "Rush in behind your shield and knock them flying.", 8, 24, 210, (f) => shMake(f, "kbash", 24, { step: (e, o) => { const q = e.f; if (!e.hit) q.x = clamp(q.x + e.dir * 13, 28, SW - 28); q.inv = Math.max(q.inv, 2); e.x = q.x; if (!e.hit && Math.abs(o.x - q.x) < 74 && o.y > -110) { e.hit = rhit(e, o, 76, { kb: 13, la: -7 }); e.life = e.t + 8; shake = 10; } } })],
  sslam: ["Shield slam", "Drive the shield into the floor. Jump the shockwave.", 16, 26, 240, (f) => shMake(f, "kslam", 34, { x: f.x, step: (e, o) => { if (e.t == 6) shake = 12; if (e.t > 5 && !e.hit && !o.air && Math.abs(Math.abs(o.x - e.x) - (e.t - 6) * 12) < 36) e.hit = rhit(e, o, 80, { la: -10 }); } })],
  swall: ["Shield wall", "Brace behind a huge shield of light.", 6, 10, 540, (f) => { raise(f, { hp: 280, time: 240 }); f.ward.st = { ...hst(shieldDef(f).s2), ward: "none" }; shMake(f, "kwall", 240, { step: (e) => { if (!e.f.ward) e.life = e.t; } }); }]
};
for (const [set2, tag] of [[MIND, "force"], [THROWER, "shielder"]]) for (const id in set2) {
  const [n, t, s, r, cd, go] = set2[id];
  GADGETS[id] = set2[id];
  SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true };
  ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, [tag]: 1 };
}

// ---------- Supers ----------
SUPERFX.mindstorm = (f) => { shake = 6; kmake(f, "kstorm", 130, { step: (e, o) => {
  const t = e.t, q = e.f;
  if (e.v && (e.v != o || o.hp <= 0)) { e.life = Math.min(e.life, t + 6); return; }
  if (t < 90) shake = Math.max(shake, 3);
  if (t == 20) { if (rhit(e, o, 20, { rk: 5, kb: 0 }) !== true) { e.life = t + 10; return; } e.v = o; e.cx = clamp(o.x, 150, SW - 150); }
  if (!e.v || t > 104) return;
  const P = [[20, o.x, o.y], [36, e.cx, -90], [48, e.cx + e.dir * 130, -40], [60, e.cx - e.dir * 90, -115], [72, e.cx + e.dir * 110, -100], [84, e.cx, -130], [92, e.cx, -134], [104, e.cx, 0]];
  if (t < 104) { const i = Math.max(1, P.findIndex((p) => p[0] >= t)), a = P[i - 1], b = P[i], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); let x = lerp(a[1], b[1], k * k * (3 - 2 * k)); if ((x - q.x) * e.dir < 80) x = q.x + e.dir * 80; holdAt(o, t == 21 ? o.x : lerp(o.x, x, .6), lerp(o.y, lerp(a[2], b[2], t > 92 ? k * k : k), .6)); }
  if (t == 48 || t == 60 || t == 72 || t == 84) { rhit(e, o, 34, { rk: 5, kb: 0, st: 24 }); burst2(o.x, o.y - 66, "#d8c8a8", 24); shake = 10; }
  if (t == 104) { o.y = -2; shake = 18; burst2(o.x, -6, "#d8c8a8", 80); burst2(o.x, -20, e.st.c1, 60); rhit(e, o, 140, { rk: 5, kb: 5, la: -10, st: 30 }); }
} }); };
SUPERFX.shieldstorm = (f) => { shake = 6; shMake(f, "kbarrage", 128, { x: f.x, y: -80, step: (e, o) => {
 
  const at = (p) => [p.x, p.y - 70], wall = (dx, y) => [clamp(o.x + dx, 20, SW - 20), y], home = [e.f.x + e.dir * 30, e.f.y - 80], d = e.dir;
  if (e.t <= 80) bounce(e, o, 8, [home, at, wall(150 * d, -200), at, wall(-160 * d, -20), at, wall(150 * d, -10), at, wall(-120 * d, -210), at, [o.x, -320]], 24);
  else if (e.t < 100) { e.px = e.x; e.py = e.y; e.x = o.x; e.y = -330; }
  else if (e.t <= 108) { e.px = e.x; e.py = e.y; e.x = lerp(e.x, o.x, .5); e.y = -330 + 290 * ((e.t - 100) / 8) ** 2; }
  if (e.t == 108) { shake = 18; e.boom = e.x; burst2(o.x, -10, "#d8c8a8", 80); burst2(o.x, o.y - 60, e.d.s2, 50); rhit(e, o, 140, { rk: 5, kb: 9, la: -11, st: 30 }); }
} }); };

// ---------- Pictures ----------
const arcs = (g, x, y, d, r, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.ellipse(x, y, r * .45, r, 0, d > 0 ? -1.3 : Math.PI - 1.3, d > 0 ? 1.3 : Math.PI + 1.3); g.stroke(); };
const boulder = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); pg(g, [-r, -r * .3, -r * .3, -r, r * .7, -r * .7, r, r * .2, r * .3, r, -r * .7, r * .6], "#7a5434", 2); pg(g, [-r, -r * .3, -r * .3, -r, r * .7, -r * .7, r * .1, -r * .2], "#a8784a", 0); g.restore(); };
const grip = (g, o, c, t) => { const x = o.x, y = FL + o.y - 62; cglow(g, x, y, 70, c, .5); for (let i = 0; i < 3; i++) ringAt(g, x, y - 36 + i * 36, 40 + Math.sin(t * .4 + i * 2) * 5, 11, c, 2.6, t * .3 * (i % 2 ? -1 : 1), t * .3 * (i % 2 ? -1 : 1) + 4.8); };
Object.assign(GFX, {
  kpush: (g, e) => { const [x, y] = hand2(e.f), c = e.st.c1; cglow(g, x, y, 36, c, Math.max(0, 1 - e.t / 20)); for (let i = 0; i < 4; i++) { const d = (e.t - 4 - i * 3) * 24; if (d > 0 && d < 400) { g.save(); g.globalAlpha *= 1 - d / 420; arcs(g, x + e.dir * d, y, e.dir, 30 + d * .2, c, 8); arcs(g, x + e.dir * d, y, e.dir, 30 + d * .2, "#ffffff", 2.4); g.restore(); } } },
  kpull: (g, e) => { const [x, y] = hand2(e.f), o = A(1 - e.side), c = e.st.c1, far = e.held ? Math.max(20, (o.x - x) * e.dir) : 400, a = Math.min(1, (e.life - e.t) / 8); g.globalAlpha *= a; cglow(g, x, y, 26, c); for (let i = 0; i < 6; i++) { const k = 1 - (e.t * .07 + i / 6) % 1; arcs(g, x + e.dir * far * k, y, -e.dir, 12 + 34 * k, c, 4); } for (const s of [-1, 1]) line(g, [x, y, x + e.dir * far * .5, y + s * 26, x + e.dir * far, y + s * 8], c, 2); },
  klift: (g, e) => { const [x, y] = hand2(e.f), o = A(1 - e.side), c = e.st.c1; cglow(g, x, y, 28, c); if (e.v && e.t < 58) { grip(g, o, c, e.t); for (let i = 0; i < 6; i++) boulder(g, e.x + Math.sin(i * 9) * 60, FL - ((e.t * 1.6 + i * 23) % 90), 4 + i % 3, e.t * .1 + i); } if (e.t >= 56) { ringAt(g, o.x, FL + 2, (e.t - 56) * 14 + 20, 14, c, 4); blastAt(g, o.x, FL - 16, e.t - 56, c, 60); } },
  kbolts: (g, e) => { const [x, y] = hand2(e.f), o = A(1 - e.side), c = e.st.c1; cglow(g, x, y, 34, c); if (e.t < 8 || e.t > 40) return; const hit = (o.x - x) * e.dir > -50 && (o.x - x) * e.dir < 290; for (let i = 0; i < 4; i++) { const tx = hit ? o.x + Math.sin(e.t * 3 + i * 2) * 18 : x + e.dir * 290, ty = (hit ? FL + o.y - 66 : y) + Math.sin(e.t * 2.3 + i * 4) * 36; bolt(g, x, y + (i - 1.5) * 4, tx, ty, c, i ? 2.4 : 4.6, 22); } if (hit) cglow(g, o.x, FL + o.y - 66, 52, c, .8); },
  kdome: (g, e) => { const f = e.f, y = f.y + FL - 62, c = e.st.c1; g.globalAlpha *= Math.min(1, e.t / 8, (e.life - e.t) / 16); g.save(); g.globalAlpha *= .2; g.fillStyle = c; g.beginPath(); g.ellipse(f.x, y, 58, 78, 0, 0, TAU); g.fill(); g.restore(); ringAt(g, f.x, y, 58, 78, c, 4); for (let i = 0; i < 3; i++) ringAt(g, f.x, y, 58, 78, "#ffffff", 2, e.t * .09 + i * 2.1, e.t * .09 + i * 2.1 + .7); },
  ktoss: (g, e) => { const f = e.f, c = e.st.c1; for (let i = 0; i < 3; i++) if (e.t < 26 + i * 9) { const k = Math.min(1, e.t / 20), x = f.x + e.dir * (10 - i * 30), y = FL + 8 - k * (138 + i * 14) + Math.sin(e.t * .2 + i) * 4; cglow(g, x, y, 28, c, .7); boulder(g, x, y, 15, e.t * .08 + i); } if (e.t < 16) for (let i = 0; i < 8; i++) boulder(g, f.x + (i - 3.5) * 22, FL - (e.t * (2 + i % 3)) % 40, 4, i); },
  kstorm: (g, e) => {
    const f = e.f, o = A(1 - e.side), c = e.st.c1, t = e.t, [x, y] = hand2(f);
    veil(g, "#030418", .55 * Math.min(1, t / 10, Math.max(0, e.life - t) / 14));
    cglow(g, x, y, 40 + Math.sin(t * .5) * 8, c); for (let i = 0; i < 3; i++) ringAt(g, f.x, FL + 2, 30 + (t * 4 + i * 30) % 90, 8 + ((t * 4 + i * 30) % 90) / 5, c, 2.4);
    // Rocks tear loose and wheel round the rival
    const cx = o.x, cy = FL + o.y - 62;
    for (let i = 0; i < 12; i++) { const a = i * .9 + t * .13, k = clamp((t - i) / 26, 0, 1), px = lerp(cx + Math.sin(i * 7) * 220, cx + Math.cos(a) * (74 + i % 3 * 20), k), py = lerp(FL + 14, cy + Math.sin(a) * (48 + i % 4 * 12), k); if (t < 104) boulder(g, px, py, 6 + i % 4 * 2, a * 2); else { const q = t - 104; boulder(g, cx + Math.cos(a) * (60 + q * 9), Math.min(FL, FL - 40 - Math.abs(Math.sin(a)) * q * 8 + q * q * .6), 6 + i % 4 * 2, a + q * .3); } }
    if (e.v && t < 106) { grip(g, o, c, t); for (const s of [-1, 1]) bolt(g, x, y, cx + s * 16, cy + s * 24, c, 2, 26); }
    for (const at of [48, 60, 72, 84]) blastAt(g, cx, cy, t - at, c, 46);
    blastAt(g, cx, FL - 20, t - 104, c, 130); if (t >= 104) for (let i = 0; i < 3; i++) ringAt(g, cx, FL + 2, (t - 104) * (15 - i * 3) + 20, (t - 104) * 2 + 8, i == 1 ? "#ffffff" : c, 5);
  },
  kthrow: (g, e) => flyShield(g, e.d, e.x, e.y + FL, e.t, 21, e.px == null ? null : [e.x - (e.x - e.px) * 3, e.y + FL - (e.y - e.py) * 3]),
  kric: (g, e) => { flyShield(g, e.d, e.x, e.y + FL, e.t, 21, e.px == null ? null : [e.px, e.py + FL]); if (e.clang) blastAt(g, e.clang[0], e.clang[1] + FL, e.t - e.clang[2], e.d.s2, 40); },
  kbash: (g, e) => { const f = e.f, x = f.x + e.dir * 34, y = f.y + FL - 70; for (let i = 0; i < 6; i++) line(g, [f.x - e.dir * (20 + i * 9), y - 40 + i * 17, f.x - e.dir * (70 + i * 13), y - 40 + i * 17], i % 2 ? e.d.s1 : "#ffffff", 3); g.save(); g.translate(x, y); g.scale(.8, 1); drawShield(g, e.d, 40); g.restore(); if (e.hit) blastAt(g, x + e.dir * 24, y, e.t - (e.life - 8), e.d.s2, 60); },
  kslam: (g, e, x) => { g.save(); g.translate(x + e.dir * 26, FL - 16); g.scale(1, .8); drawShield(g, e.d, 34); g.restore(); const q = e.t - 6; if (q < 0) return; g.globalAlpha *= clamp(1 - q / 28, 0, 1); ringAt(g, x, FL + 3, q * 12 + 10, 16, e.d.s2, 5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = q * 12 - i * 20; if (r > 0) pg(g, [x + s * r - 8, FL, x + s * r, FL - 34 + i * 7, x + s * r + 8, FL], i % 2 ? e.d.s2 : e.d.s1, 1.4); } },
  kwall: (g, e) => { const f = e.f, x = f.x + f.dir * 40, y = f.y + FL - 66; g.globalAlpha *= Math.min(1, e.t / 6, (e.life - e.t) / 16); cglow(g, x, y, 70, e.d.s2, .5); g.save(); g.translate(x, y); g.scale(.55, 1); g.globalAlpha *= .8; drawShield(g, e.d, 58); g.restore(); },
  kbarrage: (g, e) => {
    const f = A(e.side), o = A(1 - e.side), t = e.t, d = e.d;
    veil(g, "#0c0410", .45 * Math.min(1, t / 8, Math.max(0, e.life - t) / 14));
    if (e.clang) { blastAt(g, e.clang[0], e.clang[1] + FL, t - e.clang[2], d.s2, 60); const age = t - e.clang[2]; if (age < 10) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(g, [e.clang[0] + Math.cos(a) * age * 5, e.clang[1] + FL + Math.sin(a) * age * 5, e.clang[0] + Math.cos(a) * (age * 5 + 18), e.clang[1] + FL + Math.sin(a) * (age * 5 + 18)], i % 2 ? d.s1 : d.s2, 3); } }
    if (t <= 80) flyShield(g, d, e.x, e.y + FL, t, 24, e.px == null ? null : [e.px, e.py + FL]);
    // Then it drops out of the sky, huge
    else if (t > 90) { const r = 30 + clamp((t - 96) / 12, 0, 1) * 34, x = e.x, y = t < 108 ? Math.max(30, e.y + FL) : FL - 30; if (t < 108) { for (let i = -2; i <= 2; i++) line(g, [x + i * r * .4, y - r - 90, x + i * r * .4, y - r * .5], i % 2 ? "#ffffff" : d.s1, 4); cglow(g, x, y, r * 2, d.s2, .8); } g.save(); g.translate(x, y); if (t >= 108) g.scale(1, .75); drawShield(g, d, r); g.restore(); }
    if (t >= 108) { blastAt(g, e.boom, FL - 24, t - 108, d.s2, 130); for (let i = 0; i < 3; i++) ringAt(g, e.boom, FL + 2, (t - 108) * (16 - i * 4) + 20, (t - 108) * 2 + 10, i == 1 ? d.s2 : d.s1, 6); }
  }
});

// ---------- Swordsman ----------
const bladeCol = (f) => ((f.c.custom || {}).pcol || {}).blade || "#9ad8ff";
const archCol = (f) => ((f.c.custom || {}).pcol || {}).archer || "#7aff8a";
const bmake = (f, k, life, more = {}) => place(f, k, life, { st: { ...sst(f, bladeCol(f)), c1: bladeCol(f), sup: false }, ...more });
const amake = (f, k, life, more = {}) => place(f, k, life, { st: { ...sst(f, archCol(f)), c1: archCol(f), sup: false }, ...more });
const colored = (f, c) => ({ st: { ...gstyle(f), c1: c, trail: "glow" }, c });
const BLADE = {
  bwave: ["Sword wave", "Swing so hard the cut flies across the floor.", 10, 20, 120, (f) => gshot(f, "kwave", { ...colored(f, bladeCol(f)), vx: f.dir * 13, y: f.y - 74, r: 24, d: 58 })],
  bdash: ["Quick draw", "Flash past the rival with one clean cut.", 12, 24, 240, (f) => bmake(f, "kdraw", 30, { x0: f.x, step: (e, o) => { const q = e.f; if (e.t == 4) { const gap = (o.x - q.x) * e.dir; e.x0 = q.x; q.x = clamp(gap > 0 && gap < 430 ? o.x + e.dir * 80 : q.x + e.dir * 260, 28, SW - 28); e.x1 = q.x; q.inv = Math.max(q.inv, 14); q.dir = o.x >= q.x ? 1 : -1; } if (e.t == 12 && (o.x - e.x0) * e.dir > -20 && (e.x1 - o.x) * e.dir > -40 && o.y > -130) rhit(e, o, 90, { kb: 4, la: -8 }); } })],
  brise: ["Rising slash", "A leaping upward cut that launches.", 8, 24, 150, (f) => bmake(f, "krise", 26, { step: (e, o) => { e.x = e.f.x; if (e.t == 6 && inFront(e, o, -30, 150)) rhit(e, o, 82, { la: -13, kb: 2 }); } })],
  bflurry: ["Blade flurry", "A storm of fast cuts right in front of you.", 9, 30, 270, (f) => bmake(f, "kflurry", 40, { step: (e, o) => { e.x = e.f.x; if (e.t >= 6 && e.t <= 31 && e.t % 5 == 1 && inFront(e, o, -20, 170)) rhit(e, o, 18, { kb: e.t > 28 ? 8 : .5, st: 16 }); } })],
  bplunge: ["Blade eruption", "Stab the floor and swords burst up under the rival.", 16, 24, 300, (f, o) => bmake(f, "kplunge", 44, { x: o.x, step: (e, q) => { if (e.t < 14) e.x = lerp(e.x, q.x, .18); if (e.t == 22 && Math.abs(q.x - e.x) < 62 && q.y > -60) rhit(e, q, 92, { la: -11, kb: 2 }); } })],
  bguard: ["Parry stance", "Spin your blade into a guard. It cuts anyone who crowds you.", 6, 10, 480, (f) => { raise(f, { hp: 170, time: 220 }); f.ward.st = { ...hst(bladeCol(f)), ward: "none" }; bmake(f, "kparry", 220, { step: (e, o) => { if (!e.f.ward) return e.life = e.t; if (e.t % 28 == 0 && near(e, o, 86)) rhit(e, o, 20, { kb: 9 }); } }); }]
};
const loose = (f, more) => gshot(f, "garrow", { ...colored(f, archCol(f)), mark: archCol(f), vx: f.dir * 14, r: 10, ...more });
const ARCHER = {
  atriple: ["Triple shot", "Three arrows fanned at once.", 12, 20, 120, (f) => { for (const vy of [-1.8, 0, 1.8]) loose(f, { vy, d: 30 }); }],
  arain: ["Arrow rain", "A volley drops where the rival stands. Keep moving.", 16, 22, 300, (f, o) => amake(f, "krain", 74, { x: o.x, step: (e, q) => { if (e.t >= 26 && e.t <= 50 && e.t % 6 == 2 && Math.abs(q.x - e.x) < 80) rhit(e, q, 24, { kb: .6, st: 16 }); } })],
  apierce: ["Piercing shot", "A charged arrow that hits very hard.", 22, 24, 270, (f) => amake(f, "kpierce", 30, { y: f.y - 82, step: (e, o) => { e.y = e.y || -82; if (e.t == 5) { shake = 9; if (inFront(e, o, 0, 700) && Math.abs(o.y - 70 - (e.y)) < 80) rhit(e, o, 104, { kb: 14, la: -8 }); } } })],
  aflip: ["Retreat shot", "Spring back and loose two arrows.", 8, 20, 210, (f) => { f.x = clamp(f.x - f.dir * 140, 28, SW - 28); f.inv = 16; burst2(f.x + f.dir * 140, f.y - 50, archCol(f), 26); loose(f, { y: f.y - 96, d: 36, vy: .5 }); loose(f, { y: f.y - 64, d: 36 }); }]
};
for (const [set2, tag] of [[BLADE, "blade"], [ARCHER, "archer"]]) for (const id in set2) {
  const [n, t, s, r, cd, go] = set2[id];
  GADGETS[id] = set2[id];
  SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true };
  ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, [tag]: 1 };
}
// The arrows that were already in the game belong to the archer too
for (const id of ["xarrow", "farrow", "sarrow", "narrow"]) ABILITIES["g_" + id].archer = 1;

SUPERFX.cuts = (f) => { shake = 6; bmake(f, "kcuts", 124, { x0: f.x, step: (e, o) => {
  const t = e.t, q = e.f;
  if (e.v && (e.v != o || o.hp <= 0)) { e.life = Math.min(e.life, t + 6); return; }
  if (t == 18) { e.x0 = q.x; if (rhit(e, o, 20, { rk: 5, kb: 0, st: 40 }) !== true) { e.life = t + 8; return; } e.v = o; e.cx = clamp(o.x, 90, SW - 90); }
  if (!e.v) return;
  if (t > 18 && t < 100) { q.hideT = 3; q.inv = Math.max(q.inv, 3); holdAt(o, e.cx, lerp(o.y, -44, .15)); }
  if (t >= 26 && t <= 74 && (t - 26) % 6 == 0) { rhit(e, o, 22, { rk: 5, kb: 0, st: 24 }); spark2(o.x, o.y - 66, 14, "#ffffff", 8); shake = 8; }
  if (t == 82) { q.x = clamp(e.cx + e.dir * 120, 28, SW - 28); q.dir = -e.dir; }
  if (t == 100) { o.y = -30; shake = 18; burst2(o.x, o.y - 60, e.st.c1, 80); burst2(o.x, o.y - 60, "#ffffff", 60); rhit(e, o, 160, { rk: 5, kb: 9, la: -11, st: 30 }); }
} }); };
SUPERFX.arrowstorm = (f) => { shake = 4; amake(f, "kastorm", 128, { step: (e, o) => {
  const t = e.t;
  if (t < 90) e.x = o.x;
  if (t >= 34 && t <= 76 && t % 7 == 6 && Math.abs(o.x - e.x) < 90) { rhit(e, o, 24, { rk: 5, kb: .4, st: 22 }); shake = 7; }
  if (t == 100) { shake = 18; burst2(o.x, o.y - 60, e.st.c1, 80); burst2(o.x, o.y - 60, "#ffffff", 50); rhit(e, o, 160, { rk: 5, kb: 10, la: -11, st: 30 }); }
} }); };

const flyBlade = (g, x, y, a, c, len = 46) => { g.save(); g.translate(x, y); g.rotate(a); pg(g, [-3, 0, 3, 0, 3, -len + 8, 0, -len, -3, -len + 8], "#eef4ff", 1.6); pg(g, [-10, 0, 10, 0, 10, 4, -10, 4], c, 1.4); pg(g, [-2.4, 4, 2.4, 4, 2.4, 15, -2.4, 15], "#4a3020", 1.4); g.restore(); };
const cutLine = (g, x, y, a, r, c, k) => { if (k < 0 || k > 1) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= 1 - k; g.globalCompositeOperation = "lighter"; pg(g, [-r, 0, 0, -r * .11 * (1 - k) - 2, r, 0, 0, r * .11 * (1 - k) + 2], c, 0); pg(g, [-r * .8, 0, 0, -2.4, r * .8, 0, 0, 2.4], "#ffffff", 0); g.restore(); };
const shaft = (g, x, y, a, c, z = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); line(g, [-30, 0, 6, 0], "#160d14", 4.6); line(g, [-30, 0, 6, 0], "#c8955a", 2.2); pg(g, [4, -6, 18, 0, 4, 6], c, 1.4); for (const q of [-1, 1]) pg(g, [-32, 0, -24, q * 7, -18, 0], c, 1); g.restore(); };
Object.assign(GFX, {
  kdraw: (g, e) => { if (e.x1 == null) return; const y = FL + e.f.y - 72, c = e.st.c1, a = clamp(1 - (e.t - 12) / 16, 0, 1); g.save(); g.globalAlpha *= a; g.globalCompositeOperation = "lighter"; line(g, [e.x0, y, e.x1, y], c, 12 * a); line(g, [e.x0, y, e.x1, y], "#ffffff", 3); g.restore(); cutLine(g, (e.x0 + e.x1) / 2, y, -.12, Math.abs(e.x1 - e.x0) * .6, c, (e.t - 12) / 14); },
  krise: (g, e) => { const x = e.f.x + e.dir * 56, c = e.st.c1, k = e.t / e.life; for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha *= 1 - k; arcs(g, x + e.dir * i * 14, FL - 70 - e.t * (5 - i), e.dir, 66 - i * 14, c, 9 - i * 2); arcs(g, x + e.dir * i * 14, FL - 70 - e.t * (5 - i), e.dir, 66 - i * 14, "#ffffff", 2); g.restore(); } },
  kflurry: (g, e) => { if (e.t < 6 || e.t > 34) return; for (let i = 0; i < 6; i++) { const a = (e.t * 3 + i) % 6; cutLine(g, e.f.x + e.dir * (60 + (i * 23 + e.t * 17) % 70), e.f.y + FL - 40 - (i * 31 + e.t * 11) % 90, i * 1.3 + e.t, 46, e.st.c1, a / 6); } },
  kplunge: (g, e, x) => { const c = e.st.c1; g.globalAlpha *= Math.min(1, (e.life - e.t) / 10); if (e.t < 20) ringAt(g, x, FL + 2, 66 - e.t, 12, c, 3, e.t * .2, e.t * .2 + 5); const k = clamp((e.t - 18) / 5, 0, 1); if (!k) return; g.save(); g.beginPath(); g.rect(x - 200, -100, 400, FL + 104); g.clip(); for (let i = -3; i <= 3; i++) flyBlade(g, x + i * 19, FL + 70 - k * (112 - Math.abs(i) * 18), i * .14, c, 62 - Math.abs(i) * 7); g.restore(); cglow(g, x, FL - 30, 80, c, .7); },
  kparry: (g, e) => { const f = e.f, y = f.y + FL - 66, c = e.st.c1; g.globalAlpha *= Math.min(1, (e.life - e.t) / 16); for (let i = 0; i < 3; i++) { const a = e.t * .3 + i * TAU / 3; flyBlade(g, f.x + Math.cos(a) * 52, y + Math.sin(a) * 62, a + Math.PI, c, 34); ringAt(g, f.x, y, 52, 62, c, 3, a - 1.1, a); } },
  kcuts: (g, e) => {
    const c = e.st.c1, t = e.t, o = A(1 - e.side), f = A(e.side), cx = e.v ? o.x : f.x + e.dir * 150, cy = e.v ? FL + o.y - 66 : FL - 90;
    veil(g, "#02030c", .72 * Math.min(1, t / 10, Math.max(0, e.life - t) / 14));
    if (t < 20) { const x = f.x + f.dir * 30, y = f.y + FL - 70; cglow(g, x, y, 24 + t * 2, c); cutLine(g, x, y, -.5, 70, c, Math.max(0, t - 8) / 12); return; }
    if (!e.v) return;
    for (let i = 0; i < 9; i++) { const at = 26 + i * 6, a = i * 2.19 + .3; cutLine(g, cx, cy, a, 130, c, (t - at) / 13); const k = (t - at + 4) / 6; if (k > 0 && k < 1) flyBlade(g, cx + Math.cos(a) * (130 - 260 * k), cy + Math.sin(a) * (130 - 260 * k), a - Math.PI / 2, c, 40); }
    // The last cuts hang in the air, then break all at once
    if (t > 76 && t < 100) for (let i = 0; i < 9; i++) { const a = i * 2.19 + .3; line(g, [cx - Math.cos(a) * 110, cy - Math.sin(a) * 110, cx + Math.cos(a) * 110, cy + Math.sin(a) * 110], i % 2 ? c : "#ffffff", 2); }
    for (const a of [.7, -.7]) cutLine(g, cx, cy, a, 220, c, (t - 100) / 18);
    blastAt(g, cx, cy, t - 100, c, 130);
  },
  krain: (g, e, x) => {
    const c = e.st.c1, f = e.f;
    if (e.t < 14) for (let i = 0; i < 5; i++) shaft(g, f.x + f.dir * (20 + i * 6), f.y + FL - 100 - e.t * 26 - i * 9, -Math.PI / 2 + f.dir * .2, c);
    if (e.t < 40) { g.save(); g.globalAlpha *= .8; ringAt(g, x, FL + 2, 80, 14, c, 3, e.t * .2, e.t * .2 + 5); g.restore(); }
    for (let i = 0; i < 16; i++) { const k = (e.t - 18 - i * 1.9) / 9, px = x + Math.sin(i * 12.3) * 72; if (k > 0 && k < 1) shaft(g, px - (1 - k) * 60 * e.dir, lerp(-20, FL - 8, k), Math.atan2(5, e.dir), c); else if (k >= 1 && e.life - e.t > 6) shaft(g, px, FL - 8, Math.atan2(5, e.dir), c, .8); }
  },
  kpierce: (g, e) => { const f = e.f, x = f.x + e.dir * 40, y = e.y + FL, c = e.st.c1, a = clamp(1 - (e.t - 5) / 22, 0, 1); if (e.t < 5) return cglow(g, x, y, 20 + e.t * 6, c); g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= a; line(g, [x, y, x + e.dir * 760, y], c, 22 * a + 2); line(g, [x, y, x + e.dir * 760, y], "#ffffff", 7 * a + 1); g.restore(); shaft(g, x + e.dir * (e.t - 4) * 70, y, e.dir > 0 ? 0 : Math.PI, c, 2); for (let i = 0; i < 4; i++) { g.save(); g.globalAlpha *= a; ringAt(g, x + e.dir * i * 70, y, 7, 14 + e.t + i * 2, c, 2.4); g.restore(); } },
  kastorm: (g, e, x) => {
    const c = e.st.c1, t = e.t, f = A(e.side), o = A(1 - e.side), bx = f.x + f.dir * 30, by = f.y + FL - 86;
    veil(g, "#021008", .6 * Math.min(1, t / 10, Math.max(0, e.life - t) / 14));
    // One arrow goes up and splits the sky
    if (t < 24) { const k = prog(t, 8, 22); cglow(g, bx, by, 16 + t, c); if (k > 0) shaft(g, lerp(bx, x, k * .4), lerp(by, 30, k), -Math.PI / 2 + e.dir * .45, c, 1.6); }
    if (t > 20 && t < 86) { const r = 50 + Math.min(70, (t - 20) * 4); ringAt(g, x, 44, r, r * .22, c, 4); ringAt(g, x, 44, r * .7, r * .15, "#ffffff", 2, t * .15, t * .15 + 4.6); cglow(g, x, 44, r, c, .6); }
    for (let i = 0; i < 44; i++) { const k = (t - 26 - i * 1.15) / 10, px = x + Math.sin(i * 12.3) * 86; if (k > 0 && k < 1) shaft(g, px - (1 - k) * 50 * e.dir, lerp(46, FL - 8, k), Math.atan2(5, e.dir), c); else if (k >= 1 && t < 110) shaft(g, px, FL - 8, Math.atan2(5, e.dir), c, .8); }
    // Then one giant arrow
    const tx = o.x, ty = FL + o.y - 64;
    if (t >= 82 && t < 100) { const k = prog(t, 82, 92), go = prog(t, 93, 100), px = lerp(bx + e.dir * 20, tx, go), py = lerp(by, ty, go); if (!go) { cglow(g, bx, by, 30 + k * 40, c); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .2; line(g, [bx + Math.cos(a) * (90 - k * 70), by + Math.sin(a) * (90 - k * 70), bx + Math.cos(a) * (110 - k * 70), by + Math.sin(a) * (110 - k * 70)], c, 3); } } else { g.save(); g.globalCompositeOperation = "lighter"; line(g, [bx, by, px, py], c, 26); line(g, [bx, by, px, py], "#ffffff", 8); g.restore(); } shaft(g, px, py, Math.atan2(ty - by, tx - bx), c, 3.4 * Math.max(.4, k)); }
    blastAt(g, tx, ty, t - 100, c, 140); if (t >= 100) for (let i = 0; i < 3; i++) ringAt(g, tx, ty, (t - 100) * (14 - i * 3), (t - 100) * (14 - i * 3), i == 1 ? "#ffffff" : c, 4);
  }
});
