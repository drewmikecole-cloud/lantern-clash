// Animal powers: hawk, bear and wolf forms, two bear attacks and the wolf pack super.
const BEASTS = { hawk: "#9a6432", bear: "#6e4a2c", wolf: "#8a93a8" };
const beastColor = (f, k) => ((f.c.custom || {}).pcol || {})[k] || BEASTS[k];

// One animal, standing at 0,0 and facing right. run/atk/air choose the pose.
const beastRaw = layerOf(), beastPal = {};
const beastDraw = (g, k, c, t, q = {}) => {
  // Animals are finished as sprites too: held frames, one palette each, one outline
  const m = g.getTransform(), sy = Math.hypot(m.c, m.d); if (sy < .05) return; const d = clamp(Math.round(sy * 20) / 20, .2, 2), w = Math.round(400 * d), h = Math.round(300 * d), tt = Math.floor(t / 5) * 5 % 480, id = ["beast", k, c, w, tt, q.run | 0, q.atk | 0, q.air | 0].join(); let s = kept.get(id);
  if (!s) {
    if (kept.size >= 90) kept.delete(kept.keys().next().value); s = document.createElement("canvas"); s.width = w; s.height = h; const S = d <= 1.05 ? 2 : 1, r = beastRaw.g; sizeLayer(beastRaw, w * S, h * S); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, w * S, h * S); r.setTransform(d * S, 0, 0, d * S, Math.round(200 * d) * S, Math.round(250 * d) * S);
    fur = true; glowQ = []; r.save(); try { beastArt(r, k, c, tt, q); } finally { fur = false; glowQ = null; r.restore(); } r.setTransform(1, 0, 0, 1, 0, 0); toSprite(r, S, s.getContext("2d"), w, h, beastPal[k + c] || (beastPal[k + c] = {}), "", d); kept.set(id, s);
  }
  g.save(); g.imageSmoothingEnabled = false; if (Math.abs(m.b) < .001) { g.setTransform(Math.sign(m.a), 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(s, -Math.round(200 * d), -Math.round(250 * d)); } else g.drawImage(s, -200, -250, 400, 300); g.restore();
};
const beastArt = (g, k, c, t, q) => {
  if (MOREBEASTS[k]) return MOREBEASTS[k](g, c, t, q);
  const hi = mixHex(c, "#ffffff", .34), lo = mixHex(c, "#000000", .38), ink2 = "#150d14", P2 = (p, col, w = 2) => pg(g, p, col, w);
  const eye = (x, y) => { brush(g, x - 2, y - 1, x + 2, y - 4, x + 7, y + 2, 2.6, ink2); g.fillStyle = "#ffd83a"; g.beginPath(); g.ellipse(x + 2.6, y + 1.4, 2.5, 1.9, .3, 0, TAU); g.fill(); g.fillStyle = ink2; g.beginPath(); g.ellipse(x + 3.2, y + 1.4, .8, 1.7, 0, 0, TAU); g.fill(); bloom(g, x + 3, y + 1, 7, "#ffd83a", .4); };
  if (k == "hawk") {
    const y = q.air ? -66 + Math.sin(t * .12) * 2 : -34, flap = q.atk ? -.9 : q.air ? Math.sin(t * .24) : -.72;
    const wing = (col, edge, dx) => { const tip = -flap * 62; P2([dx + 8, y - 8, dx - 14, y - 30 - flap * 24, dx - 58, y - 24 + tip, dx - 86, y - 14 + tip, dx - 70, y - 4 + tip * .8, dx - 78, y + 8 + tip * .6, dx - 56, y + 4 + tip * .5, dx - 56, y + 18 + tip * .3, dx - 32, y + 8, dx - 14, y + 10], col); P2([dx + 4, y - 9, dx - 16, y - 25 - flap * 22, dx - 52, y - 20 + tip * .9, dx - 30, y - 8 + tip * .4], edge, 0); };
    wing(lo, c, 30);
    P2([-22, y - 6, -52, y + 2, -60, y + 16, -40, y + 12, -44, y + 24, -18, y + 12], lo);
    P2([-28, y - 4, -6, y - 20, 22, y - 18, 34, y - 4, 20, y + 14, -8, y + 18, -26, y + 8], c);
    P2([-4, y - 2, 24, y - 6, 20, y + 12, -4, y + 15], mixHex(c, "#f4e2c0", .72), 0);
    for (const x of [-2, 14]) { const d = q.atk ? 16 : 0; line(g, [x, y + 14, x + d, y + 30], ink2, 6); line(g, [x, y + 14, x + d, y + 30], "#f0b02a", 3); for (const s of [-6, 1, 7]) line(g, [x + d, y + 30, x + d + s, y + 37], "#f0b02a", 2.4); }
    P2([18, y - 16, 30, y - 34, 46, y - 34, 54, y - 24, 46, y - 12, 28, y - 6], mixHex(c, "#ffffff", .78));
    P2([50, y - 28, 64, y - 24, 66, y - 15, 58, y - 19, 50, y - 17], "#f0b02a"); eye(43, y - 28);
    wing(c, hi, 2); return;
  }
  const bear = k == "bear", step = q.run ? Math.sin(t * .34) : 0, air = q.air;
  if (bear && q.atk) {
    // Reared up on the hind legs, swiping
    const legR = (x, col) => { flesh2(g, ["thigh", x, -46, 17, x + 8, -26, 13, col, 1.2], ["calf", x + 8, -26, 12.4, x, -7, 9.6, col, 1]); blob(g, [[x - 10, -9], [x + 9, -9], [x + 20, -3], [x + 18, 0], [x - 10, 0]]); g.fillStyle = col; g.fill(); g.strokeStyle = ink(col); g.lineWidth = 1.5; g.stroke(); for (const z of [9, 14, 18]) line(g, [x + z, -3, x + z + 4, 1], "#f4ecd8", 1.7); };
    const armR = (x, y, ex, ey, hx, hy, col) => { flesh2(g, ["upper", x, y, 14, ex, ey, 11, col, 1.3], ["fore", ex, ey, 11.6, hx, hy, 9.6, col, 1.2]); orb3(g, hx, hy, 10, col); for (const z of [-7, -1, 5]) { curve(g, hx + 7, hy + z, hx + 17, hy + z - 2, hx + 20, hy + z + 8, "#1a1018", 4.4); curve(g, hx + 7, hy + z, hx + 17, hy + z - 2, hx + 20, hy + z + 8, "#f4ecd8", 2.4); } };
    legR(-20, lo); armR(18, -96, 42, -84, 58, -66, lo);
    coatOf(g, [[-32, -44], [-36, -76], [-24, -104], [0, -118], [22, -114], [34, -92], [32, -62], [22, -40], [-6, -34]], c, 40, [-36, -118, 70, 84], 12); blob(g, [[8, -98], [26, -96], [30, -74], [24, -50], [8, -46], [0, -70]]); g.fillStyle = mixHex(c, "#e8c89a", .4); g.fill(); legR(2, c);
    const x0 = 22, y0 = -126; for (const e of [-14, 6]) { orb3(g, x0 + e, y0 - 15, 7, c); orb3(g, x0 + e + 1, y0 - 14, 3.2, mixHex(c, "#e8a898", .5)); } blob(g, [[x0 - 20, y0 + 8], [x0 - 17, y0 - 11], [x0, y0 - 18], [x0 + 16, y0 - 10], [x0 + 24, y0], [x0 + 18, y0 + 15], [x0 - 4, y0 + 18]]); g.fillStyle = lo; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.2; g.stroke(); blob(g, [[x0 - 18, y0 + 3], [x0 - 15, y0 - 10], [x0, y0 - 16], [x0 + 14, y0 - 9], [x0 + 16, y0 + 2], [x0 - 2, y0 + 8]]); g.fillStyle = c; g.fill();
    blob(g, [[x0 + 11, y0 - 5], [x0 + 30, y0 - 4], [x0 + 34, y0 + 2], [x0 + 28, y0 + 6], [x0 + 12, y0 + 6]]); g.fillStyle = mixHex(c, "#f0d8b0", .5); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke(); pg(g, [x0 + 12, y0 + 5, x0 + 30, y0 + 5, x0 + 24, y0 + 17, x0 + 10, y0 + 14], "#5a0f1c", 1.6); for (const z of [15, 26]) pg(g, [x0 + z - 2, y0 + 5, x0 + z + 2, y0 + 5, x0 + z, y0 + 11], "#fff8ec", .8); orb3(g, x0 + 32, y0 - 3, 3.4, "#241820"); eye(x0 + 6, y0 - 7);
    armR(-6, -100, 26, -116, 54, -108, c); return;
  }
  const h = bear ? 62 : 52, r0 = bear ? 13.5 : 9;
  // Four muscled legs with real haunches; hind knees bend back, front ones forward
  const legAt = (x, s, col, hind) => {
    const sx = air ? (hind ? -26 : 30) : s * 20, fx2 = x + sx, fy = air ? -20 : -Math.max(0, s) * 9, kx = x + sx * .45 + (hind ? 7 : -3), ky = -h * .5 + (air ? 4 : 0), hx0 = lerp(kx, fx2, .5) + (hind ? -6 : 1), hy0 = lerp(ky, fy, .58);
    flesh2(g, ["thigh", x, -h + 6, r0 * (hind ? 1.32 : 1.12), kx, ky, r0 * .8, col, 1.15], ["fore", kx, ky, r0 * .82, hx0, hy0, r0 * .6, col, .9], ["fore", hx0, hy0, r0 * .6, fx2, fy - 6, r0 * .56, col, .6]);
    blob(g, [[fx2 - r0 * .6, fy - 9], [fx2 + r0 * .6, fy - 8], [fx2 + r0 * 1.2, fy - 3], [fx2 + r0 * 1.1, fy], [fx2 - r0 * .6, fy]]); g.fillStyle = col; g.fill(); g.strokeStyle = ink(col); g.lineWidth = 1.5; g.stroke(); for (const z of [.35, .75, 1.1]) line(g, [fx2 + r0 * z, fy - 2.6, fx2 + r0 * z + 3.4, fy + .6], "#f4ecd8", 1.6);
  };
  const tufts = (pts, col) => { for (const [x, y, a, l] of pts) lock(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, l * .3, col, 2); };
  legAt(-26, -step, lo, true); legAt(30, step, lo, false);
  const body = bear ? [[-52, -56], [-48, -80], [-26, -94], [2, -96], [24, -106], [44, -96], [54, -74], [48, -50], [30, -38], [2, -34], [-24, -34], [-44, -40]] : [[-44, -54], [-38, -68], [-18, -71], [8, -72], [28, -80], [44, -72], [46, -56], [38, -40], [18, -36], [0, -44], [-20, -43], [-38, -40]];
  if (bear) tufts([[-50, -66, 2.7, 12]], c); else { const w = Math.sin(t * .2) * 6; taper(g, [[-38, -58], [-52, -62 + w * .4], [-66, -62 + w], [-80, -54 + w], [-90, -42 + w]], (u) => 5 + Math.sin(Math.min(1, u * 1.15) * 3) * 8, c); lock(g, -78, -55 + w, -93, -40 + w, 5, hi, 1); }
  blob(g, body); g.fillStyle = lo; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.4; g.stroke(); g.save(); g.clip(); g.translate(-3, -9); blob(g, body); g.fillStyle = c; g.fill(); g.translate(-2, -h * .34); blob(g, body); g.fillStyle = shade2(c, .16); g.fill(); g.restore();
  // Coat: rows of short strokes that follow the body, a dark belly line and a shoulder mass
  g.save(); blob(g, body); g.clip(); for (let i = 0; i < 46; i++) { const u = i * .618 % 1, v = i * .377 % 1, x = -48 + u * 98, y = -h * 1.55 + v * h * 1.1; brush(g, x + 5, y - 1, x, y + 1, x - 6, y + 5, 1.5, i % 3 == 0 ? shade2(c, .32) : shade2(c, -.3)); } curve(g, 14, -h * 1.5, 28, -h, 22, -h * .6, shade2(c, -.5), 1.6); curve(g, -30, -h * 1.3, -44, -h, -30, -h * .62, shade2(c, -.5), 1.6); g.restore();
  legAt(-18, step, c, true); legAt(38, -step, c, false);
  for (const [x, y, rx, ry] of bear ? [[-20, -64, 20, 17], [34, -70, 18, 20]] : [[-20, -54, 14, 13], [32, -58, 12, 15]]) { blob(g, [[x - rx, y], [x - rx * .5, y - ry], [x + rx * .6, y - ry * .9], [x + rx, y], [x + rx * .3, y + ry * .7], [x - rx * .6, y + ry * .8]]); g.fillStyle = c; g.fill(); brush(g, x - rx * .6, y - ry * .3, x - rx * .2, y - ry * .9, x + rx * .5, y - ry * .7, 3, hi); }
  if (bear) tufts([[46, -52, 2.2, 13], [40, -46, 2, 11]], c); else tufts([[36, -44, 1.9, 13], [42, -50, 1.7, 14], [22, -78, 3.6, 13], [32, -80, 3.8, 13]], mixHex(c, "#ffffff", .3));
  const hx = bear ? 46 : 42, hy = bear ? -72 : q.atk ? -64 : -76;
  if (bear) { P2([hx - 20, hy - 14, hx - 18, hy - 32, hx - 4, hy - 34, hx + 2, hy - 20], c); P2([hx - 22, hy - 4, hx - 12, hy - 24, hx + 14, hy - 24, hx + 24, hy - 10, hx + 42, hy - 4, hx + 40, hy + 14, hx + 12, hy + 20, hx - 16, hy + 16], c); P2([hx + 20, hy - 6, hx + 42, hy - 4, hx + 40, hy + 10, hx + 20, hy + 12], mixHex(c, "#f0d8b0", .5), 1.4); g.fillStyle = ink2; g.fillRect(hx + 37, hy - 6, 8, 7); eye(hx + 8, hy - 14); }
  else {
    P2([hx - 22, hy + 30, hx - 10, hy - 6, hx + 10, hy - 6, hx + 12, hy + 18], c);
    P2([hx - 14, hy - 8, hx - 12, hy - 32, hx, hy - 16, hx + 8, hy - 30, hx + 14, hy - 10], c); P2([hx - 9, hy - 24, hx - 3, hy - 16, hx - 9, hy - 12], lo, 0);
    P2([hx - 14, hy - 10, hx + 12, hy - 14, hx + 22, hy - 4, hx + 44, hy, hx + 42, hy + 9, hx + 14, hy + 12, hx - 10, hy + 8], c);
    P2([hx + 12, hy + 4, hx + 42, hy + 8, hx + 30, hy + (q.atk ? 22 : 14), hx + 10, hy + 14], mixHex(c, "#ffffff", .6), 1.6);
    if (q.atk) for (const x of [22, 30, 37]) pg(g, [hx + x, hy + 8, hx + x + 4, hy + 8, hx + x + 2, hy + 14], "#ffffff", 0);
    g.fillStyle = ink2; g.fillRect(hx + 39, hy - 2, 7, 6); eye(hx + 8, hy - 7);
  }
};
// The fighter, drawn as whatever animal they have turned into
const beastForm = (g, f) => {
  const k = f.c.beast; g.save(); g.scale(f.c.s, f.c.s);
  if (f.st == "down" || f.st == "fall") { g.translate(0, -30); g.rotate(f.st == "down" ? -1.4 : -.6); g.translate(0, 30); }
  const q = { run: f.st == "walk" || !!(f.mv && f.mv.travel), atk: f.st == "atk" && !f.mv.sup, air: f.air };
  beastDraw(g, k, beastColor(f, k), T, q);
  if (f.fl > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha = .45; beastDraw(g, k, "#777777", T, q); }
  g.restore();
};
// Hawks steer freely: Up climbs or takes off, Down dives and lands, attacks swoop at the rival
const hawkFly = (f, i, o) => {
  f.fuel = f.formId ? 330 : Math.min(330, (f.formT || 0) * .55);
  if (f.st == "hit" || f.st == "fall" || f.st == "down") { f.flying = false; return; }
  if (!f.air) { f.flying = false; if (i.y < 0 && f.st != "atk") { f.air = true; f.y = -1; f.vy = -7; set(f, "jump"); } return; }
  if (i.y > 0 && f.y > -10) { f.flying = false; return; }
  f.flying = true;
  if (f.st == "atk" && !f.mv.sh && !f.mv.sup && f.mv.re) { if (f.t < f.mv.s + f.mv.a) { f.vx = f.dir * 7; f.vy = clamp((o.y - f.y) * .16, -7, 7); } return; }
  f.vx = lerp(f.vx, i.x * f.c.spd * 1.7, .2); f.vy = lerp(f.vy, i.y * 4.4, .22);
  if (f.y + f.vy < -140) f.vy = Math.min(0, -140 - f.y) * .5;
  if (f.st == "jump") f.dir = o.x >= f.x ? 1 : -1;
};

const HAWK = { beast: "hawk", time: 600, spd: 1.15 }, BEAR = { beast: "bear", time: 540, dmg: 1.35, def: .65, spd: .8, size: 1.1 }, WOLF = { beast: "wolf", time: 540, dmg: 1.1, spd: 1.45 };
const ghostBeast = (g, e, k, x, y, size, q) => { g.save(); g.globalAlpha = Math.max(0, Math.min(1, e.t / 6, (e.life - e.t) / 8)) * (q.alpha || .85); g.translate(x, y); g.scale(e.dir * size, size); bloom(g, 0, -55, 80, e.st.c1, .4); beastDraw(g, k, e.st.c1, e.t, q); g.restore(); };
Object.assign(ABILITIES, {
  hawkform: { n: "Hawk form", t: "Turn into a hawk and fly. Up climbs, Down lands, attacks swoop. Press again to change back.", kind: "beast", form: HAWK },
  bearform: { n: "Bear form", t: "Turn into a bear: hits harder and takes less. Press again to change back.", kind: "beast", form: BEAR },
  wolfform: { n: "Wolf form", t: "Turn into a fast wolf. Press again to change back.", kind: "beast", form: WOLF },
  bearswipe: { n: "Bear swipe", t: "A spirit bear rears up and swipes in front of you.", kind: "beastfx", s: 9, r: 26, go: (f) => place(f, "bswipe", 30, { st: sst(f, beastColor(f, "bear")), x: clamp(f.x + f.dir * 64, 40, SW - 40), y: 0, step: (e, o) => { if (e.t == 11 && inFront(e, o, -20, 200)) rhit(e, o, 84, { kb: 10, st: 24 }); } }) },
  bearcharge: { n: "Bear charge", t: "A spirit bear charges across and flattens the rival. Jump over it.", kind: "beastfx", s: 12, r: 28, go: (f) => place(f, "bcharge", 46, { st: sst(f, beastColor(f, "bear")), x: f.x, step: (e, o) => { e.x += e.dir * 13; if (e.t % 4 == 0) spark2(e.x - e.dir * 40, 0, 4, "#d8c8a8", 3); if (!e.hit && Math.abs(o.x - e.x) < 62 && o.y > -100) e.hit = rhit(e, o, 88, { la: -10, kb: 8 }); } }) }
});
SUPERFX.wolfpack = (f) => {
  const col = beastColor(f, "wolf"); transform(f, { ...WOLF, time: 260 }); shake = 6;
  place(f, "wpack", 104, { st: sst(f, col), x0: f.x, got: [], step: (e, o) => {
    const q = e.f;
    if (e.t < 70 && q.st == "atk" && Math.abs(o.x - q.x) > 70) q.x = clamp(q.x + Math.sign(o.x - q.x) * 8, 28, SW - 28);
    for (let i = 0; i < 6; i++) {
      const x = e.x0 - e.dir * (80 + i * 105) + e.dir * e.t * 13;
      if (!e.got[i] && Math.abs(o.x - x) < 46 && (o.x - e.x0) * e.dir > -120) { e.got[i] = 1; rhit(e, o, i == 5 ? 90 : 34, { rk: 5, st: 30, kb: i == 5 ? 9 : .5, ...(i == 5 ? { la: -10 } : {}) }); shake = 8; spark2(o.x, o.y - 60, 10, "#ffffff", 6); }
    }
  } });
};
Object.assign(GFX, {
  bswipe: (g, e, x) => { ghostBeast(g, e, "bear", x, FL, 1.3, { atk: true }); if (e.t >= 9 && e.t < 22) { const a = (e.t - 9) / 13; for (let i = 0; i < 3; i++) for (const [w, c] of [[8, e.st.c1], [3, "#ffffff"]]) { g.strokeStyle = c; g.lineWidth = w * (1 - a); g.beginPath(); g.arc(x + e.dir * 30, FL - 86, 46 + i * 17, e.dir > 0 ? -1.3 : Math.PI + 1.3, e.dir > 0 ? -1.3 + a * 2.4 : Math.PI + 1.3 - a * 2.4, e.dir < 0); g.stroke(); } } },
  bcharge: (g, e, x) => ghostBeast(g, e, "bear", x, FL, 1.1, { run: true }),
  wpack: (g, e) => { for (let i = 0; i < 6; i++) { const x = e.x0 - e.dir * (80 + i * 105) + e.dir * e.t * 13, o = A(1 - e.side), leap = Math.max(0, 1 - Math.abs(o.x - x) / 110); ghostBeast(g, e, "wolf", x, FL + (i % 2) * 7 - leap * 38, .92, { run: leap < .2, air: leap >= .2, atk: leap >= .2, alpha: .97 }); } }
});
