// Size changes. A sprite has a fixed canvas, so big and tiny fighters are painted at their
// normal size and scaled when drawn (c.zm), while c.s carries the new reach and hit area.
const GROWN = { time: 480, size: 1.95, zoom: 1.95, dmg: 1.4, def: .7, spd: .85 };
const SHRUNK = { time: 480, size: .3, zoom: .3, spd: 1.45, dmg: .85 };
const TINY = { time: 300, size: .34, zoom: .34, spd: 1.5, tiny: 1 };
const GIANTFIST = { time: 30, size: 1.8, zoom: 1.8 };
const drawScale = (f) => (f.c.zm || 1) * (f.szk ?? 1);
// A giant is drawn from its normal-size sheet and scaled up, keeping any change of skin or build
const sizeSheet = (f) => !(f.c.zm && f.base) ? f.c : f.c.look === f.base.look ? f.base : (f.c.sheet ||= { ...f.base, look: f.c.look });
// Shrink out of sight, toss the rival around, then grow back
SUPERFX.shrinkstorm = (f) => {
  shake = 6;
  place(f, "tinystorm", 120, { st: sst(f, "#8affd8"), hits: 0, step: (e, o) => {
    const q = e.f;
    q.inv = Math.max(q.inv, 3);
    q.szk = e.t < 18 ? Math.max(0, 1 - e.t / 18) : e.t < 96 ? 0 : Math.min(1, (e.t - 96) / 18);
    if (e.t < 96 && e.t >= 24 && (e.t - 24) % 16 == 0) {
      const i = (e.t - 24) / 16, last = i == 4, way = i % 2 ? -1 : 1;
      e.px = o.x - way * 30; e.py = o.y - 30 - (i * 37) % 80; e.at = e.t;
      if (rhit(e, o, last ? 92 : 40, { rk: 5, st: 30, kb: 6, la: -9 }) === true) { o.air = true; o.st = "fall"; o.y = Math.min(o.y, -2); o.vx = way * (last ? 9 : 7); o.vy = last ? 13 : -8.5; shake = last ? 16 : 9; }
    }
    if (e.t == 96) burst2(q.x, -50, e.st.c1, 60);
    if (e.t >= e.life - 1) q.szk = undefined;
  } });
};
Object.assign(GFX, {
  // Only glints show where the tiny fighter strikes
  tinystorm: (g, e) => {
    if (e.at == null) return; const k = (e.t - e.at) / 12; if (k > 1) return; const x = e.px, y = e.py + FL, r = 8 + k * 30;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; line(g, [x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, x + Math.cos(a) * r, y + Math.sin(a) * r], i % 2 ? e.st.c1 : "#ffffff", 4 * (1 - k) + 1); }
    g.fillStyle = "#ffffff"; g.fillRect(x - 2, y - 2, 5, 5);
  }
});
