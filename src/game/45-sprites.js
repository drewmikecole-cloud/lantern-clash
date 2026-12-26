// Draws fighters as pixel sprites: outfits (LOOK), heads (MANE), capes and wings (BEHIND).
// ---------- Pixel fighters ----------
// Each fighter is drawn small, snapped to flat colours, outlined, then enlarged without smoothing.
const LOOK = {
  brinna: { skin: "#e0a070", hair: "#1fc4b4", top: "#1b3352", sl: "#1b3352", fo: "#2f6f9c", gl: "#f0603c", pa: "#182a45", bo: "#f0603c", tr: "#f6e8c8", coat: "#27578a", eye: "#7ff0ff" },
  kettle: { skin: "#4b515f", hair: "#4b515f", top: "#565d6d", sl: "#666e80", fo: "#a8431f", gl: "#e0622a", pa: "#373c49", bo: "#a8431f", tr: "#ffb53a", coat: 0, eye: "#ffe45a" },
  quill: { skin: "#a0684a", hair: "#1c2036", top: "#f3ebda", sl: "#2b3160", fo: "#2b3160", gl: "#a0684a", pa: "#1d2140", bo: "#d8304a", tr: "#d8304a", coat: "#2b3160", eye: "#7fa8ff" },
  luma: { skin: "#f4ddd2", hair: "#fff0c8", top: "#8a2a5e", sl: "#f4ddd2", fo: "#b8406f", gl: "#ffd27a", pa: "#54193f", bo: "#ffd27a", tr: "#ffd27a", coat: "#a03268", eye: "#ff9a2a" },
  grobb: { skin: "#93805a", hair: "#4d7a3a", top: "#54402f", sl: "#6b543c", fo: "#45663a", gl: "#93805a", pa: "#403128", bo: "#45663a", tr: "#c070e8", coat: "#34522f", eye: "#ccff6a" },
  tempo: { skin: "#6b4029", hair: "#331426", top: "#1a1a2a", sl: "#f7bd22", fo: "#f7bd22", gl: "#6b4029", pa: "#1f5750", bo: "#f6f1e4", tr: "#ff4f8f", coat: 0, eye: "#ff9fd0" },
  gnomon: { skin: "#2a2f3d", hair: "#2a2f3d", top: "#2a2f3d", sl: "#363c4e", fo: "#e0aa3c", gl: "#2a2f3d", pa: "#2c3242", bo: "#e0aa3c", tr: "#e0aa3c", coat: "#92242f", eye: "#fff0a0" },
  lou: { skin: "#57a85c", hair: "#eaf29a", top: "#57a85c", sl: "#57a85c", fo: "#eadfc6", gl: "#e0452f", pa: "#7c3320", bo: "#3f261b", tr: "#f7c64e", coat: "#c4502c", eye: "#fff08a" }
};
const ink = (h) => shade2(h, -.76);
const pg = (g, p, c, o = 1.5) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = c; g.fill(); if (o) { g.lineWidth = o; g.lineJoin = "round"; g.strokeStyle = c[0] == "#" ? ink(c) : OUT; g.stroke(); } };
// Tapered limb in three flat tones
const tube = (g, x1, y1, r1, x2, y2, r2, c, b = 1, pass = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1), H = Math.PI / 2;
  const path = (k, ox, oy) => {
    const q = (u, v) => [x1 + ox + Math.cos(a) * u - Math.sin(a) * v, y1 + oy + Math.sin(a) * u + Math.cos(a) * v];
    g.beginPath(); g.arc(x1 + ox, y1 + oy, r1 * k, a + H, a - H); g.quadraticCurveTo(...q(d * .45, -(r1 + b) * k), ...q(d, -r2 * k)); g.arc(x2 + ox, y2 + oy, r2 * k, a - H, a + H); g.quadraticCurveTo(...q(d * .45, (r1 + b) * k), ...q(0, r1 * k)); g.closePath();
  };
  if (pass == 1) { path(1, 0, 0); g.strokeStyle = ink(c); g.lineWidth = 3; return g.stroke(); }
  g.save(); path(1, 0, 0); g.fillStyle = shade2(c, -.42); g.fill(); g.clip(); path(.9, -r1 * .28, -r1 * .3); g.fillStyle = c; g.fill(); path(.3, -r1 * .42, -r1 * .45); g.fillStyle = shade2(c, .34); g.fill(); g.restore();
  if (!pass) { path(1, 0, 0); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke(); }
};
const limb = (g, ...parts) => { for (const pass of [1, 2]) for (const q of parts) tube(g, ...q, pass); };
const orb3 = (g, x, y, r, c) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = shade2(c, -.42); g.fill(); g.clip(); g.beginPath(); g.arc(x - r * .25, y - r * .28, r * .88, 0, TAU); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(x - r * .38, y - r * .42, r * .36, 0, TAU); g.fillStyle = shade2(c, .5); g.fill(); g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke(); };
// A lock of hair or cloth: root width w, bending through to a point
const lock = (g, x, y, tx, ty, w, c, bend = 0) => {
  const a = Math.atan2(ty - y, tx - x) + Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a), mx = (x + tx) / 2 + cx * bend, my = (y + ty) / 2 + cy * bend;
  const go = (k) => { g.beginPath(); g.moveTo(x - cx * w * k, y - cy * w * k); g.quadraticCurveTo(mx - cx * w * .8 * k, my - cy * w * .8 * k, tx, ty); g.quadraticCurveTo(mx + cx * w * .8 * k, my + cy * w * .8 * k, x + cx * w * k, y + cy * w * k); g.closePath(); };
  go(1); g.fillStyle = shade2(c, -.4); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.lineJoin = "round"; g.stroke();
  g.save(); go(1); g.clip(); g.translate(-w * .35, -w * .35); go(.8); g.fillStyle = c; g.fill(); g.translate(-w * .25, -w * .2); go(.22); g.fillStyle = shade2(c, .5); g.fill(); g.restore();
};
// A full cape: flared collar, wide flowing hem, lining and folds
const cloak = (g, cx, cy, wind, t, col, trim) => {
  const w = Math.max(wind, -4), fly = Math.max(0, w) * 1.5, wave = (i) => Math.sin(t * .1 + i * 1.4) * 4, low = -5 - fly;
  const back = [cx - 34 - w * 1.4, cy + 30 + wave(0) - fly * .4], tail = [cx - 52 - w * 2.4, low + wave(1)];
  const hem = [tail, [cx - 38 - w * 2, low - 9 + wave(2)], [cx - 25 - w * 1.6, low + 6 + wave(3)], [cx - 11 - w, low - 7 + wave(4)], [cx + 6 - w * .6, low + 3 + wave(5)]];
  const shape = [cx + 13, cy - 1, cx - 14, cy - 3, cx - 27 - w * .5, cy + 9, ...back, ...hem.flat(), cx + 8, cy + 34];
  pg(g, shape, col, 2.2); g.save(); g.beginPath(); for (let i = 0; i < shape.length; i += 2) g.lineTo(shape[i], shape[i + 1]); g.clip();
  
  for (const [i, k] of [[1, -.45], [3, -.3]]) pg(g, [cx - 6 - i * 2, cy + 6, ...hem[i], hem[i][0] + 9, hem[i][1] + 2], shade2(col, k), 0);
  pg(g, [cx - 14, cy + 4, cx - 24 - w * .5, cy + 14, ...hem[0], hem[0][0] + 13, hem[0][1] - 2], trim, 0);
  g.strokeStyle = trim; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); hem.forEach((q) => g.lineTo(q[0], q[1])); g.stroke(); g.restore();
  pg(g, [cx - 15, cy - 1, cx - 19, cy - 17, cx - 7, cy - 6], col, 1.8); pg(g, [cx + 10, cy - 1, cx + 17, cy - 13, cx + 3, cy - 5], col, 1.8);
  orb3(g, cx - 12, cy - 1, 3.4, trim); orb3(g, cx + 12, cy, 3.4, trim);
};
let eyeQ = [];
const visage = (g, K, mask) => {
  g.save(); const p = [-10, -21, 11, -22, 14, -14, 13.5, -7, 8, 1, 3, 2.5, -5, -2, -10, -9];
  pg(g, p, K.skin); g.clip();
  pg(g, [-12, -20, -3, -20, -4, -8, 2, 4, -12, 4], shade2(K.skin, -.34), 0); pg(g, [-10, -24, 15, -24, 15, -17.5, -10, -16.5], shade2(K.skin, -.34), 0); g.restore();
  if (mask) pg(g, [-3, -7, 14, -8, 13, -4, 8, 2, 3, 3, -4, -1], mask, 1.2); else { g.fillStyle = ink(K.skin); g.fillRect(6, -2.4, 4.6, 1.5); }
  const q = g.getTransform(), at = (x, y) => [Math.round(q.a * x + q.c * y + q.e), Math.round(q.b * x + q.d * y + q.f)];
  eyeQ.push({ a: at(.6, -14), b: at(9, -14), K, t: Math.abs(q.b / q.a) > .7 });
};
const MANE = {
  brinna(g, K, t, w) {
    for (let i = 0; i < 4; i++) lock(g, -9, -23, -44 + i * 5 - w * 1.3, -20 + i * 13 + Math.sin(t * .11 + i) * 4, 6.4 - i * .5, i % 2 ? "#17988f" : K.hair, -8 + i * 2);
    visage(g, K, "#22344f"); pg(g, [9, -6, 16, -7, 17, -2, 10, 0], K.tr, 1.2);
    for (const v of [[-9, -20, -12, -5, 4], [-3, -26, -7, -10, 4.4], [4, -27, 1, -14, 4.6], [10, -26, 15, -12, 4]]) lock(g, ...v, K.hair);
    lock(g, -9, -24, 4, -40, 6, K.hair, 5); lock(g, -2, -26, 18, -34, 6, K.hair, 5); orb3(g, -10, -23, 4.6, K.gl);
  },
  kettle(g, K, t) {
    for (const d of [-1, 1]) { pg(g, [d * 6 - 2, -22, d * 10 - 2, -23, d * 17, -42, d * 11, -34], K.tr); }
    pg(g, [-13, 2, -15, -15, -8, -26, 9, -27, 17, -16, 15, 0, 8, 5, -6, 5], K.top); pg(g, [-13, -16, -8, -25, 0, -26, -2, -17], shade2(K.top, .34), 0);
    pg(g, [-3, -16, 17, -17, 15, -9, 0, -8], "#170d12", 0); { const q = g.getTransform(), at = (x, y) => [Math.round(q.a * x + q.c * y + q.e), Math.round(q.b * x + q.d * y + q.f)]; eyeQ.push({ v: 1, a: at(1.4, -14), b: at(9, -14), K }); }
    for (let i = 0; i < 4; i++) { g.fillStyle = (t >> 3) % 4 == i ? "#fff0a0" : "#ff7a2a"; g.fillRect(0 + i * 3.8, -5, 2.4, 6.5); }
    const k = (t >> 2) % 3; lock(g, -2, -26, -8 - k * 2, -46 - k * 3, 6.6, "#ff7a2a", 4); lock(g, 3, -27, 3 + k, -42 - k * 3, 4.6, "#ffcf4a", -3);
  },
  quill(g, K, t, w) {
    for (let i = 0; i < 3; i++) lock(g, -7, -12 + i * 2, -30 - w * 1.5 - i * 3, 6 + i * 11 + Math.sin(t * .1 + i) * 4, 5.6, K.hair, -6);
    visage(g, K); lock(g, 7, -21, 13, -4, 3.6, K.hair, 2); lock(g, -7, -20, -9, 2, 4.4, K.hair);
    pg(g, [-31, -15, -8, -28, 3, -41, 13, -28, 33, -17, 12, -20, -8, -19], "#d9b36a"); pg(g, [-31, -15, -8, -28, 3, -41, 0, -26, -10, -21], "#f7dc9a", 0); pg(g, [-8, -25, 12, -26, 13, -22, -9, -21], K.tr, 1);
    lock(g, -8, -23, -30 - w, -30 + Math.sin(t * .15) * 5, 3.2, K.tr, 4);
  },
  luma(g, K, t, w) {
    for (let i = 0; i < 4; i++) lock(g, -8, -18 + i * 3, -27 - i * 3 - w, 12 + i * 9 + Math.sin(t * .09 + i) * 3, 6, i % 2 ? "#f0c98a" : K.hair, -7);
    visage(g, K);
    for (const v of [[-8, -22, -12, 0, 4.6], [-2, -26, -4, -11, 4.4], [5, -27, 8, -13, 4.4], [11, -24, 16, -5, 3.6]]) lock(g, ...v, K.hair);
    pg(g, [-9, -23, -11, -35, -3, -28, 3, -42, 8, -28, 16, -36, 14, -22], K.tr); g.fillStyle = "#ff4f7a"; g.fillRect(1.6, -31, 4, 4.6);
    for (const d of [-1, 1]) lock(g, 3 + d * 4, -27, 3 + d * 22, -55 + Math.sin(t * .1 + d) * 3, 2.2, K.hair, d * 7);
  },
  grobb(g, K, t) {
    visage(g, K); for (let i = 0; i < 5; i++) lock(g, -7 + i * 5, -4, -10 + i * 6 + Math.sin(t * .08 + i) * 1.5, 19 + (i % 2) * 6, 4.6, K.hair);
    for (const d of [-1, 1]) { lock(g, d * 13, -23, d * 33, -52, 6, "#d8c08a", d * 10); lock(g, d * 22, -36, d * 38, -36, 3.6, "#d8c08a", d * 3); }
    pg(g, [-24, -13, -23, -26, -9, -39, 9, -40, 23, -28, 25, -14, 10, -20, -9, -19], "#7c3a9c"); pg(g, [-20, -25, -9, -36, 4, -37, -5, -29, -15, -21], "#a85cc8", 0);
    for (const v of [[-12, -27, 2.8], [3, -33, 3.4], [15, -25, 2.8]]) orb3(g, v[0], v[1], v[2], "#d8ff8a");
  },
  tempo(g, K, t, w) {
    for (let i = 0; i < 7; i++) { const a = -2.75 + i * .33, l = 31 + (i % 2) * 8, tx = Math.cos(a) * l - w - 2, ty = -18 + Math.sin(a) * l + Math.sin(t * .13 + i) * 2; lock(g, Math.cos(a) * 7, -19 + Math.sin(a) * 6, tx, ty, 5, K.hair, 3); lock(g, lerp(Math.cos(a) * 7, tx, .55), lerp(-19, ty, .55), tx, ty, 2.8, K.tr, 1); }
    visage(g, K); pg(g, [-11, -24, 13, -25, 15, -19, -11, -17], K.tr, 1.2); pg(g, [-9, -23, 2, -23.6, 2, -21.6, -9, -20.6], "#ffb0d0", 0);
    orb3(g, -9, -11, 6, "#f7bd22"); g.fillStyle = "#fff"; g.fillRect(-10.5, -13, 3, 3);
  },
  gnomon(g, K, t) {
    pg(g, [-12, 3, -13, -16, -5, -28, 8, -29, 16, -17, 15, 0, 7, 5, -5, 5], K.top); pg(g, [-11, -16, -5, -26, 2, -27, -2, -12, -8, 0], shade2(K.top, .3), 0);
    pg(g, [2, -27, 8, -28, 14, -17, 13, 2, 8, 4, 6, -8], K.tr, 1.2); pg(g, [-3, -14, 16, -16, 15, -10.5, -1, -9.5], "#0c0910", 0); { const q = g.getTransform(), at = (x, y) => [Math.round(q.a * x + q.c * y + q.e), Math.round(q.b * x + q.d * y + q.f)]; eyeQ.push({ v: 1, a: at(1.4, -14), b: at(9, -14), K }); }
    for (const v of [[-7, -26, -19, -46], [0, -29, -3, -54], [7, -28, 13, -48]]) lock(g, v[0], v[1], v[2], v[3], 4.6, K.tr);
    const k = Math.sin(t * .1) * 3; lock(g, -8, -25, -36, -30 + k, 6, K.coat, 9); lock(g, -9, -21, -33, -13 + k, 5, K.coat, 6);
  },
  lou(g, K, t, w) {
    for (let i = 0; i < 9; i++) { const a = -3.5 + i * .3, l = 28 + (i * 7 % 3) * 6; lock(g, Math.cos(a) * 7, -14 + Math.sin(a) * 8, Math.cos(a) * l - w * .6, -15 + Math.sin(a) * l, 4.2, i % 2 ? "#c8d86a" : K.hair); }
    visage(g, K); for (const v of [[-7, -23, 3, -14, 3.6], [1, -26, 9, -17, 3.6], [8, -26, 17, -17, 3.4]]) lock(g, ...v, K.hair);
    g.fillStyle = "#2f6b3c"; for (const v of [[-3, -5], [0, -2], [11, -5]]) g.fillRect(v[0], v[1], 1.6, 1.6); pg(g, [3, -8, 12, -9, 12, -6.6, 3, -5.6], "#f6f1e4", 1);
    orb3(g, -8, -25, 4.6, "#ff6fa0");
  }
};
const BEHIND = {
  luma(g, K, x, y, t) {
    const q = Math.sin(t * .16) * .16;
    for (const [r, c, k] of [[.34, "#a03268", .92], [0, "#e0608a", 1]]) {
      g.save(); g.translate(x - 4, y); g.rotate(-.12 + q + r); g.scale(k, k);
      pg(g, [0, 0, -16, -40, -46, -66, -76, -62, -70, -44, -78, -28, -64, -16, -66, -2, -34, 6], c); pg(g, [-2, 4, -36, 10, -56, 28, -46, 36, -46, 52, -28, 44, -12, 26], shade2(c, -.2));
      pg(g, [-14, -34, -44, -60, -70, -57, -42, -50], "#ffd27a", 0); orb3(g, -48, -34, 9, "#ffd27a"); orb3(g, -48, -34, 4, "#7a1c48"); pg(g, [-38, 16, -50, 30, -30, 32], "#ffd27a", 0); g.restore();
    }
  },
  gnomon(g, K, x, y, t) {
    g.save(); g.translate(x - 8, y - 20); g.rotate(t * .012);
    for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); pg(g, [-4.5, -31, 0, i % 3 ? -42 : -52, 4.5, -31], i % 3 ? "#e0aa3c" : "#fff0a0", 1); }
    g.beginPath(); g.arc(0, 0, 31, 0, TAU); g.strokeStyle = "#5a3a12"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#ffd866"; g.lineWidth = 4; g.stroke(); g.restore();
  },
  kettle(g, K, x, y, t) { for (const d of [-13, -3]) { pg(g, [x + d - 7, y + 14, x + d - 14, y - 32, x + d - 4, y - 34, x + d + 2, y + 10], K.sl); pg(g, [x + d - 16, y - 30, x + d - 16, y - 36, x + d - 2, y - 38, x + d - 2, y - 32], K.tr); const k = (t + d * 3 >> 2) % 3; lock(g, x + d - 9, y - 35, x + d - 14 - k * 3, y - 56 - k * 4, 5, "#ff7a2a", 3); } },
  grobb(g, K, x, y) { for (const v of [[-24, -18, -38, -44], [-26, -4, -48, -20], [-26, 12, -44, 8]]) lock(g, x + v[0] * .6, y + v[1] + 8, x + v[2], y + v[3], 7, "#6b543c", 6); }
};
const spriteC = {}, SPW = 230, SPH = 216, AX = 115, AY = 172, UP = 2 / 3;
const drawHero = (g, c, p, t, f) => {
  const K = LOOK[c.id], s = c.s * 1.1, T = 29, A = 21, L = 36, sl = SLIM[c.id], big = c.id == "kettle" || c.id == "grobb", wl = c.w * .5 + .5, m = sl ? .84 : big ? 1.2 : 1;
  g.save(); g.scale(s, s);
  const lg = (u, l) => [Math.sin(u) * T, Math.cos(u) * T, Math.sin(u) * T + Math.sin(l) * T, Math.cos(u) * T + Math.cos(l) * T], F = lg(p[5], p[6]), N = lg(p[7], p[8]);
  const br = f.air ? 0 : Math.sin(t * .09), hy = -Math.max(F[3], N[3], f.air ? 46 : 0) - 5 + br * .8;
  if (f.rot) { g.translate(0, -48 + Math.min(1, Math.abs(f.rot) / 1.5) * (f.air ? 0 : 34)); g.rotate(f.rot); g.translate(0, 48); }
  const cx = Math.sin(p[0]) * L, cy = hy - Math.cos(p[0]) * L, sh = (sl ? 11 : big ? 18 : 15) * wl, wind = clamp((f.vx || 0) * (f.dir || 1) * 2, -12, 16) + Math.sin(t * .1) * 2 + (f.air ? -clamp(f.vy || 0, -6, 6) * .4 : 0);
  const arm = (u, l, o) => { const x = cx + o, y = cy + 6 + br, ex = x + Math.sin(u) * A, ey = y + Math.cos(u) * A; return [x, y, ex, ey, ex + Math.sin(l) * A, ey + Math.cos(l) * A]; };
  const D = (k, d) => d ? shade22(k) : k;
  if (BEHIND[c.id]) BEHIND[c.id](g, K, cx, cy + 6, t, f);
  // Coat tails or cape
  if (K.coat && (c.id == "gnomon" || c.id == "lou")) cloak(g, cx, cy + 4, wind, t, K.coat, K.tr);
  else if (K.coat) for (let i = 0; i < 4; i++) { const lift = Math.sin(t * .1 + i * .9) * 5; lock(g, -4 + i, hy - 6, -20 - i * 5 - wind * 2, hy + 30 + i * 6 + lift - Math.abs(wind), 8, i % 2 ? shade22(K.coat) : K.coat, -5); }
  const hand = (x, y, a, front, d) => {
    g.save(); g.translate(x, y); g.rotate(-a);
    if (c.id == "quill" && front) { pg(g, [-2.5, 0, 2.5, 0, 5, 40, 1, 54, -3, 40], "#dfe8ff"); pg(g, [0, 4, 2, 4, 4, 40, 1, 52], "#3a55c8", 0); pg(g, [-7, -1, 7, -1, 7, 3, -7, 3], K.tr, 1); }
    if (c.id == "gnomon" && front) { pg(g, [-6, 0, 6, 0, 10, 44, 0, 66, -8, 44], "#fff0b0"); pg(g, [0, 2, 6, 2, 9, 44, 0, 64], "#e0aa3c", 0); pg(g, [-12, -3, 12, -3, 9, 4, -9, 4], K.tr); }
    if (c.id == "tempo") { pg(g, [-2.5, -7, 2.5, -7, 2, 30, -2, 30], "#f7e6bc", 1.2); orb3(g, 0, 31, 4.4, K.tr); }
    const z = c.id == "lou" ? 10 : big ? 11 : sl ? 5.6 : 7; pg(g, [-z * .8, -z * .7, z * .8, -z * .7, z, z * .5, z * .4, z, -z * .7, z * .9, -z, z * .1], D(K.gl, d)); g.fillStyle = shade2(K.gl, d ? -.1 : .42); g.fillRect(-z * .6, -z * .5, z * .8, z * .4);
    if (big || c.id == "brinna") pg(g, [-z, -z * 1.1, z, -z * 1.1, z * .9, -z * .4, -z * .9, -z * .4], K.tr, 1.2); g.restore();
  };
  const doArm = (q, d, fr) => {
    const r = 5.6 * wl * m, a = Math.atan2(q[4] - q[2], q[5] - q[3]); tube(g, q[0], q[1], r + 1.4, q[2], q[3], r - .4, D(K.sl, d), 2); tube(g, q[2], q[3], r, q[4], q[5], r - (sl ? 1.6 : .4), D(K.fo, d), 2.2);
    if (c.id == "lou") for (let i = 1; i < 4; i++) { g.strokeStyle = "#8a7a5a"; g.lineWidth = 1.3; const x = lerp(q[2], q[4], i / 4), y = lerp(q[3], q[5], i / 4); g.beginPath(); g.moveTo(x - Math.cos(a) * r, y + Math.sin(a) * r - 1); g.lineTo(x + Math.cos(a) * r, y - Math.sin(a) * r + 1); g.stroke(); }
    hand(q[4] + Math.sin(a) * 4, q[5] + Math.cos(a) * 4, a, fr, d);
    if (["kettle", "gnomon", "grobb"].includes(c.id)) { const z = big ? 13 : 11, e = D(c.id == "grobb" ? "#45663a" : K.tr, d); pg(g, [q[0] - z, q[1] + 4, q[0] - z * .9, q[1] - z * .6, q[0], q[1] - z, q[0] + z * .9, q[1] - z * .4, q[0] + z, q[1] + 5, q[0], q[1] + 1], e); pg(g, [q[0] - z * .7, q[1] - z * .4, q[0], q[1] - z * .8, q[0] + z * .3, q[1] - z * .5, q[0] - z * .4, q[1]], shade2(e[0] == "#" ? e : K.tr, .4), 0); if (c.id == "gnomon") lock(g, q[0], q[1] - 7, q[0] - 12, q[1] - 26, 4, K.tr); }
  };
  const leg = (q, o, d) => {
    const r = 7.6 * wl * m, kx = o + q[0], ky = hy + q[1], bx = o + q[2], by = hy + q[3]; tube(g, o, hy - 1, r + 2, kx, ky, r - 1.2, D(K.pa, d), 2.2); tube(g, kx, ky, r - .8, bx, by - 3, r - 3, D(K.pa, d), 2.2);
    tube(g, lerp(kx, bx, .42), lerp(ky, by, .42), r + .4, bx, by - 2, r - 1.8, D(K.bo, d), 1); pg(g, [bx - 7, by - 6, bx + 5, by - 6, bx + 16, by, bx + 18, by + 5, bx - 8, by + 5], D(K.bo, d)); g.fillStyle = "#120b16"; g.fillRect(bx - 8, by + 3, 26, 2.4);
    if (!sl || c.id == "brinna") { const e = D(K.tr, d); pg(g, [kx - 4, ky - 7, kx + 6, ky - 6, kx + 7, ky + 4, kx + 1, ky + 8, kx - 5, ky + 3], e, 1.2); }
  };
  doArm(arm(p[3], p[4], sh * .8), 1, 0); leg(N, -5 * wl, 1); leg(F, 5 * wl, 0);
  // Torso
  g.save(); g.translate(0, hy); g.rotate(p[0]);
  const S = sh + 5.5, B = (sl ? 8.5 : big ? 16 : 10.5) * wl, bp = [-B, 4, -B * .92, -L * .3, -S, -L * .78, -S * .7, -L - 5, S * .7, -L - 5, S, -L * .74, B, -L * .3, B, 4];
  g.save(); pg(g, bp, K.top); g.clip(); pg(g, [S * .25, -L - 8, S + 4, -L - 8, S + 4, 8, B * .2, 8, S * .35, -L * .5], shade2(K.top, -.42), 0); pg(g, [-S, -L - 6, -S * .3, -L - 6, -S * .5, -L * .6, -S, -L * .55], shade2(K.top, .3), 0);
  if (c.id == "lou" || c.id == "grobb") { g.strokeStyle = shade2(K.top, -.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, -L * .8); g.lineTo(1, 0); g.moveTo(-S * .7, -L * .55); g.lineTo(S * .7, -L * .55); g.moveTo(-B * .6, -L * .32); g.lineTo(B * .7, -L * .32); g.stroke(); }
  if (c.id == "lou") { g.fillStyle = "#f4f6c0"; for (let i = 0; i < 8; i++) g.fillRect(-S * .7 + i * 5.3 % 25, -L * .9 + i * 11 % 28, 1.6, 3); }
  if (c.id == "tempo") { pg(g, [-S - 2, -L - 8, -S * .1, -L - 6, -S * .35, 6, -S - 2, 6], K.sl); pg(g, [S * .5, -L - 6, S + 3, -L - 6, S + 3, 6, S * .62, 6], shade22(K.sl)); pg(g, [-2, -L * .7, 3, -L * .95, 3, -L * .6, 7, -L * .6, 0, -L * .2, 1, -L * .48, -3, -L * .48], K.tr, 0); }
  if (c.id == "quill" || c.id == "brinna") { pg(g, [-S - 2, -L - 8, -S * .15, -L - 6, -2, -L * .4, -B * .5, 7, -S - 2, 7], K.coat); pg(g, [S * .4, -L - 6, S + 3, -L - 6, S + 3, 7, B * .6, 7, S * .3, -L * .4], shade22(K.coat)); pg(g, [-S, -L - 4, S, -L * .28, S, -L * .13, -S, -L * .85], K.tr, 0); }
  if (c.id == "luma") { pg(g, [-S, -L * .9, 0, -L * .6, S, -L * .92, S, -L * .74, 0, -L * .42, -S, -L * .72], K.tr, 1); pg(g, [-3, -L * .56, 2, -L * .64, 6, -L * .56, 2, -L * .42], "#ff4f7a", 1); }
  if (c.id == "gnomon") { pg(g, [-S * .5, -L * .95, S * .7, -L * .95, S * .5, -L * .45, 2, -L * .3, -S * .4, -L * .5], K.tr, 1.2); pg(g, [-S * .2, -L * .85, S * .4, -L * .85, 2, -L * .45], "#fff0a0", 0); }
  g.restore();
  if (c.id == "kettle") { orb3(g, 3, -L * .56, 12, "#ff7a2a"); orb3(g, 3, -L * .56, 7 + (t >> 3) % 2, "#ffe45a"); g.strokeStyle = "#2a2f3a"; g.lineWidth = 2.6; for (const k of [-5, 3, 11]) { g.beginPath(); g.moveTo(k, -L * .56 - 11); g.lineTo(k, -L * .56 + 11); g.stroke(); } }
  pg(g, [-B - 1.5, -4, B + 1.5, -4, B + 1.5, 5, -B - 1.5, 5], K.tr == K.top ? K.pa : c.id == "lou" ? K.tr : shade22(K.tr)); pg(g, [-1, -6, 9, -6, 9, 7, -1, 7], c.id == "lou" ? "#fff0a0" : K.tr);
  g.restore();
  // Scarf for the travellers, then head and front arm
  if (c.id == "quill" || c.id == "lou") { lock(g, cx - 2, cy + 2, cx - 34 - wind * 1.8, cy + 2 + Math.sin(t * .13) * 7, 5.6, K.tr == "#f7c64e" ? K.coat : K.tr, 7); lock(g, cx - 2, cy + 4, cx - 28 - wind * 1.6, cy + 16 + Math.sin(t * .13 + 1) * 7, 4.6, c.id == "lou" ? K.coat : K.tr, 5); }
  g.save(); g.translate(cx + 3, cy - 1 + br); g.rotate(p[0] * .3); g.scale(1.16, 1.16); MANE[c.id](g, K, t, wind); g.restore();
  if (c.id == "quill" || c.id == "lou") pg(g, [cx - 10, cy - 3, cx + 13, cy - 4, cx + 12, cy + 5, cx - 9, cy + 6], c.id == "lou" ? K.coat : K.tr);
  doArm(arm(p[1], p[2], -sh * .9), 0, 1); g.restore();
};
// Finished fighter sprites are kept and reused. Live fighters are redrawn only when their pose,
// state or animation step changes, instead of every frame.
const kept = new Map(), sheets = new WeakMap();
let sheetN = 0, spriteHits = 0, spriteDraws = 0;
const sprite = (c, p, t, f = {}) => {
  if (f.side == null) return paintSprite(c, p, t, f);
  const soft = low(), ps = soft ? .12 : .06, ts = soft ? 12 : 6;
  if (!sheets.has(c)) sheets.set(c, ++sheetN);
  const q = p.map((v) => Math.round(v / ps) * ps), tt = Math.floor(t / ts) * ts % 420, rot = Math.round(f.rot * 10) / 10 || 0;
  const v = { side: f.side, st: f.st, air: f.air, flying: f.flying, noShield: f.noShield, dir: f.dir, ix: f.ix, rim: f.rim, hw: f.st == "atk" && f.mv && f.mv.hv ? 1 : 0, ro: magic.find((e) => e.away && e.f == f)?.away || 0, sw: f.st == "atk" && f.mv && f.mv.sw ? 1 : 0, rot, vx: Math.round((f.vx || 0) / 2) * 2, vy: Math.round((f.vy || 0) / 4) * 4 };
  const id = [sheets.get(c), q.map((n) => Math.round(n / ps)), tt, v.st, v.air | 0, v.flying | 0, v.noShield | 0, v.dir, Math.sign(v.ix || 0), v.rim, rot, v.vx, v.vy, soft | 0, v.hw, v.ro, v.sw].join();
  let s = kept.get(id);
  if (s) { kept.delete(id); kept.set(id, s); spriteHits++; return s; }
  spriteDraws++;
  if (kept.size >= (soft ? 64 : 160)) { const old = kept.keys().next().value; s = kept.get(old); kept.delete(old); }
  else { s = document.createElement("canvas"); s.width = SPW; s.height = SPH; }
  const k = s.getContext("2d"); k.clearRect(0, 0, SPW, SPH); k.drawImage(paintSprite(c, q, tt, v), 0, 0);
  kept.set(id, s);
  return s;
};
const paintSprite = (c, p, t, f) => {
  const o = spriteC.a || (spriteC.a = (() => { const v = document.createElement("canvas"); v.width = SPW; v.height = SPH; return { v, g: v.getContext("2d", { willReadFrequently: true }), n: new Int32Array(SPW * SPH) }; })()), g = o.g;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SPW, SPH); g.setTransform(UP, 0, 0, UP, AX, AY); eyeQ = []; (c.look ? drawCustom : drawHero)(g, c, p, t, f);
  const im = g.getImageData(0, 0, SPW, SPH), d = new Uint32Array(im.data.buffer), n = d.length, m = new Map(), solid = [];
  for (let i = 0; i < n; i++) { if (!d[i]) continue; if (d[i] >>> 24 < 128) { d[i] = 0; continue; } d[i] = (d[i] | 0xff000000) >>> 0; solid.push(i); m.set(d[i], (m.get(d[i]) || 0) + 1); }
  // Blended edge pixels take the colour of a flat neighbour
  for (const i of solid) if (m.get(d[i]) < 5) { let best = 1e9, bc = d[i]; const v = d[i]; for (const k of [-1, 1, -SPW, SPW]) { const q = d[i + k]; if (!q || (m.get(q) || 0) < 5) continue; const e = Math.abs((q & 255) - (v & 255)) + Math.abs((q >> 8 & 255) - (v >> 8 & 255)) + Math.abs((q >> 16 & 255) - (v >> 16 & 255)); if (e < best) { best = e; bc = q; } } d[i] = bc; }
  const paint1 = (h) => { const v = h[0] == "#" ? parseInt(h.slice(1), 16) : h.match(/\d+/g).reduce((a, b) => a * 256 + +b, 0); return (0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; };
  // Scraps of a lower layer poking out by a pixel or two flicker as the fighter moves: fold them in
  const seen = o.n; seen.fill(0);
  for (const i of solid) if (!seen[i]) {
    const v = d[i], part = [i]; seen[i] = 1;
    for (let h = 0; h < part.length; h++) for (const k of [-1, 1, -SPW, SPW]) { const q = part[h] + k; if (!seen[q] && d[q] === v) { seen[q] = 1; part.push(q); } }
    if (part.length > 3) continue;
    let best = 0, most = 0; const near = new Map();
    for (const p of part) for (const k of [-1, 1, -SPW, SPW]) { const c = d[p + k]; if (c && c !== v) { const t2 = (near.get(c) || 0) + 1; near.set(c, t2); if (t2 > most) { most = t2; best = c; } } }
    if (best) for (const p of part) d[p] = best;
  }
  for (const e of eyeQ) if (e.px) {
    // Custom faces: every detail turns with the head and only lands on face pixels
    const ok = new Set(e.on.map(paint1)), pal = {}, done = new Set(), k = (e.turn + 4) % 4; for (const c in e.pal) pal[c] = paint1(e.pal[c]);
    for (const [[x, y], i, j, c] of e.px) { const [a, b] = [[i, j], [-j, i], [-i, -j], [j, -i]][k], q = (y + b) * SPW + x + a; if (e.any || ok.has(d[q]) || done.has(q) || c == "F" && d[q] && ok.has(d[q + 1])) { d[q] = pal[c]; done.add(q); } }
  } else if (e.v) {
    // Helmets: two slim glowing slits with a hot centre
    const u = (h) => { const v = parseInt(h.slice(1), 16); return (0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; }, dark = (v) => (v & 255) < 60 && (v >> 8 & 255) < 60 && (v >> 16 & 255) < 60, a = u(e.K.eye), b = u("#ffffff"), l = u("#c8641e");
    for (const [o, q] of [[e.a, [[0, 0, a], [1, 0, a], [1, 1, b], [2, 1, a], [3, 1, a], [2, 2, l]]], [e.b, [[3, 0, a], [2, 0, a], [2, 1, b], [1, 1, a], [0, 1, a], [1, 2, l]]]]) for (const [x, y, c] of q) { const i = (o[1] + y) * SPW + o[0] + x; if (dark(d[i])) d[i] = c; }
  } else {
    const u = (h) => { const v = h[0] == "#" ? parseInt(h.slice(1), 16) : h.match(/\d+/g).reduce((a, b) => a * 256 + +b, 0); return (0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; };
    const sk = new Set([e.K.skin, shade2(e.K.skin, -.34), shade2(e.K.skin, .34)].map(u)), put = (o, dx, dy, col) => { const i = (o[1] + dy) * SPW + o[0] + dx; if (sk.has(d[i])) hold.push([i, col]); }, hold = [];
    const k = u("#120b16"), w = u("#ffffff"), c1 = u(e.K.eye), c2 = u(shade2(e.K.eye, -.5)), s2 = u(shade2(e.K.skin, -.34)), br = u(ink(e.K.hair)), shut = e.t || f.st == "hit" || f.st == "down" || f.st == "fall" || (t + 40) % 210 < 7;
    if (shut) { for (let i = 0; i < 4; i++) put(e.a, i, 1, k); for (let i = 0; i < 3; i++) put(e.b, i, 1, k); }
    else {
      // near eye: lash, white, iris, pupil, lower iris; then the far eye, one pixel narrower
      for (let i = 0; i < 4; i++) put(e.a, i, 0, k); put(e.a, 0, 1, w); put(e.a, 1, 1, c1); put(e.a, 2, 1, k); put(e.a, 3, 1, w); put(e.a, 1, 2, c2); put(e.a, 2, 2, c1); put(e.a, 0, 2, s2); put(e.a, 3, 2, s2);
      for (let i = 0; i < 3; i++) put(e.b, i, 0, k); put(e.b, 0, 1, c1); put(e.b, 1, 1, k); put(e.b, 2, 1, w); put(e.b, 0, 2, c2); put(e.b, 1, 2, c1);
    }
    for (const [x, y] of [[0, -3], [1, -3], [2, -2], [3, -2]]) put(e.a, x, y, br); for (const [x, y] of [[0, -2], [1, -3], [2, -3]]) put(e.b, x, y, br);
    hold.forEach(([i, v]) => d[i] = v);
  }
  const rim = f.rim ? parseInt(f.rim.slice(1), 16) : 0, R1 = 0xff140a0e, R2 = (0xff000000 | (rim & 255) << 16 | rim & 0xff00 | rim >> 16) >>> 0, e1 = [];
  for (const i of solid) for (const k of [-1, 1, -SPW, SPW]) if (!d[i + k] && i + k > 0 && i + k < n) { d[i + k] = R1; e1.push(i + k); }
  if (rim) for (const i of e1) for (const k of [-1, 1, -SPW, SPW]) if (!d[i + k] && i + k > 0 && i + k < n) d[i + k] = R2;
  g.putImageData(im, 0, 0);
  return o.v;
};
const figure2 = (g, c, p, t, f = {}) => {
  const v = sprite(c, p, t, f), o = g.imageSmoothingEnabled, q = g.getTransform(); g.imageSmoothingEnabled = false;
  g.save(); if (Math.abs(Math.abs(q.a) - UP) < .01) g.setTransform(Math.sign(q.a) * UP, 0, 0, UP, Math.round(q.e), Math.round(q.f));
  g.drawImage(v, -AX / UP, -AY / UP, SPW / UP, SPH / UP); g.restore(); g.imageSmoothingEnabled = o;
};
