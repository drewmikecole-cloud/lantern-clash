// The match itself: moves, hits, blocking, tagging, knockouts.
function newFight2(p1, p2) {
  rno = 1;
  wins = [0, 0];
  need = mode == "demo" || mode == "train" ? 1 : (match.rounds >> 1) + 1;
  lineup = [p1, p2];
  teams = lineup.map((p, i) => ({ m: p.map((id) => mkF(id, i)), a: 0, mt: mode == "train" ? 300 : 60, cd: 0, combo: 0, cT: 0, cD: 0, ai: { x: 0, y: 0, t: 0 } }));
  startRound();
}
// Everyone back to full health; wins and super meter carry over
function nextRound() {
  const mt = teams.map((t) => t.mt);
  teams = lineup.map((p, i) => ({ m: p.map((id) => mkF(id, i)), a: 0, mt: mt[i], cd: 0, combo: 0, cT: 0, cD: 0, ai: { x: 0, y: 0, t: 0 } }));
  rno++;
  startRound();
}
let lineup = null;
function startRound() {
  pr = [];
  fx = [];
  ghosts = [];
  summons[0] = summons[1] = null;
  magicClear();
  timer = 99;
  tk = 0;
  phase = "intro";
  pt = 0;
  stop = 0;
  shouts.length = 0; for (const c of comboPop) c.show = c.n = 0; slamF.t = 0;
  fin = null;
  cam = (SW - VW) / 2;
  paused = false;
  scene = "fight";
  stage2(stI);
  say2(need > 1 ? "Round " + rno : "Ready", 70);
  buf[0] = {};
  buf[1] = {};
}
function say2(m, t) {
  msg = m;
  msgT = t;
}
function spark2(x, y, n, c, sp = 5) {
  for (let i = 0; i < n && fx.length < (low() ? 110 : 260); i++) {
    const a = R() * TAU, v = R() * sp + 1;
    emit(x, y, Math.cos(a) * v, Math.sin(a) * v - 1, 14 + R() * 16, 30, c, 2 + R() * 3, 0.16);
  }
}
function burst2(x, y, c, r) {
  emit(x, y, 0, 0, 10, 10, c, r, 0, "b", R() * 3);
}
function start2(f, m) {
  m = tune(f, m);
  f.st = "atk";
  f.mv = m;
  if (!m.sup) f.supT = 0;
  f.t = 0;
  f.hit = 0;
  f.rk = m.rk;
  if (!f.air && !m.keep) f.vx = (m.adv || 0) * f.dir;
  S.whiff(m.d > 60 || m.rk > 3 ? 1 : 0);
}
function special2(f, d) {
  const q = d ? f.c.sp2 : f.c.sp;
  if (q.k == "proj") return KINDS.projectile(f, { move: { s: 11, a: 1, r: 24, st: 24, kb: 6, d: q.d || 60 }, shot: q.o });
  KINDS[{ rush: "rush", rise: "rise", tele: "teleport", leap: "leap" }[q.k]](f, { ...q, d: q.d || 60 });
}
const superTint = (f) => ((f.c.custom || {}).pcol || {}).super || "";
// The color of everything a super draws
const superGlow = (f) => superTint(f) || f.c.glow;
const beamOrig = (f) => (f.c.su.k == "beam" && (f.c.custom || {}).orig) || "hands";
// Where the mega beam leaves the body: [forward, height above the floor line]
const beamAt = (f) => { const o = beamOrig(f), s = f.c.s; if (o == "eyes") { const [a, b] = eyesOf(f); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } return o == "chest" ? [15 * s, -82 * s] : [46, -88]; };
function superM2(f) {
  const t = teams[f.side];
  t.mt -= 100;
  f.supT = 300;
  const k = f.c.su.k, big = !!SUPERFX[k], sky = k == "rain" || k == "water" || big;
  start2(f, { s: 6, a: big ? SUPERFX[k].len || 92 : k == "flurry" ? 70 : 64, r: 24, d: k == "flurry" ? 24 : 21, re: k == "beam" ? 460 : 86, y0: k == "beam" ? 50 : 0, y1: k == "beam" ? 125 : 150, st: 22, kb: k == "beam" ? 1.4 : 0.5, w: "castW", p: k == "flurry" ? "jab" : sky ? "win" : beamOrig(f) == "hands" ? "cast" : beamOrig(f), rk: 5, multi: sky ? 0 : k == "flurry" ? 10 : 11, ev: 6, sup: k, go: k == "flurry" ? 3.4 : 0, none: sky });
  f.inv = 26;
  zoom = { f, t: 46 };
  flash = 5;
  S.sup();
}
function shoot2(f, o) {
  const n = o.fan ? o.n : 1;
  let at = null;
  if (o.from) { if (o.from == "eyes") { const [a, b] = eyesOf(f); at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else at = [15 * f.c.s, -82 * f.c.s]; spark2(f.x + f.dir * at[0], f.y + at[1], 7, o.c || f.c.glow, 3); }
  for (let i = 0; i < n; i++) fire({ s: f.side, x: f.x + f.dir * 44, y: f.y - (o.low ? o.kind == "tide" ? 34 : 18 : 82 * Math.min(f.c.s, 1.15) * 0.95), vx: o.vx * f.dir, vy: (o.vy || 0) + (o.fan ? (i - (n - 1) / 2) * o.fan : 0), g: o.g || 0, r: o.r, d: o.d, l: o.life, k: o.kind, tint: o.tint || "", c: o.c || f.c.glow, c2: f.c.b, t: 0, el: o.el, own: f.c.custom, tw: o.tw, tz: o.tz, h: o.h });
  if (f.c.custom && f.air) for (const p of pr.slice(-n)) { const e = opp(f), far = Math.abs(e.x - p.x) / Math.abs(p.vx) || 1; p.vy = clamp((e.y - 70 - p.y) / far, -6, 6); }
  const shotHand = o.handSlot ?? (!o.from && mountOf(f.c) ? Number(f.c.custom.hand == "left") : null);
  if (shotHand != null) {
    const [hx, hy] = handOf2(f, shotHand), rival = opp(f);
    const x = hx + f.dir * 9, far = Math.max(7, Math.abs((rival.x - x) / o.vx));
    const aim = clamp((rival.y - 73 - hy) / far, -7, 7);
    pr.slice(-n).forEach((p, i) => { p.x = x; p.y = hy; p.vy = aim + (i - (n - 1) / 2) * (o.fan || 0); });
    spark2(x, hy, 6, o.c || f.c.glow, 3);
  }
  // High blasts angle down to meet the rival
  if (at) for (const p of pr.slice(-n)) { const e = opp(f), x = f.x + f.dir * at[0], y = f.y + at[1], far = Math.abs(e.x - x) / Math.abs(p.vx) || 1; p.x = x; p.y = y; p.vy = clamp((e.y - 62 * e.c.s - y) / Math.max(6, far), -7, 7); }
  S.proj();
}
function hurt2(a, v, m, x, y, isP) {
  const ta = teams[a.side], tv = teams[v.side];
  if (v.inv > 0 || v.st == "down" || v.hp <= 0) { slipped(v); return false; }
  const back3 = v.ix * v.dir < 0, canB = !m.grab && !v.air && (v.st == "idle" || v.st == "walk" || v.st == "crouch" || v.st == "block") && (back3 || v.st == "block");
  if (m.grab && (v.air || v.st == "hit")) return false;
  if (dodged(v, x, y)) return "b";
  if (m.school == "void" || m.pry) v.ward = null;
  const dr = isP ? Math.sign(m.vx || a.dir) : a.dir;
  if (!m.grab && v.ward) return warded(v, m.d, x, y) && "b";
  // Guarding at the last instant turns the blow aside and staggers the attacker
  if (canB && !tv.ai && T - (v.gAt || -99) < 8) { v.gAt = -99; set(v, "block"); v.sn = 4; v.fl = 3; tv.mt = Math.min(300, tv.mt + 14); stop = 10; burst2(x, y, "#7ae8ff", 34); spark2(x, y, 14, "#c8f8ff"); shout("Parry!", v.x, v.y - 128, "#5ae0ff", 24); S.parry(); if (!isP) { set(a, "hit"); a.mv = null; a.sn = 24; a.vx = -a.dir * 4; } return "b"; }
  if (canB) {
    set(v, "block");
    v.sn = m.st * 0.7 | 0;
    v.vx = dr * m.kb * 0.7;
    v.hp = Math.max(1, v.hp - (v.c.shield ? 0 : Math.round(m.d * (m.school == "void" || m.school == "darkness" ? 0.35 : 0.08))));
    burst2(x, y, "#bfeaff", 16);
    S.block();
    rumble(v.side, .25, 70);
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
  // Catching a move before it lands: extra damage and a longer stagger
  const counter = v.st == "atk" && v.mv && !v.mv.sup && v.t < v.mv.s && ta.combo == 1 && m.rk != 5;
  const sc = Math.max(0.25, 1 - 0.09 * Math.max(0, ta.combo - 2)) * (counter ? 1.2 : 1), dm = Math.max(4, Math.round(m.d * sc * (a.c.dmg || 1) * (v.c.def || 1) * (a.curse > 0 ? 0.75 : 1) * ringDmg(a) * ringDef(v) * superK(a)));
  ta.cD += dm;
  v.hp -= dm;
  v.red = Math.max(v.hp, v.red - dm * 0.45);
  if (m.rk != 5) ta.mt = Math.min(300, ta.mt + m.d * 0.13);
  tv.mt = Math.min(300, tv.mt + dm * 0.07);
  const big = m.d > 60;
  stop = Math.max(stop, m.multi ? 3 : big ? 10 : 5) + (counter ? 4 : 0);
  if (counter) { shout("Counter!", v.x, v.y - 132, "#ff6a3a", 25); slam(x, y, "#ff5a2a", 4); S.counter(); }
  else if (m.la && m.la < -10.5 && !v.air) shout("Up!", v.x + 20, v.y - 120, "#5affc8", 22);
  if (m.d > 84 && !m.multi && !counter) slam(x, y, a.c.glow, 4);
  if (!v.air && big) puff2(v.x, -2, 4, 6);
  shake = Math.max(shake, big ? 6 : 2);
  S.hit(big ? 1 : 0);
  burst2(x, y, big ? "#ff8a2b" : "#fff1a0", big ? 30 : 19); impactOf(a, x, y, big);
  spark2(x, y, big ? 20 : 9, R() > 0.5 ? "#fff1d0" : a.mv && a.st == "atk" && a.mv.sup ? superGlow(a) : a.c.glow);
  v.fl = 3;
  rumble(v.side, big ? .9 : .45, big ? 220 : 90);
  rumble(a.side, big ? .35 : .15, big ? 120 : 60);
  if (ELEM[m.el]?.[1]) { const c = ELEM[m.el][1]; burst2(x, y, c, big ? 52 : 36); spark2(x, y, big ? 26 : 16, c); for (let i = 0; i < 12; i++) emit(x + (R() - .5) * 20, y + (R() - .5) * 20, (R() - .5) * 8, m.el == "fire" ? -1 - R() * 4 : (R() - .6) * 7, 18 + R() * 12, 14, i % 3 ? c : "#ffffff", 4 + R() * 3); }
  const e = STATUS[m.el];
  v.vx = dr * m.kb * (e && e.push || 1);
  set(v, "hit"); v.big = m.d > 60; v.low = y > v.y - 62;
  v.sn = m.st - Math.min(8, ta.combo >> 1) + (counter ? 8 : 0) + (e && e.stun || 0);
  v.flying = false;
  if (e && e.key) v[e.key] = e.time;
  if (e && e.hit) e.hit(x, y);
  if (m.la || v.air || v.hp <= 0) {
    v.air = true;
    v.vy = v.hp <= 0 ? -8 : m.la ? m.la : -4.2;
    v.st = "fall";
    if (v.y >= 0) v.y = -1;
    // A heavy air blow spikes the rival into the floor; they bounce once, still open
    if (a.air && m.air && m.rk == 2 && v.hp > 0 && v.y < -26 && !v.bounced) { v.vy = 11; v.vx = dr * 3; v.bounced = 1; v.spike = 1; shout("Smash!", v.x, v.y - 60, "#ffd83a", 25); slam(x, y, a.c.glow, 5); }
  }
  if (m.school && v.hp > 0) (SCHOOLS[m.school] || RINGS[m.school] || ELEMS[m.school]).hit(a, v, dm, x, y);
  const rv = ringOf(v);
  if (rv && rv.thorns && a.hp > 0) a.hp = Math.max(1, a.hp - dm * rv.thorns);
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
  const t = teams[side], o = t.m[t.a], n = nextUp(t);
  if (!n || !force && (t.cd > 0 || o.st == "hit" || o.st == "fall" || o.st == "down" || o.st == "block" || o.air || o.st == "atk" && (o.mv.rk > 4 || !o.hit))) return;
  t.a = t.m.indexOf(n);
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
  const t = teams[f.side], b = buf[f.side], i = hexed(f, t.in), o = opp(f);
  if (f.prison > 0) return;
  f.ix = i.x;
  fly(f, i, o);
  moveCtl(f, i, o);
  const eat = (k) => {
    if (b[k] > 0) {
      b[k] = 0;
      return true;
    }
    return false;
  };
  // Remember when guarding began (for parries) and when down was tapped (for super jumps)
  const guard = i.g || i.x * f.dir < 0; if (guard && !f.gWas) f.gAt = T; f.gWas = guard; if (i.y > 0) f.dnAt = T;
  const free = !f.air && (f.st == "idle" || f.st == "walk" || f.st == "crouch"), can = f.st == "atk" && f.hit && f.t >= f.mv.s;
  if (free) f.dir = o.x >= f.x ? 1 : -1;
  if (b.d > 0 && canDodge(f)) { b.d = 0; return dodgeMove(f, i.x, i.y); }
  // Block button: stand and guard for as long as it is held
  if (i.g && !f.air && (free || f.st == "block") && !(b.th > 0)) {
    if (f.st != "block") { set(f, "block"); f.vx = 0; }
    f.dir = o.x >= f.x ? 1 : -1; f.t = 0; f.sn = 3; f.vx *= .7;
    return;
  }
  const rk = free || f.st == "jump" ? 0 : can ? f.rk : 99;
  if (rk == 99) return;
  if (b.u > 0 && f.c.su.k != "none" && t.mt >= 100 && rk < 5 && !f.air) {
    b.u = 0;
    return superM2(f);
  }
  if (b.t > 0 && !f.air) {
    b.t = 0;
    return tag2(f.side);
  }
  if (free && b.th > 0) {
    b.th = 0;
    return start2(f, M.TH);
  }
  if (free && b.l > 0 && b.h > 0) {
    b.l = b.h = 0;
    return start2(f, M.TH);
  }
  if (b.s > 0 && rk < 4 && (!f.c.custom || f.c.act.some(Boolean)) && (!f.air || f.c.custom && f.st != "fall")) {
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
      const leap = free && T - (f.dnAt || -99) < 9; f.vy = f.rk == 3 && !free ? -12.5 : leap ? -14.6 : -11.6; puff2(f.x, -1, leap ? 6 : 3, leap ? 9 : 6); if (leap) ghost(f);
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
  if (m.spell && t == m.s) castSpell(f, m.spell);
  if (m.bfx && t == m.s) m.bfx(f);
  if (m.pop && t == m.s && f.c.tiny) { revert(f); burst2(f.x, f.y - 60, "#8affd8", 40); shake = 8; }
  if (m.sup && SUPERFX[m.sup] && t == m.s) SUPERFX[m.sup](f);
  if (m.sky && t == m.s) fire({ s: f.side, x: o.x, y: -300, vx: 0, vy: 24, g: 0, r: 24, d: 84, l: 40, k: "thunder", tint: m.tint || "", c: m.tint || f.c.glow, c2: f.c.b, t: 0, el: "bolt" });
  if (t == m.s) {
    if (m.sh && !m.sh.gap) shoot2(f, m.sh);
    if (m.call) summon(f, m.call);
    if (m.ward) raise(f, m.ward);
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
  if (m.sup == "rain" && t >= m.s && t < m.s + m.a && (t - m.s) % 6 == 0) fire({ s: f.side, x: o.x + (R() - 0.5) * 130, y: -280, vx: 0, vy: 7.5, g: 0.15, r: 15, d: 34, l: 90, k: f.c.sp.o.kind == "bird" ? "letter" : f.c.sp.o.kind, tint: superTint(f), c: superTint(f) || f.c.glow, c2: f.c.b, t: 0, su: 1 });
  if (m.sup == "water" && t >= m.s && t < m.s + m.a && (t - m.s) % 11 == 0) {
    // Tsunami: a run of tall waves, with spray falling from above
    fire({ s: f.side, x: f.x - f.dir * 40, y: -44, vx: 9.5 * f.dir, r: 44, d: 58, l: 110, k: "tide", tint: superTint(f), c: superTint(f) || "#38b6ff", t: 0, su: 1, el: "water" });
    spark2(o.x + (R() - .5) * 120, -220, 8, "#8fd8ff", 4);
    shake = Math.max(shake, 5);
  }
  if (m.sup == "beam" && t >= m.s && t < m.s + m.a) {
    shake = Math.max(shake, 3);
  }
  if (m.form && t == m.s) transform(f, m.form);
  const on = t >= m.s && t < m.s + m.a;
  if (on && m.re && !m.none && (m.multi ? f.hit < m.multi && (t - m.s) % m.ev == 0 : !f.hit)) {
    const dx = (o.x - f.x) * f.dir, top = o.y - (o.st == "crouch" ? 72 : 112) * o.c.s, re = m.re * (m.re > 200 ? 1 : f.c.s) + 16 * o.c.w;
    if (dx > -14 && dx < re && reachOk(f, o, m, dx) && (m.ray && f.air || o.y > f.y - m.y1 && top < f.y - m.y0)) {
      // Hitting at speed off a web is a heavier blow that knocks the rival down
      const fast = f.web && !m.sup && Math.abs(f.vx) > 5 && swings(f);
      const r = hurt2(f, o, fast ? { ...m, d: m.d * 1.35, la: m.la || -9, kb: (m.kb || 4) + 3 } : m, f.x + f.dir * Math.min(dx, m.re * 0.8), clamp(f.y - (m.y0 + m.y1) / 2, o.y - 105, o.y - 20));
      if (r) {
        f.hit++;
        if (m.sup && f.hit == m.multi) o.air || (o.air = true, o.y = -1, o.vy = -8, o.st = "fall", o.vx = f.dir * 6);
      }
    }
  }
  if (t >= m.s + m.a + m.r && !(f.air && (m.rise || m.leap || m.air))) set(f, f.air ? "jump" : "idle");
}
function move2(f) {
  // Slowed fighters run their timers two steps in three
  if (!(f.slow > 0 && T % 3 == 0)) f.t++;
  status(f);
  magicStatus(f);
  moveStep(f);
  if (f.prison > 0) return;
  if (f.inv > 0) f.inv--;
  if (f.fl > 0) f.fl--;
  if (f.supT > 0) f.supT--;
  if (f.st == "atk") mstep2(f);
  // Flight ends when the power is gone, and nobody can leave the top of the screen
  if (f.flying && !(f.c.fly || f.c.beast == "hawk" || WINGS[airOf(f)])) f.flying = false;
  if (f.air && f.y < -175) { f.y = -175; f.vy = Math.max(f.vy, 0); }
  if (f.air) {
    f.vy += f.st == "fall" ? 0.5 : f.flying ? 0 : f.mv && f.mv.ray ? 0.12 : 0.58;
    f.y += f.vy;
    f.x += f.vx;
    if (f.y >= 0 && f.vy > 0) {
      f.y = 0;
      f.air = false;
      if (f.st == "fall" && f.spike) {
        f.spike = 0; f.y = -1; f.air = true; f.vy = -7.6; f.t = 0; shake = Math.max(shake, 10); noise2(0.18, 0.7, 110); puff2(f.x, -2, 8, 11, 4); burst2(f.x, -4, "#ffe0a0", 34);
      } else if (f.st == "fall") {
        puff2(f.x, -2, 6, 9, 3);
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
        if (f.vy > 5) puff2(f.x, -1, 4, 6, 2.2);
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
  // Thrown hard into the edge of the arena: rebound once
  if (f.st == "fall" && Math.abs(f.vx) > 6 && !f.walled && (f.x < 29 || f.x > SW - 29)) { f.walled = 1; f.vx *= -.55; f.vy = Math.min(f.vy, -5); shake = Math.max(shake, 9); stop = Math.max(stop, 5); burst2(f.x, f.y - 60, "#ffffff", 34); noise2(0.16, 0.6, 160); }
  if (f.st == "idle" || f.st == "down") f.walled = f.bounced = f.spike = 0;
  f.x = clamp(f.x, 28, SW - 28);
}
// Animation: each state picks a target pose, then every joint swings toward it on its own spring.
// Wind-ups lean the wrong way first, strikes snap past the target, recoveries settle.
const STRIKE3 = { 2: "cross", 3: "hook" };
function pose2(f) {
  // A power can pose the body itself, one tick at a time
  if (f.act) { const q = f.act; f.act = null; if (f.st != "hit" && f.st != "fall" && f.st != "down") { f.p = f.p.map((o, i) => o + (q[i] - o) * .62); f.kfK = ""; f.wv = (f.wv || 0) * .84 + ((f.actV || 0) - (f.wnd || 0)) * .09; f.wnd = clamp((f.wnd || 0) + f.wv, -9, 9); f.rot = 0; return; } }
  let n = "idle";
  const m = f.st == "atk" ? f.mv : null;
  if (m) {
    const act = f.t >= m.s && f.t < m.s + m.a + 5; n = f.t < m.s ? m.w : act ? m.p : m.cr ? "crouch" : f.air ? "drop" : "idle";
    // Bare-handed taps alternate fists instead of repeating one jab
    if (n == "jab" && m.handSlot == null && m.rk == 1 && !m.hv && !m.sh && STRIKE3[f.ch]) n = STRIKE3[f.ch];
  } else if (f.st == "jump") n = f.flying && Math.abs(f.vx) > 1.2 ? "fly" : f.vy < -4 ? "rise" : f.vy > 3.5 ? "drop" : "jump";
  else if (f.st == "hit") { n = f.big ? "reel" : f.low ? "gut" : "hit"; }
  else n = { walk: "idle", fall: "fall", down: "fall", crouch: "crouch", block: "block", win: "win" }[f.st] || "idle";
  if ((f.st == "walk" || f.st == "crouch") && f.ix * f.dir < 0) {
    const d = opp(f);
    if (d.st == "atk" && Math.abs(d.x - f.x) < 160) n = f.st == "crouch" ? "crouch" : "block";
  }
  n = poseFor(f, n);
  let q = [...(P[n == "idle" && f.c.stance || n] || P.idle)];
  if (m?.handSlot == 1 && n != "idle" && n != "crouch") [q[1], q[2], q[3], q[4]] = [q[3], q[4], q[1], q[2]];
  if (n == "idle" || n == "crouch" || f.st == "win" || f.st == "jump") q = breathe(q, Math.floor((T + f.side * 31) / 9) * 9, n == "crouch" ? .6 : 1);
  if (f.st == "walk") {
    // A real step: the swinging leg bends at the knee, the planted leg straightens, shoulders counter
    const ph = (f.step = (f.step || 0) + .062 * Math.min(5, Math.abs(f.vx)) * Math.sign(f.vx || 1) * f.dir), ph8 = Math.round(ph / TAU * 8) * TAU / 8, s = Math.sin(ph8), c = Math.cos(ph8);
    q[0] += .05 + Math.abs(f.vx) * .012 * Math.sign(f.vx * f.dir); q[5] = .1 + s * .62; q[6] = q[5] - .14 - Math.max(0, c) * .95; q[7] = .1 - s * .62; q[8] = q[7] - .14 - Math.max(0, -c) * .95;
    q[1] -= s * .2; q[2] -= s * .12; q[3] += s * .22; q[4] += s * .14;
  }
  if (f.st == "fall") { const w = Math.sin(T * .22) * .3; q[1] += w; q[3] -= w; q[5] += w * .8; q[7] -= w * .8; }
  if (m && m.multi && !m.ray && m.sup != "beam" && f.t > m.s) {
    const s = (T >> 2) % 3;
    if (s) q = [...P[s == 1 ? "cross" : "hook"]];
  }
  // Key frames, held: a strike snaps out past its mark, freezes there, then settles; everything else
  // moves through two drawn in-betweens. No sliding between poses.
  const hit = m && f.t >= m.s && f.t < m.s + m.a, key = n + (hit ? "!" : "") + (m ? f.ai2 || "" : "");
  if (f.kfK != key) { f.kfK = key; f.kfN = 0; f.kfT = 0; }
  const ride = mountOf(f.c);
  if (ride == "bike") f.cycleSpin = ((f.cycleSpin || 0) + f.vx * f.dir / 20) % TAU;
  if (f.st != "fall" && f.st != "down") {
    const steering = !m && ["idle", "walk", "jump", "crouch"].includes(f.st);
    q = mountPose(q, ride, f.c, steering ? f : null);
  }
  if (f.st == "walk" || m && m.multi) { f.p = q; f.kfT = 0; f.kfN = 9; }
  else if (--f.kfT <= 0) {
    const N = f.kfN++, set = (z) => { f.p = f.p.map((o, i) => o + (q[i] - o) * z); };
    if (hit) { set(N ? 1 : 1.16); f.kfT = N ? 4 : 3; }
    else if (m && f.t < m.s) { set(N ? 1 : .6); f.kfT = 2; }
    else if (f.st == "hit" || n == "block") { set(1); f.kfT = 4; }
    else { set(N == 0 ? .45 : N == 1 ? .8 : 1); f.kfT = N < 2 ? 3 : 5; }
  }
  // Cloth and hair trail behind the body and swing past it
  const push = f.vx + (m && f.t >= m.s && f.t < m.s + m.a ? f.dir * 5 : 0); f.wv = (f.wv || 0) * .84 + (push - (f.wnd || 0)) * .09; f.wnd = clamp((f.wnd || 0) + f.wv, -9, 9);
  // Squash and stretch: long on the way up, short on landing
  const want = f.air ? clamp(Math.abs(f.vy) * .007, 0, .08) : m && f.t < m.s && m.d > 60 ? -.03 : 0; if (f.wasAir && !f.air && f.st != "down") f.sqv = -.05; f.wasAir = f.air; f.sqv = (f.sqv || 0) * .7 + (want - (f.sq || 0)) * .26; f.sq = clamp((f.sq || 0) + f.sqv, -.13, .12);
  const r = f.st == "down" ? -1.5 : f.st == "fall" ? clamp(-0.5 - f.vy * 0.09, -1.5, -0.2) : 0;
  f.rot = f.flip > 0 ? -(26 - f.flip) / 26 * TAU : lerp(f.flip === 0 && Math.abs(f.rot) > 3 ? 0 : f.rot, r, 0.25);
}
function shots2() {
  for (const p of pr) {
    p.t++;
    p.l--;
    p.vy += p.g;
    if (p.tw == "boomer") p.vx -= (p.dir0 = p.dir0 || Math.sign(p.vx)) * .42;
    if (p.k == "shield") p.vx -= (p.dir0 = p.dir0 || Math.sign(p.vx)) * 0.24;
    p.x += p.vx;
    p.y += p.vy;
    if (p.k == "bubble") p.y += Math.sin(p.t * 0.1) * 0.5;
    const o = A(1 - p.s), h = o.st == "crouch" ? 72 : 112;
    if (Math.abs(p.x - o.x) < p.r + 17 * o.c.w && p.y + p.r > o.y - h * o.c.s && p.y - p.r < o.y) {
      if (o.mirror > 0 && !p.su && !p.ref) { p.ref = 1; p.s = o.side; p.vx *= -1.15; p.vy = 0; p.tr.length = 0; continue; }
      const hr = hurt2(A(p.s), o, { school: p.school, d: p.d, st: 20, kb: p.su ? 1 : 4, vx: p.vx, rk: p.su ? 5 : 4, el: p.el }, p.x, p.y, true);
      if (hr && p.on) p.on(o, p, hr);
      if (hr == "b" && o.c.shield && !p.su && !p.ref) { p.ref = 1; p.s = o.side; p.vx *= -1.15; p.vy = 0; p.tr = []; }
      else if (hr) p.l = 0;
    }
    if (p.y > 0 && (p.g || p.vy > 1 && !p.own || p.vy > 1 && p.k == "thunder" || p.own && p.y > 8)) {
      p.l = 0;
      spark2(p.x, 0, 7, p.c, 3);
    }
    if (p.x < -20 || p.x > SW + 20) p.l = 0;
    for (const q of pr) if (q.s != p.s && q.l > 0 && p.l > 0 && Math.abs(p.x - q.x) < p.r + q.r && Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r) {
      if (!p.su) p.l = 0;
      if (!q.su) q.l = 0;
      burst2(p.x, p.y, "#fff", 22);
      S.block();
    }
  }
  sweep(pr, spareShots);
}
function fight2() {
  T++;
  if (noteT > 0) noteT--;
  if (!padOpen && (ed[0].st || ed[1].st)) {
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
  sweep(fx, spare);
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
  if (phase == "over" && wins[winner] < need) {
    teams[1 - winner].in = mk();
    buf[1 - winner] = {};
    if (pt > 70 && A(winner).st != "win" && !A(winner).air) set(A(winner), "win");
    if (pt > 170) return nextRound();
  }
  if (phase == "over" && wins[winner] >= need) {
    const w = A(winner), l = A(1 - winner);
    if (!fin) {
      teams[1 - winner].in = mk();
      buf[1 - winner] = {};
      if (pt < 170 && l.st == "down" && mode != "demo") {
        msg = "Finality! Press Special or Super";
        msgT = 2;
        const b2 = buf[winner];
        const auto = mode != "vs" && winner == 1;
        if (b2.s > 0 || b2.u > 0 || auto && pt > 90) {
          fin = { t: 0, ...finOf(w.c) };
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
      finStep(w, l);
      pose2(l);
      pose2(w);
      w.t++;
      T;
      if (fin.t > FEND) return done2();
      cams2();
      return;
    }
  }
  for (const t of teams) {
    if (t.cd > 0) t.cd--;
    if (t.cT > 0) t.cT--;
    for (const n of t.m) if (n != t.m[t.a]) {
      if (n.hp > 0 && n.hp < n.red) n.hp = Math.min(n.red, n.hp + 0.35);
      n.fl = 0;
    }
  }
  for (const t of teams) if (A(teams.indexOf(t)).st == "hit" || A(teams.indexOf(t)).st == "fall") t.cT = Math.max(t.cT, 3);
  const a = A(0), b = A(1);
  for (const f of [a, b]) if (f.hp > 0 && !(phase == "over" && f.st == "win")) ctl2(f);
  else f.ix = 0;
  for (const f of [a, b]) move2(f);
  shots2();
  summonStep();
  magicStep();
  if (!a.air && !b.air && a.st != "down" && b.st != "down" && !(a.mz && a.mz.k == "dodge") && !(b.mz && b.mz.k == "dodge")) {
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
        if (nextUp(teams[s])) {
          pr = [];
          magicClear();
          tag2(s, true);
          say2(short(A(s).c.n) + " tags in", 60);
        } else {
          phase = "over";
          pt = 0;
          winner = 1 - s;
          wins[winner]++;
          pr = [];
          magicClear();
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
          pt = ++wins[winner] < need ? 0 : 170;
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
  cam = lerp(cam, clamp((a.x + b.x) / 2 - VW / 2 + (a.vx + b.vx) * 3, 0, SW - VW), 0.1);
  camY = lerp(camY, clamp(-Math.min(a.y, b.y) * .24 - 8, 0, 34), .1);
}
function done2() {
  if (mode == "demo") {
    scene = "title";
    return;
  }
  if (tour) {
    if (winner == 0) {
      sv.w++;
      if (tour.i == 2) { sv.t++; sv.tour = null; } else sv.tour = { i: tour.i + 1, me: pick[0], op: tour.op, rounds: match.rounds };
    } else sv.l++;
    save();
  }
  scene = "result";
  T = 0;
  cur = 0;
}
