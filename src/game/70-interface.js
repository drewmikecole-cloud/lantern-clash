// Pixel lettering, buttons, health bars, timer and logo.
function pauseIn2() {
  const n = 5;
  if (padOpen) return;
  if (showMoves) {
    if (ed[0].ok || ed[0].bk || ed[1].ok) {
      showMoves = false;
      S.move();
    }
    return;
  }
  const y = ed[0].y || ed[1].y;
  if (y) {
    pcur = (pcur + y + n) % n;
    S.move();
  }
  if (ed[0].ok || ed[1].ok) [() => paused = false, () => showMoves = true, openPad, nextGfx, quit2][pcur]();
}
const nextGfx = () => { gfx = { auto: "high", high: "low", low: "auto" }[gfx]; slow = false; cost = slowFor = 0; save(); S.move(); };
function quit2() {
  paused = false;
  tour = null;
  scene = "menu";
  cur = 0;
  S.ok();
}
function blit2() {
  G.imageSmoothingEnabled = false;
  G.drawImage(wb, 0, 0, wb.width / PX, wb.height / PX);
}
function hud2() {
  const bw = VW / 2 - 34 - HM;
  for (const s of [0, 1]) {
    const t = teams[s], f = A(s), n = nextUp(t) || (t.m.length > 1 ? t.m[(t.a + 1) % t.m.length] : null), X = (x, w3) => s ? VW - x - w3 : x;
    G.save();
    G.translate(s ? -HM : HM, TM);
    hudSide(s, t, f, n, bw);
    if (t.combo > 1 && teams[1 - s].cT > 0) {
      const x = s ? VW - 14 : 14, al = s ? "right" : "left";
      tx2(t.combo + " hits", x, 112, 27, "#ffe04a", al, 4);
      sm(t.cD + " damage", x, 131, 15, "#fff1d0", al);
    }
    G.restore();
  }
  clock();
  panel(VW / 2 - 15, 57 + TM, 30, 22, "#1b4f86", 3);
  G.fillStyle = "#5aa4d8";
  G.fillRect(VW / 2 - 15, 57 + TM, 30, 2);
  G.fillStyle = "#e8f6ff";
  G.fillRect(VW / 2 - 6, 62 + TM, 4, 12);
  G.fillRect(VW / 2 + 2, 62 + TM, 4, 12);
  reg(VW / 2 - 34, 44 + TM, 68, 48, () => {
    paused = true;
    pcur = 0;
  });
  if (msgT > 0) {
    const z = Math.min(msg.length > 14 ? 26 : 46, VW / (msg.length * 0.82));
    tx2(msg, VW / 2, 172, z, "#fff1d0", "center", 6);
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
    figure2(G, c, P.cast, T, { rim: c.glow });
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
// Pixel lettering, always capitals, with a square-cornered outline
const tx2 = (s, x, y, z, c, al = "left", o = 3, font = "head", max) => {
  s = String(s).toUpperCase(); const head = font == "head"; let q = head ? Math.max(8, Math.round(z * .72 / 4) * 4) : Math.round(z * 1.42);
  const set2 = () => { G.font = "400 " + q + "px " + (head ? HFONT : BODY); return G.measureText(s).width; };
  let w = set2(); while (max && w > max && q > (head ? 8 : 13)) { q -= head ? 4 : 1; w = set2(); }
  // Very long names are cut rather than squeezed until unreadable
  if (max && w > max * 1.5) { s = s.slice(0, 120); while (s.length > 3 && w > max * 1.2) { s = s.slice(0, -1); w = G.measureText(s + "..").width; } s += ".."; w = G.measureText(s).width; }
  if (max && w > max) w = max; G.textAlign = "left"; G.textBaseline = "alphabetic";
  const lx = px5(al == "center" ? x - w / 2 : al == "right" ? x - w : x), ly = px5(y), e = head ? Math.max(1, q / 8) * (o > 3 ? 1.5 : 1) : 1;
  if (o) { G.fillStyle = OUT; for (const [a, b] of [[-e, 0], [e, 0], [0, -e], [0, e], [-e, -e], [e, -e], [-e, e], [e, e], [e, e * 2], [0, e * 2]]) G.fillText(s, lx + a, ly + b, max); }
  G.fillStyle = c; G.fillText(s, lx, ly, max);
};
const bands = (y0, y1, cs) => { const g = G.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => { g.addColorStop(i / cs.length, c); g.addColorStop(Math.min(1, (i + .999) / cs.length), c); }); return g; };
// Notched panel with a light top edge and dark bottom edge
const panel = (x, y, w, h, c, o = 3) => {
  x = px5(x); y = px5(y); w = px5(w); h = px5(h); const n = Math.min(3, h / 4);
  if (o) { G.fillStyle = OUT; G.fillRect(x - o + n, y - o, w + 2 * o - 2 * n, h + 2 * o); G.fillRect(x - o, y - o + n, w + 2 * o, h + 2 * o - 2 * n); }
  G.fillStyle = c; G.fillRect(x + (o ? 0 : 0), y, w, h);
};
const box2 = (x, y, w, h, c, o = 3) => panel(x, y, w, h, c, o);
const item2 = (t, x, y, w, on, fn, h = 34) => {
  const c = on ? "#f0602a" : "#1b4f86", l = x - w / 2; panel(l, y, w, h, c, 3);
  G.fillStyle = on ? "#ffc06a" : "#5aa4d8"; G.fillRect(l, y, w, 2); G.fillRect(l, y, 2, h); G.fillStyle = on ? "#8f2412" : "#0c2748"; G.fillRect(l, y + h - 3, w, 3); G.fillRect(l + w - 2, y, 2, h);
  if (!on) { G.fillStyle = tile(); G.globalAlpha *= .35; G.fillRect(l + 2, y + 2, w - 4, h - 5); G.globalAlpha /= .35; }
  tx2(t, x, y + h / 2 + 5, 16, on ? "#fff6d0" : "#d6f0ff", "center", 2, "head", w - 12); reg(l, y, w, h, fn);
};
let tileP = null;
const tile = () => tileP || (tileP = (() => { const c = document.createElement("canvas"); c.width = c.height = 48; const g = c.getContext("2d"); let sd = 91; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { g.fillStyle = ["#1d5f94", "#2874a8", "#174f80", "#3a90c0", "#123f6a"][rn() * rn() * 5 | 0]; g.fillRect(x * 2, y * 2, 2, 2); } return G.createPattern(c, "repeat"); })());
const shape = (p, c, edge, lw = 2) => { G.beginPath(); for (let i = 0; i < p.length; i += 2) G.lineTo(p[i], p[i + 1]); G.closePath(); G.fillStyle = c; G.fill(); if (edge) { G.lineJoin = "miter"; G.strokeStyle = edge; G.lineWidth = lw; G.stroke(); } };
const hudSide = (s, t, f, n, bw) => {
  const x0 = 58, W1 = bw - x0 + 6, end = x0 + W1, low = f.hp / f.c.hp < .25;
  G.save(); if (s) { G.translate(VW, 0); G.scale(-1, 1); }
  // Tiled backing with slanted ribs
  shape([3, 5, 66, 5, 96, 35, 96, 57, 3, 57], OUT); shape([5, 7, 65, 7, 93, 35, 93, 55, 5, 55], tile(), "#8fdcf4", 1.5);
  for (let i = 0; i < 3; i++) shape([102 + i * 13, 24, 108 + i * 13, 24, 120 + i * 13, 48, 114 + i * 13, 48], tile(), OUT, 2);
  G.imageSmoothingEnabled = false; G.drawImage(port2(f.id, 92, 92), 7, 9, 46, 44); G.imageSmoothingEnabled = true; G.strokeStyle = "#8fdcf4"; G.lineWidth = 1.5; G.strokeRect(7, 9, 46, 44);
  // Health empties toward the timer
  const bar = (y, h, hp, red, full, edge, cs) => {
    G.fillStyle = OUT; G.fillRect(x0 - 3, y - 3, W1 + 6, h + 6); G.fillStyle = edge; G.fillRect(x0 - 2, y - 2, W1 + 4, h + 4); G.fillStyle = "#13294a"; G.fillRect(x0, y, W1, h); G.globalAlpha = .4; G.fillStyle = tile(); G.fillRect(x0, y, W1, h); G.globalAlpha = 1;
    const r = px5(W1 * clamp(red / full, 0, 1)), v = px5(W1 * clamp(hp / full, 0, 1)); G.fillStyle = "#e02c22"; G.fillRect(end - r, y, r, h); G.fillStyle = bands(y, y + h, cs); G.fillRect(end - v, y, v, h);
  };
  if (n) bar(17, 7, n.hp, n.red, n.c.hp, "#3a2a10", n.hp > 0 ? ["#d0aa44", "#a8862c", "#866a20"] : ["#555", "#444"]);
  bar(30, 13, f.hp, f.red, f.c.hp, "#f4f6ff", f.fl ? ["#ffffff"] : low && T % 20 < 10 ? ["#ffb08a", "#ff5a2a", "#c83412"] : ["#fffcb0", "#fff04a", "#f4d82a", "#d8a818"]);
  G.restore();
  const tx = s ? VW - x0 - 5 : x0 + 5, al = s ? "right" : "left";
  if (n) tx2(short(n.c.n) + (t.m.length > 2 ? "  +" + (t.m.filter((q) => q != f && q != n && q.hp > 0).length) : ""), tx, 15, 9, n.hp > 0 ? "#62b888" : "#7a7f88", al, 2, "head", W1 - 12);
  // One marker per round needed; filled ones are won
  if (need > 1) for (let i = 0; i < need; i++) { const x = s ? VW - x0 - 8 - i * 12 : x0 + 2 + i * 12; G.fillStyle = OUT; G.fillRect(x - 1, 63, 10, 10); G.fillStyle = i < wins[s] ? "#ffe04a" : "#3a5378"; G.fillRect(x + 1, 65, 6, 6); } tx2(f.c.n, tx, 54, 16, "#7dff5a", al, 3, "head", W1 - 12);
  // Super meter
  const mw = TL ? W1 * .6 : VW * .3, my = TL ? 61 : 335 - TM - BM, m0 = TL ? x0 : 12, h = TL ? 7 : 11, ful = t.mt >= 300, mm = px5(mw * (ful ? 1 : t.mt % 100 / 100)), X = (x, w) => s ? VW - x - w : x;
  G.fillStyle = OUT; G.fillRect(X(m0, mw) - 3, my - 3, mw + 6, h + 6); G.fillStyle = "#9fc4e8"; G.fillRect(X(m0, mw) - 1.5, my - 1.5, mw + 3, h + 3); G.fillStyle = "#101c3a"; G.fillRect(X(m0, mw), my, mw, h);
  G.fillStyle = ful && T % 12 < 6 ? "#ffffff" : bands(my, my + h, ful ? ["#ffc0e0", "#ff5fa8", "#c42a78"] : ["#b8fff0", "#3ad8d0", "#1a8aa8"]); G.fillRect(X(m0, mm), my, mm, h); G.fillStyle = "#101c3a66"; for (let i = 6; i < mw; i += 6) G.fillRect(X(m0 + i, 1), my, 1, h);
  tx2(String(t.mt / 100 | 0), s ? VW - m0 - 7 - mw : m0 + 7 + mw, my + h + (TL ? 1 : 2), 20, t.mt >= 100 ? "#ffe04a" : "#8fb0c8", s ? "right" : "left", 3);
};
const clock = () => {
  G.save(); G.translate(px5(VW / 2), TM);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) shape([d * (30 + i * 9), 4, d * (36 + i * 9), 4, d * (46 + i * 9), 13, d * (40 + i * 9), 13], tile(), OUT, 1.5);
  const p = [-20, 2, 20, 2, 32, 14, 32, 34, 20, 47, -20, 47, -32, 34, -32, 14]; shape(p, OUT, OUT, 5); shape(p, tile(), "#8fdcf4", 2); shape(p.map((v) => v * .8 + 0).map((v, i) => i % 2 ? v + 5 : v), "#0d2a4c", "#123f6a", 2); G.restore();
  if (mode == "train") return tx2("Train", VW / 2, 30 + TM, 11, "#ffe9a0", "center", 2);
  const s = String(Math.max(0, timer)).padStart(2, "0"), y = 37 + TM, x = px5(VW / 2 - 23.5); G.font = "400 24px " + HFONT; G.textAlign = "left"; G.fillStyle = OUT; for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [3, 3], [-3, 3], [-3, -3], [3, -3]]) G.fillText(s, x + a, y + b);
  G.fillStyle = timer < 11 ? bands(y - 24, y, ["#fff", "#ffb08a", "#ff5a2a", "#d02a1a"]) : bands(y - 24, y, ["#ffffff", "#ffe0f0", "#ffb0d8", "#f07ab8", "#d85a9c"]); G.fillText(s, x, y);
};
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
  G.save(); G.imageSmoothingEnabled = false; const W1 = w * k; G.drawImage(c, px5(al == "center" ? x - W1 / 2 : x - 5 * k), px5(y - 22 * k), W1, h * k); G.restore();
};
