// Super: Phoenix burst. Fire gathers into a great bird around the fighter, who throws both arms wide and sends a wall of
// flame out to both ends of the arena. The fighter stays whole at the heart of it and settles back down.
const PHX = { rise: 34, end: 104, len: 136 }, PHXC = "#ff6a1a";
const GATHER = [.5, .9, 2.7, .75, 2.6, 1.35, -.5, .7, -1.3], SPREAD = [-.16, -2.1, -2.3, 2.1, 2.3, .42, .02, -.4, -.6], SETTLE = [.06, -.6, -.4, .5, .7, .3, .05, -.3, -.35];
SUPERFX.phoenix = (f) => { place(f, "phoenix", PHX.len, { st: { ...sst(f, PHXC), c1: superTint(f) || PHXC }, x: f.x, step: (e, o) => {
  const t = e.t, q = e.f; if (q.hp <= 0) { e.life = Math.min(e.life, t + 10); return; } q.vx = 0; q.inv = Math.max(q.inv, 4); e.x = q.x;
  // Lift, hang in the air, float back to the floor
  const h = t < PHX.rise ? (t / PHX.rise) ** 2 : t < PHX.end ? 1 : Math.max(0, 1 - (t - PHX.end) / 22) ** 1.5; q.y = h ? -34 * h - (h == 1 ? Math.sin((t - PHX.rise) * .16) * 4 : 0) : 0; q.air = false; q.vy = 0; q.act = t < PHX.rise ? GATHER : t < PHX.end + 6 ? SPREAD : t < PHX.len - 8 ? SETTLE : null; q.actV = t < PHX.rise ? 0 : Math.sin(t * .6) * 9;
  if (t < PHX.rise) { shake = Math.max(shake, t / 9 | 0); return; } const b = t - PHX.rise; if (!b) { shake = 22; flash = Math.max(flash, 4); } else if (t < PHX.end) shake = Math.max(shake, 4);
  for (let i = pr.length - 1; i >= 0; i--) if (pr[i].s != e.side && Math.abs(pr[i].x - q.x) < b * 17 && t < PHX.end) { burst2(pr[i].x, pr[i].y, e.st.c1, 14); pr.splice(i, 1); }
  // The front reaches them when it reaches them. There is nowhere in the arena it does not go.
  if (!e.met && t < PHX.end && b * 17 >= Math.abs(o.x - q.x)) { e.met = t; e.got = rhit(e, o, 62, { rk: 5, kb: 5, st: 44, el: "fire" }) === true; e.side2 = Math.sign(o.x - q.x) || q.dir; }
  if (e.met && e.got && o.hp > 0) { const u = t - e.met; if (t < PHX.end - 6) { holdAt(o, o.x + e.side2 * (u < 16 ? 3 : .4), lerp(o.y, -44 + Math.sin(t * .5) * 9, .14)); if (u && u % 9 == 0) rhit(e, o, 21, { rk: 5, kb: 0, st: 40, el: "fire" }); } else if (!e.fin2) { e.fin2 = 1; shake = 18; burst2(o.x, o.y - 60, e.st.c1, 70); rhit(e, o, 96, { rk: 5, kb: 13, la: -9, st: 34, vx: e.side2, el: "fire" }); } }
} }); };
SUPERFX.phoenix.len = PHX.len - 6;

// ---------- Drawing ----------
const fireTones = (c) => [shade2(c, -.5), c, mixHex(c, "#ffc83a", .6), "#fff3b8"];
// A sheet of fire between two x positions: hot at the floor, ragged tongues along the top
const fireSheet = (g, x0, x1, base, h, c, a, seed = 0) => {
  if (x1 - x0 < 6 || h < 4) return; const cols = fireTones(c), A = g.globalAlpha * a;
  [[1, 0, .8], [.74, 1.7, .9], [.46, 3.1, 1], [.2, 4.6, 1]].forEach(([k, s, op], j) => {
    const step = 21, n = Math.max(2, Math.ceil((x1 - x0) / step)); g.globalAlpha = A * op; g.fillStyle = cols[j]; g.beginPath(); g.moveTo(x0, base);
    for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, w = Math.round(xa / step), edge = Math.min(1, (xa - x0 + 14) / 60, (x1 - xa + 6) / 60), H = h * k * edge * (.66 + .34 * Math.sin(w * 2.7 + s + seed) * Math.cos(w * .9 - T * .13) + .2 * Math.sin(T * .31 + w * 1.9 + s)), lean = Math.sin(T * .2 + w + s) * 9, mid = base - H * .46; g.quadraticCurveTo(xa + 1, base - H * .7, xa + (xb - xa) * .5 + lean, base - H); g.quadraticCurveTo(xb - 2, base - H * .72, xb, mid); }
    g.lineTo(x1, base); g.closePath(); g.fill();
  }); g.globalAlpha = A / a;
};
// One burning feather: a curved tongue from the root to its tip
const plume = (g, x, y, a, len, w, bend, c, seed) => { const cols = fireTones(c), wob = Math.sin(T * .24 + seed * 1.7) * .09, ang = a + wob, ux = Math.cos(ang), uy = Math.sin(ang); [[1, 1, 0], [.86, .74, 1], [.68, .46, 2], [.46, .2, 3]].forEach(([l, z, j]) => { const L2 = len * l, W2 = w * z, tx = x + ux * L2 - uy * bend * l, ty = y + uy * L2 + ux * bend * l, mx = x + ux * L2 * .5, my = y + uy * L2 * .5; g.fillStyle = cols[j]; g.beginPath(); g.moveTo(x - ux * 4, y - uy * 4); g.quadraticCurveTo(mx - uy * W2 * -1, my + ux * W2 * -1, tx, ty); g.quadraticCurveTo(mx - uy * W2 * 1.25, my + ux * W2 * 1.25, x - ux * 4, y - uy * 4); g.fill(); }); };
// The bird itself, worn around the body. open: wings 0 folded to 1 spread
const phoenixBird = (g, x, y, z, open, c, a) => {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(z, z); const flap = Math.sin(T * .13) * .1 * open;
  for (let i = -2; i < 3; i++) plume(g, i * 5, 26, Math.PI / 2 + i * .27, 92 - Math.abs(i) * 13, 11, i * 10, c, i + 9);
  for (const s of [-1, 1]) for (let i = 7; i >= 0; i--) { const k = i / 7, up = lerp(-1.35, .62, k) - flap * (1 - k) * 2, ang = lerp(-1.45 + k * .35, up, open), l = lerp(70, 168 - Math.abs(k - .3) * 88, open); g.save(); g.scale(s, 1); const rx = 10 + 34 * open * (1 - k * .55), ry = -22 - 24 * open * (1 - k) + k * 14; plume(g, rx, ry, ang, l, 14, -20 * (1 - k) * open, c, i + s * 3); g.restore(); }
  // Neck, crest and beak
  const cols = fireTones(c);
  const hy = -104; for (let i = 0; i < 4; i++) plume(g, -4, hy, -2.2 - i * .3, 36 - i * 4, 6, 7, c, i + 20); g.fillStyle = cols[1]; g.beginPath(); g.moveTo(-13, -44); g.quadraticCurveTo(-17, -84, -11, hy - 6); g.quadraticCurveTo(-2, hy - 19, 11, hy - 7); g.lineTo(30, hy + 3); g.lineTo(11, hy + 9); g.quadraticCurveTo(7, -76, 13, -44); g.fill(); g.fillStyle = cols[2]; g.beginPath(); g.moveTo(-6, -46); g.quadraticCurveTo(-9, -84, -4, hy - 3); g.quadraticCurveTo(2, hy - 11, 9, hy - 3); g.lineTo(9, hy + 5); g.quadraticCurveTo(1, -78, 6, -46); g.fill(); g.fillStyle = cols[3]; g.beginPath(); g.moveTo(11, hy - 5); g.lineTo(31, hy + 3); g.lineTo(11, hy + 6); g.fill(); g.fillStyle = "#4a0a10"; g.beginPath(); g.moveTo(1, hy - 5); g.lineTo(9, hy - 3); g.lineTo(3, hy); g.fill();
  g.restore();
};
const phxAt = (e) => { const t = e.t, b = Math.max(0, t - PHX.rise); return { t, b, r: b * 17, out: Math.max(0, Math.min(1, (PHX.end + 14 - t) / 26)), c: e.st.c1, y: FL + e.f.y - 66 }; };
// Behind the fighters: the tall fire, the bird, and the glow
BACKFX.phoenix = (g, e) => {
  const { t, b, r, out, c, y } = phxAt(e), x = e.x; if (!b) { const k = t / PHX.rise; bloom(g, x, y, 60 + 90 * k, c, .4 + .5 * k); fireSheet(g, x - 34 - 30 * k, x + 34 + 30 * k, FL + 4, 50 + 90 * k, c, .5 + .4 * k); phoenixBird(g, x, y, .5 + .42 * k, k * .35, c, k); return; }
  if (out > 0) { fireSheet(g, Math.max(-40, x - r), Math.min(SW + 40, x + r), FL + 5, 300 * out, c, .86 * Math.min(1, out * 1.6), 1); bloom(g, x, y, 190, c, .8 * out); }
  const fold = clamp((t - PHX.end) / 26, 0, 1); if (fold < 1) phoenixBird(g, x, y, .92 + .16 * Math.min(1, b / 8) - fold * .4, Math.min(1, .35 + b / 7) * (1 - fold * .6), c, 1 - fold);
};
GFX.phoenix = (g, e) => {
  const { t, b, r, out, c, y } = phxAt(e), x = e.x, cols = fireTones(c);
  if (!b) { // Embers and ribbons of fire spiral in
    for (let i = 0; i < 22; i++) { const k = (t * .032 + i / 22) % 1, a = i * 2.4 + k * 4, d = (1 - k) * 190, z = 3 + k * 5; g.fillStyle = cols[1 + i % 3]; g.beginPath(); const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .7; g.moveTo(X, Y - z); g.lineTo(X + z * .6, Y); g.lineTo(X, Y + z); g.lineTo(X - z * .6, Y); g.fill(); } return; }
  // The burst itself: a ring of flame tongues, thrown out from the open arms
  if (b < 17) { const k = b / 17; g.save(); g.globalAlpha = 1 - k * k; for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + .1, d = 40 + k * 270; plume(g, x + Math.cos(a) * d * .55, y + Math.sin(a) * d * .4, Math.atan2(Math.sin(a) * .75, Math.cos(a)), 70 + k * 80, 15 * (1 - k * .5), i % 2 ? 12 : -12, c, i); } g.restore(); ringAt(g, x, y, 30 + k * 420, 20 + k * 190, cols[3], 9 * (1 - k) + 1); }
  if (out <= 0) { return; }
  // Two rolling fronts, tallest at the leading edge
  if (b < 60) for (const s of [-1, 1]) { const X = x + s * r; if (X < -80 || X > SW + 80) continue; for (let i = 0; i < 6; i++) plume(g, X - s * i * 17, FL + 5, -Math.PI / 2 + s * (.62 - i * .07), 172 - i * 17, 24 - i * 2, s * 34, c, i + s * 4); bloom(g, X, FL - 60, 110, c, .7); }
  // A low band in front of everyone, and fire streaming outward at chest height
  fireSheet(g, Math.max(-40, x - r), Math.min(SW + 40, x + r), FL + 8, 44 * out, c, Math.min(1, out * 1.5), 5);
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, k = (T * .022 + i * .137) % 1, X = x + s * (46 + k * 560); if (Math.abs(X - x) > r || X < -30 || X > SW + 30) continue; g.save(); g.globalAlpha = out * (1 - k * .5); plume(g, X, FL - 34 - (i * 53 % 150) - k * 26, s > 0 ? -.12 : Math.PI + .12, 46 + (i % 3) * 14, 7, s * -7, c, i); g.restore(); }
};
