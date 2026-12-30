// Movement powers. A fighter picks one for the air (jump, then Up) and one for the ground
// (double-tap left or right). Neither uses a Special slot.

// name, advantage and limit, normal color
const AIRS = {
  none: ["Normal jump", "A plain jump.", "#ffffff"],
  flight: ["Flight", "Hold Up after jumping. Steer any way, Down to land. Fuel runs out.", "#8fd0ff"],
  rocket: ["Rocket flight", "Very fast. Turns wide and burns fuel quickly.", "#ff8a2a"],
  blaze: ["Flaming flight", "Your fire trail burns the rival. Medium fuel.", "#ff5a14"],
  energy: ["Energy flight", "Quick and precise, stops on a dime. Medium fuel.", "#b060ff"],
  metal: ["Metal lift", "Stand on a slab of steel and steer it through the air. Medium fuel.", "#b45aff"],
  levitate: ["Levitation", "Hang in the air a long time. Very slow.", "#c8a8ff"],
  wind: ["Wind propulsion", "Press Up in the air for gusts, three per jump.", "#7ad8b8"],
  superjump: ["Super jump", "Leaps far higher. You cannot turn back once airborne.", "#ffe04a"],
  acrobat: ["Acrobatics", "Press Up again in the air to flip. Once per jump.", "#ff6ab8"],
  wall: ["Wall crawl", "Hold toward a side wall to cling and climb. Up leaps off. Only at the walls.", "#d0d8e8"],
  web: ["Web swing", "Hold Up in the air to swing on a web. Let go to fly off. Two per jump.", "#f0f4ff"],
  hover: ["Hoverboard", "Use Up to ride, Down to get off. Fast, but stays at one height.", "#30e0d0"]
};
const DASHES = {
  none: ["Walk only", "No double-tap move.", "#ffffff"],
  speed: ["Super speed", "A sprint with afterimages, right through the rival. No protection.", "#ffd23a"],
  blink: ["Teleport", "Vanish and reappear a long step away. Short wait between uses.", "#60e8ff"],
  shadow: ["Shadow step", "Sink into shadow and rise behind the rival. Long wait.", "#6a3aa8"],
  zap: ["Lightning dash", "Streak forward and shock anyone you cross. Cannot steer.", "#5ad0ff"],
  grapple: ["Grappling hook", "Hook the rival or the wall and reel in. A block stops the hit.", "#c8ccd8"],
  elastic: ["Elastic lunge", "Stretch out to strike, then snap forward. Weak damage.", "#ff7aa0"],
  burrow: ["Burrow", "Tunnel unseen and burst up. Long wait.", "#b08050"],
  portal: ["Portal hop", "Step through to the other side of the rival.", "#ff9a20"]
};
const moveColor = (f, table, k) => (f.c.custom || {}).mvc || table[k][2];
const airOf = (f) => { if (mountOf(f.c) == "glider") return "flight"; const k = (f.c.custom || {}).air; return AIRS[k] && k != "none" ? k : ""; };
const dashOf = (f) => { const k = (f.c.custom || {}).dash; return DASHES[k] && k != "none" ? k : ""; };

// Flying kinds: speed, climb, turn sharpness, fuel used per step
const WINGS = { flight: [1.3, 4.2, .2, 1], rocket: [2.4, 6.4, .07, 2.2], blaze: [1.6, 4.6, .16, 1.5], energy: [1.7, 5, .45, 1.4], levitate: [.65, 2, .2, .45], metal: [1.4, 4.4, .24, 1.1] };

// Web swinging is its own trait. "Auto" gives it to anyone holding webs who has no other air power.
const swings = (f) => { const m = f.c.custom; return !!m && mountOf(f.c) != "glider" && (m.swing == "on" || m.swing == "auto" && [m.wp, heavyWp(m)].some((w) => w == "webshot" || w == "webline") && (!airOf(f) || airOf(f) == "web")); };
const ROPE_Y = -330, ROPE_MIN = 180, ROPE_MAX = 262, SWING_TOP = -132; // at full length the low point touches the ground
const swingMove = (f, i, o, up) => {
  const down = i.y > 0 && !f.downWas; f.downWas = i.y > 0;
  if (!f.air) { f.web = null; f.sw = 3; f.downAt = -99; return; }
  if (f.st == "hit" || f.st == "fall" || f.st == "down") { f.web = null; return; }
  if (f.mv && f.st == "atk" && (f.mv.go || f.mv.rise || f.mv.leap || f.mv.travel)) return;
  if (!f.web) {
    if (!up || !(f.sw > 0)) return;
    f.sw--;
    const way = i.x || f.dir, x = clamp(f.x + way * 110, 60, SW - 60);
    f.web = { x, y: ROPE_Y, len: clamp(Math.hypot(f.x - x, f.y - 70 - ROPE_Y), ROPE_MIN, ROPE_MAX), t: 360, c: f.c.custom.wc };
    f.vx += way * 3; f.vy = Math.min(f.vy, 0); f.downAt = -99; S.move();
    return;
  }
  const w = f.web;
  if (down) { if (T - f.downAt < 18) { f.web = null; return; } f.downAt = T; }
  if (--w.t <= 0) { f.web = null; return; }
  // Up climbs the web, Down lets more out, left and right pump the swing
  w.len = clamp(w.len + i.y * 3.2, ROPE_MIN, ROPE_MAX);
  f.vx = clamp(f.vx * .995 + i.x * .34, -10, 10);
  if ((f.x <= 32 && f.vx < 0) || (f.x >= SW - 32 && f.vx > 0)) f.vx *= -.6;
  const nx = f.x + f.vx, ny = f.y + f.vy + .58 - 70, d = Math.hypot(nx - w.x, ny - w.y);
  if (d > w.len) { f.vx = w.x + (nx - w.x) * w.len / d - f.x; f.vy = w.y + (ny - w.y) * w.len / d + 70 - f.y - .58; }
  // Stay below the health bars
  if (f.y + f.vy + .58 < SWING_TOP) f.vy = Math.max(0, SWING_TOP - f.y) - .58;
  if (f.st == "jump") f.dir = o.x >= f.x ? 1 : -1;
};
const airMove = (f, i, o) => {
  const up = i.y < 0 && !f.upWas; f.upWas = i.y < 0;
  if (f.c.beast == "hawk") return hawkFly(f, i, o);
  if (swings(f)) return swingMove(f, i, o, up);
  const k = airOf(f);
  if (!k) return;
  if (!f.air) { f.mj = 0; f.web = null; f.cling = 0; f.board = false; if (WINGS[k] || k == "hover") f.fuel = Math.min(330, (f.fuel ?? 330) + 3); if (WINGS[k]) f.flying = false; return; }
  if (f.st == "hit" || f.st == "fall" || f.st == "down") { f.flying = false; f.web = null; f.board = false; return; }
  if (f.mv && f.st == "atk" && (f.mv.go || f.mv.rise || f.mv.leap || f.mv.travel)) return;
  const c = moveColor(f, AIRS, k);
  if (!f.mj && f.st == "jump") {
    f.mj = 1; f.air2 = 0; f.gusts = 3; f.webs = 2; f.clingT = 160;
    if (k == "superjump") { f.vy = -14; spark2(f.x, 0, 18, c, 5); }
    return;
  }
  if (WINGS[k]) {
    const [spd, climb, turn, cost] = WINGS[k];
    f.fuel ??= 330;
    if (!f.flying && i.y < 0 && f.vy > -4 && f.fuel > 30) f.flying = true;
    if (!f.flying) return;
    f.fuel -= cost; f.vx = lerp(f.vx, i.x * f.c.spd * spd, turn); f.vy = lerp(f.vy, i.y * climb, turn);
    if (f.y < -122 && f.vy < 0) f.vy = 0;
    if (f.st == "jump") f.dir = o.x >= f.x ? 1 : -1;
    if (k == "rocket" && T % 2 == 0) emit(f.x - f.vx, f.y - 14, -f.vx * .3, 3, 20, 16, T % 4 ? c : "#ffe88a", 7);
    if (k == "blaze") {
      if (T % 4 == 0) (f.trail ||= []).push({ x: f.x, y: f.y - 40, t: 46 });
    }
    if (k == "energy" && T % 3 == 0) emit(f.x + (R() - .5) * 30, f.y - R() * 100, 0, 1, 16, 14, c, 5);
    if (f.fuel <= 0) f.flying = false;
    return;
  }
  if (k == "superjump") { f.vx = f.vx || i.x * 3; }
  else if (k == "wind" && up && f.gusts > 0) {
    f.gusts--; f.vy = -9.5; f.vx = i.x * 7; f.gust = 16;
    if (Math.abs(o.x - f.x) < 110) o.x = clamp(o.x + (Math.sign(o.x - f.x) || 1) * 60, 28, SW - 28);
    spark2(f.x, f.y, 16, c, 6);
  } else if (k == "acrobat" && up && !f.air2) {
    f.air2 = 1; f.vy = -10.5; f.vx = i.x * 6; f.flip = 26; spark2(f.x, f.y - 30, 8, c, 4);
  } else if (k == "wall") {
    const side = f.x <= 44 ? -1 : f.x >= SW - 44 ? 1 : 0;
    if (f.cling && up && i.x != f.cling) { f.vy = -9.5; f.vx = -f.cling * 8; f.cling = 0; f.clingT = 160; spark2(f.x, f.y - 40, 10, c, 4); return; }
    f.cling = side && f.clingT > 0 && (i.x == side || f.cling == side) ? side : 0;
    if (f.cling) { f.clingT--; f.vx = 0; f.vy = (i.y < 0 ? -3.4 : i.y > 0 ? 3.4 : 0) - .58; if (f.y < -122 && f.vy < 0) f.vy = -.58; f.dir = -f.cling; }
  } else if (k == "web") {
    if (!f.web && up && f.webs > 0) {
      f.webs--;
      const way = i.x || f.dir, x = clamp(f.x + way * 140, 0, SW), y = -330;
      f.web = { x, y, len: Math.hypot(f.x - x, f.y - 70 - y) * .96 };
      f.vx += way * 3; f.vy = Math.min(f.vy, 0);
    }
    if (f.web) {
      if (i.y >= 0) { f.web = null; return; }
      // A real pendulum: take the next point under gravity, then pull it back onto the rope
      const w = f.web, nx = f.x + f.vx * 1.004, ny = f.y + f.vy + .58 - 70, d = Math.hypot(nx - w.x, ny - w.y);
      if (d > w.len) { f.vx = w.x + (nx - w.x) * w.len / d - f.x; f.vy = w.y + (ny - w.y) * w.len / d + 70 - f.y - .58; }
    }
  } else if (k == "hover") {
    f.fuel ??= 330;
    if (!f.board && i.y < 0 && f.vy > -4 && f.fuel > 30) f.board = true;
    if (f.board) {
      if (i.y > 0 || f.fuel <= 0) { f.board = false; return; }
      f.fuel -= 1.2; f.vx = lerp(f.vx, i.x * f.c.spd * 2, .12); f.vy = (-64 - f.y) * .2 - .58;
      if (f.st == "jump") f.dir = o.x >= f.x ? 1 : -1;
      if (T % 3 == 0) emit(f.x - f.dir * 36, f.y + 4, -f.dir * 3, .4, 14, 10, c, 4);
    }
  }
};

// ----- Double-tap moves -----
const DASH_WAIT = { speed: 40, blink: 90, shadow: 240, zap: 150, grapple: 120, elastic: 90, burrow: 240, portal: 150 };
const DASH_TIME = { speed: 14, blink: 10, shadow: 30, zap: 10, grapple: 34, elastic: 26, burrow: 46, portal: 24 };
const dashMove = (f, way) => {
  const k = dashOf(f), o = opp(f);
  if (!k || f.mcd > 0 || f.hp <= 0) return false;
  const dur = DASH_TIME[k], c = moveColor(f, DASHES, k);
  f.mcd = DASH_WAIT[k] + dur;
  if (!f.air) f.dir = o.x >= f.x ? 1 : -1;
  start2(f, { ...HIT, s: 1, a: dur, r: 3, d: 0, none: true, travel: true, w: "dash", p: k == "elastic" ? "jab" : k == "burrow" || k == "shadow" ? "crouch" : "dash" });
  f.mz = { k, t: 0, dur, way, x0: f.x, c, hit: false };
  if (k == "shadow" || k == "burrow") { f.hideT = dur - 6; f.inv = Math.max(f.inv, dur - 4); }
  if (k == "blink" || k == "portal") { f.hideT = 6; f.inv = Math.max(f.inv, 8); }
  S.move();
  return true;
};
const mzHit = (f, o, d, more = {}) => hurt2(f, o, { d, st: 18, kb: 4, vx: Math.sign(o.x - f.x) || f.dir, rk: 4, ...more }, o.x, o.y - 70, true);
const moveStep = (f) => {
  if (f.mcd > 0) f.mcd--;
  if (f.hideT > 0) f.hideT--;
  if (f.fadeT > 0) f.fadeT--;
  if (f.flip > 0) f.flip--;
  if (f.gust > 0) f.gust--;
  if (f.dgT > 0) f.dgT--;
  if (!f.air) f.dgAir = 0;
  const o = opp(f);
  if (f.trail) {
    for (const p of f.trail) { p.t--; if (p.t > 0 && !p.done && Math.abs(o.x - p.x) < 30 && Math.abs(o.y - 60 - p.y) < 50 && o.inv <= 0) { p.done = 1; o.burn = 60; o.hp = Math.max(1, o.hp - 6); } }
    f.trail = f.trail.filter((p) => p.t > 0);
  }
  const z = f.mz;
  if (!z) return;
  if (f.st != "atk" || !f.mv.travel || f.hp <= 0) { f.mz = null; f.hideT = 0; return; }
  if (z.k == "dodge") return dodgeStep(f, z);
  const t = ++z.t, lim = (x) => clamp(x, 28, SW - 28);
  if (f.air) f.vy = -.58;
  f.vx = 0;
  if (z.k == "speed") { f.x = lim(f.x + z.way * 17); if (t % 2 == 0) ghost(f, .9); }
  else if (z.k == "blink") { if (t == 3) { spark2(f.x, f.y - 60, 24, z.c, 6); f.x = lim(f.x + z.way * 230); spark2(f.x, f.y - 60, 24, z.c, 6); } }
  else if (z.k == "shadow") { if (t == 18) { f.x = lim(o.x + (Math.sign(o.x - z.x0) || f.dir) * 70); f.dir = o.x >= f.x ? 1 : -1; } }
  else if (z.k == "zap") { f.x = lim(f.x + z.way * 30); if (!z.hit && Math.abs(o.x - f.x) < 44 && o.y > -130) z.hit = mzHit(f, o, 32, { st: 26 }); }
  else if (z.k == "grapple") {
    if (t == 1) { const near = (o.x - f.x) * z.way > 40 && Math.abs(o.x - f.x) < 430; z.foe = near; z.to = near ? o.x - z.way * 64 : z.way > 0 ? SW - 50 : 50; }
    if (t > 10) f.x = lim(lerp(f.x, z.to, .22));
    if (z.foe && !z.hit && t > 14 && Math.abs(o.x - f.x) < 90) z.hit = mzHit(f, o, 40, { kb: 7 }) || true;
  } else if (z.k == "elastic") {
    if (t == 9 && (o.x - f.x) * z.way > 0 && Math.abs(o.x - f.x) < 220 && o.y > -130) mzHit(f, o, 34, { kb: 3 });
    if (t > 12) f.x = lim(f.x + z.way * 11);
  } else if (z.k == "burrow") {
    if (t > 6 && t < z.dur - 6) { f.x = lim(f.x + (f.ix || z.way) * 8); if (t % 3 == 0) spark2(f.x, 0, 4, z.c, 3); }
    if (t == z.dur - 5) { shake = Math.max(shake, 7); spark2(f.x, 0, 22, z.c, 7); if (Math.abs(o.x - f.x) < 80 && !o.air) mzHit(f, o, 56, { la: -10, kb: 2 }); }
  } else if (z.k == "portal") { if (t == 6) { const side = Math.sign(o.x - f.x) || f.dir; f.x = lim(o.x + side * 130); if (Math.abs(f.x - o.x) < 70) f.x = lim(o.x - side * 130); f.dir = o.x >= f.x ? 1 : -1; } }
  if (t >= z.dur) f.mz = null;
};
// Reads the controls: air powers, then double taps
const moveCtl = (f, i, o) => {
  airMove(f, i, o);
  if (i.x && i.x != f.xWas) {
    if (f.tapWay == i.x && T - f.tapAt < 18 && !f.mz && (!f.air ? f.st == "idle" || f.st == "walk" || f.st == "crouch" : f.st == "jump")) { dashMove(f, i.x); f.tapWay = 0; }
    else { f.tapWay = i.x; f.tapAt = T; }
  }
  f.xWas = i.x;
};

// ----- Pictures -----
const moveFx = (g, f) => {
  const y = f.y + FL, x = f.x;
  if (f.trail) for (const p of f.trail) flame(g, p.x, p.y + FL + 14, 4 + p.t * .25, 10 + p.t * .7, { c1: moveColor(f, AIRS, "blaze"), c2: "#ffd23a" }, p.x);
  const k = airOf(f), c = k && moveColor(f, AIRS, k);
  if (f.web) {
    // The rope is pinned by a spider net just under the health bars, so the hold can be seen
    const wc = f.web.c || c || "#f0f4ff", hx = x + f.dir * 14, hy = y - 92, top = Math.max(f.web.y + FL, 72), k = clamp((hy - top) / Math.max(1, hy - (f.web.y + FL)), 0, 1), ax = lerp(hx, f.web.x, k);
    for (const [dx, dy] of [[-44, -30], [-14, -46], [22, -44], [48, -24]]) webStrand(g, ax, top, ax + dx, top + dy, wc, 0, .5);
    webStrand(g, ax, top, hx, hy, wc, f.t * .5); webNet(g, ax, top, 24, wc, .3);
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(hx, hy, 3.4, 0, TAU); g.fill();
  }
  if (f.board) { bloom(g, x, y + 8, 46, c, .7); pg(g, [x - 46, y - 1, x + 38, y - 1, x + 52, y - 7, x + 40, y + 8, x - 36, y + 8], c, 2); pg(g, [x - 30, y + 1, x + 30, y + 1, x + 24, y + 4, x - 24, y + 4], "#ffffff", 0); }
  if (f.flying && k == "rocket") for (const q of [-9, 9]) { g.save(); g.translate(x + q, y - 8); g.scale(1, -1); flame(g, 0, 0, 8, 44, { c1: c, c2: "#ffe88a" }, q); g.restore(); }
  if (f.flying && (k == "flight" || k == "energy" || k == "levitate")) { if (k == "levitate") for (let n = 0; n < 3; n++) ringAt(g, x, y + 10 + n * 9 + Math.sin(T * .1 + n) * 3, 30 - n * 6, 6, c, 2); else if (k == "energy") { bloom(g, x, y - 60, 76, c, .55); ringAt(g, x, y + 4, 34, 9, c, 3, T * .2, T * .2 + 4.6); } else for (let n = 0; n < 3; n++) line(g, [x - f.vx * 4 - 22 + n * 20, y - 96 + n * 26, x - f.vx * 11 - 22 + n * 20, y - 96 + n * 26 - f.vy * 6], c, 2); }
  if (f.gust > 0) for (let n = 0; n < 3; n++) ringAt(g, x, y + 8 + n * 10, 20 + (16 - f.gust) * 3 + n * 6, 7, c, 3 - n * .6);
  if (f.cling) for (let n = 0; n < 3; n++) line(g, [x + f.cling * 30, y - 30 - n * 34, x + f.cling * 12, y - 44 - n * 34], c, 2.5);
  if (f.flip > 0) ringAt(g, x, y - 60, 52, 62, c || f.c.glow, 3, f.flip * .5, f.flip * .5 + 2.4);
  const z = f.mz;
  if (!z) return;
  const a = Math.min(1, (z.dur - z.t) / 5);
  if (z.k == "shadow") { g.fillStyle = "#0b0418"; g.beginPath(); g.ellipse(f.x, FL + 4, 48, 11, 0, 0, TAU); g.fill(); for (let n = 0; n < 8; n++) mote(g, f.x + Math.sin(n * 2.1 + z.t * .3) * 36, FL - (z.t * 3 + n * 11) % 50, 4, "smoke", z.c); }
  else if (z.k == "burrow") { pg(g, [x - 40, FL + 5, x - 18, FL - 12, x + 4, FL - 18, x + 24, FL - 8, x + 42, FL + 5], z.c, 2); for (let n = 0; n < 5; n++) rock(g, x - 30 + n * 15, FL - 10 - (z.t * 4 + n * 13) % 30, 4, { c1: z.c, c2: "#e0c090" }, z.t * .2 + n); }
  else if (z.k == "speed") for (let n = 0; n < 4; n++) line(g, [x - z.way * 30, y - 24 - n * 30, x - z.way * (110 + n % 2 * 40), y - 24 - n * 30], z.c, 3);
  else if (z.k == "zap") { for (let n = 0; n < 3; n++) bolt2(g, z.x0, y - 36 - n * 30, x, y - 36 - n * 30, { c1: z.c, c2: "#ffffff" }, T + n * 4); bloom(g, x, y - 60, 70, z.c, .8); }
  else if (z.k == "blink") { bloom(g, x, y - 60, 90 * a, z.c, a); for (let n = 0; n < 4; n++) ringAt(g, n < 2 ? z.x0 : x, y - 60, 10 + z.t * 4 + n % 2 * 8, 40 + z.t * 3, z.c, 2.5 * a); }
  else if (z.k == "portal") { const st = { c1: z.c, c2: "#ffffff", portal: "swirl", glow: 1, rune: "waves" }, q = Math.min(1, z.t / 4, a); portalAt(g, z.x0, y - 70, 40, st, q); if (z.t > 5) portalAt(g, x, y - 70, 40, st, q); }
  else if (z.k == "grapple" && z.to !== undefined) { const len = Math.min(1, z.t / 10), tx = z.foe ? opp(f).x : z.to + z.way * 40, x0 = x + f.dir * 34, x1 = lerp(x0, tx, len); line(g, [x0, y - 86, x1, y - 86], "#160d14", 5); line(g, [x0, y - 86, x1, y - 86], z.c, 2); pg(g, [x1 - z.way * 8, y - 98, x1 + z.way * 10, y - 86, x1 - z.way * 8, y - 74, x1, y - 86], z.c, 1.5); }
  else if (z.k == "elastic") { const len = Math.sin(Math.PI * clamp(z.t / 18, 0, 1)) * 190, x0 = x + z.way * 26; if (len > 8) { line(g, [x0, y - 86, x0 + z.way * len, y - 86], "#160d14", 15); line(g, [x0, y - 86, x0 + z.way * len, y - 86], z.c, 10); orb3(g, x0 + z.way * len, y - 86, 13, z.c); } }
};
