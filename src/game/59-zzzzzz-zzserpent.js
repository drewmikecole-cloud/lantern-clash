// Ring super: Serpent throne. Hard-light snakes pour out of the ring, coil into a mound that carries the wearer up,
// and strike from it one after another. Then the biggest of them comes over the top.
const SNK = { rise: 36, bind: 46, last: 112, big: 134, down: 156, len: 180, h: 68 };
SUPERFX.serpents = (f) => {
  const r = rstyle(f), c1 = superTint(f) || r.c1; place(f, "sserp", SNK.len, { st: { ...sst(f, c1), ...r, c1, sup: true }, x: f.x, step: (e, o) => {
    const t = e.t, q = e.f, Z = SNK; if (q.hp <= 0) { e.life = Math.min(e.life, t + 10); return; } q.vx = 0; q.x = e.x; q.inv = Math.max(q.inv, 4);
    // Up on the coils, a slow sway while they hold, and back down as they melt away
    const k = t < 8 ? 0 : t < Z.rise ? ((t - 8) / (Z.rise - 8)) ** .7 : t < Z.down ? 1 : Math.max(0, 1 - (t - Z.down) / 20) ** 1.4; e.up = k * Z.h; q.y = k ? -e.up + (k == 1 ? Math.sin(t * .1) * 2.4 : 0) : 0; q.air = false; q.vy = 0; q.act = (t < Z.rise ? VPOSE.raise : t < 100 ? FAIM : t < 128 ? VPOSE.raise : t < Z.down ? FAIM : FEASY).slice();
    if (t < Z.rise && t % 7 == 0) { shake = Math.max(shake, 5); puff2(q.x + (R() - .5) * 90, 0, 3, 7, 2); } for (let i = pr.length - 1; i >= 0; i--) if (pr[i].s != e.side && !pr[i].su && Math.abs(pr[i].x - q.x) < 90) { burst2(pr[i].x, pr[i].y, c1, 18); pr.splice(i, 1); }
    if (e.v && (e.v != o || o.hp <= 0)) { e.v = null; e.life = Math.min(e.life, t + 24); return; }
    if (t == Z.bind) { shake = 9; e.cx = clamp(o.x, 90, SW - 90); if (Math.abs(o.x - q.x) < 460 && rhit(e, o, 24, { rk: 5, kb: 0, st: 90 }) === true) e.v = o; else e.life = Z.bind + 34; } if (!e.v) return;
    if (t < Z.big) holdAt(o, lerp(o.x, e.cx, .2), lerp(o.y, -34 + Math.sin(t * .35) * 5, .16));
    if (t > 52 && t <= Z.last && (t - 53) % 9 == 0) { shake = 6; S.proj(); rhit(e, o, 13, { rk: 5, kb: 0, st: 50 }); burst2(o.x + (R() - .5) * 30, o.y - 40 - R() * 50, r.c2, 18); }
    if (t == Z.big) { shake = 26; flash = Math.max(flash, 4); burst2(o.x, o.y - 60, "#ffffff", 100); rhit(e, o, 150, { rk: 5, kb: 13, la: -10, st: 36 }); }
  } });
};
SUPERFX.serpents.len = SNK.len - 14;

// ---------- Drawing ----------
// A snake of light along a curve: scaled back, plated belly, and a viper's head. jaw: 0 shut to 1 wide open
const serpentAt = (g, p, w, st, jaw, seed, z = 1) => {
  const N = 20, X = [], Y = [], A2 = [], B2 = [], [x0, y0, x1, y1, x2, y2, x3, y3] = p, c = st.c1, hi = st.c2, lo = shade2(c, -.5), mid = shade2(c, -.18), only = st.design == "outline";
  for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, s = Math.sin(u * 7 - T * .16 + seed) * 7 * Math.sin(u * Math.PI); X.push(v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3 + s * .5); Y.push(v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3 + s); }
  const nrm = (i) => { const a = Math.max(0, i - 1), b = Math.min(N, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  for (let i = 0; i <= N; i++) { const [nx, ny] = nrm(i), q = w * (.72 + .34 * Math.sin((i / N) ** .8 * Math.PI)); A2.push(X[i] + nx * q, Y[i] + ny * q); B2.unshift(X[i] - nx * q, Y[i] - ny * q); }
  bloom(g, x3, y3, w * 4 * z, c, .55 * st.glow); pg(g, [...A2, ...B2], only ? lo : c, 2.4); if (!only) { const m = []; for (let i = 0; i <= N; i++) m.push(X[i], Y[i]); pg(g, [...m, ...B2], mid, 0); }
  for (let i = 1; i < N; i++) { const [nx, ny] = nrm(i), q = w * .5; if (i % 2) pg(g, [X[i] + nx * w * .95, Y[i] + ny * w * .95, X[i] + ny * q, Y[i] - nx * q, X[i] - nx * w * .05, Y[i] - ny * w * .05, X[i] - ny * q, Y[i] + nx * q], lo, 0); else line(g, [X[i] - nx * w * .35, Y[i] - ny * w * .35, X[i] - nx * w * .95, Y[i] - ny * w * .95], hi, 1.4); } const e = []; for (let i = 0; i <= N; i++) { const [nx, ny] = nrm(i); e.push(X[i] + nx * w * .8, Y[i] + ny * w * .8); } line(g, e, hi, Math.max(1.2, w * .18));
  // Head: flat skull, brow ridge, two jaws on a hinge
  const a = Math.atan2(y3 - Y[N - 3], x3 - X[N - 3]), s = w / 8 * z, o = jaw * .62; g.save(); g.translate(x3, y3); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); g.scale(s, s);
  g.save(); g.rotate(o); pg(g, [-9, 1, -4, 9, 10, 8.6, 25, 4, 26, 1.4, 10, 1], only ? lo : mid, 2); pg(g, [-2, 2, 22, 2.4, 10, 5.4], "#3a0a1c", 0); for (const x of [15, 21]) pg(g, [x, 2.6, x + 2.6, 2.6, x + 1.4, -3.4 * Math.max(.3, jaw)], "#ffffff", 0); g.restore();
  if (jaw > .15) { const f = Math.sin(T * .8 + seed) * 2; line(g, [6, 2, 24, 3 + f, 34, 0 + f], "#ff4a6a", 1.9); line(g, [27, 2.4 + f, 34, 6 + f], "#ff4a6a", 1.7); }
  g.save(); g.rotate(-o * .7); pg(g, [-14, -8, -8, -13, 6, -13.6, 17, -8.6, 28, -5, 30, -.6, 24, 1.6, 4, 2, -12, 4], only ? lo : c, 2.2); pg(g, [-9, -11, 5, -12, 16, -7.6, 26, -4.4, 12, -6.4, -6, -7], hi, 0); pg(g, [-13, -3, -9, 3, 5, 1.4, 1, -3], lo, 0); for (const x of [18, 24]) pg(g, [x, .6, x + 3.4, .4, x + 1.4, 9 * Math.max(.35, jaw)], "#ffffff", 0); pg(g, [5, -8.6, 13.6, -6, 11, -3.4, 5.6, -4.6], "#120a1c", 0); pg(g, [6.6, -7.4, 12, -5.8, 10, -4.4, 7, -5], "#ffffff", 0); rect(g, 9, -7, 1.3, 3, "#120a1c"); rect(g, 26, -3.6, 1.6, 1.4, lo); g.restore(); g.restore();
};
// Coils of the mound, back half or front half, each turning its own way
const coilRing = (g, x, y, rx, ry, w, st, front, spin) => { const a0 = front ? 0 : Math.PI, a1 = a0 + Math.PI, el = (r, c, q, dy = 0, u0 = a0, u1 = a1) => { g.strokeStyle = c; g.lineWidth = q; g.lineCap = "butt"; g.beginPath(); g.ellipse(x, y + dy, Math.max(.1, rx + r), Math.max(.1, ry + r * .4), 0, u0, u1); g.stroke(); }; el(0, "#0e0a18", w + 4.6); el(0, st.c1, w); el(0, shade2(st.c1, -.3), w * .5, w * .24); el(0, st.c2, w * .16, -w * .33); for (let i = 0; i < 26; i++) { const a = (i * TAU / 26 + spin) % TAU, b = (a + TAU) % TAU; if (b >= a0 && b <= a1) { const X = x + Math.cos(b) * rx, Y = y + Math.sin(b) * ry; pg(g, [X - 4, Y - w * .1, X, Y - w * .42, X + 4, Y - w * .1, X, Y + w * .24], shade2(st.c1, -.52), 0); } } };
const snakeMound = (g, e, front) => { const st = e.st, n = 5, x = e.x; if (!e.up) return; for (let i = 0; i < n; i++) { const top = FL - 4 - i * 14.4, y = Math.max(top, FL - e.up + 6); if (FL - top > e.up + 9) continue; const k = clamp((e.t - 6 - i * 4) / 9, 0, 1) * clamp((e.life - e.t) / 14, 0, 1); if (k) coilRing(g, x + Math.sin(e.t * .06 + i * 2) * 4, y, (72 - i * 9.4) * k, (19 - i * 2.4) * k, 15 * k, st, front, e.t * .03 * (i % 2 ? 1 : -1)); } };
// Where head i of the pack is: swaying above the mound, or on its way to the rival
const packHead = (e, i) => {
  const t = e.t, d = e.dir, q = e.f, back = Math.abs(i - 3) < 2, on = clamp((t - 12 - i * 3) / 14, 0, 1) * clamp((e.life - t - 4) / 16, 0, 1), rx = e.x + (i - 3) * 15, ry = FL - 8 - (3 - Math.abs(i - 3)) * 11, a = -Math.PI / 2 + (i - 3) * .47, hx = e.x + Math.cos(a) * 118 + Math.sin(t * .06 + i * 1.7) * 11, hy = FL - e.up - 58 + Math.sin(a) * 62 + Math.sin(t * .08 + i * 2.3) * 9 + Math.abs(i - 3) * 12;
  let k = 0; if (e.v && t > 46 && t < 122) { const u = (t - 47 - i * 9 + 630) % 63; k = t < 47 + i * 9 ? 0 : u < 7 ? (u / 7) ** 2 : u < 11 ? 1 : Math.max(0, 1 - (u - 11) / 13); } const o = e.v || e.f, tx = o.x - d * 12, ty = FL + o.y - 46 - (i * 29 % 48), X = lerp(rx, lerp(hx, tx, k), on), Y = lerp(FL + 10, lerp(hy, ty, k), on);
  return { k, on, back, p: [rx, ry, rx + (hx - rx) * .2 - d * 10, ry - 60 * on, lerp(hx - d * 34, tx - d * 90, k), lerp(hy - 30, ty - 60, k) + (1 - on) * 60, X, Y], face: d };
};
const pack = (g, e, front) => { for (const i of [0, 6, 1, 5, 2, 4, 3]) { const h = packHead(e, i); if (h.on <= 0 || (h.k > .02 || !h.back) != front) continue; const p = [...h.p]; if (h.k < .4) { p[4] = p[6] - h.face * 30; p[5] = p[7] - 13; } serpentAt(g, p, 7.6 * (.4 + .6 * h.on), e.st, h.k > .02 ? Math.min(1, h.k * 1.3) : .16 + .16 * Math.sin(e.t * .11 + i), i * 1.7, 1.12); } };
// The great one waits behind the throne, then goes over it
const greatOne = (g, e) => { const t = e.t; if (t > 92 && t < 164) { const o = e.v, d = e.dir, r = clamp((t - 92) / 24, 0, 1), s = clamp((t - 124) / 10, 0, 1) ** 2, out = clamp((164 - t) / 12, 0, 1); if (o || e.cx) { const tx = o ? o.x : e.cx, ty = FL + (o ? o.y : 0) - 58, up = [e.x - d * 20, FL - 222 + Math.sin(t * .1) * 6], x = lerp(lerp(e.x - d * 60, up[0], r), tx - d * 16, s), y = lerp(lerp(FL + 40, up[1], r ** .6), ty, s); g.save(); g.globalAlpha *= out; serpentAt(g, [e.x - d * 84, FL + 14, e.x - d * 178, FL - 130 * r, x - d * lerp(130, 150, s), y - lerp(26, 128, s), x, y], 23, e.st, t < 124 ? r * .8 : t < 134 ? 1 : .1, 3, 1.25); g.restore(); } } };
BACKFX.sserp = (g, e) => {
  const t = e.t, a = Math.min(1, t / 12, Math.max(0, e.life - t) / 14), c = e.st.c1; veil(g, shade2(c, -.86), .5 * a); bloom(g, e.x, FL - 60, 190, c, .5 * a); for (let i = 0; i < 3; i++) ringAt(g, e.x, FL + 3, (52 + i * 30 + t * .5 % 30) * a, (12 + i * 7) * a, i % 2 ? e.st.c2 : c, 3);
  greatOne(g, e);
  pack(g, e, false); snakeMound(g, e, false);
};
GFX.sserp = (g, e) => {
  const t = e.t, o = e.v, c = e.st.c1, d = e.dir; snakeMound(g, e, true); pack(g, e, true);
  // Past the throne the great one is in front, so its jaws close over the rival
  if (t > 124 && t < 164) { g.save(); g.beginPath(); g.rect(d > 0 ? e.x + 74 : e.x - 1074, FL - 600, 1000, 800); g.clip(); greatOne(g, e); g.restore(); }
  // Small ones run along the floor and knot themselves round the rival
  if (t > 24 && t < 48) for (let i = 0; i < 3; i++) { const k = clamp((t - 24 - i * 3) / 17, 0, 1), to = e.cx || A(1 - e.side).x, x = lerp(e.x + d * 60, to, k); if (k > 0) serpentAt(g, [x - d * 74, FL + 2 - i * 3, x - d * 50, FL - 12 - i * 3, x - d * 26, FL + 9 - i * 3, x, FL - 6 - i * 3], 4.4, e.st, .5, i * 2, 1.15); }
  if (o && t >= SNK.bind && t < SNK.big) { for (let i = 0; i < 4; i++) { const y = FL + o.y - 16 - i * 21, k = clamp((t - SNK.bind - i * 2) / 6, 0, 1); for (const fr of [false, true]) if (fr) coilRing(g, o.x + Math.sin(t * .2 + i) * 2, y, 25 * k, 6.4 * k, 9, e.st, true, t * .06 * (i % 2 ? 1 : -1)); } }
  if (t >= SNK.big && t < SNK.big + 30) { const u = t - SNK.big; ringAt(g, e.cx, FL - 80, u * 14, u * 11, "#ffffff", Math.max(.3, 8 - u * .35)); ringAt(g, e.cx, FL - 80, u * 9, u * 7, c, Math.max(.3, 6 - u * .24)); } if (t > SNK.down) for (let i = 0; i < 22; i++) { const u = (t - SNK.down) / 24, a = i * 2.4; pg(g, [e.x + Math.cos(a) * 70 - 3, FL - (i * 23 % 70) - u * 60, e.x + Math.cos(a) * 70, FL - (i * 23 % 70) - u * 60 - 5, e.x + Math.cos(a) * 70 + 3, FL - (i * 23 % 70) - u * 60, e.x + Math.cos(a) * 70, FL - (i * 23 % 70) - u * 60 + 5], i % 2 ? c : e.st.c2, 0); }
};
