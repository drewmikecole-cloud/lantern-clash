// The dodge: its own button, for every fighter. Forward and back slide along the ground (forward goes straight through the
// rival), up hops, the diagonals somersault. In the air it bursts any of the eight ways, once until you land.
// Nothing can hit you during the first part of it, and slipping an attack that way earns a little meter.
const DODGE = { ground: 16, air: 13, safe: 12, wait: 30 };
Object.assign(P, { dodgeB: [-.42, .7, 2, .25, 1.6, 1, .35, -.05, -.75], tuck: [.55, 1.1, 2.2, .9, 2, 1.75, -.5, 1.3, -.9] });
const canDodge = (f) => f.hp > 0 && !(f.dgT > 0) && !(f.root > 0) && !(f.prison > 0) && (f.air ? f.st == "jump" && (!f.dgAir || f.flying) : f.st == "idle" || f.st == "walk" || f.st == "crouch" || f.st == "block" && f.sn <= 3);
const dodgeMove = (f, x, y) => {
  if (!canDodge(f)) return false; const air = f.air; if (!air) f.dir = opp(f).x >= f.x ? 1 : -1; if (!air && y > 0) y = 0; if (!x && !y) x = -f.dir;
  const fwd = x * f.dir > 0, up = !air && y < 0, dur = air ? DODGE.air : up ? 12 : DODGE.ground, pose = up ? x ? "tuck" : "rise" : y > 0 ? "drop" : y < 0 ? "rise" : fwd ? "dash" : "dodgeB";
  start2(f, { rk: 0, st: 0, kb: 0, s: 1, a: dur, r: air || up ? 1 : 3, d: 0, re: 0, none: true, keep: 1, travel: true, dodge: 1, w: pose, p: pose });
  f.mz = { k: "dodge", t: 0, dur, x, y, up, air, c: f.c.glow }; f.dgT = dur + DODGE.wait; f.inv = Math.max(f.inv, DODGE.safe); f.vx = 0; if (air) f.dgAir = 1; if (x && (up || air && y < 0)) f.flip = 24;
  puff2(f.x, air ? f.y - 40 : -1, 4, 7, 2.4); ghost(f, .9); S.move(); return true;
};
const dodgeStep = (f, z) => {
  const t = ++z.t; if (t % 3 == 0 && t < z.dur) ghost(f, .8);
  if (z.up) { if (t == 1) { f.air = true; f.y = Math.min(f.y, -1); f.vy = z.x ? -9.6 : -11.8; f.vx = z.x * 6.6; } }
  else if (z.air) { if (t == 1) { f.vx = z.x * (z.y ? 8 : 11); f.vy = z.y < 0 ? -8.6 : z.y > 0 ? 9 : -.6; } if (!z.y) f.vy = -.58; if (t > 8) f.vx *= .92; }
  else { f.vx = 0; f.x = clamp(f.x + z.x * Math.max(1.2, 17.5 * (1 - t / z.dur)), 28, SW - 28); if (t % 5 == 2) puff2(f.x - z.x * 14, 0, 2, 6, 1.4); }
  if (t >= z.dur) f.mz = null;
};
// An attack that would have landed
const slipped = (v) => { const z = v.mz; if (!z || z.k != "dodge" || z.ok) return; z.ok = 1; const t = teams[v.side]; t.mt = Math.min(300, t.mt + 10); shout("Dodge!", v.x, v.y - 128, "#8affd8", 24); spark2(v.x, v.y - 60, 8, "#8affd8", 3); };
