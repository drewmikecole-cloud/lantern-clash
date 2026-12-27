// The harbour scene behind the title, menu and fighter select.
// ---------- Cinematic front end: one harbour scene shared by title, menu and fighter select ----------
// kt: 0 looks up at the sky (title), 1 looks at the pier (menu). kz: 0 wide shot, 1 pushed in on the fighters.
let kt = 0, kz = 0, art = null, mouse = null, lag = false;
const LW = 1400, LY = 70, LH = 480, TOPY = 318;
const ease = (t) => t * t * (3 - 2 * t);
const paint = (q, fn, w = LW, h = LH) => {
  const c = document.createElement("canvas");
  c.width = w * q; c.height = h * q;
  const g = c.getContext("2d");
  g.scale(q, q);
  if (w == LW) g.translate(LW / 2, LY);
  fn(g);
  return c;
};
const glow = (g, x, y, r, c, a = 1) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, "rgba(" + c + "," + a + ")"); q.addColorStop(.35, "rgba(" + c + "," + a * .42 + ")"); q.addColorStop(1, "rgba(" + c + ",0)");
  g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
};
const vgrad = (g, y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
const paperLantern = (g, x, y, r, c) => {
  glow(g, x, y, r * 3.4, "255,170,80", .4);
  const q = g.createRadialGradient(x - r * .2, y + r * .2, r * .1, x, y, r * 1.25);
  q.addColorStop(0, "#fff3c4"); q.addColorStop(.45, c); q.addColorStop(1, shade2(c, -.55));
  g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * 1.18, 0, 0, TAU); g.fill();
  g.strokeStyle = "#3a120a55"; g.lineWidth = Math.max(.5, r * .06);
  for (const k of [-.6, -.2, .2, .6]) { g.beginPath(); g.ellipse(x, y + k * r * 1.1, r * Math.sqrt(1 - k * k), r * .16, 0, 0, Math.PI); g.stroke(); }
  g.fillStyle = "#1c0f12"; g.fillRect(x - r * .42, y - r * 1.32, r * .84, r * .24); g.fillRect(x - r * .42, y + r * 1.08, r * .84, r * .22); g.fillRect(x - r * .05, y + r * 1.2, r * .1, r * .7);
};
const makeArt = () => {
  let sd = 4242;
  const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const sky = paint(1, (g) => {
    g.fillStyle = vgrad(g, -70, 260, "#08202f", "#123f50", "#4c6f73", "#d98650", "#ffc982"); g.fillRect(-LW / 2, -LY, LW, LH);
    for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(255,244,214," + (.15 + rn() * .6) + ")"; const z = .5 + rn(); g.fillRect((rn() - .5) * LW, -70 + rn() * rn() * 190, z, z); }
    glow(g, 70, 226, 380, "255,196,120", .75); glow(g, 70, 226, 120, "255,240,200", .95);
    // Cloud banks, lit from the sun side
    for (let b = 0; b < 17; b++) {
      const x = (rn() - .5) * LW, y = 20 + rn() * 175, w = 70 + rn() * 150, lit = Math.max(0, 1 - Math.abs(x - 70) / 620) * (y / 200);
      for (let i = 0; i < 24; i++) {
        const a = (rn() - .5) * 2, px = x + a * w, py = y + (rn() - .5) * 15 * (1 - a * a), r = 12 + rn() * 28 * (1 - Math.abs(a) * .6);
        g.save(); g.translate(px, py); g.scale(1.9, .5); glow(g, 0, 4, r, "255,186,120", .10 + lit * .2); glow(g, 0, -5, r, "28,62,78", .15); g.restore();
      }
    }
  });
  const ridge = (g, base, amp, c0, c1, f, ph) => {
    g.beginPath(); g.moveTo(-LW / 2, 260);
    for (let x = -LW / 2; x <= LW / 2; x += 5) {
      const h = Math.abs(Math.sin(x * f + ph)) * .55 + Math.abs(Math.sin(x * f * 2.3 + ph * 2)) * .28 + Math.abs(Math.sin(x * f * 5.7 + ph)) * .12 + rn() * .05;
      g.lineTo(x, base - amp * h * (.55 + .45 * Math.min(1, Math.abs(x - 70) / 330)));
    }
    g.lineTo(LW / 2, 260); g.closePath(); g.fillStyle = vgrad(g, base - amp, 250, c0, c1); g.fill();
  };
  const hills = paint(1.5, (g) => {
    ridge(g, 238, 120, "#5d7377", "#e2a070", .0062, 1.2);
    ridge(g, 242, 88, "#33565f", "#b97f62", .0094, 2.6);
    ridge(g, 245, 50, "#1d414b", "#7d6256", .015, .4);
  });
  const mid = paint(1.5, (g) => {
    // Water
    g.fillStyle = vgrad(g, 238, 400, "#f0a868", "#a8765c", "#2b5c66", "#0d333e", "#082029"); g.fillRect(-LW / 2, 238, LW, 180);
    for (let i = 0; i < 520; i++) {
      const y = 240 + rn() * rn() * 160, d = (y - 236) / 60, x = (rn() - .5) * LW;
      g.fillStyle = rn() > .5 ? "rgba(255,214,150," + .22 / (1 + Math.abs(x - 70) / 160) + ")" : "rgba(6,34,44,.28)";
      g.fillRect(x, y, (8 + rn() * 34) * (.4 + d * .6), .6 + d * .9);
    }
    for (let i = 0; i < 90; i++) { const y = 239 + i * 1.7; g.fillStyle = "rgba(255,232,176," + .5 * (1 - i / 95) + ")"; const w = (10 + rn() * 34) * (1 + i / 60); g.fillRect(70 - w / 2 + (rn() - .5) * 26, y, w, .9); }
    // Harbour town on both shores
    const town = (x0, x1, up) => {
      for (let x = x0; x < x1;) {
        const w = 13 + rn() * 20, h = 13 + rn() * up, y = 243;
        g.fillStyle = vgrad(g, y - h - 14, y, "#17323b", "#33383c"); g.fillRect(x, y - h, w, h + 2);
        g.beginPath(); g.moveTo(x - 3, y - h); g.quadraticCurveTo(x + w * .3, y - h - 4, x + w / 2, y - h - 10 - rn() * 5); g.quadraticCurveTo(x + w * .7, y - h - 4, x + w + 3, y - h); g.fillStyle = "#10262e"; g.fill();
        for (let q = y - h + 4; q < y - 4; q += 6) for (let p = x + 3; p < x + w - 3; p += 5) if (rn() > .45) { g.fillStyle = rn() > .3 ? "#ffd27a" : "#ff9f4f"; g.fillRect(p, q, 2, 2.8); g.fillStyle = "rgba(255,200,110,.16)"; g.fillRect(p - .5, 246 + (y - q) * .5, 3, 5); }
        x += w + rn() * 3;
      }
    };
    town(-LW / 2, -130, 46); town(262, LW / 2, 52);
    // Landmark: a sea arch carrying one enormous lantern
    const rock = (p, c) => { g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.fillStyle = c; g.fill(); };
    const o = [[-92, 252], [-84, 222], [-90, 196], [-74, 168], [-78, 142], [-60, 112], [-52, 84], [-28, 62], [-4, 52], [22, 34], [54, 40], [82, 30], [112, 44], [140, 50], [164, 74], [188, 92], [196, 124], [214, 150], [210, 182], [226, 212], [222, 234], [236, 252]];
    const n = [[176, 252], [170, 222], [174, 192], [160, 160], [152, 128], [130, 106], [102, 92], [72, 88], [42, 92], [16, 104], [-4, 128], [-14, 158], [-26, 188], [-22, 218], [-34, 252]];
    rock([...o, ...n], vgrad(g, 30, 252, "#21424a", "#17323a", "#3a3f41"));
    g.save(); g.beginPath(); [...o, ...n].forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.clip();
    for (let i = 0; i < 230; i++) { const x = -95 + rn() * 335, y = 30 + rn() * 225, s = 5 + rn() * 15; rock([[x, y], [x + s * .7, y - s * .5], [x + s, y + s * .4], [x + s * .2, y + s]], rn() > .55 ? "rgba(255,190,120,.05)" : "rgba(4,18,26,.2)"); }
    g.lineWidth = 5; g.strokeStyle = "rgba(255,186,104,.5)"; g.beginPath(); n.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.stroke();
    g.restore();
    for (let i = 0; i < 46; i++) { const j = 4 + (rn() * 15 | 0), a = o[j], b = o[j + 1] || a, q = rn(); g.fillStyle = "#12302f"; g.beginPath(); g.ellipse(lerp(a[0], b[0], q), lerp(a[1], b[1], q) - 1, 5 + rn() * 7, 3 + rn() * 3, 0, 0, TAU); g.fill(); }
    for (const [a, z] of [[-92, 60], [174, 64]]) {
      for (let i = 0; i < 26; i++) { const w = z * (1.05 - i / 40) * (.75 + rn() * .4); g.fillStyle = "rgba(10,38,48," + .55 * (1 - i / 27) + ")"; g.fillRect(a + z / 2 - w / 2 + (rn() - .5) * 10, 251 + i * 1.9, w, 1.5); }
      for (let i = 0; i < 13; i++) { const x = a - 9 + rn() * (z + 18), s = 5 + rn() * 9; g.fillStyle = rn() > .5 ? "#15303a" : "#1d3a42"; g.beginPath(); g.moveTo(x - s, 254); g.lineTo(x - s * .5, 254 - s * .8); g.lineTo(x + s * .4, 254 - s); g.lineTo(x + s, 254); g.fill(); }
      g.fillStyle = "rgba(255,220,164,.5)"; for (let i = 0; i < 12; i++) g.fillRect(a - 14 + rn() * (z + 16), 253 + rn() * 3, 5 + rn() * 14, .9);
    }
    g.strokeStyle = "#1a1518"; g.lineWidth = 2.2; for (const d of [-13, 13]) { g.beginPath(); g.moveTo(72 + d * 1.6, 89); g.lineTo(72 + d, 118); g.stroke(); }
    paperLantern(g, 72, 157, 32, "#ff8a3a");
    // Boats
    for (const [x, y, s, d] of [[-250, 268, 1.1, 1], [318, 262, .8, -1], [440, 284, 1.4, -1], [-430, 288, 1.5, 1]]) {
      g.save(); g.translate(x, y); g.scale(s * d, s); g.fillStyle = "#0b2029";
      g.beginPath(); g.moveTo(-30, -4); g.quadraticCurveTo(0, 7, 34, -9); g.lineTo(24, 5); g.lineTo(-22, 6); g.fill(); g.fillRect(-2, -46, 2, 46);
      g.fillStyle = "#26444a"; g.beginPath(); g.moveTo(1, -44); g.quadraticCurveTo(25, -26, 21, -8); g.lineTo(1, -10); g.fill(); g.strokeStyle = "#0b2029"; g.lineWidth = .8; for (const k of [-34, -25, -17]) { g.beginPath(); g.moveTo(1, k); g.lineTo(17, k + 5); g.stroke(); }
      paperLantern(g, -18, -13, 3.6, "#ffb347"); g.restore();
    }
  });
  const pier = paint(1.5, (g) => {
    const post = (x, h, w) => { g.fillStyle = "#0b1a20"; g.fillRect(x - w / 2, 300 - h, w, h + 6); g.fillStyle = "rgba(255,176,98,.5)"; g.fillRect(x + (x < 70 ? w / 2 - 1.3 : -w / 2), 300 - h, 1.3, h); g.fillStyle = "#0b1a20"; g.fillRect(x - w * .9, 297 - h, w * 1.8, 4); };
    for (let x = -665; x < 700; x += 38) post(x, 24, 4);
    g.strokeStyle = "#0b1a20"; g.lineWidth = 2; for (let x = -665; x < 700; x += 38) for (const k of [0, 9]) { g.beginPath(); g.moveTo(x, 279 + k); g.quadraticCurveTo(x + 19, 285 + k, x + 38, 279 + k); g.stroke(); }
    // Deck
    g.fillStyle = vgrad(g, 296, 410, "#b2663d", "#6e3f2c", "#331f1e", "#1a1216"); g.fillRect(-LW / 2, 298, LW, 112);
    for (let i = -75; i < 75; i++) {
      g.beginPath(); g.moveTo(70 + i * 15, 299); g.lineTo(70 + (i + 1) * 15, 299); g.lineTo(70 + (i + 1) * 27, 410); g.lineTo(70 + i * 27, 410); g.fillStyle = rn() > .5 ? "rgba(255,186,110," + rn() * .13 + ")" : "rgba(10,8,14," + rn() * .24 + ")"; g.fill();
      g.strokeStyle = "rgba(12,8,12,.65)"; g.lineWidth = 1; g.beginPath(); g.moveTo(70 + i * 15, 299); g.lineTo(70 + i * 27, 410); g.stroke();
      const y = 303 + rn() * rn() * 90; g.fillStyle = "rgba(12,8,12,.55)"; g.fillRect(70 + i * lerp(15, 27, (y - 299) / 111), y, lerp(15, 27, (y - 299) / 111), 1.1);
    }
    g.fillStyle = "#ffcf92"; g.fillRect(-LW / 2, 297.4, LW, 1.4);
    g.save(); g.translate(70, 312); g.scale(3.4, .5); glow(g, 0, 0, 90, "255,190,110", .42); g.restore();
    for (const x of [-520, -330, 455, 645]) {
      post(x, 158, 8); g.fillStyle = "#0b1a20"; g.fillRect(x - 22, 148, 44, 5);
      for (const d of [-17, 17]) { g.fillRect(x + d - .5, 151, 1, 12); paperLantern(g, x + d, 175, 9, d < 0 ? "#ff6a2b" : "#ffb03a"); }
    }
    // Cargo
    const crate = (x, y, s) => { g.fillStyle = vgrad(g, y - s, y, "#8a5130", "#3c2320"); g.fillRect(x, y - s, s, s); g.strokeStyle = "#160e12"; g.lineWidth = 2; g.strokeRect(x, y - s, s, s); g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.moveTo(x + s, y - s); g.lineTo(x, y); g.stroke(); g.fillStyle = "#ffbf7a88"; g.fillRect(x, y - s, s, 1.6); };
    crate(500, 313, 36); crate(540, 316, 30); crate(510, 277, 27); crate(-420, 314, 34); crate(-455, 317, 30);
    for (const x of [585, -378]) for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? "#a57a4c" : "#6f4e34"; g.lineWidth = 3.4; g.beginPath(); g.ellipse(x, 316 - i * 3, 17 - i, 5, 0, 0, TAU); g.stroke(); }
  });
  // Dark, soft foreground in each corner: canvas awning, rope and near lanterns
  const front = paint(.75, (g) => {
    g.fillStyle = "#07151b"; g.beginPath(); g.moveTo(0, 0); g.lineTo(290, 0); g.quadraticCurveTo(170, 26, 96, 66);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(84 - i * 26, 98 + i * 7, 70 - i * 26, 72 + i * 8);
    g.lineTo(0, 120); g.fill();
    g.strokeStyle = "#07151b"; g.lineWidth = 3; g.beginPath(); g.moveTo(290, 0); g.quadraticCurveTo(200, 56, 60, 60); g.stroke();
    for (const [x, y, r, c] of [[214, 46, 13, "#ff6a2b"], [152, 66, 16, "#ffb03a"]]) { g.fillRect(x - 1, y - r * 2, 2, r); paperLantern(g, x, y, r, c); }
  }, 300, 180);
  return { sky, hills, mid, pier, front, vig: paint(1, (g) => { const v = g.createRadialGradient(0, 0, 58, 0, 0, 175); v.addColorStop(0, "rgba(3,14,20,0)"); v.addColorStop(1, "rgba(3,14,20,.62)"); g.translate(128, 60); g.scale(1, .8); g.fillStyle = v; g.fillRect(-128, -90, 256, 200); }, 256, 128), small: document.createElement("canvas"), half: document.createElement("canvas"), orb: paint(1, (g) => glow(g, 64, 64, 64, "255,150,64"), 128, 128), tmp: document.createElement("canvas") };
};
const drift = Array.from({ length: 34 }, () => ({ x: R(), y: R(), z: .35 + R() * .9, s: R() * 6 }));
const embers = Array.from({ length: 26 }, () => ({ x: R(), y: R(), z: .6 + R(), s: R() * 6 }));
// One fighter, lit by the sunset. tint darkens it into a silhouette.
const actor = (i, x, y, s, dir, tint = 0, p = P.idle) => {
  if (lag) return;
  const c = CH[i], v = art.tmp, scale = G.getTransform().d;
  // While the camera pushes in or out the drawing for the nearer end is stretched, not repainted. Idle motion loops.
  const move = kz > 0 && kz < 1, near = move ? restS[Math.abs(s - restS[0]) < Math.abs(s - restS[1]) ? 0 : 1] : s, ti = Math.floor((T + Math.abs(i) * 17) % 144 / 9) * 9;
  if (!tint) flames(G, x, y, 50 * s, 122 * s * c.s, c.glow, 1.05, true, c.fx);
  G.fillStyle = "#0008"; G.beginPath(); G.ellipse(x, y + 3, 44 * s, 6 * s, 0, 0, TAU); G.fill();
  const dn = Math.max(.2, Math.round(near * scale * 20) / 20), t0 = performance.now(), im = sprite(c, p, ti, { rim: c.glow }, dn), zz = move ? s * scale / dn : 1, g = v.getContext("2d");
  lazyMs += performance.now() - t0;
  if (v.width != im.width || v.height != im.height) { v.width = im.width; v.height = im.height; }
  g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, v.width, v.height); g.drawImage(im, 0, 0);
  if (tint) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(8,5,18," + tint + ")"; g.fillRect(0, 0, v.width, v.height); }
  const fire = (back) => { if (tint || !torchOf(c) && !smokeOf2(c) && c.fx != "metal" && !MAUR(c).length) return; G.save(); G.translate(x, y); G.scale(s * dir, s); if (c.fx == "metal") metalRing(G, c, !back); magicRing(G, c, !back); if (torchOf(c)) torchFx(G, c, p, back, { dir }); smokeRing(G, c, !back); G.restore(); }; fire(true);
  G.save(); G.translate(x, y); { const m = G.getTransform(); G.setTransform(dir * zz, 0, 0, zz, Math.round(m.e), Math.round(m.f)); } G.imageSmoothingEnabled = false; G.drawImage(v, -Math.round(AX / UP * dn), -Math.round(AY / UP * dn)); G.restore(); G.imageSmoothingEnabled = true; fire(false);
  if (!tint) flames(G, x, y, 46 * s, 80 * s, c.glow, .3, false, c.fx);
};
// Where the pair stands, in view units
let restS = [1, 1.75], still = "";
const stage3 = () => {
  const n = VW < 500, e = ease(kz), mid = n ? .75 : .665, half = n ? .13 : .145, Z = lerp(1, n ? 1.6 : 1.75, e), s0 = n ? .78 : 1; restS = [s0, s0 * 1.75];
  const up = (1 - ease(kt)) * 175, sw = calm ? 0 : Math.sin(T * .006) * 7 * (1 - e * .6);
  return { n, e, Z, up, sw, pan: (mid - .5) * VW * e, feet: lerp(TOPY, 366, e) + up, cx: lerp(mid, .5, e) * VW, half: half * VW * lerp(1, n ? 2.05 : 1.8, e), s: s0 * lerp(1, n ? 1.75 : 1.75, e) };
};
const scenery = (pair, tints = [0, 0]) => {
  if (!art) art = makeArt();
  const c = stage3(), soft = c.e > .02;
  if (lag) return c;
  // Pushing in throws the background out of focus: draw it small, then enlarge it.
  // The canvas keeps one size; only the part in use shrinks. With the camera at rest it is redrawn every other frame.
  const res = soft ? lerp(PX, .3, c.e) : PX, g = art.small.getContext("2d"), sw2 = Math.ceil(VW * res), sh2 = Math.ceil(VH * res), at = [VW, c.e, c.up].join(), rest = still == at && T % 2 == 1; still = at;
  { const w = Math.ceil(VW * PX), h = Math.ceil(VH * PX); if (art.small.width != w || art.small.height != h) { art.small.width = w; art.small.height = h; } }
  if (!rest) {
  g.setTransform(res, 0, 0, res, 0, 0);
  g.imageSmoothingEnabled = true;
  const put = (im, k) => {
    const S = 1 + (c.Z - 1) * k, x = VW / 2 - (c.pan + c.sw) * k * S, y = TOPY + (48 * c.e + c.up) * k;
    // Draw only the part of the layer that is on screen
    const ox = x - LW / 2 * S, oy = y - (TOPY + LY) * S, q = im.width / LW, a = Math.max(0, -ox / S), b = Math.max(0, -oy / S), w = Math.min(LW - a, VW / S + 1), h = Math.min(LH - b, VH / S + 1);
    if (h > 0) g.drawImage(im, a * q, b * q, w * q, h * q, ox + a * S, oy + b * S, w * S, h * S);
    return (X, Y) => [x + X * S, y + (Y - TOPY) * S, S];
  };
  put(art.sky, .22); put(art.hills, .34);
  const m = put(art.mid, .5), b = m(72, 157), pulse = calm ? .5 : .5 + Math.sin(T * .035) * .14;
  g.globalCompositeOperation = "lighter";
  const gr = 135 * b[2]; g.globalAlpha = pulse; g.drawImage(art.orb, b[0] - gr, b[1] - gr, gr * 2, gr * 2); g.globalAlpha = 1;
  if (!calm) for (let i = 0; i < 26; i++) {
    const a = .5 + .5 * Math.sin(T * .05 + i * 2.4), v = m(72 + Math.sin(i * 7.3) * (20 + i * 5), 244 + i * 2.6);
    g.fillStyle = "rgba(255,214,140," + a * .4 + ")"; g.fillRect(v[0] - 7, v[1], 10 + i * .7, 1.1);
  }
  for (const p of drift) {
    const y = (p.y - T * .00022 * p.z + 10) % 1, v = m((p.x - .5) * 1150 + Math.sin(T * .008 + p.s) * 9, y * 300 - 62), r = 3.1 * p.z * v[2], a = Math.min(1, (1 - y) * 5, y * 6 + .2);
    if (y > .93) continue;
    g.globalAlpha = a * .5; g.drawImage(art.orb, v[0] - r * 5, v[1] - r * 5, r * 10, r * 10); g.globalAlpha = a; g.fillStyle = "#ffd88c"; g.beginPath(); g.ellipse(v[0], v[1], r, r * 1.25, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = "source-over";
  put(art.pier, 1);
  { const q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, "rgba(28,4,48,.6)"); q.addColorStop(.5, "rgba(170,20,50,.2)"); q.addColorStop(1, "rgba(24,4,30,.34)"); g.fillStyle = q; g.fillRect(0, 0, VW, VH); bloom(g, b[0], b[1], 100 * b[2], "#ff9a3a", pulse + .2); }
  }
  G.setTransform(PX, 0, 0, PX, 0, 0); G.imageSmoothingEnabled = true; G.imageSmoothingQuality = "low";
  if (!soft) G.drawImage(art.small, 0, 0, sw2, sh2, 0, 0, VW, VH);
  else {
    // Two gentle enlargements hide the pixels
    const h = art.half, u = h.getContext("2d"), hw = Math.round(VW * .5), hh = Math.round(VH * .5);
    if (h.width != hw) { h.width = hw; h.height = hh; }
    u.imageSmoothingEnabled = true; u.imageSmoothingQuality = "low"; const o = 1.3 * c.e;
    if (!rest) [[-o, -o], [o, -o], [-o, o], [o, o]].forEach((v, i) => { u.globalAlpha = 1 / (i + 1); u.drawImage(art.small, 0, 0, sw2, sh2, v[0] - 2, v[1] - 2, hw + 4, hh + 4); });
    G.drawImage(h, 0, 0, VW, VH);
  }
  if (pair && c.up < 170) {
    actor(pair[0], c.cx - c.half, c.feet, c.s, 1, tints[0]);
    actor(pair[1], c.cx + c.half, c.feet, c.s, -1, tints[1]);
  }
  if (!calm) for (const p of embers) {
    const y = 1 - (p.y + T * .0011 * p.z) % 1, x = (p.x + Math.sin(T * .01 + p.s) * .03) * VW;
    G.fillStyle = "rgba(255,176,84," + .65 * Math.sin(y * 3.1) + ")"; G.beginPath(); G.arc(x, y * VH, .9 * p.z, 0, TAU); G.fill();
  }
  // Foreground corners slide out of frame as the camera moves in
  const o = c.e * 230, d = -c.up * .06;
  G.drawImage(art.front, -o + c.sw * -1.4 - 14, -8 + d - o * .4, 300, 180);
  G.save(); G.translate(VW + o + c.sw * -1.4 + 14, -8 + d - o * .4); G.scale(-1, 1); G.drawImage(art.front, 0, 0, 300, 180); G.restore();
  G.drawImage(art.vig, 0, 0, VW, VH);
  return c;
};
const camTo = (t, z) => {
  const go = (v, to, d) => calm ? to : v < to ? Math.min(to, v + d) : Math.max(to, v - d);
  kt = go(kt, t, 1 / 60); kz = go(kz, z, 1 / 58);
};
const DESC = { k: "See and change your controller buttons.", c: "Pick up your saved tour where you left it.", arcade: "Pick two fighters and win three matches.", vs: "Two players on this device.", train: "Practise combos with full meter.", e: "Turn a photo into a fighter, or design your own.", d: "How tough the computer fights.", m: "Moves, combos and controls.", s: "Turn music and effects on or off." };
