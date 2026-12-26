// The pixel engine. Everything on screen is drawn on one coarse grid, PX pixels per game unit, then
// finished like arcade art: a 12-bit palette, hard edges, and ordered dither where light fades out.
//   W   the world picture (or its effects layer while effects are drawn)
//   G   the interface layer. Lettering waits in a queue and goes on at full sharpness.
const layerOf = () => { const c = document.createElement("canvas"); c.width = c.height = 1; return { c, g: c.getContext("2d", { willReadFrequently: true }) }; };
const uiL = layerOf(), fxL = layerOf(); G = uiL.g;
const sizeLayer = (L, w, h) => { if (L.c.width != w || L.c.height != h) { L.c.width = w; L.c.height = h; } };
// 4 x 4 ordered dither, -.5 to .5. Colors already on a palette step pass through untouched.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16 - .5);
const STEP12 = new Uint8Array(16 * 256); for (let b = 0; b < 16; b++) for (let v = 0; v < 256; v++) STEP12[b << 8 | v] = clamp(Math.round(v / 17 + BAYER[b] * .94), 0, 15) * 17;
// Light has four strengths: none, faint, half and solid
const GLOWA = new Uint8Array(16 * 256); for (let b = 0; b < 16; b++) for (let v = 0; v < 256; v++) { const q = clamp(Math.round(v / 85 + BAYER[b] * .5 - .06), 0, 3); GLOWA[b << 8 | v] = [0, 84, 168, 255][q]; }
const pixelate = (g, w, h) => {
  const im = g.getImageData(0, 0, w, h), d = im.data, u = new Uint32Array(d.buffer), n = w * h; let any = false;
  for (let i = 0; i < n; i++) {
    const v = u[i]; if (!v) continue; any = true;
    const x = i % w, b = (((i / w | 0) & 3) << 2 | x & 3) << 8, j = i << 2; let a = v >>> 24;
    if (a < 255) {
      // Beside something solid this is an edge, so it is either in or out. Anywhere else it is light.
      a = x && (u[i - 1] >>> 24) == 255 || x < w - 1 && (u[i + 1] >>> 24) > 250 || i >= w && (u[i - w] >>> 24) == 255 || i < n - w && (u[i + w] >>> 24) > 250 ? a > 127 ? 254 : 0 : GLOWA[b | a];
      if (a == 255) a = 254; if (!a) { u[i] = 0; continue; } d[j + 3] = a;
    }
    d[j] = STEP12[b | d[j]]; d[j + 1] = STEP12[b | d[j + 1]]; d[j + 2] = STEP12[b | d[j + 2]];
  }
  if (any) g.putImageData(im, 0, 0); return any;
};
const wipeLayer = (L) => { L.g.save(); L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.clearRect(0, 0, L.c.width, L.c.height); L.g.restore(); };
// Interface: finish the shapes so far, put them on the screen, then the lettering that belongs on them
let words = [], uiHot = false;
const flushUi = () => {
  const L = uiL; if (pixelate(L.g, L.c.width, L.c.height)) { G2.setTransform(1, 0, 0, 1, 0, 0); G2.globalAlpha = 1; G2.imageSmoothingEnabled = false; G2.drawImage(L.c, 0, 0, L.c.width * CELL, L.c.height * CELL); wipeLayer(L); }
  for (const f of words) f(); words = []; 
};
const later = (fn) => { const m = G.getTransform(), a = G.globalAlpha, k = CELL; words.push(() => { G2.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); G2.globalAlpha = a; fn(G2); }); };
// Effects over the world picture
const fxBegin = () => { sizeLayer(fxL, wb.width, wb.height); wipeLayer(fxL); W = fxL.g; W.setTransform(wbg.getTransform()); };
const fxEnd = () => { const on = pixelate(fxL.g, wb.width, wb.height); W = wbg; if (on) { W.save(); W.setTransform(1, 0, 0, 1, 0, 0); W.globalAlpha = 1; W.globalCompositeOperation = "source-over"; W.imageSmoothingEnabled = false; W.drawImage(fxL.c, 0, 0); W.restore(); } };

// ---------- Fighter palettes ----------
// Each fighter gets one hand-sized palette, taken from the flat colors of its own art. Every frame is
// painted with those colors only, so shading falls into clean clusters.
const palettes = new WeakMap(), q12 = (r, g, b) => [r, g, b].map((v) => clamp(Math.round(v / 17), 0, 15) * 17);
// Arcade boards ran rich: a touch more saturation than the picked color
const rich = ([r, g, b]) => { const l = r * .3 + g * .59 + b * .11; return q12(l + (r - l) * 1.14, l + (g - l) * 1.14, l + (b - l) * 1.14); };
const palOf = (c, d) => {
  let P0 = palettes.get(c); if (P0) return P0; const H = new Map();
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { const k = d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3; H.set(k, (H.get(k) || 0) + 1); }
  P0 = { list: [], lut: new Int32Array(32768).fill(-1) }; palettes.set(c, P0);
  for (const [k, n] of [...H].sort((a, b) => b[1] - a[1])) { if (n < 9 || P0.list.length >= 60) break; const v = q12((k >> 10) * 8.2, (k >> 5 & 31) * 8.2, (k & 31) * 8.2); if (nearPal(P0, v[0], v[1], v[2])[1] > 700) P0.list.push(v); }
  return P0;
};
const nearPal = (P0, r, g, b) => { let at = 0, best = 1e9; for (let i = 0; i < P0.list.length; i++) { const q = P0.list[i], a = r - q[0], e = g - q[1], f = b - q[2], s = a * a * .9 + e * e * 1.6 + f * f * .6; if (s < best) { best = s; at = i; } } return [at, best]; };
const palPick = (P0, r, g, b) => { const k = r >> 3 << 10 | g >> 3 << 5 | b >> 3; let i = P0.lut[k]; if (i < 0) { const [at, s] = nearPal(P0, r, g, b); i = at; if (s > 5200 && P0.list.length < 84) { P0.list.push(q12(r, g, b)); i = P0.list.length - 1; } P0.lut[k] = i; } return i; };
// Turns a painted figure (S times too big) into a finished sprite w x h: solid clusters, no stray
// pixels, a dark outline tinted by the color beside it, and a colored rim while power is up.
const spriteWork = {};
const toSprite = (src, S, out, w, h, c, rim, dn = PX) => {
  const sd = src.getImageData(0, 0, w * S, h * S).data, P0 = palOf(c, sd), n = w * h, ck = w + "x" + h, wk = spriteWork[ck] || (spriteWork[ck] = [new Int16Array(n), new Int16Array(n)]); let [m, o] = wk; m.fill(-1);
  const sw = w * S;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let j = (y * S * sw + x * S) * 4;
    if (S == 1) { if (sd[j + 3] > 127) m[y * w + x] = palPick(P0, sd[j], sd[j + 1], sd[j + 2]); continue; }
    // Of the four samples keep the one closest to the group, but let ink lines win
    let cnt = 0, r = 0, g = 0, b = 0, dk = 1e9, dj = 0, dn = 0; const js = [j, j + 4, j + sw * 4, j + sw * 4 + 4];
    for (const q of js) if (sd[q + 3] > 110) { cnt++; r += sd[q]; g += sd[q + 1]; b += sd[q + 2]; const l = sd[q] * 2 + sd[q + 1] * 4 + sd[q + 2]; if (l < 330) dn++; if (l < dk) { dk = l; dj = q; } }
    if (cnt < 2) continue; if (dn > 1) { m[y * w + x] = palPick(P0, sd[dj], sd[dj + 1], sd[dj + 2]); continue; }
    r /= cnt; g /= cnt; b /= cnt; let bj = j, bs = 1e9; for (const q of js) if (sd[q + 3] > 110) { const s = Math.abs(sd[q] - r) + Math.abs(sd[q + 1] - g) + Math.abs(sd[q + 2] - b); if (s < bs) { bs = s; bj = q; } }
    m[y * w + x] = palPick(P0, sd[bj], sd[bj + 1], sd[bj + 2]);
  }
  // Clean clusters: a pixel unlike all its neighbors joins them, unless it is a deliberate bright or dark accent
  o.set(m); const L = P0.list, lum = (i) => L[i][0] * .3 + L[i][1] * .59 + L[i][2] * .11;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = m[i]; if (v < 0) continue; const a = m[i - 1], b = m[i + 1], e = m[i - w], f = m[i + w]; if (v == a || v == b || v == e || v == f) continue; const t = a >= 0 && (a == b || a == e || a == f) ? a : b >= 0 && (b == e || b == f) ? b : e >= 0 && e == f ? e : -1; if (t >= 0 && Math.abs(lum(t) - lum(v)) < 80) o[i] = t; else if (a < 0 && b < 0 && e < 0 && f < 0) o[i] = -1; }
  const im = out.createImageData(w, h), u = new Uint32Array(im.data.buffer), pack = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, cols = L.map((q) => pack(...rich(q))), dark = L.map((q) => q[0] * .3 + q[1] * .59 + q[2] * .11 < 84), edge = L.map((q) => pack(...q12(q[0] * .2 + 4, q[1] * .13 + 2, q[2] * .24 + 10))), rc = rim ? pack(...q12(parseInt(rim.slice(1, 3), 16), parseInt(rim.slice(3, 5), 16), parseInt(rim.slice(5, 7), 16))) : 0;
  // One light, high on the left: a lit tone inside that edge and a cool shade tone inside the far one
  const rr = rim ? [1, 3, 5].map((k) => parseInt(rim.slice(k, k + 2), 16)) : null, lit = L.map((q) => pack(...(rr ? q12(q[0] * .45 + rr[0] * .6, q[1] * .45 + rr[1] * .6, q[2] * .45 + rr[2] * .6) : q12(q[0] * 1.16 + 30, q[1] * 1.14 + 24, q[2] * 1.06 + 14)))), low1 = L.map((q) => pack(...q12(q[0] * .66, q[1] * .56, q[2] * .74 + 12)));
  const e1 = Math.max(1, Math.round(dn * 2.6)), e2 = Math.max(1, Math.round(dn * 4.4)), e3 = Math.max(1, Math.round(dn * 2.4)), gone = (x, y) => x < 0 || y < 0 || x >= w || y >= h || o[y * w + x] < 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = o[i]; if (v >= 0) { if (!dark[v]) { if (gone(x - e1, y - e1)) { u[i] = lit[v]; continue; } if (gone(x + e2, y + e3)) { u[i] = low1[v]; continue; } } u[i] = dark[v] && (!x || o[i - 1] < 0 || x == w - 1 || o[i + 1] < 0 || !y || o[i - w] < 0 || y == h - 1 || o[i + w] < 0) ? edge[v] : cols[v]; continue; } 
    // One clean outline: a dark edge pixel becomes the outline itself, a light one gets the outline outside it
    const t = x && o[i - 1] >= 0 && !dark[o[i - 1]] ? o[i - 1] : x < w - 1 && o[i + 1] >= 0 && !dark[o[i + 1]] ? o[i + 1] : y && o[i - w] >= 0 && !dark[o[i - w]] ? o[i - w] : y < h - 1 && o[i + w] >= 0 && !dark[o[i + w]] ? o[i + w] : -1; if (t >= 0) u[i] = edge[t]; }
  if (rim) { const e = u.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!e[i] && (e[i - 1] || e[i + 1] || e[i - w] || e[i + w])) u[i] = rc; } }
  out.setTransform(1, 0, 0, 1, 0, 0); out.putImageData(im, 0, 0);
};
// Paints one group of parts over the figure so far, with the soft shadow it casts on what is behind it
let castL = null;
const over = (g, dx, dy, fn, a = .42) => {
  if (!glowQ || low()) return fn(g); const c = g.canvas, m = g.getTransform(), L = castL || (castL = [layerOf(), layerOf()]); for (const q of L) { sizeLayer(q, c.width, c.height); q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.globalCompositeOperation = "source-over"; q.g.clearRect(0, 0, c.width, c.height); }
  const p = L[0].g, s = L[1].g; p.save(); p.setTransform(m); fn(p); p.restore(); p.setTransform(1, 0, 0, 1, 0, 0);
  s.drawImage(L[0].c, 0, 0); s.globalCompositeOperation = "source-in"; s.fillStyle = "#1a0634"; s.fillRect(0, 0, c.width, c.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = a; g.drawImage(L[1].c, dx * m.a, dy * m.a); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.drawImage(L[0].c, 0, 0); g.restore();
};
// Turns a painted backdrop into pixel art: shrink without blur, then snap to 12-bit color with dither
// Years of weather: stains and worn patches in small clusters, light falling from above, haze with distance
const weather = (g, w, h, k, haze, far) => {
  const im = g.getImageData(0, 0, w, h), d = im.data, hz = haze ? [1, 3, 5].map((q) => parseInt(haze.slice(q, q + 2), 16)) : [0, 0, 0];
  const cell = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, noise = (x, y, z, s) => { const a = x / z, b = y / z, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return lerp(lerp(cell(i, j, s), cell(i + 1, j, s), p), lerp(cell(i, j + 1, s), cell(i + 1, j + 1, s), p), q); };
  for (let y = 0; y < h; y++) { const sun = 1.09 - .2 * y / h, dim = far * clamp((y / h - .3) * 1.5, 0, 1); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 200) continue;
    let n = noise(x, y, 23, 1) * .5 + noise(x, y, 7, 2) * .3 + cell(x >> 1, y, 3) * .2; n = (Math.round(n * 7) / 7 - .5) * k; const m = sun + n;
    for (let e = 0; e < 3; e++) { let v = d[i + e] * m + (n < 0 ? [2, 0, 9][e] * -n * 4 : 0); if (dim) v = lerp(v, hz[e], dim); d[i + e] = clamp(v, 0, 255); } } }
  g.putImageData(im, 0, 0);
};
const toPixels = (c, S, k = 0, haze = "", far = 0) => { const w = c.width / S | 0, h = c.height / S | 0, o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d", { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, w * S, h * S, 0, 0, w, h); sharpen(g, w, h); if (k || far) weather(g, w, h, k, haze, far); pixelate(g, w, h); return o; };
// Pulls neighboring tones apart, so carved edges and textures stay readable at this size
const sharpen = (g, w, h, k = .55) => { const im = g.getImageData(0, 0, w, h), d = im.data, s = new Uint8ClampedArray(d), W4 = w * 4; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (s[i + 3] < 255) continue; for (let e = 0; e < 3; e++) { const j = i + e; d[j] = s[j] + (s[j] * 4 - s[j - 4] - s[j + 4] - s[j - W4] - s[j + W4]) * k * .5; } } g.putImageData(im, 0, 0); };
