// Two eye beams route through fixed corners, then converge on the aimed point.
const PRISM_COLOR = "#ff3657";
const prismColor = (f) => f.c.custom?.pcol?.prism || PRISM_COLOR;
const prismCast = (f, { reach, damage, route = "high", travel = 13, launch = false, superHit = false }) => {
  const o = A(1 - f.side), dist = (o.x - f.x) * f.dir;
  const near = dist >= -12;
  const x = clamp(near ? f.x + f.dir * Math.min(dist, reach) : f.x + f.dir * reach, 26, SW - 26);
  const y = clamp(o.y - 72, f.y - 210, f.y - 32);
  const c = superHit ? superTint(f) || prismColor(f) : prismColor(f);
  const st = { ...sst(f, c), sup: superHit };
  place(f, "prismray", travel + 15, { st, x, y, route, travel, step: (e, rival) => {
    if (e.t <= travel && (A(e.side) != f || hurtNow(f))) { e.life = e.t; return; }
    if (e.t != travel) return;
    if (near && rival == o && Math.abs(o.x - x) < 50 && Math.abs(o.y - 72 - y) < 55) {
      rhit(e, o, damage, { rk: superHit ? 5 : 4, kb: launch ? 3 : superHit ? 1 : 6, la: launch ? -10 : 0, st: 21 });
    }
    spark2(x, y, launch ? 16 : 9, c, 5);
  } });
};
const prismMove = (m) => {
  const launch = m == M.CH, heavy = !launch && (m == M.H || m == M.AH || m == M.FH);
  return { ...m, s: heavy ? 13 : 8, a: 1, r: heavy ? 31 : 25, d: 0, re: 0, w: "eyes", p: "eyes", keep: 1,
    bfx: (f) => prismCast(f, { reach: heavy ? 550 : launch ? 228 : 310, damage: heavy ? 64 : launch ? 49 : 33, route: launch ? "low" : heavy ? "split" : "high", travel: heavy ? 15 : 10, launch }) };
};
const PRISM_SKILLS = {
  prismcross: ["Cross Angle", "Cross both beams before they converge.", 13, 28, { reach: 445, damage: 58, route: "split" }],
  prismrise: ["Floor Route", "Lasers cut down, then launch the rival upward.", 11, 26, { reach: 285, damage: 57, route: "low", launch: true }],
  prismreach: ["Long Angle", "A slower shot with a long reach.", 18, 35, { reach: 690, damage: 79, travel: 19 }]
};
for (const [id, [n, t, s, r, shot]] of Object.entries(PRISM_SKILLS)) {
  ABILITIES[id] = { n, t, s, r, kind: "beastfx", prism: true, go: (f) => prismCast(f, shot) };
}

SUPERFX.prismstorm = (f) => {
  place(f, "prismcharge", 79, { st: sst(f, prismColor(f)), step: (e) => {
    if (A(e.side) != f || hurtNow(f)) { e.life = e.t; return; }
    if (e.t == 5 || e.t == 23 || e.t == 41) {
      const last = e.t == 41, route = last ? "split" : e.t == 23 ? "low" : "high";
      prismCast(f, { reach: 615, damage: last ? 112 : 50, route, superHit: true, launch: last });
    }
  } });
};
const prismEyes = (f) => eyesOf(f).map(([x, y]) => [f.x + f.dir * x, FL + f.y + y]);
const prismRoute = (eye, x, y, route, i, dir) => {
  const [ex, ey] = eye, lane = i ? 1 : -1, dx = x - ex;
  const span = Math.max(65, Math.abs(dx)), loft = Math.min(66, 34 + span * .11);
  const turn = (f, v) => [clamp(ex + dx * f + dir * lane * 8, 16, SW - 16), v];
  const top = Math.min(ey, y) - loft, bottom = Math.min(FL - 8, Math.max(ey, y) + loft);
  const level = route == "low" || route == "split" && i == 1 ? bottom : top;
  return [eye, turn(.23, level + lane * 10), turn(.49, level + lane * 10), turn(.62, lerp(level, y, .68) + lane * 12), turn(.79, y + (level < y ? -24 : 23) + lane * 8), [x, y + lane * 5]];
};
GFX.prismray = (g, e) => {
  const t = e.t;
  const c = e.st.c1, hi = mixHex(c, "#ffffff", .8), flight = Math.min(1, t / e.travel);
  const fade = 1 - clamp((t - e.travel - 3) / 12, 0, 1);
  g.globalAlpha *= fade;
  g.lineCap = "butt";
  g.lineJoin = "miter";
  const z = e.st.sup ? 1.2 : 1;
  prismEyes(e.f).forEach((eye, i) => {
    const path = prismRoute(eye, e.x, FL + e.y, e.route, i, e.dir);
    const at = flight * (path.length - 1);
    for (const [width, color] of [[12, shade2(c, -.43)], [6, c], [2.1, hi]]) {
      g.beginPath();
      g.moveTo(...path[0]);
      for (let j = 1; j < path.length && j - 1 < at; j++) {
        const k = Math.min(1, at - j + 1), [ax, ay] = path[j - 1], [bx, by] = path[j];
        g.lineTo(lerp(ax, bx, k), lerp(ay, by, k));
      }
      g.strokeStyle = color;
      g.lineWidth = width * z;
      g.stroke();
    }
    bloom(g, ...eye, 22, c, .75);
    dot(g, ...eye, 3, hi);
  });
  if (flight == 1) bloom(g, e.x, FL + e.y, 48 * z, c, .85);
};
GFX.prismcharge = (g, e) => {
  if (e.t > 48) return;
  for (const [x, y] of prismEyes(e.f)) {
    bloom(g, x, y, 24, e.st.c1, .8);
    dot(g, x, y, 3.5, "#fff5f5");
  }
};
