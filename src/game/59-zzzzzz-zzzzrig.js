const RIG_METAL = "#aebcd5", RIG_JOINT = "#414760", RIG_LIGHT = "#ff8062";
const rigEquipped = (d) => d && (d.wp == "arms" || heavyWp(d) == "arms");
const rigPalette = (d) => [d?.pcol?.rigMetal || d?.wc || RIG_METAL, d?.pcol?.rigJoint || RIG_JOINT, d?.pcol?.rigLight || RIG_LIGHT];
const rigLink = (g, start, elbow1, elbow2, end, colors, width, grip, t) => {
  const [metal, joint, light] = colors, pts = [];
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const count = clamp(Math.round(length / 10) + 5, 9, 22);
  for (let i = 0; i <= count; i++) {
    const u = i / count, v = 1 - u;
    pts.push([0, 1].map((k) => v ** 3 * start[k] + 3 * v * v * u * elbow1[k] + 3 * v * u * u * elbow2[k] + u ** 3 * end[k]));
  }
  line(g, pts.flat(), joint, width * 1.55);
  for (let i = 1; i <= count; i++) {
    const [a, b] = [pts[i - 1], pts[i]], r = width * (.72 + .28 * (1 - i / count));
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const angle = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
    g.save();
    g.translate(...a);
    g.rotate(angle);
    pg(g, [0, -r * .72, len * .84, -r * .63, len * .92, r * .43, len * .79, r * .7, 0, r * .69], metal, 1.25);
    line(g, [1.1, -r * .42, len * .67, -r * .37], shade2(metal, .55), 1.35);
    line(g, [len * .9, -r * .58, len * .91, r * .52], joint, 1.6);
    g.restore();
  }
  const prev = pts[count - 1], angle = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  g.save();
  g.translate(...end);
  g.rotate(angle);
  const spread = grip ? .64 : 1;
  for (const side of [-1, 1]) {
    pg(g, [-4, side * 3, 5, side * 5, 10, side * 13 * spread, 20, side * 11 * spread,
      23, side * 4 * spread, 15, side * 8 * spread, 9, side * 4, 4, 0], metal, 1.4);
    dot(g, 8, side * 6 * spread, 2.3, joint);
  }
  pg(g, [-8, -5, 2, -8, 10, -4, 10, 4, 2, 8, -8, 5], joint, 1.2);
  ringAt(g, 3, 0, 4.3, 4.3, metal, 2);
  dot(g, 3, 0, 2.6, light);
  bloom(g, 3, 0, 12, light, .48 + Math.sin(t * .12) * .15);
  g.restore();
};
const drawRig = (g, d, cx, cy, t, f) => {
  const colors = rigPalette(d), [metal, joint, light] = colors;
  const folded = f.air || Math.abs(f.rot || 0) > .45;
  const walking = f.st == "walk";
  const x = cx - 9, y = cy + 16, stride = walking ? Math.sin(t * .16) * 27 : 0;
  pg(g, [x - 16, y - 9, x + 8, y - 9, x + 11, y + 24, x - 16, y + 22], joint, 1.8);
  line(g, [x - 13, y + 3, x - 13, y + 16], light, 3);
  for (const side of [-1, 1]) {
    const lift = walking ? Math.max(0, Math.cos(t * .16) * side) * 15 : 0;
    const foot = [side * (folded ? 43 : 63) + stride * side, folded ? -26 : -14 - lift];
    rigLink(g, [x - 5, y + 14], [x + side * 63, y + 11], [foot[0] + side * 23, foot[1] - 38], foot, colors, 10, !folded, t);
    if (!f.rigOut) {
      const sway = Math.sin(t * .085 + side * 1.5) * 8;
      const palm = [cx + (side < 0 ? -63 : 62), cy - 23 + sway];
      rigLink(g, [x, y - 7], [cx + 75 * side, cy - 27], [palm[0] - side * 21, cy - 88], palm, colors, 8.2, false, t);
    }
  }
};
const rigMove = (m) => {
  const up = m == M.CH, light = m == M.L || m == M.CL || m == M.AL;
  return { ...m, s: light ? 6 : 11, a: 1, r: up ? 26 : light ? 22 : 31, d: 0, re: 0,
    w: "win", p: up ? "up" : "cast", keep: 1,
    bfx: (f) => rigAttack(f, up ? "lift" : light ? "jab" : "slam", light ? 39 : up ? 62 : 78, light ? 146 : up ? 136 : 212, m == M.CL) };
};
const rigAttack = (f, kind, damage, reach, low = false) => {
  const st = { ...sst(f, rigPalette(f.c.custom)[2]), sup: false };
  place(f, "rigstrike", 28, { st, kind, reach, low, step: (e, o) => {
    if (hurtNow(f) || A(e.side) != f) { e.life = e.t; return; }
    if (e.t != 8) return;
    const gap = (o.x - f.x) * e.dir, height = o.y - f.y;
    if (gap >= -24 && gap < reach && height > (low ? -52 : -115) && height < 95) {
      const launch = kind == "lift" || kind == "slam";
      rhit(e, o, damage, { rk: 4, kb: kind == "jab" ? 4 : 8, la: launch ? kind == "lift" ? -12 : -4 : 0, st: 23 });
    }
    if (kind == "slam") {
      shake = Math.max(shake, 7);
      puff2(clamp(f.x + e.dir * reach * .75, 30, SW - 30), -2, 5, 8, 3);
    }
  } });
};
const RIG_SKILLS = {
  rigpiston: ["Piston Jab", "Drive one claw straight forward.", "jab", 58, 185],
  rigslam: ["Twin Hammer", "Slam both claws down at midrange.", "slam", 86, 226],
  riglift: ["Claw Lift", "Hook the rival upward with a claw.", "lift", 71, 165]
};
for (const [id, [n, t, kind, d, re]] of Object.entries(RIG_SKILLS)) {
  ABILITIES[id] = { n, t, kind: "beastfx", s: 9, r: 30, rig: true, go: (f) => rigAttack(f, kind, d, re) };
}
SUPERFX.riglock = (f) => {
  place(f, "riglock", 93, { st: sst(f, rigPalette(f.c.custom)[2]), x: A(1 - f.side).x, step: (e, o) => {
    if (A(e.side) != f || hurtNow(f) || e.v && (e.v != o || o.hp <= 0)) { e.life = e.t; return; }
    const t = e.t, near = (o.x - f.x) * e.dir;
    if (t < 18) e.x = clamp(o.x, f.x - 285, f.x + 285);
    if (t == 20) {
      if (near < -12 || near > 290 || Math.abs(o.y - f.y) > 125 || rhit(e, o, 38, { rk: 5, kb: 0, st: 28 }) !== true) { e.life = 35; return; }
      e.v = o;
      e.y0 = o.y;
    }
    if (e.v && t >= 20 && t < 62) {
      const rise = clamp((t - 20) / 18, 0, 1), drop = clamp((t - 49) / 13, 0, 1);
      o.y = Math.min(-1, lerp(e.y0, -136, rise) * (1 - drop ** 2));
      o.air = true;
      o.vy = o.vx = 0;
      if (o.st != "fall") set(o, "fall");
      if (t == 40) rhit(e, o, 48, { rk: 5, kb: 0, st: 24 });
    }
    if (e.v && t == 62) {
      e.x = o.x;
      rhit(e, o, 132, { rk: 5, kb: 9, la: -8, st: 30 });
      shake = 20;
      burst2(e.x, -4, e.st.c1, 70);
      puff2(e.x, -5, 12, 9, 4);
    }
  } });
};
const rigReachDraw = (g, e, kind, x, y, amount) => {
  const f = e.f, colors = rigPalette(f.c.custom), dir = e.dir;
  for (const i of kind == "jab" || kind == "lift" ? [0] : [0, 1]) {
    const sx = f.x - dir * 11, sy = FL + f.y - 93 - (rigEquipped(f.c.custom) ? 31 : 0) + i * 17;
    const ex = lerp(sx + dir * 32, x + (i ? 12 : -8) * dir, amount);
    const ey = lerp(sy - 33 - i * 14, y + i * 23, amount);
    rigLink(g, [sx, sy], [sx - dir * 52, sy + (i ? 30 : -59)], [ex + dir * (34 + i * 24), ey + (i ? 27 : -57)], [ex, ey], colors, 10 + i, amount > .8, e.t);
  }
};
GFX.rigstrike = (g, e) => {
  const amount = clamp(Math.min(e.t / 8, (e.life - e.t) / 13), 0, 1), f = e.f;
  const x = clamp(f.x + e.dir * e.reach * .84, 30, SW - 30);
  rigReachDraw(g, e, e.kind, x, FL + f.y - (e.low ? 27 : e.kind == "lift" ? 143 : e.kind == "slam" ? 43 : 83), amount);
};
GFX.riglock = (g, e) => {
  const t = e.t, v = e.v, amount = clamp(Math.min(t / 18, (e.life - t) / 19), 0, 1);
  rigReachDraw(g, e, "slam", t < 62 && v ? v.x : e.x, FL + (t < 62 && v ? v.y : 0) - (t >= 62 ? 27 : 84), amount);
  if (v && t >= 62) slamFx(g, e.x, t - 62, e.st.c1, 1.35);
};
