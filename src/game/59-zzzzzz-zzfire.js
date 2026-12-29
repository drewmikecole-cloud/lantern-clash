// Fire as a weapon. Fire blast throws a fireball on each press (see tune in 60-creator.js); fire beam pours out of the hands.
const FIREWP = { fireblast: 1, firebeam: 1, firefists: 1 }, fireCol = (d) => d?.pcol?.firew || "#ff6a1a";
const emberShot = { vx: 13, vy: 0, r: 15, d: 53, life: 58, n: 1, kind: "fireball", el: "fire" };
const emberMove = (m, d) => {
  if (m == M.H || m == M.FH || m == M.AH) return { ...m, s: 9, a: 4, r: 18, re: 0, w: "cast", p: "cast", keep: 1, sh: { ...emberShot, c: fireCol(d) } };
  return { ...m, el: "fire", col: fireCol(d), bfx: (f) => emberPunchFx(f, d, m == M.CH) };
};
const EMBER_SKILLS = {
  emberflurry: { n: "Cinder Combo", t: "Three quick punches that burn.", kind: "melee", move: { s: 6, a: 16, r: 18, d: 23, re: 66, kb: 1, multi: 3, ev: 5, w: "castW", p: "jab" } },
  emberrush: { n: "Blazing Rush", t: "Dash forward with a flaming punch.", kind: "melee", move: { s: 9, a: 14, r: 20, d: 69, re: 58, go: 9, kb: 8, p: "dash" } },
  emberrise: { n: "Fire Uppercut", t: "Rise with a punch that launches the rival.", kind: "melee", move: { s: 6, a: 12, r: 24, d: 68, re: 57, rise: 1, la: -10, kb: 3, y1: 150, w: "upW", p: "up" } },
  emberspread: { n: "Ember Spread", t: "Fire three small flames at different heights.", kind: "projectile", move: { s: 11, a: 3, r: 24 }, shot: { ...emberShot, vx: 10, r: 10, d: 23, n: 3, fan: 2.2 } }
};
for (const [id, ability] of Object.entries(EMBER_SKILLS)) ABILITIES[id] = { ...ability, ember: true };

const FURNACE_BEATS = [14, 26, 38, 50], furnaceBeat = (t) => FURNACE_BEATS.findLast((at) => t >= at);
const furnaceReach = (beat) => beat == 50 ? 285 : 205;
SUPERFX.furnace = (f) => {
  place(f, "furnace", 72, { st: sst(f, fireCol(f.c.custom)), step: (e, o) => {
    const beat = furnaceBeat(e.t);
    if (!beat) return;
    const last = beat == 50, q = e.f, a = last ? 1.35 : 1.5, b = beat == 26 ? 1.4 : -.6;
    strike(q, [.16, beat == 26 ? b : a, beat == 26 ? 1 : a, beat == 26 || last ? a : b, last || beat == 26 ? a : 1, .7, -.05, -.6, -.8]);
    if (e.t != beat) return;
    shake = Math.max(shake, last ? 12 : 4);
    const dx = (o.x - q.x) * q.dir;
    if (dx > -12 && dx < furnaceReach(beat) && Math.abs(o.y - q.y) < 115) {
      rhit(e, o, last ? 126 : 34, { rk: 5, kb: last ? 9 : 1, la: last ? -10 : 0, st: 20, el: "fire" });
    }
  } });
};
GFX.furnace = (g, e) => {
  const beat = furnaceBeat(e.t);
  if (!beat || e.t - beat > 13) return;
  const last = beat == 50, fade = 1 - (e.t - beat) / 14;
  const [hx, hy] = handOf2(e.f, beat == 26 ? 1 : 0);
  const c = e.st.c1, cols = fireSet(c);
  g.globalAlpha *= fade;
  for (let i = 0; i < (last ? 9 : 5); i++) {
    const u = (i + 1) / (last ? 9 : 5), x = lerp(hx, e.f.x + e.dir * furnaceReach(beat), u * (1 - fade * .6));
    const y = FL + hy + Math.sin(i * 2.4) * 14 + (last ? u * 17 : 0);
    tongue(g, x, y + 15, (last ? 80 : 42) * (.55 + u * .45), last ? 20 : 13, e.dir * 20, cols, i);
    bloom(g, x, y, last ? 52 : 30, c, .55);
  }
};
const jetMove = (f, m, d) => {
  const big = m == M.H || m == M.FH || m == M.AH; if (!big && m != M.L && m != M.CL && m != M.AL) return m;
  return { ...m, s: big ? 9 : 4, a: big ? 26 : 8, r: big ? 14 : 8, d: 0, re: 0, go: 0, w: "cast", p: "cast", keep: 1, bfx: (q) => jetOut(q, d, { big, low: m == M.CL, air: m == M.AL || m == M.AH }) };
};
const jetOut = (f, d, o) => { const c = fireCol(d); S.proj(); place(f, "firejet", o.big ? 34 : 14, { st: { ...sst(f, c), c1: c, sup: false }, z: d.wsz || 1, far: o.big ? 640 : 215, len: 0, ...o, step: (e, v) => {
  const q = e.f; if (hurtNow(q)) { e.life = Math.min(e.life, e.t + 1); return; } e.dir = q.dir; e.len = Math.min(e.far, e.len + (o.big ? 62 : 48)); if (o.big) shake = Math.max(shake, 3);
  const y = q.y - (o.low ? 34 : 86), end = e.t > e.life - 6; if (end) return;
  for (let i = pr.length - 1; i >= 0; i--) { const p = pr[i], dx = (p.x - q.x) * q.dir; if (p.s != e.side && !p.su && dx > 0 && dx < e.len + 40 && Math.abs(p.y - y) < 34) { burst2(p.x, p.y, c, 18); pr.splice(i, 1); } }
  const tall = (v.st == "crouch" ? 72 : 112) * v.c.s, dx = (v.x - q.x) * q.dir, touch = dx > 0 && dx < e.len + 58 && y + 18 > v.y - tall && y - 18 < v.y; if (!touch) return;
  if (!o.big) { if (!e.hit) e.hit = rhit(e, v, 27, { kb: 3, st: 18, el: "fire" }); } else if (e.t >= (e.next || 0)) { e.next = e.t + 7; e.n = (e.n || 0) + 1; rhit(e, v, e.n > 3 ? 26 : 15, { kb: e.n > 3 ? 10 : 1, st: 20, el: "fire" }); }
} }); };
// Hands that are already alight
const emberPlume = (g, length, width, t, cols) => {
  const flicker = Math.sin(t * .53), curl = Math.cos(t * .37);
  for (const [s, w, c] of [[1, 1, cols[0]], [.91, .86, cols[1]], [.65, .61, cols[2]], [.38, .38, cols[3]]]) {
    const l = length * s, r = width * w;
    pg(g, [-r * .58, -r * .37, 0, -r, l * .34, -r * 1.06, l * .58, -r * (1.21 + .18 * flicker),
      l * .53, -r * .49, l, r * (-.21 + .44 * curl), l * .63, r * .49,
      l * .74, r * .98, l * .35, r * 1.18, 0, r, -r * .61, r * .42], c, 0);
  }
};
const drawEmberFist = (g, d, t, f) => {
  const cols = fireSet(fireCol(d)), m = g.getTransform(), hot = f.st == "atk";
  g.save();
  // Use the wrist origin and hold the fire upright as the arm turns.
  g.rotate(-Math.atan2(m.b, m.a) - Math.PI / 2);
  bloom(g, 5, 0, hot ? 39 : 31, cols[1], .66);
  emberPlume(g, (hot ? 47 : 35) + Math.sin(t * .38) * 5, hot ? 13 : 11, t, cols);
  for (let i = 0; i < 4; i++) {
    const u = (t * .025 + i * .247) % 1, r = 2.7 - u * 1.5;
    g.fillStyle = i % 2 ? cols[2] : cols[1];
    g.fillRect(10 + u * 34, Math.sin(t * .18 + i * 2.1) * (8 + u * 10), r, r);
  }
  g.restore();
};
const emberPunchFx = (f, d, up) => {
  const hand = () => {
    const a = handOf2(f, 0), b = handOf2(f, 1);
    return (up ? a[1] < b[1] : (a[0] - b[0]) * f.dir > 0) ? a : b;
  };
  const [x, y] = hand();
  place(f, "emberpunch", 17, { x, y, up, color: fireCol(d), step: (e) => {
    if (e.f.st == "atk" && e.t <= 6) [e.x, e.y] = hand();
  } });
};
GFX.emberpunch = (g, e, x, y) => {
  const t = e.t, fade = 1 - clamp((t - 5) / 12, 0, 1), cols = fireSet(e.color);
  g.globalAlpha *= fade;
  g.translate(x, y);
  g.scale(e.dir, 1);
  // X runs back from the knuckles so the taper reads as a motion trail.
  g.rotate(e.up ? 1.15 : Math.PI + .19);
  const reach = (e.up ? 74 : 92) * Math.min(1, .44 + t * .13);
  bloom(g, 1, 0, 47, cols[1], .76 * fade);
  emberPlume(g, reach, 16 * (.55 + fade * .45), t, cols);
  line(g, [-8, -8, -14, -3, -15, 5, -9, 10], cols[3], 3 * fade);
  for (let i = 0; i < 9; i++) {
    const u = (i + 1) / 10, r = 2.4 + (i % 3) * .85;
    const px = (u * reach + t * 1.2), py = (i % 2 ? -1 : 1) * (9 + u * 21 + t * .8);
    line(g, [px, py, px + 5 + u * 7, py + 2], cols[i % 2 ? 2 : 1], r * fade);
  }
};
const drawFireHand = (g, d, t, f) => { const cols = fireSet(fireCol(d)), m = g.getTransform(), hot = f.st == "atk"; g.save(); g.translate(0, 7); bloom(g, 0, 0, hot ? 24 : 15, cols[1], .85); g.rotate(-Math.atan2(m.b, m.a)); for (let i = 0; i < 5; i++) { const k = .74 + .26 * Math.sin(t * .22 + i * 2.1), x = (i - 2) * 3.6, h = (hot ? 25 : 17) * k * (1 - Math.abs(i - 2) * .16); for (const [z, c] of [[1, cols[1]], [.66, cols[2]], [.32, cols[3]]]) pg(g, [x - 4.4 * z, 4 * z, x - 3 * z, -h * .4 * z, x + Math.sin(t * .15 + i) * 3, -h * z, x + 3.4 * z, -h * .35 * z, x + 4.4 * z, 4 * z], c, 0); } g.restore(); };
GFX.firejet = (g, e) => {
  const f = e.f, [hx, hy] = handOf2(f, 0), x = hx + e.dir * 8, y = FL + (e.low ? f.y - 34 : hy), a = Math.min(1, (e.life - e.t) / 6), cols = fireSet(e.st.c1), L = Math.max(24, e.len - 30), R1 = (e.big ? 25 : 15) * e.z * (.3 + .7 * a), t = e.t; if (a <= 0) return;
  bloom(g, x, y, R1 * 2.6, cols[1], .9); g.save(); g.translate(x, y); g.scale(e.dir, 1);
  // Four sheets, each with its own ragged edge rolling away from the hand
  [[1.32, cols[0]], [1, cols[1]], [.64, cols[2]], [.3, "#ffffff"]].forEach(([k, c], j) => { const up = [], dn = [], n = Math.max(4, L / 22 | 0); for (let i = 0; i <= n; i++) { const u = i / n, w = R1 * k * (.42 + .58 * Math.min(1, u * 4)) * (e.big ? 1 : 1 + u * .7) * (u > .88 ? 1 - (u - .88) * 6.5 : 1), r = 1 + .24 * Math.sin(i * 1.9 - t * 1.1 + j) + .12 * Math.sin(i * 4.3 - t * 1.7); up.push([u * L, -w * r]); dn.push([u * L, w * (2 - r)]); } blob(g, [...up, [L + 16 * k, 0], ...dn.reverse()]); g.fillStyle = c; g.fill(); });
  // Licks breaking off the top, embers off the end
  for (let i = 0; i < (e.big ? 13 : 5); i++) { const u = (t * .045 + i * .618) % 1, h = R1 * (1.1 + i % 3 * .4) * (1 - u * .4); tongue(g, u * L, -R1 * .75, h, R1 * .32, 13, cols, i); } for (let i = 0; i < (e.big ? 14 : 6); i++) { const u = (t * .06 + i * .377) % 1; g.fillStyle = i % 3 ? cols[2] : cols[3]; g.fillRect(L * (.3 + u * .85), Math.sin(i * 5) * R1 * 1.6 - u * 26, 3.4 - u * 2, 3.4 - u * 2); }
  g.restore(); if (e.hit || e.n) { const o = A(1 - e.side); bloom(g, o.x, FL + o.y - 66, 62, cols[1], .7 * a); }
};
