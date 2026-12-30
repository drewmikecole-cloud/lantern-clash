// Extra supers (Earth hurl, the thing from the deep) and the sonar and bat auras.

const sst = (f, c) => ({ id: "", sup: true, c1: superTint(f) || c, c2: "#ffffff", trail: "none", portal: "swirl", ward: "bubble", ring: "spiral", rune: "waves", spark: "shard", impact: "burst", glow: 1 });

const DRAIN_RANGE = 420;
const DRAIN_BEATS = [14, 27, 40, 53];
const THUNDERFALL_LOCK = 35, THUNDERFALL_HIT = 58, THUNDERFALL_END = 93;
const THUNDERFALL_RADIUS = 74;
const drainRodTip = (f) => {
  const far = f.c.custom?.hand == "left" ? 1 : 0;
  const [hx, hy] = handOf2(f, far), angle = f.p[far ? 4 : 2];
  const reach = 39 * (f.c.custom?.wsz || 1) * drawScale(f);
  return [hx + Math.sin(angle) * reach * f.dir, FL + hy + Math.cos(angle) * reach];
};
const SUPERFX = {
  thunderfall: (f) => {
    place(f, "sthunderfall", THUNDERFALL_END, {
      st: sst(f, "#88a9ff"), x: A(1 - f.side).x, step: (e, o) => {
        const t = e.t;
        if (t < THUNDERFALL_LOCK) e.x = o.x;
        if (t < THUNDERFALL_HIT && (A(e.side) != f || hurtNow(f))) { e.life = t; return; }
        if (t <= 78 && A(e.side) == f && !hurtNow(f)) {
          const rise = clamp(t / 24, 0, 1), down = clamp((t - 65) / 13, 0, 1);
          f.air = true;
          f.y = -Math.max(1, 122 * (1 - (1 - rise) ** 2) * (1 - down ** 2));
          f.vx = f.vy = 0;
          strike(f, t < THUNDERFALL_HIT
            ? [-.17, 2.8, 2.87, 2.34, 2.8, .52, -.25, -.63, -.92]
            : [.33, 1.12, 1.12, 1.75, 1.65, .52, -.25, -.63, -.92]);
        }
        if (t == THUNDERFALL_HIT) {
          S.el("bolt");
          shake = 17;
          burst2(e.x, -12, e.st.c1, 55);
          spark2(e.x, -25, 22, e.st.c2, 8);
          if (Math.abs(o.x - e.x) < THUNDERFALL_RADIUS) {
            rhit(e, o, 207, { rk: 5, kb: 9, la: -10, st: 27, el: "bolt", vx: Math.sign(o.x - e.x) || e.dir });
          }
        }
      }
    });
  },
  energydrain: (f) => {
    place(f, "sdrain", 72, { st: sst(f, f.c.custom?.bc || "#8e77ff"), drained: 0, step: (e, o) => {
      const { t, dir } = e;
      if (e.v && (e.v != o || o.hp <= 0)) { e.life = t; return; }
      const reach = (o.x - f.x) * dir;
      const close = reach >= -24 && reach <= DRAIN_RANGE && Math.abs(o.y - f.y) < 110;
      if (t <= DRAIN_BEATS[3]) {
        const aim = clamp(armTo(f, o.x, o.y - 72), .65, 2.4);
        const arms = f.c.custom?.hand == "left" ? [-.65, 1.23, aim, aim] : [aim, aim, -.65, 1.23];
        strike(f, [.13, ...arms, .72, -.05, -.62, -.8]);
      }
      if (!DRAIN_BEATS.includes(t)) return;
      const last = t == DRAIN_BEATS[3];
      const rival = teams[o.side], own = teams[f.side], before = rival.mt;
      if (!close || rhit(e, o, last ? 98 : 38, { rk: 5, kb: last ? 9 : .35, la: last ? -8 : 0, st: 20 }) !== true) {
        e.life = t + 8;
        return;
      }
      e.v = o;
      e.pulse = t;
      const stolen = Math.min(20, before);
      // This hit drains existing meter without feeding the rival fresh meter for taking damage.
      rival.mt = before - stolen;
      own.mt = Math.min(300, own.mt + stolen);
      e.drained += stolen;
      shake = Math.max(shake, last ? 12 : 5);
      if (last && e.drained >= 1) shout("Drained " + Math.round(e.drained) + " meter", f.x, f.y - 135, e.st.c1, 45);
    } });
  },
  // Ten rings: pull them off, ring the rival in, strike from every side, then crash them all home
  tenrings: (f) => { const d = f.c.custom || {}; shake = 6; place(f, "sten", 132, { away: "rings", st: sst(f, d.gc || (d.wp == "rings" || d.wph == "rings" ? d.wc : "#ffcf3a")), step: (e, o) => {
    const t = e.t; 
    if (e.v && (e.v != o || o.hp <= 0)) { e.life = Math.min(e.life, t + 6); return; }
    if (t == 34) { e.v = o; e.cx = clamp(o.x, 110, SW - 110); }
    if (t < 34 || t > 110) return;
    if (t < 108) { if (o.st != "fall") set(o, "fall"); o.air = true; o.x = lerp(o.x, e.cx, .25) + (e.hurt > t ? (t % 2 ? 5 : -5) : 0); o.y = lerp(o.y, -48, .2); o.vx = 0; o.vy = 0; }
    if (t >= 42 && t <= 87 && (t - 42) % 5 == 0) { e.hurt = t + 4; rhit(e, o, 26, { rk: 5, kb: 0, st: 20 }); spark2(o.x, o.y - 66, 12, e.st.c1, 6); shake = 7; }
    if (t == 108) { shake = 18; burst2(o.x, o.y - 66, e.st.c1, 90); burst2(o.x, o.y - 66, "#ffffff", 50); rhit(e, o, 150, { rk: 5, kb: 9, la: -11, st: 30 }); }
  } }); },
  // Web slam: pelt them with webs, haul them into the air, and slam them down twice
  webslam: (f) => { shake = 4; place(f, "sweb", 122, { st: sst(f, (f.c.custom || {}).wc || "#f0f4ff"), step: (e, o) => {
    const t = e.t, q = e.f;
    if (e.v && (e.v != o || o.hp <= 0)) { e.life = t; return; }
    // His own arms do it: punch out a web from each wrist in turn, then haul on both lines
    if (t < 104) {
      const a = clamp(armTo(q, o.x, o.y - 66), .5, 2.75), i = Math.floor((t - 7) / 8), n = i % 2, on = t >= 7 && t < 39 && (t - 7) % 8 < 5, pull = t < 40 || !e.v ? 0 : t < 56 ? -1 : t < 66 ? 1 : t < 72 ? .4 : t < 88 ? -1 : 1, legs = [.72, -.05, -.62, -.8];
      strike(q, t < 40 ? [on ? .2 : -.06, ...(n ? [-.5, 1.3] : on ? [a, a] : [.9, 2.1]), ...(n && on ? [a, a] : [-.5, 1.3]), ...legs] : [pull * .36, a - .1 + pull * -.12, a + .12, a + .14 + pull * -.12, a - .06, ...legs], .6);
    }
    for (let i = 0; i < 4; i++) if (t == 11 + i * 8) {
      if (rhit(e, o, 18, { rk: 5, kb: i % 2 ? 1 : 4, st: 30 }) === true) { e.v = o; o.webbed = 170; burst2(o.x, o.y - 70, "#ffffff", 16); if (i % 2 == 0 && !o.air) { o.air = true; o.vy = -4; set(o, "fall"); } }
    }
    if (t == 40) { if (!e.v) { e.life = t + 6; return; } e.cx = o.x; e.cy = o.y; }
    if (!e.v || t < 40 || t > 98) return;
    const ahead = (x) => clamp((x - q.x) * e.dir < 90 ? q.x + e.dir * 90 : x, 30, SW - 30);
    // [time, x, height] stops the rival is dragged through
    const P = [[40, e.cx, e.cy], [56, ahead(e.cx - e.dir * 30), -128], [66, ahead(e.cx + e.dir * 120), 0], [72, ahead(e.cx + e.dir * 120), 0], [88, ahead(e.cx), -134], [98, ahead(e.cx - e.dir * 130), 0]];
    const i = Math.max(1, P.findIndex((p) => p[0] >= t)), a = P[i - 1], b = P[i], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), z = b[2] == 0 ? k * k : 1 - (1 - k) * (1 - k);
    if (t < 98) { if (o.st != "fall") set(o, "fall"); o.air = true; o.x = lerp(a[1], b[1], k); o.y = Math.min(-1, lerp(a[2], b[2], z)); o.vx = 0; o.vy = 0; o.webbed = Math.max(o.webbed, 40); }
    if (t == 66) { e.hitX = [o.x]; shake = 13; burst2(o.x, -6, "#d8c8a8", 40); spark2(o.x, 0, 22, "#ffffff", 7); rhit(e, o, 56, { rk: 5, kb: 0, st: 30 }); }
    if (t == 98) { o.x = b[1]; o.y = -2; (e.hitX || (e.hitX = []))[1] = o.x; shake = 18; burst2(o.x, -6, "#d8c8a8", 70); burst2(o.x, -20, "#ffffff", 50); rhit(e, o, 112, { rk: 5, kb: 4, la: -8, st: 30 }); }
  } }); },
  electricweb: (f) => {
    place(f, "selectricweb", 90, { st: sst(f, "#71ddff"), webColor: f.c.custom?.wc || "#f0f4ff", step: (e, o) => {
      const t = e.t;
      if (e.v && (e.v != o || o.hp <= 0)) { e.life = t; return; }
      if (t == 1) {
        e.x = clamp(o.x, f.x - 440, f.x + 440);
        e.y = o.y - 70;
      }
      if (t == 18) {
        if (Math.abs(o.x - e.x) > 55 || Math.abs(o.y - 70 - e.y) > 65 ||
            rhit(e, o, 28, { rk: 5, kb: 0, st: 24 }) !== true) {
          e.life = 30;
          return;
        }
        e.v = o;
        o.webbed = Math.max(o.webbed || 0, 125);
      }
      if (!e.v || t < 28 || t > 76 || (t - 28) % 12) return;
      const last = t == 76;
      rhit(e, o, last ? 80 : 24, { rk: 5, kb: last ? 9 : 0, la: last ? -8 : 0, st: last ? 28 : 16, el: "bolt" });
      spark2(o.x, o.y - 66, last ? 22 : 9, e.st.c1, last ? 8 : 5);
      shake = Math.max(shake, last ? 13 : 4);
    } });
  },
  // The whole deck: cards spiral up around the thrower, then pour into the rival
  fulldeck: (f) => { const k = (f.c.custom || {}).card || "#e83a9a"; shake = 6; place(f, "sdeck", 118, { st: sst(f, k), step: (e, o) => {
    if (e.t < 44) shake = Math.max(shake, 2);
    if (e.t >= 56 && e.t <= 84 && e.t % 7 == 0) { rhit(e, o, 32, { rk: 5, kb: .4, st: 20 }); burst2(o.x, o.y - 70, e.st.c1, 20); shake = 7; }
    if (e.t == 98) { burst2(o.x, o.y - 70, e.st.c1, 90); burst2(o.x, o.y - 70, "#ffffff", 50); shake = 16; rhit(e, o, 110, { rk: 5, kb: 10, la: -11, st: 30 }); }
  } }); },
  quake: (f) => place(f, "squake", 92, { st: sst(f, "#c8904a"), x: f.x, step: (e, o) => {
    if (e.t < 70) shake = Math.max(shake, 4);
    // Three slabs are torn out of the floor, one after another, and thrown in an arc
    for (let i = 0; i < 3; i++) if (e.t == 30 + i * 18) {
      const x = e.f.x + e.dir * 34, y = -130, T0 = 26, g = .5;
      fire({ s: e.side, x, y, vx: clamp((o.x - x) / T0, -16, 16), vy: (o.y - 60 - y) / T0 - g * T0 / 2, g, r: 36, d: 88, l: 90, t: 0, k: "magic", c: "#a8784a", c2: e.st.c1, st: e.st, shape: "slab", su: 1 });
      burst2(x, y + 40, "#8a6038", 50); shake = 12; S.proj();
    }
  } }),
  abyss: (f) => { const o = A(1 - f.side); place(f, "sabyss", 112, { st: sst(f, "#38e0a0"), x: clamp(o.x + f.dir * 150, 90, SW - 90), step: (e, q) => {
    if (e.t < 30) shake = Math.max(shake, 6);
    if ((e.t == 40 || e.t == 56 || e.t == 72 || e.t == 90) && Math.abs(q.x - e.x) < 310) {
      const last = e.t == 90; shake = last ? 14 : 8; burst2(q.x, q.y - 60, e.st.c1, 60);
      rhit(e, q, last ? 96 : 54, { rk: 5, kb: last ? 9 : .5, st: 24, ...(last ? { la: -10 } : {}) });
    }
  } }); }
};

const slab = (g, t, c) => { g.rotate(t * .12); stoneAt(g, 0, 0, 36, "#8a6448", 0, "#c89a6c"); for (const [x, y, z] of [[-22, -26, 9], [-8, -33, 11], [8, -30, 9], [20, -22, 7]]) { leaf(g, x, y, -1.9, z + 4, 4, "#5aa04a"); leaf(g, x + 3, y, -1.2, z, 4, "#7ac85a"); } for (let i = 0; i < 4; i++) orb3(g, Math.cos(i * 1.7) * 44, Math.sin(i * 1.7) * 40, 4, "#8a6448"); bloom(g, 0, 0, 52, c, .35); };

const tentacle = (g, x0, y0, x1, y1, w, t, bend) => {
  const n = 12, L = [], R2 = [];
  for (let i = 0; i <= n; i++) { const k = i / n, wob = Math.sin(t * .16 + k * 5 + bend) * 12 * k, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * bend * 12 + wob, q = w * (1 - k * .88); L.push(x, y - q); R2.unshift(x, y + q); }
  const pts = [...L, ...R2], path = () => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }; g.lineJoin = "round";
  path(); g.strokeStyle = "#071a1a"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#1c5a50"; g.fill(); g.save(); g.clip(); g.translate(0, -w * .4); path(); g.fillStyle = "#3a9078"; g.fill(); g.translate(0, -w * .5); path(); g.fillStyle = "#7ad8a8"; g.fill(); g.restore();
  // Two rows of suckers along the underside
  for (let i = 1; i < n; i++) { const k = i / n, q = w * (1 - k * .88), x = L[i * 2], y = L[i * 2 + 1] + q * 1.45, r = Math.max(1, q * .26); g.fillStyle = "#0e3230"; g.beginPath(); g.arc(x, y, r * 1.3, 0, TAU); g.fill(); g.fillStyle = "#d8f0c0"; g.beginPath(); g.arc(x - r * .2, y - r * .2, r, 0, TAU); g.fill(); g.fillStyle = "#4a7a60"; g.beginPath(); g.arc(x, y, r * .45, 0, TAU); g.fill(); }
};
const deepOne = (g, e) => {
  const f = A(e.side), o = A(1 - e.side), x = e.x, c = e.st.c1, open = Math.min(1, e.t / 14, (e.life - e.t) / 12), rise = clamp((e.t - 10) / 24, 0, 1) * clamp((e.life - 4 - e.t) / 16, 0, 1), d = -e.dir;
  // The portal
  g.save(); g.globalCompositeOperation = "lighter"; bloom(g, x, FL, 170 * open, c, .8); g.restore();
  g.fillStyle = "#04100e"; g.beginPath(); g.ellipse(x, FL + 4, 128 * open, 22 * open, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) ringAt(g, x, FL + 4, (128 - i * 26) * open, (22 - i * 4) * open, i == 1 ? "#ffffff" : c, 3, e.t * .12 * (i % 2 ? -1 : 1), e.t * .12 * (i % 2 ? -1 : 1) + 4.6);
  if (rise <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 600, -100, 1200, FL + 108); g.clip(); g.translate(x, FL + 6 + (1 - rise) * 290); g.scale(d, 1);
  const q = Math.sin(e.t * .1), br = Math.sin(e.t * .07) * 4;
  const HD = "#2e7a68", put = (pts, c2, w = 4) => { blob(g, pts); g.fillStyle = shade2(c2, -.45); g.fill(); g.strokeStyle = "#071a1a"; g.lineWidth = w; g.stroke(); g.save(); g.clip(); g.translate(-7, -7); blob(g, pts); g.fillStyle = c2; g.fill(); g.restore(); };
  // Ragged wings with bony struts
  for (const s of [-1, 1]) { const wp = [[s * 26, -146], [s * 60, -210], [s * 100, -262 - q * 14], [s * 146, -230 - q * 10], [s * 126, -206], [s * 150, -170 - q * 8], [s * 118, -162], [s * 124, -118], [s * 90, -132], [s * 78, -92], [s * 40, -100]]; put(wp, "#1c5248"); for (const i of [2, 3, 5, 7]) { curve(g, s * 30, -138, (s * 30 + wp[i][0]) / 2, (wp[i][1] - 150) / 2 - 20, wp[i][0], wp[i][1], "#071a1a", 5); curve(g, s * 30, -138, (s * 30 + wp[i][0]) / 2, (wp[i][1] - 150) / 2 - 20, wp[i][0], wp[i][1], "#4aa088", 2.4); } }
  put([[-84, 12], [-78, -50], [-66, -104], [-40, -140 + br], [0, -150 + br], [40, -140 + br], [66, -104], [78, -50], [84, 12]], HD, 5); g.save(); g.translate(0, 6); g.lineWidth = 3; muscles(g, 74, 62, 140, 1, 1.2); g.restore(); for (let i = 0; i < 5; i++) curve(g, -34 + i * 3, -20 - i * 20, 0, -12 - i * 20, 34 - i * 3, -20 - i * 20, "#8ae0b0", 2);
  for (const s of [-1, 1]) { flesh2(g, ["upper", s * 58, -118 + br, 24, s * 104, -84, 19, HD, 1.2], ["fore", s * 104, -84, 21, s * 98, -36 + q * 6, 15, HD, 1.2]); for (let i = 0; i < 4; i++) { const fx0 = s * (84 + i * 9), fy = -32 + q * 6; curve(g, fx0, fy, fx0 + s * 5, fy + 14, fx0 - s * 2, fy + 28, "#071a1a", 8); curve(g, fx0, fy, fx0 + s * 5, fy + 14, fx0 - s * 2, fy + 28, "#f0e8c8", 4.6); } }
  g.translate(0, br);
  put([[-42, -140], [-58, -176], [-54, -212], [-30, -240], [0, -250], [32, -240], [56, -212], [58, -176], [42, -140], [0, -128]], HD, 5); brush(g, -44, -190, -36, -232, 6, -242, 7, "#7ad8a8"); for (const s of [-1, 1]) { curve(g, s * 6, -204, s * 24, -212, s * 46, -198, "#0c2a28", 6); for (let i = 0; i < 3; i++) dot(g, s * (18 + i * 11), -228 + i * 8, 3, "#1c5a50"); }
  for (const [ex, ey, r] of [[-20, -182, 8], [24, -182, 8], [-32, -200, 4], [36, -200, 4]]) { orb3(g, ex, ey, r, "#ffe04a"); g.fillStyle = "#160d14"; g.fillRect(ex - 1.5, ey - r * .7, 3, r * 1.4); bloom(g, ex, ey, r * 3, "#ffe04a", .5); }
  for (let i = 0; i < 6; i++) { const bx = -30 + i * 12; tentacle(g, bx, -164, bx + Math.sin(e.t * .11 + i) * 16 + (i - 2.5) * 6, -86 - (i % 2) * 16, 9, e.t + i * 9, i % 2 ? 2 : -2); }
  g.restore();
  // Tentacles lash out at the rival in time with each hit
  for (const [at, dy, bend] of [[40, -30, -5], [56, -96, 4], [72, -10, -6], [90, -60, 3]]) { const k = 1 - Math.abs(e.t - at) / 13; if (k > 0) tentacle(g, x + d * 40, FL - 40 - (at % 7) * 8, lerp(x + d * 40, o.x, Math.min(1, k * 1.25)), lerp(FL - 80, o.y + FL + dy - 30, Math.min(1, k * 1.25)), at == 90 ? 30 : 20, e.t, bend); }
};
const deckStorm = (g, e) => {
  const f = A(e.side), o = A(1 - e.side), c = e.st.c1, x = f.x, y = FL + f.y, t = e.t, tx = o.x, ty = FL + o.y - 70;
  const card = (cx, cy, a, z, al) => { g.save(); g.globalAlpha *= al; g.translate(cx, cy); g.rotate(a); drawCard(g, c, z); g.restore(); };
  // The charge around the thrower: a pillar of light, floor rings and crackling sparks
  const on = Math.min(1, t / 10, Math.max(0, 70 - t) / 14);
  if (on > 0) {
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = on * .55; g.fillStyle = c; g.fillRect(x - 34, -60, 68, y + 60); g.fillStyle = "#ffffff"; g.fillRect(x - 10, -60, 20, y + 60); g.restore();
    bloom(g, x, y - 70, 150 * on, c, .8);
    for (let i = 0; i < 3; i++) { const q = (t * .04 + i / 3) % 1; ringAt(g, x, y, 30 + q * 90, 8 + q * 22, i == 1 ? "#ffffff" : c, 4 * (1 - q) + 1); }
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + t * .9; bolt(g, x + Math.cos(a) * 24, y - 20 - (i * 29) % 110, x + Math.cos(a) * 72, y - 40 - (i * 37 + t * 5) % 130, c, 2, 16); }
  }
  // 52 cards: they spiral up, then leave one after another
  for (let i = 0; i < 52; i++) {
    const go = 44 + i * .75, a = i * .74 + t * .17, r = 42 + (i % 4) * 13, h = (i * 3 + t * 1.6) % 150, sx = x + Math.cos(a) * r, sy = y - 8 - h + Math.sin(a) * 9;
    if (t < go) { if (t > i * .4) card(sx, sy, a * 2, .5 + (Math.sin(a) + 1) * .16, Math.sin(a) < 0 ? .65 : 1); continue; }
    const k = (t - go) / 14; if (k >= 1) { blastAt(g, tx + Math.sin(i * 7) * 30, ty + Math.cos(i * 5) * 40, t - go - 14, c, 22); continue; }
    const px = lerp(sx, tx + Math.sin(i * 7) * 30, k), py = lerp(sy, ty + Math.cos(i * 5) * 40, k) - Math.sin(k * Math.PI) * ((i % 7) * 20 - 40);
    line(g, [lerp(px, sx, .16), lerp(py, sy, .16), px, py], c, 2); card(px, py, t * .6 + i, .75, 1);
  }
  if (t > 82 && t < 98) { const k = (t - 82) / 16; cglow(g, tx, ty, 90, c, .9); card(tx, ty - (1 - k) * 120, t * .35, 2 + k * 2, 1); }
  blastAt(g, tx, ty, t - 98, c, 120); blastAt(g, tx, ty, t - 102, "#ffd04a", 80);
};
const webSlam = (g, e) => {
  const f = e.f, o = A(1 - e.side), c = e.st.c1, t = e.t, W2 = [0, 1].map((k) => { const [x, y] = handOf2(f, k); return [x, y + FL]; }), tx = o.x, ty = FL + o.y - 70;
  // Four shots, one wrist after the other. Each flies as a tight knot and opens into a net.
  for (let i = 0; i < 4; i++) {
    const [hx, hy] = W2[i % 2], k = (t - 5 - i * 8) / 6, dy = (i - 1.5) * 24; if (k <= 0 || k > 3.4) continue;
    if (k <= 1) { const x = lerp(hx, tx, k), y = lerp(hy, ty + dy, k); for (const s of [-1, 1]) curve(g, hx, hy, lerp(hx, x, .6), lerp(hy, y, .6) + s * 20 * k, x, y + s * 11 * k, c, 1.6); webStrand(g, hx, hy, x, y, c, t * 6, 1.05); webNet(g, x, y, 7 + 20 * k, c, t * .3, 8, 3); }
    else if (e.v) webNet(g, tx + (i % 2 ? 9 : -9), ty + dy, 30 * Math.min(1.25, k), c, i * .7, 8, 3);
    // Puff of thread at the wrist
    if (k < 1.2) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + i; line(g, [hx + Math.cos(a) * 6, hy + Math.sin(a) * 6, hx + Math.cos(a) * (12 + k * 12), hy + Math.sin(a) * (12 + k * 12)], "#ffffff", 2.4 * (1.3 - k)); }
  }
  if (!e.v || t < 38) return;
  // A line runs from each wrist to the bundle, pulled tight, and a net is left where they land
  if (t <= 102) { W2.forEach(([x, y], i) => { webStrand(g, x, y, tx + (i ? 8 : -8), ty + (i ? 20 : -20), c, t * 2 + i * 5, 1.25); ringAt(g, x, y, 7, 7, "#ffffff", 2.4); }); webNet(g, tx, ty, 40, c, t * .05, 8, 4); for (let i = 0; i < 5; i++) { const y = ty - 34 + i * 17; curve(g, tx - 27, y + 5, tx, y + 14, tx + 27, y - 5, i % 2 ? "#ffffff" : c, 3); } }
  for (const [at, big] of [[66, 0], [98, 1]]) { const age = t - at, X = e.hitX?.[big] ?? tx; if (age < 0 || age > 24) continue; g.save(); g.globalAlpha *= 1 - age / 24; g.translate(X, FL + 2); g.scale(1, .3); webNet(g, 0, 0, (70 + big * 60) * Math.min(1, .4 + age / 8), c, .2, 12, 5); g.restore(); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, d = (40 + i * 16) * Math.min(1, age / 5); curve(g, X, FL - 26, X + s * d * .5, FL - 30, X + s * d, FL + 3, c, 2 * (1 - age / 26) + .4); } blastAt(g, X, FL - 20, age, c, 60 + big * 60); }
};
const tenStorm = (g, e) => {
  const f = A(e.side), o = A(1 - e.side), c = e.st.c1, t = e.t, fx = f.x, fy = FL + f.y - 82, cx = e.v ? o.x : clamp(o.x, 110, SW - 110), cy = e.v ? FL + o.y - 66 : FL - 100;
  veil(g, "#04030c", .5 * Math.min(1, t / 10, Math.max(0, e.life - t) / 14));
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  // Where ring i is at time u
  const pos = (i, u) => {
    const a = i * TAU / 10 + u * .09, arm = [fx + f.dir * (16 + i % 5 * 7), fy + (i < 5 ? -4 : 12)], own = [fx + Math.cos(a * 2) * 62, fy + Math.sin(a * 2) * 70];
    const wheel = (r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .82];
    if (u < 16) return mix(arm, own, clamp((u - i * .8) / 9, 0, 1));
    if (u < 40) { const k = clamp((u - 16 - i) / 14, 0, 1); return mix(own, wheel(112), k * k * (3 - 2 * k)); }
    // Each ring in turn darts clean through the rival to the far side
    const k = (u - 36 - i * 5) / 10;
    if (u < 94 && k > 0 && k < 1) { const s = i * TAU / 10 + 36 * .09 + i * .45; return [cx + Math.cos(s) * 112 * (1 - 2 * k), cy + Math.sin(s) * 92 * (1 - 2 * k)]; }
    if (u < 96) return wheel(112 + Math.sin(u * .3 + i) * 7);
    if (u < 110) return wheel(u < 104 ? lerp(112, 158, (u - 96) / 8) : lerp(158, 14, (u - 104) / 4 > 1 ? 1 : (u - 104) / 4));
    return mix(wheel(14 + (u - 110) * 9), arm, clamp((u - 112) / 16, 0, 1));
  };
  if (t > 34 && t < 108) { bloom(g, cx, cy, 130, c, .3); ringAt(g, cx, cy, 112, 92, c, 1.6); ringAt(g, cx, FL + 2, 118, 20, c, 3, t * .1, t * .1 + 5); }
  for (let i = 0; i < 10; i++) {
    const p = pos(i, t), q = pos(i, t - 2);
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= .7; line(g, [...pos(i, t - 4), ...q, ...p], c, 7); g.restore();
    bloom(g, ...p, 24, c, .65); ring10(g, ...p, c, t * .45 + i * 1.3, t > 14 ? 16 : 12);
    const age = t - (41 + i * 5); if (age >= 0 && age < 9) { const s = i * 2.1; line(g, [cx - Math.cos(s) * 56, cy - Math.sin(s) * 56, cx + Math.cos(s) * 56, cy + Math.sin(s) * 56], "#ffffff", 5 * (1 - age / 9)); blastAt(g, cx, cy, age, c, 34); }
  }
  blastAt(g, cx, cy, t - 108, c, 130); blastAt(g, cx, cy, t - 112, "#ffffff", 90);
  if (t > 108) for (let i = 0; i < 3; i++) { const r = (t - 108) * (12 - i * 2); ringAt(g, cx, cy, r, r, c, Math.max(1, 8 - (t - 108) / 3)); }
};
Object.assign(GFX, {
  sthunderfall: (g, e) => {
    const t = e.t, c = e.st.c1, x = e.x, f = e.f;
    const cloudY = FL - 252, cloud = clamp((t - 14) / 25, 0, 1);
    const life = 1 - clamp((t - 73) / 20, 0, 1), age = t - THUNDERFALL_HIT;
    if (t < 27) {
      const u = t / 27;
      ringAt(g, f.x, FL + 2, 20 + 36 * u, 7 + 7 * u, c, 3 * (1 - u) + 1);
      for (let i = 0; i < 6; i++) {
        const y = FL - ((t * 7 + i * 23) % 132);
        line(g, [f.x + Math.cos(i * 2.1) * 24, y, f.x + Math.cos(i * 2.1) * 26, y - 14], c, 2);
      }
    }
    if (!cloud || !life) return;
    g.globalAlpha *= life;
    veil(g, "#121634", .32 * cloud);
    g.save();
    g.globalAlpha *= cloud;
    stormCloud(g, x, cloudY, 1.28, "#626989", "#20263e", t);
    stormCloud(g, x - 68, cloudY + 15, .79, "#495374", "#1b2038", t + 11);
    stormCloud(g, x + 66, cloudY + 7, .88, "#596282", "#242844", t + 19);
    g.restore();
    if (t >= THUNDERFALL_LOCK && age < 0) {
      const p = clamp((t - THUNDERFALL_LOCK) / (THUNDERFALL_HIT - THUNDERFALL_LOCK), 0, 1);
      ringAt(g, x, FL + 3, THUNDERFALL_RADIUS, 14, c, 2.5 + p * 2);
      ringAt(g, x, FL + 3, 10 + p * 40, 4 + p * 6, "#e9efff", 1.8);
      bloom(g, x, cloudY + 15, 51, c, .36 + p * .33);
      if (t % 9 < 4) bolt2(g, x - 39, cloudY + 7, x + 37, cloudY + 19, e.st, t >> 1);
    }
    if (age < 0 || age > 22) return;
    const light = 1 - age / 23;
    g.globalAlpha *= light;
    if (age < 13) {
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 22;
        bolt2(g, x + dx, cloudY + 6, x + dx * .32, FL + 1, e.st, i * 12 + Math.floor(age / 3));
      }
      bloom(g, x, cloudY + 36, 83, c, .9);
      bloom(g, x, FL - 71, 113, c, .9);
    }
    ringAt(g, x, FL + 1, 26 + age * 6.2, 8 + age * 1.2, c, 4);
    ringAt(g, x, FL + 1, 16 + age * 3.4, 6 + age, e.st.c2, 2.2);
  },
  sdrain: (g, e) => {
    const [hx, y] = drainRodTip(e.f), t = e.t, c = e.st.c1;
    g.globalAlpha *= Math.min(1, (e.life - t) / 12);
    bloom(g, hx, y, e.v ? 58 : 32, c, .7);
    if (!e.v) {
      ringAt(g, hx, y, 8 + t * 1.3, 8 + t * 1.3, c, 2.6);
      return;
    }
    const tx = e.v.x, ty = FL + e.v.y - 73;
    const arc = (u) => [lerp(tx, hx, u), lerp(ty, y, u) - Math.sin(Math.PI * u) * 32];
    for (const [width, color] of [[9, shade2(c, -.38)], [4, c], [1.6, "#f6efff"]]) {
      curve(g, tx, ty, (tx + hx) / 2, (ty + y) / 2 - 64, hx, y, color, width);
    }
    bloom(g, tx, ty, 46, c, .54);
    const age = t - e.pulse;
    ringAt(g, tx, ty, 13 + age * 1.7, 18 + age * 1.7, c, 3);
    for (let i = 0; i < 7; i++) {
      const u = (t * .095 + i / 7) % 1;
      const [x, yy] = arc(u), [px, py] = arc(Math.max(0, u - .07));
      line(g, [px, py, x, yy], c, 4);
      spark4(g, x, yy, 3 + 2 * Math.sin(Math.PI * u), i % 3 ? "#ffffff" : c);
    }
  },
  sten: tenStorm,
  sweb: webSlam,
  selectricweb: (g, e) => {
    const t = e.t;
    const [hx, hy] = handOf2(e.f, 0);
    const aim = clamp(t / 18, 0, 1);
    const x = e.v ? e.v.x : lerp(hx, e.x, aim);
    const y = FL + (e.v ? e.v.y - 70 : lerp(hy, e.y, aim));
    g.globalAlpha *= Math.min(1, (e.life - t) / 12);
    webStrand(g, hx, FL + hy, x, y, e.webColor, t * 2, 1.25);
    webNet(g, x, y, e.v ? 47 : 10 + 28 * aim, e.webColor, .2, 10, 4);
    if (e.v && t >= 24) {
      const pulse = clamp(1 - ((t - 24) % 12) / 12, 0, 1);
      g.globalAlpha *= .4 + .6 * pulse;
      bloom(g, x, y, 66, e.st.c1, .6 * pulse);
      bolt2(g, hx, FL + hy, x, y, e.st, Math.floor(t / 4));
      bolt2(g, x - 28, y + 34, x + 22, y - 37, e.st, Math.floor(t / 4) + 7);
    }
  },
  sdeck: deckStorm,
  sabyss: deepOne,
  squake: (g, e) => {
    const x = e.x, a = Math.min(1, (e.life - e.t) / 16); g.globalAlpha = a;
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, len = Math.min(1, e.t / 20) * (40 + i * 14); line(g, [x, FL + 3, x + s * len * .5, FL + 3 + (i % 3) * 4, x + s * len, FL + 1 + (i % 4) * 3], "#160d14", 4); }
    for (let i = 0; i < 12; i++) { const ph = (e.t * .025 + i * .27) % 1; pg(g, [x - 70 + i * 13, FL - ph * 90, x - 64 + i * 13, FL - 8 - ph * 90, x - 58 + i * 13, FL - ph * 90], "#8a6038", 1); }
    const k = (e.t - 8) % 18; if (e.t >= 12 && e.t < 62 && k >= 0) { const q = Math.min(1, k / 12); g.save(); g.translate(e.f.x + e.dir * 34, FL + 20 - q * 150); slab(g, q * 3, e.st.c1); g.restore(); }
  }
});

Object.assign(AURAFX, {
  sonar: (g, x, y, w, h, c, p) => {
    const cy = y - h * .55; bloom(g, x, cy, h * .55, c, .22);
    for (let i = 0; i < 4; i++) { const q = (T * .014 + i / 4) % 1, rx = w * (.5 + q * 2.4), ry = h * (.2 + q * .55); g.globalAlpha = (1 - q) * (.75 + p * .25); g.strokeStyle = c; g.lineWidth = 4 * (1 - q) + 1; for (const s of [0, Math.PI]) { g.beginPath(); g.ellipse(x, cy, rx, ry, 0, s - .85, s + .85); g.stroke(); } g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.ellipse(x, cy, rx * .9, ry * .9, 0, -.6, .6); g.stroke(); g.beginPath(); g.ellipse(x, cy, rx * .9, ry * .9, 0, Math.PI - .6, Math.PI + .6); g.stroke(); }
    g.globalAlpha = .8; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); for (let i = -20; i <= 20; i++) g.lineTo(x + i * w * .09, y + 2 + Math.sin(i * 1.4 - T * .4) * 6 * (1 - Math.abs(i) / 22)); g.stroke();
  },
  bats: (g, x, y, w, h, c, p) => {
    bloom(g, x, y - h * .5, h * .75, c, .2); g.globalCompositeOperation = "source-over";
    for (let i = 0; i < (low() ? 7 : 12); i++) {
      const a = T * (.028 + i % 4 * .006) * (i % 2 ? 1 : -1) + i * 2.4, up = (i * .618 + T * .002) % 1, px = x + Math.cos(a) * w * (1.5 + i % 3 * .4), py = y - h * (.12 + up * 1.05) + Math.sin(a * 2) * 9, z = w * (.15 + i % 3 * .03) * (1 + Math.sin(a) * .2), flap = Math.sin(T * .45 + i * 1.7) * z;
      g.globalAlpha = .95; pg(g, [px, py - z * .5, px - z * .35, py - z * 1.1, px - z * .5, py - z * .35, px - z * 2.6, py - flap, px - z * 1.6, py + z * .25, px - z * 1.1, py, px - z * .5, py + z * .6, px, py + z * .35, px + z * .5, py + z * .6, px + z * 1.1, py, px + z * 1.6, py + z * .25, px + z * 2.6, py - flap, px + z * .5, py - z * .35, px + z * .35, py - z * 1.1], "#1a1024", 1.2);
      g.strokeStyle = c; g.lineWidth = .9; g.beginPath(); g.moveTo(px - z * 2.6, py - flap); g.lineTo(px - z * .5, py - z * .35); g.lineTo(px, py - z * .5); g.lineTo(px + z * .5, py - z * .35); g.lineTo(px + z * 2.6, py - flap); g.stroke();
      g.fillStyle = c; g.fillRect(px - 2, py - z * .3, 1.6, 1.6); g.fillRect(px + .6, py - z * .3, 1.6, 1.6);
    }
  }
});
