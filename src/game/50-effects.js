// Auras, beams, projectiles, slashes and the in-fight picture (world2).
// ---------- Powers ----------
const orbC = {}, rgb = (h) => { const n = parseInt(h.slice(1), 16); return (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255); };
const orbG = (c) => orbC[c] || (orbC[c] = paint(1, (g) => glow(g, 32, 32, 32, rgb(c)), 64, 64));
const bloom = (g, x, y, r, c, a = 1) => { const o = g.globalCompositeOperation, k = g.globalAlpha; g.globalCompositeOperation = "lighter"; g.globalAlpha = clamp(a, 0, 1); g.drawImage(orbG(c), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = o; g.globalAlpha = k; };
const bolt = (g, x1, y1, x2, y2, c, w = 2, j = 12) => { const p = [[x1, y1]]; for (let i = 1; i < 6; i++) p.push([lerp(x1, x2, i / 6) + (R() - .5) * j, lerp(y1, y2, i / 6) + (R() - .5) * j]); p.push([x2, y2]); for (const [k, v] of [[w * 2.4, c], [w, "#ffffff"]]) { g.strokeStyle = v; g.lineWidth = k; g.lineJoin = "miter"; g.beginPath(); p.forEach((q) => g.lineTo(q[0], q[1])); g.stroke(); } };
const RAINBOW = ["#ff3a4a", "#ff8a1f", "#ffe22a", "#3ee05a", "#22d8ff", "#4a6aff", "#c04aff", "#ff4ac0"];
const hueAt = (i) => RAINBOW[((i | 0) % 8 + 8) % 8];
// A rune: straight strokes on a 3 x 5 grid
const RUNES = [[0, 2, 0, -2, 1, -1, 0, 0], [-1, 2, 0, -2, 1, 2, -.5, 0, .5, 0], [-1, -2, 1, 0, -1, 0, 1, 2], [0, 2, 0, -2, -1, -1, 0, -2, 1, -1], [-1, 2, -1, -2, 1, 2, 1, -2], [-1, 0, 0, -2, 1, 0, 0, 2, -1, 0]];
const rune = (g, x, y, z, k, c) => { for (const [col, w] of [[c, z * .9], ["#ffffff", z * .35]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); const r = RUNES[k % RUNES.length]; for (let i = 0; i < r.length; i += 2) g[i ? "lineTo" : "moveTo"](x + r[i] * z, y + r[i + 1] * z); g.stroke(); } };
// Auras that are drawn as whole scenes, not rising particles
const AURAFX = {
  rainbow: (g, x, y, w, h, c, p) => {
    for (let i = 0; i < 4; i++) bloom(g, x, y - h * (.15 + i * .27), h * .5, hueAt(T / 9 + i * 2), .42 + p * .2);
    g.globalCompositeOperation = "source-over";
    // Solid bands of colour ripple around the whole body
    for (let k = 5; k >= 0; k--) { const rx = w * (1.15 + k * .17), ry = h * (.56 + k * .055), cy = y - h * .46; g.globalAlpha = .62; g.strokeStyle = hueAt(k - T / 6); g.lineWidth = w * .17; g.beginPath(); for (let i = 0; i <= 24; i++) { const an = Math.PI * .8 + i / 24 * Math.PI * 1.4, q = 1 + .07 * Math.sin(i * 1.3 + T * .16 + k); g[i ? "lineTo" : "moveTo"](x + Math.cos(an) * rx * q, cy + Math.sin(an) * ry * q); } g.stroke(); }
    for (let i = 0; i < (low() ? 14 : 28); i++) { const ph = (T * (.016 + i % 5 * .004) + i * .377) % 1, sx = ((i * .618) % 1 - .5) * 2, r = w * .26 * (1 - ph * .7), px = x + sx * w * (1.9 - ph * .7), py = y - ph * h * 1.2 + 4; g.globalAlpha = Math.min(1, (1 - ph) * 1.4); g.fillStyle = hueAt(i + T / 7); g.beginPath(); g.moveTo(px - r, py); g.lineTo(px + sx * 4, py - r * 4); g.lineTo(px + r, py); g.lineTo(px, py + r); g.fill(); }
  },
  rune: (g, x, y, w, h, c, p) => {
    const circle = (cx, cy, rx, ry, spin, a) => { g.globalAlpha = a; for (const [q, lw] of [[1, 2.6], [.84, 1.2], [.46, 1.4]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(cx, cy, rx * q, ry * q, 0, 0, TAU); g.stroke(); }
      const pt = (an, q) => [cx + Math.cos(an) * rx * q, cy + Math.sin(an) * ry * q]; g.lineWidth = 1.3; for (const off of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i <= 3; i++) g.lineTo(...pt(spin + off + i * TAU / 3, .84)); g.stroke(); }
      for (let i = 0; i < 12; i++) { const [px, py] = pt(-spin * 1.4 + i * TAU / 12, .92); g.fillStyle = "#ffffff"; g.fillRect(px - 1.2, py - 1.2, 2.4, 2.4); } };
    circle(x, y - h * .55, w * 2, w * 2, T * .012, .34 + p * .2); circle(x, y + 2, w * 1.9, h * .13, T * .03, .9);
    for (let i = 0; i < 7; i++) { const a = T * .022 + i * TAU / 7, px = x + Math.cos(a) * w * 1.6, py = y - h * (.5 + .3 * Math.sin(a * 2 + i)) , front = Math.sin(a); g.globalAlpha = .6 + .4 * front; rune(g, px, py, w * .13 * (1 + front * .25), i, c); }
  },
  cosmic: (g, x, y, w, h, c, p) => {
    bloom(g, x, y - h * .55, h * .8, "#5a2ad8", .4);
    for (let i = 0; i < (low() ? 16 : 30); i++) { const ph = (T * .008 + i * .377) % 1, px = x + Math.sin(i * 7.3) * w * 1.9, py = y - ((i * .618 + ph * .2) % 1) * h * 1.25, z = 1 + Math.max(0, Math.sin(T * .12 + i * 3)) * 2.4; g.globalAlpha = .9; g.fillStyle = i % 3 ? "#ffffff" : c; g.fillRect(px - z, py - .8, z * 2, 1.6); g.fillRect(px - .8, py - z, 1.6, z * 2); }
    for (let k = 0; k < 3; k++) { const rx = w * (1.5 + k * .25), ry = h * .13, tilt = (k - 1) * .5, a = T * (.05 - k * .012) + k * 2, cy = y - h * .52; g.globalAlpha = .55; g.strokeStyle = c; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, cy, rx, ry, tilt, 0, TAU); g.stroke(); const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; g.globalAlpha = 1; orb3(g, x + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt), 3.5 + k, ["#ff8ad8", "#8fe8ff", "#ffe88a"][k]); }
  },
  holy: (g, x, y, w, h, c, p) => {
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + Math.sin(T * .02 + i) * .05, len = h * (.95 + .25 * Math.sin(T * .08 + i * 2)), cy = y - h * .5; g.globalAlpha = .26 + p * .12; g.fillStyle = i % 2 ? c : "#fff2b0"; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(a - .09) * len, cy + Math.sin(a - .09) * len); g.lineTo(x + Math.cos(a + .09) * len, cy + Math.sin(a + .09) * len); g.fill(); }
    g.globalAlpha = 1; for (const [col, lw] of [[c, 6], ["#fffbe0", 2.4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y - h * 1.08 + Math.sin(T * .06) * 2, w * .8, h * .055, 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 12; i++) { const ph = (T * .007 + i * .377) % 1; g.globalAlpha = 1 - ph; g.fillStyle = "#fffbe0"; g.fillRect(x + Math.sin(i * 5.1 + T * .02) * w * 1.3, y - ph * h, 3, 3); }
  },
  petals: (g, x, y, w, h, c, p) => {
    for (let i = 0; i < (low() ? 14 : 24); i++) { const a = T * (.035 + i % 4 * .007) + i * 2.4, up = (T * .006 + i * .618) % 1, px = x + Math.cos(a) * w * (1 + up), py = y - up * h * 1.15 + Math.sin(a) * 6, z = w * .15; g.globalAlpha = Math.min(1, (1 - up) * 1.6); g.fillStyle = i % 3 ? c : "#ffd8ea"; g.beginPath(); g.ellipse(px, py, z * 1.5, z * .7, a * 1.7, 0, TAU); g.fill(); }
  }
};
// Aura styles for custom fighters. The roster always burns.
const auraFx = (g, x, y, w, h, c, pow, kind) => {
  if (pow <= 0 || kind == "none") return;
  if (AURAFX[kind]) { g.save(); if (kind != "petals") g.globalCompositeOperation = "lighter"; AURAFX[kind](g, x, y, w, h, c, pow); g.restore(); return; }
  bloom(g, x, y - h * .5, h * .85, kind == "shadow" ? "#6a2aa8" : c, .34 * pow + .08); g.save(); if (kind != "shadow") g.globalCompositeOperation = "lighter";
  const wet = kind == "water", n = (wet ? 20 : 8) + pow * 10 | 0;
  for (let i = 0; i < n; i++) {
    const ph = (T * (.012 + i % 5 * .003) + i * .377) % 1, px = x + ((i * .618 % 1) - .5) * 2 * w * 1.05 + Math.sin(T * .06 + i * 2) * 5, py = y - ph * h * 1.15, r = w * (wet ? .17 : .12) * (1.2 - ph * .6); g.globalAlpha = Math.min(1, (1 - ph) * Math.min(1, pow + .3)); g.fillStyle = i % 3 ? c : "#fff";
    if (kind == "ice") { g.beginPath(); g.moveTo(px, py - r * 2.4); g.lineTo(px + r * .8, py); g.lineTo(px, py + r * 1.6); g.lineTo(px - r * .8, py); g.fill(); }
    if (kind == "water") {
      if (i % 3 == 0) { g.strokeStyle = i % 2 ? c : "#e8fbff"; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, r, 0, TAU); g.stroke(); g.fillStyle = "#fff"; g.fillRect(px - r * .5, py - r * .5, 2, 2); }
      else { const fall = y - (1 - ph) * h * 1.15; g.beginPath(); g.moveTo(px, fall - r * 2.6); g.quadraticCurveTo(px + r * 1.4, fall, px, fall + r); g.quadraticCurveTo(px - r * 1.4, fall, px, fall - r * 2.6); g.fill(); }
    }
    if (kind == "stars") { const z = r * (.7 + .5 * Math.sin(T * .2 + i)); g.fillRect(px - z * 1.6, py - 1, z * 3.2, 2); g.fillRect(px - 1, py - z * 1.6, 2, z * 3.2); g.fillRect(px - z * .5, py - z * .5, z, z); }
    if (kind == "shadow") { g.fillStyle = i % 3 ? "#1a0a2c" : c; g.globalAlpha *= .7; g.beginPath(); g.ellipse(px, py, r * 1.9, r * 1.3, i, 0, TAU); g.fill(); }
    if (kind == "bolt" && i < 2 + pow * 3 && (T + i * 3) % 9 < 5) { const a = i * 2.4 + (T / 9 | 0), q = w * 1.1; bolt(g, x + Math.cos(a) * q, y - h * .45 + Math.sin(a) * h * .5, x + Math.cos(a + 1.3) * q, y - h * .45 + Math.sin(a + 1.3) * h * .5, c, 1.4, 16); }
  }
  // Two bands of water circle the body
  if (kind == "water") for (let k = 0; k < 2; k++) { g.globalAlpha = Math.min(1, pow + .35); const yy = y - h * (.22 + k * .34), a = T * .09 * (k ? -1 : 1); for (const [col, q] of [[c, 8], ["#e8fbff", 3]]) { g.strokeStyle = col; g.lineWidth = q; g.beginPath(); g.ellipse(x, yy + Math.sin(T * .07 + k * 3) * 4, w * (1.35 + k * .15), h * .1, 0, a, a + 4.2); g.stroke(); } }
  g.restore();
};
const flames = (g, x, y, w, h, c, pow, back, kind) => {
  if (kind && kind != "flames") { if (back) auraFx(g, x, y, w, h, c, pow, kind); return; }
  if (pow <= 0) return; bloom(g, x, y - h * .5, h * .85, c, .38 * pow + .1);
  g.save(); g.globalCompositeOperation = "lighter"; const n = (11 + pow * 11) * (low() ? .5 : 1) | 0;
  for (let i = 0; i < n; i++) { const ph = (T * (.018 + (i * 7 % 5) * .004) + i * .377) % 1, sx = ((i * .618 + (back ? 0 : .3)) % 1 - .5) * 2, r = w * .2 * (1 - ph * .75) * (.7 + pow * .4), px = x + sx * w * (1.02 - ph * .42) + Math.sin(T * .09 + i * 2) * 4, py = y - ph * h * (1.02 + pow * .22) + 4;
    g.globalAlpha = Math.min(1, (1 - ph) * .55 * Math.min(1, pow + .25)); g.fillStyle = c; g.beginPath(); g.moveTo(px - r, py); g.lineTo(px + sx * 4, py - r * 3.6); g.lineTo(px + r, py); g.lineTo(px, py + r); g.fill(); if (i % 3 == 0) { g.fillStyle = "#fff"; g.globalAlpha *= .6; g.beginPath(); g.moveTo(px - r * .4, py); g.lineTo(px, py - r * 1.7); g.lineTo(px + r * .4, py); g.fill(); } }
  g.restore();
};
const speed = (g, x, y, c, a = .5, n = 34) => { g.save(); g.globalAlpha = a; g.fillStyle = c; for (let i = 0; i < n; i++) { const q = i * TAU / n + Math.sin(i * 9.7 + (calm ? 0 : T >> 2)) * .09, r = 110 + (i * 53 % 70), w = .008 + (i * 31 % 10) * .0022; g.beginPath(); g.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r * .75); g.lineTo(x + Math.cos(q - w) * 900, y + Math.sin(q - w) * 900); g.lineTo(x + Math.cos(q + w) * 900, y + Math.sin(q + w) * 900); g.fill(); } g.restore(); };
let ghosts = [], flash = 0, motes = Array.from({ length: 40 }, () => ({ x: R() * 1200, y: R() * 330, v: .3 + R(), s: R() * 6, z: 1 + (R() * 2.4 | 0) }));
const ghost = (f, a = 1) => { if (low() || f.c.beast || f.c.zm || f.szk != null) return; if (ghosts.length > 9) ghosts.shift(); const v = sprite(f.c, f.p, T, f), c = document.createElement("canvas"); c.width = SPW; c.height = SPH; const g = c.getContext("2d"); g.drawImage(v, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = f.c.glow; g.globalAlpha = .78; g.fillRect(0, 0, SPW, SPH); ghosts.push({ c, x: f.x, y: f.y, d: f.dir, l: 14, a }); };
const shot2 = (p) => {
  const g = W, r = p.r, t = p.t, d = Math.sign(p.vx) || 1, k = p.k; (p.tr = p.tr || []).push([p.x, p.y]); if (p.tr.length > 9) p.tr.shift();
  g.save(); g.globalCompositeOperation = "lighter"; p.tr.forEach((q, i) => { g.globalAlpha = i / 16; g.fillStyle = p.c; const z = r * (.25 + i / 11); g.beginPath(); g.moveTo(q[0] - z, q[1] + FL); g.lineTo(q[0], q[1] + FL - z); g.lineTo(q[0] + z, q[1] + FL); g.lineTo(q[0], q[1] + FL + z); g.fill(); }); g.restore();
  bloom(g, p.x, p.y + FL, r * 3.4, p.c, .8); g.save(); g.translate(p.x, p.y + FL);
  if (newShots(g, p, d)) {}
  else if (k == "bubble") { orb3(g, 0, 0, r, "#1f86c8"); for (let i = 0; i < 5; i++) { const a = t * .16 + i * TAU / 5; lock(g, Math.cos(a) * r * .7, Math.sin(a) * r * .7, Math.cos(a - .9) * r * 1.75, Math.sin(a - .9) * r * 1.75, 5, i % 2 ? "#38c8ff" : "#bdf4ff", 4); } orb3(g, 0, 0, r * .72, "#38c8ff"); orb3(g, -2, -2, r * .34, "#e8fcff"); }
  else if (k == "bird") { g.scale(d * 1.35, 1.35); const q = Math.sin(t * .55) * 10; pg(g, [16, 0, 4, -5, -8, -14 - q, -20, -20 - q, -12, -4, -26, 2, -14, 3, -20, 10, -4, 6], "#141a36"); pg(g, [2, -3, -8, -12 - q, -16, -16 - q, -8, -3], "#5d8bff", 0); g.fillStyle = "#fff"; g.fillRect(8, -3, 3, 2.4); }
  else if (k == "letter") { g.rotate(Math.PI); pg(g, [-6, 26, 6, 26, 8, -8, 0, -36, -8, -8], "#161c3c"); pg(g, [0, 24, 5, 24, 6, -8, 0, -32], "#5d8bff", 0); pg(g, [-12, 26, 12, 26, 10, 31, -10, 31], "#d8304a", 1); }
  else if (k == "spore") { g.rotate(t * .16 * d); pg(g, [-r, -4, -r * .5, -r, r * .4, -r * .95, r, -r * .2, r * .8, r * .7, 0, r, -r * .8, r * .6], "#3a5c2c"); for (let i = 0; i < 4; i++) orb3(g, Math.cos(i * 1.57) * r * .5, Math.sin(i * 1.57) * r * .5, r * .26, "#ccff6a"); }
  else if (k == "ring") { for (const [z, a] of [[1.35, 0], [.95, 1]]) for (const [w, c] of [[7, "#8a1c52"], [4, p.c], [1.6, "#fff"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(-d * a * 9, 0, r * .5 * z, r * z + Math.sin(t * .6) * 3, 0, 0, TAU); g.stroke(); } g.globalCompositeOperation = "lighter"; bolt(g, 0, -r * 1.4, 0, r * 1.4, p.c, 1.4); }
  else if (k == "wave") { g.scale(d, 1); for (const [z, c] of [[1, "#b8701a"], [.86, "#ffd24a"], [.62, "#fffbe0"]]) { g.fillStyle = c; g.beginPath(); g.arc(-14, 0, 34 * z, -1.25, 1.25); g.quadraticCurveTo(6 * z, 0, -14 + 34 * z * .32, -34 * z * .95); g.fill(); } }
  else if (k == "needle") { g.rotate(Math.atan2(p.vy, p.vx)); pg(g, [-26, -2.6, 6, -3.4, 20, 0, 6, 3.4, -26, 2.6], "#ffe45a", 1); pg(g, [-10, -1, 16, 0, -10, 1], "#fff", 0); }
  else if (k == "steam") { const z = r * (1 + t * .05); g.rotate(t * .3); pg(g, [-z, 0, -z * .4, -z * .5, 0, -z * 1.2, z * .5, -z * .4, z * 1.2, 0, z * .4, z * .6, 0, z * 1.1, -z * .5, z * .4], "#e04a1a", 0); pg(g, [-z * .6, 0, 0, -z * .7, z * .7, 0, 0, z * .7], "#ffb53a", 0); pg(g, [-z * .3, 0, 0, -z * .35, z * .35, 0, 0, z * .35], "#fff6c8", 0); }
  else { g.scale(d * 1.2, 1.2); const q = 6 + Math.sin(t * .8) * 5; pg(g, [0, 0, -9, -q - 6, -15, -q, -5, 1, -13, q - 1, -7, q + 4], "#ffd27a", 0); pg(g, [6, 0, -1, -2.6, -7, 0, -1, 2.6], "#fff", 0); }
  g.restore();
  if (!paused && R() < .5) emit(p.x - d * r * .5, p.y + (R() - .5) * r, -p.vx * .1, -R(), 12, 16, p.c, 3);
};
const beamFx = (f, m) => {
  const g = W, o = beamOrig(f), [bx, by] = beamAt(f), lift = o == "eyes" ? 30 : 0, y = FL + f.y + by, x = f.x + f.dir * (bx + lift), age = f.t - m.s, k = Math.min(1, age / 6, (m.a - age) / 7), h = (52 + Math.sin(T * .9) * 6) * k, lead = o == "eyes" ? [.07, .12] : [.5, .3], drop = (u) => (FL - 82 - y) * Math.min(1, u / 190), d = f.dir, len = 700, GL = superTint(f) || f.c.glow; if (k <= 0) return;
  bloom(g, x + d * 90, y, 190, GL, .9); const wavy = (s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 28; i++) g.lineTo(x + d * i * len / 28, y + drop(i * len / 28) - h * s * (.5 + .13 * Math.sin(i * 1.7 - T * .9)) * Math.min(1, lead[0] + i * lead[1])); for (let i = 28; i >= 0; i--) g.lineTo(x + d * i * len / 28, y + drop(i * len / 28) + h * s * (.5 + .13 * Math.sin(i * 1.9 - T * .8 + 2)) * Math.min(1, lead[0] + i * lead[1])); g.fill(); };
  wavy(1.5, shade2(GL, -.55)); wavy(1.15, GL); wavy(.44, "#ffffff"); g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = GL; g.lineWidth = 3.4; for (const ph of [0, Math.PI]) { g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(x + d * i * 11, y + drop(i * 11) + Math.sin(i * .42 - T * .5 + ph) * h * .95 * Math.min(1, lead[0] + i * lead[1] * .4)); g.stroke(); } bolt(g, x, y, x + d * 260, y + drop(260) + (R() - .5) * 60, GL, 2, 34); g.restore();
  if (o != "eyes") { orb3(g, x, y, h * (o == "chest" ? .44 : .62), GL); orb3(g, x, y, h * (o == "chest" ? .26 : .36), "#ffffff"); } for (let i = 0; i < 2; i++) emit(x + d * R() * 400, y - FL + (R() - .5) * h, d * 6, (R() - .5) * 5, 14, 18, GL, 4);
};
const eyeBeam = (f, m) => {
  const g = W, age = f.t - m.s, k = Math.min(1, age / 6, (m.a - age) / 7), GL = superTint(f) || f.c.glow; if (k <= 0) return;
  const [bx, by] = beamAt(f), x = f.x + f.dir * (bx + 44), y = FL + f.y + by + (FL - 82 - (FL + f.y + by)) * 14 / 190;
  g.save(); g.lineCap = "round";
  for (const [ex, ey] of eyesOf(f)) { const px = f.x + f.dir * ex, py = FL + f.y + ey; for (const [w, v] of [[7, GL], [2.6, "#ffffff"]]) { g.strokeStyle = v; g.lineWidth = w * k; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); } bloom(g, px, py, 12, GL, k); g.fillStyle = "#ffffff"; g.fillRect(px - 2, py - 1.5, 4, 3); }
  g.restore();
};
const slash = (f, m) => {
  const gc = m.col || f.c.glow, g = W, k = clamp((f.t - m.s + 1) / (m.a + 2), 0, 1), r = m.re * 1.08; let y = -82, a0 = -1.25, a1 = .75; if (m.la) { y = -70; a0 = 1; a1 = -1.7; } else if (m.y1 < 50) { y = -24; a0 = -.55; a1 = .5; }
  g.save(); g.translate(f.x, f.y + FL); g.scale(f.dir, 1); g.globalCompositeOperation = "lighter"; const e = lerp(a0, a1, Math.min(1, k * 1.5)), s = lerp(a0, a1, Math.max(0, k * 1.2 - .35)), hv = m.d > 60;
  for (const [c, w, al] of [[gc, hv ? 30 : 17, .6], [gc, hv ? 18 : 10, .8], ["#ffffff", hv ? 8 : 5, 1]]) { g.globalAlpha = al * (1.15 - k); g.fillStyle = c; g.beginPath(); g.arc(4, y, r, s, e, e < s); const mid = (s + e) / 2; g.quadraticCurveTo(4 + Math.cos(mid) * (r - w * 1.9), y + Math.sin(mid) * (r - w * 1.9), 4 + Math.cos(s) * r, y + Math.sin(s) * r); g.fill(); }
  g.restore();
};
let flashC = null;
const white = (v) => { if (!flashC) { flashC = document.createElement("canvas"); flashC.width = SPW; flashC.height = SPH; } const k = flashC.getContext("2d"); k.globalCompositeOperation = "copy"; k.drawImage(v, 0, 0); k.globalCompositeOperation = "source-atop"; k.fillStyle = "#fff"; k.fillRect(0, 0, SPW, SPH); return flashC; };
const world2 = () => {
  const g = W; g.setTransform(PX, 0, 0, PX, 0, 0); g.imageSmoothingEnabled = true;
  const sx = calm ? 0 : (R() - .5) * shake * 1.3, sy = calm ? 0 : (R() - .5) * shake * 1.3; g.save(); g.translate(Math.round(sx / 1.5) * 1.5, Math.round(sy / 1.5) * 1.5);
  cineCamera(g, Math.round(cam / 1.5) * 1.5); const q = cam / (SW - VW || 1); g.drawImage(bgL[0], -120 * q, 0); g.drawImage(bgL[1], -220 * q, 0); const cx = Math.round(cam / 1.5) * 1.5; g.translate(-cx, 0); g.drawImage(bgL[2], 0, 0); g.drawImage(bgL[3], 0, 0);
  const mc = ST[stI].mc || ["#ff8a3a", "#7dffc8", "#ff4a3a"][stI], pow = [0, 1].map((s) => { const f = A(s), m = f.st == "atk" ? f.mv : null; return m && m.sup ? 1.7 : zoom && zoom.f == f ? 1.8 : fin && s == winner ? 1.5 : f.hp <= 0 ? 0 : m && m.rk == 4 ? 1.1 : teams[s].mt >= 300 ? .95 : teams[s].mt >= 100 ? .55 : .16; });
  const star = [0, 1].map(A).find((f) => f.st == "atk" && f.mv && f.mv.sup) || zoom && zoom.f || fin && A(winner);
  if (star) { g.fillStyle = "rgba(6,3,14,.74)"; g.fillRect(0, -20, SW, 400); bloom(g, star.x, FL - 80, 330, superGlow(star), .5); speed(g, star.x, FL - 80, superGlow(star), .34); g.fillStyle = superGlow(star); g.globalAlpha = .5; g.fillRect(0, FL + 3, SW, 1.5); g.globalAlpha = 1; }
  if (!low()) for (const p of motes) { p.y -= p.v; p.x += Math.sin(T * .02 + p.s) * .5; if (p.y < -5) { p.y = 330; p.x = R() * SW; } g.fillStyle = mc; g.globalAlpha = .35 + .4 * Math.sin(T * .06 + p.s); g.fillRect(p.x, p.y, p.z * 1.5, p.z * 1.5); } g.globalAlpha = 1;
  const fl = [A(0), A(1)].sort((a, b) => (a.st == "atk") - (b.st == "atk"));
  for (const f of fl) if (!f.gone) { g.fillStyle = "#0009"; g.beginPath(); g.ellipse(f.x, FL + 6, Math.max(8, 38 * f.c.w * (1 + f.y * .003)), 6, 0, 0, TAU); g.fill(); }
  g.imageSmoothingEnabled = false; for (const h of ghosts) { if (!paused && !stop) h.l--; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.max(0, h.l / 14) * .5 * h.a; g.translate(h.x, h.y + FL); g.scale(h.d, 1); g.drawImage(h.c, -AX / UP, -AY / UP, SPW / UP, SPH / UP); g.restore(); } ghosts = ghosts.filter((h) => h.l > 0); g.imageSmoothingEnabled = true;
  for (const f of fl) {
    if (f.gone) continue; const m = f.st == "atk" ? f.mv : null, pw = pow[f.side], hot = pw > .5, active = m && f.t >= m.s && f.t < m.s + m.a;
    if (!(f.hideT > 0 || f.fadeT > 0 || drawScale(f) < .1)) flames(g, f.x, f.y + FL, (40 * f.c.w * .7 + 16) * drawScale(f), 120 * f.c.s * (f.szk ?? 1), (f.st == "atk" && f.mv.sup ? superGlow(f) : f.c.glow), pw, true, f.c.fx);
    if (m && !paused && T % 4 == 0 && (m.go || m.tele || m.leap || m.rise || m.sup)) ghost(f);
    if (m && m.sup == "beam" && active) beamFx(f, m);
    f.noShield = pr.some((p) => p.k == "shield" && p.s == f.side);
    if (f.flying) { const w = 40 * f.fuel / 330; g.fillStyle = "#120a1c"; g.fillRect(f.x - 21, f.y + FL + 9, 42, 5); g.fillStyle = f.c.glow; g.fillRect(f.x - 20, f.y + FL + 10, w, 3); }
    // Gathering energy before a special
    if (m && m.rk >= 4 && f.t < m.s) { const at = m && m.sup == "beam" && beamOrig(f) != "hands" ? beamAt(f) : [30, -78], y = f.y + FL + at[1], x = f.x + f.dir * at[0], k = f.t / m.s; bloom(g, x, y, (at[1] < -100 ? 18 : 46) * k + 12, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), .95); for (let i = 0; i < 6; i++) { const a = i * 1.05 + T * .1, r = 54 * (1 - (k + i * .16) % 1); g.fillStyle = "#fff"; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 3); } }
    g.save(); if (f.inv > 0 && !zoom && f.st != "atk" && T % 4 < 2) g.globalAlpha = .5; if (f.c.alpha < 1) g.globalAlpha *= f.c.alpha; if (f.fadeT > 0) g.globalAlpha = .16; if (f.hideT > 0) g.globalAlpha = 0; g.translate(f.x + (stop && f.st == "hit" ? T % 2 ? 3 : -3 : 0), f.y + FL); if (fin && f.shr < 1) { g.translate(0, -55); g.scale(f.shr, f.shr); g.translate(0, 55); } g.scale(f.dir, 1); f.rim = hot ? f.c.glow : ""; if (drawScale(f) != 1) g.scale(drawScale(f), drawScale(f));
    if (f.c.beast) beastForm(g, f); else figure2(g, sizeSheet(f), f.p, T, f);
    if (f.fl > 0 && !f.c.beast) { g.globalCompositeOperation = "lighter"; g.globalAlpha = calm ? .15 : .42; g.imageSmoothingEnabled = false; g.drawImage(white(sprite(sizeSheet(f), f.p, T, f)), -AX / UP, -AY / UP, SPW / UP, SPH / UP); g.imageSmoothingEnabled = true; } g.restore();
    if (pw > .9 && drawScale(f) >= .1) { flames(g, f.x, f.y + FL, 34, 90, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), pw * .35, false, f.c.fx); if (T % 7 < 3) { g.save(); g.globalCompositeOperation = "lighter"; const a = R() * TAU; bolt(g, f.x + Math.cos(a) * 34, f.y + FL - 60 + Math.sin(a) * 50, f.x + Math.cos(a + 1) * 44, f.y + FL - 60 + Math.sin(a + 1) * 60, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), 1.4, 16); g.restore(); } }
    if (m && !m.sh && !m.ray && !m.sky && !SUPERFX[m.sup] && m.sup != "beam" && m.sup != "rain" && f.t >= m.s && f.t < m.s + m.a + 3) {
      if (m.sup == "flurry") { for (let i = 0; i < 4; i++) { const x = f.x + f.dir * (36 + R() * 66), y = f.y + FL - 40 - R() * 80; bloom(g, x, y, 26, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), .8); pg(g, [x - 13, y, x - 3, y - 4, x, y - 15, x + 3, y - 4, x + 13, y, x + 3, y + 4, x, y + 15, x - 3, y + 4], "#fff", 0); } } else if (m.rise) { g.save(); g.globalCompositeOperation = "lighter"; for (const [w, c, a] of [[62, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), .4], [34, (m && m.sup || zoom && zoom.f == f ? superGlow(f) : f.c.glow), .6], [14, "#fff", .8]]) { g.globalAlpha = a * clamp(1 - (f.t - m.s) / (m.a + 3), 0, 1); g.fillStyle = c; g.beginPath(); g.moveTo(f.x - w / 2, FL + 4); g.lineTo(f.x - w * .2 + f.dir * 22, -20); g.lineTo(f.x + w * .2 + f.dir * 22, -20); g.lineTo(f.x + w / 2, FL + 4); g.fill(); } g.restore(); slash(f, m); }
      else if (m.go) { bloom(g, f.x + f.dir * 34, f.y + FL - 70, 74, f.c.glow, .9); g.save(); g.globalCompositeOperation = "lighter"; g.translate(f.x + f.dir * 50, f.y + FL - 70); g.scale(f.dir, 1); for (const [z, c, a] of [[1, f.c.glow, .6], [.6, "#fff", .8]]) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(24 * z, 0); g.lineTo(-20, -44 * z); g.lineTo(-120 * z, -20 * z - Math.sin(T) * 8); g.lineTo(-40, 0); g.lineTo(-120 * z, 24 * z + Math.cos(T) * 8); g.lineTo(-20, 44 * z); g.fill(); } g.restore(); }
      else slash(f, m);
    }
  }
  for (const f of fl) if (!f.gone && f.st == "atk" && f.mv.ray && f.t >= f.mv.s && f.t < f.mv.s + f.mv.a) rayFx(f, f.mv);
  for (const f of fl) if (!f.gone && f.st == "atk" && f.mv.sup == "beam" && beamOrig(f) == "eyes" && f.t >= f.mv.s && f.t < f.mv.s + f.mv.a) eyeBeam(f, f.mv);
  for (const f of fl) if (!f.gone && f.st == "atk" && f.c.custom && !f.c.beast) drawArc(g, f);
  for (const f of fl) if (!f.gone) webWrap(g, f);
  for (const p of pr) shot2(p);
  engineFx(g);
  magicFx(g);
  g.save(); for (const p of fx) {
    const k = p.l / p.m;
    if (p.k == "b") { const r = p.r * (1.5 - k * .6), y = p.y + FL; if (!low()) bloom(g, p.x, y, r * 1.9, p.c, k); g.save(); g.translate(p.x, y); if (p.r >= 28) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = k; g.strokeStyle = p.c; g.lineWidth = 7 * k + 1; g.beginPath(); g.ellipse(0, 0, r * (2.2 - k * 1.4), r * (1.7 - k * 1.1), 0, 0, TAU); g.stroke(); g.restore(); } g.rotate(p.a);
      for (const [z, c] of [[1, p.c], [.62, "#fff"]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, w = (i % 2 ? .24 : i % 4 ? .7 : 1.25) * r * z * Math.min(1, k * 1.8); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); } g.fill(); } g.restore(); }
    else { const z = p.r * Math.min(1, k * 2) * 1.25, l = Math.min(3, Math.hypot(p.vx, p.vy) * .4); g.globalCompositeOperation = "lighter"; g.strokeStyle = p.c; g.lineWidth = z; g.beginPath(); g.moveTo(p.x, p.y + FL); g.lineTo(p.x - p.vx * l, p.y + FL - p.vy * l); g.stroke(); g.fillStyle = "#fff"; g.fillRect(p.x - z / 4, p.y + FL - z / 4, z / 2, z / 2); g.globalCompositeOperation = "source-over"; }
  } g.restore(); finDraw(g); g.restore();
  if (flash > 0) { if (!calm) { g.fillStyle = "rgba(255,250,235," + flash / 12 + ")"; g.fillRect(0, 0, VW, VH); } flash--; }
};
// Blazing logo lettering
const logo = (...a) => pixelLogo(...a);
