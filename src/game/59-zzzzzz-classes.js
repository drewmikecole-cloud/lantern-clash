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
const shMake = (f, k, life, more = {}) => place(f, k, life, { st: sst(f, shieldDef(f).s1), d: shieldDef(f), away: "shield", ...more });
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
const boulder = (g, x, y, r, a) => stoneAt(g, x, y, r, "#8a6448", a, "#c89a6c");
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

// ---------- Shapeshifter ----------
Object.assign(BEASTS, { gorilla: "#4a4650", panther: "#2c2838", bull: "#7a3a2a" });
const paw = (g, pts, w, c) => { g.lineCap = "round"; line(g, pts, "#150d14", w + 4); line(g, pts, c, w); if (w > 6) { g.save(); g.translate(-w * .18, -w * .1); line(g, pts, shade2(c, .28), w * .26); g.restore(); } };
const MOREBEASTS = {
  gorilla: (g, c, t, q) => {
    const hi = mixHex(c, "#ffffff", .3), lo = shade2(c, -.34), step = q.run ? Math.sin(t * .34) : 0, up = q.atk, skin = mixHex(c, "#c8a890", .6);
    paw(g, [-26, -40, -34 - step * 14, -18, -30 - step * 20, -4], 17, lo); paw(g, up ? [14, -86, 46, -116, 40, -148] : [18, -76, 38 + step * 16, -44, 44 + step * 22, -8], 19, lo);
    pg(g, [-46, -38, -44, -72, -14, -100, 22, -104, 42, -86, 36, -54, 8, -36, -24, -30], c, 2.4); pg(g, [-30, -72, -8, -92, 18, -94, 30, -84, 2, -80], hi, 0); pg(g, [8, -80, 34, -76, 30, -54, 8, -48], skin, 1.4);
    paw(g, [-18, -38, -14 + step * 14, -18, -8 + step * 20, -4], 18, c); paw(g, up ? [24, -86, 66, -92, 80, -124] : [28, -78, 56 - step * 16, -46, 62 - step * 22, -8], 21, c);
    pg(g, [14, -100, 20, -126, 34, -132, 52, -122, 56, -104, 46, -90, 24, -90], c, 2.4); pg(g, [34, -116, 56, -116, 58, -98, 46, -92, 32, -98], skin, 1.6); pg(g, [30, -122, 58, -120, 58, -114, 30, -114], lo, 0);
    g.fillStyle = "#ffd83a"; g.fillRect(40, -113, 4, 3); g.fillRect(50, -113, 4, 3); g.fillStyle = "#150d14"; g.fillRect(49, -104, 3, 3); if (up) pg(g, [40, -100, 56, -100, 48, -92], "#150d14", 0);
  },
  panther: (g, c, t, q) => {
    const hi = mixHex(c, "#ffffff", .3), lo = shade2(c, -.34), step = q.run ? Math.sin(t * .4) : 0, air = q.air, w = Math.sin(t * .14) * 8;
    const leg = (x, s, col) => paw(g, [x, -36, x + (air ? (x > 0 ? 20 : -20) : s * 14), air ? -24 : -18, x + (air ? (x > 0 ? 42 : -40) : s * 24), air ? -18 : -4], 8, col);
    paw(g, [-40, -46, -66, -40 + w, -84, -52 + w, -88, -72 + w], 6, c);
    leg(-30, -step, lo); leg(22, step, lo);
    pg(g, [-46, -46, -34, -60, -8, -54, 20, -62, 40, -54, 36, -34, 10, -28, -18, -32, -38, -30], c, 2.4); pg(g, [-34, -54, -10, -50, 18, -57, 34, -52, 6, -46], hi, 0);
    leg(-22, step, c); leg(32, -step, c);
    pg(g, [28, -56, 34, -74, 42, -66, 50, -76, 56, -64, 70, -56, 68, -44, 52, -38, 34, -42], c, 2.4); pg(g, [52, -52, 70, -54, 68, -44, 52, -40], mixHex(c, "#ffffff", .25), 1.2);
    g.fillStyle = "#7aff8a"; g.fillRect(48, -61, 5, 3); g.fillStyle = "#150d14"; g.fillRect(66, -56, 5, 4); if (q.atk) { for (const x of [56, 63]) pg(g, [x, -44, x + 4, -44, x + 2, -36], "#ffffff", 0); }
  },
  bull: (g, c, t, q) => {
    const hi = mixHex(c, "#ffffff", .28), lo = shade2(c, -.34), step = q.run ? Math.sin(t * .44) : 0;
    const leg = (x, s, col) => { paw(g, [x, -42, x + s * 16, -22, x + s * 24, -6], 10, col); pg(g, [x + s * 24 - 6, -8, x + s * 24 + 8, -8, x + s * 24 + 9, 0, x + s * 24 - 7, 0], "#3a2a20", 1.4); };
    paw(g, [-48, -66, -66, -52 + Math.sin(t * .2) * 8, -68, -30], 4, c);
    leg(-32, -step, lo); leg(26, step, lo);
    pg(g, [-50, -68, -26, -82, 6, -92, 34, -86, 46, -62, 32, -40, -10, -36, -42, -40], c, 2.4); pg(g, [-32, -76, 4, -86, 28, -82, 6, -72], hi, 0);
    leg(-22, step, c); leg(34, -step, c);
    pg(g, [32, -78, 54, -80, 72, -62, 74, -44, 60, -38, 40, -48], c, 2.4); pg(g, [58, -54, 74, -52, 74, -42, 60, -38], mixHex(c, "#f0c8b0", .55), 1.4);
    for (const [s, col] of [[-1, "#cfc4a8"], [1, "#f4ecd4"]]) pg(g, [46 + s * 6, -76, 52 + s * 14, -96, 68 + s * 8, -92, 58 + s * 10, -88, 56 + s * 6, -74], col, 1.6);
    g.fillStyle = "#ff3a2a"; g.fillRect(56, -68, 5, 3); g.fillStyle = "#150d14"; g.fillRect(70, -48, 3, 3);
  }
};
const GORILLA = { beast: "gorilla", time: 540, dmg: 1.3, def: .75, spd: .9, size: 1.1 }, PANTHER = { beast: "panther", time: 540, dmg: 1.12, spd: 1.55 };
const spirit = (f, k, life, kind, more = {}) => place(f, k, life, { st: sst(f, beastColor(f, kind)), ...more });
Object.assign(ABILITIES, {
  gorillaform: { n: "Gorilla form", t: "Turn into a gorilla: heavy hands and a thick hide. Press again to change back.", kind: "beast", form: GORILLA },
  pantherform: { n: "Panther form", t: "Turn into a very fast panther. Press again to change back.", kind: "beast", form: PANTHER },
  bullrush: { n: "Bull rush", t: "A spirit bull thunders through and tosses the rival. Jump over it.", kind: "beastfx", s: 14, r: 28, go: (f) => spirit(f, "kbull", 50, "bull", { x: f.x - f.dir * 60, step: (e, o) => { e.x += e.dir * 15; if (e.t % 3 == 0) spark2(e.x - e.dir * 50, 0, 4, "#d8c8a8", 3); if (!e.hit && Math.abs(o.x - e.x) < 62 && o.y > -90) e.hit = rhit(e, o, 90, { la: -12, kb: 9 }); } }) },
  pounce: { n: "Panther pounce", t: "A spirit panther leaps onto the rival.", kind: "beastfx", s: 9, r: 24, go: (f) => { const o = A(1 - f.side); spirit(f, "kpounce", 34, "panther", { x0: f.x, x1: clamp((o.x - f.x) * f.dir > 0 ? o.x : f.x + f.dir * 260, 30, SW - 30), step: (e, q) => { if (e.t == 20 && Math.abs(q.x - e.x1) < 80 && q.y > -110) rhit(e, q, 78, { kb: 6, st: 28 }); } }); } },
  gsmash: { n: "Gorilla pound", t: "A spirit gorilla pounds the floor in front of you.", kind: "beastfx", s: 12, r: 30, go: (f) => spirit(f, "kpound", 40, "gorilla", { x: clamp(f.x + f.dir * 90, 40, SW - 40), step: (e, o) => { if (e.t == 14 || e.t == 26) { shake = 11; if (!o.air && Math.abs(o.x - e.x) < 175) rhit(e, o, 46, { kb: e.t == 26 ? 6 : 1, st: 24 }); } } }) }
});
for (const id of ["hawkform", "bearform", "wolfform", "gorillaform", "pantherform", "bearswipe", "bearcharge", "bullrush", "pounce", "gsmash"]) ABILITIES[id].shifter = 1;

const HERD = ["bull", "wolf", "bear", "panther", "gorilla", "bull"];
SUPERFX.stampede = (f) => { shake = 8; place(f, "kherd", 120, { st: sst(f, "#ffd86a"), x0: f.dir > 0 ? -90 : SW + 90, got: [], step: (e, o) => {
  if (e.t < 100) shake = Math.max(shake, 4);
  HERD.forEach((k, i) => { const x = e.x0 + e.dir * (e.t * 14 - i * 120); if (!e.got[i] && Math.abs(o.x - x) < 56) { e.got[i] = 1; const last = i == HERD.length - 1; rhit(e, o, last ? 130 : 38, { rk: 5, st: 34, kb: last ? 9 : .3, ...(last ? { la: -11 } : {}) }); shake = 10; burst2(o.x, o.y - 60, "#ffffff", 30); } });
} }); };

// ---------- Brute ----------
const rageCol = (f) => ((f.c.custom || {}).pcol || {}).brute || "#5aa84a";
const rageForm = (f) => { const c = f.base || f.c; return { time: 600, size: 1.42, zoom: 1.42, dmg: 1.35, def: .65, spd: 1.05, glow: rageCol(f), look: c.look && { build: "heavy", col: { ...c.look.col, skin: rageCol(f) } } }; };
const rage = (f) => { transform(f, rageForm(f)); shake = 10; burst2(f.x, f.y - 70, rageCol(f), 50); };
const umake = (f, k, life, more = {}) => place(f, k, life, { st: { ...sst(f, rageCol(f)), c1: rageCol(f), sup: false }, ...more });
const quake = (e, o, x, t0, d, speed = 12) => { if (e.t > t0 && !e.hit && !o.air && Math.abs(Math.abs(o.x - x) - (e.t - t0) * speed) < 36) e.hit = rhit(e, o, d, { la: -10 }); };
const BRUTE = {
  mrage: ["Rage", "Swell up huge: hit harder and shrug off damage for a while.", 14, 12, 720, (f) => { rage(f); umake(f, "krage", 36, { step: () => {} }); }],
  msmash: ["Ground smash", "Both fists into the floor. Jump the shockwave.", 16, 26, 210, (f) => umake(f, "ksmash", 36, { x: f.x + f.dir * 40, step: (e, o) => { if (e.t == 2) shake = 14; quake(e, o, e.x, 1, 82); } })],
  mclap: ["Thunder clap", "Clap so hard the air blows the rival back.", 14, 24, 240, (f) => umake(f, "kclap", 30, { step: (e, o) => { if (e.t == 6) { shake = 11; if (inFront(e, o, -20, 330)) rhit(e, o, 62, { kb: 15, st: 30 }); } } })],
  mleap: ["Leap slam", "Jump high and come down on top of them.", 6, 40, 300, (f, o) => umake(f, "kleap", 62, { x0: f.x, x1: clamp(o.x - f.dir * 40, 28, SW - 28), step: (e, q) => {
    const m = e.f;
    if (e.t <= 28) { if (m.st == "hit" || m.st == "fall" || m.st == "down") { e.life = e.t; return; } const k = e.t / 28; m.x = lerp(e.x0, e.x1, k); m.y = Math.min(0, -Math.sin(Math.PI * k) * 150); m.air = e.t < 28; m.vx = m.vy = 0; if (e.t == 28) { e.x = m.x + e.dir * 30; shake = 14; burst2(e.x, -6, "#d8c8a8", 60); } }
    else quake(e, q, e.x, 28, 88);
  } })],
  mboulder: ["Boulder throw", "Rip up a boulder and hurl it.", 20, 24, 240, (f, o) => gshot(f, "mrock", { x: f.x + f.dir * 30, y: f.y - 130, vx: f.dir * 11, vy: clamp((o.y - f.y + 60) / Math.max(10, Math.abs(o.x - f.x) / 11), -4, 7), r: 30, d: 90 })],
  mcharge: ["Wrecking charge", "Lower your shoulder and run them over.", 10, 30, 210, (f) => umake(f, "kcharge", 28, { step: (e, o) => { const q = e.f; if (q.st == "hit" || q.st == "fall" || q.st == "down") { e.life = e.t; return; } if (!e.hit) { q.x = clamp(q.x + e.dir * 13, 28, SW - 28); if (e.t % 3 == 0) spark2(q.x - e.dir * 30, 0, 4, "#d8c8a8", 3); if (Math.abs(o.x - q.x) < 76 && o.y > -110) { e.hit = rhit(e, o, 80, { kb: 14, la: -8 }); shake = 12; } } } })],
  mgrab: ["Grab and slam", "Seize a close rival, swing them over and slam them.", 10, 34, 330, (f) => umake(f, "kgrab", 46, { step: (e, o) => {
    const q = e.f; if (e.v && (e.v != o || o.hp <= 0)) { e.life = e.t; return; }
    if (e.t == 3) { if (inFront(e, o, -20, 120) && rhit(e, o, 18, { kb: 0, st: 40 }) === true) e.v = o; else { e.life = 8; return; } }
    if (!e.v) return;
    if (e.t < 16) holdAt(o, q.x + e.dir * lerp(70, 0, (e.t - 3) / 13), lerp(o.y, -150, .25));
    else if (e.t < 28) { const k = (e.t - 16) / 12; holdAt(o, q.x - e.dir * 100 * Math.sin(k * Math.PI / 2), -150 * Math.cos(k * Math.PI / 2)); }
    else if (e.t == 28) { o.y = -2; shake = 14; e.x = o.x; burst2(o.x, -6, "#d8c8a8", 50); rhit(e, o, 84, { kb: 4, la: -8 }); }
  } })]
};
for (const [set2, tag] of [[BRUTE, "brute"]]) for (const id in set2) {
  const [n, t, s, r, cd, go] = set2[id];
  GADGETS[id] = set2[id];
  SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true };
  ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, [tag]: 1 };
}

SUPERFX.rampage = (f) => { rage(f); place(f, "kramp", 140, { st: { ...sst(f, rageCol(f)), c1: rageCol(f) }, hits: [], step: (e, o) => {
  const t = e.t, q = e.f;
  if (e.v && (e.v != o || o.hp <= 0)) { e.life = Math.min(e.life, t + 6); return; }
  if (t > 6 && t < 24) q.x = clamp(lerp(q.x, o.x - e.dir * 74, .25), 28, SW - 28);
  if (t == 24) { if (Math.abs(o.x - q.x) > 130 || rhit(e, o, 20, { rk: 5, kb: 0, st: 40 }) !== true) { e.life = t + 8; return; } e.v = o; q.x = clamp(q.x, 150, SW - 150); }
  if (!e.v && t > 8 && t < 24) strike(q, [.4, 1.2, 1.7, 1.35, 1.6, .7, -.3, -.6, -.95]);
  if (e.v && t > 112) strike(q, [.55, 1.9, 1.7, 2, 1.8, .8, -.2, -.7, -1.05], .4);
  if (!e.v || t <= 24 || t > 112) return;
  q.vx = 0;
  // Gripped in both fists: up overhead, then down on one side, then back over to the other. The rival goes where the hands go.
  const i = Math.floor((t - 24) / 18), k = (t - 24 - i * 18) / 18, side = i % 2 ? -1 : 1, grip = (a, lean, sink = 0) => { strike(q, [lean, a, a - .06, a + .1, a + .02, .62 + sink * .5, -.1 - sink * .75, -.55 - sink * .2, -.7 - sink * .75], .72); const n = handOf2(q, 0), m = handOf2(q, 1); holdAt(o, (n[0] + m[0]) / 2, (n[1] + m[1]) / 2 + 30); };
  if (i < 4) {
    const from = i ? -side : .7, a = k < .55 ? lerp(from * Math.PI / 2, 0, k / .55) : lerp(0, side * Math.PI / 2, ((k - .55) / .45) ** 2);
    q.dir = a * e.dir >= 0 ? e.dir : -e.dir; const w = Math.abs(a) / (Math.PI / 2); grip(lerp(3.05, 1.02, w), lerp(-.14, .62, w), w);
  }
  if (t > 24 && (t - 24) % 18 == 0 && i <= 4 && i > 0) { o.y = -2; e.hits.push([o.x, t]); shake = 15; burst2(o.x, -6, "#d8c8a8", 50); rhit(e, o, 26, { rk: 5, kb: 0, st: 30 }); }
  // Last one: swing them round low and hurl them
  if (t > 96 && t <= 112) { q.dir = e.dir; const w = (t - 96) / 16; grip(lerp(-.9, 2.3, w * w), lerp(-.3, .5, w)); }
  if (t == 112) { shake = 20; e.hits.push([o.x, t]); burst2(o.x, o.y - 60, e.st.c1, 80); rhit(e, o, 120, { rk: 5, kb: 12, la: -6, st: 30 }); }
} }); };

const cracks = (g, x, len, a) => { g.save(); g.globalAlpha *= a; for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, l = len * (.4 + i * .08); line(g, [x, FL + 3, x + s * l * .5, FL + 2 + (i % 3) * 5, x + s * l, FL + 1 + (i % 4) * 4], "#160d14", 4); } g.restore(); };
const debris = (g, x, age, n = 10) => { if (age < 0 || age > 24) return; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; boulder(g, x + s * (10 + i * 7 + age * (2 + i % 3)), FL - age * (7 - i % 4) + age * age * .3, 4 + i % 3 * 2, age * .3 + i); } };
const slamFx = (g, x, age, c, big = 1) => { if (age < 0 || age > 30) return; cracks(g, x, 70 * big * Math.min(1, age / 4), 1 - age / 30); debris(g, x, age, 8 * big); ringAt(g, x, FL + 2, 20 + age * 8 * big, 6 + age, c, 5 * (1 - age / 30) + 1); blastAt(g, x, FL - 14, age, "#fff0d0", 46 * big); };
Object.assign(GFX, {
  kbull: (g, e, x) => ghostBeast(g, e, "bull", x, FL, 1.25, { run: true }),
  kpounce: (g, e) => { const k = clamp(e.t / 20, 0, 1), x = lerp(e.x0, e.x1, k); ghostBeast(g, e, "panther", x, FL - Math.sin(Math.PI * k) * 110, 1.2, { air: k < 1, atk: true }); if (e.t >= 20) for (let i = 0; i < 3; i++) cutLine(g, e.x1, FL - 70 + (i - 1) * 16, .8, 60, "#ffffff", (e.t - 20) / 12); },
  kpound: (g, e, x) => { ghostBeast(g, e, "gorilla", x - e.dir * 30, FL - (e.t % 12 < 6 ? 6 : 0), 1.25, { atk: e.t % 12 < 7 }); for (const at of [14, 26]) slamFx(g, x + e.dir * 20, e.t - at, e.st.c1); },
  kherd: (g, e) => {
    veil(g, "#1a0c02", .3 * Math.min(1, e.t / 8, Math.max(0, e.life - e.t) / 14));
    HERD.forEach((k, i) => { const x = e.x0 + e.dir * (e.t * 14 - i * 120); if (x < -130 || x > SW + 130) return; const c = beastColor(e.f, k); g.save(); g.translate(x, FL - Math.abs(Math.sin(e.t * .4 + i)) * 10); g.scale(e.dir * 1.3, 1.3); bloom(g, 0, -55, 80, "#ffd86a", .3); beastDraw(g, k, c, e.t + i * 5, { run: true }); g.restore(); for (let j = 0; j < 4; j++) orb3(g, x - e.dir * (70 + j * 22), FL - 4 - ((e.t * 3 + j * 9) % 24), 9 - j, "#a89478"); });
  },
  krage: (g, e) => { const f = e.f, c = e.st.c1; for (let i = 0; i < 3; i++) { const r = (e.t * 6 + i * 36) % 110; g.save(); g.globalAlpha *= 1 - r / 110; ringAt(g, f.x, f.y + FL - 70, r, r * 1.2, c, 4); g.restore(); } cglow(g, f.x, f.y + FL - 70, 110, c, 1 - e.t / e.life); cracks(g, f.x, 80, 1 - e.t / e.life); },
  ksmash: (g, e, x) => { slamFx(g, x, e.t - 1, e.st.c1, 1.6); const r = (e.t - 1) * 12; if (r < 340) for (const s of [-1, 1]) pg(g, [x + s * r - 14, FL, x + s * r, FL - 46 * (1 - r / 400), x + s * r + 14, FL], "#a8784a", 2); },
  kclap: (g, e) => { const f = e.f, x = f.x + e.dir * 40, y = f.y + FL - 80, c = e.st.c1; blastAt(g, x, y, e.t - 4, "#ffffff", 70); for (let i = 0; i < 4; i++) { const d = (e.t - 5 - i * 2) * 20; if (d > 0 && d < 340) { g.save(); g.globalAlpha *= 1 - d / 360; arcs(g, x + e.dir * d, y, e.dir, 34 + d * .25, "#ffffff", 9); arcs(g, x + e.dir * d, y, e.dir, 34 + d * .25, c, 3); g.restore(); } } },
  kleap: (g, e, x) => { if (e.t < 28) { const m = e.f; for (let i = 0; i < 4; i++) line(g, [m.x - 24 + i * 16, m.y + FL - 120 - i % 2 * 20, m.x - 24 + i * 16, m.y + FL - 160 - i % 2 * 20], "#ffffff", 3); ringAt(g, e.x1, FL + 2, 60 - e.t, 10, e.st.c1, 3); } else slamFx(g, e.x, e.t - 28, e.st.c1, 1.5); },
  kcharge: (g, e) => { const f = e.f, c = e.st.c1; for (let i = 0; i < 7; i++) line(g, [f.x - e.dir * (20 + i % 3 * 12), f.y + FL - 120 + i * 17, f.x - e.dir * (80 + i % 4 * 22), f.y + FL - 120 + i * 17], i % 2 ? c : "#ffffff", 3); cglow(g, f.x + e.dir * 40, f.y + FL - 76, 50, c, .8); },
  kgrab: (g, e) => { if (e.t >= 28 && e.v) slamFx(g, e.x, e.t - 28, e.st.c1, 1.4); },
  kramp: (g, e) => { const c = e.st.c1, f = e.f, t = e.t; veil(g, "#061004", .2 * Math.min(1, t / 8, Math.max(0, e.life - t) / 14)); cglow(g, f.x, f.y + FL - 70, 120, c, .45); for (const [x, at] of e.hits) if (at < 112) slamFx(g, x, t - at, c, 1.4); else blastAt(g, x, FL - 150, t - at, c, 140); if (e.v && t > 24 && t < 113) { const h = [0, 1].map((n) => handOf2(f, n)), x = (h[0][0] + h[1][0]) / 2, y = (h[0][1] + h[1][1]) / 2 + FL; (e.arc ||= []).push([x, y]); if (e.arc.length > 7) e.arc.shift(); const n = e.arc.length; for (const [w, v] of [[13, c], [5, "#ffffff"]]) { const up = [], dn = []; e.arc.forEach(([X, Y], i) => { const z = w * i / n; up.push(X, Y - z); dn.unshift(X, Y + z); }); g.save(); g.globalAlpha *= .5; if (n > 2) pg(g, [...up, ...dn], v, 0); g.restore(); } } },
});

// ---------- Speedster ----------
const speedCol = (f) => ((f.c.custom || {}).pcol || {}).speed || "#ffd83a";
const vmake = (f, k, life, more = {}) => place(f, k, life, { st: { ...sst(f, speedCol(f)), c1: speedCol(f), sup: false }, ...more });
const knocked = (f) => f.st == "hit" || f.st == "fall" || f.st == "down";
const zig = (g, x0, y0, x1, y1, c, seed, w = 3) => { const pts = [x0, y0]; for (let i = 1; i < 6; i++) { const k = i / 6, j = Math.sin(seed * 7.3 + i * 4.1) * 13; pts.push(lerp(x0, x1, k) + j * .5, lerp(y0, y1, k) + j); } pts.push(x1, y1); line(g, pts, c, w + 3); line(g, pts, "#ffffff", w * .5); };
const streaks = (g, f, dir, c, len = 110) => { for (let i = 0; i < 6; i++) { const y = f.y + FL - 26 - i * 20, x = f.x - dir * (18 + (i * 29) % 30); line(g, [x, y, x - dir * len * (.5 + (i % 3) * .25), y], i % 2 ? c : "#ffffff", 3 - (i % 2)); } };
// Runs the caster along the floor, leaving afterimages; stops if they are hit
const run = (e, q, speed) => { if (knocked(q)) { e.life = e.t; return false; } q.x = clamp(q.x + e.dir * speed, 28, SW - 28); if (e.t % 2 == 0) ghost(q, .7); return true; };
const SPEED = {
  vboost: ["Overdrive", "Move far faster for a while, trailing afterimages.", 6, 8, 600, (f) => { transform(f, { time: 540, spd: 1.75, glow: speedCol(f) }); vmake(f, "kboost", 540, { step: (e) => { const q = e.f; if (!q.base) { e.life = e.t; return; } if (Math.abs(q.vx) > 1 && e.t % 3 == 0) ghost(q, .6); } }); }],
  vrush: ["Blur strike", "Run straight through the rival faster than they can see.", 7, 22, 180, (f) => vmake(f, "krush", 18, { step: (e, o) => { if (run(e, e.f, 30) && !e.hit && Math.abs(o.x - e.f.x) < 60 && o.y > -110) e.hit = rhit(e, o, 74, { kb: 2, la: -9 }); } })],
  vflurry: ["Hundred fists", "A burst of punches too quick to count.", 6, 36, 240, (f) => vmake(f, "kfists", 34, { step: (e, o) => { if (knocked(e.f)) { e.life = e.t; return; } if (e.t % 4 == 2 && inFront(e, o, -20, 118)) rhit(e, o, e.t > 30 ? 30 : 11, { kb: e.t > 30 ? 11 : .6, st: 20 }); } })],
  vbolt: ["Charged throw", "Build up a charge on the run and hurl it as lightning.", 14, 18, 150, (f) => vmake(f, "kbolt", 50, { x: f.x + f.dir * 40, step: (e, o) => { e.x += e.dir * 19; if (!e.hit && Math.abs(o.x - e.x) < 44 && o.y > -130) e.hit = rhit(e, o, 68, { kb: 6, st: 34 }); } })],
  vtwister: ["Twister", "Circle so fast you raise a whirlwind that lifts the rival.", 14, 26, 270, (f, o) => vmake(f, "ktwist", 70, { x: clamp(f.x + f.dir * 80, 40, SW - 40), step: (e, q) => { e.x = clamp(e.x + e.dir * 4.5, 40, SW - 40); if (e.t % 9 == 0 && Math.abs(q.x - e.x) < 62 && q.y > -200) rhit(e, q, 19, { kb: 0, st: 24, la: -6 }); } })],
  vphase: ["Phase", "Vibrate so attacks pass through you, then reappear behind them.", 5, 10, 300, (f) => vmake(f, "kphase", 40, { step: (e, o) => { const q = e.f; if (e.t < 30) q.inv = Math.max(q.inv, 2); if (e.t % 3 == 0) ghost(q, .8); if (e.t == 16) { const s = Math.sign(o.x - q.x) || q.dir; q.x = clamp(o.x + s * 90, 28, SW - 28); q.dir = -s; burst2(q.x, q.y - 70, e.st.c1, 30); } } })],
  vshock: ["Sonic clap", "Stop dead and let the shockwave hit everything close.", 10, 22, 210, (f) => vmake(f, "ksonic", 30, { step: (e, o) => { if (e.t == 4) { shake = 10; if (Math.abs(o.x - e.f.x) < 210) rhit(e, o, 58, { kb: 14, st: 30 }); } } })],
  vfreeze: ["Stolen second", "So fast the rival seems frozen. A short, long stun.", 8, 12, 600, (f) => vmake(f, "kstill", 60, { step: (e, o) => { if (e.t == 3 && rhit(e, o, 8, { kb: 0, st: 84 }) === true) e.v = o; if (e.v) o.vx = 0; else if (e.t > 8) e.life = e.t; } })]
};
for (const id in SPEED) {
  const [n, t, s, r, cd, go] = SPEED[id];
  GADGETS[id] = SPEED[id];
  SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true };
  ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, speed: 1 };
}

// Lap after lap through a helpless rival, then one last charge from across the stage
SUPERFX.blitz = (f) => { shake = 8; place(f, "kblitz", 130, { st: { ...sst(f, speedCol(f)), c1: speedCol(f) }, way: 1, step: (e, o) => {
  const t = e.t, q = e.f;
  if (e.v && (e.v != o || o.hp <= 0)) { e.life = Math.min(e.life, t + 6); return; }
  if (t == 8) { if (rhit(e, o, 16, { rk: 5, kb: 0, st: 40 }) !== true) { e.life = t + 6; return; } e.v = o; o.x = clamp(o.x, 170, SW - 170); e.cx = o.x; }
  if (!e.v || t <= 8) return;
  if (t <= 112) q.vx = 0;
  if (t < 90) {
    holdAt(o, e.cx, -Math.min(70, (t - 8) * 3));
    const lap = Math.floor((t - 8) / 11), k = ((t - 8) % 11) / 10, s = lap % 2 ? -1 : 1;
    q.x = clamp(e.cx + s * lerp(-170, 170, k), 28, SW - 28); q.dir = s; q.y = lap % 3 == 2 ? -Math.sin(k * Math.PI) * 90 : 0; ghost(q, .8);
    if ((t - 8) % 11 == 5) { shake = 7; burst2(o.x, o.y - 60, e.st.c1, 30); rhit(e, o, 22, { rk: 5, kb: 0, st: 30 }); o.x = e.cx; }
  } else if (t < 104) { holdAt(o, e.cx, -40); q.y = 0; q.x = clamp(e.cx - e.dir * 200, 28, SW - 28); q.dir = e.dir; }
  else if (t <= 112) { q.x = clamp(lerp(e.cx - e.dir * 200, e.cx - e.dir * 30, (t - 104) / 8), 28, SW - 28); ghost(q, .9); if (t == 112) { shake = 20; burst2(o.x, o.y - 60, "#ffffff", 90); rhit(e, o, 130, { rk: 5, kb: 14, la: -9, st: 30 }); } else holdAt(o, e.cx, -40); }
} }); };

Object.assign(GFX, {
  kboost: (g, e) => { const f = e.f; if (!f.base) return; for (let i = 0; i < 2; i++) { const s = e.t * 3 + i * 41; zig(g, f.x + Math.sin(s) * 30, f.y + FL - 10 - (s % 120), f.x + Math.cos(s) * 26, f.y + FL - 40 - (s % 100), e.st.c1, s, 2); } if (Math.abs(f.vx) > 1) streaks(g, f, Math.sign(f.vx), e.st.c1, 80); },
  krush: (g, e) => { const f = e.f; streaks(g, f, e.dir, e.st.c1, 170); zig(g, f.x - e.dir * 190, f.y + FL - 70, f.x, f.y + FL - 70, e.st.c1, e.t, 4); },
  kfists: (g, e) => { const f = e.f, c = e.st.c1; for (let i = 0; i < 5; i++) { const s = e.t * 2.7 + i * 2.3, x = f.x + e.dir * (46 + (Math.sin(s) + 1) * 30), y = f.y + FL - 72 + Math.cos(s * 1.7) * 30; line(g, [x - e.dir * 30, y, x, y], c, 5); orb3(g, x, y, 8, f.c.skin || "#d89a70"); line(g, [x + e.dir * 9, y - 8, x + e.dir * 15, y, x + e.dir * 9, y + 8], "#ffffff", 2); } },
  kbolt: (g, e, x) => { const y = FL - 74; zig(g, x - e.dir * 110, y, x, y, e.st.c1, e.t, 5); cglow(g, x, y, 40, e.st.c1, .9); orb3(g, x, y, 9, "#ffffff"); for (let i = 0; i < 3; i++) zig(g, x, y, x + Math.cos(e.t + i * 2) * 28, y + Math.sin(e.t + i * 2) * 28, e.st.c1, e.t + i, 2); },
  ktwist: (g, e, x) => { const c = e.st.c1, a = Math.min(1, e.t / 8, (e.life - e.t) / 10); g.save(); g.globalAlpha *= a; for (let i = 0; i < 11; i++) { const y = FL - 4 - i * 17, r = 16 + i * 4.4, o = Math.sin(e.t * .5 + i) * 7; g.strokeStyle = i % 3 == 0 ? "#ffffff" : i % 2 ? c : "#d8d0c0"; g.lineWidth = 4; g.beginPath(); g.ellipse(x + o, y, r, r * .24, 0, e.t * .6 + i, e.t * .6 + i + 4.6); g.stroke(); } g.restore(); },
  kphase: (g, e) => { const f = e.f; for (let i = 0; i < 4; i++) { const x = f.x + Math.sin(e.t * 2.1 + i * 1.7) * 26; line(g, [x, f.y + FL - 6, x, f.y + FL - 130], i % 2 ? e.st.c1 : "#ffffff", 2); } },
  ksonic: (g, e) => { const f = e.f, y = f.y + FL - 70; for (let i = 0; i < 3; i++) { const r = (e.t - 3 - i * 4) * 17; if (r > 0 && r < 240) { g.save(); g.globalAlpha *= 1 - r / 250; ringAt(g, f.x, y, r, r * .6, i % 2 ? e.st.c1 : "#ffffff", 6); g.restore(); } } blastAt(g, f.x, y, e.t - 3, "#ffffff", 60); },
  kstill: (g, e) => { if (!e.v) return; veil(g, "#0a1430", .28 * Math.min(1, e.t / 5, (e.life - e.t) / 8)); const x = e.v.x, y = e.v.y + FL - 160, c = e.st.c1; ringAt(g, x, y, 22, 22, c, 4); line(g, [x, y, x, y - 15], "#ffffff", 3); line(g, [x, y, x + Math.cos(e.t * .03) * 11, y + Math.sin(e.t * .03) * 11], "#ffffff", 3); },
  kblitz: (g, e) => { const f = e.f, c = e.st.c1, t = e.t; veil(g, "#120c02", .3 * Math.min(1, t / 8, Math.max(0, e.life - t) / 14)); if (!e.v) return; if (t < 90) { streaks(g, f, f.dir, c, 190); for (let i = 0; i < 4; i++) { const a = t * .4 + i * 1.57; zig(g, e.cx + Math.cos(a) * 130, FL - 70 + Math.sin(a) * 70, e.cx + Math.cos(a + 1.3) * 130, FL - 70 + Math.sin(a + 1.3) * 70, c, t + i, 3); } } else if (t < 104) { cglow(g, f.x, f.y + FL - 70, 30 + (t - 90) * 6, c, .9); for (let i = 0; i < 5; i++) zig(g, f.x, f.y + FL - 70, f.x + Math.cos(i * 1.26 + t) * 60, f.y + FL - 70 + Math.sin(i * 1.26 + t) * 60, c, t + i, 3); } else if (t <= 118) { streaks(g, f, e.dir, c, 260); zig(g, f.x - e.dir * 220, FL - 74, f.x, FL - 74, c, t, 6); } blastAt(g, e.cx, FL - 100, t - 112, c, 170); }
});
