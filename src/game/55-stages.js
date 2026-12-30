// Arenas, portraits and victory backdrops.
// Dramatic stages
const stage2 = (i) => { bgL = buildScene(ST[i].scene); };
// Pictures made on demand share a few milliseconds per frame, so a full roster fills in instead of freezing the screen
let lazyMs = 0; const blanks = {};
const waiting = (w, h) => blanks[w + "x" + h] ||= (() => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#14264a"; g.fillRect(0, 0, w, h); return c; })();
const port2 = (id, w, h) => {
  const k = id + "_" + w + "x" + h; if (pc[k]) return pc[k]; if (scene != "fight" && !editing && lazyMs > 5) return waiting(w, h); const from = performance.now(), c = document.createElement("canvas"), C = CH[id], g = c.getContext("2d"), s = Math.min(w, h) / 72; c.width = w; c.height = h;
  g.fillStyle = shade2(C.glow, -.86); g.fillRect(0, 0, w, h); glow(g, w * .5, h * .45, w * .75, rgb(C.glow), .75); g.fillStyle = shade2(C.glow, -.35); for (let i = 0; i < 9; i++) { g.save(); g.translate(w / 2, h * .45); g.rotate(i * .7 + .2); g.globalAlpha = .5; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w, -w * .05); g.lineTo(w, w * .05); g.fill(); g.restore(); }
  // Portraits use the same head art at every size, independent of the fighter's body proportions.
  const portrait = { ...C, s: 1, look: C.look && { ...C.look, tall: 1, leg: 1, head: 1 } };
  g.translate(w / 2, h / 2);
  g.scale(s, s);
  g.translate(-2, 13);
  figure2(g, portrait, P.idle, 0, { only: "head" });
  pixelate(g, w, h);
  lazyMs += performance.now() - from;
  return pc[k] = c;
};
const backdrop2 = (c1, c2) => { const g = W, c = (teams && scene == "result" ? A(winner).c : CH[0]).glow; g.setTransform(PX, 0, 0, PX, 0, 0); g.fillStyle = vgrad(g, 0, VH, "#0a0618", shade2(c, -.7), "#0a0410"); g.fillRect(0, 0, VW, VH); bloom(g, VW / 2, VH * .5, VW * .5, c, .6); speed(g, VW / 2, VH * .5, c, .3); };
const stand2 = (id, x, y, s, dir, p = P.idle, pw = .8) => { const g = W, t = Math.floor((T + Math.abs(id) * 7) / 24) * 24 % 144; flames(g, x, y, 50 * s, 120 * s, CH[id].glow, pw, true, CH[id].fx); g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = "#0008"; g.beginPath(); g.ellipse(0, 5, 42, 6, 0, 0, TAU); g.fill(); burning(g, CH[id], p, { dir, real: { side: 0, st: "", dir, rim: CH[id].glow } }, () => figure2(g, CH[id], p, t, { rim: CH[id].glow })); g.restore(); };
