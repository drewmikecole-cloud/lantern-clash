// The Finality: a match-ending cinematic chosen by what kind of fighter wins. Stylised, no gore.
const BUILTIN_TYPE = { brinna: "water", kettle: "fire", quill: "tech", luma: "light", grobb: "nature", tempo: "storm", gnomon: "time", lou: "nature" };
const finType = (c) => {
  const d = c.custom; if (!d) return BUILTIN_TYPE[c.id] || "might";
  const n = {}, add = (k, v = 1) => { n[k] = (n[k] || 0) + v; };
  for (const k of d.pw) { const a = ABILITIES[k]; if (!a) continue; if (a.elem) add({ lightning: "storm" }[a.elem] || a.elem); else if (a.ring) add("light"); else if (a.magic) add("magic"); else if (a.gad) add("tech"); else if (a.hum) add("might"); }
  if (d.wp != "none") add(d.el != "plain" ? { bolt: "storm" }[d.el] || d.el : d.wp == "spellbolt" ? "magic" : d.wp == "shrinker" || d.wp == "grower" ? "might" : /bow|pistol|rifle|cannon|webshot|blast/.test(d.wp) ? "tech" : "blade", 2);
  const best = Object.entries(n).filter(([k]) => FINALITY[k]).sort((x, y) => y[1] - x[1])[0];
  return best ? best[0] : { shadow: "shadow", bats: "shadow", cosmic: "cosmic", holy: "light", flames: "fire", water: "water", bolt: "storm", ice: "ice", petals: "nature", rune: "magic" }[d.fx] || "might";
};
const FHIT = 150, FEND = 265;
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const glowDot = (g, x, y, r, c, a = 1) => bloom(g, x, y, r, c, a);
const disc = (g, x, y, rx, ry, c, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); g.fill(); g.restore(); };
const loop2 = (g, x, y, rx, ry, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); g.stroke(); };
// draw(g, t, x, y): x, y is the middle of the rival. lift: how high they are carried. spin: how they turn.
const FINALITY = {
  fire: { n: "Inferno Crown", c: "#ff6a1a", lift: -90, draw: (g, t, x) => {
    const k = seg(t, 60, FHIT), out = 1 - seg(t, FHIT + 40, FEND);
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + t * .05, r = 95 - k * 40, px = x + Math.cos(a) * r, h = (30 + (i * 7 + t * 3) % 26) * k * out; pg(g, [px - 9, FL, px - 3, FL - h * .6, px + Math.sin(t * .2 + i) * 6, FL - h, px + 4, FL - h * .5, px + 9, FL], i % 2 ? "#ff7a1f" : "#ffd23a", 0); }
    if (t > FHIT - 20) { const w = 70 * seg(t, FHIT - 20, FHIT) * out; for (const [q, c] of [[1, "#ff4a10"], [.66, "#ffa020"], [.3, "#fff1b0"]]) { g.fillStyle = c; g.fillRect(x - w * q + Math.sin(t) * 3, -40, w * q * 2, FL + 40); } glowDot(g, x, FL - 90, 220 * out, "#ff6a1a"); }
  } },
  water: { n: "Drowning Tide", c: "#2f9bff", lift: -110, spin: .28, draw: (g, t, x, y) => {
    const k = seg(t, 55, FHIT), out = 1 - seg(t, FHIT, FHIT + 40);
    if (out > 0) { for (let i = 0; i < 16; i++) { const h = FL - i * 13 * k, w = (18 + i * 5) * k * out; g.globalAlpha = .75 * out; loop2(g, x + Math.sin(t * .2 + i * .6) * 9, h, w, w * .24, i % 3 ? "#2f9bff" : "#e8fbff", 5); } g.globalAlpha = 1; disc(g, x, y, 56 * k * out, 56 * k * out, "#2f9bff", .45); }
    if (t >= FHIT) for (let i = 0; i < 40; i++) { const a = i * 2.4, v = 3 + i % 6, q = t - FHIT, px = x + Math.cos(a) * v * q, py = y + Math.sin(a) * v * q * .7 + q * q * .09; disc(g, px, py, 4, 4, i % 3 ? "#5ab8ff" : "#ffffff", 1 - q / 70); }
  } },
  storm: { n: "Heaven's Verdict", c: "#5ad0ff", lift: -70, spin: 0, draw: (g, t, x, y) => {
    const k = seg(t, 40, 80); for (let i = 0; i < 7; i++) disc(g, x - 150 + i * 50 + Math.sin(t * .03 + i) * 8, 80 + (i % 2) * 14, 48, 22, "#141830", .9 * k * (1 - seg(t, FHIT + 50, FEND)));
    if (t > 75 && t < FHIT + 30) { const n = t > FHIT ? 6 : 1 + ((t - 75) / 25 | 0); for (let i = 0; i < n; i++) if ((t + i * 5) % 9 < 5) bolt(g, x + (i - n / 2) * 26, 80, x + Math.sin(i * 9 + t) * 14, t > FHIT ? FL : y, "#5ad0ff", t > FHIT ? 6 : 2.5, 30); glowDot(g, x, y, t > FHIT ? 190 : 60, "#5ad0ff", .8); }
  } },
  ice: { n: "Glass Winter", c: "#a8f0ff", lift: -40, spin: 0, draw: (g, t, x, y) => {
    const k = seg(t, 60, FHIT - 30), q = t - FHIT;
    if (q < 0) { for (let i = 0; i < 9; i++) { const px = x - 88 + i * 22, h = (26 + (i * 13) % 34) * k; pg(g, [px - 11, FL, px, FL - h, px + 11, FL], i % 2 ? "#a8f0ff" : "#e8fdff", 1); } const z = seg(t, 90, FHIT - 20); if (z > 0) { g.save(); g.globalAlpha = .7 * z; pg(g, [x, y - 92, x + 46, y - 34, x + 38, y + 48, x, y + 72, x - 40, y + 46, x - 48, y - 30], "#a8f0ff", 2); g.restore(); line(g, [x - 24, y - 54, x - 2, y - 8, x - 30, y + 30], "#ffffff", 2.5); if (t > FHIT - 18) for (let i = 0; i < 6; i++) line(g, [x, y, x + Math.cos(i * 1.1) * 46, y + Math.sin(i * 1.1) * 66], "#ffffff", 2); } }
    else for (let i = 0; i < 34; i++) { const a = i * 2.4, v = 2 + i % 7, px = x + Math.cos(a) * v * q, py = Math.min(FL, y + Math.sin(a) * v * q + q * q * .11), s = 11 - i % 6; g.globalAlpha = Math.max(0, 1 - q / 90); pg(g, [px - s, py, px, py - s * 1.6, px + s * .7, py + s * .5], i % 2 ? "#a8f0ff" : "#ffffff", 1); g.globalAlpha = 1; }
  } },
  magic: { n: "Sealed Away", c: "#b06aff", lift: -105, spin: .1, draw: (g, t, x, y) => {
    const k = seg(t, 50, 100), close = seg(t, FHIT - 6, FHIT + 26), out = 1 - seg(t, FHIT + 26, FHIT + 70);
    disc(g, x, y, 60 * k * (1 - close), 78 * k * (1 - close), "#14062a", .92); for (const [r, s, c] of [[86, .03, "#b06aff"], [66, -.05, "#ffd04a"], [106, .015, "#e8d0ff"]]) { const R2 = r * k * (1 - close); loop2(g, x, y, R2, R2 * 1.1, c, 2.5); for (let i = 0; i < 10; i++) { const a = t * s + i * TAU / 10; g.fillStyle = c; g.fillRect(x + Math.cos(a) * R2 - 3, y + Math.sin(a) * R2 * 1.1 - 3, i % 3 ? 6 : 3, i % 2 ? 6 : 9); } }
    if (t > 90 && t < FHIT) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .02; line(g, [x + Math.cos(a) * 100, y + Math.sin(a) * 108, x + Math.cos(a + 2) * 16, y + Math.sin(a + 2) * 20], "#b06aff", 3); }
    if (t >= FHIT) { loop2(g, x, y, close * 220, close * 220, "#ffffff", 7 * out); glowDot(g, x, y, 130 * out, "#b06aff"); }
  } },
  blade: { n: "Thousand Cuts", c: "#ff3a5a", lift: -80, spin: .03, draw: (g, t, x, y) => {
    for (let i = 0; i < 12; i++) { const at = 62 + i * 7, q = t - at; if (q < 0) continue; const a = i * 2.2, fade = t < FHIT ? 1 : Math.max(0, 1 - (t - FHIT) / 30), L2 = q < 4 ? 260 : 150, cx2 = x + Math.sin(i * 5) * 16, cy2 = y + Math.cos(i * 7) * 22; g.globalAlpha = fade * (q < 6 ? 1 : .55); for (const [w, c] of [[q < 6 ? 9 : 4, "#ff3a5a"], [q < 6 ? 3 : 1.4, "#ffffff"]]) line(g, [cx2 - Math.cos(a) * L2 / 2, cy2 - Math.sin(a) * L2 / 2, cx2 + Math.cos(a) * L2 / 2, cy2 + Math.sin(a) * L2 / 2], c, w); g.globalAlpha = 1; }
    if (t >= FHIT) { const q = t - FHIT; line(g, [x - 420, y + 130, x + 420, y - 130], "#ffffff", 22 * Math.max(0, 1 - q / 24)); glowDot(g, x, y, 190 * Math.max(0, 1 - q / 45), "#ff3a5a"); }
  } },
  tech: { n: "Orbital Lock", c: "#ff5a3a", lift: 0, spin: 0, draw: (g, t, x, y) => {
    const k = seg(t, 50, 110), r = 130 - k * 88;
    if (t < FHIT) { loop2(g, x, y, r, r, "#ff5a3a", 3); loop2(g, x, y, r * .55, r * .55, "#ffffff", 1.5); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * .04 * (1 - k); line(g, [x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22)], "#ff5a3a", 4); } if (t > 110 && t % 10 < 5) { g.fillStyle = "#ff5a3a"; g.fillRect(x - 3, y - 3, 6, 6); line(g, [x, -60, x, y], "#ff5a3a", 1.5); } }
    else { const q = t - FHIT, w = 62 * Math.max(0, 1 - q / 60); for (const [z, c] of [[1, "#ff5a3a"], [.6, "#ffd0a0"], [.25, "#ffffff"]]) { g.fillStyle = c; g.fillRect(x - w * z, -60, w * z * 2, FL + 60); } for (let i = 0; i < 3; i++) loop2(g, x, FL, q * (7 - i * 1.6), q * (1.6 - i * .3), "#ffffff", 5 * Math.max(0, 1 - q / 50)); glowDot(g, x, FL - 30, 200 * Math.max(0, 1 - q / 60), "#ff8a3a"); }
  } },
  might: { n: "Skybreaker", c: "#ffd04a", lift: -520, spin: .45, draw: (g, t, x, y, gx) => {
    if (t > 60 && t < 100) for (let i = 0; i < 8; i++) line(g, [gx - 60 + i * 17, FL - (t - 60) * 4 - i % 3 * 20, gx - 60 + i * 17, FL - (t - 60) * 9 - 60], "#ffffff", 3);
    if (t > 62) { const k = seg(t, 62, 80); for (let i = 0; i < 9; i++) line(g, [gx, FL + 4, gx + (i - 4) * 30 * k, FL + 8 + (i % 2) * 12, gx + (i - 4) * 46 * k, FL + 6 + (i % 3) * 14], "#1a0e14", 4); for (let i = 0; i < 14; i++) { const q = t - 62, px = gx + Math.sin(i * 7) * (3 + q * 1.4), py = Math.min(FL, FL - (8 - i % 4) * q + q * q * .13), s = 5 + i % 5; if (q < 80) pg(g, [px - s, py, px - s * .3, py - s, px + s, py - s * .4, px + s * .6, py + s * .6], "#6a5048", 1.5); } }
    if (t >= FHIT) { const q = t - FHIT, a = Math.max(0, 1 - q / 60); glowDot(g, x, 70, 40 + q * 3, "#ffd04a", a); for (let i = 0; i < 8; i++) line(g, [x + Math.cos(i * TAU / 8) * q, 70 + Math.sin(i * TAU / 8) * q, x + Math.cos(i * TAU / 8) * q * 2.4, 70 + Math.sin(i * TAU / 8) * q * 2.4], "#ffffff", 4 * a); }
  } },
  cosmic: { n: "Event Horizon", c: "#c04aff", lift: -105, spin: .5, shrink: true, draw: (g, t, x, y) => {
    const k = seg(t, 50, 110), col = seg(t, FHIT, FHIT + 12), r = 46 * k * (1 - col);
    for (let i = 0; i < 50; i++) { const q = 1 - ((t * .012 + i * .137) % 1), a = i * 2.4 + t * .09 + q * 5, d = r + q * 190; if (col < 1 && k > 0) { g.fillStyle = RAINBOW[i % 8]; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * .55, 3 + (1 - q) * 3, 3); } }
    for (let i = 0; i < 4; i++) loop2(g, x, y, r * (1.5 + i * .25), r * (.45 + i * .06), i % 2 ? "#c04aff" : "#ffb43a", 3); disc(g, x, y, r, r, "#05010c"); if (r > 2) loop2(g, x, y, r, r, "#ffffff", 2);
    if (t >= FHIT + 10) { const q = t - FHIT - 10; loop2(g, x, y, q * 11, q * 11, "#ffffff", 9 * Math.max(0, 1 - q / 40)); glowDot(g, x, y, 220 * Math.max(0, 1 - q / 40), "#c04aff"); }
  } },
  shadow: { n: "Swallowed by Night", c: "#8a3aff", lift: 90, spin: 0, draw: (g, t, x, y, gx) => {
    const k = seg(t, 50, 90), out = 1 - seg(t, FHIT + 30, FHIT + 70); disc(g, gx, FL + 6, 110 * k * out, 26 * k * out, "#08030f"); loop2(g, gx, FL + 6, 110 * k * out, 26 * k * out, "#8a3aff", 3);
    for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1, bx2 = gx + side * (30 + (i >> 1) * 20), up = seg(t, 70 + i * 4, 110 + i * 4) * (1 - seg(t, FHIT - 4, FHIT + 30)); if (up <= 0) continue; const tx3 = lerp(bx2, gx, up * .8), ty = FL - up * (60 + (i >> 1) * 16); for (const [w, c] of [[14, "#8a3aff"], [9, "#0c0418"]]) { g.strokeStyle = c; g.lineWidth = w * (.5 + up * .5); g.lineCap = "round"; g.beginPath(); g.moveTo(bx2, FL + 6); g.quadraticCurveTo(bx2 + side * 30 + Math.sin(t * .2 + i) * 14, ty + 10, tx3, ty); g.stroke(); } disc(g, tx3, ty, 7, 7, "#0c0418"); }
    if (t >= FHIT) glowDot(g, gx, FL, 190 * out, "#8a3aff");
  } },
  light: { n: "Final Dawn", c: "#ffe9a0", lift: -110, spin: 0, draw: (g, t, x, y) => {
    const k = seg(t, 55, FHIT), out = 1 - seg(t, FHIT + 40, FEND);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .012; g.globalAlpha = .35 * k * out; pg(g, [x, y, x + Math.cos(a - .09) * 460, y + Math.sin(a - .09) * 460, x + Math.cos(a + .09) * 460, y + Math.sin(a + .09) * 460], "#ffe9a0", 0); g.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) { const a = -t * .05 + i * TAU / 6, d = 70 * (1 - seg(t, FHIT - 20, FHIT)); if (t < FHIT) glowDot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 16, "#ffffff"); }
    if (t > FHIT - 8) { glowDot(g, x, y, 320 * out, "#fff6d0"); disc(g, x, y, 60 * out * seg(t, FHIT - 8, FHIT + 4), 90 * out, "#ffffff", .85 * out); }
  } },
  nature: { n: "Wild Reclaim", c: "#6ad84a", lift: -30, spin: 0, draw: (g, t, x, y, gx) => {
    const k = seg(t, 55, FHIT - 10), out = 1 - seg(t, FHIT + 45, FEND);
    for (let i = 0; i < 9; i++) { const h = FL - k * (70 + (i * 23) % 70), bx2 = gx - 80 + i * 20; g.globalAlpha = out; g.lineCap = "round"; for (const [w, c] of [[9, "#1c3a14"], [5, "#4a9a2a"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(bx2, FL + 6); g.bezierCurveTo(bx2 - 30, lerp(FL, h, .4), gx + 40 - i * 9, lerp(FL, h, .7), gx + Math.sin(i * 3 + t * .03) * 26, h); g.stroke(); } disc(g, gx + Math.sin(i * 3 + t * .03) * 26, h, 7 * k, 5 * k, i % 3 ? "#8ae05a" : "#ff8ab8"); g.globalAlpha = 1; }
    if (t >= FHIT) for (let i = 0; i < 36; i++) { const q = t - FHIT, a = i * 2.4; disc(g, gx + Math.cos(a) * q * (2 + i % 5), y + Math.sin(a) * q * (1 + i % 3) + q * q * .03, 5, 3, i % 2 ? "#ff8ab8" : "#8ae05a", Math.max(0, 1 - q / 90)); }
  } },
  time: { n: "Last Second", c: "#ffc83a", lift: -95, spin: 0, draw: (g, t, x, y) => {
    const k = seg(t, 50, 90), q = t - FHIT, fade = 1 - seg(t, FHIT, FHIT + 30), r = 80 * k;
    g.globalAlpha = fade; loop2(g, x, y, r, r, "#ffc83a", 5); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, [x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82, x + Math.cos(a) * r, y + Math.sin(a) * r], "#ffe9a0", i % 3 ? 2 : 5); } const spd = Math.min(t, FHIT - 14); line(g, [x, y, x + Math.cos(spd * spd * .004) * r * .75, y + Math.sin(spd * spd * .004) * r * .75], "#ffffff", 3.5); line(g, [x, y, x + Math.cos(spd * spd * .0006) * r * .5, y + Math.sin(spd * spd * .0006) * r * .5], "#ffc83a", 5); g.globalAlpha = 1;
    if (q >= 0) for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = 80 + q * 6; line(g, [x + Math.cos(a) * d * .8, y + Math.sin(a) * d * .8, x + Math.cos(a) * d, y + Math.sin(a) * d], "#ffc83a", 6 * Math.max(0, 1 - q / 50)); }
  } }
};
// Moves the two fighters through the scene. Returns once per step.
const finStep = (w, l) => {
  const t = fin.t, F = FINALITY[fin.k] || FINALITY.might;
  if (t == 1) { fin.gx = l.x = clamp(l.x, cam + 140, cam + VW - 140); l.y = 0; l.rot = 0; l.rotK = 0; l.shr = 1; w.dir = l.x >= w.x ? 1 : -1; l.dir = -w.dir; }
  l.vx = l.vy = 0; l.x = fin.gx;
  if (t < 55) { l.st = "hit"; l.air = false; }
  else if (t < FHIT) { l.st = "fall"; l.air = true; l.y = lerp(l.y, F.lift, .06); l.rotK += F.spin ?? .2; l.rot = F.lift ? l.rotK : 0; if (F.shrink) l.shr = 1 - seg(t, 105, FHIT) * .9; if (t % 6 == 0) spark2(l.x, l.y - 50, 3, F.c, 3); }
  if (t == 55 || t == 100) { shake = 7; S.proj(); }
  if (t == FHIT - (fin.k == "might" ? 0 : 2)) { shake = 20; flash = 9; stop = 0; S.ko(); }
  if (t == FHIT + (fin.k == "cosmic" ? 8 : 2)) { l.gone = 1; for (let i = 0; i < 5; i++) { burst2(l.x + (R() - .5) * 90, l.y - 50 + (R() - .5) * 70, i % 2 ? F.c : "#ffffff", 40 + i * 9); spark2(l.x, l.y - 50, 20, i % 2 ? F.c : w.c.glow, 9); } }
  if (t > FHIT && t < FHIT + 40 && t % 4 == 0) shake = Math.max(shake, 6);
};
// Push the camera in on the action
const cineCamera = (g, cx) => {
  let z = 1, x, y = FL - 90;
  if (fin) { const t = fin.t, l = A(1 - winner), w = A(winner); const onW = 1 - seg(t, 30, 58); z = 1 + .55 * seg(t, 0, 22) * onW + .2 * seg(t, 40, 70) * (1 - seg(t, FHIT - 8, FHIT)) + .1 * seg(t, FHIT + 40, FHIT + 80); x = lerp(l.x, w.x, onW); if (fin.k == "might") z = 1 + .55 * seg(t, 0, 22) * onW; }
  else if (zoom) { z = 1 + .22 * clamp((46 - zoom.t) / 10, 0, 1) * clamp(zoom.t / 8, 0, 1); x = zoom.f.x; }
  if (z <= 1 || calm) return; const sx = clamp(x - cx, VW * .25, VW * .75);
  g.translate(sx, y); g.scale(z, z); g.translate(-sx, -y);
};
const finDraw = (g) => {
  if (!fin || fin.t < 40) return; const F = FINALITY[fin.k] || FINALITY.might, l = A(1 - winner);
  g.save(); g.globalAlpha = seg(fin.t, 40, 55) * .5; g.fillStyle = F.c; g.fillRect(0, FL + 3, SW, 2); g.globalAlpha = 1; F.draw(g, fin.t, l.x, clamp(FL + l.y - 55, 40, FL), fin.gx); g.restore();
};
// Cinema bars, and the Finality's name card
const cineBars = (k, h) => { G.fillStyle = "#04020a"; G.fillRect(0, 0, VW, h * k); G.fillRect(0, VH - h * k, VW, h * k); };
const finOverlay = () => {
  const t = fin.t, F = FINALITY[fin.k] || FINALITY.might, w = A(winner), out = 1 - seg(t, FEND - 14, FEND);
  cineBars(seg(t, 0, 18), 40);
  if (t > 12 && t < 80) { const a = seg(t, 12, 20) * (1 - seg(t, 70, 80)); G.globalAlpha = a; tx2("Finality", VW / 2 + (1 - seg(t, 12, 22)) * 180, 92, 46, F.c, "center", 6); G.globalAlpha = 1; }
  if (t > FHIT + 24) { G.globalAlpha = seg(t, FHIT + 24, FHIT + 40) * out; tx2(F.n, VW / 2, 110, 36, F.c, "center", 6); sm((w.c.fin || w.c.n + " wins"), VW / 2, 134, 17, "#fff1d0", "center"); G.globalAlpha = 1; }
};
