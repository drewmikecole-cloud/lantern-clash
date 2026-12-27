// Fire as a weapon. Fire blast throws a fireball on each press (see tune in 60-creator.js); fire beam pours out of the hands.
const FIREWP = { fireblast: 1, firebeam: 1 }, fireCol = (d) => (d.pcol || {}).firew || "#ff6a1a";
const jetMove = (f, m, d) => {
  const big = m == M.H || m == M.FH || m == M.AH; if (!big && m != M.L && m != M.CL && m != M.AL) return m;
  return { ...m, s: big ? 9 : 4, a: big ? 26 : 8, r: big ? 14 : 8, d: 0, re: 0, go: 0, w: "cast", p: "cast", keep: 1, bfx: (q) => jetOut(q, d, { big, low: m == M.CL, air: m == M.AL || m == M.AH }) };
};
const jetOut = (f, d, o) => { const c = fireCol(d); S.proj(); place(f, "firejet", o.big ? 34 : 14, { st: { ...sst(f, c), c1: c, sup: false }, z: d.wsz || 1, far: o.big ? 640 : 215, len: 0, ...o, step: (e, v) => {
  const q = e.f; if (hurtNow(q)) { e.life = Math.min(e.life, e.t + 1); return; } e.dir = q.dir; e.len = Math.min(e.far, e.len + (o.big ? 62 : 48)); if (o.big) shake = Math.max(shake, 3);
  const y = q.y - (o.low ? 34 : 86), end = e.t > e.life - 6; if (end) return;
  for (let i = pr.length - 1; i >= 0; i--) { const p = pr[i], dx = (p.x - q.x) * q.dir; if (p.s != e.side && !p.su && dx > 0 && dx < e.len + 40 && Math.abs(p.y - y) < 34) { burst2(p.x, p.y, c, 18); pr.splice(i, 1); } }
  const tall = (v.st == "crouch" ? 72 : 112) * v.c.s, dx = (v.x - q.x) * q.dir, touch = dx > 0 && dx < e.len + 58 && y + 18 > v.y - tall && y - 18 < v.y; if (!touch) return;
  if (!o.big) { if (!e.hit) e.hit = rhit(e, v, 27, { kb: 3, st: 18, el: "fire" }); } else if (e.t >= (e.next || 0)) { e.next = e.t + 7; e.n = (e.n || 0) + 1; rhit(e, v, e.n > 3 ? 26 : 15, { kb: e.n > 3 ? 10 : 1, st: 20, el: "fire" }); }
} }); };
// Hands that are already alight
const drawFireHand = (g, d, t, f) => { const cols = fireSet(fireCol(d)), m = g.getTransform(), hot = f.st == "atk"; g.save(); g.translate(0, 7); bloom(g, 0, 0, hot ? 24 : 15, cols[1], .85); g.rotate(-Math.atan2(m.b, m.a)); for (let i = 0; i < 5; i++) { const k = .74 + .26 * Math.sin(t * .22 + i * 2.1), x = (i - 2) * 3.6, h = (hot ? 25 : 17) * k * (1 - Math.abs(i - 2) * .16); for (const [z, c] of [[1, cols[1]], [.66, cols[2]], [.32, cols[3]]]) pg(g, [x - 4.4 * z, 4 * z, x - 3 * z, -h * .4 * z, x + Math.sin(t * .15 + i) * 3, -h * z, x + 3.4 * z, -h * .35 * z, x + 4.4 * z, 4 * z], c, 0); } g.restore(); };
GFX.firejet = (g, e) => {
  const f = e.f, [hx, hy] = handOf2(f, 0), x = hx + e.dir * 8, y = FL + (e.low ? f.y - 34 : hy), a = Math.min(1, (e.life - e.t) / 6), cols = fireSet(e.st.c1), L = Math.max(24, e.len - 30), R1 = (e.big ? 25 : 15) * e.z * (.3 + .7 * a), t = e.t; if (a <= 0) return;
  bloom(g, x, y, R1 * 2.6, cols[1], .9); g.save(); g.translate(x, y); g.scale(e.dir, 1);
  // Four sheets, each with its own ragged edge rolling away from the hand
  [[1.32, cols[0]], [1, cols[1]], [.64, cols[2]], [.3, "#ffffff"]].forEach(([k, c], j) => { const up = [], dn = [], n = Math.max(4, L / 22 | 0); for (let i = 0; i <= n; i++) { const u = i / n, w = R1 * k * (.42 + .58 * Math.min(1, u * 4)) * (e.big ? 1 : 1 + u * .7) * (u > .88 ? 1 - (u - .88) * 6.5 : 1), r = 1 + .24 * Math.sin(i * 1.9 - t * 1.1 + j) + .12 * Math.sin(i * 4.3 - t * 1.7); up.push([u * L, -w * r]); dn.push([u * L, w * (2 - r)]); } blob(g, [...up, [L + 16 * k, 0], ...dn.reverse()]); g.fillStyle = c; g.fill(); });
  // Licks breaking off the top, embers off the end
  for (let i = 0; i < (e.big ? 13 : 5); i++) { const u = (t * .045 + i * .618) % 1, h = R1 * (1.1 + i % 3 * .4) * (1 - u * .4); tongue(g, u * L, -R1 * .75, h, R1 * .32, 13, cols, i); } for (let i = 0; i < (e.big ? 14 : 6); i++) { const u = (t * .06 + i * .377) % 1; g.fillStyle = i % 3 ? cols[2] : cols[3]; g.fillRect(L * (.3 + u * .85), Math.sin(i * 5) * R1 * 1.6 - u * 26, 3.4 - u * 2, 3.4 - u * 2); }
  g.restore(); if (e.hit || e.n) { const o = A(1 - e.side); bloom(g, o.x, FL + o.y - 66, 62, cols[1], .7 * a); }
};
