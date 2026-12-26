// Reused objects for particles and projectiles, so fights do not keep making garbage.
const spare = [], spareShots = [];
const FX_HARD = () => low() ? 110 : 340;
function emit(x, y, vx, vy, l, m, c, r, g = 0, k = "", a = 0) {
  if (fx.length >= FX_HARD()) return;
  const p = spare.pop() || {};
  p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = l; p.m = m; p.c = c; p.r = r; p.g = g; p.k = k; p.a = a;
  fx.push(p);
}
function fire(o) {
  const p = spareShots.pop() || { tr: [] };
  p.tr.length = 0; p.ref = 0; p.dir0 = 0; p.su = 0; p.own = null; p.el = ""; p.c2 = ""; p.g = 0; p.vy = 0; p.school = ""; p.st = null; p.shape = ""; p.tint = ""; p.on = null; p.mark = ""; p.n2 = 0; p.tw = "";
  pr.push(Object.assign(p, o));
}
// Removes finished entries in place and keeps them for reuse
function sweep(list, pool) {
  let n = 0;
  for (const p of list) if (p.l > 0) list[n++] = p; else if (pool.length < 400) pool.push(p);
  list.length = n;
}
// Graphics setting: "auto" drops to low detail if frames keep running slow
let gfx = "auto", slow = false, cost = 0, slowFor = 0;
const low = () => gfx == "low" || gfx == "auto" && slow;
// gap is the real time between frames, which also catches a struggling graphics chip
let gapAvg = 16.7;
function timeFrame(ms, gap = 16.7) {
  cost = cost * .95 + ms * .05; gapAvg = gapAvg * .97 + Math.min(gap, 60) * .03;
  const want = low() ? 1 : 4 / 3; if (want != PX) { PX = want; wb.width = Math.ceil(VW * PX); wb.height = VH * PX; }
  if (gfx != "auto" || slow || scene != "fight" || paused || document.hidden) return;
  slowFor = cost > 13 || gapAvg > 21.5 ? slowFor + 1 : 0;
  if (slowFor > 120) slow = true;
}
