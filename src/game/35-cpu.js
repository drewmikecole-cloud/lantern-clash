// Computer opponent. It fights like the class it is: want is the distance it likes, press how hard it goes forward, dodge and
// block how it defends, spec how often it reaches for a power, trick how often it does something you didn't expect.
const CPUWAY = {
  even: { want: 100, press: .6, dodge: .3, block: .6, spec: .3, trick: .12 }, brute: { want: 60, press: .92, dodge: .32, block: .42, spec: .3, trick: .05, thr: .22 }, rush: { want: 60, press: .9, dodge: .65, block: .4, spec: .32, trick: .15 },
  archer: { want: 270, press: .35, dodge: .45, block: .4, spec: .5, trick: .1 }, caster: { want: 215, press: .42, dodge: .35, block: .5, spec: .48, trick: .12 }, trick: { want: 160, press: .55, dodge: .55, block: .25, spec: .44, trick: .42 },
  guard: { want: 110, press: .45, dodge: .12, block: .9, spec: .35, trick: .05 }, blade: { want: 80, press: .8, dodge: .55, block: .42, spec: .3, trick: .15 }, grab: { want: 150, press: .6, dodge: .3, block: .4, spec: .5, trick: .15, thr: .2 }
};
const CPUTAG = { trick: "trick", wiz: "caster", symb: "grab", metal: "caster", stone: "caster", elast: "grab", brute: "brute", speed: "rush", feral: "rush", prowl: "trick", force: "caster", shielder: "guard", blade: "blade", archer: "archer", ring: "caster", magic: "caster", elem: "caster" }, CPUBUILT = { kettle: "brute", grobb: "brute", quill: "blade", luma: "caster", tempo: "rush", gnomon: "trick", lou: "brute", brinna: "even" };
const CPUWEP = { bow: "archer", rifle: "archer", pistol: "archer", twin: "archer", blaster: "archer", armblast: "archer", spellbolt: "caster", sigilw: "trick", smokeb: "trick", metalw: "caster", tentw: "grab", firebeam: "caster", fireblast: "caster", great: "brute", hammer: "brute", axe: "brute", crowbar: "brute", grower: "brute", rod: "caster", wand: "caster", claws: "rush", knife: "rush", arms: "grab", shieldw: "guard", webline: "grab", webshot: "trick" };
const wayOf = (c) => {
  if (c.way) return c.way; const d = c.custom, n = {}, add = (k, v) => { if (k) n[k] = (n[k] || 0) + v; }; if (!d) return c.way = CPUBUILT[c.id] || "even"; if (c.beast) return "brute";
  for (const k of d.pw) { const q = ABILITIES[k]; if (!q) continue; for (const t in CPUTAG) if (q[t]) add(CPUTAG[t], 1); if (/^(laser|chest|fists|eblast|lblast|tblast|fire|bolt|water|tide)$/.test(k)) add("caster", .6); }
  add(CPUWEP[d.wp], 2); if (WEAPONS[d.wp] && !WEAPONS[d.wp][5] && d.wp != "none" && !CPUWEP[d.wp]) add("blade", 1.6); add({ power: "brute", swift: "rush", boxer: "rush" }[d.style], 1.2);
  const top = Object.entries(n).sort((x, y) => y[1] - x[1])[0]; return c.way = top && top[1] >= 1.5 ? top[0] : "even";
};
// Powers are chosen by what has worked: every use is scored by whether the rival lost health soon after, near and far apart
const cpuSpecial = (f, a, o, d) => {
  const act = f.c.custom && !f.c.beast ? f.c.act : null; if (!act) return R() < .6 ? [0, 0] : [0, 1]; const mem = a.mem ||= {}, far = d > 150 ? "F" : "N"; let best = -1, bi = null;
  for (let i = 0; i < 4; i++) { const id = slotPick(act, i, false), q = ABILITIES[id]; if (!q || q.kind == "beast" && f.c.beast || q.spell && f.cds && f.cds[q.spell] > 0 || i && !act[i]) continue; const m = mem[id + far] || [0, 0], v = (m[1] + 1.2) / (m[0] + 2) + R() * .45; if (v > best) { best = v; bi = i; a.used = [id + far, T, o.hp]; } }
  return bi == null ? null : [[0, 0], [f.dir, 0], [0, 1], [-f.dir, 0]][bi];
};
function cpu2(side) {
  const t = teams[side], f = A(side), o = opp(f), a = t.ai, lv = t.lv, b = buf[side], d = Math.abs(o.x + (o.fadeT > 0 ? Math.sin(T * .04) * 220 : 0) - f.x), fw = o.x > f.x ? 1 : -1, hitU = R() < [0.35, 0.62, 0.88][lv], W3 = CPUWAY[wayOf(f.c)] || CPUWAY.even, sharp = [.35, .75, 1][lv];
  if (a.used && T - a.used[1] > 75) { const m = (a.mem[a.used[0]] ||= [0, 0]); m[0]++; if (o.hp < a.used[2]) m[1]++; a.used = null; }
  // Follow up on hits
  if (f.st == "atk" && f.hit && f.t == f.mv.s + 2 && hitU) {
    if (f.rk == 1) b[R() < 0.6 ? "h" : "l"] = 6, a.y = R() < 0.45 ? 1 : 0;
    else if (f.rk == 2) R() < 0.5 ? (a.y = 1, b.h = 6) : b.s = 6;
    else if (f.rk == 3) R() < 0.6 ? (a.y = -1, a.t = 6) : b.s = 6;
    else if (f.rk == 4 && t.mt >= 100 && R() < 0.6) b.u = 6;
  }
  if (f.air && f.st == "jump" && d < 90 && f.vy > -4 && R() < 0.12) b[R() < 0.5 ? "l" : "h"] = 5;
  const free = !f.air && (f.st == "idle" || f.st == "walk" || f.st == "crouch"), set3 = (x, y, n) => { a.x = x; a.y = y; a.t = n; }, dodge = (x, y) => { set3(x, y, 6); b.d = 6; };
  // One look at each attack or shot as it starts: get out of the way, guard, or take it. How well depends on the difficulty.
  const shot = pr.find((p) => p.s != side && (f.x - p.x) * p.vx > 0 && Math.abs(p.x - f.x) < 70 + Math.abs(p.vx) * 11), key3 = shot ? shot : o.st == "atk" && !o.mv.none && d < 150 + (o.mv.re > 200 ? 300 : 0) ? o.mv : null;
  if (key3 && key3 != a.seen && free) {
    a.seen = key3; if (R() < [.22, .5, .78][lv]) { if (R() < W3.dodge / (W3.dodge + W3.block)) { const r = R(); shot || W3.want < 100 ? dodge(fw, shot && r < .5 ? -1 : 0) : r < .45 ? dodge(-fw, 0) : r < .75 ? dodge(-fw, -1) : dodge(fw, r < .9 ? 0 : -1); } else set3(-fw, R() < .3 ? 1 : 0, 14); }
  } else if (!key3) a.seen = null;
  // Punish a miss
  if (free && o.st == "atk" && !o.mv.none && !o.hit && o.t > o.mv.s + o.mv.a && d < 110 && a.pun != o.mv && R() < sharp) { a.pun = o.mv; b[R() < .5 ? "h" : "l"] = 6; a.x = R() < .5 ? fw : 0; }
  if (--a.t <= 0) {
    set3(0, 0, [26, 15, 8][lv] + R() * 10 | 0); const r = R(), spec = () => { const v = cpuSpecial(f, a, o, d); if (!v) return false; a.x = v[0]; a.y = v[1]; a.t = 4; b.s = 5; return true; }, fallen = o.st == "down" || o.st == "fall";
    const sup = t.mt >= 100 && !fallen && f.c.su.k != "flurry" && (d < 380 && o.st != "block") && R() < (o.st == "hit" || o.st == "atk" ? .3 : .1) * (t.mt >= 200 ? 1.6 : 1) * sharp;
    if (sup) b.u = 5;
    else if (free && R() < W3.trick * .3) { const q = R(); q < .4 ? dodge(fw, d < 120 ? 0 : -1) : q < .7 ? dodge(-fw, 0) : set3(fw, -1, 5); }
    else if (d > W3.want + 110 && f.c.custom && dashOf(f) && R() < .25) dashMove(f, fw);
    // Keep to the favorite distance: close in, or back away and shoot
    else if (d > W3.want + 60) { if (r < W3.spec && spec()); else if (W3.want < 130 && d < 300 && r < W3.spec + .28 * sharp && canDodge(f)) dodge(fw, R() < .3 ? -1 : 0); else if (r < W3.spec + .14) set3(fw, -1, 5); else a.x = fw; }
    else if (d < W3.want - 70 && W3.want > 150) { r < .3 ? dodge(-fw, r < .12 ? -1 : 0) : r < .5 ? (b.h = 5, a.y = 1) : r < .62 ? b.l = 5 : r < .8 && spec() ? 0 : a.x = -fw; if (a.x == -fw) a.t += 10; }
    else if (d > 100) { if (r < W3.spec * 1.1 && spec()); else if (r < .3 + W3.press * .5) a.x = fw; else if (r < .92) { if (W3.want > 150) heavyWp(f.c.custom || {}) == "rod" ? b.h = 5 : (WEAPONS[(f.c.custom || {}).wp] || [])[5] ? b[R() < .6 ? "l" : "h"] = 5 : a.x = 0; else set3(fw, -1, 5); } else a.x = -fw; }
    else if (R() < [0.5, 0.75, 0.95][lv]) { if (R() < (W3.thr || .06) + (o.st == "block" ? .3 : 0)) b.th = 5; else r < 0.38 ? b.l = 5 : r < 0.56 ? b.h = 5 : r < 0.68 ? (a.y = 1, b.l = 5) : r < 0.78 ? (a.y = 1, b.h = 5) : r < .78 + W3.spec * .5 ? spec() || (b.l = 5) : a.x = -fw; }
    if (f.hp < f.c.hp * 0.28 && R() < 0.12) b.t = 5;
  }
  return { ...mk(), x: a.x, y: a.y };
}
