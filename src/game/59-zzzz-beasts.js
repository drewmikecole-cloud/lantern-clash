// Animal powers: hawk, bear and wolf forms, two bear attacks and the wolf pack super.
const BEASTS = { hawk: "#9a6432", bear: "#6e4a2c", wolf: "#8a93a8" };
const beastColor = (f, k) => ((f.c.custom || {}).pcol || {})[k] || BEASTS[k];

// One animal, standing at 0,0 and facing right. run/atk/air choose the pose.
const beastDraw = (g, k, c, t, q = {}) => { fur = true; beastArt(g, k, c, t, q); fur = false; };
const beastArt = (g, k, c, t, q) => {
  if (k == "gorilla" || k == "panther" || k == "bull") return MOREBEASTS[k](g, c, t, q);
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
    for (const x of [-24, 6]) P2([x, -48, x + 22, -48, x + 20, -6, x + 28, 0, x - 2, 0], x < 0 ? lo : c);
    P2([-30, -42, -34, -92, -10, -116, 20, -112, 32, -80, 24, -40, -4, -32], c); P2([-2, -96, 24, -92, 24, -52, 2, -44], mixHex(c, "#e8c89a", .4), 0);
    P2([16, -96, 46, -108, 66, -92, 60, -76, 46, -84, 22, -74], c); for (let i = 0; i < 3; i++) line(g, [60 + i * 3, -92 + i * 6, 72 + i * 2, -88 + i * 7], "#f4f0e8", 2.6);
    P2([-6, -110, -10, -136, 4, -142, 12, -130, 30, -130, 38, -138, 46, -126, 44, -114, 58, -108, 56, -96, 34, -92, 6, -98], c); P2([40, -112, 58, -108, 56, -98, 40, -98], mixHex(c, "#f0d8b0", .5), 1.4); g.fillStyle = ink2; g.fillRect(53, -110, 7, 6); eye(28, -120); return;
  }
  const h = bear ? 62 : 52, leg = bear ? 15 : 9;
  const legAt = (x, s, col) => { const kx = x + (air ? (x > 0 ? 18 : -18) : s * 13), ky = air ? -h * .35 : -h * .42, fx2 = x + (air ? (x > 0 ? 40 : -40) : s * 22), fy = air ? -16 : -Math.max(0, s) * 9; for (const [w, cc] of [[leg + 4, ink2], [leg, col]]) { g.lineCap = "round"; line(g, [x, -h + 8, kx, ky, fx2, fy - 5], cc, w); } g.lineCap = "round"; line(g, [x - leg * .2, -h + 10, kx - leg * .24, ky, fx2 - leg * .2, fy - 7], shade2(col, .28), leg * .26); for (const z of [0, 4, 8]) line(g, [fx2 + z, fy - 3, fx2 + z + 3, fy + 1], "#f4ecd8", 1.6); P2([fx2 - 6, fy - 9, fx2 + 10, fy - 7, fx2 + 12, fy, fx2 - 6, fy], col, 1.6); };
  legAt(-30, -step, lo); legAt(26, step, lo);
  if (bear) { P2([-48, -60, -58, -68, -50, -76, -42, -68], c); P2([-50, -46, -46, -82, -18, -96, 14, -98, 40, -86, 46, -58, 30, -36, -12, -32, -40, -34], c); P2([-38, -78, -16, -90, 12, -92, 30, -82, 0, -76], hi, 0); }
  else { const w = Math.sin(t * .2) * 6; P2([-38, -58, -62, -74 + w, -80, -68 + w, -86, -52 + w, -70, -56 + w, -56, -46, -38, -42], c); P2([-80, -68 + w, -86, -52 + w, -76, -56 + w], hi, 0); P2([-42, -48, -36, -66, -6, -70, 24, -72, 42, -60, 38, -40, 12, -34, -6, -40, -30, -36], c); P2([-30, -62, -4, -66, 22, -68, 34, -60, 0, -56], hi, 0); P2([16, -46, 38, -52, 34, -36, 24, -40, 20, -32], mixHex(c, "#ffffff", .6), 0); }
  legAt(-20, step, c); legAt(36, -step, c);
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
  f.fuel = Math.min(330, (f.formT || 0) * .55);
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
