// The ability engine. A power is a row of data in ABILITIES; its "kind" names the shared system that runs it.
const HIT = { rk: 4, st: 22, kb: 5, re: 0, y0: 10, y1: 130, d: 60, w: "castW", p: "cast" };
const RAY = { ...HIT, w: "idle", y0: 30, y1: 135, kb: .8 };
const DASH = { rk: 4, re: 70, y0: 10, y1: 130, st: 24, kb: 6, d: 60 };
const SHOT = { vx: 6.5, vy: 0, r: 15, d: 66, life: 110, n: 1 };
const KINDS = {
  projectile: (f, a) => start2(f, { ...HIT, ...a.move, sh: { ...SHOT, ...a.shot } }),
  beam: (f, a) => start2(f, { ...RAY, ...a.move }),
  sky: (f, a) => start2(f, { ...HIT, ...a.move, sky: 1 }),
  melee: (f, a) => start2(f, { ...DASH, s: 7, a: 5, r: 18, w: "hvW", p: "hv", re: 80, ...a.move }),
  rush: (f, a) => start2(f, { ...DASH, d: a.d, s: 9, a: a.multi ? 26 : 16, r: 18, w: "hvW", p: "dash", go: a.v, kb: a.multi ? 1 : 9, multi: a.multi, ev: 6 }),
  rise: (f, a) => start2(f, { ...DASH, d: a.d, s: 5, a: 14, r: 26, w: "upW", p: "up", rise: 1, la: -10, kb: 3, y1: 150, re: 56 }),
  teleport: (f, a) => start2(f, { ...DASH, d: a.d, s: 13, a: 5, r: 17, w: "castW", p: "kick", tele: 1, kb: 6 }),
  leap: (f, a) => start2(f, { ...DASH, d: a.d, s: 8, a: 34, r: 20, w: "upW", p: "asmash", leap: 1, kb: 6, la: -6, y0: -20 }),
  summon: (f, a) => start2(f, { ...HIT, s: 12, a: 1, r: 20, d: 0, call: a.unit }),
  shield: (f, a) => start2(f, { ...HIT, s: 6, a: 1, r: 14, d: 0, ward: a.ward }),
  transform: (f, a) => start2(f, { ...HIT, s: 14, a: 1, r: 14, d: 0, form: a.form }),
  // Animal forms toggle: the same button changes you back
  beast: (f, a) => { if (!formGate(f, a.form.beast)) return; start2(f, { ...HIT, s: 6, a: 1, r: 8, d: 0, re: 0, bfx: (q) => changeTo(q, a.form.beast, () => transform(q, a.form)) }); burst2(f.x, f.y - 60, beastColor(f, a.form.beast), 44); },
  beastfx: (f, a) => start2(f, { ...HIT, s: a.s, a: 1, r: a.r, d: 0, re: 0, w: "castW", p: "cast", bfx: a.go }),
  // Timed movement boost, using the same timed-form system
  movement: (f, a) => start2(f, { ...HIT, s: 4, a: 1, r: 6, d: 0, form: a.form })
};
const ABILITIES = {
  fly: { n: "Flight", t: "Jump, then hold Up to fly. Steer any way.", kind: "passive", mods: { fly: true } },
  speed: { n: "Super speed", t: "Move and attack much faster.", kind: "passive", mods: { spd: 1.5, fast: true } },
  strong: { n: "Super strength", t: "All hits do 30% more damage.", kind: "passive", mods: { dmg: 1.3 } },
  tough: { n: "Iron skin", t: "Take 25% less damage.", kind: "passive", mods: { def: .75 } },
  heal: { n: "Healing", t: "Slowly recover health.", kind: "passive", mods: { heal: true } },
  energy: { n: "Endless energy", t: "The super meter fills by itself.", kind: "passive", mods: { energy: true } },
  laser: { n: "Laser vision", t: "Red beams from the eyes.", kind: "beam", move: { s: 9, a: 26, r: 13, d: 25, re: 480, multi: 5, ev: 5, ray: "laser", p: "eyes", w: "eyes", col: "#ff2a2a" } },
  chest: { n: "Chest blast", t: "A huge beam from the chest.", kind: "beam", move: { s: 18, a: 36, r: 20, d: 36, re: 480, multi: 6, ev: 6, ray: "chest", p: "chest", w: "chest", kb: 1.6 } },
  fists: { n: "Fist blasts", t: "Rapid energy shots.", kind: "projectile", move: { s: 7, a: 26, r: 12 }, shot: { vx: 9.5, r: 12, d: 27, life: 70, n: 5, gap: 5, kind: "blast" } },
  fire: { n: "Fireball", t: "Sets the rival on fire.", kind: "projectile", move: { s: 11, a: 1, r: 22 }, shot: { r: 17, d: 72, kind: "fireball", el: "fire", c: "#ff6a1f" } },
  bolt: { n: "Lightning strike", t: "Thunder from the sky.", kind: "sky", move: { s: 13, a: 10, r: 18, p: "win" } },
  ice: { n: "Ice breath", t: "Freezes and slows.", kind: "beam", move: { s: 9, a: 28, r: 14, d: 21, re: 185, multi: 5, ev: 5, ray: "ice", el: "ice", col: "#a8f0ff", p: "eyes", w: "castW" } },
  water: { n: "Water blast", t: "A pressure shot that shoves the rival back.", kind: "projectile", move: { s: 10, a: 1, r: 20 }, shot: { vx: 8, r: 15, d: 62, kind: "water", el: "water", c: "#38b6ff" } },
  tide: { n: "Tidal wave", t: "A slow, low wave. Jump over it.", kind: "projectile", move: { s: 16, a: 1, r: 28, w: "upW" }, shot: { vx: 4.2, r: 30, d: 88, life: 130, low: 1, kind: "tide", el: "water", c: "#38b6ff" } },
  tele: { n: "Teleport strike", t: "Appear behind and hit.", kind: "teleport", d: 78 },
  slam: { n: "Ground slam", t: "Leap and crash down.", kind: "leap", d: 105 },
  dash: { n: "Power dash", t: "Charge through.", kind: "rush", v: 9, d: 82 },
  rocket: { n: "Rocket uppercut", t: "Blast upward.", kind: "rise", d: 92 },
  toss: { n: "Shield throw", t: "Spins out and returns. Needs a shield.", kind: "projectile", move: { s: 9, a: 1, r: 18, w: "hvW", p: "hv" }, shot: { vx: 9, r: 18, d: 70, life: 90, kind: "shield" } },
  // Basic blasts fired from the arm, for any of the eight buttons
  eblast: { n: "Energy blast", t: "One quick bolt from the arm.", kind: "projectile", move: { s: 8, a: 1, r: 16 }, shot: { vx: 11, r: 13, d: 48, life: 80, n: 1, kind: "blast" } },
  lblast: { n: "Laser blast", t: "One very fast laser bolt.", kind: "projectile", move: { s: 7, a: 1, r: 17 }, shot: { vx: 17, r: 8, d: 44, life: 60, n: 1, kind: "laser", c: "#ff3040" } },
  sblast: { n: "Spell bolt", t: "A rune-ringed bolt of magic. Slower, hits harder.", kind: "projectile", move: { s: 11, a: 1, r: 20 }, shot: { vx: 8, r: 14, d: 66, life: 110, n: 1, kind: "sbolt", c: "#b060ff" } },
  tblast: { n: "Triple blast", t: "Three bolts in a spread.", kind: "projectile", move: { s: 10, a: 1, r: 24 }, shot: { vx: 10, r: 10, d: 26, life: 80, n: 3, fan: 1.8, kind: "blast" } },
  // Used when a fighter has no attack power picked
  ball: { n: "Energy ball", kind: "projectile", hidden: true, move: { s: 11, a: 1, r: 22 }, shot: { kind: "blast" } }
};
const cast = (f, id) => {
  let a = ABILITIES[id];
  const c = ((f.c.custom || {}).pcol || {})[id] || (a.ember ? fireCol(f.c.custom) : a.gunner ? gunnerColor(f.c.custom) : "");
  if (a.gunner) {
    const handSlot = f.c.custom?.hand == "left" ? 1 : 0;
    a = { ...a, move: { ...a.move, handSlot }, shot: { ...a.shot, handSlot } };
  }
  if (a.ember) a = { ...a, move: { ...a.move, el: "fire" } };
  if (c) a = { ...a, move: { ...a.move, col: c, tint: c }, shot: a.shot && { ...a.shot, c, tint: c } };
  const was = f.mv, k = powBal(id) * (a.kind == "spell" ? 1 : wornK(f, id)); KINDS[a.kind](f, a);
  if (f.mv && f.mv != was) { const m = f.mv; m.powK = a.spell ? k : 1; if (k != 1 && !a.spell) { m.d *= k; if (m.sh) m.sh = { ...m.sh, d: m.sh.d * k }; } }
  // Each family of powers has its own voice
  const v = a.ember ? "fire" : a.elem || (/fire|flame|burn/i.test(id + a.n) ? "fire" : /ice|frost|freez/i.test(id + a.n) ? "ice" : /bolt|light|shock|thunder/i.test(id + a.n) ? "bolt" : /water|tid|wave/i.test(id + a.n) ? "water" : ""); if (v) S.el(v == "lightning" ? "bolt" : v);
};

// ---------- Status effects ----------
const STATUS = {
  web: { key: "webbed", time: 130, slow: .3, stun: 9, hit: (x, y) => { spark2(x, y, 12, "#ffffff", 6); } },
  fire: { key: "burn", time: 84, every: 12, dmg: 5 },
  ice: { key: "chill", time: 110, slow: .55 },
  water: { push: 1.8, hit: (x, y) => { spark2(x, y, 12, "#38b6ff", 6); spark2(x, y, 5, "#e8fbff", 4); } },
  bolt: { stun: 7, hit: (x, y) => spark2(x, y, 10, "#5ad0ff", 7) }
};

// ---------- Forms (transformations and boosts) ----------
// form: { time, spd, dmg, def, size, glow, look }. The fighter gets a changed copy of its sheet.
// A lasting form (see STAYS in 59-zzzzzz-zzforms.js) stays until its button is pressed again. Every change, in or out,
// starts one cooldown shared by all of a fighter's forms. Boosts run on a timer and sit on top of a lasting form.
const FORMCD = 480; let staying = null;
const transform = (f, o) => {
  if (staying) unform(f); else revert(f);
  const over = !staying && f.formId ? f.c : null, c = f.c, b = f.base || c;
  if (over) f.over = over; else f.base = c;
  f.formT = staying ? 0 : o.time || 480; if (staying) f.formId = staying;
  f.c = { ...c, spd: c.spd * (o.spd || 1), dmg: over ? Math.max(c.dmg || 1, (b.dmg || 1) * (o.dmg || 1)) : (c.dmg || 1) * (o.dmg || 1), def: over ? Math.min(c.def || 1, (b.def || 1) * (o.def || 1)) : (c.def || 1) * (o.def || 1), s: (over && o.zoom ? b.s : c.s) * (o.size || 1), glow: o.glow || c.glow, look: o.look && c.look ? { ...c.look, layers: [], ...o.look } : c.look, fly: o.fly || c.fly, disc: o.disc, gear: over ? over.gear : o.gear, beast: o.beast || (over ? over.beast : undefined), zm: o.zoom || (over ? over.zm : undefined), tiny: o.tiny };
  if (over) f.c.sheet = null;
  burst2(f.x, f.y - 60, f.c.glow, 40);
};
// Ends a boost. unform ends everything and gives the fighter's own body back.
const revert = (f) => { if (f.over) { f.c = f.over; f.over = null; f.formT = 0; } else if (f.base && !f.formId) { f.c = f.base; f.base = null; f.formT = 0; } };
const unform = (f) => { if (f.base) f.c = f.base; f.base = f.over = f.formId = null; f.formT = 0; };

// ---------- Barriers ----------
const raise = (f, o) => { f.ward = { hp: o.hp || 120, t: o.time || 300 }; };
// Returns true if the barrier took the whole hit
const warded = (v, dmg, x, y) => {
  const w = v.ward; if (!w) return false;
  w.hp -= dmg; burst2(x, y, v.c.glow, 18); S.block(); if (w.hp <= 0) v.ward = null;
  return true;
};

// ---------- Summons (one helper per side) ----------
// unit: { time, every, d, reach, shot }. It follows its owner, fires shot, or strikes when close.
const summons = [null, null];
const summon = (f, u) => { summons[f.side] = { u, x: f.x - f.dir * 46, y: f.y - 130, t: u.time || 420 }; burst2(f.x - f.dir * 46, f.y - 130, f.c.glow, 26); };
const summonStep = () => {
  for (const s of [0, 1]) {
    const m = summons[s]; if (!m) continue;
    const f = A(s), o = A(1 - s), u = m.u;
    if (--m.t <= 0 || f.hp <= 0) { burst2(m.x, m.y, f.c.glow, 20); summons[s] = null; continue; }
    if (!u.ground) m.x = lerp(m.x, f.x - f.dir * 46, .07);
    m.y = lerp(m.y, u.ground ? -26 : f.y - 130 + Math.sin(m.t * .08) * 8, .07);
    if (u.ground) m.x = lerp(m.x, o.x - (Math.sign(o.x - m.x) || 1) * 70, .05);
    if (m.t % (u.every || 70) || phase != "go") continue;
    const d = Math.sign(o.x - m.x) || 1;
    if (u.reach && Math.abs(o.x - m.x) < u.reach) hurt2(f, o, { d: u.d || 30, st: 16, kb: 3, vx: d, rk: 4, school: u.st && u.st.id }, o.x, o.y - 70, true);
    else if (u.shot) { const sh = { ...SHOT, d: u.d || 30, ...u.shot }, far = Math.abs(o.x - m.x) / sh.vx || 1; fire({ s, x: m.x, y: m.y, vx: sh.vx * d, vy: clamp((o.y - 70 - m.y) / far, -6, 6), r: sh.r, d: sh.d, l: sh.life, k: sh.kind || "blast", c: f.c.glow, c2: f.c.b, t: 0, own: f.c.custom, school: u.st && u.st.id }); }
  }
};
// Picture of barriers and summons
const engineFx = (g) => {
  for (const s of [0, 1]) {
    const f = A(s), m = summons[s];
    if (f.ward && !f.gone && !f.c.custom) { g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = f.c.glow; g.lineWidth = 3; g.globalAlpha = .5 + .2 * Math.sin(T * .2); g.beginPath(); g.ellipse(f.x, f.y + FL - 62 * f.c.s, 44 * f.c.s, 76 * f.c.s, 0, 0, TAU); g.stroke(); g.restore(); }
    if (m && m.u.creature) creature(g, m, m.x, m.y + FL, Math.sign(A(1 - s).x - m.x) || 1);
    else if (m) { bloom(g, m.x, m.y + FL, 34, f.c.glow, .8); orb3(g, m.x, m.y + FL, 11, f.c.glow); orb3(g, m.x + 2, m.y + FL - 2, 4, "#ffffff"); }
  }
};
