// More arenas. Each entry paints four layers: sky, far, mid and floor (y 288 to 360).
// To add a map, add its name to ST with a paint function; the map screen lists every entry.
const rng = (seed) => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const poly = (g, p, c, o = 0) => pg(g, p, c, o);
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const windows = (g, x, y, w, h, rn, c, keep = .35) => { for (let j = y + 5; j < y + h - 4; j += 7) for (let i = x + 3; i < x + w - 3; i += 6) if (rn() < keep) rect(g, i, j, 2.4, 3, c); };

const bridgeMap = [
  (g, w) => {
    rect(g, 0, 0, w, 360, vgrad(g, 0, 300, "#0b0f2e", "#2b2560", "#a2466a", "#f59a5a")); const rn = rng(11);
    for (let i = 0; i < 90; i++) rect(g, rn() * w, rn() * 110, 1.5, 1.5, "#ffffffaa");
    glow(g, w * .72, 70, 90, "255,236,200", .5); dot(g, w * .72, 70, 24, "#fdeccc");
    for (let i = 0; i < 14; i++) { g.fillStyle = "#ff9a7a22"; g.beginPath(); g.ellipse(rn() * w, 120 + rn() * 100, 50 + rn() * 90, 5 + rn() * 6, 0, 0, TAU); g.fill(); }
  },
  (g, w) => {
    const rn = rng(23), base = 262;
    for (let x = -10; x < w;) { const bw = 26 + rn() * 36, h = 40 + rn() * 90; rect(g, x, base - h, bw, h, "#4a3a70"); windows(g, x, base - h, bw, h, rn, "#ffd27a66", .25); x += bw + 3; }
    for (let x = -30; x < w;) { const bw = 30 + rn() * 40, h = 26 + rn() * 70; rect(g, x, base - h, bw, h, "#2a2148"); windows(g, x, base - h, bw, h, rn, "#ffe09a", .3); x += bw + 8 + rn() * 14; }
    // Three landmark towers: stepped spire, crowned spire and a tapering glass tower
    const e = w * .3; for (const [dx, top, wd] of [[0, 120, 46], [0, 92, 32], [0, 74, 18]]) rect(g, e + dx - wd / 2, top, wd, base - top, "#382c60"); rect(g, e - 2, 34, 4, 42, "#382c60"); windows(g, e - 23, 122, 46, 136, rn, "#ffe09a", .45);
    const c = w * .46; rect(g, c - 15, 108, 30, base - 108, "#33285a"); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#8fa0d0" : "#c8d4f0"; g.beginPath(); g.arc(c, 108 - i * 12, 15 - i * 3, Math.PI, TAU); g.fill(); } rect(g, c - 1, 40, 2, 34, "#c8d4f0"); windows(g, c - 15, 112, 30, 146, rn, "#ffe09a", .4);
    const t = w * .66; poly(g, [t - 26, base, t - 14, 78, t + 14, 78, t + 26, base], "#41508a"); poly(g, [t - 26, base, t, 78, t + 26, base], "#566aa8"); rect(g, t - 1.5, 30, 3, 50, "#c8d4f0"); dot(g, t, 30, 2.5, "#ff5a4a");
    // Harbour water and the statue on her island
    rect(g, 0, base, w, 40, vgrad(g, base, 300, "#3a2a5a", "#171436")); for (let i = 0; i < 160; i++) rect(g, rn() * w, base + 3 + rn() * 32, 5 + rn() * 16, 1.4, rn() < .5 ? "#ffb06a66" : "#7a8ad055");
    const s = w * .12; poly(g, [s - 30, base + 8, s - 16, base - 8, s + 16, base - 8, s + 30, base + 8], "#1c1834"); rect(g, s - 9, base - 30, 18, 24, "#5a5070"); poly(g, [s - 9, base - 30, s - 4, base - 66, s + 5, base - 66, s + 9, base - 30], "#5ab89a"); dot(g, s, base - 71, 5.5, "#5ab89a"); line(g, [s + 3, base - 60, s + 13, base - 86], "#5ab89a", 4); dot(g, s + 13, base - 90, 4, "#ffd860"); for (let i = -2; i <= 2; i++) line(g, [s, base - 75, s + i * 4, base - 83], "#5ab89a", 1.5);
  },
  (g, w) => {
    const top = 46, tw = [w * .2, w * .8];
    // Main cables sag between the stone towers, with hangers down to the deck
    const cy = (x) => x < tw[0] ? top + (tw[0] - x) / tw[0] * 170 : x > tw[1] ? top + (x - tw[1]) / (w - tw[1]) * 170 : top + 180 * (1 - Math.pow((x - w / 2) / (w * .3), 2));
    for (let x = 12; x < w; x += 22) line(g, [x, cy(x), x, 276], "#1a1424", 1.6);
    for (const off of [0, 6]) { const p = []; for (let x = 0; x <= w; x += 10) p.push(x, cy(x) + off); line(g, p, "#1a1424", off ? 2.5 : 5); }
    for (const x of tw) {
      poly(g, [x - 46, 300, x - 38, 30, x + 38, 30, x + 46, 300], "#6a4a44", 2); rect(g, x - 44, 22, 88, 12, "#7e5a50"); rect(g, x - 40, 130, 80, 9, "#7e5a50");
      for (const q of [-17, 17]) { g.fillStyle = "#2a1c30"; g.beginPath(); g.moveTo(x + q - 11, 126); g.lineTo(x + q - 11, 80); g.quadraticCurveTo(x + q - 11, 58, x + q, 48); g.quadraticCurveTo(x + q + 11, 58, x + q + 11, 80); g.lineTo(x + q + 11, 126); g.fill(); }
      for (let y = 40; y < 290; y += 14) line(g, [x - 39, y, x + 39, y], "#00000033", 1);
    }
    rect(g, 0, 262, w, 4, "#8a92b0"); rect(g, 0, 276, w, 3, "#4a506c"); for (let x = 0; x < w; x += 16) rect(g, x, 262, 3, 26, "#4a506c");
  },
  (g, w) => {
    rect(g, 0, 288, w, 72, vgrad(g, 288, 360, "#56546a", "#26242f")); rect(g, 0, 286, w, 4, "#c0b8c8"); const rn = rng(5);
    for (let i = 0; i < 500; i++) rect(g, rn() * w, 292 + rn() * 68, 2, 1.4, rn() < .5 ? "#00000044" : "#ffffff18");
    for (let x = 10; x < w; x += 90) rect(g, x, 318, 48, 4, "#f4c542"); for (let x = 60; x < w; x += 200) rect(g, x, 292, 3, 68, "#00000055");
  }
];

const labMap = [
  (g, w) => {
    rect(g, 0, 0, w, 360, vgrad(g, 0, 300, "#05080d", "#0d1822", "#16242e")); const rn = rng(41);
    for (let i = 0; i < 46; i++) { const x = rn() * w, y = rn() * 250, r = 20 + rn() * 46; poly(g, [x - r, y, x - r * .4, y - r * .7, x + r * .6, y - r * .5, x + r, y + r * .2, x, y + r * .6], rn() < .5 ? "#1a222b" : "#121a22"); }
  },
  (g, w) => {
    const rn = rng(57);
    rect(g, 0, 40, w, 250, "#121b28"); for (let x = 0; x < w; x += 80) rect(g, x, 40, 3, 250, "#24354a"); rect(g, 0, 40, w, 6, "#3a5070");
    for (let x = 40; x < w - 180; x += 380) {
      rect(g, x, 70, 180, 104, "#3a5070"); rect(g, x + 5, 75, 170, 94, "#06202c");
      for (let i = 0; i < 26; i++) { const px = x + 20 + rn() * 140, py = 90 + rn() * 60; for (let k = 0; k < 14; k++) rect(g, px + (rn() - .5) * 26, py + (rn() - .5) * 12, 2.5, 2.5, "#2ad0c8"); }
      for (const [a, b] of [[40, 100], [112, 132], [148, 96]]) { ringAt(g, x + a, b, 7, 7, "#ff5a4a", 1.6); dot(g, x + a, b, 2, "#ff5a4a"); }
      line(g, [x + 40, 100, x + 112, 132, x + 148, 96], "#ff5a4a88", 1.2);
    }
    for (let x = 250; x < w; x += 380) for (let k = 0; k < 3; k++) { const rx = x + k * 36; rect(g, rx, 96, 32, 180, "#1f2c3e"); for (let y = 104; y < 268; y += 12) { rect(g, rx + 3, y, 26, 8, "#0a121c"); for (let i = 0; i < 4; i++) if (rn() < .6) rect(g, rx + 6 + i * 6, y + 3, 2.5, 2.5, ["#4aff8a", "#ffcf3a", "#3ab8ff"][rn() * 3 | 0]); } }
  },
  (g, w) => {
    for (const [y, t, c] of [[20, 14, "#46586e"], [44, 7, "#7a4a3a"]]) { rect(g, 0, y, w, t, c); rect(g, 0, y + 2, w, 2, "#ffffff33"); for (let x = 30; x < w; x += 130) rect(g, x, y - 3, 8, t + 6, "#2a3646"); }
    for (let x = 110; x < w; x += 300) {
      bloom(g, x, 210, 70, "#2aff9a", .35); rect(g, x - 30, 134, 60, 146, "#1c6a5a"); rect(g, x - 24, 140, 48, 134, "#2aa884"); rect(g, x - 18, 140, 7, 134, "#b8fff055"); for (let i = 0; i < 9; i++) ringAt(g, x - 10 + (i * 17) % 24, 150 + (i * 41) % 116, 3, 3, "#d0fff0", 1);
      rect(g, x - 36, 122, 72, 14, "#5a6a80"); rect(g, x - 36, 274, 72, 14, "#5a6a80"); line(g, [x, 122, x, 50], "#46586e", 8);
    }
    for (let x = 0; x < w; x += 300) { rect(g, x + 250, 0, 16, 290, "#2e3c50"); rect(g, x + 253, 0, 3, 290, "#5a7090"); bloom(g, x + 258, 90, 26, "#ff3a3a", .8); dot(g, x + 258, 90, 4, "#ff8a7a"); }
  },
  (g, w) => {
    rect(g, 0, 288, w, 72, vgrad(g, 288, 360, "#3a4656", "#141a24"));
    for (let k = -40; k <= 40; k++) line(g, [w / 2 + k * 26, 296, w / 2 + k * 44, 360], "#0a0e16", 2); for (const y of [298, 310, 327, 348]) line(g, [0, y, w, y], "#0a0e16", 2);
    rect(g, 0, 286, w, 8, "#f4c542"); for (let x = 0; x < w; x += 20) poly(g, [x, 294, x + 8, 286, x + 16, 286, x + 8, 294], "#14161c");
  }
];

const atlantisMap = [
  (g, w) => {
    rect(g, 0, 0, w, 360, vgrad(g, 0, 320, "#5fe0e0", "#1482a8", "#0a3a72", "#061640")); const rn = rng(71);
    for (let i = 0; i < 9; i++) { const x = rn() * w, s = 20 + rn() * 40; g.fillStyle = "rgba(200,255,250,.09)"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + s, 0); g.lineTo(x + s - 90, 300); g.lineTo(x - 130, 300); g.fill(); }
    for (let i = 0; i < 70; i++) { const x = rn() * w, y = 20 + rn() * 170; poly(g, [x, y, x + 7, y - 3, x + 12, y, x + 16, y - 4, x + 16, y + 4, x + 12, y, x + 7, y + 3], "#0c4a7088"); }
  },
  (g, w) => {
    const rn = rng(83);
    for (let x = 20; x < w; x += 90 + rn() * 60) {
      const bw = 36 + rn() * 46, h = 50 + rn() * 80, y = 280 - h; rect(g, x, y, bw, h, "#125a80"); g.fillStyle = "#1a7a9a"; g.beginPath(); g.arc(x + bw / 2, y, bw / 2, Math.PI, TAU); g.fill();
      rect(g, x + bw / 2 - 2, y - bw / 2 - 24, 4, 26, "#d8b45a"); dot(g, x + bw / 2, y - bw / 2 - 26, 4, "#ffe08a"); ringAt(g, x + bw / 2, y, bw / 2, bw / 2, "#d8b45a", 2, Math.PI, TAU);
      for (let j = y + 10; j < 270; j += 18) for (let i = x + 8; i < x + bw - 6; i += 12) if (rn() < .55) rect(g, i, j, 4, 8, "#8ffff0");
    }
    rect(g, 0, 270, w, 30, "#0c3c60");
  },
  (g, w) => {
    const rn = rng(97);
    const col = (x, top) => { rect(g, x - 13, top, 26, 290 - top, "#9ac8c0"); for (let i = -8; i <= 8; i += 8) rect(g, x + i - 1, top, 2.5, 290 - top, "#5a8a90"); rect(g, x - 20, top - 8, 40, 9, "#d8b45a"); rect(g, x - 18, 282, 36, 9, "#d8b45a"); };
    for (let x = 60; x < w; x += 320) {
      col(x, 90); col(x + 120, 90); g.strokeStyle = "#9ac8c0"; g.lineWidth = 16; g.beginPath(); g.arc(x + 60, 84, 60, Math.PI, TAU); g.stroke(); ringAt(g, x + 60, 84, 70, 70, "#d8b45a", 3, Math.PI, TAU); dot(g, x + 60, 24, 7, "#8ffff0"); bloom(g, x + 60, 24, 34, "#3ae8e0", .8);
      col(x + 225, 170 + rn() * 30);
    }
    // A great golden trident stands in the middle
    const c = w / 2; rect(g, c - 34, 250, 68, 38, "#6a9a9a"); rect(g, c - 26, 238, 52, 14, "#9ac8c0"); bloom(g, c, 110, 90, "#ffd860", .45); line(g, [c, 240, c, 76], "#ffd860", 7); line(g, [c - 30, 78, c - 30, 106, c, 122, c + 30, 106, c + 30, 78], "#ffd860", 7);
    for (const [x, y] of [[c, 62], [c - 30, 70], [c + 30, 70]]) poly(g, [x - 8, y + 12, x, y - 12, x + 8, y + 12], "#ffe89a", 1.5);
    for (let x = 14; x < w; x += 46 + rn() * 50) { const h = 24 + rn() * 46; if (rn() < .5) { const p = []; for (let i = 0; i <= 6; i++) p.push(x + Math.sin(i * 1.4 + x) * 6, 290 - h * i / 6); line(g, p, "#2a9a6a", 5); } else { const c2 = ["#e85a7a", "#ff9a4a", "#b86ae0"][rn() * 3 | 0]; for (const a of [-.7, -.2, .3, .8]) { line(g, [x, 290, x + a * h * .5, 290 - h * .7], c2, 4); dot(g, x + a * h * .5, 290 - h * .7, 3.5, c2); } } }
    for (let i = 0; i < 60; i++) ringAt(g, rn() * w, rn() * 260, 2 + rn() * 3, 2 + rn() * 3, "#d8ffff88", 1.2);
  },
  (g, w) => {
    rect(g, 0, 288, w, 72, vgrad(g, 288, 360, "#4a8a8a", "#10303c")); rect(g, 0, 286, w, 4, "#d8b45a");
    for (let j = 0; j < 4; j++) for (let x = -20 + (j % 2) * 24; x < w; x += 48) { const y = 294 + j * 17; poly(g, [x, y + 7, x + 24, y, x + 48, y + 7, x + 24, y + 14], j % 2 ? "#2a6a72" : "#347a80"); dot(g, x + 24, y + 7, 2.5, "#d8b45a"); }
  }
];

const moonMap = [
  (g, w) => {
    rect(g, 0, 0, w, 360, "#030409"); const rn = rng(101);
    for (let i = 0; i < 260; i++) rect(g, rn() * w, rn() * 280, rn() < .06 ? 2.5 : 1.3, rn() < .06 ? 2.5 : 1.3, rn() < .5 ? "#ffffff" : "#9ab0e0");
    const x = w * .68, y = 100, r = 66; glow(g, x, y, 130, "90,160,255", .55); dot(g, x, y, r, "#1c5ab8");
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    // The Americas, ice caps and cloud bands, then the night side
    poly(g, [x - 34, y - 52, x + 2, y - 46, x + 10, y - 30, x - 8, y - 16, x - 4, y - 6, x - 18, y - 10, x - 30, y - 26, x - 44, y - 34], "#3a9a5a"); poly(g, [x - 8, y - 4, x + 14, y + 2, x + 28, y + 14, x + 18, y + 30, x + 6, y + 50, x, y + 30, x - 6, y + 14], "#3a9a5a"); poly(g, [x + 38, y - 30, x + 66, y - 24, x + 66, y + 20, x + 48, y + 6], "#8a9a4a");
    for (const [cy, h] of [[y - 62, 12], [y + 63, 12]]) { g.fillStyle = "#eaf6ff"; g.beginPath(); g.ellipse(x, cy, 34, h, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = "#ffffff88"; g.beginPath(); g.ellipse(x - 60 + rn() * 120, y - 55 + rn() * 110, 6 + rn() * 20, 2 + rn() * 3, -.25, 0, TAU); g.fill(); }
    g.fillStyle = "rgba(0,4,20,.6)"; g.beginPath(); g.arc(x + 46, y + 20, r, 0, TAU); g.fill(); g.restore(); ringAt(g, x, y, r + 1, r + 1, "#8fd0ff", 2);
  },
  (g, w) => {
    const rn = rng(113);
    for (const [base, c, amp] of [[240, "#3a3d48", 56], [266, "#545866", 36]]) { const p = [0, 300]; for (let x = 0; x <= w + 40; x += 34) p.push(x, base - rn() * amp); p.push(w, 300); poly(g, p, c); }
  },
  (g, w) => {
    const rn = rng(127);
    rect(g, 0, 276, w, 20, "#70737f"); for (let i = 0; i < 20; i++) { const x = rn() * w, r = 10 + rn() * 26; g.fillStyle = "#54565f"; g.beginPath(); g.ellipse(x, 282, r, r * .2, 0, 0, TAU); g.fill(); ringAt(g, x, 282, r, r * .2, "#a8abb6", 1.6, 0, Math.PI); }
    // Lander
    const x = w * .24; for (const q of [-1, 1]) { line(g, [x + q * 26, 236, x + q * 52, 280], "#a0a6b8", 3.5); rect(g, x + q * 52 - 8, 279, 16, 4, "#d0d4e0"); }
    poly(g, [x - 36, 244, x - 36, 214, x + 36, 214, x + 36, 244], "#c8a040", 2); poly(g, [x - 28, 214, x - 20, 180, x + 20, 180, x + 28, 214], "#b8bece", 2); dot(g, x, 198, 9, "#24344a"); line(g, [x + 14, 180, x + 24, 158], "#a0a6b8", 2); ringAt(g, x + 27, 154, 8, 6, "#d0d4e0", 2.5);
    // A lantern flag, and boulders
    const f = w * .78; line(g, [f, 282, f, 196], "#d0d4e0", 3); poly(g, [f, 198, f + 46, 200, f + 44, 226, f, 228], "#b8323c", 1.5); dot(g, f + 22, 213, 7, "#ffd860");
    for (let i = 0; i < 16; i++) { const bx = rn() * w, s = 5 + rn() * 12; poly(g, [bx - s, 290, bx - s * .6, 290 - s, bx + s * .4, 290 - s * 1.1, bx + s, 290], "#656874", 1.5); }
  },
  (g, w) => {
    rect(g, 0, 288, w, 72, vgrad(g, 288, 360, "#9a9da8", "#3c3e48")); rect(g, 0, 286, w, 3, "#d4d6de"); const rn = rng(131);
    for (let i = 0; i < 40; i++) { const x = rn() * w, y = 298 + rn() * 56, r = 4 + rn() * 18; g.fillStyle = "#00000033"; g.beginPath(); g.ellipse(x, y, r, r * .28, 0, 0, TAU); g.fill(); ringAt(g, x, y, r, r * .28, "#ffffff44", 1.4, 0, Math.PI); }
    for (let i = 0; i < 400; i++) rect(g, rn() * w, 292 + rn() * 66, 2, 1.4, rn() < .5 ? "#00000044" : "#ffffff33");
  }
];

ST.push(
  { n: "City Bridge", mc: "#ffb04a", paint: bridgeMap },
  { n: "Spy Lab", mc: "#4aff9a", paint: labMap },
  { n: "Atlantis", mc: "#6af0ff", paint: atlantisMap },
  { n: "Moon Base", mc: "#a8c4ff", paint: moonMap }
);
// Small preview of any map, painted once
const mapThumbs = {};
// Map previews come ready made in maps.webp (scripts/thumbs.mjs draws it). Without it, or with a map it
// doesn't know yet, the game draws them itself, one at a time.
let mapSheet = null, sheetBad = false;
const mapAt = (i, v) => { let n = 0; for (let k = 0; k < i; k++) n += ST[k].types ? ST[k].types.length : 1; return n + v; }, mapTotal = () => mapAt(ST.length, 0);
const loadSheet = () => { if (mapSheet) return; mapSheet = new Image(); mapSheet.onerror = () => { sheetBad = true; }; mapSheet.onload = () => { if (mapSheet.width != 1280 || mapSheet.height != Math.ceil(mapTotal() / 4) * 180) sheetBad = true; }; mapSheet.src = "maps.webp"; };
const mapThumb = (i, v = ST[i].v || 0, live = false) => {
  const id = i + "_" + v; if (mapThumbs[id] && !live) return mapThumbs[id];
  if (!live && !sheetBad) { loadSheet(); if (!mapSheet.complete || !mapSheet.naturalWidth) return waiting(320, 180); const c = document.createElement("canvas"), n = mapAt(i, v); c.width = 320; c.height = 180; c.getContext("2d").drawImage(mapSheet, n % 4 * 320, (n >> 2) * 180, 320, 180, 0, 0, 320, 180); return mapThumbs[id] = c; }
  if (!live && lazyMs > 5) return waiting(320, 180); lazyMs += 99; const v0 = ST[i].v; if (ST[i].types) ST[i].v = v;
  const keep = bgL, was = [stI, cam, camY, T]; stage2(i); stI = i; cam = (SW - VW) / 2; camY = 0;
  const c = document.createElement("canvas"); c.width = 320; c.height = 180; const g = c.getContext("2d");
  g.scale(.5, .5); g.translate((640 - VW) / 2, 0); thumbing = true; T = 420; drawScene(g); thumbing = false;
  bgL = keep; [stI, cam, camY, T] = was; ST[i].v = v0; return mapThumbs[id] = c;
};
