// Tentacles that grow from the back. Worn (Look, Back), carried as a weapon (Back tentacles), or sprouted for a power.
// They are drawn live behind the fighter in one place (tents), so the same limbs that drift about are the ones that strike:
// an effect hands them places to be with e.tt = [[x, y, how much], ...] in arena units.
const TSTYLES = { ooze: "Living ooze", flesh: "Flesh with bone barbs", spiked: "Spiked" };
const tentCol = (c) => { const d = c.custom || {}, L = c.look; return (d.pcol || {}).tent || (L && L.back == "tentacles" ? L.col.back : "#3a2844"); }, tentCol2 = (c) => ((c.custom || {}).pcol || {}).tent2 || "#d85a6a";
const wearsTents = (c) => { const d = c.custom || {}; return !c.beast && (c.look && c.look.back == "tentacles" || d.wp == "tentw" || !!d.wph && heavyWp(d) == "tentw"); };
// Where each limb drifts when it has nothing to do: two bends and a tip, from the root between the shoulders
const TREST = [[-30, -46, -14, -108, 30, -94], [-46, -20, -86, -66, -60, -100], [-32, 18, -62, 42, -92, 24], [-14, -54, 28, -112, 64, -72], [-40, 0, -90, -10, -88, -48], [-34, 30, -40, 64, -76, 70], [-24, -60, -40, -130, 8, -138], [-52, 10, -112, 8, -118, -30]];
const drawTent = (g, p, w, c, c2, style, seed) => {
  const N = 17, X = [], Y = [], L = [], R1 = [], top = [], [x0, y0, x1, y1, x2, y2, x3, y3] = p;
  for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; X.push(v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3); Y.push(v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3); }
  const at = (i) => { const a = Math.max(0, i - 1), b = Math.min(N, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1, z = w * ((1 - i / N) ** .75 * .86 + .14) * (1 + .1 * Math.sin(i * 1.7 - T * .16 + seed)); return [-dy / l * z, dx / l * z]; };
  for (let i = 0; i <= N; i++) { const [nx, ny] = at(i); L.push(X[i] + nx, Y[i] + ny); R1.unshift(X[i] - nx, Y[i] - ny); if (i > 0 && i < N - 1) top.push(X[i] + nx * .42, Y[i] + ny * .42); }
  const dx = X[N] - X[N - 2], dy = Y[N] - Y[N - 2], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, tip = style == "ooze" ? 13 : 9, lo = shade2(c, -.45), hi = mixHex(c, "#ffffff", .42);
  if (style == "spiked") for (let i = 2; i < N - 1; i += 2) { const [nx, ny] = at(i); for (const s of [-1, 1]) pg(g, [X[i - 1] + nx * s * .8, Y[i - 1] + ny * s * .8, X[i] + nx * s * 2.1 + ux * 3, Y[i] + ny * s * 2.1 + uy * 3, X[i + 1] + nx * s * .8, Y[i + 1] + ny * s * .8], "#e8dcc4", 1.3); }
  pg(g, [...L, X[N] + ux * tip, Y[N] + uy * tip, ...R1], c, 2.4); const mid = []; for (let i = 0; i <= N; i++) mid.push(X[i], Y[i]); pg(g, [...mid, ...R1], lo, 0); line(g, top, hi, Math.max(1.2, w * .2));
  // Suckers or wet glints along the underside
  for (let i = 2; i < N - 1; i += style == "flesh" ? 1.5 : 3) { const j = Math.round(i), [nx, ny] = at(j); dot(g, X[j] - nx * .5, Y[j] - ny * .5, Math.max(1, w * .24 * (1 - j / N * .7)), style == "ooze" ? mixHex(c, "#ffffff", .18) : c2); }
  if (style != "ooze") pg(g, [X[N] - uy * 4, Y[N] + ux * 4, X[N] + ux * 17 - uy * 1, Y[N] + uy * 17 + ux, X[N] + uy * 4, Y[N] - ux * 4], "#f0e6d0", 1.6); else for (const s of [-1, 1]) line(g, [X[N], Y[N], X[N] + ux * 7 - uy * 5 * s, Y[N] + uy * 7 + ux * 5 * s, X[N] + ux * 13 - uy * 3 * s, Y[N] + uy * 13 + ux * 3 * s], c, 2.6);
};
const tents = (g, c, p, how) => {
  const f = how.real || {}, e = f.c && magic.find((q) => q.tt && q.f == f), worn = wearsTents(c); if (!e && !worn || c.beast) return;
  const d = c.custom || {}, L = c.look || {}, b = limbsOf(c, p), rot = Math.round((f.rot || 0) / .2) * .2; if (rot) turnLimbs(b, rot, f.air); const s = b.s, z0 = (L.backz || 1) * (e && e.big ? 1.45 : 1), grow = worn ? 1 : clamp(Math.min(e.t / 8, (e.life - e.t) / 8), 0, 1), n = Math.max(e && e.n || 0, +(d.tn || 4)), K = f.c ? drawScale(f) : 1, rx = b.neck[0] - 5 * s, ry = b.neck[1] + (16 + (L.backy || 0)) * s, c1 = e && e.o1 && !worn ? e.o1 : tentCol(c), c2 = tentCol2(c), style = d.tstyle || "ooze", wind = clamp(-(f.vx || 0) * (f.dir || 1) * 2.2, -14, 14);
  if (grow <= 0) return; dot(g, rx, ry, 9 * s * grow, shade2(c1, -.3));
  for (let i = n - 1; i >= 0; i--) {
    const q = TREST[i % 8], y0 = ry + (i % 4 - 1.5) * 4 * s, w = (h, a) => Math.sin(T * .052 + i * 1.9 + h) * a, P = [rx, y0, rx + (q[0] + w(0, 4)) * s * z0, y0 + (q[1] + w(1, 5)) * s * z0, rx + (q[2] + w(2, 9) + wind) * s * z0, y0 + (q[3] + w(3, 8)) * s * z0, rx + (q[4] + w(4, 14) + wind * 1.6) * s * z0, y0 + (q[5] + w(5, 11)) * s * z0];
    const to = e && e.tt[i]; if (to && to[2]) { const k = clamp(to[2], 0, 1), tx = (to[0] - f.x) * f.dir / K, ty = (to[1] - f.y) / K, dx = tx - rx, dy = ty - y0, up = (i % 2 ? -.3 : -.55) * Math.min(150, Math.abs(dx) + 60); [P[2], P[3], P[4], P[5], P[6], P[7]] = [lerp(P[2], rx - 26 * s + dx * .1, k), lerp(P[3], y0 + up, k), lerp(P[4], rx + dx * .62, k), lerp(P[5], y0 + dy * .5 + up * .8 + w(6, 6), k), lerp(P[6], tx, k), lerp(P[7], ty, k)]; }
    if (grow < 1) for (let j = 2; j < 8; j++) P[j] = lerp(j % 2 ? y0 : rx, P[j], grow);
    drawTent(g, P, (e && e.big ? 9.6 : 7.4) * s * z0 * (.5 + .5 * grow), i % 2 ? shade2(c1, -.12) : c1, c2, style, i * 2);
  }
};
BACKS.tentacles = () => { };

// ---------- As a weapon ----------
const tentMove = (f, m) => {
  const big = m == M.H || m == M.FH || m == M.AH, up = m == M.CH, low1 = m == M.CL, air = m == M.AL || m == M.AH, third = m == M.L && f.ch == 3; if (!big && !up && !low1 && !air && m != M.L) return m;
  return { ...m, s: m.s + (big ? 3 : 1), r: m.r + (big ? 3 : 1), re: m.re + (big ? 120 : up ? 40 : 100), d: m.d * (third ? 1.5 : big ? 1.25 : 1.05), y0: air ? -40 : 0, y1: m.y1 + (up ? 60 : 24), kb: (m.kb || 4) + (big ? 5 : third ? 6 : 0), w: up || big ? "castW" : m.w, p: up ? "up" : big ? "cast" : "present", el: "" };
};
// The limbs follow the attack from its first frame, and reach for the rival themselves when they are close enough
const tentHit = (f, m, n) => {
  const big = m == M.H || m == M.FH || m == M.AH, up = m == M.CH, low1 = m == M.CL, third = m == M.L && f.ch == 3, N = +((f.c.custom || {}).tn || 4), one = f.tentI = ((f.tentI || 0) + 1) % N, life = n.s + n.a + Math.min(16, n.r);
  place(f, "tentjab", life, { tt: [], step: (e, o) => {
    if (f.st != "atk") { e.life = Math.min(e.life, e.t + 1); } const t = e.t, k = t < n.s ? t / n.s * .8 : t < n.s + n.a + 2 ? 1 : 1 - (t - n.s - n.a - 2) / 14, dx = (o.x - f.x) * f.dir, far = n.re, X = f.x + f.dir * (dx > 20 && dx < far + 30 ? dx : far), go = clamp((t - n.s + 3) / 4, 0, 1);
    for (let i = 0; i < N; i++) {
      const mine = big || up ? 1 : third ? i % 2 == one % 2 : i == one; if (!mine) { e.tt[i] = null; continue; } const off = (i - (N - 1) / 2) * 11;
      e.tt[i] = up ? [f.x + f.dir * (60 + i * 9), lerp(-4, -210 + i * 9, go) + f.y, k] : big ? [lerp(f.x + f.dir * (30 + i * 10), X + off, go), lerp(-196 + f.y, m == M.AH ? o.y - 40 : -14 - i % 2 * 26, go * go), k] : [lerp(f.x - f.dir * 30, X, go), (low1 ? -14 : m == M.AL ? o.y - 50 : f.y - 78 + (third ? off : 0)), k];
    }
    if (big && t == n.s + 1 && m != M.AH) { shake = Math.max(shake, 7); puff2(X, 0, 5, 8, 3); }
  } });
};

// ---------- Symbiote powers that use them ----------
const TENT = {
  ytflurry: ["Tentacle flurry", "Every tentacle stabs in turn, faster than they can block with their hands.", 9, 20, 240, (f) => ymake(f, "ytent", 56, { tt: [], n: 4, step: (e, o) => { const q = e.f; if (hurtNow(q)) return e.life = Math.min(e.life, e.t + 6); const dx = (o.x - q.x) * q.dir, X = q.x + q.dir * (dx > 10 && dx < 290 ? dx : 260); for (let i = 0; i < 6; i++) { const u = (e.t + i * 2.6) % 13, k = u < 4 ? u / 4 : Math.max(0, 1 - (u - 4) / 8); e.tt[i] = e.t < 48 ? [lerp(q.x - q.dir * 20, X, k), q.y - 40 - i * 17 % 80, .55 + .45 * k] : null; } if (e.t > 6 && e.t < 48 && e.t % 6 == 0) { S.proj(); if (inFront(e, o, -20, 290)) rhit(e, o, e.t == 42 ? 28 : 13, { kb: e.t == 42 ? 11 : .4, st: 20 }); } } })],
  ytslam: ["Tentacle slam", "Snatch them up and beat the floor with them, front and back.", 11, 26, 360, (f) => ymake(f, "ytent", 92, { tt: [], n: 4, step: (e, o) => { const q = e.f, t = e.t; if (e.v && (e.v != o || o.hp <= 0) || !e.v && hurtNow(q)) return e.life = Math.min(e.life, t + 6); if (!e.v) { const k = clamp(t / 8, 0, 1); for (let i = 0; i < 4; i++) e.tt[i] = [q.x + q.dir * 320 * k, q.y - 50 - i * 14, k]; if (t == 9) { if (inFront(e, o, 0, 350) && rhit(e, o, 18, { kb: 0, st: 70 }) === true) { e.v = o; e.x0 = o.x; } else e.life = 24; } return; }
    q.vx = 0; const P1 = [[10, e.x0, -10], [24, q.x + q.dir * 40, -190], [34, q.x + q.dir * 150, -2], [50, q.x, -205], [62, q.x - q.dir * 140, -2]], j = Math.max(0, P1.findIndex((v, i) => t >= v[0] && (!P1[i + 1] || t < P1[i + 1][0]))), a = P1[j], b2 = P1[j + 1]; if (b2) { const k = (t - a[0]) / (b2[0] - a[0]), u = b2[2] > -9 ? k * k : 1 - (1 - k) ** 2; holdAt(o, lerp(a[1], b2[1], u), lerp(a[2], b2[2], u)); }
    if (t == 34 || t == 62) { shake = 15; puff2(o.x, 0, 8, 9, 4); burst2(o.x, -20, e.st.c1, 50); rhit(e, o, t == 34 ? 38 : 58, { rk: 5, kb: t == 62 ? 7 : 0, la: t == 62 ? -8 : 0, st: 60 }); } for (let i = 0; i < 4; i++) e.tt[i] = t < 64 ? [o.x + (i - 1.5) * 9, o.y - 44 - i * 13, 1] : [o.x, o.y - 50, Math.max(0, 1 - (t - 64) / 12)]; } })],
  ytspear: ["Impaling spears", "The tentacles dive into the floor and burst out under the rival. Jump them.", 13, 24, 270, (f, o) => ymake(f, "ytspear", 62, { x: o.x, tt: [], n: 4, step: (e, q) => { const m = e.f, k = clamp(e.t / 8, 0, 1) * clamp((56 - e.t) / 8, 0, 1); for (let i = 0; i < 4; i++) e.tt[i] = [m.x + m.dir * (40 + i * 15), 8, k]; if (e.t < 12) e.x = lerp(e.x, q.x, .2); if (e.t < 20 && e.t % 5 == 0) shake = Math.max(shake, 3); if (e.t == 22) { shake = 13; S.proj(); if (!q.air && Math.abs(q.x - e.x) < 66) rhit(e, q, 88, { la: -12, kb: 2 }); } } })],
  ytguard: ["Tentacle cocoon", "A wall of tentacles swats shots aside and strikes anyone who swings at you.", 5, 12, 420, (f) => ymake(f, "ytent", 104, { tt: [], n: 6, step: (e, o) => { const q = e.f, k = clamp(Math.min(e.t / 7, (e.life - e.t) / 8), 0, 1); for (let i = 0; i < 6; i++) { const a = T * .13 + i * TAU / 6; e.tt[i] = [q.x + q.dir * (54 + Math.cos(a) * 17), q.y - 70 + Math.sin(a) * 58, k]; } if (e.t < 5) return; for (let i = pr.length - 1; i >= 0; i--) if (pr[i].s != e.side && !pr[i].su && Math.abs(pr[i].x - q.x) < 90 && Math.abs(pr[i].y - q.y + 66) < 96) { burst2(pr[i].x, pr[i].y, e.st.c1, 22); pr.splice(i, 1); }
    if (e.t > (e.next || 0) && o.st == "atk" && Math.abs(o.x - q.x) < 150 && o.y > -150) { e.next = e.t + 26; q.inv = Math.max(q.inv, 10); shake = 8; e.tt[0] = e.tt[1] = [o.x, o.y - 66, 1]; rhit(e, o, 44, { rk: 5, kb: 13, la: -4 }); } } })]
};
for (const id in TENT) { const [n, t, s, r, cd, go] = TENT[id]; GADGETS[id] = TENT[id]; SPELLS["g_" + id] = { n, t, s, r, cd, go, gad: true }; ABILITIES["g_" + id] = { n, t, kind: "spell", spell: "g_" + id, gad: true, symb: 1 }; }
GFX.tentjab = GFX.ytent = () => { };
GFX.ytspear = (g, e, x) => { const c = tentCol(e.f.c), c2 = tentCol2(e.f.c), sty = (e.f.c.custom || {}).tstyle || "ooze", t = e.t; if (t < 22) { cracks(g, x, 30 + t * 2, t / 22); for (let i = 0; i < 5; i++) dot(g, x + Math.sin(i * 3 + t * .5) * 34, FL + 2 - Math.abs(Math.sin(t * .7 + i)) * 7, 4, i % 2 ? "#7a6a5c" : c); return; } const a = t - 22, h = a < 5 ? a / 5 : clamp((e.life - t) / 14, 0, 1); cracks(g, x, 78, 1); debris(g, x, a, 11); for (const [dx, H, l] of [[-50, 92, -26], [48, 100, 24], [-24, 138, -12], [27, 146, 14], [0, 178, 0]]) { const w = Math.sin(t * .2 + dx) * 6; if (H * h > 6) drawTent(g, [x + dx * .7, FL + 8, x + dx, FL - H * h * .35, x + dx * .8 - l, FL - H * h * .7, x + dx + l + w, FL - H * h], 9, c, c2, sty, dx); } if (a < 13) blastAt(g, x, FL - 60, a, e.st.c1, 80); };

// Super: eight huge limbs. They catch the rival in the air, whip them from every side, then all go through at once.
SUPERFX.writhe = (f) => { place(f, "swrithe", 156, { st: { ...sst(f, tentCol2(f.c)), c1: tentCol2(f.c) }, tt: [], n: 8, big: 1, o1: tentCol(f.c), step: (e, o) => {
  const t = e.t, q = e.f; q.vx = 0; if (q.hp <= 0) { e.life = Math.min(e.life, t + 8); return; } q.inv = Math.max(q.inv, 4); q.act = (t < 24 ? VPOSE.spread : t < 118 ? VPOSE.arms : VPOSE.spread).slice(); if (e.v && (e.v != o || o.hp <= 0)) { e.v = null; e.life = Math.min(e.life, t + 16); for (let i = 0; i < 8; i++) e.tt[i] = null; return; }
  if (t < 24) { if (t % 6 == 0) shake = Math.max(shake, 4); for (let i = 0; i < 8; i++) { const a = -2.7 + i * .34; e.tt[i] = [q.x + Math.cos(a) * 190 * q.dir * -1, q.y - 80 + Math.sin(a) * 170, t / 24]; } return; }
  if (t == 28) { shake = 14; e.cx = clamp(o.x, 90, SW - 90); if (rhit(e, o, 26, { rk: 5, kb: 0, st: 80 }) !== true) { e.life = t + 18; for (let i = 0; i < 8; i++) e.tt[i] = null; return; } e.v = o; } if (!e.v) { for (let i = 0; i < 8; i++) e.tt[i] = [o.x, o.y - 60, (t - 23) / 5]; return; }
  if (t < 122) { holdAt(o, lerp(o.x, e.cx, .2), lerp(o.y, -112 + Math.sin(t * .4) * 7, .14)); for (let i = 0; i < 8; i++) { if (i < 3) { e.tt[i] = [o.x + (i - 1) * 13, o.y - 34 - i * 17, 1]; continue; } const u = (t + i * 5) % 25, k = u < 5 ? u / 5 : Math.max(0, 1 - (u - 5) / 14), a = i * 1.26 + (t / 25 | 0); e.tt[i] = [o.x + Math.cos(a) * 150 * (1 - k), o.y - 60 + Math.sin(a) * 120 * (1 - k), 1]; } if (t > 34 && t < 104 && t % 7 == 0) { rhit(e, o, 13, { rk: 5, kb: 0, st: 40 }); shake = 6; S.proj(); } if (t > 106) for (let i = 3; i < 8; i++) { const a = i * TAU / 5; e.tt[i] = [o.x + Math.cos(a) * 170, o.y - 60 + Math.sin(a) * 140, 1]; } }
  if (t >= 118 && t < 132) for (let i = 3; i < 8; i++) { const a = i * TAU / 5, k = clamp((t - 117) / 5, 0, 1); e.tt[i] = [o.x + Math.cos(a) * 170 * (1 - k * 1.25), o.y - 60 + Math.sin(a) * 140 * (1 - k * 1.25), 1]; }
  if (t == 122) { shake = 24; flash = Math.max(flash, 4); burst2(o.x, o.y - 60, "#ffffff", 90); rhit(e, o, 150, { rk: 5, kb: 13, la: -9, st: 36 }); e.done = 1; } if (t > 134) for (let i = 0; i < 8; i++) e.tt[i] = null;
} }); };
SUPERFX.writhe.len = 136;
GFX.swrithe = (g, e) => { const t = e.t, a = Math.min(1, t / 12, Math.max(0, e.life - t) / 14), o = e.v; veil(g, "#12040c", .38 * a); if (t > 26 && t < 40) blastAt(g, o ? o.x : e.f.x, FL - 90, t - 27, e.st.c1, 90); if (o && t > 104 && t < 122) ringAt(g, o.x, FL + o.y - 60, 190 - (t - 104) * 9, 160 - (t - 104) * 7, e.st.c1, 4); if (e.done) { const u = t - 122; ringAt(g, e.cx, FL - 140, u * 15, u * 12, "#ffffff", Math.max(.3, 8 - u * .4)); } };
