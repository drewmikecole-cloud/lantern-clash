// Phase 8: cinematic supers. Each one is data: a color, hit times, a picture, and sometimes a twist.

const FINISHES = { burst: "Burst", shock: "Shockwave", embers: "Embers", shards: "Shards", none: "None" };
const cmid = (q) => [q.x, q.y + FL - 62];
const veil = (g, c, a) => { g.globalAlpha *= a; g.fillStyle = c; g.fillRect(cam - 200, -200, VW + 400, 800); g.globalAlpha /= a; };
const cglow = (g, x, y, r, c, a = 1) => bloom(g, x, y, r, c, a * g.globalAlpha);
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const rift = (g, x, y, rx, ry, c, t, dark = "#07040f") => { cglow(g, x, y, Math.max(rx, ry) * 1.6, c, .8); g.fillStyle = dark; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); g.fill(); for (let i = 0; i < 3; i++) ringAt(g, x, y, rx * (1 - i * .24), ry * (1 - i * .24), i == 1 ? "#ffffff" : c, 2.6, t * .2 * (i % 2 ? -1 : 1) + i, t * .2 * (i % 2 ? -1 : 1) + i + 4.4); };
const blastAt = (g, x, y, age, c, r = 46) => { if (age < 0 || age > 12) return; const k = age / 12; cglow(g, x, y, r * (1 + k), c, 1 - k); ringAt(g, x, y, r * k * 1.4, r * k * 1.4, "#ffffff", 4 * (1 - k) + .5); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + x; line(g, [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, x + Math.cos(a) * r * (k + .5), y + Math.sin(a) * r * (k + .5)], c, 3 * (1 - k) + .5); } };
// A stone giant built from the same anatomy as the fighters: slabs of muscle, glowing seams, a crowned helm
const titan = (g, x, y, d, c, up) => {
  const st = "#7a7698", dk = "#5a5678", sw = Math.sin(T * .05) * 3, S = 78, B = 46, N = 128;
  g.save(); g.translate(x, y); g.scale(d, 1); const op = g.globalCompositeOperation; g.globalCompositeOperation = "source-over";
  flesh2(g, ["upper", -52, -200 + sw, 34, -96, -138 + sw, 28, dk, 1.3], ["fore", -96, -138 + sw, 30, -76, -78 + sw, 26, dk, 1.3]); g.save(); g.translate(-74, -66 + sw); fistOf(g, 27, dk); g.restore();
  flesh2(g, ["thigh", -24, -76, 34, -34, -38, 27, dk, 1.1], ["calf", -34, -38, 28, -32, -8, 22, dk, 1.1]); flesh2(g, ["thigh", 24, -76, 35, 36, -38, 28, st, 1.1], ["calf", 36, -38, 29, 34, -8, 23, st, 1.1]); for (const [fx0, col] of [[-32, dk], [34, st]]) { g.save(); g.translate(fx0, -10); footOf(g, col, "heavy", 2.3); g.restore(); }
  g.save(); g.translate(0, -78); blob(g, torsoPath(S, B, N, 1.1)); g.strokeStyle = ink(st); g.lineWidth = 7; g.stroke(); g.fillStyle = st; g.fill(); g.save(); g.clip(); g.scale(2.6, 2.6); g.scale(1, 1); g.restore(); g.save(); blob(g, torsoPath(S, B, N, 1.1)); g.clip(); g.lineWidth = 3; muscles(g, S, B, N, 1.2, 1.2); torsoShade(g, S, B, N);
  for (const p of [[-60, -96, -30, -80, -44, -58, -20, -40], [58, -100, 36, -76, 50, -52, 30, -26], [-30, -20, -8, -30, 6, -10]]) { line(g, p, shade2(c, -.4), 5); line(g, p, c, 2.6); line(g, p, "#ffffff", 1); } g.restore();
  orb3(g, 9, -76, 15, c); cglow(g, 9, -76, 60, c, .8 + .2 * Math.sin(T * .15)); g.restore();
  // Helm
  g.save(); g.translate(6, -208 + sw * .5); blob(g, [[-26, 6], [-31, -20], [-24, -46], [0, -56], [24, -48], [33, -22], [28, 2], [10, 12], [-10, 12]]); g.fillStyle = st; g.fill(); g.strokeStyle = ink(st); g.lineWidth = 4; g.stroke(); g.save(); g.clip(); g.fillStyle = dk; g.fillRect(8, -60, 40, 80); brush(g, -22, -18, -18, -44, 4, -52, 5, shade2(st, .4)); g.restore(); for (const h of [-20, 0, 20]) pg(g, [h - 8, -46 + Math.abs(h) * .3, h, -76 + Math.abs(h) * .7, h + 8, -46 + Math.abs(h) * .3], shade2(st, .15), 2.4); pg(g, [-16, -28, 30, -30, 28, -17, 6, -12, -14, -17], "#120a1e", 2); for (const e of [-4, 18]) { brush(g, e - 8, -25, e, -20, e + 8, -21, 3.4, c); brush(g, e - 6, -24, e, -20.6, e + 6, -21, 1.3, "#ffffff"); } cglow(g, 8, -22, 40, c, .9); for (let i = 0; i < 4; i++) line(g, [2 + i * 6, -6, 2 + i * 6, 6], "#120a1e", 2.4); g.restore();
  const ex = 104 + up * 16, ey = -168 - up * 26, hx = 122 + up * 6, hy = -76 - (1 - up) * -46 - up * 150; flesh2(g, ["upper", 58, -200 + sw, 37, ex, ey, 31, st, 1.35], ["fore", ex, ey, 33, hx, hy, 29, st, 1.35]); orb3(g, 58, -204 + sw, 30, st); line(g, [40, -210 + sw, 58, -226 + sw, 76, -210 + sw], c, 3); g.save(); g.translate(hx + 2, hy + (up > .5 ? -16 : 18)); if (up > .5) g.rotate(Math.PI); fistOf(g, 34, st); g.restore();
  g.globalCompositeOperation = op; g.restore();
};
const bigWeapon = (g, e, x, y, a, z) => {
  const d0 = e.f.c.custom || {}, own = d0.wp && !["none", "relic", "claws", "arms", "rings", "cards", "onecard"].includes(d0.wp) && !(WEAPONS[d0.wp] || [])[5];
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); cglow(g, 0, 0, 30, e.st.c1, .7);
  if (d0.wp == "cards" || d0.wp == "onecard") drawCard(g, d0.card, 1.2); else if (own) drawWeapon(g, d0, e.t, e.f);
  else { pg(g, [-3, 4, 3, 4, 4, 32, 0, 40, -4, 32], "#dfe8f4", 1.6); pg(g, [-10, 0, 10, 0, 10, 5, -10, 5], e.st.c1, 1.4); pg(g, [-2.4, -12, 2.4, -12, 2.4, 0, -2.4, 0], "#4a3020", 1.4); }
  g.restore();
};

// id: [name, color, reach, [[step, damage], ...], draw(g, e, target, color), twist(e, target, caster)]
const CINE = {
  banish: ["Dimensional banishment", "#b05aff", 200, [[18, 30], [40, 36], [60, 36], [92, 140]], (g, e, q, c) => {
    veil(g, "#12002a", .55); const [x, y] = cmid(q), o = Math.min(prog(e.t, 0, 20), prog(e.life - e.t, 0, 14));
    rift(g, e.x, y, 62 * o, 112 * o, c, e.t);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.t * .06, r = 130 - (e.t * 3 + i * 22) % 120; line(g, [e.x + Math.cos(a) * r, y + Math.sin(a) * r, e.x + Math.cos(a + .5) * r * .5, y + Math.sin(a + .5) * r * .6], c, 3); }
    blastAt(g, x, y, e.t - 92, c, 90); }, (e, q) => { if (e.t > 62 && e.t < 88) q.hideT = 2; }],
  colossus: ["Giant constructs", "#4aff8a", 260, [[34, 66], [58, 66], [90, 110]], (g, e, q, c) => {
    veil(g, "#001a0a", .4);
    // Two fists of hard light close from both sides, then a hammer falls
    const hl = { c1: c, c2: "#eafff0", design: "solid", glow: 1 };
    for (const [at, dx] of [[34, -1], [58, 1]]) { const k = prog(e.t, at - 16, at), x = e.x + dx * (270 - 226 * k); if (e.t > at - 16 && e.t < at + 12) { g.save(); g.translate(x, FL - 80); g.scale(-dx, 1); cglow(g, 0, 0, 96, c, .8); solid(g, [-190, -26, -70, -34, -70, 34, -190, 26], hl); for (let i = 1; i < 4; i++) line(g, [-90 - i * 40, -58 + i * 28, -50 - i * 14, -58 + i * 28], "#ffffff", 3); fistShape(g, 46, hl); g.restore(); } blastAt(g, x, FL - 80, e.t - at, c); }
    if (e.t > 66) { const k = prog(e.t, 72, 90); g.save(); g.translate(e.x - e.dir * 130, FL - 10); g.rotate(e.dir * (-1.2 + k * 2.3)); cglow(g, 0, -194, 100, c, .8); solid(g, [-9, 10, 9, 10, 8, -164, -8, -164], hl); solid(g, [-64, -238, 64, -238, 72, -222, 72, -164, 64, -150, -64, -150, -72, -164, -72, -222], hl); for (const q of [-46, 46]) solid(g, [q - 9, -246, q + 9, -246, q + 9, -142, q - 9, -142], hl); emblem(g, 0, -194, 22, hl); g.restore(); }
    blastAt(g, e.x, FL - 30, e.t - 90, c, 100); }],
  tempest: ["Lightning storm", "#7ad8ff", 190, [[24, 34], [36, 34], [48, 34], [60, 34], [72, 34], [94, 72]], (g, e, q, c) => {
    veil(g, "#040818", .6); for (const q of [-150, 0, 150]) stormCloud(g, e.x + q, 34 + Math.abs(q) * -.06, 1.9, "#56608c", "#1c2240", e.t + q);
    for (let i = 0; i < 6; i++) { const at = [24, 36, 48, 60, 72, 94][i], age = e.t - at; if (age >= -2 && age < 7) { const x = e.x + Math.sin(i * 4) * 36; bolt(g, x + Math.sin(i) * 60, 26, x, FL - 6, c, i == 5 ? 9 : 4, 46); blastAt(g, x, FL - 20, age, c); } }
    for (let i = 0; i < 24; i++) { const x = cam + (i * 97 + e.t * 9) % VW, y = (i * 53 + e.t * 17) % FL; line(g, [x, y, x - 4, y + 14], "#9ab8e0", 1.4); } }],
  comets: ["Flaming meteors", "#ff7a1f", 180, [[30, 44], [42, 44], [54, 44], [66, 44], [94, 100]], (g, e, q, c) => {
    veil(g, "#220600", .45);
    for (const [at, dx, r] of [[30, -40, 18], [42, 34, 20], [54, -8, 18], [66, 46, 22], [94, 0, 52]]) { const k = prog(e.t, at - (r > 40 ? 34 : 18), at), x = e.x + dx - e.dir * (1 - k) * 230, y = FL - 30 - (1 - k) * 330; if (k > 0 && k < 1) { for (let i = 5; i > 0; i--) cglow(g, x - e.dir * i * r * .5, y - i * r * .72, r * (2.2 - i * .24), i > 2 ? "#ff2a10" : c, .7); orb3(g, x, y, r, "#8a3a20"); orb3(g, x + e.dir * r * .2, y + r * .2, r * .45, "#ffd04a"); } blastAt(g, e.x + dx, FL - 24, e.t - at, c, r * 2.2); } }],
  portals: ["Portal barrage", "#ffb02a", 170, [[24, 26], [32, 26], [40, 26], [48, 26], [56, 26], [64, 26], [72, 26], [92, 80]], (g, e, q, c) => {
    veil(g, "#100818", .4); const [x, y] = cmid(q);
    for (let i = 0; i < 8; i++) { const at = i < 7 ? 24 + i * 8 : 92, a = i * 2.3 + .4, px = e.x + Math.cos(a) * 150, py = FL - 110 - Math.abs(Math.sin(a)) * 90, o = Math.min(prog(e.t, at - 20, at - 12), prog(at + 14 - e.t, 0, 8)); if (o <= 0) continue; rift(g, px, py, 30 * o, 30 * o, c, e.t + i * 7);
      const k = prog(e.t, at - 8, at); if (k > 0 && e.t <= at + 2) { g.globalCompositeOperation = "lighter"; line(g, [px, py, lerp(px, x, k), lerp(py, y, k)], c, i == 7 ? 26 : 11); line(g, [px, py, lerp(px, x, k), lerp(py, y, k)], "#ffffff", i == 7 ? 11 : 4); g.globalCompositeOperation = "source-over"; } blastAt(g, x, y, e.t - at, c, 34); } }],
  blink: ["Teleport combo", "#5affe0", 130, [[18, 36], [30, 36], [42, 36], [54, 36], [66, 36], [90, 96]], (g, e, q, c) => {
    veil(g, "#001418", .45); const [x, y] = cmid(q);
    for (let i = 0; i < 6; i++) { const at = i < 5 ? 18 + i * 12 : 90, age = e.t - at; if (age >= -3 && age < 14) { const a = [-.5, .7, -1.3, .2, 1.4, 1.57][i]; line(g, [x - Math.cos(a) * 90, y - Math.sin(a) * 90, x + Math.cos(a) * 90, y + Math.sin(a) * 90], "#ffffff", 6 * (1 - Math.max(0, age) / 14)); blastAt(g, x, y, age, c, 34); } }
    const f = e.f; for (let i = 0; i < 4; i++) ringAt(g, f.x, f.y + FL - 30 - i * 24, 26 - (e.t * 2 + i * 6) % 20, 6, c, 2); },
    (e, q, f) => { if (e.t % 12 == 6 && e.t < 92) { const s = (e.t / 12 | 0) % 2 ? 1 : -1; burst2(f.x, f.y - 60, e.st.c1, 18); f.x = clamp(q.x + s * 62, 28, SW - 28); f.dir = q.x > f.x ? 1 : -1; burst2(f.x, f.y - 60, "#ffffff", 14); } }],
  deck: ["Explosive card barrage", "#e83a9a", 170, [[34, 30], [42, 30], [50, 30], [58, 30], [66, 30], [94, 110]], (g, e, q, c) => {
    veil(g, "#18001a", .4); const [x, y] = cmid(q), k0 = (e.f.c.custom || {}).card || c, col = superTint(e.f) || k0;
    for (let i = 0; i < 24; i++) { const at = 30 + i * 1.7, k = prog(e.t, at - 16, at), sx = e.f.x + e.dir * 30, sy = e.f.y + FL - 90; if (k <= 0 || k >= 1) { blastAt(g, x + Math.sin(i * 7) * 26, y + Math.cos(i * 5) * 34, e.t - at, col, 24); continue; } g.save(); g.translate(lerp(sx, x + Math.sin(i * 7) * 26, k), lerp(sy, y + Math.cos(i * 5) * 34, k) + Math.sin(k * Math.PI) * (i % 5 - 2) * 46); g.rotate(e.t * .5 + i); cglow(g, 0, 0, 20, col, .8); drawCard(g, col, .8); g.restore(); }
    if (e.t > 74 && e.t < 94) { g.save(); g.translate(x, y - 90 + prog(e.t, 80, 94) * 90); g.rotate(e.t * .25); cglow(g, 0, 0, 80, col); drawCard(g, col, 3.4); g.restore(); }
    blastAt(g, x, y, e.t - 94, col, 100); }],
  weblock: ["Web-assisted combo", "#e8eef8", 170, [[20, 24], [40, 46], [52, 46], [64, 46], [92, 110]], (g, e, q, c) => {
    veil(g, "#060a14", .4); const [x, y] = cmid(q), f = e.f;
    if (e.t < 92) { const k = prog(e.t, 4, 20); for (const dy of [-34, 0, 30]) line(g, [f.x + f.dir * 34, f.y + FL - 86, lerp(f.x, x, k), lerp(f.y + FL - 86, y + dy, k)], c, 2.6); }
    if (e.t > 20 && e.t < 96) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(g, [x, y, x + Math.cos(a) * 66, y + Math.sin(a) * 76], c, 1.8); } for (const r of [22, 40, 58]) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8; line(g, [x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15, x + Math.cos(b) * r, y + Math.sin(b) * r * 1.15], c, 1.4); } }
    for (const at of [40, 52, 64, 92]) blastAt(g, x, y, e.t - at, c, at == 92 ? 80 : 36); },
    (e, q, f) => { if (e.t > 20 && e.t < 88) q.root = 4; if (e.t > 26 && e.t < 40) f.x = lerp(f.x, clamp(q.x - f.dir * 58, 28, SW - 28), .3); }],
  orbital: ["Orbital strike", "#ff4a5a", 150, [[62, 60], [68, 40], [74, 40], [80, 40], [94, 90]], (g, e, q, c) => {
    veil(g, "#01030c", .65); for (let i = 0; i < 30; i++) { g.fillStyle = "#cfe0ff"; g.fillRect(cam + (i * 137) % VW, (i * 71) % 140, 2, 2); }
    const x = e.x, sy = 34; pg(g, [x - 18, sy - 12, x + 18, sy - 12, x + 26, sy + 8, x - 26, sy + 8], "#8a94a8", 2); for (const s of [-1, 1]) pg(g, [x + s * 30, sy - 8, x + s * 78, sy - 8, x + s * 78, sy + 4, x + s * 30, sy + 4], "#2a5aa8", 2); orb3(g, x, sy + 8, 8, c);
    if (e.t < 58) { const r = 90 - prog(e.t, 0, 56) * 62; ringAt(g, x, FL, r, r * .22, c, 3); line(g, [x - r - 14, FL, x - r + 8, FL], c, 3); line(g, [x + r - 8, FL, x + r + 14, FL], c, 3); line(g, [x, sy + 10, x, FL], c, e.t % 6 < 3 ? 1.6 : .6); }
    else { const w = 78 * Math.min(prog(e.t, 58, 62), prog(e.life - e.t, 0, 14)) + Math.sin(e.t) * 5; g.globalCompositeOperation = "lighter"; for (const [k, col] of [[1, c], [.6, c], [.28, "#ffffff"]]) { g.fillStyle = col; g.fillRect(x - w * k / 2, sy + 10, w * k, FL - sy - 6); } ringAt(g, x, FL, (e.t - 58) * 5, (e.t - 58), "#ffffff", 3); cglow(g, x, FL, 140, c); } }],
  shatter: ["Reality shatter", "#ff5ad8", 210, [[30, 40], [46, 40], [62, 40], [88, 140]], (g, e, q, c) => {
    const [x, y] = cmid(q), broke = e.t >= 88; veil(g, broke ? "#ffffff" : "#0a0014", broke ? .5 * (1 - prog(e.t, 88, 104)) : .35);
    const n = e.t < 30 ? 3 : e.t < 46 ? 6 : e.t < 62 ? 9 : 13;
    if (!broke) for (let i = 0; i < n; i++) { let px = x, py = y; const a = i * 2.4; for (let j = 1; j < 6; j++) { const nx = x + Math.cos(a + Math.sin(i * j * 3) * .4) * j * 46, ny = y + Math.sin(a + Math.sin(i * j * 3) * .4) * j * 38; line(g, [px, py, nx, ny], c, 5); line(g, [px, py, nx, ny], "#ffffff", 1.8); px = nx; py = ny; } }
    else for (let i = 0; i < 26; i++) { const a = i * 2.4, r = (e.t - 88) * (7 + i % 5 * 2), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + (e.t - 88) ** 2 * .12, s = 10 + i % 4 * 6; g.save(); g.translate(px, py); g.rotate(e.t * .2 + i); pg(g, [-s, -s * .4, s * .7, -s, s * .3, s], i % 3 ? "#cfe8ff" : c, 1.6); g.restore(); } }],
  timestop: ["Time manipulation", "#ffd86a", 190, [[70, 24], [74, 24], [78, 24], [82, 24], [86, 24], [96, 140]], (g, e, q, c) => {
    veil(g, "#20242c", .62); const [x, y] = cmid(q), k = Math.min(prog(e.t, 0, 12), prog(e.life - e.t, 0, 12)), R0 = 112 * k;
    ringAt(g, e.x, FL - 100, R0, R0, c, 5); ringAt(g, e.x, FL - 100, R0 * .86, R0 * .86, c, 1.6); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, [e.x + Math.cos(a) * R0 * .86, FL - 100 + Math.sin(a) * R0 * .86, e.x + Math.cos(a) * R0, FL - 100 + Math.sin(a) * R0], c, 4); }
    const spin = e.t < 66 ? Math.min(e.t, 20) * .3 : 6 - (e.t - 66) * .5; for (const [len, sp] of [[.74, 1], [.5, .09]]) line(g, [e.x, FL - 100, e.x + Math.sin(spin * sp) * R0 * len, FL - 100 - Math.cos(spin * sp) * R0 * len], c, 5);
    for (let i = 0; i < 6; i++) if (e.t > 24 + i * 7 && e.t < 70 + i * 4) { const a = i * 1.1 - .2; bigWeapon(g, e, x + Math.cos(a) * 84, y + Math.sin(a) * 84, a + 1.57, .9); }
    for (const [at] of CINE.timestop[3]) blastAt(g, x, y, e.t - at, c, at == 96 ? 90 : 26); }, (e, q) => { if (e.t < 92) q.root = 4; }],
  titans: ["Summoned giants", "#ffb04a", 250, [[44, 80], [64, 80], [94, 100]], (g, e, q, c) => {
    veil(g, "#140a04", .4); const rise = Math.min(prog(e.t, 0, 24), prog(e.life - e.t, 0, 16)), y = FL + 8 + (1 - rise) * 280;
    g.save(); g.beginPath(); g.rect(cam - 100, -200, VW + 200, FL + 208); g.clip();
    for (const s of [-1, 1]) titan(g, e.x + s * 210, y, -s, c, s < 0 ? (e.t < 44 ? prog(e.t, 20, 38) : 1 - prog(e.t, 38, 44)) : (e.t < 64 ? prog(e.t, 44, 58) : e.t < 80 ? 1 - prog(e.t, 58, 64) : prog(e.t, 70, 86) * (1 - prog(e.t, 88, 94))));
    g.restore(); blastAt(g, e.x - 30, FL - 30, e.t - 44, c, 56); blastAt(g, e.x + 30, FL - 30, e.t - 64, c, 56); blastAt(g, e.x, FL - 40, e.t - 94, c, 100); }],
  armory: ["Weapon barrage", "#9ab8ff", 180, [[34, 30], [42, 30], [50, 30], [58, 30], [66, 30], [74, 30], [94, 90]], (g, e, q, c) => {
    veil(g, "#060818", .4);
    for (let i = 0; i < 18; i++) { const at = 32 + i * 2.5, k = prog(e.t, at - 9, at), x = e.x + Math.sin(i * 13) * 70, ty = FL - 22 - (i % 3) * 12, sx = x - e.dir * 90, sy = 40 + (i % 4) * 22; if (e.t < at - 34 || e.t > 96) continue; if (k <= 0) { rift(g, sx, sy, 8, 16, c, e.t + i); bigWeapon(g, e, sx, sy, -e.dir * .42, .8); } else bigWeapon(g, e, lerp(sx, x, k), lerp(sy, ty, k), -e.dir * .42, 1); }
    if (e.t > 72 && e.t < 112) bigWeapon(g, e, e.x, lerp(-60, FL - 130, prog(e.t, 80, 94)), 0, 3.6);
    blastAt(g, e.x, FL - 30, e.t - 94, c, 100); }],
  payload: ["Armored missile assault", "#ff6a2a", 190, [[36, 34], [44, 34], [52, 34], [60, 34], [68, 34], [94, 100]], (g, e, q, c) => {
    veil(g, "#140804", .35); const f = e.f, [x, y] = cmid(q);
    for (const s of [-1, 1]) { const px = f.x - f.dir * 6 + s * 30, py = f.y + FL - 128; if (e.t < 90) { pg(g, [px - 16, py - 14, px + 16, py - 14, px + 16, py + 14, px - 16, py + 14], "#4a5260", 2.4); for (let i = 0; i < 4; i++) orb3(g, px - 7 + i % 2 * 14, py - 6 + (i >> 1) * 12, 4.6, c); } }
    const rocket = (px, py, a, z) => { g.save(); g.translate(px, py); g.rotate(a); g.scale(z, z); cglow(g, -18, 0, 18, c); pg(g, [-12, -5, 8, -5, 17, 0, 8, 5, -12, 5], "#c8d0dc", 1.6); pg(g, [-12, -5, -17, -11, -5, -5], c, 1.2); pg(g, [-12, 5, -17, 11, -5, 5], c, 1.2); g.restore(); };
    for (let i = 0; i < 15; i++) { const at = 34 + i * 2.6, k = prog(e.t, at - 20, at), sx = f.x, sy = f.y + FL - 130; if (k > 0 && k < 1) { const at2 = (u) => [lerp(sx, x + Math.sin(i * 9) * 30, u), lerp(sy, y + Math.cos(i * 4) * 40, u) - Math.sin(u * Math.PI) * (60 + i % 4 * 30)], p = at2(k), n = at2(k + .04); rocket(p[0], p[1], Math.atan2(n[1] - p[1], n[0] - p[0]), 1); } blastAt(g, x + Math.sin(i * 9) * 30, y + Math.cos(i * 4) * 40, e.t - at, c, 26); }
    if (e.t > 72 && e.t < 94) rocket(e.x, lerp(-50, y, prog(e.t, 72, 94)), Math.PI / 2, 4); blastAt(g, x, y, e.t - 94, c, 110); }],
  singularity: ["Gravity collapse", "#8a5aff", 230, [[30, 26], [42, 26], [54, 26], [66, 26], [78, 26], [96, 160]], (g, e, q, c) => {
    veil(g, "#02000a", .55); const x = e.x, y = FL - 100, r = e.t < 88 ? 8 + prog(e.t, 0, 80) * 34 : 42 * (1 - prog(e.t, 88, 96));
    for (let i = 0; i < 26; i++) { const k = 1 - (e.t * .018 + i * .137) % 1, a = i * 2.4 + (1 - k) * 4, d = k * 210; if (e.t < 92) pg(g, [x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - 4, x + Math.cos(a) * d + 6 * k + 2, y + Math.sin(a) * d * .7, x + Math.cos(a) * d, y + Math.sin(a) * d * .7 + 5], i % 3 ? "#6a5a78" : c, 1); }
    if (r > 1) { cglow(g, x, y, r * 3.6, c); g.fillStyle = "#000000"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); ringAt(g, x, y, r, r, "#ffffff", 2); for (let i = 0; i < 3; i++) ringAt(g, x, y, r * (1.7 + i * .5), r * (.45 + i * .14), c, 2.4, e.t * .15 + i * 2, e.t * .15 + i * 2 + 4.6); }
    blastAt(g, x, y, e.t - 96, c, 130); }, (e, q) => { if (e.t < 94) { q.x = lerp(q.x, e.x, .07); } }],
  elements: ["Elemental devastation", "#ffd04a", 180, [[28, 56], [46, 56], [64, 56], [92, 120]], (g, e, q, c) => {
    veil(g, "#0c0a10", .4); const [x, y] = cmid(q), t = e.t;
    if (t > 14 && t < 44) for (let i = 0; i < 14; i++) { const k = (t * .05 + i * .071) % 1; cglow(g, e.x + Math.sin(i * 8) * 40, FL - k * 190, 30 * (1 - k) + 6, i % 2 ? "#ff3a10" : "#ffb02a"); }
    if (t > 34 && t < 62) for (let i = 0; i < 9; i++) { const px = e.x - 80 + i * 20, h = (60 + (i % 3) * 40) * prog(t, 36, 46); pg(g, [px - 12, FL + 4, px, FL - h, px + 12, FL + 4], "#a8e8ff", 1.6); }
    if (t > 52 && t < 74) { for (let i = 0; i < 3; i++) bolt(g, e.x + (i - 1) * 70, 20, e.x, FL - 40, "#7ad8ff", 4, 40); for (let i = 0; i < 7; i++) ringAt(g, e.x, FL - 14 - i * 24, 24 + i * 8 + Math.sin(t * .5 + i) * 6, 9, "#d8ffe8", 3, t * .4 + i, t * .4 + i + 4); }
    for (let i = 0; i < 4; i++) { const col = ["#ff5a1f", "#a8e8ff", "#7ad8ff", "#7acb3a"][i], a = t * .1 + i * TAU / 4; if (t < 86) orb3(g, e.f.x + Math.cos(a) * 62, e.f.y + FL - 80 + Math.sin(a) * 34, 9, col); else { const k = prog(t, 86, 92); if (k < 1) orb3(g, lerp(e.f.x, x, k), lerp(e.f.y + FL - 80, y, k) + Math.sin(a) * 30, 14, col); } }
    blastAt(g, x, y, t - 92, c, 120); }],
  umbra: ["Shadow realm assault", "#c02a5a", 200, [[22, 30], [34, 30], [46, 30], [58, 30], [70, 30], [94, 120]], (g, e, q, c) => {
    veil(g, "#000000", .78 * Math.min(prog(e.t, 0, 14), prog(e.life - e.t, 0, 12))); const [x, y] = cmid(q);
    ringAt(g, e.x, FL, 130, 22, c, 3); for (let i = 0; i < 5; i++) { const px = e.x + Math.sin(i * 5) * 150, py = FL - 150 - (i % 3) * 34; for (const s of [-7, 7]) { g.fillStyle = c; g.fillRect(px + s - 3, py, 7, 3); } cglow(g, px, py, 22, c, .7); }
    for (let i = 0; i < 6; i++) { const at = i < 5 ? 22 + i * 12 : 94, k = 1 - Math.abs(e.t - at) / 11; if (k <= 0) continue; const s = i % 2 ? 1 : -1, px = x + s * (110 - k * 100), py = y + Math.sin(i * 3) * 30; pg(g, [px + s * 60, py - 44, px - s * 10, py - 10, px - s * 46, py, px - s * 10, py + 8, px + s * 60, py + 44, px + s * 34, py], "#0a0208", 2.4); g.fillStyle = c; g.fillRect(px - 2, py - 8, 8, 3); line(g, [px - s * 40, py - 20, px - s * 70, py + 16], c, 4); }
    blastAt(g, x, y, e.t - 94, c, 90); }],
  sixstone: ["Six-stone blast", "#ffcf3a", 320, [[60, 32], [68, 32], [76, 32], [84, 32], [96, 130]], (g, e, q, c) => {
    const f = e.f, d = f.c.custom || {}, t = e.t, dir = e.dir, gems = [...STONES, d.bc || "#ffe04a"], end = Math.min(1, (e.life - t) / 14);
    veil(g, "#05020f", .75 * Math.min(prog(t, 0, 10), end));
    // Raised overhead to show it off, then levelled at the rival
    const up = 1 - Math.pow(1 - prog(t, 0, 16), 3), aim = prog(t, 46, 56), x = f.x + dir * lerp(lerp(14, 34, up), 56, aim), y = f.y + FL + lerp(lerp(-92, -180, up), -96, aim), ang = lerp(dir > 0 ? -Math.PI : Math.PI, -dir * Math.PI / 2, aim), z = lerp(8, 15, up) * lerp(1, .8, aim), q0 = z * 1.34;
    const lit = (i) => prog(t, 16 + i * 5, 20 + i * 5);
    // Rays of each stone's color fan out behind the fist as it wakes
    g.save(); g.globalCompositeOperation = "lighter"; const show = Math.min(prog(t, 16, 22), 1 - prog(t, 50, 60));
    for (let i = 0; i < 18 && show > 0; i++) { const a = i * TAU / 18 + t * .025, k = i % 6; if (!lit(k)) continue; g.globalAlpha = .34 * show * end; pg(g, [x, y, x + Math.cos(a - .07) * 260, y + Math.sin(a - .07) * 260, x + Math.cos(a + .07) * 260, y + Math.sin(a + .07) * 260], gems[k], 0); }
    g.restore(); cglow(g, x, y, 90 + Math.sin(t * .4) * 8, gems[(t / 5 | 0) % 6], .6);
    const sx = f.x + dir * 6, sy = f.y + FL - 92, cx = x - Math.cos(ang + Math.PI / 2) * q0 * 2.2, cy = y - Math.sin(ang + Math.PI / 2) * q0 * 2.2, sleeve = ((f.c.look || {}).col || {}).sleeve || f.c.b;
    line(g, [sx, sy, cx, cy], "#160d14", 17); line(g, [sx, sy, cx, cy], sleeve, 12);
    g.save(); g.translate(x, y); g.rotate(ang); drawRelic(g, { wc: d.wp == "relic" ? d.wc : "#e0ac32", bc: d.bc || "#ffe04a" }, z, t);
    [[-.77, .5], [-.25, .5], [.27, .5], [.79, .5], [1.42, .05], [0, -.45]].forEach(([gx, gy], i) => { const k = lit(i); if (!k) return; const px = gx * q0, py = gy * q0, r = q0 * (i == 5 ? .36 : .2); cglow(g, px, py, r * (3.4 + (1 - k) * 8), gems[i], .9); orb3(g, px, py, r, gems[i]); g.fillStyle = "#ffffff"; g.fillRect(px - 2, py - 2, 3, 3); });
    g.restore();
    for (let i = 0; i < 6; i++) { const age = t - 16 - i * 5; if (age >= 0 && age < 12) ringAt(g, x, y, 10 + age * 9, 10 + age * 9, gems[i], 5 * (1 - age / 12) + 1); }
    // Six colored motes spiral in before it fires
    if (t > 40 && t < 58) for (let i = 0; i < 24; i++) { const k = 1 - (t * .09 + i * .137) % 1, a = i * 2.4 + t * .2; cglow(g, x + dir * 20 + Math.cos(a) * k * 110, y + Math.sin(a) * k * 110, 5 + (1 - k) * 8, gems[i % 6]); }
    // The blast: a white core wrapped in six twisting streams of color
    if (t < 56) return;
    const reach = prog(t, 56, 62), bx = x + dir * q0 * 1.6, [tx, ty] = cmid(q), ex = lerp(bx, tx, reach), ey = lerp(y, ty, reach), w = end * (1 + prog(t, 94, 98) * .7);
    g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
    g.globalAlpha *= .4; line(g, [bx, y, ex, ey], gems[(t / 3 | 0) % 6], 56 * w); g.globalAlpha /= .4;
    g.globalCompositeOperation = "source-over";
    // wide bands of solid color, then the streams over a thin white core
    for (let i = 0; i < 6; i++) line(g, [bx, y + (i - 2.5) * 3 * w, ex, ey + (i - 2.5) * 8 * w], gems[i], 8 * w);
    line(g, [bx, y, ex, ey], "#ffffff", 7 * w);
    for (let i = 0; i < 6; i++) for (const [wd, col] of [[9, "#160d14"], [6, gems[i]]]) { g.strokeStyle = col; g.lineWidth = wd * w; g.beginPath(); for (let j = 0; j <= 22; j++) { const k = j / 22, o = Math.sin(k * 11 - t * .55 + i * TAU / 6) * (12 + k * 28) * w; g.lineTo(lerp(bx, ex, k), lerp(y, ey, k) + o); } g.stroke(); }
    for (let i = 0; i < 4; i++) { const k = (t * .06 + i / 4) % 1; ringAt(g, lerp(bx, ex, k), lerp(y, ey, k), 8 * w, (22 + k * 22) * w, gems[(i + (t / 6 | 0)) % 6], 3); }
    cglow(g, bx, y, 24 * w, "#ffffff"); g.restore();
    // A dome of colored aura swallows the rival
    if (reach == 1) { cglow(g, tx, ty, 96 * w, gems[(t / 4 | 0) % 6], .85); for (let i = 0; i < 6; i++) { const k = (t * .045 + i / 6) % 1; g.save(); g.globalAlpha *= (1 - k) * end; ringAt(g, tx, ty, 20 + k * 80, 28 + k * 100, gems[i], 5); g.restore(); } for (let i = 0; i < 14; i++) { const k = (t * .05 + i * .071) % 1; orb3(g, tx + Math.sin(i * 7) * (20 + k * 50), ty + 60 - k * 190, 6 * (1 - k) + 1, gems[i % 6]); } }
    for (let i = 0; i < 6; i++) { const age = t - 96 - i; if (age >= 0 && age < 16) ringAt(g, tx, ty, age * (13 + i * 2), age * (10 + i * 2), gems[i], 7 * (1 - age / 16) + 1); }
    blastAt(g, tx, ty, t - 96, "#ffffff", 130); }, (e, q) => { if (e.t < 94) q.root = 4; }],
  grandspell: ["Massive magic spell", "#4ad8ff", 210, [[58, 40], [66, 40], [74, 40], [82, 40], [96, 130]], (g, e, q, c) => {
    veil(g, "#030a1c", .5); const k = prog(e.t, 0, 40), f = e.f;
    const sigil = (x, y, rx, ry, spin) => { ringAt(g, x, y, rx, ry, c, 4); ringAt(g, x, y, rx * .82, ry * .82, "#ffffff", 1.6); for (const n of [3, -3]) for (let i = 0; i < 3; i++) { const a = spin * Math.sign(n) + i * TAU / 3 + (n < 0 ? Math.PI : 0), b = a + TAU / 3; line(g, [x + Math.cos(a) * rx * .82, y + Math.sin(a) * ry * .82, x + Math.cos(b) * rx * .82, y + Math.sin(b) * ry * .82], c, 2.4); } for (let i = 0; i < 10; i++) { const a = -spin + i * TAU / 10; orb3(g, x + Math.cos(a) * rx * .91, y + Math.sin(a) * ry * .91, 3.4, c); } };
    sigil(f.x, f.y + FL, 80 * k, 16 * k, e.t * .06); sigil(e.x, FL, 140 * k, 28 * k, -e.t * .05); sigil(e.x, 44, 170 * k, 34 * k, e.t * .08);
    if (e.t > 54) { g.globalCompositeOperation = "lighter"; const a = Math.min(prog(e.t, 54, 60), prog(e.life - e.t, 0, 14)); for (let i = -2; i <= 2; i++) { const px = e.x + i * 40, w = (20 + Math.sin(e.t * .9 + i) * 6) * a; g.fillStyle = c; g.fillRect(px - w / 2, 44, w, FL - 44); g.fillStyle = "#ffffff"; g.fillRect(px - w / 6, 44, w / 3, FL - 44); } cglow(g, e.x, FL - 60, 180 * a, c); } }]
};

for (const id in CINE) {
  const [, color, reach, hits, , twist] = CINE[id];
  SUPERFX[id] = (f) => { const o = A(1 - f.side); shake = 8; place(f, "cine", 116, { id, st: sst(f, color), x: o.x, fin: (f.c.custom || {}).sfin || "burst", step: (e, q) => {
    const last = hits[hits.length - 1][0];
    if (e.t < last - 20) e.x = lerp(e.x, clamp(q.x, 60, SW - 60), .08);
    if (twist) twist(e, q, e.f);
    for (const [at, d] of hits) if (e.t == at && Math.abs(q.x - e.x) < reach) {
      const end = at == last; shake = end ? 14 : 7; S.proj();
      const hr = rhit(e, q, d, { rk: 5, kb: end ? 9 : .4, st: 26, ...(end ? { la: -10 } : {}) });
      if (end && hr === true) { flash = 4; e.boom = [q.x, q.y + FL - 60]; if (e.fin != "none") burst2(q.x, q.y - 60, e.fin == "embers" ? "#ff8a2a" : e.st.c1, 80); }
    }
  } }); };
}
// The finishing flourish the player picked, drawn where the last hit landed
const flourish = (g, e) => {
  const [x, y] = e.boom, age = e.t - CINE[e.id][3].at(-1)[0], k = age / 20, c = e.st.c1; if (k > 1) return;
  if (e.fin == "shock") for (let i = 0; i < 3; i++) { const r = (k + i * .18) * 190; ringAt(g, x, FL, r, r * .18, i ? c : "#ffffff", 5 * (1 - k)); }
  if (e.fin == "embers") for (let i = 0; i < 22; i++) cglow(g, x + Math.sin(i * 12) * k * 130, y - k * (40 + i * 6) + Math.sin(age + i) * 4, 9 * (1 - k) + 2, i % 2 ? "#ff5a1f" : "#ffd04a");
  if (e.fin == "shards") for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = k * 160, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + k * k * 60, s = 9 * (1 - k) + 2; pg(g, [px - s, py, px, py - s * 1.8, px + s, py, px, py + s * .8], i % 2 ? c : "#ffffff", 1.2); }
  if (e.fin == "burst") blastAt(g, x, y, age, c, 80);
};
GFX.cine = (g, e) => {
  g.globalAlpha = Math.min(1, e.t / 8, (e.life - e.t) / 12);
  g.save(); CINE[e.id][4](g, e, A(1 - e.side), e.st.c1); g.restore();
  if (e.boom) flourish(g, e);
};
