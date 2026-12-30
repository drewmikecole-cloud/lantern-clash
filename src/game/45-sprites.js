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
// The same fighter in other clothes: every cloth and metal color turned a third of the way round, skin, hair and eyes kept
const turnHue = (h, by = .38) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; if (d < .07) return l > .5 ? shade2(h, -.45) : mixHex(h, "#ffffff", .42); let u = M == r ? ((g - b) / d + 6) % 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4; u = (u / 6 + by) % 1; const s = d / (1 - Math.abs(2 * l - 1) || 1), q = s * Math.min(l, 1 - l), f = (n) => { const k = (n + u * 12) % 12; return Math.round(clamp(l - q * Math.max(-1, Math.min(k - 3, 9 - k, 1)), 0, 1) * 255).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
const ALTS = {}, altLook = (id) => ALTS[id] ||= Object.fromEntries(Object.entries(LOOK[id]).map(([k, v]) => [k, typeof v == "string" && !["skin", "hair", "eye"].includes(k) && v != LOOK[id].skin ? turnHue(v) : v]));
// Lines inside a sprite are deep shades of the part itself; only the outer outline is near black
const ink = (h) => shade2(h, glowQ ? -.62 : -.76);
// fur: animals are drawn with rounded outlines and brushed coats
let fur = false;
const pg = (g, p, c, o = 1.5) => {
  const path = () => { if (fur && p.length > 9) { const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); return blob(g, q); } g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }; path();
  if (o >= 1.2 && c[0] == "#" && !low()) {
    // Outlined shapes get a shadow edge, so armor, hats and gear have weight
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
    const k = Math.min(4, Math.min(x1 - x0, y1 - y0) * .2);
    if (k > .7) { g.fillStyle = shade2(c, -.34); g.fill(); g.save(); g.clip(); g.translate(-k, -k); path(); g.fillStyle = c; g.fill(); if (MATS && finishOf(c)) { g.translate(k, k); finish(g, c, x0, y0, x1 - x0, y1 - y0); g.translate(-k, -k); } if (fur && y1 - y0 > 18 && x1 - x0 > 18) { g.translate(k, k); for (let i = 0; i < 16; i++) { const u = (i * .618) % 1, v = (i * .377) % 1, x = lerp(x0, x1, u), y = lerp(y0, y1, .2 + v * .75); brush(g, x + 5, y - 2, x + 1, y, x - 5, y + 4, 1, shade2(c, i % 3 ? -.3 : .24)); } } g.restore(); path(); } else { g.fillStyle = c; g.fill(); }
  } else { g.fillStyle = c; g.fill(); }
  if (o) { g.lineWidth = o; g.lineJoin = "round"; g.strokeStyle = c[0] == "#" ? ink(c) : OUT; g.stroke(); }
};
// Tapered limb in three flat tones
const tube = (g, x1, y1, r1, x2, y2, r2, c, b = 1, pass = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1), H = Math.PI / 2;
  const path = (k, ox, oy) => {
    const q = (u, v) => [x1 + ox + Math.cos(a) * u - Math.sin(a) * v, y1 + oy + Math.sin(a) * u + Math.cos(a) * v];
    g.beginPath(); g.arc(x1 + ox, y1 + oy, r1 * k, a + H, a - H); g.quadraticCurveTo(...q(d * .45, -(r1 + b) * k), ...q(d, -r2 * k)); g.arc(x2 + ox, y2 + oy, r2 * k, a - H, a + H); g.quadraticCurveTo(...q(d * .45, (r1 + b) * k), ...q(0, r1 * k)); g.closePath();
  };
  if (pass == 1) { path(1, 0, 0); g.strokeStyle = ink(c); g.lineWidth = 3; return g.stroke(); }
  g.save(); path(1, 0, 0); g.fillStyle = shade2(c, -.42); g.fill(); g.clip(); path(.9, -r1 * .28, -r1 * .3); g.fillStyle = c; g.fill(); path(.3, -r1 * .42, -r1 * .45); g.fillStyle = shade2(c, .34); g.fill(); path(1, 0, 0); g.strokeStyle = shade2(c, -.18); g.lineWidth = r1 * .22; g.stroke(); if (MATS && finishOf(c)) { g.translate(x1, y1); g.rotate(a - H); finish(g, c, -r1 * 1.2, -r1, r1 * 2.4, d + r1 * 2); } g.restore();
  if (!pass) { path(1, 0, 0); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke(); }
};
const limb = (g, ...parts) => { for (const pass of [1, 2]) for (const q of parts) tube(g, ...q, pass); };
const orb3 = (g, x, y, r, c) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = shade2(c, -.42); g.fill(); g.clip(); g.beginPath(); g.arc(x - r * .25, y - r * .28, r * .88, 0, TAU); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(x - r * .38, y - r * .42, r * .36, 0, TAU); g.fillStyle = shade2(c, .5); g.fill(); if (r > 4) { g.strokeStyle = shade2(c, -.1); g.lineWidth = r * .12; g.beginPath(); g.arc(x, y, r * .86, .1, 1.4); g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * .42, y - r * .46, r * .13, 0, TAU); g.fill(); } g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke(); };
// A lock of hair or cloth: root width w, bending through to a point
const lock = (g, x, y, tx, ty, w, c, bend = 0) => {
  const a = Math.atan2(ty - y, tx - x) + Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a), mx = (x + tx) / 2 + cx * bend, my = (y + ty) / 2 + cy * bend;
  const go = (k) => { g.beginPath(); g.moveTo(x - cx * w * k, y - cy * w * k); g.quadraticCurveTo(mx - cx * w * .8 * k, my - cy * w * .8 * k, tx, ty); g.quadraticCurveTo(mx + cx * w * .8 * k, my + cy * w * .8 * k, x + cx * w * k, y + cy * w * k); g.closePath(); };
  go(1); g.fillStyle = shade2(c, -.4); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.lineJoin = "round"; g.stroke();
  g.save(); go(1); g.clip(); g.translate(-w * .35, -w * .35); go(.8); g.fillStyle = c; g.fill(); g.translate(-w * .25, -w * .2); go(.22); g.fillStyle = shade2(c, .5); g.fill(); g.restore();
  if (w > 3) for (const k of [-.42, .3]) { g.strokeStyle = shade2(c, -.6); g.lineWidth = .8; g.beginPath(); g.moveTo(x + cx * w * k, y + cy * w * k); g.quadraticCurveTo(mx + cx * w * k * .9, my + cy * w * k * .9, lerp(x, tx, .86), lerp(y, ty, .86)); g.stroke(); }
};
// A full cape: flared collar, deep folds from the shoulders and a hem that ripples
// o: l length, w width, k cut (full, half, split, tattered, collar, short)
const cloak = (g, cx, cy, wind, t, col, trim, o = {}) => {
  const L1 = (o.l || 1) * (o.k == "short" ? .5 : 1), W1 = (o.w || 1) * (o.k == "half" ? .72 : 1), jag = o.k == "tattered" ? [-8, 5, -30, 6, -20, 3] : o.k == "split" ? [0, 2, -52, -52, 2, 0] : [0, 0, 0, 0, 0, 0], w = Math.max(wind, -4), fly = Math.max(0, w) * 1.6, wave = (i) => Math.sin(t * .09 + i * 1.25) * (3.4 + Math.abs(w) * .22), low1 = Math.min(-3, lerp(cy, -4, L1)) - fly;
  const hem = [[cx - 58 * W1 - w * 2.7, low1 - 2 + wave(1) + jag[0] * L1], [cx - 45 * W1 - w * 2.3, low1 + 5 + wave(2) + jag[1] * L1], [cx - 33 * W1 - w * 1.9, low1 - 4 + wave(3) + jag[2] * L1], [cx - 21 * W1 - w * 1.5, low1 + 6 + wave(4) + jag[3] * L1], [cx - 9 * W1 - w, low1 - 3 + wave(5) + jag[4] * L1], [cx + 5 - w * .6, low1 + 4 + wave(6) + jag[5] * L1]];
  const out = [cx - 38 * W1 - w * 1.5, cy + 32 * Math.min(1, L1 * 1.2) + wave(0) - fly * .5], path = () => { g.beginPath(); g.moveTo(cx + 13, cy - 1); g.quadraticCurveTo(cx - 4, cy - 7, cx - 16, cy - 2); g.quadraticCurveTo(cx - 28 - w * .6, cy + 8, out[0], out[1]); g.quadraticCurveTo(lerp(out[0], hem[0][0], .55) - 5, lerp(out[1], hem[0][1], .6), hem[0][0], hem[0][1]); for (let i = 1; i < hem.length; i++) { const a = hem[i - 1], b = hem[i]; g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 3, b[0], b[1]); } g.quadraticCurveTo(cx + 10 - w * .3, lerp(cy, low1, .5), cx + 9, cy + 26); g.closePath(); };
  path(); g.fillStyle = shade2(col, -.36); g.fill(); g.strokeStyle = ink(col); g.lineWidth = 2.4; g.lineJoin = "round"; g.stroke(); g.save(); path(); g.clip();
  // Folds: light ridges between dark valleys, fanning out from the clasp
  for (let i = 0; i < 5; i++) { const a = hem[i], b = hem[i + 1], sx = cx - 13 + i * 4.6, mx = lerp(sx, a[0], .5) - 8 + i * 1.6 - w * .4, my = lerp(cy, a[1], .46); g.fillStyle = i % 2 ? col : shade2(col, .06); g.beginPath(); g.moveTo(sx - 3, cy - 3); g.quadraticCurveTo(mx - 5, my, a[0] - 1, a[1] + 5); g.lineTo(lerp(a[0], b[0], .62), lerp(a[1], b[1], .62) + 5); g.quadraticCurveTo(mx + 5, my, sx + 1, cy - 3); g.fill(); brush(g, sx - 2, cy + 3, mx - 3.4, my, a[0] + 2, a[1] - 3, 1.7, shade2(col, .34)); curve(g, sx + 2, cy + 4, mx + 6, my, lerp(a[0], b[0], .72), lerp(a[1], b[1], .72), shade2(col, -.6), 1.1); }
  if (MATS) finish(g, col, cx - 66 * W1 - w * 2, cy - 6, 72 * W1 + w * 2, Math.max(20, low1 - cy + 12));
  // Lining along the trailing edge, then the border
  g.strokeStyle = trim; g.lineWidth = 6.4; g.beginPath(); g.moveTo(...hem[0]); for (let i = 1; i < hem.length; i++) { const a = hem[i - 1], b = hem[i]; g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 3, b[0], b[1]); } g.stroke(); g.beginPath(); g.moveTo(cx - 17, cy); g.quadraticCurveTo(cx - 28 - w * .6, cy + 8, out[0], out[1]); g.quadraticCurveTo(lerp(out[0], hem[0][0], .55) - 5, lerp(out[1], hem[0][1], .6), hem[0][0], hem[0][1]); g.lineWidth = 5; g.stroke(); g.restore();
  if (o.waist) return;
  if (o.k == "collar") { pg(g, [cx - 14, cy + 2, cx - 25, cy - 34, cx - 5, cy - 18, cx - 1, cy - 2], col, 2); pg(g, [cx - 13, cy - 2, cx - 20, cy - 27, cx - 8, cy - 16], trim, 1); pg(g, [cx + 11, cy + 2, cx + 23, cy - 30, cx + 6, cy - 16], shade22(col), 2); }
  if (o.k == "half") { pg(g, [cx - 17, cy + 4, cx - 18, cy - 9, cx - 2, cy - 8, cx + 8, cy - 1, cx - 4, cy + 4], col, 1.8); return orb3(g, cx - 10, cy - 2, 4, trim); }
  pg(g, [cx - 15, cy - 1, cx - 19, cy - 17, cx - 7, cy - 6], col, 1.8); pg(g, [cx + 10, cy - 1, cx + 17, cy - 13, cx + 3, cy - 5], col, 1.8);
  orb3(g, cx - 12, cy - 1, 3.4, trim); orb3(g, cx + 12, cy, 3.4, trim);
};
let faceMood = "", faceBlink = false;
const visage = (g, K, mask) => {
  const face = [[-10, -20], [-6, -24.4], [2, -25], [9, -24], [13.2, -19.6], [13.6, -14], [13.2, -8.6], [10.6, -1.6], [6.4, 2.2], [2.4, 2.4], [-3, -1.6], [-8.4, -8]];
  g.save(); blob(g, face); g.fillStyle = K.skin; g.fill(); g.strokeStyle = ink(K.skin); g.lineWidth = 1.6; g.stroke(); g.clip(); facePlanes(g, K.skin, 9, 2, 0); g.fillStyle = shade2(K.skin, -.3); g.fillRect(-12, -26, 28, 6.4); g.restore();
  pg(g, [-6, -13.6, -9.6, -14, -10.4, -10, -8, -6.6, -5.4, -8], K.skin, 1.1); curve(g, -6.4, -12, -9, -11.4, -7, -8.4, shade2(K.skin, -.45), .9);
  const C = { eye: K.eye, eye2: "#ffffff", lips: shade2(K.skin, -.35), skin: K.skin }, st = K.eyes || "sharp";
  inkEye(g, 3.2, 3, C, st, faceBlink, false, 0); inkEye(g, 11, 2.3, C, st, faceBlink, false, 1); inkBrow(g, "angry", K.brow || shade2(K.hair, -.45), faceMood); inkNose(g, K.nose || "straight", K.skin, 0);
  if (mask) { pg(g, [-3, -7, 14, -8, 13, -4, 8, 2, 3, 3, -4, -1], mask, 1.3); curve(g, 0, -4, 6, -2.4, 12, -4.6, shade2(mask, -.5), 1); } else inkMouth(g, K.mouth || "neutral", C, 0, faceMood);
};
// Two glowing slits for the armored helmets
const slits = (g, c) => { for (const [x, w] of [[1, 6], [9, 5]]) { bloom(g, x + w / 2, -12.4, 7, c, .8); brush(g, x, -14, x + w * .5, -12.2, x + w, -12, 1.8, c); brush(g, x + .8, -13.6, x + w * .5, -12.3, x + w - .8, -12.1, .7, "#ffffff"); } };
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
    pg(g, [-3, -16, 17, -17, 15, -9, 0, -8], "#170d12", 0); slits(g, K.eye);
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
    pg(g, [2, -27, 8, -28, 14, -17, 13, 2, 8, 4, 6, -8], K.tr, 1.2); pg(g, [-3, -14, 16, -16, 15, -10.5, -1, -9.5], "#0c0910", 0); slits(g, K.eye);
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
    // Moth wings: veined, eye-spotted and beating slowly, the far pair a half-beat behind
    const q = Math.sin(t * .13) * .16;
    for (const [r, c, k] of [[.34, "#a03268", .92], [0, "#e0608a", 1]]) {
      g.save(); g.translate(x - 4, y); g.rotate(-.12 + q + r); g.scale(k, k);
      const low1 = [[-2, 4], [-30, 6], [-56, 24], [-58, 40], [-44, 42], [-42, 56], [-28, 52], [-14, 30]], up = [[0, 2], [-8, -28], [-34, -62], [-66, -76], [-82, -66], [-80, -44], [-84, -30], [-72, -10], [-40, 6]];
      for (const [pts, col] of [[low1, shade2(c, -.18)], [up, c]]) { blob(g, pts); g.fillStyle = shade2(col, -.4); g.fill(); g.strokeStyle = ink(col); g.lineWidth = 2; g.stroke(); g.save(); g.clip(); g.translate(2.4, -3); blob(g, pts.map((v) => [v[0] * .94, v[1] * .93])); g.fillStyle = col; g.fill(); g.restore(); }
      for (const [ex, ey] of [[-60, -70], [-76, -52], [-76, -28], [-56, -8]]) curve(g, -4, -4, ex * .5 - 6, ey * .7, ex, ey, shade2(c, -.45), 1.3);
      for (const [ex, ey] of [[-50, 32], [-36, 46], [-22, 44]]) curve(g, -4, 6, ex * .5, ey * .4, ex, ey, shade2(c, -.5), 1.2);
      brush(g, -16, -34, -40, -60, -72, -68, 4, "#ffd27a"); for (const [ex, ey] of [[-76, -46], [-77, -34], [-70, -18]]) orb3(g, ex, ey, 2.6, "#ffe8b0"); brush(g, -34, 18, -48, 28, -40, 38, 4, "#ffd27a");
      orb3(g, -50, -36, 10, "#ffd27a"); orb3(g, -50, -36, 5.6, "#7a1c48"); orb3(g, -50, -36, 2.2, "#ffffff"); g.restore();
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
// Gear that wraps the body. A belt that follows the waist, with a loop at each side and a set buckle
const beltOf = (g, B, c, b, buckle = true) => {
  const w = B + 1.4; g.beginPath(); g.moveTo(-w, -5); g.quadraticCurveTo(B * .2, -1.2, w, -5); g.lineTo(w - .4, 3.4); g.quadraticCurveTo(B * .2, 7.4, -w + .4, 3.4); g.closePath(); g.fillStyle = shade2(c, -.38); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.5; g.stroke();
  g.save(); g.clip(); g.translate(0, -2.4); g.beginPath(); g.moveTo(-w - 2, -5); g.quadraticCurveTo(B * .2, -1.2, w - 2, -5); g.lineTo(w - 4, 3.4); g.quadraticCurveTo(B * .2, 7.4, -w - 2, 3.4); g.fillStyle = c; g.fill(); g.restore(); curve(g, -w + 1.4, -3.4, B * .1, .3, B * .5, -1.6, shade2(c, .4), 1.2); for (const x of [-.66, .74]) line(g, [B * x, -4.4, B * x, 4.6], shade2(c, -.6), 1.3);
  if (buckle) { blob(g, [[-1.4, -4.4], [3.4, -4.6], [8, -4.6], [8.8, 1], [7.8, 6.2], [3.4, 6.8], [-1, 6.2], [-1.8, 1]]); g.fillStyle = shade2(b, -.4); g.fill(); g.strokeStyle = ink(b); g.lineWidth = 1.4; g.stroke(); blob(g, [[-.6, -3.4], [3, -3.6], [6.4, -3.4], [6.6, .4], [5.6, 4], [2.6, 4.4], [-.4, 4]]); g.fillStyle = b; g.fill(); line(g, [.2, -2.4, 4.6, -2.6], shade2(b, .6), 1.4); line(g, [1.4, .8, 5, .8], shade2(b, -.5), 1.3); }
};
// A knee guard cupped round the joint, with a strap behind it
const kneeOf = (g, x, y, r, c) => { curve(g, x - r, y + 1, x, y + 4, x + r, y + 1, shade2(c, -.55), 2.4); blob(g, [[x - r * .5, y - 6.6], [x + r * .5, y - 6.4], [x + r * 1.04, y - 2], [x + r * .96, y + 3.6], [x + r * .3, y + 8.4], [x - r * .46, y + 4], [x - r * .7, y - 1.6]]); g.fillStyle = shade2(c, -.4); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.3; g.stroke(); g.save(); g.clip(); blob(g, [[x - r * .8, y - 8], [x + r * .4, y - 7], [x + r * .7, y - 1.6], [x + r * .3, y + 3.4], [x - r * .7, y + 3]]); g.fillStyle = c; g.fill(); g.restore(); brush(g, x - r * .3, y - 4.6, x + r * .1, y - 5, x + r * .5, y - 3, 1.4, shade2(c, .5)); };
// The sleeve runs up over the shoulder to the neck, so arm and body read as one garment
const yoke = (g, q, r, c, cx, cy) => { const x = q[0], y = q[1]; blob(g, [[x - r * .95, y - r * .1], [x - r * .6, y - r * .95], [cx - 7, cy - 1.6], [cx - 3, cy + 1.6], [x + r * .5, y - r * .2], [x + r * .3, y + r * .5]]); g.fillStyle = c; g.fill(); brush(g, x - r * .7, y - r * .3, x - r * .1, y - r * .9, cx - 6, cy + .4, 1.5, shade2(c, .32)); };
const spriteC = {}, UP = PX, SPW = 258, SPH = 243, AX = 129, AY = 192;
const drawHero = (g, c, p, t, f) => {
  const K = c.alt ? altLook(c.id) : LOOK[c.id], s = c.s * 1.1, T = LEGL, A = ARML, L = TORL, sl = SLIM[c.id], big = c.id == "kettle" || c.id == "grobb", wl = c.w * .5 + .5, m = sl ? .84 : big ? 1.2 : 1;
  const g0 = g; g.save(); g.scale(s, s);
  if (f.only == "head") {
    g.scale(HEADZ, HEADZ);
    faceMood = "";
    faceBlink = false;
    MANE[c.id](g, K, t, 0);
    g.restore();
    return;
  }
  const lg = (u, l) => [Math.sin(u) * T, Math.cos(u) * T, Math.sin(u) * T + Math.sin(l) * T, Math.cos(u) * T + Math.cos(l) * T, l], F = lg(p[5], p[6]), N = lg(p[7], p[8]);
  const br = f.air ? 0 : Math.sin(t * .09), hy = -Math.max(F[3], N[3], f.air ? 46 : 0) - 5 + br * .8;
  if (f.rot) { g.translate(0, -48 + Math.min(1, Math.abs(f.rot) / 1.5) * (f.air ? 0 : 34)); g.rotate(f.rot); g.translate(0, 48); }
  const cx = Math.sin(p[0]) * L, cy = hy - Math.cos(p[0]) * L, sh = (sl ? 11.6 : big ? 19 : 16.4) * wl, wind = clamp((f.vx || 0) * (f.dir || 1) * 2, -12, 16) + Math.sin(t * .1) * 2 + (f.air ? -clamp(f.vy || 0, -6, 6) * .4 : 0);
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
    const z = c.id == "lou" ? 9 : big ? 10 : sl ? 5.6 : 6.8; fistOf(g, z, D(K.gl, d), c.id != "quill" && c.id != "tempo" && !(c.id == "gnomon" && front) ? f.hd || 0 : 0);
    if (big || c.id == "brinna") pg(g, [-z, -z * 1.1, z, -z * 1.1, z * .9, -z * .4, -z * .9, -z * .4], K.tr, 1.2); g.restore();
  };
  const doArm = (q, d, fr) => {
    const r = 5.6 * wl * m, a = Math.atan2(q[4] - q[2], q[5] - q[3]); flesh2(g, ["upper", q[0], q[1], r + 1, q[2], q[3], r, D(K.sl, d), sl ? .6 : big ? 1.25 : 1], ["fore", q[2], q[3], r + .2, q[4], q[5], r - (sl ? 1.4 : .2), D(K.fo, d), sl ? .6 : big ? 1.25 : 1]); if (!d) yoke(g, q, r, K.sl, cx, cy);
    if (c.id == "lou") for (let i = 1; i < 4; i++) { g.strokeStyle = "#8a7a5a"; g.lineWidth = 1.3; const x = lerp(q[2], q[4], i / 4), y = lerp(q[3], q[5], i / 4); g.beginPath(); g.moveTo(x - Math.cos(a) * r, y + Math.sin(a) * r - 1); g.lineTo(x + Math.cos(a) * r, y - Math.sin(a) * r + 1); g.stroke(); }
    hand(q[4] + Math.sin(a) * 4, q[5] + Math.cos(a) * 4, a, fr, d);
    if (["kettle", "gnomon", "grobb"].includes(c.id)) { const z = big ? 13 : 11, e = D(c.id == "grobb" ? "#45663a" : K.tr, d); pg(g, [q[0] - z, q[1] + 4, q[0] - z * .9, q[1] - z * .6, q[0], q[1] - z, q[0] + z * .9, q[1] - z * .4, q[0] + z, q[1] + 5, q[0], q[1] + 1], e); pg(g, [q[0] - z * .7, q[1] - z * .4, q[0], q[1] - z * .8, q[0] + z * .3, q[1] - z * .5, q[0] - z * .4, q[1]], shade2(e[0] == "#" ? e : K.tr, .4), 0); if (c.id == "gnomon") lock(g, q[0], q[1] - 7, q[0] - 12, q[1] - 26, 4, K.tr); }
  };
  const leg = (q, o, d) => {
    const r = 7.6 * wl * m, kx = o + q[0], ky = hy + q[1], bx = o + q[2], by = hy + q[3]; const mu = sl ? .65 : big ? 1.2 : 1, turn = footTurn(q[4], -5 - by); flesh2(g, ["thigh", o, hy - 1, r + 1.6, kx, ky, r - .4, D(K.pa, d), mu], ["calf", kx, ky, r - .2, bx, by - 3, r - 1.4, D(K.pa, d), mu]);
    flesh2(g, ["calf", lerp(kx, bx, .4), lerp(ky, by, .4), r + .7, bx, by - 3, r - .6, D(K.bo, d), .3, 0]); curve(g, lerp(kx, bx, .44) - r, lerp(ky, by, .44) + 1, lerp(kx, bx, .47), lerp(ky, by, .47) + 3, lerp(kx, bx, .44) + r, lerp(ky, by, .44) + 1, D(K.tr, d), 2); g.save(); g.translate(bx, by); g.rotate(turn); footOf(g, D(K.bo, d), "boots", sl ? .88 : big ? 1.16 : 1); g.restore();
    if (!sl || c.id == "brinna") { kneeOf(g, kx, ky, r, D(K.tr, d)); }
  };
  doArm(arm(p[3], p[4], sh * .8), 1, 0); leg(N, -5 * wl, 1); leg(F, 5 * wl, 0);
  // Torso
  g.save(); g.translate(0, hy); g.rotate(p[0]);
  const S = sh + 5.5, B = (sl ? 8.5 : big ? 16 : 10.5) * wl, bp = torsoPath(S, B, L, sl ? .7 : 1);
  g.save(); blob(g, bp); g.strokeStyle = ink(K.top); g.lineWidth = 3; g.stroke(); g.fillStyle = K.top; g.fill(); g.clip();
  if (c.id == "lou" || c.id == "grobb") { g.strokeStyle = shade2(K.top, -.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, -L * .8); g.lineTo(1, 0); g.moveTo(-S * .7, -L * .55); g.lineTo(S * .7, -L * .55); g.moveTo(-B * .6, -L * .32); g.lineTo(B * .7, -L * .32); g.stroke(); }
  if (c.id == "lou") { g.fillStyle = "#f4f6c0"; for (let i = 0; i < 8; i++) g.fillRect(-S * .7 + i * 5.3 % 25, -L * .9 + i * 11 % 28, 1.6, 3); }
  if (c.id == "tempo") { pg(g, [-S - 2, -L - 8, -S * .1, -L - 6, -S * .35, 6, -S - 2, 6], K.sl); pg(g, [S * .5, -L - 6, S + 3, -L - 6, S + 3, 6, S * .62, 6], shade22(K.sl)); pg(g, [-2, -L * .7, 3, -L * .95, 3, -L * .6, 7, -L * .6, 0, -L * .2, 1, -L * .48, -3, -L * .48], K.tr, 0); }
  if (c.id == "quill" || c.id == "brinna") { pg(g, [-S - 2, -L - 8, -S * .15, -L - 6, -2, -L * .4, -B * .5, 7, -S - 2, 7], K.coat); pg(g, [S * .4, -L - 6, S + 3, -L - 6, S + 3, 7, B * .6, 7, S * .3, -L * .4], shade22(K.coat)); pg(g, [-S, -L - 4, S, -L * .28, S, -L * .13, -S, -L * .85], K.tr, 0); }
  if (c.id == "luma") { pg(g, [-S, -L * .9, 0, -L * .6, S, -L * .92, S, -L * .74, 0, -L * .42, -S, -L * .72], K.tr, 1); pg(g, [-3, -L * .56, 2, -L * .64, 6, -L * .56, 2, -L * .42], "#ff4f7a", 1); }
  if (c.id == "gnomon") { pg(g, [-S * .5, -L * .95, S * .7, -L * .95, S * .5, -L * .45, 2, -L * .3, -S * .4, -L * .5], K.tr, 1.2); pg(g, [-S * .2, -L * .85, S * .4, -L * .85, 2, -L * .45], "#fff0a0", 0); }
  muscles(g, S, B, L, { grobb: .9, lou: 1, tempo: .8, luma: .7, brinna: .45, quill: .4 }[c.id] || .35, sl ? .7 : 1.1); torsoShade(g, S, B, L);
  g.restore();
  if (c.id == "kettle") { orb3(g, 3, -L * .56, 12, "#ff7a2a"); orb3(g, 3, -L * .56, 7 + (t >> 3) % 2, "#ffe45a"); g.strokeStyle = "#2a2f3a"; g.lineWidth = 2.6; for (const k of [-5, 3, 11]) { g.beginPath(); g.moveTo(k, -L * .56 - 11); g.lineTo(k, -L * .56 + 11); g.stroke(); } }
  beltOf(g, B, K.tr == K.top ? K.pa : c.id == "lou" ? K.tr : shade22(K.tr), c.id == "lou" ? "#fff0a0" : K.tr);
  g.restore();
  if (c.id != "kettle" && c.id != "gnomon") tube(g, cx, cy + 4, big ? 8 : sl ? 4.6 : 6.2, cx + 3, cy - 5, big ? 7 : sl ? 4 : 5.4, shade22(K.skin), 0);
  // Scarf for the travellers, then head and front arm
  if (c.id == "quill" || c.id == "lou") { lock(g, cx - 2, cy + 2, cx - 34 - wind * 1.8, cy + 2 + Math.sin(t * .13) * 7, 5.6, K.tr == "#f7c64e" ? K.coat : K.tr, 7); lock(g, cx - 2, cy + 4, cx - 28 - wind * 1.6, cy + 16 + Math.sin(t * .13 + 1) * 7, 4.6, c.id == "lou" ? K.coat : K.tr, 5); }
  g.save(); g.translate(cx + 3, cy - 1 + br); g.rotate(p[0] * .3); g.scale(HEADZ, HEADZ); if (f.portrait) headAt = { m: g.getTransform() }; faceMood = moodOf(f); faceBlink = faceMood == "hurt" || (t + 40) % 210 < 7; MANE[c.id](g, K, t, wind); g.restore();
  if (c.id == "quill" || c.id == "lou") pg(g, [cx - 10, cy - 3, cx + 13, cy - 4, cx + 12, cy + 5, cx - 9, cy + 6], c.id == "lou" ? K.coat : K.tr);
  over(g, 2.4, 3.6, (g2) => { g = g2; doArm(arm(p[1], p[2], -sh * .9), 0, 1); }); g = g0; g.restore();
};
// Finished fighter sprites are kept and reused. Live fighters are redrawn only when their pose,
// state or animation step changes, instead of every frame.
// Frames: width, height and the origin inside it. A single hand or head gets a small frame of its own.
const FRAME = { "": [SPW, SPH, AX, AY], hand: [66, 66, 33, 33], head: [116, 116, 54, 78] }, frameOf = (f) => FRAME[f.only || ""];
const kept = new Map(), sheets = new WeakMap();
let sheetN = 0, spriteHits = 0, spriteDraws = 0;
// Sprites hold each drawing for several ticks, as arcade frames do. d: pixels per unit, for close-ups.
const sprite = (c, p, t, f = {}, d = UP) => {
  if (p === P.idle || p === P.relax || p === P[c.stance]) p = breathe(p, Math.floor(t / 9) * 9);
  const soft = low(), ps = .05, ts = soft ? 12 : 7;
  if (!sheets.has(c)) sheets.set(c, ++sheetN);
  const q = p.map((v) => Math.round(v / ps) * ps), tt = Math.floor(t / ts) * ts % 420, rot = Math.round((f.rot || 0) / .2) * .2 || 0;
  const v = { side: f.side, st: f.st, air: f.air, flying: f.flying, noShield: f.noShield, dir: f.dir, ix: f.ix, rim: f.rim, stingOut: magic.some((e) => e.f == f && e.weapon == "stingtail" && (e.k == "lashweapon" || e.k == "lashsuper")), rigOut: magic.some((e) => e.f == f && (e.k == "rigstrike" || e.k == "riglock")), gunnerCast: gunnerCastHands(f), rodCast: f.st == "atk" && f.mv?.sup == "energydrain", hw: f.st == "atk" && f.mv && f.mv.hv ? 1 : 0, ro: magic.find((e) => e.away && e.f == f)?.away || 0, sw: f.st == "atk" && f.mv && f.mv.sw ? 1 : 0, hd: f.only ? f.hd || 0 : handOf(f), only: f.only || "", portrait: !!f.portrait, ha: f.ha || 0, hide: f.only ? "" : magic.find((e) => e.hide && e.f == f)?.hide || "", rot, vx: Math.round((f.wnd ?? f.vx ?? 0) / 2) * 2, vy: Math.round((f.vy || 0) / 4) * 4, sq: Math.round((f.sq || 0) / .05) * .05 };
  const w = Math.round(frameOf(f)[0] / UP * d), h = Math.round(frameOf(f)[1] / UP * d), id = [c.look && f.side == null ? JSON.stringify(c.look) + (c.custom ? [c.custom.wp, c.custom.wc, c.custom.shield, c.custom.s1, c.custom.wfin, c.custom.wsz] : "") : sheets.get(c), w, q.map((n) => Math.round(n / ps)), tt, v.st, v.air | 0, v.flying | 0, v.noShield | 0, v.dir, Math.sign(v.ix || 0), v.rim, rot, v.vx, v.vy, soft | 0, v.hw, v.rodCast, v.gunnerCast, v.rigOut, v.stingOut, v.ro, v.sw, v.hd, v.sq, v.only, v.portrait, v.ha, v.hide].join();
  let s = kept.get(id);
  if (s) { kept.delete(id); kept.set(id, s); spriteHits++; return s; }
  spriteDraws++;
  // Colors come from the first full figure, so draw one before any loose piece
  if ((v.only || v.hide) && !palettes.has(c)) sprite(c, P.idle, 0, { side: 0, dir: 1, st: "idle" });
  if (kept.size >= (soft ? 50 : 90)) { const old = kept.keys().next().value; s = kept.get(old); kept.delete(old); }
  else s = document.createElement("canvas");
  if (s.width != w || s.height != h) { s.width = w; s.height = h; }
  paintSprite(s, c, q, tt, v, d); kept.set(id, s);
  return s;
};
// Open hands for casting and reaching, fists for everything else
const handOf = (f) => { if (f.st == "win") return 1; const m = f.st == "atk" && f.mv; if (!m) return f.st == "fall" || f.st == "hit" ? 1 : 0; const p = f.t < m.s ? m.w : m.p; return p == "cast" || p == "castW" || p == "asmash" && m.sp || m.grab ? 1 : 0; };
// Paint the figure oversize, then make the finished sprite
const paintSprite = (out, c, p, t, f, d) => {
  const S = d <= 1.05 ? 2 : 1, w = out.width, h = out.height, [, , ax, ay] = frameOf(f), o = spriteC[w + "x" + h] || (spriteC[w + "x" + h] = { raw: layerOf() }), g = o.raw.g, z = d * S; sizeLayer(o.raw, w * S, h * S);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w * S, h * S); g.setTransform(z, 0, 0, z, Math.round(ax / UP * d) * S, Math.round(ay / UP * d) * S); if (f.sq) g.scale(1 - f.sq * .8, 1 + f.sq);
  headAt = null; const glows = glowQ = []; try { (c.look ? drawCustom : drawHero)(g, c, p, t, f); } finally { glowQ = null; }
  out.sid = ++sheetN; out.head = headAt && !(f.hide || "").includes("h") ? { ...headAt, S } : null;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  toSprite(g, S, out.getContext("2d"), w, h, c, f.rim, d);
  if (glows.length) { const r = out.getContext("2d"), l = o.raw.g; l.clearRect(0, 0, w * S, h * S); for (const [m, x, y, q, col, al] of glows) { l.setTransform(m.a / S, m.b / S, m.c / S, m.d / S, m.e / S, m.f / S); bloom(l, x, y, q, col, al * .32); } l.setTransform(1, 0, 0, 1, 0, 0); pixelate(l, w, h); r.globalCompositeOperation = "lighter"; r.globalAlpha = .7; r.drawImage(o.raw.c, 0, 0, w, h, 0, 0, w, h); r.globalAlpha = 1; r.globalCompositeOperation = "source-over"; }
};
// Puts a fighter on a canvas pixel for pixel: a bigger figure gets more detail, never bigger pixels
const figure2 = (g, c, p, t, f = {}) => {
  const m = g.getTransform(), sx = Math.hypot(m.a, m.b), sy = Math.hypot(m.c, m.d); if (sy < .02) return;
  const d = clamp(Math.round(sy * 20) / 20, .2, 3), v = sprite(c, p, t, f, d), thin = sx / sy;
  g.save(); g.imageSmoothingEnabled = false; const flat = Math.abs(m.b) < .001 && Math.abs(m.c) < .001 && sy < 3.03, [fw, fh, ax, ay] = frameOf(f);
  if (flat) { g.setTransform(Math.sign(m.a) * (Math.abs(thin - 1) < .06 ? 1 : thin), 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(v, -Math.round(ax / UP * d), -Math.round(ay / UP * d)); }
  else g.drawImage(v, -ax / UP, -ay / UP, fw / UP, fh / UP);
  g.restore();
};
