// Extra supers (Earth hurl, the thing from the deep) and the sonar and bat auras.

const sst = (f, c) => ({ id: "", sup: true, c1: superTint(f) || c, c2: "#ffffff", trail: "none", portal: "swirl", ward: "bubble", ring: "spiral", rune: "waves", spark: "shard", impact: "burst", glow: 1 });

const SUPERFX = {
  quake: (f) => place(f, "squake", 92, { st: sst(f, "#c8904a"), x: f.x, step: (e, o) => {
    if (e.t < 70) shake = Math.max(shake, 4);
    // Three slabs are torn out of the floor, one after another, and thrown in an arc
    for (let i = 0; i < 3; i++) if (e.t == 30 + i * 18) {
      const x = e.f.x + e.dir * 34, y = -130, T0 = 26, g = .5;
      fire({ s: e.side, x, y, vx: clamp((o.x - x) / T0, -16, 16), vy: (o.y - 60 - y) / T0 - g * T0 / 2, g, r: 36, d: 88, l: 90, t: 0, k: "magic", c: "#a8784a", c2: e.st.c1, st: e.st, shape: "slab", su: 1 });
      burst2(x, y + 40, "#8a6038", 50); shake = 12; S.proj();
    }
  } }),
  abyss: (f) => { const o = A(1 - f.side); place(f, "sabyss", 112, { st: sst(f, "#38e0a0"), x: clamp(o.x + f.dir * 150, 90, SW - 90), step: (e, q) => {
    if (e.t < 30) shake = Math.max(shake, 6);
    if ((e.t == 40 || e.t == 56 || e.t == 72 || e.t == 90) && Math.abs(q.x - e.x) < 310) {
      const last = e.t == 90; shake = last ? 14 : 8; burst2(q.x, q.y - 60, e.st.c1, 60);
      rhit(e, q, last ? 96 : 54, { rk: 5, kb: last ? 9 : .5, st: 24, ...(last ? { la: -10 } : {}) });
    }
  } }); }
};

const slab = (g, t, c) => {
  g.rotate(t * .12);
  pg(g, [-34, -14, -14, -34, 12, -28, 36, -10, 28, 22, 4, 34, -26, 24], "#7a5434", 2.4);
  pg(g, [-34, -14, -14, -34, 12, -28, 36, -10, 14, -12, -8, -18], "#a8784a", 0); pg(g, [-28, 18, -10, 8, 8, 30, 4, 34, -26, 24], "#5a3a24", 0);
  pg(g, [-22, -24, -14, -38, -4, -30, 6, -36, 12, -28, -4, -24], "#5aa04a", 1.4); bloom(g, 0, 0, 52, c, .35);
};

const tentacle = (g, x0, y0, x1, y1, w, t, bend) => {
  const n = 12, L = [], R2 = [];
  for (let i = 0; i <= n; i++) { const k = i / n, wob = Math.sin(t * .16 + k * 5 + bend) * 12 * k, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * bend * 12 + wob, q = w * (1 - k * .88); L.push(x, y - q); R2.unshift(x, y + q); }
  pg(g, [...L, ...R2], "#2e6a5a", 2);
  g.fillStyle = "#9ad8b0"; for (let i = 2; i < n; i += 2) g.fillRect(L[i * 2] - 2, L[i * 2 + 1] + w * (1 - i / n * .88) * 1.3, 4, 4);
};
const deepOne = (g, e) => {
  const f = A(e.side), o = A(1 - e.side), x = e.x, c = e.st.c1, open = Math.min(1, e.t / 14, (e.life - e.t) / 12), rise = clamp((e.t - 10) / 24, 0, 1) * clamp((e.life - 4 - e.t) / 16, 0, 1), d = -e.dir;
  // The portal
  g.save(); g.globalCompositeOperation = "lighter"; bloom(g, x, FL, 170 * open, c, .8); g.restore();
  g.fillStyle = "#04100e"; g.beginPath(); g.ellipse(x, FL + 4, 128 * open, 22 * open, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) ringAt(g, x, FL + 4, (128 - i * 26) * open, (22 - i * 4) * open, i == 1 ? "#ffffff" : c, 3, e.t * .12 * (i % 2 ? -1 : 1), e.t * .12 * (i % 2 ? -1 : 1) + 4.6);
  if (rise <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 600, -100, 1200, FL + 108); g.clip(); g.translate(x, FL + 6 + (1 - rise) * 290); g.scale(d, 1);
  const q = Math.sin(e.t * .1), br = Math.sin(e.t * .07) * 4;
  for (const s of [-1, 1]) pg(g, [s * 30, -150, s * 90, -250 - q * 14, s * 128, -196, s * 108, -200, s * 118, -140 - q * 8, s * 90, -156, s * 84, -96, s * 44, -100], "#1c4438", 2.4);
  pg(g, [-78, 10, -70, -90, -48, -140 + br, 48, -140 + br, 70, -90, 78, 10], "#2e6a5a", 3); pg(g, [-38, 8, -30, -90, 30, -90, 38, 8], "#4a9078", 0);
  for (const s of [-1, 1]) { pg(g, [s * 56, -128, s * 100, -96, s * 108, -40 + q * 6, s * 88, -38 + q * 6, s * 78, -84, s * 52, -96], "#28594c", 2.4); for (let i = 0; i < 3; i++) pg(g, [s * (86 + i * 9), -42 + q * 6, s * (90 + i * 11), -16 + q * 6, s * (96 + i * 8), -42 + q * 6], "#e8e0c0", 1.4); }
  g.translate(0, br);
  pg(g, [-40, -140, -54, -178, -44, -222, -14, -242, 18, -240, 46, -218, 54, -176, 40, -140, 0, -132], "#2e6a5a", 3); pg(g, [-40, -200, -20, -232, 8, -236, -8, -222, -28, -196], "#4a9078", 0);
  for (const [ex, ey, r] of [[-20, -182, 8], [24, -182, 8], [-32, -200, 4], [36, -200, 4]]) { orb3(g, ex, ey, r, "#ffe04a"); g.fillStyle = "#160d14"; g.fillRect(ex - 1.5, ey - r * .7, 3, r * 1.4); bloom(g, ex, ey, r * 3, "#ffe04a", .5); }
  for (let i = 0; i < 6; i++) { const bx = -30 + i * 12; tentacle(g, bx, -164, bx + Math.sin(e.t * .11 + i) * 16 + (i - 2.5) * 6, -86 - (i % 2) * 16, 9, e.t + i * 9, i % 2 ? 2 : -2); }
  g.restore();
  // Tentacles lash out at the rival in time with each hit
  for (const [at, dy, bend] of [[40, -30, -5], [56, -96, 4], [72, -10, -6], [90, -60, 3]]) { const k = 1 - Math.abs(e.t - at) / 13; if (k > 0) tentacle(g, x + d * 40, FL - 40 - (at % 7) * 8, lerp(x + d * 40, o.x, Math.min(1, k * 1.25)), lerp(FL - 80, o.y + FL + dy - 30, Math.min(1, k * 1.25)), at == 90 ? 30 : 20, e.t, bend); }
};
Object.assign(GFX, {
  sabyss: deepOne,
  squake: (g, e) => {
    const x = e.x, a = Math.min(1, (e.life - e.t) / 16); g.globalAlpha = a;
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, len = Math.min(1, e.t / 20) * (40 + i * 14); line(g, [x, FL + 3, x + s * len * .5, FL + 3 + (i % 3) * 4, x + s * len, FL + 1 + (i % 4) * 3], "#160d14", 4); }
    for (let i = 0; i < 12; i++) { const ph = (e.t * .025 + i * .27) % 1; pg(g, [x - 70 + i * 13, FL - ph * 90, x - 64 + i * 13, FL - 8 - ph * 90, x - 58 + i * 13, FL - ph * 90], "#8a6038", 1); }
    const k = (e.t - 8) % 18; if (e.t >= 12 && e.t < 62 && k >= 0) { const q = Math.min(1, k / 12); g.save(); g.translate(e.f.x + e.dir * 34, FL + 20 - q * 150); slab(g, q * 3, e.st.c1); g.restore(); }
  }
});

Object.assign(AURAFX, {
  sonar: (g, x, y, w, h, c, p) => {
    const cy = y - h * .55; bloom(g, x, cy, h * .55, c, .22);
    for (let i = 0; i < 4; i++) { const q = (T * .014 + i / 4) % 1, rx = w * (.5 + q * 2.4), ry = h * (.2 + q * .55); g.globalAlpha = (1 - q) * (.75 + p * .25); g.strokeStyle = c; g.lineWidth = 4 * (1 - q) + 1; for (const s of [0, Math.PI]) { g.beginPath(); g.ellipse(x, cy, rx, ry, 0, s - .85, s + .85); g.stroke(); } g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.ellipse(x, cy, rx * .9, ry * .9, 0, -.6, .6); g.stroke(); g.beginPath(); g.ellipse(x, cy, rx * .9, ry * .9, 0, Math.PI - .6, Math.PI + .6); g.stroke(); }
    g.globalAlpha = .8; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); for (let i = -20; i <= 20; i++) g.lineTo(x + i * w * .09, y + 2 + Math.sin(i * 1.4 - T * .4) * 6 * (1 - Math.abs(i) / 22)); g.stroke();
  },
  bats: (g, x, y, w, h, c, p) => {
    bloom(g, x, y - h * .5, h * .75, c, .2); g.globalCompositeOperation = "source-over";
    for (let i = 0; i < (low() ? 7 : 12); i++) {
      const a = T * (.028 + i % 4 * .006) * (i % 2 ? 1 : -1) + i * 2.4, up = (i * .618 + T * .002) % 1, px = x + Math.cos(a) * w * (1.5 + i % 3 * .4), py = y - h * (.12 + up * 1.05) + Math.sin(a * 2) * 9, z = w * (.15 + i % 3 * .03) * (1 + Math.sin(a) * .2), flap = Math.sin(T * .45 + i * 1.7) * z;
      g.globalAlpha = .95; pg(g, [px, py - z * .5, px - z * .35, py - z * 1.1, px - z * .5, py - z * .35, px - z * 2.6, py - flap, px - z * 1.6, py + z * .25, px - z * 1.1, py, px - z * .5, py + z * .6, px, py + z * .35, px + z * .5, py + z * .6, px + z * 1.1, py, px + z * 1.6, py + z * .25, px + z * 2.6, py - flap, px + z * .5, py - z * .35, px + z * .35, py - z * 1.1], "#1a1024", 1.2);
      g.strokeStyle = c; g.lineWidth = .9; g.beginPath(); g.moveTo(px - z * 2.6, py - flap); g.lineTo(px - z * .5, py - z * .35); g.lineTo(px, py - z * .5); g.lineTo(px + z * .5, py - z * .35); g.lineTo(px + z * 2.6, py - flap); g.stroke();
      g.fillStyle = c; g.fillRect(px - 2, py - z * .3, 1.6, 1.6); g.fillRect(px + .6, py - z * .3, 1.6, 1.6);
    }
  }
});
