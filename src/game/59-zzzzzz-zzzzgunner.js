const GUNNER_COLOR = "#ffbf60";
const GUNNER_WEAPONS = {
  gunpistol: { n: "Gunner Pistol", length: 22, speed: 17, damage: 37, rounds: 1 },
  gunscatter: { n: "Scattergun", length: 30, speed: 13, damage: 17, rounds: 4, fan: 2.2 },
  guncarbine: { n: "Pulse Carbine", length: 39, speed: 16, damage: 22, rounds: 3, gap: 5 }
};
const gunnerColor = (d) => d?.pcol?.gunner || GUNNER_COLOR;
const gunnerShot = (gun, c, heavy = false) => ({
  vx: gun.speed, vy: 0, r: heavy ? 9 : 7, d: gun.damage + (heavy ? 6 : 0), life: gun.fan ? 29 : 51,
  kind: "bullet", tint: c, c, n: gun.rounds, gap: gun.gap, fan: gun.fan
});
const gunnerMove = (m, d) => {
  if (m == M.CH) return { ...m, w: "hvW", p: "up" };
  const gun = GUNNER_WEAPONS[d.wp], heavy = m == M.H || m == M.FH || m == M.AH;
  return { ...m, s: heavy ? 9 : 5, a: gun.gap ? 15 : 4, r: heavy ? 23 : 17,
    d: 0, re: 0, w: "cast", p: "cast", keep: 1, sh: gunnerShot(gun, gunnerColor(d), heavy) };
};
const drawGunnerWeapon = (g, d) => {
  const { length } = GUNNER_WEAPONS[d.wp], c = d.wc, trim = d.c3, light = gunnerColor(d);
  pg(g, [-6, -10, 6, -10, 5, 7, -5, 7], trim, 1.4);
  pg(g, [-7, 0, 7, 0, 7, length - 7, 4, length, -4, length, -7, length - 7], c, 1.6);
  pg(g, [-4, 2, -1, 2, -1, length - 4, -4, length - 4], shade2(c, .42), 0);
  line(g, [4, 6, 4, length - 8], light, 2.2);
  pg(g, [-5, length - 5, 5, length - 5, 5, length + 2, -5, length + 2], trim, 1.2);
  if (d.wp != "gunpistol") pg(g, [6, 8, 13, 5, 12, 19, 6, 19], trim, 1.2);
  if (d.wp == "gunscatter") line(g, [-4, length, 4, length], light, 2.5);
};
const GUNNER_SKILLS = {
  gnquick: ["Quick Draw", "Fire one fast shot.", "gunpistol", 4, 18],
  gnscatter: ["Scatter Burst", "Send four shots across a spread.", "gunscatter", 8, 25],
  gncarbine: ["Pulse Volley", "Fire a three-shot burst.", "guncarbine", 9, 25]
};
for (const [id, [n, t, weapon, s, r]] of Object.entries(GUNNER_SKILLS)) {
  const gun = GUNNER_WEAPONS[weapon];
  ABILITIES[id] = { n, t, kind: "projectile", gunner: true,
    move: { s, a: gun.gap ? 15 : 4, r }, shot: gunnerShot(gun, GUNNER_COLOR, true) };
}
SUPERFX.gunnerbarrage = (f) => {
  place(f, "sgunner", 72, { st: sst(f, gunnerColor(f.c.custom)), step: (e, o) => {
    if (A(e.side) != f || hurtNow(f)) { e.life = e.t; return; }
    const t = e.t;
    if (t < 9 || t > 58) return;
    const aim = clamp(armTo(f, o.x, o.y - 70), .9, 2.6);
    strike(f, [.12, aim, aim, aim, aim, .75, -.12, -.6, -.8]);
    if (![13, 21, 29, 37, 45, 53].includes(t)) return;
    const last = t == 53;
    for (const hand of [0, 1]) {
      const [x, y] = handOf2(f, hand), vx = f.dir * 19;
      const travel = Math.max(4, (o.x - x) / vx);
      const vy = clamp((o.y - 73 + (hand ? 12 : -10) - y) / travel, -8, 8);
      fire({ s: f.side, x, y, vx, vy, k: "bullet", r: last ? 13 : 8, d: last ? 33 : 16, l: 35, t: 0, su: 1, tint: e.st.c1, c: e.st.c1 });
    }
    e.flash = t;
    S.proj();
  } });
};
GFX.sgunner = (g, e) => {
  if (e.t - e.flash > 4 || !e.flash) return;
  for (const i of [0, 1]) {
    const [x, y] = handOf2(e.f, i), c = e.st.c1;
    bloom(g, x, y + FL, 42, c, .9);
    spark4(g, x, y + FL, 17 - (e.t - e.flash) * 2, c);
  }
};
