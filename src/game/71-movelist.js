// The move list in the pause menu. Every move is really performed, in a small practice match that runs on the game's own rules
// while the real one waits: state is swapped out, one step is played and drawn, and everything is put back.
const swapIn = (s) => {
  const o = { teams, pr, fx, ghosts, cam, camY, shake, stop, timer, tk, phase, pt, msg, msgT, zoom, fin, flash, dimK, mode, paused, mute, T, winner, tour, sl: slamF.t, magic: [...magic], sm: [...summons], b: [buf[0], buf[1]], i: [I[0], I[1]], e: [ed[0], ed[1]], sh: [...shouts], cp: comboPop.map((c) => ({ ...c })) };
  ({ teams, pr, fx, ghosts, cam, camY, shake, stop, timer, tk, phase, pt, msg, msgT, zoom, fin, flash, dimK, mode, paused, mute, T, winner, tour } = s); slamF.t = s.sl; magic.length = 0; magic.push(...s.magic); [summons[0], summons[1]] = s.sm; [buf[0], buf[1]] = s.b; [I[0], I[1]] = s.i; [ed[0], ed[1]] = s.e; shouts.length = 0; shouts.push(...s.sh); comboPop.forEach((c, i) => Object.assign(c, s.cp[i])); return o;
};
const ML = { cur: 0, top: 0, k: 0, rest: 0, box: null, dmg: 0, best: 0, last: 0, gap: 0, tries: 0, who: "", rows: [], loop: 0 };
const press = (k, at, b) => { if ([].concat(at).includes(k)) buf[0][b] = 4; };
const DIRS8 = [[-1, 0], [1, 0], [0, -1], [1, -1], [-1, -1]];
const moveRows = (f) => {
  const c = f.c, d = c.custom, hold = (k, x, y, a = 1, b = 8) => { if (k >= a && k <= b) { I[0].x = x; I[0].y = y; } }, out = [], add = (b, n, t, play, near, cd = 0) => out.push({ b, n, t, play, near, cd }), bl = d && buttonList(d), W2 = d && WEAPONS[d.wp];
  add("Light, Light, Light", d ? bl[0][1] : "Quick combo", d && d.wp != "none" ? "Tap as each hit lands. The third ends in a finisher." : "Tap as each hit lands. Follow with Heavy or a Special.", (k) => press(k, [3, 15, 27, 36], "l"), W2 && W2[5] ? 170 : 66);
  add("Heavy", d ? bl[1][1] : "Heavy attack", "Slower and stronger. Hold forward for a longer step.", (k) => press(k, 3, "h"), d && (WEAPONS[heavyWp(d)] || [])[5] ? 190 : 76);
  add("Down + Heavy", "Launcher", "Knocks them up. Press Up straight after to follow.", (k) => { hold(k, 0, 1, 1, 6); press(k, 3, "h"); }, 66);
  add("Jump, then Heavy", "Air smash", "Hits someone in the air down into the floor.", (k) => { hold(k, 1, -1, 1, 5); press(k, 26, "h"); }, 120);
  if (d) { const s = slotsOf(d), DR = [[0, 0], [1, 0], [0, 1], [-1, 0]]; s.forEach((id, i) => { const q = ABILITIES[id]; if (!q) return; const sp = q.spell && SPELLS[q.spell], [x, y] = DR[i % 4]; add(SLOT[i], q.n, q.t || "", i < 4 ? (k) => { hold(k, x, y, 2, 7); press(k, 3, "s"); } : (k) => { hold(k, 0, -1, 1, 4); hold(k, x, y, 14, 20); press(k, 15, "s"); }, 0, sp && sp.cd || 0); }); }
  else { add("Special", c.sp.n, "Your first special move.", (k) => press(k, 3, "s"), 0); add("Down + Special", c.sp2.n, "Your second special move. Forward works too.", (k) => { hold(k, 0, 1, 2, 7); press(k, 3, "s"); }, 0); }
  add("Super", c.su.n, "Costs one bar of meter. Meter fills as you fight.", (k) => press(k, 3, "u"), 170);
  add("Light + Heavy", "Throw", "Beats blocking. Get close first.", (k) => press(k, 3, "th"), 44);
  add("Dodge", "Dodge", "Hold a way and press Dodge: back, forward, up or diagonal. Forward goes through them. You can't be hit at the start.", (k) => { const q = DIRS8[ML.loop % 5]; hold(k, q[0], q[1], 2, 5); press(k, 3, "d"); if (k == 1) start2(A(1), M.H); }, 78);
  add("Hold away", "Block and parry", "Cuts damage. Start blocking just as a hit lands to parry it.", (k) => { hold(k, -A(0).dir, 0, 1, 60); if (k == 8 || k == 34) start2(A(1), M.H); }, 70);
  if (d && dashOf(f)) add("Double-tap a side", DASHES[dashOf(f)][0], DASHES[dashOf(f)][1], (k) => { if (k == 3) dashMove(A(0), 1); }, 200);
  return out;
};
const freshBox = (me, them) => {
  const row = ML.rows[ML.cur], near = row.near || [170, 90, 280][ML.tries % 3], f = mkF(me, 0), o = mkF(them, 1); f.x = SW / 2 - near / 2 - 20; o.x = f.x + near; ML.k = ML.rest = ML.dmg = 0; ML.last = o.hp; ML.loop++;
  const t = (m) => ({ m: [m], a: 0, mt: 300, cd: 0, combo: 0, cT: 0, cD: 0, ai: { x: 0, y: 0, t: 0 } }); ML.box = { teams: [t(f), t(o)], pr: [], fx: [], ghosts: [], cam: clamp(SW / 2 - VW / 2, 0, SW - VW), camY: 0, shake: 0, stop: 0, timer: 99, tk: 0, phase: "go", pt: 99, msg: "", msgT: 0, zoom: null, fin: null, flash: 0, dimK: 0, mode: "train", paused: false, mute: true, T: ML.box ? ML.box.T : 0, winner: 0, tour: null, sl: 0, magic: [], sm: [null, null], b: [{}, {}], i: [mk(), mk()], e: [mk(), mk()], sh: [], cp: comboPop.map((c) => ({ ...c, n: 0, show: 0 })) };
};
const pickMove = (i) => { ML.cur = (i + ML.rows.length) % ML.rows.length; ML.box = null; ML.best = ML.tries = 0; S.move(); };
const openMoves = () => { showMoves = true; ML.who = ""; };
const closeMoves = () => { showMoves = false; ML.box = null; ML.who = ""; S.move(); };
const wrapT = (s, x, y, z, c, w, max = 3) => { const per = Math.max(12, Math.floor(w / (z * .56))), L2 = [""]; for (const v of s.split(" ")) { if ((L2.at(-1) + " " + v).trim().length > per) L2.push(v); else L2[L2.length - 1] = (L2.at(-1) + " " + v).trim(); } L2.slice(0, max).forEach((t, i) => sm(t, x, y + i * (z + 2), z, c, "left", w)); return Math.min(max, L2.length); };
function moveScreen() {
  const f = A(0), n = VW < 500; regs = [];
  if (ML.who != f.id + "/" + f.side) { ML.who = f.id + "/" + f.side; const was = f.c; f.c = CH[f.id]; ML.rows = moveRows(f); f.c = was; ML.cur = Math.min(ML.cur, ML.rows.length - 1); ML.box = null; ML.best = ML.tries = 0; }
  const row = ML.rows[ML.cur]; if (!ML.box) freshBox(f.id, A(1).id);
  // One step of the practice match, drawn to the arena canvas and then copied into the window
  const real = swapIn(ML.box); ML.live = true; let mid = 0, left = 0; const lagWas = lag;
  try {
    ML.k++; I[0] = mk(); I[1] = mk(); if (ML.rest <= 0) row.play(ML.k); if (zoom) zoom.t = Math.min(zoom.t, 6); fight2(); const a = A(0), o = A(1); if (o.hp < ML.last) ML.dmg += ML.last - o.hp; ML.last = o.hp;
    mid = clamp((a.x + o.x) / 2, cam + 1, cam + VW - 1); left = cam;
    const calm2 = a.st == "idle" && o.st == "idle" && !pr.length && !magic.some((e) => !e.stay) && !fx.some((p) => p.k == "b"); if (ML.k > 50 && calm2 || ML.k > 330) ML.rest++;
    lag = false; world2();
  } finally { ML.live = false; lag = lagWas; ML.box = swapIn(real); }
  if (ML.rest > 34) { ML.best = Math.max(ML.best, ML.dmg); if (!ML.best && !row.near) ML.tries++; freshBox(f.id, A(1).id); }
  // ----- the screen -----
  G.fillStyle = "#081630"; G.fillRect(0, 0, VW, VH); const x0 = HM + 10, lw = n ? 168 : Math.min(290, VW * .4), px = x0 + lw + 8, pw = VW - px - HM - 10, ph = n ? 176 : 196, py = 42 + TM * .4, step = 30, per = Math.floor((VH - py - 40) / step);
  tx2(short(CH[f.id].n, 18) + "'s moves", x0, 28 + TM * .4, n ? 13 : 17, "#ffe04a", "left", 3, "head", VW - 130 - 2 * HM);
  ML.top = clamp(ML.top, Math.max(0, ML.cur - per + 1), ML.cur); ML.top = Math.min(ML.top, Math.max(0, ML.rows.length - per));
  for (let i = 0; i < per && ML.top + i < ML.rows.length; i++) { const j = ML.top + i, r = ML.rows[j], y = py + i * step; panel(x0, y, lw, step - 4, j == ML.cur ? "#f0602a" : "#1b4f86", 2); sm(n ? r.n : padWords(r.b), x0 + 8, y + 17, n ? 13 : 12, n ? "#fff6d0" : "#ffe04a", "left", lw * (n ? .94 : .44)); if (!n) sm(r.n, x0 + lw * .48, y + 17, 13, "#fff6d0", "left", lw * .49); reg(x0, y, lw, step - 2, () => { if (j != ML.cur) pickMove(j); }); }
  const more = ML.rows.length > per; if (more) { item2("Up", x0 + lw * .25, VH - 34, lw / 2 - 6, false, () => pickMove(ML.cur - 1), 26); item2("Down", x0 + lw * .75, VH - 34, lw / 2 - 6, false, () => pickMove(ML.cur + 1), 26); }
  box2(px - 3, py - 3, pw + 6, ph + 6, "#8fdcf4", 2); G.imageSmoothingEnabled = false; const sw = Math.min(pw, VW - 2), sx = clamp(mid - left - sw / 2, 0, VW - sw), sy = FL + 26 - ph; G.drawImage(wb, Math.round(sx * PX), Math.round(sy * PX), Math.round(sw * PX), Math.round(ph * PX), px, py, pw, ph);
  const ty = py + ph + 22; tx2(row.n, px, ty, n ? 12 : 15, "#fff6d0", "left", 3, "head", pw); sm(padWords(row.b), px, ty + 17, 14, "#ffe04a", "left", pw); const best = Math.max(ML.best, ML.dmg), facts = [best > 0 ? "Hits for " + Math.round(best) : "", row.cd ? "Recharge " + (row.cd / 60).toFixed(1).replace(".0", "") + " s" : ""].filter(Boolean).join("   "); if (facts) sm(facts, px, ty + 33, 14, "#7dff5a", "left", pw); wrapT(row.t, px, ty + (facts ? 49 : 33), 14, "#cfe6ff", pw, 3);
  item2("Back", VW - HM - 46, 8 + TM * .4, 74, false, closeMoves, 28);
}
