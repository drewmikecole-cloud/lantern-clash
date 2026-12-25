// Photo analysis. Reads a picture on the player's device and turns what it measures into
// fighter parts and colors. No part of the photo is ever drawn on the fighter, saved or sent.
// The models are only downloaded the first time someone uses a photo.
const Photo = (() => {
  const DIR = "vision/", FILES = { wasmLoaderPath: DIR + "vision_wasm_internal.js", wasmBinaryPath: DIR + "vision_wasm_internal.wasm" };
  let lib = null;
  const opt = (m) => ({ baseOptions: { modelAssetPath: DIR + m, delegate: "CPU" }, runningMode: "IMAGE" });
  const load = async () => lib || (lib = await import(new URL(DIR + "vision_bundle.mjs", document.baseURI).href));
  const use = async (Kind, o, fn) => { const m = await Kind.createFromOptions(FILES, o); try { return fn(m); } finally { m.close(); } };
  const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("slow")), ms))]);
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const pixels = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
  // ----- color: CIE Lab, so "how different" matches what people see -----
  const lab = ([r, g, b]) => { const f = (v) => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }, [R1, G1, B1] = [f(r), f(g), f(b)], q = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = q((R1 * .4124 + G1 * .3576 + B1 * .1805) / .9505), y = q(R1 * .2126 + G1 * .7152 + B1 * .0722), z = q((R1 * .0193 + G1 * .1192 + B1 * .9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), hex = (c) => "#" + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join(""), rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] ?? 0; }, median = (l) => [0, 1, 2].map((i) => mid(l.map((p) => p[i])));
  // Game palettes. A measured color moves toward the nearest one, so results sit well beside the roster.
  const SKIN = ["#fbe0cc", "#f4ccac", "#eab88e", "#dca074", "#c98a5e", "#b27248", "#965a38", "#7a472c", "#613722", "#48281a"], HAIR = ["#17131c", "#2a1a18", "#3f261a", "#5a3620", "#7a4a28", "#9a6434", "#c08a48", "#dcb468", "#f0dca0", "#a03c22", "#cc5a2c", "#6c6c76", "#a0a2ac", "#dcdce4"], EYE = { "Dark brown": "#4a2a18", Brown: "#7a4a24", Hazel: "#8a6a30", Green: "#4a8a4c", Blue: "#3a7cc8", Gray: "#7a8a9c" };
  const near = (c, pal) => pal.reduce((b, h) => { const d = dist(lab(c), lab(rgbOf(h))); return d < b.d ? { h, d } : b; }, { d: 1e9 }).h;
  const toArt = (c, pal, k) => mixHex(hex(c), near(c, pal), k);
  const groups = (list, n) => { // k-means in Lab, largest group first
    if (!list.length) return []; const L = list.map(lab); let cs = Array.from({ length: n }, (_, i) => L[Math.floor((i + .5) / n * L.length)]), at = [];
    for (let k = 0; k < 9; k++) { at = L.map((p) => cs.reduce((b, c, i) => { const d = dist(p, c); return d < b[1] ? [i, d] : b; }, [0, 1e9])[0]); cs = cs.map((c, i) => { const m = L.filter((_, j) => at[j] == i); return m.length ? [0, 1, 2].map((q) => m.reduce((s, p) => s + p[q], 0) / m.length) : c; }); }
    let out = cs.map((c, i) => ({ lab: c, rgb: median(list.filter((_, j) => at[j] == i)), part: at.filter((a) => a == i).length / list.length })).filter((g) => g.part > .04).sort((a, b) => b.part - a.part);
    for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) if (dist(out[i].lab, out[j].lab) < 13) { out[i].part += out[j].part; out.splice(j, 1); } return out.sort((a, b) => b.part - a.part);
  };

  const open = async (file) => {
    const url = URL.createObjectURL(file);
    try { const im = new Image(); im.src = url; await im.decode(); const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(im.naturalWidth * k, im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(url); }
  };
  // Step 1: every face in the picture
  const faces = async (src) => {
    const V = await load(), run = (c) => use(V.FaceLandmarker, { ...opt("face_landmarker.task"), numFaces: 6, outputFaceBlendshapes: true, minFaceDetectionConfidence: .4 }, (m) => m.detect(c));
    const r = await run(src);
    return r.faceLandmarks.map((p, i) => { const xs = p.map((q) => q.x * src.width), ys = p.map((q) => q.y * src.height), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, pts: p.map((q) => [q.x * src.width, q.y * src.height]), shapes: Object.fromEntries((r.faceBlendshapes[i]?.categories || []).map((s) => [s.categoryName, s.score])) }; }).sort((a, b) => b.w - a.w);
  };
  const crop = (src, x, y, w, h, out) => { const k = Math.min(1, out / Math.max(w, h)), c = canvas(w * k, h * k), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(src, x, y, w, h, 0, 0, c.width, c.height); return { c, k, x, y }; };

  // Step 2: measure one person
  const measure = async (src, F) => {
    const V = await load(), found = [], look = {}, col = {}, note = (part, text, sure = true) => found.push({ part, text, sure });
    // Work in upright face space: x to the side, y down, 1 unit = face height (forehead to chin)
    const P = F.pts, up = P[10], chin = P[152], fh = Math.hypot(chin[0] - up[0], chin[1] - up[1]), ang = Math.atan2(chin[1] - up[1], chin[0] - up[0]) - Math.PI / 2, ca = Math.cos(ang), sa = Math.sin(ang);
    const U = ([x, y]) => { const dx = (x - up[0]) / fh, dy = (y - up[1]) / fh; return [dx * ca + dy * sa, -dx * sa + dy * ca]; }, inv = (u, v) => [up[0] + (u * ca - v * sa) * fh, up[1] + (u * sa + v * ca) * fh], q = P.map(U), wide = (a, b) => Math.abs(q[a][0] - q[b][0]);
    const all = pixels(src), px = (x, y) => { x = clamp(Math.round(x), 0, src.width - 1); y = clamp(Math.round(y), 0, src.height - 1); const i = (y * src.width + x) * 4; return [all[i], all[i + 1], all[i + 2]]; };
    const patch = (ids, r = .02) => { const l = []; for (const id of ids) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) l.push(px(P[id][0] + i * r * fh / 2, P[id][1] + j * r * fh / 2)); return l; };

    // Skin: cheeks, forehead and nose bridge, middle value, so shine and shadow drop out
    const sp = [...patch([50, 280, 101, 330, 36, 266], .03), ...patch([151, 9, 108, 337], .03), ...patch([5, 195])].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]), skin = median(sp), skinL = lab(skin);
    { const m = median(sp.slice(sp.length * .38 | 0, sp.length * .78 | 0)), g = (m[0] + m[1] + m[2]) / 3, ch = Math.hypot(...lab(m).slice(1)), k = Math.min(1, 31 / ch); m.forEach((v, i) => m[i] = g + (v - g) * k); sp.art = m; } col.skin = toArt(sp.art, SKIN, .6); note("skin", "Skin tone matched");
    // Head shape
    const ratio = wide(234, 454), jaw = wide(172, 397) / ratio, cheekLow = wide(58, 288) / ratio; look.jaw = clamp((jaw - .7) / .2, 0, 1); look.len = clamp((1.0 / ratio - 1.32) / .2, -1, 1);
    look.shape = Object.entries(SHAPES).reduce((b, [k, v]) => { const d = Math.hypot(v[0] - look.jaw, (v[1] - look.len) * .5); return d < b[1] ? [k, d] : b; }, ["oval", 9])[0]; note("face", PARTS.shape.find((s) => s[0] == look.shape)[1] + " face");
    // Eyes: openness, and color from the iris ring only
    const open1 = (t, b, l, r) => Math.abs(q[t][1] - q[b][1]) / Math.abs(q[l][0] - q[r][0]), op = (open1(159, 145, 33, 133) + open1(386, 374, 362, 263)) / 2, squint = ((F.shapes.eyeSquintLeft || 0) + (F.shapes.eyeSquintRight || 0)) / 2 + (F.shapes.mouthSmileLeft || 0) * .25, adj = op + squint * .06; look.eyes = adj < .215 ? "narrow" : adj < .27 ? "sleepy" : adj < .36 ? "sharp" : adj < .43 ? "round" : "wide";
    const iris = []; for (const [c, e] of [[468, 469], [473, 474]]) { const r = Math.hypot(P[e][0] - P[c][0], P[e][1] - P[c][1]); for (let a = 0; a < 24; a++) for (const k of [.55, .7, .82]) { const t = a * TAU / 24; if (Math.sin(t) < -.55) continue; iris.push(px(P[c][0] + Math.cos(t) * r * k, P[c][1] + Math.sin(t) * r * k)); } }
    { const s = iris.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).slice(iris.length * .25 | 0, iris.length * .8 | 0), m = median(s), [Lm, am, bm] = lab(m), tiny = Math.hypot(P[469][0] - P[468][0], P[469][1] - P[468][1]) < 3.2, sb = bm - skinL[2] * .35; const name = Lm < 24 || am > 9 ? Lm < 26 ? "Dark brown" : "Brown" : sb < -9 ? "Blue" : sb < -3 && am < 3 ? (Lm > 34 ? "Blue" : "Gray") : am < -3 ? "Green" : bm > 10 && Lm > 34 ? "Hazel" : Lm < 34 ? "Dark brown" : "Brown"; col.eye = EYE[name]; note("eyes", name + " eyes", !tiny && Lm > 14); }
    // Nose, mouth
    const nw = wide(129, 358) / ratio, nl = Math.abs(q[168][1] - q[2][1]);     const smile = ((F.shapes.mouthSmileLeft || 0) + (F.shapes.mouthSmileRight || 0)) / 2, lips = (Math.abs(q[0][1] - q[13][1]) + Math.abs(q[14][1] - q[17][1])), gap = Math.abs(q[13][1] - q[14][1]); { const n = nw - smile * .022; look.nose = n > .322 ? "broad" : nl > .322 ? "pointed" : n < .284 ? "small" : "straight"; } look.mouth = smile > .45 && gap > .02 ? "grin" : smile > .35 ? "smile" : lips > .115 ? "full" : (F.shapes.mouthFrownLeft || 0) > .35 ? "frown" : "neutral"; col.lips = mixHex(hex(median(patch([0, 17, 37, 267, 84, 314], .01))), "#a04a44", .35); note("mouth", { grin: "Big smile", smile: "Smiling", full: "Full lips", frown: "Serious mouth", neutral: "Relaxed mouth" }[look.mouth]);

    // The person: joints plus an outline, which keeps the background out of everything below
    // Always a square picture: the body model fails on some other shapes
    const Q = { x: clamp(F.x + F.w / 2 - F.h * 2.6, 0, src.width), y: clamp(F.y - F.h * .9, 0, src.height), c: canvas(512, 512) }; Q.w = Math.min(src.width - Q.x, F.h * 5.2); Q.h = Math.min(src.height - Q.y, F.h * 8.6); Q.k = 512 / Math.max(Q.w, Q.h); Q.c.getContext("2d", { willReadFrequently: true }).drawImage(src, Q.x, Q.y, Q.w, Q.h, 0, 0, Q.w * Q.k, Q.h * Q.k);
    const body = await soon(use(V.PoseLandmarker, { ...opt("pose_landmarker_lite.task"), outputSegmentationMasks: true }, (m) => { const r = m.detect(Q.c), s = r.segmentationMasks?.[0]; const o = r.landmarks[0] ? { p: r.landmarks[0].map((v) => ({ x: v.x * Q.c.width / Q.k + Q.x, y: v.y * Q.c.height / Q.k + Q.y, v: v.visibility, in: v.x > 0 && v.x * 512 < Q.w * Q.k && v.y > 0 && v.y * 512 < Q.h * Q.k })), m: s && { d: s.getAsFloat32Array().slice(), w: s.width, h: s.height } } : null; r.close(); return o; }), 15000).catch(() => null);
    const isMe = (x, y) => { if (!body || !body.m) return false; const i = Math.round((x - Q.x) * Q.k * body.m.w / Q.c.width), j = Math.round((y - Q.y) * Q.k * body.m.h / Q.c.height); return i >= 0 && j >= 0 && i < body.m.w && j < body.m.h && body.m.d[j * body.m.w + i] > .55; };
    // Hair: a hair-finding model on the area around the head
    const B = crop(src, F.x + F.w / 2 - F.h * 1.75, F.y - F.h * 1.05, F.h * 3.5, F.h * 3.5, 512), hm = await use(V.ImageSegmenter, { ...opt("hair_segmenter.tflite"), outputCategoryMask: true, outputConfidenceMasks: false }, (m) => { const r = m.segment(B.c), a = r.categoryMask; const o = { d: a.getAsUint8Array().slice(), w: a.width, h: a.height }; r.close(); return o; });
    const isHair = (x, y) => { const i = Math.round((x - B.x) * B.k * hm.w / B.c.width), j = Math.round((y - B.y) * B.k * hm.h / B.c.height); return i >= 0 && j >= 0 && i < hm.w && j < hm.h && hm.d[j * hm.w + i] == 1; }, inPhoto = (x, y) => x >= 0 && y >= 0 && x < src.width && y < src.height;
    const onMe = body && body.m && isMe(...P[1]) && isMe(...P[152]), edgeMe = (x, y) => { const e = fh * .035; return isMe(x, y) || isMe(x + e, y) || isMe(x - e, y) || isMe(x, y + e); };
    // Grid of hair in face space; only hair joined to this head counts
    const N = 72, x0 = -1.5, y0 = -.95, st = 3 / N, H = new Uint8Array(N * N), at = (i, j) => [x0 + (i + .5) * st, y0 + (j + .5) * st]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, y] = inv(...at(i, j)); if (inPhoto(x, y) && isHair(x, y) && (!onMe || edgeMe(x, y))) H[j * N + i] = 1; }
    const hw = ratio / 2, keep = new Uint8Array(N * N), todo = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [u, v] = at(i, j); if (H[j * N + i] && Math.abs(u) < hw * 1.35 && v > -.4 && v < .45) todo.push(j * N + i); } while (todo.length) { const k = todo.pop(); if (keep[k]) continue; keep[k] = 1; const i = k % N; for (const d of [1, -1, N, -N]) { const n = k + d; if (n < 0 || n >= N * N || (i == 0 && d == -1) || (i == N - 1 && d == 1)) continue; if (H[n] && !keep[n]) todo.push(n); } }
    const share = (u0, u1, v0, v1) => { let a = 0, n = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [u, v] = at(i, j); if (u >= u0 && u < u1 && v >= v0 && v < v1) { n++; a += keep[j * N + i]; } } return n ? a / n : 0; }, row = (v) => { const j = clamp(Math.round((v - y0) / st - .5), 0, N - 1); let a = N, b = -1; for (let i = 0; i < N; i++) if (keep[j * N + i]) { a = Math.min(a, i); b = Math.max(b, i); } return b < a ? 0 : (b - a + 1) * st; };
    let topV = 0, lowV = -1; for (let j = 0; j < N; j++) { let n = 0; for (let i = 0; i < N; i++) n += keep[j * N + i]; const v = at(0, j)[1]; if (n * st > .12) { topV = Math.min(topV, v); } if (n * st > .1) lowV = Math.max(lowV, v); }
    const crown = share(-hw * .8, hw * .8, -.22, 0), sideUp = (share(-hw * 1.3, -hw * .92, .05, .35) + share(hw * .92, hw * 1.3, .05, .35)) / 2, sideJaw = Math.max(share(-hw * 1.7, -hw * .85, .6, .95), share(hw * .85, hw * 1.7, .6, .95)), below = Math.max(share(-hw * 2, -hw * .55, 1.05, 1.35), share(hw * .55, hw * 2, 1.05, 1.35)), far = Math.max(share(-hw * 2.2, -hw * .5, 1.45, 1.8), share(hw * .5, hw * 2.2, 1.45, 1.8)), fringe = share(-hw * .6, hw * .6, .04, .16), wTop = row(-.1) / ratio, wEar = row(.3) / ratio, height = -topV, bangs = fringe > .45;
    // How deep the hair is on top, from its upper edge down to the forehead
    const deep = []; for (let i = 0; i < N; i++) if (Math.abs(at(i, 0)[0]) < hw * .6) { let n = 0; for (let j = 0; j < N && at(i, j)[1] < .3; j++) if (keep[j * N + i]) n++; else if (n > 1) break; deep.push(n * st); } const thick = mid(deep);
    // Color and texture from the hair pixels themselves
    const hp = [], rough = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (keep[j * N + i] && at(i, j)[1] < 1.6) { const [x, y] = inv(...at(i, j)), a = px(x, y); if (Math.abs(at(i, j)[0]) < hw * .9 && at(i, j)[1] > .12 && dist(lab(a), skinL) < 16) continue; hp.push(a); const s = fh * .018, l = (p) => lab(p)[0]; if (keep[j * N + i + 1] && keep[(j - 1) * N + i]) rough.push(Math.abs(l(px(x - s, y)) - 2 * l(a) + l(px(x + s, y))) + Math.abs(l(px(x, y - s)) - 2 * l(a) + l(px(x, y + s)))); }
    // Straight hair has strands running the same way inside a small window; curls do not
    const R1 = crop(src, B.x, B.y, F.h * 3.5, F.h * 3.5, 420), rp = pixels(R1.c), gw = R1.c.width, gh = R1.c.height, gl = (i, j) => { const o = (clamp(j, 0, gh - 1) * gw + clamp(i, 0, gw - 1)) * 4; return rp[o] * .3 + rp[o + 1] * .59 + rp[o + 2] * .11; }, coh = [];
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (keep[j * N + i] && keep[j * N + i + 1] && keep[j * N + i - 1] && keep[(j - 1) * N + i] && keep[(j + 1) * N + i]) { const [x, y] = inv(...at(i, j)), X = Math.round((x - R1.x) * R1.k), Y = Math.round((y - R1.y) * R1.k); let a = 0, b = 0, c = 0; for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const dx = gl(X + u + 1, Y + v) - gl(X + u - 1, Y + v), dy = gl(X + u, Y + v + 1) - gl(X + u, Y + v - 1); a += dx * dx; b += dy * dy; c += dx * dy; } if (a + b > 600) coh.push(Math.sqrt((a - b) ** 2 + 4 * c * c) / (a + b)); }
    const flow = coh.length > 20 ? mid(coh) : .6;
    let edge = 0, area = 0; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (keep[j * N + i]) { area++; if (!keep[j * N + i - 1] || !keep[j * N + i + 1] || !keep[(j - 1) * N + i] || !keep[(j + 1) * N + i]) edge++; }
    const hairL = hp.length ? lab(median(hp)) : [0, 0, 0], tex = rough.length ? rough.reduce((a, b) => a + b, 0) / rough.length / (6 + hairL[0] * .22) : 0, curl = flow < .46 && (wTop > 1.25 || sideUp > .62 || below > .2), info = { flow, thick, crown, sideUp, sideJaw, below, far, fringe, wTop, wEar, height, tex, area, ratio, jaw, op, adj, nw, nl, lips, smile };
    let hair; const thin = thick < .1;
    if (area < 60 || crown < .1 && sideUp < .12) hair = "bald";
    else if (crown < .3 && thin && below < .2) hair = "receding";
    else if (far > .22) hair = curl || wEar > 1.75 ? "wavy" : "long";
    else if (below > .24) hair = curl ? "wavy" : "shoulder";
    else if (sideJaw > .3 && sideUp > .18) hair = curl && wTop > 1.75 && height > .4 ? "afro" : curl ? "curly" : "bob";
    else if (height > .5 && wTop > 1.75) hair = "afro";
    else if (curl && height > .16) hair = "curly";
    else if (thick < .13) hair = "buzz";
    else if (thick > .3 && wEar < 1.2) hair = "quiff";
    else if (wEar > 1.3 && sideUp > .6) hair = "bob";
    else { const l = share(-hw * .7, 0, 0, .1), r = share(0, hw * .7, 0, .1); hair = Math.abs(l - r) > .22 ? "side" : bangs ? "short" : height > .2 ? "side" : "short"; }
    look.hair = hair; const HN = PARTS.hair.find((h) => h[0] == hair)[1];
    if (hair != "bald" && hp.length) { const s = hp.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]), m = median(s.slice(s.length * .25 | 0, s.length * .85 | 0)); const mL = lab(m), pal = Math.hypot(mL[1], mL[2]) < 11 && mL[0] < 47 ? HAIR.slice(0, 3) : HAIR; col.hair = toArt(m, pal, .5); const [l, a, b] = lab(rgbOf(near(m, pal))); note("hair", HN + ", " + (Math.hypot(a, b) < 7 && l > 40 ? l > 75 ? "white" : "gray" : l < 14 ? "black" : l < 30 ? "dark brown" : a > 26 ? "red" : l < 52 ? "brown" : "blond")); if (y0 * fh + up[1] < 0 && topV <= y0 + st * 2) note("hair", "Top of the hair is cut off in the photo", false); } else { col.hair = col.skin; note("hair", "No hair found"); }
    // Eyebrows
    const bp = patch([105, 66, 334, 296, 52, 282], .012), bm = median(bp.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).slice(0, bp.length * .6 | 0)); col.brow = dist(lab(bm), skinL) > 9 ? mixHex(hex(bm), "#17131c", .25) : mixHex(col.hair, "#17131c", .3);
    { let dark = 0; for (let k = -6; k <= 6; k++) for (const id of [105, 334]) { const [x, y] = inv(q[id][0], q[id][1] + k * .008); if (skinL[0] - lab(px(x, y))[0] > 14) dark++; } const slope = (q[70][1] - q[107][1] + q[300][1] - q[336][1]) / 2, arch = (q[70][1] + q[107][1]) / 2 - q[105][1]; look.brows = dark / 2 > 8 ? "thick" : arch > .032 ? "arched" : slope < -.005 ? "angry" : "flat"; info.brow = dark / 2; }

    // Facial hair: darker than the cheeks, on the lip, chin and jaw
    const cheekL = lab(median(patch([50, 280, 101, 330], .03)))[0], drop = (ids, r = .02) => { const m = lab(median(patch(ids, r))); return { d: cheekL - m[0], c: m }; }, hairy = (ids) => ids.filter((id) => isHair(...P[id])).length / ids.length;
    const lip = drop([164, 167, 393, 165, 391], .014), ch = drop([199, 200, 175, 208, 428], .02), side = [drop([172, 136, 150, 138], .022), drop([397, 365, 379, 367], .022)].sort((a, b) => a.d - b.d)[0], scale = 1 + (cheekL < 45 ? .35 : 0) - (cheekL > 70 ? .1 : 0); const dl = lip.d * scale, dc = ch.d * scale, ds = side.d * scale; info.lip = dl; info.chin = dc; info.side = ds; info.chroma = [Math.hypot(ch.c[1], ch.c[2]), Math.hypot(skinL[1], skinL[2])];
    // Shadow keeps the color of skin; hair is grayer. Both have to agree.
    const cd = info.chroma[1] - info.chroma[0], fuzz = cd > 4, hung = Math.max(hairy([172, 136, 150, 138]), hairy([397, 365, 379, 367])) > .4 && sideJaw > .3, below2 = Math.max(share(-hw * .4, hw * .4, 1.02, 1.12), share(-hw * .4, hw * .4, 1.12, 1.3));
    const all3 = dl > 9 && dc > 10 && (hung ? fuzz && dc > 16 : ds > 10) && cd > 1.5, sum = hung ? (dl + dc) / 2 : (dl + dc + ds) / 3; info.sum = sum;
    look.beard = below2 > .5 && dc > 14 && dl > 9 && fuzz && !hung ? "long" : all3 ? (sum > 30 ? "full" : sum > 19 ? "short" : "stubble") : fuzz && dl > 9 && dc > 17 ? "goatee" : dl > 19 && dc < 9 && cd > -2 ? "moustache" : "none";
    if (look.beard != "none") { const m = median(patch(look.beard == "moustache" ? [164, 167, 393] : [199, 200, 175], .02).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).slice(0, 40)); const mb = lab(m); col.beard = look.beard == "stubble" ? mixHex(col.hair == col.skin ? col.brow : col.hair, "#17131c", .3) : toArt(m, Math.hypot(mb[1], mb[2]) < 13 && mb[0] < 50 ? HAIR.slice(0, 4) : HAIR, .5); note("beard", PARTS.beard.find((b) => b[0] == look.beard)[1]); } else { col.beard = col.hair == col.skin ? col.brow : col.hair; note("beard", "No facial hair"); }

    // Glasses: a frame crosses the nose bridge and runs under both eyes, where bare skin has no edge
    { const jump = (u, v, du, dv) => { let best = 0, prev = null; for (let k = -7; k <= 7; k++) { const l = lab(px(...inv(u + du * k, v + dv * k)))[0]; if (prev != null) best = Math.max(best, Math.abs(l - prev)); prev = l; } return best; }, br = [], un = []; for (const k of [-.5, 0, .5]) br.push(jump(q[168][0] + k * .03, (q[168][1] + q[6][1]) / 2, 0, .009)); for (const [c, o] of [[145, -1], [374, 1]]) for (const k of [-.05, 0, .05]) un.push(jump(q[c][0] + k, q[c][1] + .095, 0, .01));
      const bridge = mid(br), under = mid(un), eyeDark = lab(median([...patch([159, 145, 386, 374, 33, 263], .03), ...patch([110, 339, 24, 254], .02)]))[0]; info.bridge = bridge; info.under = under; info.eyeDark = eyeDark;
      look.glasses = eyeDark < cheekL * .42 && bridge > 5 && dist(lab(median(patch([110, 339, 24, 254], .02))), skinL) > 26 ? "shades" : bridge > 9 && under > 9 ? "square" : "none"; if (look.glasses != "none") { const l = []; for (let k = -7; k <= 7; k++) l.push(px(...inv(q[168][0], (q[168][1] + q[6][1]) / 2 + k * .009))); l.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); col.glasses = mixHex(hex(l[1]), "#17131c", .35); if (look.glasses == "square") { const corner = jump(q[33][0] - .02, q[145][1] + .07, .006, .006); if (corner < 7) look.glasses = "round"; } note("glasses", look.glasses == "shades" ? "Sunglasses" : "Glasses"); } else note("glasses", "No glasses"); }

    // Body and clothes
    const seen = (i) => body && body.p[i].in && body.p[i].v > .55, skinLike = (c) => { const l = lab(c); return Math.hypot(l[1] - skinL[1], l[2] - skinL[2]) < 11 && Math.abs(l[0] - skinL[0]) < 21; }, headOk = body && Math.hypot(body.p[0].x - P[1][0], body.p[0].y - P[1][1]) < F.h * .7;
    let clothes = false;
    if (headOk && seen(11) && seen(12)) {
      const J = body.p, sL = J[12].x < J[11].x ? J[12] : J[11], sR = J[12].x < J[11].x ? J[11] : J[12], sw = Math.hypot(sR.x - sL.x, sR.y - sL.y), turn = sw / F.w, hips = seen(23) && seen(24), cxs = (sL.x + sR.x) / 2, cys = (sL.y + sR.y) / 2, hy1 = hips ? (J[23].y + J[24].y) / 2 : cys + sw * 1.35, hx1 = hips ? (J[23].x + J[24].x) / 2 : cxs, bottom = Math.min(hy1, src.height - 2);
      look.shoulders = clamp(1 + (turn - 2.35) * .16, .88, 1.16);
      const grab = (f0, f1, side0, side1) => { const l = []; for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const t = lerp(f0, f1, j / 25), y = lerp(cys, hy1, t), x = lerp(cxs, hx1, t) + lerp(side0, side1, i / 25) * sw; if (y < bottom && y < src.height - 1 && x > 0 && x < src.width - 1 && isMe(x, y) && !isHair(x, y)) { const c = px(x, y); if (!skinLike(c)) l.push(c); } } return l; };
      const full = grab(.05, .95, -.42, .42), possible = 26 * 26 * clamp((bottom - cys) / (hy1 - cys), .1, 1), covered = full.length / possible;
      if (full.length > 60 && covered > .3) {
        clothes = true; const g0 = groups([...grab(.08, .8, -.46, -.2), ...grab(.08, .8, .2, .46)], 3), main = (g0[0] || groups(full, 3)[0]), centre = groups(grab(-.22, .42, -.13, .13), 4), art = (c) => mixHex(hex(c), hex(c.map((v) => { const m = (c[0] + c[1] + c[2]) / 3; return m + (v - m) * 1.25; })), 1), cm = centre[0], other = cm && dist(cm.lab, main.lab) > 24 && cm.part > .3; col.top = mixHex(art(main.rgb), "#17131c", main.lab[0] < 12 ? 0 : 0); if (main.lab[0] < 16) col.top = mixHex(hex(main.rgb), "#2c3044", .6);
        const strips = []; for (let k = 0; k < 24; k++) { const y = lerp(cys, bottom, .15 + k * .03), c = px(cxs + sw * .22, y); strips.push(lab(c)[0]); } const flips = strips.filter((v, i) => i > 1 && Math.sign(v - strips[i - 1]) != Math.sign(strips[i - 1] - strips[i - 2]) && Math.abs(v - strips[i - 1]) > 14).length;
        info.centre = centre.flatMap((g) => [...g.lab, g.part * 100]); info.main = main.lab; const light = centre.find((g) => g.lab[0] > 62 && Math.hypot(g.lab[1], g.lab[2]) < 24), tie = centre.find((g) => g != light && g.part > .16 && dist(g.lab, main.lab) > 14);
        if (light && dist(light.lab, main.lab) > 26 && light.part > .12) { look.torso = tie || main.lab[0] < 35 ? "suit" : "jacket"; col.top2 = hex(light.rgb); col.neck = tie ? art(tie.rgb) : mixHex(col.top, "#17131c", .4); note("top", look.torso == "suit" ? tie ? "Suit or jacket, shirt and tie" : "Dark jacket over a light shirt" : "Open jacket"); }
        else if (other) { look.torso = "jacket"; col.top2 = art(cm.rgb); note("top", "Open jacket"); } else if (flips > 7) { look.torso = "stripe"; col.top2 = art((g0[1] || main).rgb); note("top", "Patterned top"); } else { look.torso = "tee"; note("top", "Plain top"); }
        // Sleeves: is the arm cloth or skin?
        const limb = (a, b, f0, f1) => { let sk = 0, n = 0; const l = []; for (let k = 0; k < 14; k++) for (const o of [-.03, 0, .03]) { const t = lerp(f0, f1, k / 13), x = lerp(a.x, b.x, t) + o * sw, y = lerp(a.y, b.y, t); if (x < 0 || y < 0 || x > src.width - 1 || y > src.height - 1) continue; const c = px(x, y); n++; if (skinLike(c)) sk++; else l.push(c); } return { sk: n ? sk / n : 0, n, l }; };
        const armsSeen = [[11, 13, 15], [12, 14, 16]].filter((a) => seen(a[1])); if (armsSeen.length) { const u = armsSeen.map((a) => limb(J[a[0]], J[a[1]], .3, .85)), lo = armsSeen.filter((a) => seen(a[2])).map((a) => limb(J[a[1]], J[a[2]], .15, .7)), up1 = Math.min(...u.map((v) => v.sk)), low = lo.length ? Math.min(...lo.map((v) => v.sk)) : 0; look.sleeves = up1 > .6 ? "none" : low > .5 ? "short" : "long"; const l = u.flatMap((v) => v.l); col.sleeve = l.length > 12 && dist(lab(median(l)), main.lab) > 22 && look.torso != "suit" ? art(median(l)) : col.top; if (look.torso == "suit" && look.sleeves != "long") { look.torso = "tee"; found.splice(found.findIndex((f) => f.part == "top"), 1); note("top", "Plain top"); } note("sleeves", { none: "Sleeveless", short: "Short sleeves", long: "Long sleeves" }[look.sleeves]); } else { look.sleeves = look.torso == "tee" ? "short" : "long"; col.sleeve = col.top; }
        if (hips) { // Width of the outline at the waist against the shoulders
          const width = (v) => { const y = lerp(cys, hy1, v); let n = 0; for (let k = -60; k <= 60; k++) if (isMe(lerp(cxs, hx1, v) + k / 60 * sw * .8, y)) n++; return n / 120 * 1.6; }, wst = width(.75), armsOut = [13, 14].every((i) => seen(i) && Math.abs(J[i].x - cxs) > sw * .72); if (armsOut || wst < .9) look.build = wst > 1.12 ? "heavy" : wst > .95 ? "strong" : wst < .66 ? "slim" : "athletic"; else look.build = turn > 2.75 ? "strong" : "athletic"; note("body", PARTS.build.find((b) => b[0] == look.build)[1] + " build", armsOut || wst < .9); info.waist = wst;
          const kn = [25, 26].filter(seen); if (kn.length) { const th = [[23, 25], [24, 26]].filter((a) => seen(a[1])).map((a) => limb(J[a[0]], J[a[1]], .25, .9)), sh = [[25, 27], [26, 28]].filter((a) => seen(a[1])).map((a) => limb(J[a[0]], J[a[1]], .2, .7)), pl = th.flatMap((v) => v.l), bareT = Math.min(...th.map((v) => v.sk)), bareS = sh.length ? Math.min(...sh.map((v) => v.sk)) : 0; if (pl.length > 10) { const m = median(pl), l = lab(m); col.pants = l[0] < 14 ? mixHex(hex(m), "#2c3044", .6) : art(m); look.legs = bareS > .55 || bareT > .55 ? "shorts" : l[2] < -8 && l[0] > 18 && l[0] < 62 ? "jeans" : look.torso == "suit" ? "trousers" : "trousers"; note("legs", PARTS.legs.find((v) => v[0] == look.legs)[1]); } const ft = [31, 32].filter(seen); if (ft.length) { const m = median(ft.flatMap((i) => [px(J[i].x, J[i].y), px((J[i].x + J[i - 4].x) / 2, (J[i].y + J[i - 4].y) / 2)])); col.shoes = art(m); look.feet = look.torso == "suit" ? "dress" : "sneakers"; note("shoes", "Shoe color"); } } else note("legs", "Legs aren't in the photo", false);
        } else note("body", "Body shape isn't in the photo", false);
      }
      info.turn = turn;
    }
    if (!clothes) note("top", "Clothes aren't clear in the photo", false);
    // Something worn on the head: part of the person above the brow, but neither hair nor skin
    if (body && headOk) { const l = []; let n = 0; for (let j = 0; j < 14; j++) for (let i = 0; i < 20; i++) { const u = lerp(-hw * .8, hw * .8, i / 19), v = lerp(-.28, -.02, j / 13), [x, y] = inv(u, v); if (!inPhoto(x, y)) continue; n++; if (isMe(x, y) && !isHair(x, y)) { const c = px(x, y); if (!skinLike(c) && dist(lab(c), skinL) > 22) l.push(c); } } info.hat = n ? l.length / n : 0; if (info.hat > .5 && crown < .3) { look.hat = look.hair == "bald" || height < .12 ? "beanie" : "cap"; col.hat = hex(median(l)); note("hat", "Something worn on the head"); if (look.hair == "bald" && sideUp > .08) look.hair = "short"; } }
    // Outfit defaults that suit what was found
    if (look.torso == "suit") Object.assign(look, { hands: "bare", feet: "dress", legs: look.legs || "trousers", belt: "belt" }); else Object.assign(look, { hands: "bare", feet: look.feet || "sneakers", legs: look.legs || "jeans", belt: "none" }); if (look.torso == "suit" && !col.pants) col.pants = col.top;
    return { look, col, found, info };
  };
  // Puts a result on a clean starting look
  const toLook = (r) => { const L = NEWLOOK(); Object.assign(L, { hat: "none", torso: "tee", sleeves: "short", hands: "wraps", legs: "jeans", feet: "sneakers", belt: "none" }, r.look); Object.assign(L.col, { hands: "#e8e0d0", shoes: "#c4382f", pants: "#3a5a8a", top: "#4a6a9a", sleeve: r.col.top || "#4a6a9a", belt: "#3a2a20", armor: "#9aa8bc" }, r.col); return L; };
  return { open, faces, measure, toLook };
})();
