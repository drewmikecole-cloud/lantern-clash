// Fighters whose own arms do the work: poses set by a super, and the exact place each hand ends up.
const strike = (q, pose, k = .55) => { q.p = q.p.map((v, i) => lerp(v, pose[i], k)); q.act = q.p.slice(); };
const reachLen = (c) => ARML * (c.look ? c.look.armlen || 1 : 1);
const handOf2 = (f, far) => { const c = sizeSheet(f), j = jointsOf(c, f.p), [x, y] = far ? j.far : j.near, u = f.p[far ? 3 : 1], l = f.p[far ? 4 : 2], n = reachLen(c) * j.s + 3, z = drawScale(f); return [f.x + f.dir * z * (x + (Math.sin(u) + Math.sin(l)) * n), f.y + z * (y + (Math.cos(u) + Math.cos(l)) * n)]; };
// The arm angle that points from the shoulders at a spot in the arena
const armTo = (f, x, y) => { const j = jointsOf(sizeSheet(f), f.p), z = drawScale(f); return Math.atan2((x - f.x) * f.dir / z - (j.near[0] + j.far[0]) / 2, (y - f.y) / z - j.near[1]); };

// ---------- Body flames ----------
// Any mix of head, arms, body and legs burns. The fire follows the real joints, so it moves with every pose.
const TORCHPARTS = [["head", "Head"], ["arms", "Arms"], ["body", "Body"], ["legs", "Legs"]], TORCHC = "#ff6a1a";
// Worn as part of the look, so it burns from the first bell to the last whatever else is going on
const torchOf = (c) => { const L = c.look; return L && L.burn && L.burn.length ? { on: L.burn, c: (L.col || {}).burn || TORCHC } : null; };
// Knocked down or flipping: the limbs turn with the body, the flames still rise
const turnLimbs = (b, rot, air) => { const z = 48 * b.s, dy = -z + Math.min(1, Math.abs(rot) / 1.5) * (air ? 0 : 34) * b.s, C = Math.cos(rot), S = Math.sin(rot), t = ([x, y]) => [x * C - (y + z) * S, dy + x * S + (y + z) * C]; for (const k of ["head", "hip", "neck"]) b[k] = t(b[k]); for (const k of ["near", "far", "legN", "legF"]) b[k] = b[k].map(t); return b; };
const limbsOf = (c, p) => {
  const j = jointsOf(c, p), s = j.s, n = reachLen(c) * s, L = c.look || {}, T0 = LEGL * (L.leg || 1) * s, down = Math.max(Math.cos(p[5]) + Math.cos(p[6]), Math.cos(p[7]) + Math.cos(p[8])), hy = -down * T0 - 5 * s, lx = (L.build ? 5 * (BUILD[L.build][1] * .5 + .5) * lerp(1, L.hips ?? 1, .8) * lerp(1, L.girth || 1, .5) : 5) * s;
  const run = (x, y, a, b, l) => [[x, y], [x + Math.sin(a) * l, y + Math.cos(a) * l], [x + (Math.sin(a) + Math.sin(b)) * l, y + (Math.cos(a) + Math.cos(b)) * l]];
  return { s, r: j.r, head: [j.head[0] + 3.5 * s, j.head[1] - 12 * s], near: run(...j.near, p[1], p[2], n), far: run(...j.far, p[3], p[4], n), hip: [0, hy], neck: j.neck, legN: run(-lx, hy, p[7], p[8], T0), legF: run(lx, hy, p[5], p[6], T0) };
};
const FIRESET = new Map(), fireSet = (c) => { let v = FIRESET.get(c); if (!v) FIRESET.set(c, v = parseInt(c.slice(1, 3), 16) >= parseInt(c.slice(5, 7), 16) ? [shade2(c, -.48), c, mixHex(c, "#ffc83a", .62), "#fff3b8"] : [shade2(c, -.48), c, mixHex(c, "#c8f4ff", .55), "#f4fdff"]); return v; };
// One upright tongue of flame in three hard-edged colors
const tongue = (g, x, y, h, w, lean, cols, i) => { const t = Math.floor(T / 3), f = .72 + .28 * Math.sin(t * 1.9 + i * 2.3), H = h * f, X = x + lean + Math.sin(t * 1.3 + i) * w * .5; for (const [k, c] of [[1, cols[1]], [.68, cols[2]], [.34, cols[3]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, y + w * .3); g.quadraticCurveTo(x - w * k * 1.1, y - H * k * .45, lerp(x, X, k), y - H * k); g.quadraticCurveTo(x + w * k * 1.1, y - H * k * .4, x + w * k, y + w * .3); g.fill(); } };
// Tongues licking up off a limb
const burnLimb = (g, pts, r, cols, lean, seed, from = 0, N = 6) => { const at = (k) => { const n = (pts.length - 1) * k, i = Math.min(pts.length - 2, Math.floor(n)); return [lerp(pts[i][0], pts[i + 1][0], n - i), lerp(pts[i][1], pts[i + 1][1], n - i)]; }; for (let i = 0; i <= N; i++) { const [x, y] = at(lerp(from, 1, i / N)), q = i % 2 ? 1 : -1; tongue(g, x + q * r * .75, y, r * (2.2 + (i % 3) * .7), r * .72, lean * (.6 + i * .06), cols, seed + i); } };
// The fighter's own sprite turned to living fire, whole or only inside the chosen parts
let emberL = null;
const emberBody = (g, c, p, f, b, on, cols) => {
  const m = g.getTransform(), sx = Math.hypot(m.a, m.b), sy = Math.hypot(m.c, m.d); if (sy < .1 || sy > 3) return; const d = clamp(Math.round(sy * 20) / 20, .2, 3), v = sprite(c, p, T, f, d), w = v.width, h = v.height; emberL ||= document.createElement("canvas"); if (emberL.width != w || emberL.height != h) { emberL.width = w; emberL.height = h; }
  const q = emberL.getContext("2d"), ox = Math.round(AX / UP * d), oy = Math.round(AY / UP * d), k = b.s * d, t = Math.floor(T / 3); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.globalAlpha = 1; q.clearRect(0, 0, w, h);
  if (on.length < 4) {
    q.lineCap = q.lineJoin = "round"; q.strokeStyle = q.fillStyle = "#fff"; const run = (pts, z, from = 0) => { q.lineWidth = z * k; q.beginPath(); pts.forEach(([x, y], i) => { if (!i && from) { x = lerp(x, pts[1][0], from); y = lerp(y, pts[1][1], from); } q.lineTo(ox + x * d, oy + y * d); }); q.stroke(); }, fat = b.r / b.s / 5.6;
    if (on.includes("arms")) { run(b.near, 21 * fat); run(b.far, 21 * fat); } if (on.includes("legs")) { run(b.legN, 25 * fat, .16); run(b.legF, 25 * fat, .16); }
    if (on.includes("body")) run([[b.hip[0], b.hip[1] - 2 * b.s], [b.neck[0], b.neck[1] + 5 * b.s]], 33 * fat); if (on.includes("head")) { q.beginPath(); q.arc(ox + (b.head[0] - 2 * b.s) * d, oy + (b.head[1] - 4 * b.s) * d, 23 * k, 0, TAU); q.fill(); }
    q.globalCompositeOperation = "source-in";
  }
  q.drawImage(v, 0, 0); q.globalCompositeOperation = "source-atop"; q.globalAlpha = .66; q.fillStyle = cols[1]; q.fillRect(0, 0, w, h);
  // Molten patches climb the body
  for (const [n, v2, z, a, sp] of [[30, cols[2], 11, .8, 1.5], [22, cols[3], 5.5, .85, 2.1], [14, cols[0], 5, .55, 1.1]]) { q.fillStyle = v2; q.globalAlpha = a; for (let i = 0; i < n; i++) { const y = h - ((i * 61.8 + t * sp * 3) % 100) / 100 * h, x = ox + Math.sin(i * 12.9 + n) * w * .24 + Math.sin(t * .4 + i) * 3, r = z * d * (.6 + (i % 4) * .2); q.beginPath(); q.moveTo(x, y - r * 2.1); q.quadraticCurveTo(x + r * 1.1, y - r * .2, x + r * .6, y + r * .7); q.quadraticCurveTo(x, y + r * 1.3, x - r * .6, y + r * .7); q.quadraticCurveTo(x - r * 1.1, y - r * .2, x, y - r * 2.1); q.fill(); } }
  g.save(); g.imageSmoothingEnabled = false; const thin = sx / sy; g.setTransform(Math.sign(m.a) * (Math.abs(thin - 1) < .06 ? 1 : thin), 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(emberL, -ox, -oy); g.restore(); return { v, ox, oy };
};
// Eyes of white fire, set exactly where this drawing put the head and to the eye settings chosen in the creator
const emberEyes = (g, at, cols) => {
  const H = at && at.v.head; if (!H) return; const { m, S, L } = H, w = g.getTransform(), sx = Math.hypot(w.a, w.b), sy = Math.hypot(w.c, w.d), thin = sx / sy, z = L.eyez || 1, wide = L.eyes == "wide" || L.eyes == "round" ? .7 : 0, k = L.eyefx;
  g.save(); g.setTransform(Math.sign(w.a) * (Math.abs(thin - 1) < .06 ? 1 : thin), 0, 0, 1, Math.round(w.e), Math.round(w.f)); g.translate(-at.ox, -at.oy); g.transform(m.a / S, m.b / S, m.c / S, m.d / S, m.e / S, m.f / S);
  const eye = (x, y, q, tilt) => { g.save(); g.translate(x, y); g.rotate(tilt); g.scale(q, q); const f = Math.sin(T * .35 + x) * .8; for (const [e, c] of [[1.5, cols[0]], [1, cols[2]], [.72, "#ffffff"]]) pg(g, [-3.6 * e, -1.7 * e, -4.6 * e - (e == 1 ? 1.6 : 0), -3.6 * e - (e == 1 ? 2 + f : 0), -1.2 * e, -1.9 * e, 3.3 * e, .1 * e, 2.4 * e, 1.7 * e, -1.6 * e, 1.7 * e], c, 0); g.restore(); };
  const X = L.eyeX || 0, Y = -11.6 + (L.eyeY || 0), G = L.eyeG || 0, R1 = (L.eyeR || 0) * Math.PI / 180;
  if (k == "cyclops") eye(7 + X, Y - .4, 1.7 * z, 0); else for (const [dy, q] of k == "four" ? [[0, 1], [4.5, .72]] : [[0, 1]]) { eye(3.2 + X - G, Y + dy, (.92 + wide * .25) * z * q, R1); g.save(); g.translate(11 + X + G * .3, Y + dy); g.scale(-1, 1); eye(0, 0, (.74 + wide * .2) * z * q, R1); g.restore(); }
  g.restore();
};
// Called in the fighter's own space, once behind the sprite and once in front
const torchFx = (g, c, p, back, f = {}, src = c) => {
  const q = torchOf(c); if (!q || c.beast) return; const st = (f.real || {}).st ?? "", rest3 = c.look && (!st || st == "idle" || st == "walk"), b = limbsOf(c, rest3 ? p.map((v, i) => v - (i == 1 ? .42 : i == 2 ? .62 : 0)) : p), rot = Math.round(((f.real || {}).rot || 0) / .2) * .2, cols = fireSet(q.c), has = (k) => q.on.includes(k), hide = f.hide || "", lean = -4 + clamp(-(f.vx || 0) * (f.dir || 1) * 2.4, -16, 12), r = b.r * 1.25, all = q.on.length == 4;
  if (rot) turnLimbs(b, rot, f.real.air); g.save();
  if (back) {
    bloom(g, 0, (b.hip[1] + b.neck[1]) / 2, all ? 92 * b.s : 52 * b.s, q.c, .55);
    if (has("body")) for (let i = 0; i < 7; i++) tongue(g, lerp(b.hip[0], b.neck[0], i / 6) + (i % 2 ? 15 : -16) * b.s, lerp(b.hip[1], b.neck[1], i / 6) + 6, (34 + i % 3 * 7) * b.s, 9 * b.s, lean * 1.6, cols, i);
    if (has("head") && !hide.includes("h")) for (let i = 0; i < 8; i++) tongue(g, b.head[0] - (15 - i * 4) * b.s, b.head[1] + (4 - Math.sin(i / 7 * Math.PI) * 12) * b.s, (36 + (i % 3) * 10) * b.s, 8 * b.s, lean * 1.6, cols, i + 30);
    if (has("arms")) { if (!hide.includes("f")) burnLimb(g, b.far, r * 1.25, cols, lean, 11, .1); if (!hide.includes("n")) burnLimb(g, b.near, r * 1.25, cols, lean, 15, .1); }
    if (has("legs")) { burnLimb(g, b.legF, r * 1.35, cols, lean, 21, .1); burnLimb(g, b.legN, r * 1.35, cols, lean, 41, .1); }
    g.restore(); return;
  }
  const drawn = emberBody(g, src, p, f.real || { side: 0, st: "", dir: f.dir || 1 }, b, q.on, cols);
  if (has("legs")) { burnLimb(g, b.legF, r * .8, cols, lean, 25, .3, 4); burnLimb(g, b.legN, r * .8, cols, lean, 45, .3, 4); }
  if (has("body")) for (let i = 0; i < 4; i++) tongue(g, lerp(b.hip[0], b.neck[0], i / 3) + (i % 2 ? 9 : -9) * b.s, lerp(b.hip[1], b.neck[1], i / 3) + 5, 17 * b.s, 5 * b.s, lean, cols, i + 50);
  // Hair of fire, and burning eyes in a face that still reads
  if (has("head") && !hide.includes("h")) { const [x, y] = b.head, z = b.s * (c.look ? c.look.head || 1 : 1); for (let i = 0; i < 8; i++) tongue(g, x + (i * 3.9 - 17) * z, y - (5 + Math.sin(i / 7 * Math.PI) * 8) * z, (25 + (i * 5 % 3) * 8) * z, 5.8 * z, lean * 1.4, cols, i + 60); }
  if (has("arms")) { if (!hide.includes("n")) burnLimb(g, b.near, r * .8, cols, lean, 1, .2, 4); if (!hide.includes("f")) burnLimb(g, [b.far[1], b.far[2]], r * .8, cols, lean, 5, .4, 2); }
  if (has("head")) emberEyes(g, drawn, cols);
  // Embers drift up and away
  const a0 = g.globalAlpha; for (let i = 0; i < 12; i++) { const k = (T * (.011 + i % 4 * .003) + i * .377) % 1, z = 2 + (i % 3); g.globalAlpha = a0 * (1 - k); g.fillStyle = i % 3 ? cols[2] : q.c; g.fillRect(Math.sin(i * 5.3 + k * 4) * 46 * b.s, -120 * b.s * (.2 + k * 1.1), z, z); }
  g.restore();
};
// Draws a figure with its fire, for every screen that shows one
const burning = (g, c, p, how, draw, src = c) => { const on = torchOf(c); if (on) torchFx(g, c, p, true, how); draw(); if (on) torchFx(g, c, p, false, how, src); };
// Animal shapes keep burning too: tongues along the back, whatever the animal
const SPINE = { bear: -92, wolf: -64, hawk: -66, gorilla: -104, panther: -64, bull: -90 };
const beastFire = (g, f, back) => { const q = torchOf(f.c); if (!q) return; const cols = fireSet(q.c), y0 = SPINE[f.c.beast] ?? -70, lean = clamp(-(f.vx || 0) * f.dir * 2.4, -16, 12) - 6; g.save(); if (back) { bloom(g, 0, y0, 84, q.c, .55); for (let i = 0; i < 12; i++) tongue(g, -46 + i * 8, y0 + 12 - Math.sin(i / 11 * Math.PI) * 14, 38 + (i * 5 % 3) * 11, 9, lean, cols, i); } else for (let i = 0; i < 8; i++) tongue(g, -36 + i * 10, y0 + 22 + (i % 3) * 11, 20 + i % 3 * 6, 6, lean, cols, i + 20); g.restore(); };
