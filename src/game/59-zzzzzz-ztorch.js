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
  const j = jointsOf(c, p), s = j.s, n = reachLen(c) * s, L = c.look || {}, T0 = LEGL * (L.leg || 1) * s, down = Math.max(Math.cos(p[5]) + Math.cos(p[6]), Math.cos(p[7]) + Math.cos(p[8])), hy = -down * T0 - 5 * s, lx = (L.build ? hipAt(L).lx : 5) * s;
  const run = (x, y, a, b, l) => [[x, y], [x + Math.sin(a) * l, y + Math.cos(a) * l], [x + (Math.sin(a) + Math.sin(b)) * l, y + (Math.cos(a) + Math.cos(b)) * l]];
  return { s, r: j.r, head: [j.head[0] + 3.5 * s, j.head[1] - 12 * s], near: run(...j.near, p[1], p[2], n), far: run(...j.far, p[3], p[4], n), hip: [0, hy], neck: j.neck, legN: run(-lx, hy, p[7], p[8], T0), legF: run(lx, hy, p[5], p[6], T0) };
};
const FIRESET = new Map(), fireSet = (c) => { let v = FIRESET.get(c); if (!v) FIRESET.set(c, v = parseInt(c.slice(1, 3), 16) >= parseInt(c.slice(5, 7), 16) ? [shade2(c, -.48), c, mixHex(c, "#ffc83a", .62), "#fff3b8"] : [shade2(c, -.48), c, mixHex(c, "#c8f4ff", .55), "#f4fdff"]); return v; };
// One upright tongue of flame in three hard-edged colors
const tongue = (g, x, y, h, w, lean, cols, i) => { const t = Math.floor(T / 3), f = .72 + .28 * Math.sin(t * 1.9 + i * 2.3), H = h * f, X = x + lean + Math.sin(t * 1.3 + i) * w * .5; for (const [k, c] of [[1, cols[1]], [.68, cols[2]], [.34, cols[3]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, y + w * .3); g.quadraticCurveTo(x - w * k * 1.1, y - H * k * .45, lerp(x, X, k), y - H * k); g.quadraticCurveTo(x + w * k * 1.1, y - H * k * .4, x + w * k, y + w * .3); g.fill(); } };
// Fire grown from the drawing itself. Every burning pixel is fuel: flames climb from whatever outline is there (hair,
// shoulders, fists, boots), sway as they rise and thin out to nothing, so they follow any pose, outfit or haircut.
let NOISE = null;
const noiseTile = () => { const rn = rng(77), n = 32, L = Array.from({ length: n * n }, () => rn()), o = NOISE = new Float32Array(65536), ez = (v) => v * v * (3 - 2 * v); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = x >> 3, j = y >> 3, u = ez((x & 7) / 8), v = ez((y & 7) / 8), q = (a, b) => L[((j + b) % n) * n + (i + a) % n]; o[y << 8 | x] = lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), v); } };
const nz = (u, v) => NOISE[(v & 255) << 8 | u & 255];
/* q: context holding the art, w x h with room above it. d: pixels per unit. head: [x, y, radius] burns taller, or null.
   keepHead: a face to leave clear when the head itself isn't burning. own: leave the art's own colors alone. */
const ignite = (q, w, h, d, t, { cols, lean = 0, head, keepHead, own, seed = 0 }) => {
  if (!NOISE) noiseTile(); const im = q.getImageData(0, 0, w, h), px = im.data, n = w * h, D = new Uint8Array(n), hot = new Uint8Array(n), k = PX / d, C = cols.map((c) => [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) / 17) * 17)), base = 25 * d, most = Math.ceil(base * 2.7);
  const put = (i, c, a = 255) => { px[i] = C[c][0]; px[i + 1] = C[c][1]; px[i + 2] = C[c][2]; px[i + 3] = a; }, hr = head ? head[2] ** 2 : 0, kr = keepHead ? keepHead[2] ** 2 : 0;
  // How far below each empty pixel the fuel is
  for (let x = 0; x < w; x++) { let last = -1, tag = 0; for (let y = h - 1; y >= 0; y--) { const i = y * w + x; if (px[i * 4 + 3] > 100) { last = y; tag = head && (x - head[0]) ** 2 + (y - head[1]) ** 2 < hr ? 2 : 1; D[i] = 0; } else D[i] = last < 0 ? 255 : Math.min(255, last - y); hot[i] = tag; } }
  for (let y = 0; y < h; y++) for (let x = 6; x < w - 6; x++) {
    const i = y * w + x, j = i * 4;
    if (!D[i] && hot[i]) {
      // The body: its own light and shade, seen through fire running up it
      const L = (px[j] * .3 + px[j + 1] * .59 + px[j + 2] * .11) / 255, up = nz(x * 2.3 * k + seed, (y * .8 * k + t * 4.2) | 0), v = hot[i] == 2 ? L * .95 + up * .42 : L * .74 + up * .62 + (y && D[i - w] ? .16 : 0);
      if (own) { if (up < .8) px[j + 3] = 0; else put(j, up > .9 ? 3 : 2); } else put(j, v < .3 ? 0 : v < .66 ? 1 : v < .98 ? 2 : 3); continue;
    }
    const near = Math.min(D[i], D[i - 1] + 1, D[i + 1] + 1, D[i - 2] + 3, D[i + 2] + 3, D[i - 3] + 5, D[i + 3] + 5, D[i - 6] + 9, D[i + 6] + 9, x > 9 ? D[i - 10] + 15 : 255, x < w - 10 ? D[i + 10] + 15 : 255); if (near > most) continue; if (keepHead && (x - keepHead[0]) ** 2 + (y - keepHead[1]) ** 2 < kr) continue;
    const sway = (nz(x * .9 * k + seed, (y * 1.1 * k + t * 5) | 0) - .5) * Math.min(near, 15 * d) * 1.15 + lean * near / base * d * .5, X = clamp(Math.round(x + sway), 2, w - 3), I = y * w + X, dd = Math.min(D[I], D[I - 1] + 1, D[I + 1] + 1, D[I - 2] + 3, D[I + 2] + 3) + Math.abs(X - x) * 1.25;
    const tall = base * (.2 + 1.55 * nz(X * 1.9 * k + seed, (t * 3.1 + 90) | 0) ** 1.7) * ((hot[I] || hot[i]) == 2 ? 1.5 : 1), v = 1 - dd / tall + (nz(x * 1.7 * k, (y * 1.3 * k + t * 7.5) | 0) - .5) * .5 * Math.min(1, dd / (6 * d));
    if (v > .04) put(j, dd < 1.4 ? 3 : v > .6 ? 2 : v > .24 ? 1 : 0);
  }
  q.putImageData(im, 0, 0);
};
// The fighter's sprite, whole or only the chosen parts, set alight. Held for three steps like any other drawing.
const lit = new WeakMap(); let partL = null;
const emberBody = (g, c, p, f, b, on, cols, lean) => {
  const m = g.getTransform(), sx = Math.hypot(m.a, m.b), sy = Math.hypot(m.c, m.d); if (sy < .1 || sy > 3) return; const d = clamp(Math.round(sy * 20) / 20, .2, 3), v = sprite(c, p, T, f, d), w = v.width, pad = Math.ceil(44 * d), h = v.height + pad, t = Math.floor(T / (lite() ? 6 : 3)), ox = Math.round(AX / UP * d), oy = Math.round(AY / UP * d) + pad, all = on.length > 3, hide = (magic.find((e) => e.hide && e.f == f) || {}).hide || "";
  let e = lit.get(c); if (!e) { const o = document.createElement("canvas"); lit.set(c, e = { o, q: o.getContext("2d", { willReadFrequently: true }), id: "" }); } const id = [v.sid, t, d, on, cols[1], Math.round(lean / 3)].join();
  if (e.id != id) {
    e.id = id; const q = e.q, k = b.s * d; if (e.o.width != w || e.o.height != h) { e.o.width = w; e.o.height = h; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, w, h); const head = [ox + b.head[0] * d, oy + (b.head[1] - 3 * b.s) * d, 24 * k * (c.look ? c.look.head || 1 : 1)];
    if (!all) {
      q.lineCap = q.lineJoin = "round"; q.strokeStyle = q.fillStyle = "#fff"; const run = (pts, z, from = 0) => { q.lineWidth = z * k; q.beginPath(); pts.forEach(([x, y], i) => { if (!i && from) { x = lerp(x, pts[1][0], from); y = lerp(y, pts[1][1], from); } q.lineTo(ox + x * d, oy + y * d); }); q.stroke(); }, fat = b.r / b.s / 5.6;
      if (on.includes("arms")) { run(b.near, 21 * fat); run(b.far, 21 * fat); } if (on.includes("legs")) { run(b.legN, 25 * fat, .16); run(b.legF, 25 * fat, .16); }
      if (on.includes("body")) run([[b.hip[0], b.hip[1] - 2 * b.s], [b.neck[0], b.neck[1] + 5 * b.s]], 33 * fat); if (on.includes("head")) { q.beginPath(); q.arc(head[0] - 2 * k, head[1], head[2], 0, TAU); q.fill(); }
      q.globalCompositeOperation = "source-in";
    }
    q.drawImage(v, 0, pad); q.globalCompositeOperation = "source-over"; const burns = on.includes("head") && !hide.includes("h"); ignite(q, w, h, d, t, { cols, lean, head: burns ? head : null, keepHead: burns ? null : [head[0], head[1] + 2 * k, head[2] * .72], seed: (sheets.get(c) || 0) * 31 & 255 });
  }
  g.save(); g.imageSmoothingEnabled = false; const thin = sx / sy; g.setTransform(Math.sign(m.a) * (Math.abs(thin - 1) < .06 ? 1 : thin), 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(e.o, -ox, -oy); g.restore(); return { v, ox, oy: oy - pad };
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
  const q = torchOf(c); if (!q || c.beast) return; const st = (f.real || {}).st ?? "", rest3 = c.look && (!st || st == "idle" || st == "walk"), b = limbsOf(c, rest3 ? p.map((v, i) => v - (i == 1 ? .42 : i == 2 ? .62 : 0)) : p), rot = Math.round(((f.real || {}).rot || 0) / .2) * .2, cols = fireSet(q.c), has = (k) => q.on.includes(k), hide = f.hide || "", lean = -4 + clamp(-(f.vx || 0) * (f.dir || 1) * 2.4, -16, 12), all = q.on.length == 4;
  if (rot) turnLimbs(b, rot, f.real.air); g.save();
  if (back) { bloom(g, 0, (b.hip[1] + b.neck[1]) / 2, all ? 96 * b.s : 54 * b.s, q.c, .5 + .08 * Math.sin(T * .3)); g.restore(); return; }
  const drawn = emberBody(g, src, p, f.real || { side: 0, st: "", dir: f.dir || 1 }, b, q.on, cols, lean);
  if (has("head") && !hide.includes("h")) emberEyes(g, drawn, cols);
  // Embers drift up and away
  const a0 = g.globalAlpha; for (let i = 0; i < 12; i++) { const k = (T * (.011 + i % 4 * .003) + i * .377) % 1, z = 2 + (i % 3); g.globalAlpha = a0 * (1 - k); g.fillStyle = i % 3 ? cols[2] : q.c; const y0 = all || has("body") ? -70 : has("head") ? b.head[1] / b.s : has("arms") ? -76 : -24; g.fillRect((Math.sin(i * 5.3) * 26 + Math.sin(T * .07 + i) * 7) * b.s, (y0 + Math.cos(i * 3.1) * (all ? 44 : 16) - k * 74) * b.s, z, z); }
  g.restore();
};
// Draws a figure with its fire, for every screen that shows one
const burning = (g, c, p, how, draw, src = c) => {
  const on = torchOf(c), smk = smokeOf2(c), f = how.real, ring = f && c.fx == "metal", ride = f && f.flying && metalRider(c);
  if (ring) metalRing(g, c, false); if (f) magicRing(g, c, false, f); if (ride) slabAt(g, c, f); if (smk) smokeRing(g, c, false, f); tents(g, c, p, how); if (on) torchFx(g, c, p, true, how); draw(); if (on) torchFx(g, c, p, false, how, src); if (ring) metalRing(g, c, true); if (f) magicRing(g, c, true, f); if (smk) smokeRing(g, c, true, f);
};
// Animal shapes burn the same way, over their own coat
let beastL = null;
const beastFire = (g, f, back) => {
  const q = torchOf(f.c); if (!q) return; if (back) return bloom(g, 0, -60, 90, q.c, .55); const m = g.getTransform(), d = Math.min(2, Math.hypot(m.c, m.d)), w = Math.ceil(330 * d), h = Math.ceil(270 * d), ox = Math.round(w / 2), oy = Math.round(h - 26 * d); if (d < .1) return;
  beastL ||= (() => { const o = document.createElement("canvas"); return { o, q: o.getContext("2d", { willReadFrequently: true }) }; })(); if (beastL.o.width != w || beastL.o.height != h) { beastL.o.width = w; beastL.o.height = h; }
  const x = beastL.q; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(d, 0, 0, d, ox, oy); x.save(); beastForm(x, f); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); ignite(x, w, h, d, Math.floor(T / 3), { cols: fireSet(q.c), lean: clamp(-(f.vx || 0) * f.dir * 2.4, -16, 12) - 4, own: true });
  g.save(); g.imageSmoothingEnabled = false; g.setTransform(Math.sign(m.a) || 1, 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(beastL.o, -ox, -oy); g.restore();
};
