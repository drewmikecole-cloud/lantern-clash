// Pixel lettering, buttons, health bars, timer and logo.
// Pause menu rows: [label, what it does]
const pauseRows = () => [["Resume", () => paused = false], ["Move list", openMoves], ["Controller", openPad], ["Graphics: " + { auto: "Auto", high: "High", low: "Low" }[gfx], nextGfx], ["Speed readout: " + (sv.fps ? "On" : "Off"), () => { sv.fps = !sv.fps; save(); S.move(); }], ["Quit match", quit2]];
function pauseIn2() {
  const L2 = pauseRows(), n = L2.length;
  if (padOpen) return;
  if (showMoves) {
    const e = ed[0], q = ed[1], y = e.y || q.y || e.x || q.x;
    if (e.bk || e.st || q.bk) closeMoves(); else if (y) pickMove(ML.cur + y);
    return;
  }
  const y = ed[0].y || ed[1].y;
  if (y) {
    pcur = (pcur + y + n) % n;
    S.move();
  }
  if (ed[0].ok || ed[1].ok) L2[pcur][1]();
}
const nextGfx = () => { gfx = { auto: "high", high: "low", low: "auto" }[gfx]; resetTrim(); save(); S.move(); };
function quit2() {
  paused = false;
  tour = null;
  scene = "menu";
  cur = 0;
  S.ok();
}
function blit2() {
  G.imageSmoothingEnabled = true;
  G.drawImage(wb, 0, 0, wb.width / PX, wb.height / PX);
}
function hud2() {
  const bw = VW / 2 - 34 - HM;
  for (const s of [0, 1]) {
    const t = teams[s], f = A(s), n = nextUp(t) || (t.m.length > 1 ? t.m[(t.a + 1) % t.m.length] : null), X = (x, w3) => s ? VW - x - w3 : x;
    G.save();
    G.translate(s ? -HM : HM, TM);
    hudSide(s, t, f, n, bw);
    comboText(s, t, teams[1 - s].cT > 0);
    G.restore();
  }
  clock();
  panel(VW / 2 - 15, 58 + TM, 30, 20, "#2a4ab0", 2.5);
  G.fillStyle = "#e8f6ff";
  G.fillRect(VW / 2 - 6, 62 + TM, 4, 12);
  G.fillRect(VW / 2 + 2, 62 + TM, 4, 12);
  reg(VW / 2 - 34, 44 + TM, 68, 48, () => {
    paused = true;
    pcur = 0;
  });
  drawShouts();
  if (msgT > 0) {
    bigCall(msg);
  }
  if (zoom) {
    const c = { ...zoom.f.c, glow: superGlow(zoom.f) }, s = zoom.f.side, k = clamp((46 - zoom.t) / 8, 0, 1) * clamp(zoom.t / 6, 0, 1);
    G.save();
    G.globalAlpha = k;
    const lean = 26, top = 84, bh = 162;
    G.save();
    G.beginPath(); G.moveTo(-9, top + lean); G.lineTo(VW + 9, top - lean); G.lineTo(VW + 9, top + bh - lean); G.lineTo(-9, top + bh + lean); G.closePath();
    G.fillStyle = shade2(c.glow, -.82); G.fill(); G.strokeStyle = c.glow; G.lineWidth = 5; G.stroke(); G.clip();
    G.fillStyle = c.glow;
    for (let i = 0; i < 26; i++) { G.globalAlpha = k * (.15 + i % 4 * .14); G.fillRect(((i * 97 + T * (s ? -34 : 34)) % (VW + 320) + VW + 320) % (VW + 320) - 180, top - 24 + i * 8, 180, 2 + i % 3 * 2); }
    G.globalAlpha = k;
    const px = s ? VW - HM - 104 + (1 - k) * 90 : HM + 104 - (1 - k) * 90;
    bloom(G, px, top + 74, 150, c.glow, k);
    G.translate(px, top + 78 + 124 * c.s * 2.1); G.scale(s ? -2.1 : 2.1, 2.1);
    burning(G, c, P.cast, { real: { side: 0, st: "atk", dir: 1 } }, () => figure2(G, c, P.cast, T, { rim: c.glow }));
    G.restore();
    tx2(c.su.n, s ? VW - HM - 206 : HM + 206, 178, Math.min(34, (VW - HM - 226) / (c.su.n.length * 0.78)), "#fff1d0", s ? "right" : "left", 4);
    G.restore();
  }
  if (noteT > 0) sm(note, VW / 2, 318, 15, "#4fe0c8", "center");
}
function moves2() {
  box2(14, 14, VW - 28, VH - 28, "#0d2a4c", 3);
  G.strokeStyle = "#8fdcf4"; G.lineWidth = 2; G.strokeRect(18, 18, VW - 36, VH - 36);
  const n = VW < 500, c = n ? [26, 172] : [34 + HM, 200 + HM];
  // In a fight with your own fighter: that fighter's buttons, not the general list
  const own = scene == "fight" && A(0).c.custom;
  tx2(own ? A(0).c.n + "'s buttons" : "How to fight", VW / 2, 44, 22, "#ffd84a", "center", 3, "head", VW - 60);
  if (own) {
    const rows = buttonList(own), cols = n ? 1 : 2, per = Math.ceil(rows.length / cols), w = (VW - 68 - 2 * HM) / cols, step = Math.min(30, (VH - 100) / per);
    rows.forEach(([b, what], i) => {
      const x = 34 + HM + (i / per | 0) * w, y = 74 + i % per * step;
      sm(padWords(b), x, y, 13, "#ffe04a", "left", w * .48); sm(what, x + w * .5, y, 13, what.startsWith("Also ") ? "#7a9ac0" : "#fff1d0", "left", w * .48);
    });
    return reg(0, 0, VW, VH, () => { showMoves = false; S.move(); });
  }
  const q = [["Light, Light, Heavy", "Basic combo. Keep tapping as hits land"], ["Down + Heavy", "Launcher. Press Up to chase into the air"], ["Special", "Each fighter’s ranged move"], ["Down or Forward + Special", "Second special move"], ["Super", "Uses 1 bar of meter"], ["Tag", "Swap partner. The benched one heals"], ["Light + Heavy together", "Throw. Beats blocking"], ["Hold away or Block key", "Block"]];
  q.forEach((r, i) => {
    const y = 70 + i * (n ? 32 : 22);
    sm(r[0], c[0], y, 14, "#ffe04a", "left", n ? VW - 52 : 196);
    sm(r[1], n ? c[0] : c[1] + 36, n ? y + 14 : y, 14, "#fff1d0", "left", n ? VW - 52 : VW - 280 - 2 * HM);
  });
  if (!n) {
    sm(padLine(), c[0], 264, 14, "#4fe0c8", "left", VW - 68 - 2 * HM);
    sm("Keyboard 1: WASD, F light, G heavy, H special, T super, R tag, V block, B throw", c[0], 286, 14, "#4fe0c8", "left", VW - 68 - 2 * HM);
    sm("Keyboard 2: arrows, J light, K heavy, L special, I super, U tag, M block, O throw", c[0], 308, 14, "#4fe0c8", "left", VW - 68 - 2 * HM);
  } else sm(padLine(), 26, 334, 13, "#4fe0c8", "left", VW - 52);
  reg(0, 0, VW, VH, () => {
    showMoves = false;
    S.move();
  });
}
function go2(m) {
  S.ok();
  if (m == "d") {
    diff = (diff + 1) % 3;
    save();
    return;
  }
  if (m == "s") {
    mute = !mute;
    save();
    return;
  }
  if (m == "m") {
    showMoves = true;
    return;
  }
  if (m == "k") return openPad();
  if (m == "e") return Ed.open();
  if (m == "c") {
    const q = sv.tour;
    match.size = q.me.length;
    match.rounds = q.rounds || 1;
    mode = "arcade";
    tour = { i: q.i, op: q.op };
    pick = [q.me, q.op[q.i]];
    mapPick = q.map ?? -1;
    stI = mapFor();
    scene = "vs";
    T = 0;
    return;
  }
  mode = m;
  tour = null;
  preset = null;
  openSetup();
}
function openSetup() {
  scene = "setup";
  cur = setupRows().length - 2;
  T = 0;
}
// Rows of the match setup screen: [label, value text, change(step)]
function setupRows() {
  const turn = (list, key) => (d) => { match[key] = list[(list.indexOf(match[key]) + d + list.length) % list.length]; save(); S.move(); };
  const rows = [["Fighters", ["1v1, no tags", "1v1, one tag", "1v1, two tags"][match.size - 1], turn(SIZES, "size")]];
  if (mode != "train") rows.push(["Rounds", match.rounds == 1 ? "One round" : "Best of " + match.rounds, turn(ROUNDS, "rounds")]);
  if (mode != "vs") rows.push(["Rival", match.rival == "choose" ? "I choose (1 match)" : mode == "arcade" ? "Random (3-match tour)" : "Random", turn(["random", "choose"], "rival")]);
  rows.push(["Choose fighters", "", toSelect], ["Back", "", () => { scene = "menu"; cur = 0; kz = Math.min(kz, 1); S.move(); }]);
  return rows;
}
// Does player one also pick the other team?
const picksRival = () => mode != "vs" && match.rival == "choose";
function toSelect() {
  pick = [preset != null && CH[preset] ? [preset] : [], []];
  cs = [preset != null && CH[preset] ? preset : Math.min(cs[0], CH.length - 1), 4];
  if (pick[0].length && pick[0].length < match.size) cs[0] = 0;
  while (pick[0].length < match.size && pick[0].includes(cs[0])) cs[0] = (cs[0] + 1) % CH.length;
  onRnd[0] = onRnd[1] = false;
  for (const k in fitSel) delete fitSel[k];
  usedRnd = false;
  scene = "select";
  S.ok();
  T = 0;
}
function choose2(p, i) {
  if (pick[p].length >= match.size || pick[p].includes(i)) return;
  pick[p].push(i);
  // Move the cursor on to someone still free
  while (pick[p].length < match.size && pick[p].includes(cs[p])) cs[p] = (cs[p] + 1) % CH.length;
  S.ok();
  T = 0;
}
// ---------- Arcade cabinet interface ----------
const HFONT = '"Press Start 2P",monospace', BODY = '"Jersey 10",monospace';
const px5 = (v) => Math.round(v * 2) / 2;
const linG = (x0, y0, x1, y1, cs) => { const g = G.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
// Pixel lettering, always capitals, with a square-cornered outline
const tx2 = (s, x, y, z, c, al = "left", o = 3, font = "head", max) => {
  s = String(s).toUpperCase(); const head = font != "body"; let q = font == "comic" ? Math.max(8, z * .72) : head ? Math.max(8, Math.round(z * .72 / 4) * 4) : Math.round(z * 1.42);
  const set2 = () => { G.font = "400 " + q + "px " + (head ? HFONT : BODY); return G.measureText(s).width; };
  let w = set2(); while (max && w > max && q > (head ? 8 : 13)) { q -= head ? 4 : 1; w = set2(); }
  // Very long names are cut rather than squeezed until unreadable
  if (max && w > max * 1.5) { s = s.slice(0, 120); while (s.length > 3 && w > max * 1.2) { s = s.slice(0, -1); w = G.measureText(s + "..").width; } s += ".."; w = G.measureText(s).width; }
  if (max && w > max) w = max; G.textAlign = "left"; G.textBaseline = "alphabetic";
  const lx = px5(al == "center" ? x - w / 2 : al == "right" ? x - w : x), ly = px5(y), e = head ? Math.max(1, q / 8) * (o > 3 ? 1.5 : 1) : 1;
  const face = G.font; later((g) => { g.font = face; g.textAlign = "left"; g.textBaseline = "alphabetic";
  if (o) { g.fillStyle = OUT; for (const [a, b] of [[-e, 0], [e, 0], [0, -e], [0, e], [-e, -e], [e, -e], [-e, e], [e, e], [e, e * 2], [0, e * 2]]) g.fillText(s, lx + a, ly + b, max); }
  g.fillStyle = c; g.fillText(s, lx, ly, max); });
};
const bands = (y0, y1, cs) => linG(0, y0, 0, y1, cs);
const plate = (x, y, w, h, sk) => { G.beginPath(); G.moveTo(x + sk, y); G.lineTo(x + w, y); G.lineTo(x + w - sk, y + h); G.lineTo(x, y + h); G.closePath(); };
// Rounded panel: ink edge, enamel gradient, bright rim
const panel = (x, y, w, h, c, o = 3) => {
  const r = Math.min(5, h / 4), rr = (e) => { G.beginPath(); G.roundRect ? G.roundRect(x - e, y - e, w + 2 * e, h + 2 * e, Math.max(0, r + e * .6)) : G.rect(x - e, y - e, w + 2 * e, h + 2 * e); };
  if (o) { rr(o); G.fillStyle = OUT; G.fill(); }
  rr(0); G.fillStyle = c[0] == "#" && c.length == 7 && h > 12 ? linG(0, y, 0, y + h, [shade2(c, .2), c, shade2(c, -.3)]) : c; G.fill();
};
const box2 = (x, y, w, h, c, o = 3) => panel(x, y, w, h, c, o);
// Slanted arcade button; the chosen one burns orange and catches the light
const item2 = (t, x, y, w, on, fn, h = 34) => {
  const l = x - w / 2, sk = Math.min(11, h * .3), z = Math.min(17, h * .5);
  G.save(); plate(l - 3, y - 3, w + 6, h + 7, sk); G.fillStyle = OUT; G.fill(); plate(l, y, w, h, sk); G.fillStyle = linG(0, y, 0, y + h, on ? ["#ffd84a", "#ff8a1f", "#e03a1a", "#8a1420"] : ["#4a8af0", "#2456c0", "#143a8c", "#0c1f5a"]); G.fill();
  G.save(); G.clip(); G.fillStyle = tile(); G.globalAlpha *= .5; G.fillRect(l, y + h * .5, w, h * .5); G.globalAlpha /= .5; G.fillStyle = "rgba(255,255,255,.28)"; plate(l + 2, y + 1.6, w - 4, h * .3, sk * .3); G.fill();
  if (on && !calm) { const q = (T * 5) % (w + 160) - 80; G.fillStyle = "rgba(255,255,255,.35)"; G.beginPath(); G.moveTo(l + q, y); G.lineTo(l + q + 22, y); G.lineTo(l + q + 6, y + h); G.lineTo(l + q - 16, y + h); G.fill(); } G.restore();
  plate(l, y, w, h, sk); G.strokeStyle = on ? "#fff0a0" : "#7ac0ff"; G.lineWidth = 1.5; G.stroke(); G.restore();
  tx2(t, x, y + h / 2 + z * .36, z, on ? "#fffbe0" : "#e4f2ff", "center", 2, "head", w - 2 * sk - 6); reg(l, y, w, h, fn);
};
// Printed dot texture
let tileP = null;
const tile = () => tileP || (tileP = (() => { const c = document.createElement("canvas"); c.width = c.height = 6; const g = c.getContext("2d"); g.fillStyle = "rgba(6,4,40,.5)"; for (const [x, y] of [[1.5, 1.5], [4.5, 4.5]]) { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); } return G.createPattern(c, "repeat"); })());
const shape = (p, c, edge, lw = 2) => { G.beginPath(); for (let i = 0; i < p.length; i += 2) G.lineTo(p[i], p[i + 1]); G.closePath(); G.fillStyle = c; G.fill(); if (edge) { G.lineJoin = "round"; G.strokeStyle = edge; G.lineWidth = lw; G.stroke(); } };
const CHROME = ["#ffffff", "#c8d8f0", "#6a7aa8", "#e8f2ff", "#8a9ac8"];
// A slanted gauge that drains toward the outside. All drawn for the left side; the right is mirrored.
const gauge = (x, y, w, h, v, red, fill, sk = h * .7) => {
  plate(x - 4, y - 4, w + 8, h + 8, sk + 1); G.fillStyle = OUT; G.fill(); plate(x - 2.4, y - 2.4, w + 4.8, h + 4.8, sk + .6); G.fillStyle = linG(0, y - 3, 0, y + h + 3, CHROME); G.fill(); plate(x, y, w, h, sk); G.fillStyle = linG(0, y, 0, y + h, ["#0a0626", "#241250"]); G.fill();
  G.save(); G.clip(); const end = x + w, r = w * clamp(red, 0, 1), q = w * clamp(v, 0, 1); G.fillStyle = linG(0, y, 0, y + h, ["#ff8a7a", "#e8201c", "#8a0a18"]); G.fillRect(end - r, y, r, h); G.fillStyle = fill; G.fillRect(end - q, y, q, h);
  G.fillStyle = "rgba(255,255,255,.5)"; G.fillRect(end - q, y + h * .1, q, h * .2); G.fillStyle = "rgba(40,0,40,.26)"; G.fillRect(end - q, y + h * .68, q, h * .32); if (q > 2 && q < w - 1) { G.fillStyle = "#ffffff"; G.fillRect(end - q, y, 1.6, h); } G.restore();
};
const facePlate = (id, x, y, s, out, flip) => {
  const p = [x, y + s * .16, x + s * .16, y, x + s, y, x + s, y + s * .84, x + s * .84, y + s, x, y + s]; G.save(); shape(p, OUT, OUT, 7); shape(p, OUT, "#ffffff", 4); G.strokeStyle = linG(x, y, x + s, y + s, ["#ffe88a", "#f0a02a", "#fff4b0", "#b8601a"]); G.lineWidth = 3; G.stroke(); G.clip(); { const q = Math.round(s * PX), im = port2(id, q, q), m = G.getTransform(); G.imageSmoothingEnabled = false; G.setTransform(Math.sign(m.a), 0, 0, 1, Math.round(m.a * x + m.e), Math.round(m.d * y + m.f)); G.drawImage(im, 0, 0); G.setTransform(m); } if (out) { G.fillStyle = "rgba(20,10,40,.72)"; G.fillRect(x, y, s, s); } G.restore();
};
const hudSide = (s, t, f, n, bw) => {
  const slim = VW < 500, ps = slim ? 40 : 50, x0 = ps + 13, W1 = bw - x0 + 6, low1 = f.hp / f.c.hp < .25, X = (x) => s ? VW - x : x, al = s ? "right" : "left";
  // Bars shake for a moment when hurt
  const j = f.st == "hit" && f.t < 8 && !calm ? Math.sin(f.t * 3) * 2 : 0;
  G.save(); if (s) { G.translate(VW, 0); G.scale(-1, 1); } G.translate(0, j);
  const pct = f.hp / f.c.hp, main = f.fl && T % 4 < 2 ? "#ffffff" : low1 ? linG(x0, 0, x0 + W1, 0, T % 16 < 8 ? ["#ff3a2a", "#ffb03a"] : ["#ff8a5a", "#ffe04a"]) : linG(x0, 0, x0 + W1, 0, ["#ffe22a", "#c8f02a", "#3ae04a", "#1ac87a"]);
  gauge(x0, 14, W1, 14, pct, f.red / f.c.hp, main);
  // Name strip
  const nw = Math.min(W1 * .78, 190); plate(x0 - 6, 32.5, nw, 14, 9); G.fillStyle = OUT; G.fill(); plate(x0 - 4, 33.5, nw - 5, 12, 8); G.fillStyle = linG(x0, 0, x0 + nw, 0, s ? ["#c81e5a", "#7a1a8a", "#2a0e5a"] : ["#1e6ad8", "#5a2ab8", "#2a0e5a"]); G.fill(); G.save(); G.clip(); G.fillStyle = "rgba(255,255,255,.22)"; for (let i = 0; i < 4; i++) { plate(x0 + nw - 58 + i * 12, 33, 7, 13, 5); G.fill(); } G.restore();
  facePlate(f.id, 7, 7, ps, false, false);
  // The rest of the team
  const rest = t.m.filter((q) => q != f); rest.forEach((q, i) => { const y = 51 + i * 15, z = 12.5, dead = q.hp <= 0; facePlate(q.id, x0 - 5, y, z, dead); gauge(x0 + 14, y + 4, W1 * .42, 5, q.hp / q.c.hp, q.red / q.c.hp, dead ? "#555" : linG(x0, 0, x0 + W1 * .4, 0, ["#ffb03a", "#ff6ac0", "#a05aff"]), 4); });
  G.restore();
  tx2(f.c.n, X(x0 + 5), 43.6 + j, 12, "#ffffff", al, 2, "head", nw - 34);
  rest.forEach((q, i) => sm(short(q.c.n, 16), X(x0 + 24 + W1 * .42), 60.5 + i * 15, 9, q.hp > 0 ? "#ffe0f4" : "#8a86a0", al, W1 * .5));
  // Lit lanterns for rounds won
  if (need > 1) for (let i = 0; i < need; i++) { const x = X(VW / 2 - HM - 42 - i * 14), y = 40, on = i < wins[s]; if (on) bloom(G, x, y, 13, "#ffb03a", .9); G.fillStyle = OUT; G.beginPath(); G.ellipse(x, y, 6, 7, 0, 0, TAU); G.fill(); G.fillStyle = on ? "#ffd84a" : "#3a2a5a"; G.beginPath(); G.ellipse(x, y, 4.4, 5.4, 0, 0, TAU); G.fill(); if (on) { G.fillStyle = "#ffffff"; G.fillRect(x - 2, y - 3, 1.8, 3); } }
  // Super gauge with its level gem
  const ful = t.mt >= 300, lv = t.mt / 100 | 0, mw = TL ? Math.min(150, W1 * .6) : VW * .29, my = TL ? 54 + rest.length * 15 : 336 - TM - BM, h = TL ? 8 : 11, m0 = TL ? x0 + 16 : 34, gx = m0 - 13, gy = my + h / 2, gr = TL ? 11 : 16;
  G.save(); if (s) { G.translate(VW, 0); G.scale(-1, 1); } gauge(m0, my, mw, h, 0, 0, "#000"); plate(m0, my, mw, h, h * .7); G.save(); G.clip(); const mm = mw * (ful ? 1 : t.mt % 100 / 100); if (lv && !ful) { G.fillStyle = linG(0, my, 0, my + h, ["#8a6aff", "#4a2ac8", "#241080"]); G.fillRect(m0, my, mw, h); } G.fillStyle = ful ? linG(m0 - (T * 3 % 80), 0, m0 + mw, 0, ["#ff3a8a", "#ffe04a", "#ff5a2a", "#ff3ac8", "#ffe04a"]) : linG(m0, 0, m0 + mw, 0, ["#1a6af0", "#3ad8ff", "#c8ffff"]); G.fillRect(m0, my, mm, h); G.fillStyle = "rgba(255,255,255,.45)"; G.fillRect(m0, my + h * .12, mm, h * .2); G.restore();
  if (lv) bloom(G, gx, gy, gr * 1.9, ful ? "#ff5a8a" : "#5a8aff", .5 + .2 * Math.sin(T * .12)); shape([gx, gy - gr, gx + gr * .9, gy - gr * .35, gx + gr * .9, gy + gr * .35, gx, gy + gr, gx - gr * .9, gy + gr * .35, gx - gr * .9, gy - gr * .35], linG(gx, gy - gr, gx, gy + gr, lv ? ful ? ["#ffe88a", "#ff4a7a", "#7a0a4a"] : ["#a8d8ff", "#3a5af0", "#160a6a"] : ["#6a6a8a", "#2a2a4a", "#12122a"]), OUT, 5); G.strokeStyle = linG(gx, gy - gr, gx, gy + gr, CHROME); G.lineWidth = 2.2; G.stroke(); G.restore();
  if (f.formCd > 0) { const hot = f.formNo > 0 && T % 10 < 5; tx2("Form " + Math.ceil(f.formCd / 60), ...(TL || VW - 2 * (m0 + mw) > 170 ? [X(m0 + mw + (TL ? 6 : 10)), my + h - (TL ? 0 : 1)] : [X(m0 + 8), my - 5]), TL ? 9 : 11, hot ? "#ff6a5a" : "#ffe04a", al, 2); }
  tx2(ful ? "Max" : String(lv), X(gx), gy + gr * (ful ? .3 : .42), ful ? gr * .82 : gr * 1.2, lv ? "#ffffff" : "#b8b8d8", "center", 2);
};
// The match clock hangs in a gold lantern
const clock = () => {
  G.save(); G.translate(VW / 2, TM); const hurry = mode != "train" && timer < 11; bloom(G, 0, 27, 46, hurry ? "#ff3a2a" : "#ffb03a", .5 + (hurry ? .3 * Math.sin(T * .3) : 0));
  const gold = linG(0, 0, 0, 54, ["#fff4b0", "#f0b03a", "#a85a14", "#ffd86a", "#8a3a10"]), body = [-19, 6, 19, 6, 31, 18, 31, 36, 19, 48, -19, 48, -31, 36, -31, 18];
  shape([-10, -2, 10, -2, 13, 7, -13, 7], gold, OUT, 2); shape([-12, 47, 12, 47, 8, 54, -8, 54], gold, OUT, 2); shape(body, OUT, OUT, 9); shape(body, gold, OUT, 1.6); shape(body.map((v, i) => i % 2 ? 27 + (v - 27) * .8 : v * .84), linG(0, 10, 0, 46, hurry ? ["#5a0a1a", "#c81e2a", "#5a0a1a"] : ["#1c0a3a", "#4a1a7a", "#1c0a3a"]), OUT, 2); G.save(); G.clip(); G.fillStyle = tile(); G.fillRect(-32, 28, 64, 22); G.fillStyle = "rgba(255,255,255,.16)"; G.beginPath(); G.ellipse(0, 10, 28, 12, 0, 0, TAU); G.fill(); G.restore(); G.restore();
  if (mode == "train") return tx2("Train", VW / 2 - 1, 32 + TM, 15, "#ffe04a", "center", 2);
  const k = hurry && T % 60 < 8 ? 1.16 : 1; tx2(String(Math.max(0, timer)).padStart(2, "0"), VW / 2 - 1, 37.5 + TM, 29 * k, hurry ? "#ff6a4a" : "#ff5ab0", "center", 3);
};
// Combo counter: slams in on every hit, then names the streak
const CHEER = [[3, "Nice!", "#5affc8"], [6, "Fierce!", "#ffe04a"], [10, "Savage!", "#ff8a2a"], [15, "Unreal!", "#ff4a8a"], [22, "Legendary!", "#c86aff"]];
const comboPop = [{ n: 0, t: 0, show: 0, d: 0 }, { n: 0, t: 0, show: 0, d: 0 }];
const comboText = (s, t, hot) => {
  const c = comboPop[s]; if (hot && t.combo > 1) { if (c.n != t.combo) { c.n = t.combo; c.t = 0; } c.show = 34; c.d = t.cD; } else if (c.show) c.show--; if (!c.show) { c.n = 0; return; } if (!paused) c.t++;
  const x = s ? VW - 18 : 18, k = c.t < 7 ? 1 + (7 - c.t) * .09 : 1, a = Math.min(1, c.show / 10), y = 128, z = 40 * k, cheer = CHEER.filter((q) => c.n >= q[0]).pop();
  G.save(); G.globalAlpha *= a; G.translate(x, y); G.rotate(s ? .06 : -.06); const al = s ? "right" : "left", col = cheer ? cheer[2] : "#ffe04a";
  G.save(); G.scale(s ? -1 : 1, 1); G.globalAlpha *= .85; pg(G, [-18, -34, 128 * k, -40, 104 * k, 18, -18, 22], "#1a0a3a", 0); pg(G, [-18, -34, 128 * k, -40, 124 * k, -31, -18, -26], col, 0); G.restore();
  tx2(String(c.n), s ? -74 : 0, 8, z, col, al, 4, "comic"); tx2("hits", s ? 0 : 10 + z * .72 * String(c.n).length, 6, 21, "#ffffff", al, 3, "comic"); if (cheer) tx2(cheer[1], 0, 30, 17, cheer[2], al, 3, "comic"); sm(c.d + " damage", 0, cheer ? 43 : 31, 11, "#fff1d0", al); G.restore();
};
// Big fight calls: punch in, hold, and burst out
let callKey = "", callAt = 0;
const bigCall = (s) => {
  if (callKey != s) { callKey = s; callAt = T; } const t = T - callAt, k = t < 8 ? 2.4 - t / 8 * 1.45 : t < 13 ? .95 + (t - 8) * .01 : 1, z = Math.min(s.length > 14 ? 34 : 62, VW / (s.length * .56)) * k, a = Math.min(1, t / 4);
  G.save(); G.globalAlpha *= a; G.translate(VW / 2, 176); G.rotate(-.045); const w = VW * .7 * Math.min(1, t / 6); G.save(); G.globalAlpha *= .8; pg(G, [-w, -z * .52, w, -z * .72, w * .9, z * .42, -w, z * .56], "#14082e", 0); pg(G, [-w, -z * .52, w, -z * .72, w, -z * .66, -w, -z * .45], "#ff8a1f", 0); pg(G, [-w, z * .5, w * .9, z * .36, w * .9, z * .42, -w, z * .57], "#ffe04a", 0); G.restore(); tx2(s, 0, z * .3, z, /ko|k\.o|lose|defeat/i.test(s) ? "#ff4a3a" : "#ffd83a", "center", 6, "comic", VW - 24); G.restore();
};
// Short comic shouts that pop up over the action
const shouts = [];
const shout = (s, x, y, c = "#ffe04a", z = 24) => { if (shouts.length > 5) shouts.shift(); shouts.push({ s, x, y, c, z, t: 0, a: (R() - .5) * .3 }); };
const drawShouts = () => { for (const p of shouts) { if (!paused) p.t++; const k = p.t < 6 ? 1.7 - p.t * .12 : 1, x = clamp(p.x - cam, 40, VW - 40), y = clamp(p.y + FL + camY - p.t * .5, 90, 300); G.save(); G.globalAlpha *= clamp((40 - p.t) / 10, 0, 1); G.translate(x, y); G.rotate(p.a); G.scale(k, k); const n = 11, pts = []; const w = p.z * .38 * p.s.length + 14; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? .78 : 1.12 + (i % 4 ? .1 : 0); pts.push(Math.cos(a) * w * r, -p.z * .3 + Math.sin(a) * p.z * r); } pg(G, pts.map((v) => v * 1.08), OUT, 0); pg(G, pts, "#ffffff", 0); tx2(p.s, 0, 0, p.z, p.c, "center", 3, "comic"); G.restore(); } while (shouts.length && shouts[0].t > 40) shouts.shift(); };
// Screens change behind a diagonal ink wipe
let wipeT = 0, wipeS = "title";
const wipe = () => { if (scene != wipeS) { if (!(["title", "menu", "setup", "select"].includes(scene) && ["title", "menu", "setup", "select"].includes(wipeS))) wipeT = 20; wipeS = scene; } if (wipeT <= 0 || calm) return; wipeT--; const k = ease(1 - wipeT / 20), n = 7; G.save(); for (let i = 0; i < n; i++) { const y = i * VH / n, h = VH / n + 1, x = (VW + 260) * clamp(k * 1.5 - i * .07, 0, 1) - 60; G.fillStyle = i % 2 ? "#ff8a1f" : "#14082e"; plate(x, y, VW + 320, h, 24); G.fill(); G.fillStyle = "#ffe04a"; plate(x - 8, y, 10, h, 5); G.fill(); } G.restore(); };
// Logo built from real pixels
const logoC = {};
const pixelLogo = (s, x, y, z, al = "center") => {
  s = s.toUpperCase(); const k = Math.max(1, Math.round(z / 19 * 2) / 2), w = s.length * 16 + 14, h = 32; let c = logoC[s];
  if (!c) {
    c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), m = document.createElement("canvas"); m.width = w; m.height = h; const q = m.getContext("2d"); q.font = "16px " + HFONT; q.fillText(s, 5, 22);
    const inkd = (col) => { const v = document.createElement("canvas"); v.width = w; v.height = h; const u = v.getContext("2d"); u.drawImage(m, 0, 0); u.globalCompositeOperation = "source-in"; u.fillStyle = col; u.fillRect(0, 0, w, h); return v; };
    const D1 = inkd("#1a0610"), E = inkd("#8a1420"), R1 = inkd("#ff5a1f"); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 7; b++) if (Math.abs(a) + Math.abs(b) < 8) g.drawImage(D1, a, b); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) g.drawImage(R1, a, b); for (let b = 5; b > 0; b--) g.drawImage(E, 0, b);
    q.globalCompositeOperation = "source-in"; ["#fffbe0", "#fff2a0", "#ffe04a", "#ffc02a", "#ff961f", "#f86a1a", "#e8431f", "#c4242a"].forEach((v, i) => 0); const r = q.createLinearGradient(0, 6, 0, 22); ["#fffbe0", "#fff2a0", "#ffe04a", "#ffc02a", "#ff961f", "#f86a1a", "#e8431f", "#c4242a"].forEach((v, i) => { r.addColorStop(i / 8, v); r.addColorStop((i + .99) / 8, v); }); q.fillStyle = r; q.fillRect(0, 0, w, h); g.drawImage(m, 0, 0); if (document.fonts.check("16px " + HFONT)) logoC[s] = c;
  }
  G.save(); const W1 = w * k, X0 = px5(al == "center" ? x - W1 / 2 : x - 5 * k), Y0 = px5(y - 22 * k); later((g) => { g.imageSmoothingEnabled = false; g.drawImage(c, X0, Y0, W1, h * k); }); void ( 0); G.restore();
};
