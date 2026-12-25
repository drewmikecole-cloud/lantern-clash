// The match itself: moves, hits, blocking, tagging, knockouts.
function newFight2(p1, p2) {
  teams = [p1, p2].map((p, i) => ({ m: p.map((id) => mkF(id, i)), a: 0, mt: mode == "train" ? 300 : 60, cd: 0, combo: 0, cT: 0, cD: 0, ai: { x: 0, y: 0, t: 0 } }));
  pr = [];
  fx = [];
  ghosts = [];
  timer = 99;
  tk = 0;
  phase = "intro";
  pt = 0;
  stop = 0;
  fin = null;
  cam = (SW - VW) / 2;
  paused = false;
  scene = "fight";
  stage2(stI);
  say2("Ready", 70);
  buf[0] = {};
  buf[1] = {};
}
function say2(m, t) {
  msg = m;
  msgT = t;
}
function spark2(x, y, n, c, sp = 5) {
  for (let i = 0; i < n && fx.length < 260; i++) {
    const a = R() * TAU, v = R() * sp + 1;
    fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 14 + R() * 16, m: 30, c, r: 2 + R() * 3, g: 0.16 });
  }
}
function burst2(x, y, c, r) {
  fx.push({ x, y, vx: 0, vy: 0, l: 10, m: 10, c, r, k: "b", a: R() * 3 });
}
function start2(f, m) {
  m = tune(f, m);
  f.st = "atk";
  f.mv = m;
  f.t = 0;
  f.hit = 0;
  f.rk = m.rk;
  if (!f.air && !m.keep) f.vx = (m.adv || 0) * f.dir;
  S.whiff();
}
function special2(f, d) {
  const q = d ? f.c.sp2 : f.c.sp, base = { rk: 4, re: 70, y0: 10, y1: 130, st: 24, kb: 6, d: q.d || 60 };
  if (q.k == "proj") start2(f, { ...base, s: 11, a: 1, r: 24, w: "castW", p: "cast", sh: q.o, re: 0 });
  if (q.k == "rush") start2(f, { ...base, s: 9, a: q.multi ? 26 : 16, r: 18, w: "hvW", p: "dash", go: q.v, kb: q.multi ? 1 : 9, multi: q.multi, ev: 6 });
  if (q.k == "rise") start2(f, { ...base, s: 5, a: 14, r: 26, w: "upW", p: "up", rise: 1, la: -10, kb: 3, y1: 150, re: 56 });
  if (q.k == "tele") start2(f, { ...base, s: 13, a: 5, r: 17, w: "castW", p: "kick", tele: 1, kb: 6 });
  if (q.k == "leap") start2(f, { ...base, s: 8, a: 34, r: 20, w: "upW", p: "asmash", leap: 1, kb: 6, la: -6, y0: -20 });
}
function superM2(f) {
  const t = teams[f.side];
  t.mt -= 100;
  const k = f.c.su.k;
  start2(f, { s: 6, a: k == "flurry" ? 70 : 64, r: 24, d: k == "flurry" ? 24 : 21, re: k == "beam" ? 460 : 86, y0: k == "beam" ? 50 : 0, y1: k == "beam" ? 125 : 150, st: 22, kb: k == "beam" ? 1.4 : 0.5, w: "castW", p: k == "flurry" ? "jab" : k == "rain" ? "win" : "cast", rk: 5, multi: k == "rain" ? 0 : k == "flurry" ? 10 : 11, ev: 6, sup: k, go: k == "flurry" ? 3.4 : 0, none: k == "rain" });
  f.inv = 26;
  zoom = { f, t: 46 };
  flash = 5;
  S.sup();
}
function shoot2(f, o) {
  const n = o.fan ? o.n : 1;
  for (let i = 0; i < n; i++) pr.push({ s: f.side, x: f.x + f.dir * 44, y: f.y - (o.low ? 18 : 82 * f.c.s * 0.95), vx: o.vx * f.dir, vy: (o.vy || 0) + (o.fan ? (i - (n - 1) / 2) * o.fan : 0), g: o.g || 0, r: o.r, d: o.d, l: o.life, k: o.kind, c: o.c || f.c.glow, c2: f.c.b, t: 0, el: o.el, own: f.c.custom });
  if (f.c.custom && f.air) for (const p of pr.slice(-n)) { const e = opp(f), far = Math.abs(e.x - p.x) / Math.abs(p.vx) || 1; p.vy = clamp((e.y - 70 - p.y) / far, -6, 6); }
  S.proj();
}
function hurt2(a, v, m, x, y, isP) {
  const ta = teams[a.side], tv = teams[v.side];
  if (v.inv > 0 || v.st == "down" || v.hp <= 0) return false;
  const back3 = v.ix * v.dir < 0, canB = !m.grab && !v.air && (v.st == "idle" || v.st == "walk" || v.st == "crouch" || v.st == "block") && (back3 || v.st == "block");
  if (m.grab && (v.air || v.st == "hit")) return false;
  const dr = isP ? Math.sign(m.vx || a.dir) : a.dir;
  if (canB) {
    set(v, "block");
    v.sn = m.st * 0.7 | 0;
    v.vx = dr * m.kb * 0.7;
    v.hp = Math.max(1, v.hp - (v.c.shield ? 0 : Math.round(m.d * 0.08)));
    burst2(x, y, "#bfeaff", 16);
    S.block();
    tv.mt = Math.min(300, tv.mt + 3);
    ta.mt = Math.min(300, ta.mt + 2);
    if (!isP) a.vx -= dr * 1.4;
    stop = Math.max(stop, 3);
    return "b";
  }
  if (tv.cT <= 0) {
    ta.combo = 0;
    ta.cD = 0;
  }
  ta.combo++;
  const sc = Math.max(0.25, 1 - 0.09 * Math.max(0, ta.combo - 2)), dm = Math.max(4, Math.round(m.d * sc * (a.c.dmg || 1) * (v.c.def || 1)));
  ta.cD += dm;
  v.hp -= dm;
  v.red = Math.max(v.hp, v.red - dm * 0.45);
  if (m.rk != 5) ta.mt = Math.min(300, ta.mt + m.d * 0.13);
  tv.mt = Math.min(300, tv.mt + dm * 0.07);
  const big = m.d > 60;
  stop = Math.max(stop, m.multi ? 3 : big ? 8 : 5);
  shake = Math.max(shake, big ? 6 : 2);
  S.hit(big ? 1 : 0);
  burst2(x, y, big ? "#ff8a2b" : "#fff1a0", big ? 30 : 19);
  spark2(x, y, big ? 20 : 9, R() > 0.5 ? "#fff1d0" : a.c.glow);
  v.fl = 4;
  v.vx = dr * m.kb;
  set(v, "hit");
  v.sn = m.st - Math.min(8, ta.combo >> 1) + (m.el == "bolt" ? 7 : 0);
  v.flying = false;
  if (m.el == "fire") v.burn = 84;
  if (m.el == "ice") v.chill = 110;
  if (m.el == "bolt") spark2(x, y, 10, "#5ad0ff", 7);
  if (m.la || v.air || v.hp <= 0) {
    v.air = true;
    v.vy = v.hp <= 0 ? -8 : m.la ? m.la : -4.2;
    v.st = "fall";
    if (v.y >= 0) v.y = -1;
  }
  tv.cT = 46;
  if (v.hp <= 0) {
    v.hp = 0;
    v.red = 0;
    v.vx = dr * 6;
    S.ko();
    flash = 7;
    shake = 14;
    stop = 16;
    burst2(x, y, "#fff", 60);
  }
  return true;
}
function tag2(side, force) {
  const t = teams[side], o = t.m[t.a], n = t.m[1 - t.a];
  if (n.hp <= 0 || !force && (t.cd > 0 || o.st == "hit" || o.st == "fall" || o.st == "down" || o.st == "block" || o.air || o.st == "atk" && (o.mv.rk > 4 || !o.hit))) return;
  t.a = 1 - t.a;
  n.x = force ? clamp(opp(o).x + (side ? 220 : -220), 50, SW - 50) : o.x;
  n.y = force ? -200 : 0;
  n.air = !!force;
  n.vy = 0;
  n.vx = 0;
  n.dir = o.dir;
  n.inv = 18;
  n.rot = 0;
  set(n, force ? "jump" : "idle");
  if (!force) start2(n, { ...M.H, s: 6, d: 55, adv: 5, rk: 2 });
  t.cd = 200;
  S.tag();
  for (let i = 0; i < 3; i++) burst2(n.x, n.y - 60, n.c.glow, 40 + i * 12);
}
function ctl2(f) {
  const t = teams[f.side], b = buf[f.side], i = t.in, o = opp(f);
  f.ix = i.x;
  fly(f, i, o);
  const eat = (k) => {
    if (b[k] > 0) {
      b[k] = 0;
      return true;
    }
    return false;
  };
  const free = !f.air && (f.st == "idle" || f.st == "walk" || f.st == "crouch"), can = f.st == "atk" && f.hit && f.t >= f.mv.s;
  if (free) f.dir = o.x >= f.x ? 1 : -1;
  const rk = free || f.st == "jump" ? 0 : can ? f.rk : 99;
  if (rk == 99) return;
  if (b.u > 0 && t.mt >= 100 && rk < 5 && !f.air) {
    b.u = 0;
    return superM2(f);
  }
  if (b.t > 0 && !f.air) {
    b.t = 0;
    return tag2(f.side);
  }
  if (free && b.l > 0 && b.h > 0) {
    b.l = b.h = 0;
    return start2(f, M.TH);
  }
  if (b.s > 0 && rk < 4 && (!f.air || f.c.custom && f.st != "fall")) {
    b.s = 0;
    if (f.c.custom) return power(f, i.y > 0 ? 2 : i.x * f.dir > 0 ? 1 : i.x * f.dir < 0 ? 3 : 0);
    return special2(f, i.y > 0 || i.x * f.dir > 0);
  }
  if (f.air) {
    if (rk < 2 && eat("h")) return start2(f, M.AH);
    if (rk < 2 && f.lc != f.t && eat("l")) return start2(f, M.AL);
  } else {
    if (rk < 3 && b.h > 0 && i.y > 0) {
      b.h = 0;
      return start2(f, M.CH);
    }
    if (rk < 2 && eat("h")) return start2(f, i.x * f.dir > 0 ? M.FH : M.H);
    if (rk < 2 && (free || f.ch < 3) && eat("l")) {
      f.ch = free ? 1 : f.ch + 1;
      return start2(f, i.y > 0 ? M.CL : M.L);
    }
    if (i.y < 0 && (free || f.rk == 3)) {
      f.vy = f.rk == 3 && !free ? -12.5 : -11.6;
      f.air = true;
      f.vx = f.rk == 3 && !free ? f.dir * 2.5 : i.x * 4;
      f.rk = 0;
      S.move();
      return set(f, "jump");
    }
  }
  if (free) {
    const bk = i.x * f.dir < 0;
    if (i.y > 0) {
      if (f.st != "crouch") set(f, "crouch");
      f.vx = 0;
    } else if (i.x) {
      if (f.st != "walk") set(f, "walk");
      f.vx = i.x * f.c.spd * (bk ? 0.8 : 1);
    } else {
      if (f.st != "idle") set(f, "idle");
      f.vx = 0;
    }
  }
}
function mstep2(f) {
  var _a2;
  const m = f.mv, o = opp(f), t = f.t;
  if (m.sky && t == m.s) pr.push({ s: f.side, x: o.x, y: -300, vx: 0, vy: 24, g: 0, r: 24, d: 84, l: 40, k: "thunder", c: f.c.glow, c2: f.c.b, t: 0, el: "bolt" });
  if (t == m.s) {
    if (m.sh && !m.sh.gap) shoot2(f, m.sh);
    if (m.go) f.vx = f.dir * m.go;
    if (m.rise) {
      f.vy = -9;
      f.air = true;
      f.vx = f.dir * 2.6;
      f.y = -1;
    }
    if (m.leap) {
      f.vy = -10.5;
      f.air = true;
      f.y = -1;
      f.vx = clamp((o.x - f.x) / 38, -6, 6);
    }
    if (m.tele) {
      burst2(f.x, f.y - 60, f.c.glow, 44);
      f.x = clamp(o.x + f.dir * 52, 30, SW - 30);
      f.dir *= -1;
      burst2(f.x, f.y - 60, f.c.glow, 44);
    }
  }
  if (((_a2 = m.sh) == null ? void 0 : _a2.gap) && t >= m.s && t < m.s + m.sh.n * m.sh.gap && (t - m.s) % m.sh.gap == 0) shoot2(f, m.sh);
  if (m.go && t > m.s && t < m.s + m.a) {
    f.vx = f.dir * m.go;
    if (m.sup && Math.abs(o.x - f.x) < 50) f.vx = 0;
  }
  if (m.sup == "rain" && t >= m.s && t < m.s + m.a && (t - m.s) % 6 == 0) pr.push({ s: f.side, x: o.x + (R() - 0.5) * 130, y: -280, vx: 0, vy: 7.5, g: 0.15, r: 15, d: 34, l: 90, k: f.c.sp.o.kind == "bird" ? "letter" : f.c.sp.o.kind, c: f.c.glow, c2: f.c.b, t: 0, su: 1 });
  if (m.sup == "beam" && t >= m.s && t < m.s + m.a) {
    shake = Math.max(shake, 3);
  }
  const on = t >= m.s && t < m.s + m.a;
  if (on && m.re && !m.none && (m.multi ? f.hit < m.multi && (t - m.s) % m.ev == 0 : !f.hit)) {
    const dx = (o.x - f.x) * f.dir, top = o.y - (o.st == "crouch" ? 72 : 112) * o.c.s, re = m.re * (m.re > 200 ? 1 : f.c.s) + 16 * o.c.w;
    if (dx > -14 && dx < re && reachOk(f, o, m, dx) && (m.ray && f.air || o.y > f.y - m.y1 && top < f.y - m.y0)) {
      const r = hurt2(f, o, m, f.x + f.dir * Math.min(dx, m.re * 0.8), clamp(f.y - (m.y0 + m.y1) / 2, o.y - 105, o.y - 20));
      if (r) {
        f.hit++;
        if (m.sup && f.hit == m.multi) o.air || (o.air = true, o.y = -1, o.vy = -8, o.st = "fall", o.vx = f.dir * 6);
      }
    }
  }
  if (t >= m.s + m.a + m.r && !(f.air && (m.rise || m.leap || m.air))) set(f, f.air ? "jump" : "idle");
}
function move2(f) {
  f.t++;
  status(f);
  if (f.inv > 0) f.inv--;
  if (f.fl > 0) f.fl--;
  if (f.st == "atk") mstep2(f);
  if (f.air) {
    f.vy += f.st == "fall" ? 0.5 : f.flying ? 0 : f.mv && f.mv.ray ? 0.12 : 0.58;
    f.y += f.vy;
    f.x += f.vx;
    if (f.y >= 0 && f.vy > 0) {
      f.y = 0;
      f.air = false;
      if (f.st == "fall") {
        set(f, "down");
        f.vx *= 0.4;
        shake = Math.max(shake, 4);
        noise2(0.12, 0.5, 140);
        spark2(f.x, 0, 6, "#fff1d088", 3);
      } else if (f.st == "atk" && f.mv.leap) {
        shake = 9;
        f.t = Math.max(f.t, f.mv.s + f.mv.a);
        f.vx = 0;
        spark2(f.x, 0, 14, f.c.glow);
      } else if (f.st == "atk" && f.mv.rise) {
        f.t = Math.max(f.t, f.mv.s + f.mv.a + 8);
        f.vx = 0;
      } else {
        set(f, "idle");
        f.vx = 0;
      }
    }
  } else {
    f.x += f.vx;
    if (f.st != "walk") f.vx *= 0.84;
  }
  if ((f.st == "hit" || f.st == "block") && f.t > f.sn) set(f, "idle");
  if (f.st == "down" && f.t > 34 && f.hp > 0) {
    set(f, "idle");
    f.inv = 16;
  }
  f.x = clamp(f.x, 28, SW - 28);
}
function pose2(f) {
  let n = "idle", k = 0.3;
  if (f.st == "atk") {
    const m = f.mv;
    n = f.t < m.s ? m.w : f.t < m.s + m.a + 5 ? m.p : m.cr ? "crouch" : f.air ? "jump" : "idle";
    k = f.t < m.s + m.a ? 0.65 : 0.28;
  } else n = { walk: "idle", jump: f.flying && Math.abs(f.vx) > 1.2 ? "fly" : "jump", hit: "hit", fall: "fall", down: "fall", crouch: "crouch", block: "block", win: "win" }[f.st] || "idle";
  if ((f.st == "walk" || f.st == "crouch") && f.ix * f.dir < 0) {
    const d = opp(f);
    if (d.st == "atk" && Math.abs(d.x - f.x) < 160) n = f.st == "crouch" ? "crouch" : "block";
  }
  const q = [...P[n == "idle" && f.c.stance || n]];
  if (f.st == "walk") {
    const s = Math.sin(T * 0.2 * f.dir * Math.sign(f.vx || 1));
    q[5] = s * 0.6 + 0.1;
    q[6] = s * 0.5 - 0.35;
    q[7] = -s * 0.6 + 0.1;
    q[8] = -s * 0.5 - 0.35;
  }
  if (f.st == "atk" && f.mv.multi && !f.mv.ray && f.mv.sup != "beam" && f.t > f.mv.s) {
    const s = (T >> 2) % 2;
    if (s) {
      q[1] = -0.5;
      q[2] = 1.4;
      q[3] = 1.5;
      q[4] = 1.5;
    }
  }
  if (f.st == "atk" && f.mv.multi) k = 0.8;
  for (let i = 0; i < 9; i++) f.p[i] = lerp(f.p[i], q[i], k);
  const r = f.st == "down" ? -1.5 : f.st == "fall" ? clamp(-0.5 - f.vy * 0.09, -1.5, -0.2) : 0;
  f.rot = lerp(f.rot, r, 0.25);
}
function shots2() {
  for (const p of pr) {
    p.t++;
    p.l--;
    p.vy += p.g;
    if (p.k == "shield") p.vx -= (p.dir0 = p.dir0 || Math.sign(p.vx)) * 0.24;
    p.x += p.vx;
    p.y += p.vy;
    if (p.k == "bubble") p.y += Math.sin(p.t * 0.1) * 0.5;
    const o = A(1 - p.s), h = o.st == "crouch" ? 72 : 112;
    if (Math.abs(p.x - o.x) < p.r + 17 * o.c.w && p.y + p.r > o.y - h * o.c.s && p.y - p.r < o.y) {
      const hr = hurt2(A(p.s), o, { d: p.d, st: 20, kb: p.su ? 1 : 4, vx: p.vx, rk: p.su ? 5 : 4, el: p.el }, p.x, p.y, true);
      if (hr == "b" && o.c.shield && !p.su && !p.ref) { p.ref = 1; p.s = o.side; p.vx *= -1.15; p.vy = 0; p.tr = []; }
      else if (hr) p.l = 0;
    }
    if (p.y > 0 && (p.g || p.vy > 1 && !p.own || p.vy > 1 && p.k == "thunder" || p.own && p.y > 8)) {
      p.l = 0;
      spark2(p.x, 0, 7, p.c, 3);
    }
    if (p.x < -20 || p.x > SW + 20) p.l = 0;
    for (const q of pr) if (q.s != p.s && q.l > 0 && p.l > 0 && Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r) {
      if (!p.su) p.l = 0;
      if (!q.su) q.l = 0;
      burst2(p.x, p.y, "#fff", 22);
      S.block();
    }
  }
  pr = pr.filter((p) => p.l > 0);
}
function fight2() {
  T++;
  if (noteT > 0) noteT--;
  if (ed[0].st || ed[1].st) {
    paused = !paused;
    pcur = 0;
    showMoves = false;
    S.move();
  }
  if (paused) return pauseIn2();
  if (msgT > 0) msgT--;
  shake *= 0.86;
  for (const p of fx) {
    p.l--;
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.g || 0;
  }
  fx = fx.filter((p) => p.l > 0);
  if (zoom) {
    if (--zoom.t <= 0) zoom = null;
    else return;
  }
  if (stop > 0) {
    stop--;
    return;
  }
  pt++;
  const cpu22 = mode != "vs";
  teams[0].in = mode == "demo" ? cpu2(0) : I[0];
  teams[1].in = mode == "train" ? mk() : cpu22 ? cpu2(1) : I[1];
  if (cpu22) teams[1].lv = mode == "demo" ? 1 : clamp(diff + (tour ? tour.i - 1 : 0), 0, 2);
  if (mode == "demo") teams[0].lv = 1;
  if (phase == "intro") {
    teams[0].in = teams[1].in = mk();
    buf[0] = {};
    buf[1] = {};
    if (pt > 75) {
      phase = "go";
      say2("Clash", 40);
      S.ok();
    }
  }
  if (phase == "over") {
    const w = A(winner), l = A(1 - winner);
    if (!fin) {
      teams[1 - winner].in = mk();
      buf[1 - winner] = {};
      if (pt < 170 && l.st == "down" && mode != "demo") {
        msg = "Big finish? Press Special";
        msgT = 2;
        const b2 = buf[winner];
        const auto = mode != "vs" && winner == 1;
        if (b2.s > 0 || b2.u > 0 || auto && pt > 90) {
          fin = { t: 0 };
          set(w, "win");
          w.vx = 0;
          l.air = false;
          S.sup();
          b2.s = b2.u = 0;
        } else b2.l = b2.h = 0;
      } else if (pt >= 170 || mode == "demo" && pt > 120) {
        if (w.st != "win" && !w.air) set(w, "win");
        if (pt > 260 || mode == "demo" && pt > 200) return done2();
      }
    } else {
      fin.t++;
      w.vx = 0;
      l.st = "fall";
      l.air = true;
      if (fin.t < 70) {
        l.y = lerp(l.y, -190, 0.06);
        l.vy = 0;
        l.rotK = (l.rotK || 0) + 0.25;
        l.rot = l.rotK;
        l.x = lerp(l.x, cam + VW / 2, 0.05);
        if (fin.t % 3 == 0) spark2(l.x, l.y - 50, 2, w.c.glow, 3);
      }
      if (fin.t == 70) {
        l.gone = 1;
        shake = 14;
        S.ko();
        for (let i = 0; i < 6; i++) {
          burst2(l.x + (R() - 0.5) * 90, l.y - 50 + (R() - 0.5) * 70, [w.c.a, w.c.c, w.c.glow][i % 3], 40 + i * 9);
          spark2(l.x, l.y - 50, 24, [w.c.c, w.c.glow, "#fff1d0"][i % 3], 9);
        }
        say2(w.c.fin, 130);
      }
      pose2(w);
      w.t++;
      T;
      if (fin.t > 200) return done2();
      cams2();
      return;
    }
  }
  for (const t of teams) {
    if (t.cd > 0) t.cd--;
    if (t.cT > 0) t.cT--;
    const n = t.m[1 - t.a];
    if (n.hp > 0 && n.hp < n.red) n.hp = Math.min(n.red, n.hp + 0.35);
    n.fl = 0;
  }
  for (const t of teams) if (A(teams.indexOf(t)).st == "hit" || A(teams.indexOf(t)).st == "fall") t.cT = Math.max(t.cT, 3);
  const a = A(0), b = A(1);
  for (const f of [a, b]) if (f.hp > 0 && !(phase == "over" && f.st == "win")) ctl2(f);
  else f.ix = 0;
  for (const f of [a, b]) move2(f);
  shots2();
  if (!a.air && !b.air && a.st != "down" && b.st != "down") {
    const d = b.x - a.x, g = 26 * (a.c.w + b.c.w) * 0.75;
    if (Math.abs(d) < g) {
      const s = (d || 1) > 0 ? 1 : -1, q = (g - Math.abs(d)) / 2;
      a.x = clamp(a.x - s * q, 28, SW - 28);
      b.x = clamp(b.x + s * q, 28, SW - 28);
    }
  }
  const mx = Math.min(VW, 640) - 70;
  if (Math.abs(a.x - b.x) > mx) {
    const m = (a.x + b.x) / 2, s = Math.sign(b.x - a.x);
    a.x = m - s * mx / 2;
    b.x = m + s * mx / 2;
  }
  for (const f of [a, b]) pose2(f);
  if (mode == "train") {
    teams[0].mt = 300;
    if (teams[1].cT <= 0) {
      b.hp = b.c.hp;
      b.red = b.hp;
    }
    if (b.hp <= 0) b.hp = 1;
  }
  if (phase == "go") {
    for (const s of [0, 1]) {
      const f = A(s);
      if (f.hp <= 0 && f.st == "down" && f.t > 50) {
        if (teams[s].m[1 - teams[s].a].hp > 0) {
          pr = [];
          tag2(s, true);
          say2(A(s).c.n + " tags in", 60);
        } else {
          phase = "over";
          pt = 0;
          winner = 1 - s;
          pr = [];
          say2("K.O.", 60);
        }
        break;
      }
    }
    if (mode != "train" && ++tk >= 64) {
      tk = 0;
      timer--;
      if (timer <= 0) {
        const q = (s) => teams[s].m.reduce((n, f) => n + f.hp / f.c.hp, 0), d = q(0) - q(1);
        if (Math.abs(d) < 0.02) {
          timer = 15;
          say2("Overtime", 70);
        } else {
          phase = "over";
          winner = d > 0 ? 0 : 1;
          pt = 170;
          say2("Time", 80);
          set(A(winner), "win");
        }
      }
    }
  }
  cams2();
}
function cams2() {
  const a = A(0), b = A(1);
  cam = lerp(cam, clamp((a.x + b.x) / 2 - VW / 2, 0, SW - VW), 0.12);
}
function done2() {
  if (mode == "demo") {
    scene = "title";
    return;
  }
  if (tour) {
    if (winner == 0) {
      sv.w++;
      if (tour.i == 2) { sv.t++; sv.tour = null; } else sv.tour = { i: tour.i + 1, me: pick[0], op: tour.op };
    } else sv.l++;
    save();
  }
  scene = "result";
  T = 0;
  cur = 0;
}
