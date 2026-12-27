// Arenas, portraits and victory backdrops.
// Dramatic stages
const stage2 = (i) => { bgL = buildScene(ST[i].scene); };
const port2 = (id, w, h) => {
  const k = id + "_" + w; if (pc[k]) return pc[k]; const c = document.createElement("canvas"), C = CH[id], g = c.getContext("2d"), s = w / 64; c.width = w; c.height = h;
  g.fillStyle = shade2(C.glow, -.86); g.fillRect(0, 0, w, h); glow(g, w * .5, h * .45, w * .75, rgb(C.glow), .75); g.fillStyle = shade2(C.glow, -.35); for (let i = 0; i < 9; i++) { g.save(); g.translate(w / 2, h * .45); g.rotate(i * .7 + .2); g.globalAlpha = .5; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w, -w * .05); g.lineTo(w, w * .05); g.fill(); g.restore(); }
  g.imageSmoothingEnabled = true; g.translate(w * (C.w > 1.3 ? .38 : .42), h * .6); g.scale(s * 1.08, s * 1.08); g.translate(-4, 112 * C.s); burning(g, C, P.idle, {}, () => figure2(g, C, P.idle, 0)); pixelate(g, w, h); return pc[k] = c;
};
const backdrop2 = (c1, c2) => { const g = W, c = (teams && scene == "result" ? A(winner).c : CH[0]).glow; g.setTransform(PX, 0, 0, PX, 0, 0); g.fillStyle = vgrad(g, 0, VH, "#0a0618", shade2(c, -.7), "#0a0410"); g.fillRect(0, 0, VW, VH); bloom(g, VW / 2, VH * .5, VW * .5, c, .6); speed(g, VW / 2, VH * .5, c, .3); };
const stand2 = (id, x, y, s, dir, p = P.idle, pw = .8) => { const g = W; flames(g, x, y, 50 * s, 120 * s, CH[id].glow, pw, true, CH[id].fx); g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = "#0008"; g.beginPath(); g.ellipse(0, 5, 42, 6, 0, 0, TAU); g.fill(); burning(g, CH[id], p, { dir, real: { side: 0, st: "", dir, rim: CH[id].glow } }, () => figure2(g, CH[id], p, T, { rim: CH[id].glow })); g.restore(); };
