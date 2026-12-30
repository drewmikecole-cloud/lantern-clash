const LASH_WEAPONS = {
  stingtail: ["Scorpion Tail", "Stinger", "stingerlock", "Stinger Lock", "#a8ed63", "The armored tail jabs on Light, sweeps on Heavy, and launches on Down + Heavy."],
  flamechain: ["Flaming Chains", "Chain Warden", "infernocoil", "Inferno Coil", "#ff7325", "Light cracks one chain. Heavy sweeps both and burns the rival. Down + Heavy launches."]
};
const LASH_SKILLS = {
  stingjab: ["Needle Jab", "A quick long-range stinger thrust.", "stingtail", "jab", 61, 224],
  stingsweep: ["Tail Sweep", "Sweep low at the rival’s feet.", "stingtail", "sweep", 77, 203],
  stinglift: ["Stinger Lift", "Flick the rival upward with the tail.", "stingtail", "lift", 69, 168],
  chainwhip: ["Ember Whip", "Crack a burning chain from a distance.", "flamechain", "jab", 57, 263],
  chainsweep: ["Cinder Sweep", "A low sweep with two burning chains.", "flamechain", "sweep", 77, 223],
  chainlift: ["Chain Uppercut", "Catch and launch the rival in a rising arc.", "flamechain", "lift", 70, 177]
};
const lashColor = (d, weapon) => d?.pcol?.[weapon] || LASH_WEAPONS[weapon][4];
const stingerPlate = (d) => d?.pcol?.stingPlate || d?.wc || "#b9acc4";
const stingerJoint = (d) => d?.pcol?.stingJoint || shade2(d?.wc || "#b9acc4", -.46);
const tailArmed = (d) => d && (d.wp == "stingtail" || heavyWp(d) == "stingtail");
const lashStinger = (g, x, y, angle, color, shell) => {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  pg(g, [-7, -7, 7, -8, 16, -5, 29, 2, 8, 5, -7, 7], shell, 1.6);
  pg(g, [3, -4, 12, -3, 23, 1, 8, 2], color, 0);
  bloom(g, 12, 0, 17, color, .5);
  g.restore();
};
const drawLash = (g, pts, weapon, color, shell, t, joints) => {
  if (weapon == "stingtail") {
    line(g, pts.flat(), joints, 15);
    line(g, pts.flat(), shell, 8);
  }
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1], angle = Math.atan2(y - py, x - px);
    g.save();
    g.translate((x + px) / 2, (y + py) / 2);
    g.rotate(angle);
    const len = Math.max(4, Math.hypot(x - px, y - py) * .5);
    if (weapon == "stingtail") {
      pg(g, [-len, -6, len * .62, -5, len, 2, len * .58, 5, -len, 6], shell, 1.2);
      line(g, [-len * .75, -3.5, len * .5, -3.8], shade2(shell, .55), 1.6);
      line(g, [len * .51, -4.4, len * .76, 3.7], joints, 1.55);
    } else {
      ringAt(g, 0, 0, len * 1.42, i % 2 ? 4.5 : 2.5, "#241a25", 5.3);
      ringAt(g, 0, 0, len * 1.42, i % 2 ? 4.5 : 2.5, shell, 2.5);
      if (i % 2) {
        const size = 6 + 5 * Math.sin(t * .28 + i);
        pg(g, [-5, 1, -2, -6, 7, -9 - size, 5, -4, 7, 1, 2, 5], color, 0);
        line(g, [-1, 1, 5, -6], "#fff0a1", 1.4);
        bloom(g, 1, -1, 13, color, .43);
      }
    }
    g.restore();
  }
  if (weapon == "stingtail") {
    const [x, y] = pts.at(-1), [px, py] = pts.at(-2);
    lashStinger(g, x, y, Math.atan2(y - py, x - px), color, shell);
  }
};
const curlTail = (g, d, x, y, t) => {
  const pts = [[x, y], [x - 18, y + 6], [x - 37, y + 2], [x - 52, y - 8], [x - 61, y - 25], [x - 62, y - 43], [x - 53, y - 59], [x - 38, y - 68], [x - 20, y - 65], [x - 8, y - 58]];
  const sway = Math.sin(t * .1) * 6;
  drawLash(g, pts.map(([x0, y0], i) => [x0, y0 + sway * i / pts.length]), "stingtail", lashColor(d, "stingtail"), stingerPlate(d), t, stingerJoint(d));
};
const chainInHand = (g, d, t) => {
  const pts = [[0, 4], [3, 10], [10, 16], [15, 24], [13, 31], [6, 34], [-1, 30], [-4, 23]];
  drawLash(g, pts, "flamechain", lashColor(d, "flamechain"), d.wc, t);
};
const lashMove = (m, weapon) => {
  const lift = m == M.CH, light = m == M.L || m == M.CL || m == M.AL, chain = weapon == "flamechain";
  const kind = lift ? "lift" : light && m != M.CL ? "jab" : "sweep";
  const reach = lift ? 140 : light ? chain ? 196 : 170 : chain ? 238 : 203;
  return { ...m, s: light ? 6 : 11, a: 1, r: light ? 22 : 32, d: 0, re: 0, w: "castW", p: "cast", keep: 1,
    bfx: (f) => lashAttack(f, weapon, kind, lift ? 56 : light ? 36 : 68, reach) };
};
const lashAttack = (f, weapon, kind, damage, reach) => {
  place(f, "lashweapon", 26, { st: sst(f, lashColor(f.c.custom, weapon)), weapon, kind, reach, step: (e, o) => {
    if (hurtNow(f) || A(e.side) != f) { e.life = e.t; return; }
    if (e.t != 8) return;
    const gap = (o.x - f.x) * e.dir, height = o.y - f.y;
    if (gap < -19 || gap > reach || height < (kind == "sweep" ? -66 : -127) || height > 100) return;
    rhit(e, o, damage, { rk: 4, kb: kind == "sweep" ? 8 : 4, la: kind == "lift" ? -11 : 0, st: 23, el: weapon == "flamechain" ? "fire" : "" });
  } });
};
for (const [id, [n, t, weapon, kind, damage, reach]] of Object.entries(LASH_SKILLS)) {
  ABILITIES[id] = { n, t, kind: "beastfx", s: 9, r: 29, [weapon]: true, go: (f) => lashAttack(f, weapon, kind, damage, reach) };
}
const lashSuper = (f, weapon) => {
  const chain = weapon == "flamechain";
  place(f, "lashsuper", 90, { st: sst(f, lashColor(f.c.custom, weapon)), weapon, x: A(1 - f.side).x, step: (e, o) => {
    if (hurtNow(f) || A(e.side) != f || e.v && (e.v != o || o.hp <= 0)) { e.life = e.t; return; }
    const t = e.t, reach = chain ? 380 : 267, gap = (o.x - f.x) * e.dir;
    if (t <= 18) e.x = f.x + e.dir * clamp(gap, 36, reach);
    if (t == 18) {
      if (gap < -12 || gap > reach || Math.abs(o.y - f.y) > 102 ||
          rhit(e, o, 35, { rk: 5, kb: 0, st: 26 }) !== true) { e.life = 31; return; }
      e.v = o;
    }
    if (!e.v) return;
    if (t > 18 && t < 63) {
      o.vx = o.vy = 0;
      if (chain) o.x = lerp(o.x, clamp(f.x + e.dir * 110, 30, SW - 30), .09);
      else { o.y = lerp(o.y, -92, .17); o.air = true; if (o.st != "fall") set(o, "fall"); }
    }
    if (t == 33 || t == 46) rhit(e, o, 31, { rk: 5, kb: 0, st: 22, el: chain ? "fire" : "" });
    if (t == 63) {
      rhit(e, o, 126, { rk: 5, kb: 10, la: -9, st: 29, el: chain ? "fire" : "" });
      shake = 14;
      burst2(o.x, o.y - 70, e.st.c1, 65);
    }
  } });
};
SUPERFX.stingerlock = (f) => lashSuper(f, "stingtail");
SUPERFX.infernocoil = (f) => lashSuper(f, "flamechain");
const lashPaths = (g, e, endX, endY, amount, pair) => {
  const f = e.f, chain = e.weapon == "flamechain", color = e.st.c1, dir = e.dir;
  for (const i of chain && pair ? [0, 1] : [0]) {
    const [hx, hy] = chain ? handOf2(f, i) : [f.x - dir * 18, f.y - 55];
    const x = lerp(hx, endX, amount), y = lerp(FL + hy, endY + i * 18, amount);
    const n = Math.max(8, Math.ceil(Math.abs(x - hx) / 15));
    const pts = Array.from({ length: n + 1 }, (_, j) => {
      const u = j / n, bend = Math.sin(u * Math.PI) * (chain ? (i ? 36 : -44) : -55);
      return [lerp(hx, x, u), lerp(FL + hy, y, u) + bend];
    });
    const d = f.c.custom;
    drawLash(g, pts, e.weapon, color, chain ? d?.wc || "#b9acc4" : stingerPlate(d), e.t + i * 7, chain ? undefined : stingerJoint(d));
  }
};
GFX.lashweapon = (g, e) => {
  const f = e.f, amount = clamp(Math.min(e.t / 8, (e.life - e.t) / 13), 0, 1);
  const y = FL + f.y - (e.kind == "lift" ? 139 : e.kind == "sweep" ? 35 : 79);
  lashPaths(g, e, clamp(f.x + e.dir * e.reach * .87, 28, SW - 28), y, amount, e.kind != "jab");
};
GFX.lashsuper = (g, e) => {
  const t = e.t, v = e.v, amount = clamp(Math.min(t / 18, (e.life - t) / 17), 0, 1);
  const target = v && t < 70, x = target ? v.x : e.x, y = FL + (target ? v.y : 0) - 73;
  lashPaths(g, e, x, y, amount, true);
  if (target && t < 63) {
    const c = e.st.c1, z = 1 + Math.sin(t * .18) * .08;
    for (let i = -1; i <= 1; i++) ringAt(g, x, y + i * 17, 31 * z, 10, c, 2.4);
    bloom(g, x, y, 65, c, .5);
  }
  if (v && t >= 63) blastAt(g, v.x, FL + v.y - 69, t - 63, e.st.c1, 87);
};
