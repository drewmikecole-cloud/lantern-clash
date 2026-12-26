// Elemental powers: fire, lightning, ice, earth, water and wind. They run on the same spell
// engine as magic, built from a few shared move shapes (melee, stream, dash, pillar, storm, form).

const ELEMS = {
  fire: { n: "Fire", c1: "#ff5a14", c2: "#ffd23a", spark: "drop", hit: (a, v) => { v.burn = 84; } },
  lightning: { n: "Lightning", c1: "#2f8cff", c2: "#eaf8ff", spark: "shard", hit: (a, v, d, x, y) => { v.sn += 7; spark2(x, y, 10, "#eaf8ff", 7); } },
  ice: { n: "Ice", c1: "#4ac8f0", c2: "#e8fdff", spark: "diamond", hit: (a, v) => { v.chill = 110; } },
  earth: { n: "Earth", c1: "#8a6a44", c2: "#d8b478", spark: "shard", hit: (a, v) => { v.sn += 5; v.vx = (Math.sign(v.x - a.x) || 1) * 6; } },
  water: { n: "Water", c1: "#1f78ff", c2: "#bfeaff", spark: "drop", hit: (a, v) => { v.vx = (Math.sign(v.x - a.x) || 1) * 9; } },
  wind: { n: "Wind", c1: "#7ad8b8", c2: "#f0fff8", spark: "leaf", hit: (a, v) => { v.vx = (Math.sign(v.x - a.x) || 1) * 7; if (v.air) v.vy = Math.min(v.vy, -4); } }
};
const estyle = (f, k) => {
  const m = f.c.custom || {}, E = ELEMS[k], c = m.ecol || {};
  return { id: k, elem: k, c1: c[k + "1"] || E.c1, c2: c[k + "2"] || E.c2, spark: E.spark, ring: "spiral", rune: "waves", trail: "particles", ward: "bubble", impact: "burst", glow: m.eglow ?? 1 };
};

// ---------- Shared move shapes ----------
const emake = (f, el, k, life, more) => place(f, k, life, { st: estyle(f, el), ...more });
const eorb = (f, el, more) => { const st = estyle(f, el); orb(f, { st, c: st.c1, c2: st.c2, school: el, ...more }); };
// A close blow
const emelee = (el, d, more = {}) => (f) => emake(f, el, "efist", 16, { step: (e, o) => { if (e.t == 2 && inFront(e, o, -20, 100)) rhit(e, o, d, { kb: 8, ...more }); } });
// A held cone that hits again and again
const estream = (el, d, reach, more = {}) => (f) => emake(f, el, "estream", 42, { reach, step: (e, o) => { e.x = e.f.x; if (e.f.st == "hit" || e.f.st == "down" || e.f.st == "fall") return e.life = e.t; if (e.t % 9 == 1 && inFront(e, o, 0, reach)) rhit(e, o, d, { kb: 2, st: 12, rk: 2, ...more }); } });
// The fighter rushes forward
const edash = (el, d, speed, more = {}) => (f) => emake(f, el, "edash", 22, { step: (e, o) => { const q = e.f; if (q.st == "hit" || q.st == "down" || q.st == "fall") return e.life = e.t; q.x = clamp(q.x + e.dir * speed, 28, SW - 28); e.x = q.x; if (!e.hit && Math.abs(o.x - q.x) < 62 && o.y > -120) e.hit = rhit(e, o, d, { kb: 9, ...more }); } });
// Something erupts where the rival stands, after a warning
const epillar = (el, d, delay, more = {}) => (f, o) => emake(f, el, "epillar", delay + 24, { x: o.x, delay, step: (e, q) => { if (e.t == delay) { shake = 7; if (Math.abs(q.x - e.x) < 52) rhit(e, q, d, more); } } });
// A wide area that keeps striking
const estorm = (el, d) => (f, o) => emake(f, el, "estorm", 170, { x: o.x, step: (e, q) => { e.x += clamp(q.x - e.x, -1.1, 1.1); if (e.t > 30 && e.t % 28 == 0 && Math.abs(q.x - e.x) < 110) rhit(e, q, d, { kb: 1, st: 14 }); } });
// A spinning column that travels
const etornado = (el) => (f) => emake(f, el, "etornado", 110, { x: f.x + f.dir * 60, step: (e, o) => { e.x = clamp(e.x + e.dir * 3.2, 0, SW); if (Math.abs(o.x - e.x) < 46) { if (!e.n || e.t - e.last > 22) { if ((e.n || 0) < 3 && rhit(e, o, 34, { kb: 0, la: -7 }) === true) { e.n = (e.n || 0) + 1; e.last = e.t; } } if (e.n && !o.prison) o.x = lerp(o.x, e.x, .2); } } });
// A trap that waits on the ground
const etrap = (el, d, more) => (f) => { const old = magic.filter((e) => e.k == "etrap" && e.side == f.side); if (old.length > 1) old[0].life = 0; emake(f, el, "etrap", 600, { x: clamp(f.x + f.dir * 110, 40, SW - 40), step: (e, o) => { if (e.t > 24 && !o.air && Math.abs(o.x - e.x) < 40 && rhit(e, o, d, more) === true) e.life = e.t; } }); };
const ewall = (el) => (f) => emake(f, el, "ewall", 240, { x: clamp(f.x + f.dir * 85, 40, SW - 40), step: (e, o) => { for (const p of pr) if (p.s != e.side && !p.su && Math.abs(p.x - e.x) < p.r + 10 && p.y > -190) { p.l = 0; burst2(p.x, p.y, e.st.c1, 22); } const d = o.x - e.x; if (Math.abs(d) < 30 && o.y > -170) o.x = e.x + (d > 0 ? 30 : -30); } });
const eward = (el, hp, time) => (f) => { raise(f, { hp, time }); f.ward.st = estyle(f, el); };
// Transformations. paint: the whole body becomes the element
const eform = (el, gear, o, paint) => (f) => {
  const st = estyle(f, el), c = f.base || f.c, L = c.look;
  let look = null;
  if (L && paint) look = { col: Object.fromEntries(Object.keys(L.col).map((k) => [k, ["skin", "hair", "eye", "top2", "lips"].includes(k) ? st.c2 : st.c1])) };
  if (L && o.plate) look = { armor: "full", col: { ...L.col, armor: st.c1 } };
  transform(f, { time: 420, glow: st.c1, ...o, gear, look }); f.gearSt = st;
  burst2(f.x, f.y - 60, st.c1, 60);
};

// Each power: element, name, text, startup, recovery, cooldown, go
const POWERS_E = {
  fpunch: ["fire", "Flame punch", "A burning close blow.", 7, 16, 0, emelee("fire", 80)],
  fthrow: ["fire", "Flamethrower", "A long stream of fire.", 10, 40, 150, estream("fire", 17, 210)],
  fpillar: ["fire", "Flame pillar", "Fire erupts under the rival. Move away.", 12, 20, 150, epillar("fire", 80, 34, { la: -9 })],
  ftornado: ["fire", "Fire tornado", "A spinning column of flame travels forward.", 14, 22, 330, etornado("fire")],
  fdash: ["fire", "Flame dash", "Rush through trailing fire.", 7, 26, 90, edash("fire", 74, 13)],
  fball: ["fire", "Flaming ball", "Roll across the arena as a ball of fire.", 12, 40, 270, (f) => emake(f, "fire", "eball", 36, { step: (e, o) => { const q = e.f; if (q.st == "down" || q.st == "fall") return e.life = e.t; q.x = clamp(q.x + e.dir * 10.5, 28, SW - 28); q.inv = Math.max(q.inv, 2); e.x = q.x; if (!e.hit && Math.abs(o.x - q.x) < 60 && o.y > -110) e.hit = rhit(e, o, 96, { la: -10 }); } })],
  fburst: ["fire", "Fire explosion", "Blows up all around you.", 16, 26, 240, (f) => emake(f, "fire", "eboom", 24, { x: f.x, step: (e, o) => { if (e.t == 2) { shake = 12; burst2(e.x, -60, e.st.c1, 110); if (Math.abs(o.x - e.x) < 150 && o.y > -180) rhit(e, o, 104, { la: -8 }); } } })],
  fmeteor: ["fire", "Fire meteor", "A burning rock falls on the rival.", 20, 24, 270, (f, o) => { const from = clamp(o.x - f.dir * 170, 0, SW); eorb(f, "fire", { x: from, y: -330, vx: (o.x - from) / 40, vy: 6, g: .1, r: 26, d: 104, shape: "rock" }); }],
  fliving: ["fire", "Living flame", "Become fire: hit harder and move faster.", 14, 12, 720, eform("fire", "flame", { dmg: 1.2, spd: 1.2 }, true)],
  fflight: ["fire", "Fire flight", "Fly on jets of flame: jump, then hold Up.", 8, 8, 600, eform("fire", "jet", { fly: true })],

  lbolt: ["lightning", "Lightning bolt", "A very fast crackling shot.", 7, 18, 0, (f) => eorb(f, "lightning", { vx: f.dir * 15, r: 11, d: 52 })],
  lchain: ["lightning", "Chain lightning", "Arcs to the rival three times. Destroys their creature.", 11, 30, 210, (f) => emake(f, "lightning", "earc", 34, { step: (e, o) => { if (e.t % 11 == 1) { const m = summons[o.side]; if (m) { burst2(m.x, m.y, e.st.c1, 30); summons[o.side] = null; } e.on = inFront(e, o, -30, 330); if (e.on) rhit(e, o, 30, { kb: 1, st: 16 }); } } })],
  lpunch: ["lightning", "Shock punch", "An electrified blow that stuns.", 7, 16, 0, emelee("lightning", 74, { st: 30 })],
  lhammer: ["lightning", "Charged hammer", "A storm hammer slams down.", 18, 26, 180, (f) => emake(f, "lightning", "ehammer", 32, { step: (e, o) => { e.x = e.f.x; if (e.t == 12) { shake = 12; burst2(e.x + e.dir * 130, -10, e.st.c1, 70); if (inFront(e, o, -10, 220) && o.y > -120) rhit(e, o, 108, { la: -9 }); } } })],
  lstorm: ["lightning", "Thunderstorm", "A cloud follows the rival and strikes.", 16, 20, 480, estorm("lightning", 34)],
  lflash: ["lightning", "Lightning step", "Teleport past the rival, shocking them.", 6, 18, 120, (f, o) => { const from = f.x; f.x = clamp(o.x + f.dir * 80, 30, SW - 30); f.dir = o.x >= f.x ? 1 : -1; emake(f, "lightning", "etrail", 16, { x: from, to: f.x }); if (o.y > -130) rhit({ f, st: estyle(f, "lightning"), dir: f.dir }, o, 56, { kb: 4 }); }],
  lliving: ["lightning", "Living lightning", "Become lightning: much faster.", 14, 12, 720, eform("lightning", "volt", { spd: 1.5, dmg: 1.1 }, true)],
  lflight: ["lightning", "Storm flight", "Fly wrapped in sparks: jump, then hold Up.", 8, 8, 600, eform("lightning", "volt", { fly: true })],

  ishard: ["ice", "Ice shard", "A frozen spear that slows.", 9, 18, 0, (f) => eorb(f, "ice", { vx: f.dir * 10, r: 12, d: 54 })],
  iblade: ["ice", "Ice blade", "Cut with a sword of ice.", 9, 22, 60, (f) => emake(f, "ice", "eblade", 22, { step: (e, o) => { e.x = e.f.x; if (e.t == 8 && inFront(e, o, -20, 160)) rhit(e, o, 82, { kb: 6 }); } })],
  iarmor: ["ice", "Ice armor", "Plates of ice: take less damage.", 12, 12, 720, eform("ice", "frost", { def: .72, plate: true })],
  itrap: ["ice", "Ice trap", "Freezes whoever steps on it in place.", 10, 16, 120, etrap("ice", 40, { kb: 0, st: 70 })],
  iwall: ["ice", "Ice wall", "Blocks shots and keeps the rival back.", 10, 16, 420, ewall("ice")],
  islide: ["ice", "Ice slide", "Slide in low and knock them up.", 6, 26, 90, edash("ice", 66, 12, { la: -8 })],
  iblizzard: ["ice", "Blizzard", "A freezing storm follows the rival.", 18, 22, 600, estorm("ice", 26)],

  erock: ["earth", "Rock armor", "Heavy stone: far less damage, slower.", 14, 12, 720, eform("earth", "rock", { def: .6, spd: .82, dmg: 1.15, plate: true })],
  espikes: ["earth", "Stone spikes", "Spikes race along the ground. Jump them.", 13, 24, 120, (f) => emake(f, "earth", "espikes", 40, { x: f.x, step: (e, o) => { const front = e.x + e.dir * e.t * 12; if (!e.hit && !o.air && Math.abs(o.x - front) < 34) e.hit = rhit(e, o, 74, { la: -9 }); } })],
  eboulder: ["earth", "Boulder", "Hurl a huge rolling rock.", 18, 26, 120, (f) => eorb(f, "earth", { y: -34, vx: f.dir * 6, r: 34, d: 96, l: 130, shape: "rock" })],
  equake: ["earth", "Earthquake", "Shakes the whole arena. Jump to escape.", 24, 30, 600, (f) => emake(f, "earth", "equake", 50, { x: f.x, step: (e, o) => { if (e.t < 34) shake = 11; if (e.t == 8 && !o.air) rhit(e, o, 92, { la: -8 }); } })],
  efist: ["earth", "Stone fist", "A crushing rocky punch.", 12, 22, 0, emelee("earth", 98, { kb: 12 })],
  emound: ["earth", "Rising ground", "The floor lifts the rival high.", 12, 20, 180, epillar("earth", 62, 24, { la: -14 })],

  wwhip: ["water", "Water whip", "A long lash that knocks them back.", 8, 20, 60, (f) => emake(f, "water", "ewhip", 22, { step: (e, o) => { e.x = e.f.x; if (e.t == 8 && inFront(e, o, 0, 250)) rhit(e, o, 52); } })],
  wshield: ["water", "Water shield", "A bubble that soaks up damage.", 6, 12, 420, eward("water", 130, 360)],
  wsurf: ["water", "Wave rider", "Surf forward and crash into them.", 8, 28, 120, edash("water", 72, 11)],

  atornado: ["wind", "Tornado", "Pulls the rival in and tosses them.", 14, 22, 330, etornado("wind")],
  ablades: ["wind", "Wind blades", "Three cutting crescents in a fan.", 9, 20, 90, (f) => { for (const vy of [-2.2, 0, 2.2]) eorb(f, "wind", { vx: f.dir * 10, vy, r: 12, d: 30, shape: "crescent" }); }],
  ablast: ["wind", "Gale blast", "A rush of air that pushes them away.", 9, 34, 120, estream("wind", 9, 250, { kb: 9 })],
  ashield: ["wind", "Wind shield", "Swirling air blocks damage for a short time.", 5, 10, 300, eward("wind", 100, 240)],
  apropel: ["wind", "Updraft", "Launch yourself high, then steer in the air.", 4, 6, 480, (f, o) => { transform(f, { time: 260, spd: 1.2, fly: true, gear: "gale" }); f.gearSt = estyle(f, "wind"); f.air = true; f.y = -2; f.vy = -12; set(f, "jump"); }]
};
for (const id in POWERS_E) {
  const [elem, n, t, s, r, cd, go] = POWERS_E[id];
  SPELLS["e_" + id] = { n, t, s, r, cd, go, elem };
  ABILITIES["e_" + id] = { n, t, kind: "spell", spell: "e_" + id, elem };
}

// ---------- Pictures ----------
const jag = (g, x0, y0, x1, y1, c, w, seed) => { const n = clamp(Math.hypot(x1 - x0, y1 - y0) / 18 | 0, 5, 12), p = [x0, y0]; for (let i = 1; i < n; i++) p.push(lerp(x0, x1, i / n) + Math.sin(seed + i * 7.3) * 14, lerp(y0, y1, i / n) + Math.cos(seed * 1.7 + i * 5.1) * 14); p.push(x1, y1); line(g, p, c, w); if (w > 5 && !low()) for (let i = 2; i < n - 1; i += 3) { const a = Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? .9 : -.9), bx = p[i * 2], by = p[i * 2 + 1]; line(g, [bx, by, bx + Math.cos(a) * 14 + 4, by + Math.sin(a) * 14, bx + Math.cos(a) * 30, by + Math.sin(a) * 30], c, w * .4); } };
const bolt2 = (g, x0, y0, x1, y1, st, seed = T) => { jag(g, x0, y0, x1, y1, st.c1, 7, seed); jag(g, x0, y0, x1, y1, st.c2, 2.4, seed); };
// A faceted stone: lit top planes, dark underside, cracks and an ink edge
const stoneAt = (g, x, y, r, c, turn = 0, hi = null) => {
  g.save(); g.translate(x, y); g.rotate(turn); const K = [1, .84, 1.04, .9, .98, .8, 1.02, .88, .95], P2 = K.map((k, i) => [Math.cos(i * TAU / 9) * r * k, Math.sin(i * TAU / 9) * r * k]), path = () => { g.beginPath(); P2.forEach((v) => g.lineTo(...v)); g.closePath(); };
  path(); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.rotate(-turn); g.fillStyle = shade2(c, -.42); g.beginPath(); g.moveTo(-r * 1.2, r * .5); g.lineTo(-r * .2, r * .24); g.lineTo(r * .3, -r * .1); g.lineTo(r * .8, -r * .6); g.lineTo(r * 1.4, r * 1.4); g.lineTo(-r * 1.4, r * 1.4); g.fill(); g.fillStyle = hi || shade2(c, .32); g.beginPath(); g.moveTo(-r * 1.1, -r * .2); g.lineTo(-r * .5, -r * .5); g.lineTo(r * .1, -r * .34); g.lineTo(r * .5, -r * 1.2); g.lineTo(-r, -r * 1.2); g.fill(); g.rotate(turn); for (const [a, b, d, e, q, w] of [[-.6, -.3, -.1, 0, .1, .5], [.2, -.7, .3, -.2, .7, 0], [-.3, .5, 0, .3, .1, 0]]) line(g, [a * r, b * r, d * r, e * r, q * r, w * r], shade2(c, -.62), Math.max(1, r * .05)); g.restore();
  path(); g.strokeStyle = shade2(c, -.78); g.lineWidth = Math.max(1.6, r * .09); g.lineJoin = "round"; g.stroke(); g.restore();
};
const rock = (g, x, y, r, st, turn = 0) => stoneAt(g, x, y, r, st.c1, turn, st.c2);
const flame = (g, x, y, w, h, st, seed) => { for (const [k, c] of [[1.16, shade2(st.c1, -.6)], [1, st.c1], [.68, mixHex(st.c1, st.c2, .6)], [.4, "#fff6d0"]]) { const s = Math.sin(T * .3 + seed) * w * .5, u = Math.sin(T * .22 + seed * 2) * w * .3; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, y); g.bezierCurveTo(x - w * 1.25 * k, y - h * .36 * k, x - w * .3 * k + u, y - h * .5 * k, x + s, y - h * k); g.bezierCurveTo(x + w * .1 * k + s, y - h * .62 * k, x + w * .95 * k, y - h * .56 * k, x + w * .72 * k + u, y - h * .74 * k); g.bezierCurveTo(x + w * 1.3 * k, y - h * .36 * k, x + w * 1.1 * k, y - h * .12 * k, x + w * k, y); g.quadraticCurveTo(x, y + h * .07, x - w * k, y); g.fill(); } };
const icicle = (g, x, y, w, h, st) => { pg(g, [x - w, y, x - w * .3, y - h, x + w * .5, y - h * .55, x + w, y], st.c1, 1.6); pg(g, [x - w * .5, y, x - w * .2, y - h * .8, x + w * .1, y], st.c2, 0); };
const elemShot = (g, p, d) => {
  const st = p.st, r = p.r, t = p.t, k = st.elem;
  if (p.shape == "rock") { if (k == "fire") { for (let i = 1; i < 6; i++) orb3(g, -d * i * r * .5, -p.vy * i * 3, r * (1 - i * .14), i % 2 ? st.c1 : st.c2); bloom(g, 0, 0, r * 2.4, st.c1, .7); } rock(g, 0, 0, r, k == "fire" ? { c1: "#5a2a18", c2: st.c1 } : st, t * .18 * d); return; }
  if (p.shape == "crescent") { g.scale(d, 1); g.rotate(p.vy * .08); pg(g, [-8, -22, 6, -14, 14, 0, 6, 14, -8, 22, 1, 8, 4, 0, 1, -8], st.c1); line(g, [-4, -18, 9, -4, 9, 4, -4, 18], st.c2, 2); return; }
  bloom(g, 0, 0, r * 2.6, st.c1, .8 * st.glow);
  if (k == "lightning") { for (let i = 0; i < 3; i++) bolt2(g, -d * 56, (i - 1) * 8, 0, 0, st, t + i * 3); orb3(g, 0, 0, r * .6, st.c2); }
  else { g.scale(d, 1); pg(g, [-r * 3, 0, -r, -r * .7, r * 1.8, 0, -r, r * .7], st.c1); pg(g, [-r * 2, 0, -r * .6, -r * .3, r * 1.3, 0], st.c2, 0); }
};
const ground = FL + 4;
const stormCloud = (g, x, y, s, hi, lo, t) => { const rn = rng(17), q = Math.sin(t * .05) * 3; cloud2(g, x + q, y + 3, s * 1.06, "#14182c", "#14182c", rng(17)); cloud2(g, x + q, y, s, hi, lo, rn); };
const matte = (g, x, y, r, c) => { for (const [dx, z, v] of [[0, 1.08, shade2(c, -.7)], [0, 1, shade2(c, -.28)], [-.16, .8, c], [-.3, .42, shade2(c, .3)]]) { g.fillStyle = v; g.beginPath(); g.arc(x + dx * r, y + dx * r, r * z, 0, TAU); g.fill(); } };
const puffRing = (g, x, y, r, t) => { for (let i = 0; i < 6; i++) { const a = t * .12 + i * TAU / 6; matte(g, x + Math.cos(a) * r, y + Math.sin(a) * 5 - 3, 6 + Math.sin(t * .2 + i) * 2, "#d8ccc0"); } };
const EFX = {
  efist: (g, e) => { const f = e.f, st = e.st, x = f.x + e.dir * 60, y = f.y + FL - 84, k = e.t / e.life; bloom(g, x, y, 70, st.c1, (1 - k) * st.glow); if (st.elem == "fire") flame(g, x, y + 20, 22, 70 * (1 - k * .5), st, 1); else if (st.elem == "earth") rock(g, x, y, 30, st, e.dir * .3); else for (let i = 0; i < 4; i++) bolt2(g, x, y, x + Math.cos(i * 1.7) * 54, y + Math.sin(i * 1.7) * 44, st, T + i); for (let i = 0; i < 6; i++) mote(g, x + Math.cos(i) * k * 70, y + Math.sin(i) * k * 44, 5 * (1 - k), st.spark, i % 2 ? st.c1 : st.c2); },
  estream: (g, e) => { const f = e.f, st = e.st, x = f.x + e.dir * 40, y = f.y + FL - 84, fade = Math.min(1, (e.life - e.t) / 8), n = st.elem == "wind" ? 22 : 30; for (let i = 0; i < n; i++) { const q = (e.t * .06 + i / n) % 1, px = x + e.dir * q * e.reach, py = y + Math.sin(i * 7.1) * q * 40; g.globalAlpha = (1 - q * .7) * fade; if (st.elem == "wind") line(g, [px - e.dir * 26, py - 3, px, py + Math.sin(i + e.t * .4) * 6], i % 2 ? st.c1 : st.c2, 3); else if (st.elem == "fire") { const z = 6 + q * 20; g.save(); g.translate(px, py); g.rotate(e.dir * Math.PI / 2); flame(g, 0, z * .5, z * .62, z * 2.1, st, i); g.restore(); } else { g.save(); g.translate(px, py); g.scale(e.dir, 1); SHOTART[st.elem == "water" ? "water" : "blast"](g, 4 + q * 11, e.t + i, i % 3 ? st.c1 : st.c2); g.restore(); } } g.globalAlpha = 1; bloom(g, x + e.dir * e.reach * .4, y, 90, st.c1, .5 * fade * st.glow); },
  edash: (g, e) => { const f = e.f, st = e.st, y = f.y + FL, fade = Math.min(1, (e.life - e.t) / 8); g.globalAlpha = fade; if (st.elem == "fire") for (let i = 0; i < 6; i++) flame(g, f.x - e.dir * i * 24, ground, 16 - i, 74 - i * 9, st, i); else if (st.elem == "water") { pg(g, [f.x + e.dir * 56, ground, f.x + e.dir * 30, ground - 44, f.x + e.dir * 6, ground - 26, f.x - e.dir * 60, ground - 14, f.x - e.dir * 110, ground], st.c1); line(g, [f.x + e.dir * 46, ground - 30, f.x + e.dir * 30, ground - 42, f.x + e.dir * 8, ground - 25], st.c2, 4); for (let i = 0; i < 6; i++) mote(g, f.x + e.dir * (40 - i * 22), ground - 40 - Math.sin(e.t + i) * 14, 4, "drop", st.c2); } else { for (let i = 0; i < 7; i++) icicle(g, f.x - e.dir * i * 22, ground, 10, 26 - i * 2, st); line(g, [f.x - e.dir * 150, ground - 2, f.x + e.dir * 40, ground - 2], st.c2, 4); } bloom(g, f.x, y - 40, 66, st.c1, .6 * fade * st.glow); },
  eball: (g, e) => { const f = e.f, st = e.st, y = f.y + FL - 50; bloom(g, f.x, y, 110, st.c1, .8 * st.glow); for (let i = 1; i < 6; i++) flame(g, f.x - e.dir * i * 28, y + 46, 20 - i * 2, 70 - i * 8, st, i); orb3(g, f.x, y, 56, st.c1); orb3(g, f.x, y, 36, st.c2); for (let i = 0; i < 8; i++) { const a = e.t * .5 * e.dir + i * TAU / 8; flame(g, f.x + Math.cos(a) * 46, y + Math.sin(a) * 46 + 10, 9, 28, st, i); } },
  eboom: (g, e, x) => { const st = e.st, q = e.t / e.life, y = FL - 60; bloom(g, x, y, 80 + q * 150, st.c1, (1 - q) * st.glow); ringAt(g, x, y, 30 + q * 140, 30 + q * 120, st.c2, 10 * (1 - q) + 1); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; flame(g, x + Math.cos(a) * q * 130, y + Math.sin(a) * q * 100 + 20, 16 * (1 - q), 56 * (1 - q), st, i); } },
  epillar: (g, e, x) => { const st = e.st, t = e.t - e.delay; if (t < 0) { ringAt(g, x, ground, 46, 12, st.c1, 3); ringAt(g, x, ground, 46 * e.t / e.delay, 12 * e.t / e.delay, st.c2, 2); for (let i = 0; i < 4; i++) mote(g, x - 30 + i * 20, ground - (e.t * 2 + i * 9) % 30, 3, st.spark, st.c2); return; } const up = Math.min(1, t / 6), fade = Math.min(1, (e.life - e.t) / 10); g.globalAlpha = fade; if (st.elem == "fire") { bloom(g, x, ground - 90, 120, st.c1, .8 * fade * st.glow); for (let i = 0; i < 3; i++) flame(g, x - 24 + i * 24, ground, 24, (230 - Math.abs(i - 1) * 70) * up, st, i * 2); } else for (const [dx, w, h] of [[-30, 20, 80], [26, 22, 96], [0, 34, 150]]) { pg(g, [x + dx - w, ground, x + dx - w * .7, ground - h * up, x + dx + w * .7, ground - h * up - 10, x + dx + w, ground], st.c1, 2); pg(g, [x + dx - w * .5, ground, x + dx - w * .4, ground - h * up, x + dx, ground - h * up - 4, x + dx - w * .1, ground], st.c2, 0); } },
  estorm: (g, e, x) => { const st = e.st, a = Math.min(1, e.t / 20, (e.life - e.t) / 20), top = FL - 235; g.globalAlpha = a; stormCloud(g, x, top + 14, 1.5, st.elem == "ice" ? "#b8d8ec" : "#5a6494", st.elem == "ice" ? "#5a86a8" : "#232a4c", e.t); if (st.elem == "lightning") { if (e.t > 30 && e.t % 28 < 7) { bolt2(g, x + Math.sin(e.t) * 40, top + 16, x, ground, st, e.t * .7); bloom(g, x, ground - 20, 70, st.c1, .9 * a * st.glow); } } else for (let i = 0; i < 40; i++) { const q = (e.t * .018 + i * .137) % 1; mote(g, x - 100 + (i * 53) % 200 + q * 30, top + q * 235, i % 3 ? 3 : 5, "diamond", i % 2 ? st.c1 : st.c2); } },
  etornado: (g, e, x) => {
    const st = e.st, a = Math.min(1, e.t / 12, (e.life - e.t) / 12), c = st.c1, H = 190, sway = (q) => Math.sin(e.t * .16 + q * 3.4) * (5 + q * 12), wid = (q) => 9 + q * q * 50 + q * 14; g.globalAlpha = a; bloom(g, x, FL - 90, 120, c, .5 * a * st.glow);
    for (const [z, col, al] of [[1.08, shade2(c, -.6), .34], [1, c, .4], [.55, st.c2, .3]]) { g.globalAlpha = a * al; g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 12; i++) { const q = i / 12; g.lineTo(x + sway(q) - wid(q) * z, ground - q * H); } for (let i = 12; i >= 0; i--) { const q = i / 12; g.lineTo(x + sway(q) + wid(q) * z, ground - q * H); } g.closePath(); g.fill(); }
    g.globalAlpha = a; for (let i = 0; i < 17; i++) { const q = (i / 17 + e.t * .012) % 1, w0 = wid(q) * (1 + .12 * Math.sin(i * 5 + e.t * .2)), a0 = e.t * .34 + i * 1.7; ringAt(g, x + sway(q), ground - q * H, w0 * 1.06, 4 + w0 * .22, [c, st.c2, "#ffffff"][i % 3], 2.4 + q * 4, a0, a0 + 2.2 + i % 3); }
    for (let i = 0; i < 9; i++) { const q = (i * .137 + e.t * .02) % 1, an = e.t * .3 + i * 2.2, px = x + sway(q) + Math.cos(an) * wid(q) * 1.3, py = ground - q * H + Math.sin(an) * 6; if (st.elem == "fire") flame(g, px, py + 8, 6, 24, st, i); else i % 3 ? mote(g, px, py, 4, st.spark, st.c2) : stoneAt(g, px, py, 4.6, "#a89a88", an); }
    puffRing(g, x, ground, 40, e.t);
  },
  etrap: (g, e, x) => { const st = e.st; g.globalAlpha = e.t > 24 ? .65 : 1; pg(g, [x - 42, ground, x - 26, ground - 5, x + 24, ground - 6, x + 42, ground], st.c1, 1.4); for (let i = 0; i < 5; i++) icicle(g, x - 28 + i * 14, ground - 2, 5, 9 + (i % 2) * 6, st); },
  ewall: (g, e, x) => { const st = e.st, up = Math.min(1, e.t / 8), a = Math.min(1, (e.life - e.t) / 12); g.globalAlpha = a; for (const [dx, w, h] of [[-12, 12, 130], [12, 12, 150], [0, 16, 188]]) icicle(g, x + dx, ground, w, h * up, st); line(g, [x - 4, ground - 30, x - 6, ground - 130 * up], st.c2, 2.4); },
  earc: (g, e) => { const f = e.f, o = A(1 - e.side), x0 = f.x + e.dir * 38, y0 = f.y + FL - 86; bloom(g, x0, y0, 44, e.st.c1, .8 * e.st.glow); if (e.on && e.t % 11 < 8) { bolt2(g, x0, y0, o.x, o.y + FL - 72, e.st, e.t); bolt2(g, o.x, o.y + FL - 72, o.x + Math.sin(e.t) * 60, ground, e.st, e.t + 4); bloom(g, o.x, o.y + FL - 70, 60, e.st.c1, .8); } else for (let i = 0; i < 3; i++) bolt2(g, x0, y0, x0 + e.dir * 50, y0 + (i - 1) * 30, e.st, e.t + i); },
  ehammer: (g, e) => { const f = e.f, st = e.st, a = lerp(-2.1, .62, clamp((e.t - 5) / 7, 0, 1)); if (e.t >= 12 && e.t < 24) for (let i = 0; i < 3; i++) bolt2(g, f.x + e.dir * 130, FL - 230, f.x + e.dir * (100 + i * 34), ground, st, T + i * 2); g.save(); g.translate(f.x + e.dir * 14, f.y + FL - 96); g.scale(e.dir, 1); g.rotate(a); pg(g, [0, -6, 130, -6, 130, 6, 0, 6], "#5a4030"); pg(g, [120, -40, 178, -40, 184, -30, 184, 30, 178, 40, 120, 40], "#8a94a8"); pg(g, [126, -34, 170, -34, 170, -18, 126, -18], "#cfd8e6", 0); line(g, [130, 0, 148, -14, 150, 8, 174, -6], st.c2, 3); bloom(g, 150, 0, 70, st.c1, .7 * st.glow); g.restore(); },
  etrail: (g, e, x) => { g.globalAlpha = 1 - e.t / e.life; for (let i = 0; i < 3; i++) bolt2(g, x, FL - 40 - i * 34, e.to, FL - 40 - i * 34, e.st, i * 5); },
  eblade: (g, e) => { const f = e.f, st = e.st, a = lerp(-2.2, .5, clamp((e.t - 2) / 8, 0, 1)); g.save(); g.translate(f.x + e.dir * 24, f.y + FL - 90); g.scale(e.dir, 1); g.rotate(a); bloom(g, 70, 0, 70, st.c1, .6 * st.glow); pg(g, [14, -10, 60, -15, 74, -9, 112, -11, 136, 0, 108, 8, 80, 6, 58, 13, 14, 10], st.c1); pg(g, [22, -3, 118, -4, 128, 0, 22, 2], st.c2, 0); pg(g, [8, -20, 16, -20, 16, 20, 8, 20], st.c2); g.restore(); },
  espikes: (g, e) => { for (let i = 1; i <= e.t; i++) { const age = e.t - i; if (age > 12) continue; const px = e.x + e.dir * i * 12; if (px > 0 && px < SW && i % 2) icicle(g, px, ground, 13, 56 * (1 - age / 13) + 8, e.st); } },
  equake: (g, e, x) => { const st = e.st, a = 1 - e.t / e.life; for (let i = -7; i <= 7; i++) { const px = x + i * 84 + Math.sin(i * 9) * 20, h = Math.abs(Math.sin(e.t * .25 + i)) * 46 * a; line(g, [px - 34, ground, px - 8, ground - 8 * a, px + 6, ground + 4, px + 34, ground - 6 * a], st.c2, 3); if (h > 6) rock(g, px, ground - h, 9 + Math.abs(i) % 3 * 3, st, e.t * .1 + i); } },
  ewhip: (g, e) => { const f = e.f, st = e.st, len = 250 * Math.sin(Math.PI * clamp(e.t / 20, 0, 1)), x = f.x + e.dir * 30, y = f.y + FL - 84, p = []; for (let i = 0; i <= 14; i++) p.push(x + e.dir * len * i / 14, y + Math.sin(i * .6 - e.t * .7) * 22 * (1 - i / 16)); line(g, p, st.c1, 9); line(g, p, st.c2, 3); for (let i = 2; i < 15; i += 3) mote(g, p[i * 2], p[i * 2 + 1] + 9, 4, "drop", st.c1); }
};
// The look of an active elemental form
const gearFx = (g, f) => {
  const gear = f.base && f.c.gear, st = f.gearSt; if (!st || !["flame", "jet", "volt", "frost", "rock", "gale"].includes(gear)) return;
  const x = f.x, y = f.y + FL, s = f.c.s;
  bloom(g, x, y - 66 * s, 72, st.c1, .4 * st.glow);
  if (gear == "flame") for (let i = 0; i < 6; i++) { const q = (T * .03 + i / 6) % 1; g.save(); g.globalAlpha = .8 * (1 - q); flame(g, x + Math.sin(i * 2.4) * 30, y - q * 130 * s, 9 * (1 - q) + 3, 34, st, i); g.restore(); }
  else if (gear == "jet") { for (const q of [-1, 1]) { g.save(); g.translate(x + q * 10, y - 8); g.scale(1, -1); flame(g, 0, 0, 9, f.flying ? 56 : 18, st, q); g.restore(); } }
  else if (gear == "volt") { for (let i = 0; i < 3; i++) if ((T + i * 5) % 11 < 6) bolt2(g, x + Math.sin(T + i * 2) * 34, y - 20 - i * 36, x + Math.cos(T * 1.3 + i) * 34, y - 50 - i * 34, st, T + i); }
  else if (gear == "frost") for (let i = 0; i < 6; i++) mote(g, x + Math.cos(T * .03 + i) * 40, y - 20 - i * 20, 3.4, "diamond", st.c2);
  else if (gear == "rock") for (let i = 0; i < 4; i++) { const a = T * .04 + i * TAU / 4; rock(g, x + Math.cos(a) * 48, y - 60 * s + Math.sin(a) * 18, 7, st, a); }
  else for (let i = 0; i < 4; i++) ringAt(g, x, y - 6 - i * 12, 34 - i * 4, 7, i % 2 ? st.c1 : st.c2, 2.6, T * .25 + i, T * .25 + i + 4);
};
