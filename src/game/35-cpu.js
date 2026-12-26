// Computer opponent.
function cpu2(side) {
  const t = teams[side], f = A(side), o = opp(f), a = t.ai, lv = t.lv, b = buf[side], d = Math.abs(o.x + (o.fadeT > 0 ? Math.sin(T * .04) * 220 : 0) - f.x), fw = o.x > f.x ? 1 : -1, hitU = R() < [0.35, 0.62, 0.88][lv];
  if (f.st == "atk" && f.hit && f.t == f.mv.s + 2 && hitU) {
    if (f.rk == 1) b[R() < 0.6 ? "h" : "l"] = 6, a.y = R() < 0.45 ? 1 : 0;
    else if (f.rk == 2) R() < 0.5 ? (a.y = 1, b.h = 6) : b.s = 6;
    else if (f.rk == 3) R() < 0.6 ? (a.y = -1, a.t = 6) : b.s = 6;
    else if (f.rk == 4 && t.mt >= 100 && R() < 0.6) b.u = 6;
  }
  if (f.air && f.st == "jump" && d < 90 && f.vy > -4 && R() < 0.12) b[R() < 0.5 ? "l" : "h"] = 5;
  if (--a.t <= 0) {
    a.t = [26, 15, 8][lv] + R() * 10 | 0;
    a.x = 0;
    a.y = 0;
    const r = R(), th = o.st == "atk" && d < 130 || pr.some((p) => p.s != side && Math.abs(p.x - f.x) < 130);
    if (th && R() < [0.25, 0.55, 0.82][lv]) {
      a.x = -fw;
      a.y = R() < 0.3 ? 1 : 0;
      a.t = 14;
    } else if (d > 230 && f.c.custom && dashOf(f) && R() < 0.2) dashMove(f, fw);
    else if (d > 230) r < 0.5 ? a.x = fw : r < 0.72 ? b.s = 5 : r < 0.86 ? (a.x = fw, a.y = -1, a.t = 5) : r < 0.9 && t.mt >= 100 && f.c.su.k != "flurry" ? b.u = 5 : a.x = fw;
    else if (d > 96) r < 0.58 ? a.x = fw : r < 0.72 ? (a.x = fw, a.y = -1, a.t = 5) : r < 0.82 ? b.s = 5 : r < 0.9 ? (a.x = fw, b.s = 5) : a.x = -fw;
    else if (R() < [0.5, 0.75, 0.95][lv]) r < 0.38 ? b.l = 5 : r < 0.56 ? b.h = 5 : r < 0.68 ? (a.y = 1, b.l = 5) : r < 0.78 ? (a.y = 1, b.h = 5) : r < 0.88 && (o.st == "block" || o.st == "crouch") ? (b.l = 5, b.h = 5) : r < 0.94 ? b.s = 5 : t.mt >= 100 ? b.u = 5 : a.x = -fw;
    if (f.hp < f.c.hp * 0.28 && R() < 0.12) b.t = 5;
  }
  return { ...mk(), x: a.x, y: a.y };
}
