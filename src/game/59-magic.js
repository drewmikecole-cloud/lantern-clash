// Magic: thirteen schools (each with its own look and on-hit rule) and the spells they cast.
// A spell is a data row plus a go() that fires shots or places an effect in `magic`.

// spark: particle shape. ring: magic circle. rune: glyph set. hit: the school's own rule.
const SCHOOLS = {
  arcane: { n: "Arcane", t: "Hits feed your super meter.", c1: "#8a5cff", c2: "#d9c8ff", spark: "diamond", ring: "hex", rune: "runes", hit: (a) => gain(a.side, 8) },
  chaos: { n: "Chaos", t: "Each hit does something random: burn, freeze, stun or launch.", c1: "#ff2f6a", c2: "#ffb03a", spark: "shard", ring: "spiral", rune: "eyes", hit: (a, v) => { const k = R() * 4 | 0; if (k == 0) v.burn = 84; if (k == 1) v.chill = 110; if (k == 2) v.sn += 10; if (k == 3) launch(v, -8); } },
  dark: { n: "Dark", t: "Curses the rival: their hits do less damage.", c1: "#5a1e7a", c2: "#c46aff", spark: "smoke", ring: "double", rune: "thorns", hit: (a, v) => { v.curse = 240; } },
  divine: { n: "Divine", t: "Hits heal you.", c1: "#ffc83a", c2: "#fff8d8", spark: "cross", ring: "star", rune: "stars", hit: (a, v, d) => heal(a, d * .35) },
  runic: { n: "Runic", t: "Every third hit detonates a rune.", c1: "#2fd8c0", c2: "#e8fff8", spark: "glyph", ring: "double", rune: "runes", hit: (a, v, d, x, y) => { v.runes = (v.runes || 0) + 1; if (v.runes < 3) return; v.runes = 0; v.hp = Math.max(1, v.hp - 55); burst2(x, y, "#2fd8c0", 60); } },
  cosmic: { n: "Cosmic", t: "Gravity drags the rival toward you and floats them.", c1: "#3a5cff", c2: "#ffe8ff", spark: "star", ring: "star", rune: "stars", hit: (a, v) => { launch(v, -5); v.vx = -Math.sign(v.x - a.x) * 6; } },
  nature: { n: "Nature", t: "Vines root the rival in place.", c1: "#3aa83a", c2: "#d4ff7a", spark: "leaf", ring: "spiral", rune: "thorns", hit: (a, v) => { v.root = 75; } },
  blood: { n: "Blood", t: "Steals health. Casting costs a little.", c1: "#b0101c", c2: "#ff6a6a", spark: "drop", ring: "double", rune: "thorns", cost: 15, hit: (a, v, d) => heal(a, d * .55) },
  spirit: { n: "Spirit", t: "Drains the rival's super meter.", c1: "#4ad8e8", c2: "#eaffff", spark: "wisp", ring: "spiral", rune: "eyes", hit: (a, v) => { gain(v.side, -35); gain(a.side, 18); } },
  elemental: { n: "Elemental", t: "Takes turns: burn, freeze, shock.", c1: "#ff7a1f", c2: "#5ad0ff", spark: "triangle", ring: "hex", rune: "waves", hit: (a, v, d, x, y) => { a.turn = ((a.turn || 0) + 1) % 3; if (a.turn == 1) v.burn = 84; else if (a.turn == 2) v.chill = 110; else { v.sn += 8; spark2(x, y, 10, "#ffe04a", 7); } } },
  void: { n: "Void", t: "Breaks barriers and hurts through blocks.", c1: "#120a2c", c2: "#8a6aff", spark: "hole", ring: "double", rune: "eyes", hit: () => {} },
  time: { n: "Time", t: "Hits slow the rival down.", c1: "#e0b04a", c2: "#bfe8ff", spark: "gear", ring: "gear", rune: "gears", hit: (a, v) => { v.slow = Math.max(v.slow || 0, 90); } },
  illusion: { n: "Illusion", t: "Flips the rival's left and right for a moment.", c1: "#ff6ad8", c2: "#c8fff4", spark: "mirror", ring: "hex", rune: "waves", hit: (a, v) => { v.confuse = 100; } }
};
const gain = (side, n) => { teams[side].mt = clamp(teams[side].mt + n, 0, 300); };
const heal = (f, n) => { if (f.hp > 0) { f.hp = Math.min(f.c.hp, f.hp + n); f.red = Math.max(f.red, f.hp); } };
const launch = (v, vy) => { if (v.hp <= 0) return; if (!v.air) v.y = -1; v.air = true; v.vy = vy; v.st = "fall"; };

// ---------- Appearance choices ("auto" means the school's own) ----------
const MLOOK = {
  spark: ["Particles", ["auto", "diamond", "shard", "smoke", "cross", "glyph", "star", "leaf", "drop", "wisp", "triangle", "hole", "gear", "mirror"]],
  circle: ["Magic circle", ["auto", "hex", "double", "star", "spiral", "gear"]],
  rune: ["Rune pattern", ["auto", "runes", "stars", "eyes", "thorns", "waves", "gears"]],
  trail: ["Trail", ["auto", "particles", "ribbon", "none"]],
  portal: ["Portal", ["auto", "swirl", "rift", "gate"]],
  ward: ["Shield", ["auto", "bubble", "hex", "runes"]],
  gesture: ["Casting pose", ["auto", "push", "raise", "point", "sweep"]],
  impact: ["Impact", ["auto", "burst", "circle", "shards"]],
  creature: ["Creature", ["wisp", "hound", "raven", "golem"]]
};
const mstyle = (f) => {
  const m = f.c.custom || {}, S = SCHOOLS[m.school] || SCHOOLS.arcane, pick = (v, d) => !v || v == "auto" ? d : v;
  return { id: SCHOOLS[m.school] ? m.school : "arcane", c1: m.mc1 || S.c1, c2: m.mc2 || S.c2, spark: pick(m.spark, S.spark), ring: pick(m.circle, S.ring), rune: pick(m.rune, S.rune), trail: pick(m.trail, "particles"), portal: pick(m.portal, S.ring == "gear" ? "gate" : S.ring == "hex" ? "rift" : "swirl"), ward: pick(m.ward, S.ring == "hex" ? "hex" : S.rune == "runes" ? "runes" : "bubble"), gesture: pick(m.gesture, "push"), impact: pick(m.impact, "burst"), creature: m.creature || "wisp", glow: m.glowAmt ?? 1 };
};
const GESTURE = { push: ["castW", "cast"], raise: ["upW", "win"], point: ["jabW", "jab"], sweep: ["hvW", "hv"] };

// ---------- Drawing pieces ----------
// While powers are being drawn, every stroke gets a dark edge so it stands out on any stage
let inkFx = false;
const underInk = (g, c, w) => { if (!inkFx || w < 1.5 || g.globalCompositeOperation != "source-over" || c[0] != "#" || c.length != 7) return; const a = g.globalAlpha; g.globalAlpha = a * .7; g.strokeStyle = shade2(c, -.72); g.lineWidth = w + Math.min(4, 1.8 + w * .3); g.stroke(); g.globalAlpha = a; };
const line = (g, p, c, w = 2) => { g.lineJoin = "round"; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); underInk(g, c, w); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const ringAt = (g, x, y, rx, ry, c, w = 2, a0 = 0, a1 = TAU) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, a0, a1); underInk(g, c, w); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const mote = (g, x, y, r, shape, c) => {
  g.fillStyle = c;
  const poly = (p) => pg(g, p.map((v, i) => (i % 2 ? y : x) + v * r), c, inkFx && r > 2.4 ? 1 : 0);
  if (shape == "diamond") poly([0, -1.6, 1, 0, 0, 1.6, -1, 0]);
  else if (shape == "shard") poly([-.4, -1.8, 1.4, .2, -.2, .4, .4, 1.8, -1.4, -.2, .2, -.4]);
  else if (shape == "smoke" || shape == "wisp") { g.save(); g.globalAlpha *= .7; g.beginPath(); g.arc(x, y, r * 1.2, 0, TAU); g.fill(); g.beginPath(); g.arc(x - r, y + (shape == "wisp" ? r * 1.6 : r * .5), r * .7, 0, TAU); g.fill(); g.restore(); }
  else if (shape == "cross") { g.fillRect(x - r * 1.4, y - r * .35, r * 2.8, r * .7); g.fillRect(x - r * .35, y - r * 1.4, r * .7, r * 2.8); }
  else if (shape == "glyph") line(g, [x - r, y - r, x + r, y - r * .2, x - r, y + r * .3, x + r, y + r], c, 1.6);
  else if (shape == "star") poly([0, -1.7, .4, -.4, 1.7, 0, .4, .4, 0, 1.7, -.4, .4, -1.7, 0, -.4, -.4]);
  else if (shape == "leaf") poly([-1.6, .6, -.4, -.8, 1.6, -.6, .4, .8]);
  else if (shape == "drop") poly([0, -1.8, 1, .4, .5, 1.2, -.5, 1.2, -1, .4]);
  else if (shape == "triangle") poly([0, -1.4, 1.3, 1, -1.3, 1]);
  else if (shape == "hole") { g.beginPath(); g.arc(x, y, r * 1.2, 0, TAU); g.fill(); ringAt(g, x, y, r * 1.6, r * 1.6, "#8a6aff", 1.2); }
  else if (shape == "gear") { ringAt(g, x, y, r, r, c, r * .6); for (let i = 0; i < 6; i++) g.fillRect(x + Math.cos(i) * r * 1.4 - 1, y + Math.sin(i) * r * 1.4 - 1, 2.4, 2.4); }
  else poly([-.9, -1.4, .9, -.8, .9, 1.4, -.9, .8]);
};
const glyph = (g, x, y, s, set, i, c) => {
  if (set == "stars") mote(g, x, y, s * .6, "star", c);
  else if (set == "eyes") { ringAt(g, x, y, s, s * .55, c, 1.3); g.fillStyle = c; g.fillRect(x - 1, y - 1, 2.4, 2.4); }
  else if (set == "thorns") line(g, [x - s, y + s * .6, x, y - s, x + s * .3, y, x + s, y - s * .5], c, 1.5);
  else if (set == "waves") line(g, [x - s, y, x - s / 2, y - s / 2, x, y, x + s / 2, y - s / 2, x + s, y], c, 1.5);
  else if (set == "gears") mote(g, x, y, s * .55, "gear", c);
  else line(g, [[-1, -1, 0, 1, 1, -1], [0, -1, 0, 1, 1, 0, 0, 0], [-1, 1, 0, -1, 1, 1, -1, 0], [-1, -1, 1, -1, -1, 1, 1, 1]][i % 4].map((v, k) => (k % 2 ? y : x) + v * s * .7), c, 1.5);
};
// A magic circle. squash < 1 lays it on the ground.
const sigil = (g, x, y, r, st, squash = 1, alpha = 1, spin = T * .03) => {
  g.save(); g.translate(x, y); g.scale(1, squash); g.globalAlpha = clamp(alpha, 0, 1);
  const poly = (n, q, c, turn) => { const p = []; for (let i = 0; i <= n; i++) p.push(Math.cos(turn + i * TAU / n) * r * q, Math.sin(turn + i * TAU / n) * r * q); line(g, p, c, 1.8); };
  ringAt(g, 0, 0, r, r, st.c1, 4); ringAt(g, 0, 0, r, r, st.c2, 1.4);
  if (st.ring == "hex") { poly(6, .86, st.c2, spin); poly(3, .6, st.c1, -spin * 2); }
  else if (st.ring == "double") { ringAt(g, 0, 0, r * .66, r * .66, st.c2, 1.6); poly(4, .66, st.c1, spin * 1.5); }
  else if (st.ring == "star") { const p = []; for (let i = 0; i <= 10; i++) { const a = spin + i * TAU / 10, q = i % 2 ? .38 : .88; p.push(Math.cos(a) * r * q, Math.sin(a) * r * q); } line(g, p, st.c2, 1.8); }
  else if (st.ring == "spiral") for (let k = 0; k < 3; k++) ringAt(g, 0, 0, r * (.85 - k * .22), r * (.85 - k * .22), k % 2 ? st.c1 : st.c2, 2, spin * (k + 2) + k * 2, spin * (k + 2) + k * 2 + 4);
  else { for (let i = 0; i < 12; i++) { const a = spin + i * TAU / 12; line(g, [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2], st.c1, 4); } poly(2, .7, st.c2, spin * 4); ringAt(g, 0, 0, r * .4, r * .4, st.c2, 2); }
  for (let i = 0; i < 6; i++) { const a = -spin * 1.3 + i * TAU / 6; glyph(g, Math.cos(a) * r * .74, Math.sin(a) * r * .74, Math.max(3, r * .11), st.rune, i, st.c2); }
  g.restore();
};
const portalAt = (g, x, y, r, st, open) => {
  if (open <= 0) return; g.save(); g.translate(x, y); g.scale(Math.min(1, open), Math.min(1, open)); bloom(g, 0, 0, r * 1.9, st.c1, .7 * st.glow);
  // Rim, a well of stars, spiral arms falling inward and sparks thrown off the edge
  const outline = (q) => { g.beginPath(); if (st.portal == "rift") { for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i * TAU / 18, j = i % 2 ? .8 : 1.12 + .08 * Math.sin(T * .3 + i); g.lineTo(Math.cos(a) * r * .52 * q * j, Math.sin(a) * r * 1.35 * q * j); } } else if (st.portal == "gate") { g.moveTo(-r * .72 * q, r * q); g.lineTo(-r * .72 * q, -r * .4 * q); g.quadraticCurveTo(-r * .6 * q, -r * 1.1 * q, 0, -r * 1.3 * q); g.quadraticCurveTo(r * .6 * q, -r * 1.1 * q, r * .72 * q, -r * .4 * q); g.lineTo(r * .72 * q, r * q); } else g.ellipse(0, 0, r * .68 * q, r * 1.08 * q, 0, 0, TAU); g.closePath(); };
  outline(1.14); g.fillStyle = shade2(st.c1, -.6); g.fill(); outline(1.06); g.fillStyle = st.c1; g.fill(); outline(.97); g.fillStyle = st.c2; g.fill(); outline(.9); g.fillStyle = "#0b0418"; g.fill(); g.save(); g.clip();
  for (let k = 0; k < 5; k++) { const a0 = T * .07 + k * TAU / 5; g.strokeStyle = k % 2 ? st.c1 : shade2(st.c1, .35); g.lineWidth = r * .1; g.beginPath(); for (let i = 0; i <= 14; i++) { const q = 1 - i / 14, a = a0 + i * .3; g.lineTo(Math.cos(a) * r * .75 * q, Math.sin(a) * r * 1.2 * q); } g.stroke(); } bloom(g, 0, 0, r * .6, st.c2, .8); for (let i = 0; i < 12; i++) { const q = 1 - (T * .015 + i / 12) % 1; g.fillStyle = "#ffffff"; g.fillRect(Math.cos(i * 2.4 + T * .04) * r * .7 * q, Math.sin(i * 2.4 + T * .04) * r * 1.1 * q, 2, 2); } g.restore();
  for (let i = 0; i < 7; i++) { const a = i * .9 + T * .09, q = 1.1 + (T * .03 + i * .14) % .5; mote(g, Math.cos(a) * r * .68 * q, Math.sin(a) * r * 1.08 * q, 3.4, st.spark, i % 2 ? st.c1 : st.c2); }
  g.restore();
};

// ---------- The effects a spell leaves in the world ----------
const magic = [];
// Effects drawn behind the fighters, by kind
const BACKFX = {};
const magicClear = () => { magic.length = 0; };
const place = (f, k, life, more = {}) => { const e = { k, f, bk: f.powK || 1, side: f.side, t: 0, life, st: mstyle(f), x: f.x, y: f.y, dir: f.dir, ...more }; if (staying && e.step && life >= 250) { e.stay = 1; e.life = 1e9; } magic.push(e); if (magic.length > 24) { const i = magic.findIndex((q) => !q.stay); magic.splice(Math.max(0, i), 1); } return e; };
// A spell hit: blockable like a shot, and carries the school rule
const zap = (f, v, d, x, y, more = {}) => {
  const school = mstyle(f).id, r = hurt2(f, v, { d, st: 20, kb: 3, vx: Math.sign(v.x - f.x) || f.dir, rk: 4, school, ...more }, x, y, true);
  if (r === true) impact(mstyle(f), x, y);
  return r;
};
const impact = (st, x, y) => {
  if (low()) return burst2(x, y, st.c1, 24);
  magic.push({ k: "impact", side: -1, t: 0, life: 18, st, x, y });
};
const orb = (f, more) => { const st = mstyle(f); fire({ s: f.side, x: f.x + f.dir * 40, y: f.y - 80 * f.c.s, vx: 6.5 * f.dir, vy: 0, g: 0, r: 14, d: 62, l: 100, t: 0, k: "magic", c: st.c1, c2: st.c2, school: st.id, st, shape: "orb", ...more, d: (more.d ?? 62) * (f.powK || 1) }); S.proj(); };
const inFront = (e, o, near, far) => { const dx = (o.x - e.f.x) * e.f.dir; return dx > near && dx < far && o.y > -150; };
const CREATURES = { wisp: { every: 55, shot: { vx: 7, kind: "blast", r: 11 }, d: 26 }, hound: { every: 45, reach: 90, d: 34, ground: 1 }, raven: { every: 80, shot: { vx: 10, kind: "needle", r: 8 }, reach: 60, d: 30 }, golem: { every: 100, reach: 110, d: 70, ground: 1 } };

// Each spell: name, text, startup s, recovery r, cooldown cd (steps), go(caster, target)
const SPELLS = {
  bolt: { n: "Energy bolt", t: "A quick shot in your school's style.", s: 10, r: 18, go: (f) => orb(f, {}) },
  sword: { n: "Conjured sword", t: "A giant blade sweeps down in front of you.", s: 9, r: 24, go: (f) => place(f, "sword", 26, { step: (e, o) => { if (e.t == 11 && inFront(e, o, -20, 170)) zap(f, o, 82, o.x, o.y - 80, { kb: 7 }); } }) },
  whip: { n: "Arcane whip", t: "A long lash that flicks the rival away.", s: 8, r: 20, go: (f) => place(f, "whip", 22, { step: (e, o) => { if (e.t == 8 && inFront(e, o, 0, 250)) zap(f, o, 50, o.x, o.y - 80, { kb: 9 }); } }) },
  chain: { n: "Chains", t: "Hooks the rival and yanks them to you.", s: 12, r: 28, go: (f) => place(f, "chain", 30, { step: (e, o) => { if (e.t == 10 && inFront(e, o, 0, 360) && zap(f, o, 40, o.x, o.y - 70, { kb: 0, st: 34 }) === true) e.held = 1; if (e.held && e.t > 10) o.x = lerp(o.x, clamp(f.x + f.dir * 70, 28, SW - 28), .22); } }) },
  creature: { n: "Summon creature", t: "A helper fights beside you for a while.", s: 16, r: 22, cd: 480, go: (f) => { const st = mstyle(f); summon(f, { time: 450, creature: st.creature, st, ...CREATURES[st.creature] }); } },
  astral: { n: "Astral projection", t: "Your spirit dashes out, strikes and returns.", s: 8, r: 16, go: (f) => { const c = document.createElement("canvas"); c.width = SPW; c.height = SPH; c.getContext("2d").drawImage(sprite(f.c, P.kick, T, {}), 0, 0); place(f, "astral", 44, { img: c, step: (e, o) => { e.x = f.x + f.dir * Math.sin(e.t / 44 * Math.PI) * 290; if (!e.hit && Math.abs(e.x - o.x) < 46 && o.y > -110) e.hit = zap(f, o, 58, o.x, o.y - 70); } }); } },
  ward: { n: "Mystic shield", t: "Soaks up damage until it breaks.", s: 6, r: 12, cd: 420, go: (f) => raise(f, { hp: 140, time: 360 }) },
  reflect: { n: "Reflection", t: "For a short time, shots bounce back.", s: 4, r: 12, cd: 240, go: (f) => { f.mirror = 90; } },
  clones: { n: "Duplicates", t: "Two copies take the next two hits for you.", s: 10, r: 14, cd: 480, go: (f) => { const c = document.createElement("canvas"); c.width = SPW; c.height = SPH; c.getContext("2d").drawImage(sprite(f.c, P.idle, T, {}), 0, 0); f.clones = 2; f.cloneT = 420; f.cloneImg = c; } },
  portal: { n: "Portal strike", t: "A portal opens behind the rival and fires into their back.", s: 10, r: 18, go: (f, o) => place(f, "portal", 46, { x: clamp(o.x + Math.sign(o.x - f.x || f.dir) * 110, 40, SW - 40), y: -82, step: (e, q) => { if (e.t == 18) orb(f, { x: e.x, y: e.y, vx: Math.sign(q.x - e.x) * 9, d: 64, l: 40 }); } }) },
  blink: { n: "Blink", t: "Teleport behind the rival and hit.", s: 9, r: 18, cd: 90, go: (f, o) => { place(f, "portal", 22, { y: -70 }); f.x = clamp(o.x + f.dir * 58, 30, SW - 30); f.dir *= -1; place(f, "portal", 22, { y: -70 }); place(f, "wait", 8, { step: (e, q) => { if (e.t == 5 && Math.abs(q.x - f.x) < 90) zap(f, q, 60, q.x, q.y - 70, { kb: 6 }); } }); } },
  bind: { n: "Binding circle", t: "A circle forms under the rival. Move or be held.", s: 10, r: 18, cd: 240, go: (f, o) => place(f, "bind", 56, { x: o.x, step: (e, q) => { if (e.t == 32 && !q.air && Math.abs(q.x - e.x) < 55 && zap(f, q, 34, q.x, q.y - 30) === true) q.root = 110; } }) },
  disc: { n: "Floating disc", t: "Ride a disc: hold Up after a jump to fly.", s: 6, r: 8, cd: 480, go: (f) => transform(f, { time: 420, spd: 1.15, fly: true, disc: mstyle(f) }) },
  telekinesis: { n: "Telekinesis", t: "Lift the rival and slam them down. Blocking stops it.", s: 14, r: 30, cd: 300, go: (f, o) => { if (Math.abs(o.x - f.x) > 360 || o.st == "block" || o.st == "down" || o.inv > 0) return; place(f, "lift", 46, { v: o, step: (e, q) => { if (q != e.v || q.hp <= 0) return e.life = e.t; if (e.t < 40) { launch(q, 0); q.y = lerp(q.y, -170, .12); q.vx = 0; } else if (e.t == 40) zap(f, q, 90, q.x, q.y - 40, { la: 11, kb: 1 }); } }); } },
  warp: { n: "Reality warp", t: "Bends space ahead. Caught rivals swap places with you.", s: 14, r: 22, cd: 180, go: (f) => place(f, "warp", 34, { x: f.x + f.dir * 150, step: (e, o) => { if (e.t == 16 && Math.abs(o.x - e.x) < 85 && zap(f, o, 60, o.x, o.y - 70) === true) { const x = f.x; f.x = o.x; o.x = x; f.dir *= -1; } } }) },
  prison: { n: "Dimensional prison", t: "Seals the rival away, then spits them out hurt.", s: 22, r: 30, cd: 720, go: (f, o) => { if (Math.abs(o.x - f.x) > 300 || o.inv > 0 || o.st == "block" || o.st == "down") return; o.prison = 100; place(f, "prison", 100, { v: o, step: (e, q) => { if (q != e.v) return e.life = e.t; e.x = q.x; if (e.t == 99) { q.prison = 0; q.inv = 0; zap(f, q, 100, q.x, q.y - 70, { la: -7 }); } } }); } },
  meteor: { n: "Meteor", t: "A rock of raw magic falls on the rival.", s: 18, r: 24, cd: 150, go: (f, o) => { const from = clamp(o.x - f.dir * 170, 0, SW); orb(f, { x: from, y: -330, vx: (o.x - from) / 40, vy: 6, g: .1, r: 24, d: 96, shape: "meteor" }); } },
  slowtime: { n: "Time slow", t: "The rival moves in slow motion.", s: 16, r: 22, cd: 720, go: (f, o) => { o.slow = 240; place(f, "clock", 60, { x: o.x, v: o, step: (e) => { e.x = e.v.x; } }); } },
  gravity: { n: "Gravity well", t: "Drags the rival in, then crushes them.", s: 14, r: 22, cd: 300, go: (f) => place(f, "well", 80, { x: clamp(f.x + f.dir * 170, 40, SW - 40), y: -100, step: (e, o) => { const d = e.x - o.x; if (Math.abs(d) < 230 && o.st != "down" && !o.prison) o.x += clamp(d, -3.2, 3.2); if (e.t == 74 && Math.abs(d) < 70) zap(f, o, 80, o.x, o.y - 70, { la: -8 }); } }) },
  blast: { n: "Arcane explosion", t: "Marks the spot, then blows up. Get clear.", s: 12, r: 20, cd: 120, go: (f, o) => place(f, "mark", 44, { x: o.x, y: o.y - 60, step: (e, q) => { if (e.t == 30) { burst2(e.x, e.y, e.st.c1, 110); shake = Math.max(shake, 8); if (Math.hypot(q.x - e.x, q.y - 60 - e.y) < 90) zap(f, q, 88, q.x, q.y - 70, { la: -7 }); } } }) },
  trap: { n: "Rune trap", t: "Leave a rune on the ground. It springs when stepped on.", s: 10, r: 16, cd: 90, go: (f) => { const mine = magic.filter((e) => e.k == "trap" && e.side == f.side); if (mine.length > 1) mine[0].life = 0; place(f, "trap", 600, { x: clamp(f.x + f.dir * 110, 40, SW - 40), step: (e, o) => { if (e.t > 24 && !o.air && Math.abs(o.x - e.x) < 38 && zap(f, o, 76, o.x, o.y - 30, { la: -10, kb: 1 }) === true) e.life = e.t; } }); } },
  wall: { n: "Barrier wall", t: "A wall that stops shots and keeps the rival back.", s: 10, r: 16, cd: 420, go: (f) => place(f, "wall", 240, { x: clamp(f.x + f.dir * 85, 40, SW - 40), step: (e, o) => { for (const p of pr) if (p.s != e.side && !p.su && Math.abs(p.x - e.x) < p.r + 10 && p.y > -190) { p.l = 0; burst2(p.x, p.y, e.st.c1, 22); } const d = o.x - e.x; if (Math.abs(d) < 30 && o.y > -170) o.x = e.x + (d > 0 ? 30 : -30); } }) },
  blades: { n: "Floating blades", t: "Three blades circle you, then fly at the rival.", s: 10, r: 12, cd: 210, go: (f) => place(f, "blades", 80, { left: 3, step: (e, o) => { e.x = f.x; e.y = f.y; if (e.t >= 30 && (e.t - 30) % 16 == 0 && e.left > 0) { e.left--; const x = f.x + f.dir * 20, y = f.y - 130, d = Math.abs(o.x - x) / 11 || 1; orb(f, { x, y, vx: Math.sign(o.x - x || f.dir) * 11, vy: clamp((o.y - 70 - y) / d, -5, 5), r: 10, d: 38, shape: "blade" }); } } }) },
  strike: { n: "Mystic strike", t: "A charged close blow.", s: 6, r: 16, go: (f, o) => { place(f, "fist", 16, {}); if (inFront({ f }, o, -20, 100)) zap(f, o, 76, o.x, o.y - 80, { kb: 8 }); } }
};
for (const id in SPELLS) ABILITIES["m_" + id] = { n: SPELLS[id].n, t: SPELLS[id].t, kind: "spell", spell: id, magic: true };
KINDS.spell = (f, a) => {
  const s = SPELLS[a.spell], id = a.spell;
  f.cds ||= {}; if (STAYS.has(id) && !formGate(f, id)) return;
  if (f.cds[id] > 0) { spark2(f.x + f.dir * 30, f.y - 80, 5, "#9aa0b8", 2); return; }
  const st = mstyle(f), plain = s.ring || s.elem || s.gad || s.hum, [w, p] = plain ? GESTURE.point : GESTURE[st.gesture], cost = !plain && SCHOOLS[st.id].cost;
  if (cost) f.hp = Math.max(1, f.hp - cost);
  start2(f, { ...HIT, s: s.s, a: 1, r: s.r, d: 0, w, p, spell: id });
};
const castSpell = (f, id) => { const s = SPELLS[id]; const r = s.ring && ringOf(f);
  if (STAYS.has(id)) return changeTo(f, id, () => s.go(f, opp(f)));
  if (s.cd) f.cds[id] = r && r.quick ? s.cd >> 1 : s.cd; f.powK = (f.mv && f.mv.powK || 1) * (s.cd >= 90 ? 1 : wornK(f, id)); s.go(f, opp(f)); f.powK = 1; };

// ---------- Every step ----------
const magicStep = () => {
  perchStep(A(0)); perchStep(A(1));
  for (const t of teams) for (const f of t.m) { if (f.formCd > 0) f.formCd--; if (f.formNo > 0) f.formNo--; }
  // A form's own effect waits while its fighter is tagged out
  for (const e of magic) { if (e.stay && A(e.side) != e.f) continue; e.t++; if (e.step && e.t < e.life) e.step(e, A(1 - e.side)); }
  let n = 0; for (const e of magic) if (e.t < e.life) magic[n++] = e; magic.length = n;
};
// Timers on a fighter: rooted, slowed, cursed, confused, mirrored, sealed, copies, cooldowns
const magicStatus = (f) => {
  for (const k of ["root", "slow", "curse", "confuse", "mirror"]) if (f[k] > 0) f[k]--;
  if (f.cloneT > 0 && --f.cloneT <= 0) f.clones = 0;
  const rg = ringOf(f);
  if (rg && rg.tick && f.hp > 0) rg.tick(f, A(1 - f.side));
  if (f.prison > 0) { f.prison--; f.inv = Math.max(f.inv, 2); f.vx = 0; }
  if (f.cds) for (const k in f.cds) if (f.cds[k] > 0) f.cds[k]--;
  if (f.slow > 0 && f.st == "walk") f.vx *= .55;
};
// What the status does to a player's controls
const hexed = (f, i) => f.prison > 0 ? { ...mk() } : f.root > 0 || f.confuse > 0 ? { ...i, x: f.root > 0 ? 0 : -i.x, y: f.root > 0 ? Math.max(0, i.y) : i.y } : i;
// Copies take a hit instead of the fighter
const dodged = (v, x, y) => { if (!(v.clones > 0)) return false; v.clones--; v.inv = 20; burst2(x, y, "#e8e8ff", 40); spark2(x, y, 14, "#c8c8ff", 4); return true; };

// ---------- Picture ----------
const casterFx = (g, f) => {
  const st = mstyle(f), x = f.x, y = f.y + FL, m = f.st == "atk" ? f.mv : null;
  if (m && m.spell && SPELLS[m.spell].elem) { const es = estyle(f, SPELLS[m.spell].elem), k = clamp(f.t / m.s, 0, 1), a = f.t < m.s ? 1 : Math.max(0, 1 - (f.t - m.s) / m.r), hx = x + f.dir * 44, hy = y - 82 * f.c.s; bloom(g, hx, hy, 46 * es.glow, es.c1, .85 * a); g.save(); g.globalAlpha = a; for (let i = 0; i < 8; i++) { const q = i * .8 + T * .15, r = 40 * (1 - (k + i * .12) % 1) + 4; mote(g, hx + Math.cos(q) * r, hy + Math.sin(q) * r, 3.4, es.spark, i % 2 ? es.c1 : es.c2); } g.restore(); }
  if (m && m.spell && !SPELLS[m.spell].ring && !SPELLS[m.spell].elem && !SPELLS[m.spell].gad && !SPELLS[m.spell].hum) { const k = clamp(f.t / m.s, 0, 1), a = f.t < m.s ? k : 1 - (f.t - m.s) / m.r; sigil(g, x, y + 2, 52 * (.4 + k * .6), st, .28, a); sigil(g, x + f.dir * 46, y - 82 * f.c.s, 22 * k, st, 1, a); bloom(g, x + f.dir * 40, y - 82 * f.c.s, 46 * st.glow, st.c1, .8 * a); for (let i = 0; i < 7; i++) { const q = i * .9 + T * .12, r = 44 * (1 - (k + i * .14) % 1); mote(g, x + f.dir * 40 + Math.cos(q) * r, y - 82 * f.c.s + Math.sin(q) * r, 3, st.spark, i % 2 ? st.c1 : st.c2); } }
  if (f.base && f.c.disc) { const d = f.c.disc; bloom(g, x, y + 4, 50, d.c1, .7); sigil(g, x, y + 5, 42, d, .26, .95, T * .12); }
  if (f.clones > 0 && f.cloneImg) { g.save(); g.imageSmoothingEnabled = true; for (let i = 0; i < f.clones; i++) { g.save(); g.globalAlpha = .38 + .1 * Math.sin(T * .1 + i * 2); g.translate(x + (i ? 1 : -1) * (54 + Math.sin(T * .05 + i) * 8), y); g.scale(f.dir, 1); g.drawImage(f.cloneImg, -AX / UP, -AY / UP, SPW / UP, SPH / UP); g.restore(); } g.restore(); }
  const top = y - 140 * f.c.s;
  if (f.root > 0 && !magic.some((e) => e.k == "mbwrap" && e.v == f)) for (let i = 0; i < 5; i++) line(g, [x - 40 + i * 20, y + 4, x - 30 + i * 15 + Math.sin(T * .1 + i) * 6, y - 20, x - 18 + i * 9, y - 36 - i % 2 * 12], i % 2 ? "#2f7a2a" : "#7acb3a", 4);
  if (f.curse > 0) for (let i = 0; i < 3; i++) mote(g, x + Math.cos(T * .08 + i * 2) * 24, top + Math.sin(T * .08 + i * 2) * 7, 4, "smoke", "#6a2aa8");
  if (f.slow > 0) { ringAt(g, x, top, 11, 11, "#ffe9a0", 2); line(g, [x, top - 8, x, top, x + Math.cos(T * .04) * 7, top + Math.sin(T * .04) * 7], "#ffe9a0", 2); }
  if (f.confuse > 0) for (let i = 0; i < 3; i++) mote(g, x + Math.cos(T * .15 + i * 2.1) * 26, top - 8 + Math.sin(T * .15 + i * 2.1) * 8, 4, "star", i % 2 ? "#ff6ad8" : "#c8fff4");
  if (f.runes > 0) for (let i = 0; i < f.runes; i++) glyph(g, x - 9 + i * 18, top - 18, 7, "runes", i, "#2fd8c0");
  if (f.mirror > 0) { g.save(); g.globalAlpha = .75; const mx = x + f.dir * 40; pg(g, [mx - 5, y - 150, mx + 7, y - 138, mx + 7, y - 6, mx - 5, y - 18], "#bfe8ff55", 0); line(g, [mx - 5, y - 150, mx + 7, y - 138, mx + 7, y - 6, mx - 5, y - 18, mx - 5, y - 150], st.c2, 2); g.restore(); }
  if (f.ward) { const stw = f.ward.st || st, cy = y - 62 * f.c.s, rx = 46 * f.c.s, ry = 78 * f.c.s; if (stw.ward == "hex") { const p = []; for (let i = 0; i <= 6; i++) p.push(x + Math.cos(i * TAU / 6) * rx * 1.1, cy + Math.sin(i * TAU / 6) * ry); line(g, p, stw.c1, 5); line(g, p, stw.c2, 2); } else if (stw.ward == "runes") for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + T * .05; glyph(g, x + Math.cos(a) * rx, cy + Math.sin(a) * ry, 9, stw.rune, i, stw.c2); } else { g.save(); g.globalAlpha = .22; g.fillStyle = stw.c1; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, TAU); g.fill(); g.restore(); ringAt(g, x, cy, rx, ry, stw.c2, 2.4); ringAt(g, x, cy, rx * .9, ry * .9, stw.c1, 2, T * .08, T * .08 + 2); } }
};
const spellFx = (g, e) => {
  const st = e.st, k = e.t / e.life, x = e.x, f = e.f, fade = Math.min(1, (e.life - e.t) / 8), y = (e.y || 0) + FL;
  const X = RFX[e.k] || EFX[e.k] || GFX[e.k];
  if (X) return X(g, e, x, y);
  if (e.k == "impact") { const r = 14 + k * 46; if (st.impact == "circle") sigil(g, x, y, r, st, 1, 1 - k); else if (st.impact == "shards") for (let i = 0; i < 8; i++) mote(g, x + Math.cos(i * .8) * r * 1.3, y + Math.sin(i * .8) * r, 7 * (1 - k), "shard", i % 2 ? st.c1 : st.c2); else { bloom(g, x, y, r * 1.6, st.c1, 1 - k); for (let i = 0; i < 9; i++) mote(g, x + Math.cos(i * .7) * r, y + Math.sin(i * .7) * r, 5 * (1 - k), st.spark, i % 2 ? st.c1 : st.c2); } return; }
  if (e.k == "sword") { const a = lerp(-2.2, .5, clamp((e.t - 3) / 9, 0, 1)); g.save(); g.translate(f.x + e.dir * 20, f.y + FL - 90); g.scale(e.dir, 1); g.rotate(a); g.globalAlpha = fade; bloom(g, 90, 0, 90, st.c1, .7 * st.glow); pg(g, [20, -12, 140, -10, 168, 0, 140, 10, 20, 12], st.c1); pg(g, [28, -4, 140, -4, 156, 0, 140, 2, 28, 2], st.c2, 0); pg(g, [12, -24, 22, -24, 22, 24, 12, 24], st.c2); for (let i = 0; i < 4; i++) glyph(g, 48 + i * 26, 0, 6, st.rune, i, st.c1); g.restore(); if (e.t > 5 && e.t < 16) ringAt(g, f.x + e.dir * 20, f.y + FL - 90, 130, 110, st.c2, 3, e.dir > 0 ? -1.4 : Math.PI - .4, e.dir > 0 ? .4 : Math.PI + 1.4); }
  else if (e.k == "whip" || e.k == "chain") { const reach = (e.k == "whip" ? 250 : 360) * Math.sin(Math.PI * clamp(e.t / (e.life * .9), 0, 1)), x0 = f.x + e.dir * 30, y0 = f.y + FL - 84, p = []; const o = A(1 - e.side), len = e.held ? Math.abs(o.x - x0) : reach; for (let i = 0; i <= 14; i++) p.push(x0 + e.dir * len * i / 14, y0 + (e.k == "whip" ? Math.sin(i * .6 - e.t * .7) * 22 * (1 - i / 16) : Math.sin(i + T * .3) * 2)); if (e.k == "whip") { line(g, p, st.c1, 7); line(g, p, st.c2, 2.4); mote(g, p[28], p[29], 6, st.spark, st.c2); } else { for (let i = 0; i < p.length - 2; i += 2) ringAt(g, (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2, Math.max(5, len / 30), i % 4 ? 3 : 6, i % 4 ? st.c2 : st.c1, 3); pg(g, [p[28], p[29] - 9, p[28] + e.dir * 14, p[29], p[28], p[29] + 9], st.c1); } }
  else if (e.k == "astral") { g.save(); g.imageSmoothingEnabled = true; g.translate(x, f.y + FL); g.scale(e.dir, 1); g.globalAlpha = .7 * fade; g.globalCompositeOperation = "lighter"; g.drawImage(e.img, -AX / UP, -AY / UP, SPW / UP, SPH / UP); g.restore(); bloom(g, x, f.y + FL - 70, 80, st.c1, .6 * fade * st.glow); mote(g, x - e.dir * 30, f.y + FL - 60, 6, st.spark, st.c2); }
  else if (e.k == "portal") portalAt(g, x, y, 42, st, Math.min(e.t / 8, fade));
  else if (e.k == "bind") { sigil(g, x, FL + 4, 60, st, .28, fade); if (e.t > 30) for (let i = 0; i < 6; i++) line(g, [x + Math.cos(i) * 56, FL + 4 + Math.sin(i) * 14, x + Math.cos(i) * 18, FL - 40 - (i % 3) * 16], i % 2 ? st.c1 : st.c2, 3.5); }
  else if (e.k == "lift") { const v = e.v; ringAt(g, v.x, v.y + FL - 60, 44 + Math.sin(T * .3) * 4, 60, st.c1, 3); for (let i = 0; i < 8; i++) { const q = (T * .03 + i / 8) % 1; mote(g, v.x + Math.sin(i * 2.6) * 34, FL - q * Math.max(30, -v.y + 30), 3, st.spark, i % 2 ? st.c1 : st.c2); } sigil(g, f.x + e.dir * 34, f.y + FL - 88, 15, st, 1, fade); }
  else if (e.k == "warp") { for (let i = 0; i < 7; i++) { const q = (e.t * .03 + i / 7) % 1; ringAt(g, x + Math.sin(e.t * .3 + i) * 8, FL - 70, 90 * (1 - q), 100 * (1 - q) * (.6 + .4 * Math.sin(e.t * .2 + i * 2)), i % 2 ? st.c1 : st.c2, 2 + q * 3); } for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? st.c1 : st.c2; g.globalAlpha = .45 * fade; g.fillRect(x - 80 + Math.sin(i * 9 + e.t * .6) * 16, FL - 150 + i * 17, 160, 3); } g.globalAlpha = 1; }
  else if (e.k == "prison") { const v = e.v, q = Math.min(1, e.t / 10), cy = v.y + FL - 70; g.save(); g.globalAlpha = .72; g.fillStyle = "#0b0418"; g.fillRect(v.x - 42 * q, cy - 86 * q, 84 * q, 172 * q); g.restore(); const b = [v.x - 42 * q, cy - 86 * q, v.x + 42 * q, cy - 86 * q, v.x + 42 * q, cy + 86 * q, v.x - 42 * q, cy + 86 * q, v.x - 42 * q, cy - 86 * q]; line(g, b, st.c1, 6); line(g, b, st.c2, 2); for (let i = -1; i <= 1; i++) line(g, [v.x + i * 20 * q, cy - 86 * q, v.x + i * 20 * q, cy + 86 * q], st.c1, 2); sigil(g, v.x, cy, 28, st, 1, .9); }
  else if (e.k == "clock") { const v = e.v; sigil(g, v.x, v.y + FL - 70, 66, { ...st, ring: "gear", rune: "gears" }, 1, fade * .9, -e.t * .02); line(g, [v.x, v.y + FL - 118, v.x, v.y + FL - 70, v.x + 26, v.y + FL - 56], st.c2, 3); }
  else if (e.k == "well") { bloom(g, x, y, 110, st.c1, .7 * fade * st.glow); g.fillStyle = "#06020f"; g.beginPath(); g.arc(x, y, 20 * fade, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { const q = 1 - (e.t * .035 + i / 4) % 1; ringAt(g, x, y, 90 * q, 42 * q, i % 2 ? st.c2 : st.c1, 2.4); } for (let i = 0; i < 10; i++) { const a = i * .63 + e.t * .12, r = 80 * (1 - (e.t * .02 + i * .1) % 1) + 14; mote(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .55, 3, st.spark, st.c2); } }
  else if (e.k == "mark") { if (e.t < 30) { sigil(g, x, y, 20 + e.t * 2, st, 1, .9, e.t * .2); if (e.t % 6 < 3) bloom(g, x, y, 34, st.c2, 1); } else { const q = (e.t - 30) / 14; bloom(g, x, y, 90 + q * 60, st.c1, 1 - q); ringAt(g, x, y, 30 + q * 80, 30 + q * 80, st.c2, 8 * (1 - q) + 1); for (let i = 0; i < 14; i++) mote(g, x + Math.cos(i * .45) * (20 + q * 100), y + Math.sin(i * .45) * (20 + q * 100), 7 * (1 - q), st.spark, i % 2 ? st.c1 : st.c2); } }
  else if (e.k == "trap") { sigil(g, x, FL + 4, 34, st, .28, e.t > 24 ? .5 + .2 * Math.sin(T * .1) : 1); if (e.t % 30 < 8) mote(g, x, FL - 10 - e.t % 30, 3, st.spark, st.c2); }
  else if (e.k == "wall") { const h = 180 * Math.min(1, e.t / 8); g.save(); g.globalAlpha = .35 * fade; g.fillStyle = st.c1; g.fillRect(x - 11, FL - h, 22, h + 4); g.globalAlpha = fade; line(g, [x - 11, FL + 4, x - 11, FL - h, x + 11, FL - h, x + 11, FL + 4], st.c2, 2.4); for (let i = 0; i < 5; i++) glyph(g, x, FL - 18 - i * 34, 8, st.rune, i, st.c2); g.restore(); }
  else if (e.k == "blades") for (let i = 0; i < e.left; i++) { const a = T * .09 + i * TAU / 3, bx = f.x + Math.cos(a) * 52, by = f.y + FL - 112 + Math.sin(a) * 20; bloom(g, bx, by, 22, st.c1, .7); pg(g, [bx - 4, by - 18, bx + 4, by - 18, bx + 3, by + 10, bx, by + 20, bx - 3, by + 10], st.c2); pg(g, [bx - 10, by - 18, bx + 10, by - 18, bx + 8, by - 13, bx - 8, by - 13], st.c1); }
  else if (e.k == "fist") { const fx0 = f.x + e.dir * 62, fy = f.y + FL - 84; sigil(g, fx0, fy, 16 + k * 30, st, 1, 1 - k, e.t * .2); bloom(g, fx0, fy, 70, st.c1, (1 - k) * st.glow); for (let i = 0; i < 6; i++) mote(g, fx0 + Math.cos(i) * k * 60, fy + Math.sin(i) * k * 40, 5 * (1 - k), st.spark, i % 2 ? st.c1 : st.c2); }
};
// A spell shot, drawn around 0,0
const magicShot = (g, p, d) => {
  const st = p.st, r = p.r, t = p.t;
  if (st.elem) return elemShot(g, p, d);
  if (st.sup) return slab(g, p.t, st.c1);
  if (st.gad && p.shape != "missile") return gadShot(g, p, d);
  if (p.shape == "missile") { g.rotate(Math.atan2(p.vy, p.vx)); for (let i = 1; i < 5; i++) mote(g, -16 - i * 8, Math.sin(t * .6 + i) * 3, 5 - i, "wisp", st.c2); solid(g, [-15, -6, 6, -6, 17, 0, 6, 6, -15, 6], st); solid(g, [-15, -6, -22, -13, -8, -6], st); solid(g, [-15, 6, -22, 13, -8, 6], st); return; }
  if (p.shape == "blade") { g.rotate(Math.atan2(p.vy, p.vx)); pg(g, [-20, -4, 10, -4, 22, 0, 10, 4, -20, 4], st.c2); pg(g, [-20, -10, -15, -10, -15, 10, -20, 10], st.c1); return; }
  if (st.trail != "none") for (let i = 1; i < 6; i++) { const q = -d * r * i * .72; if (st.trail == "ribbon") line(g, [q + d * r * .7, Math.sin(t * .5 + i) * 7, q, Math.sin(t * .5 + i + 1) * 7], i % 2 ? st.c1 : st.c2, 7 - i); else mote(g, q, Math.sin(t * .4 + i * 2) * r * .5, r * (.34 - i * .04), st.spark, i % 2 ? st.c1 : st.c2); }
  if (p.shape == "meteor") { orb3(g, 0, 0, r, st.c1); for (let i = 0; i < 6; i++) mote(g, Math.cos(i * 1.05 + t * .2) * r * .9, Math.sin(i * 1.05 + t * .2) * r * .9, 5, "shard", st.c2); orb3(g, 0, 0, r * .45, st.c2); return; }
  mote(g, 0, 0, r * .75, st.spark, st.c1); mote(g, 0, 0, r * .42, st.spark, st.c2); sigil(g, 0, 0, r * 1.15, st, 1, .65, t * .15 * d);
};
// Creature helpers, drawn at the helper's position
const creature = (g, m, x, y, d) => {
  const st = m.u.st, k = m.u.creature, q = Math.sin(T * .2);
  g.save(); g.translate(x, y); g.scale(d, 1); bloom(g, 0, 0, 40, st.c1, .6);
  if (k == "drone") { pg(g, [-16, -6, 16, -6, 20, 2, 8, 10, -8, 10, -20, 2], "#4a5060"); pg(g, [-12, -3, 12, -3, 10, 2, -10, 2], st.c1, 0); orb3(g, 12, 3, 4.6, st.c2); for (const sx of [-24, 24]) { line(g, [sx * .6, -6, sx, -14], "#160d14", 3); line(g, [sx - 13 * Math.abs(q), -15, sx + 13 * Math.abs(q), -15], "#cfd8e6", 2.4); } }
  else if (k == "drake") { const w = q * 12; pg(g, [-6, -4, -30, -26 - w, -22, -6 - w * .4, -36, -10 - w, -20, 2], st.c2); pg(g, [-20, 2, -4, -8, 12, -10, 20, -20, 34, -14, 24, -8, 16, 2, 0, 8, -18, 8], st.c1); line(g, [-18, 6, -34, 12 + q * 4, -46, 4], st.c1, 5); g.fillStyle = st.c2; g.fillRect(24, -16, 4, 4); }
  else if (k == "hound") { pg(g, [-24, -4, 8, -12, 16, -24, 22, -18, 32, -14, 30, -6, 18, -4, 12, 6, -20, 8], st.c1); for (const lx of [-18, -10, 6, 12]) line(g, [lx, 4, lx + (lx % 4 ? q : -q) * 6, 24], st.c1, 5); line(g, [-24, -4, -36, -16 + q * 4], st.c2, 4); g.fillStyle = st.c2; g.fillRect(22, -15, 4, 4); }
  else if (k == "raven") { pg(g, [-14, 0, 4, -8, 16, -6, 26, -2, 14, 2, 2, 8, -10, 6, -24, 10], st.c1); pg(g, [-4, -4, -20, -20 - q * 12, 0, -14 - q * 6, 8, -4], st.c2); g.fillStyle = "#fff"; g.fillRect(12, -5, 3, 3); }
  else if (k == "golem") { pg(g, [-18, -30, 18, -30, 24, -4, 14, 4, -14, 4, -24, -4], st.c1); pg(g, [-9, -46, 9, -46, 11, -30, -11, -30], st.c1); for (const s of [-1, 1]) { pg(g, [s * 22, -26, s * 34, -20, s * 32, 4 + q * 3 * s, s * 22, 4], st.c1); pg(g, [s * 4, 4, s * 14, 4, s * 16, 26, s * 4, 26], st.c1); } g.fillStyle = st.c2; g.fillRect(2, -41, 7, 4); glyph(g, 0, -14, 8, st.rune, 0, st.c2); }
  else { orb3(g, 0, 0, 12, st.c1); orb3(g, 3, -3, 5, st.c2); for (let i = 0; i < 3; i++) mote(g, Math.cos(T * .12 + i * 2.1) * 21, Math.sin(T * .12 + i * 2.1) * 12, 4, st.spark, st.c2); }
  g.restore();
};
const magicFx = (g) => {
  inkFx = true;
  for (const s of [0, 1]) { const f = A(s); if (!f.gone) casterFx(g, f); ringFxAt(g, f); gearFx(g, f); moveFx(g, f); }
  for (const e of magic) { if (e.stay && A(e.side) != e.f) continue; g.save(); spellFx(g, e); g.restore(); }
  inkFx = false;
};
