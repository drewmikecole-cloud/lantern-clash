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
// Graphics setting: "auto" trims in steps while frames run slow: first the smoke, flames and auras get simpler, then everything
// drops to low detail. After a long smooth stretch it steps back up, waiting longer each time it has to come down again.
let gfx = "auto", trim = 0, cost = 0, slowFor = 0, fastFor = 0, wait3 = 1, capped = false, tryAt = 0;
const low = () => gfx == "low" || gfx == "auto" && trim > 1;
const lite = () => gfx == "low" || gfx == "auto" && trim > 0;
const resetTrim = () => { trim = cost = slowFor = fastFor = tryAt = 0; wait3 = 1; capped = false; gapAvg = 16.7; };
// gap is the real time between frames, which also catches a struggling graphics chip
let gapAvg = 16.7, frames3 = 0;
const perfNow = { fps: 60, ms: 0, at: 0, n: 0 };
function timeFrame(ms, gap = 16.7) {
  cost = cost * .95 + ms * .05; gapAvg = gapAvg * .97 + Math.min(gap, 60) * .03; frames3++;
  const now = performance.now(); perfNow.n++; if (now - perfNow.at > 500) { perfNow.fps = Math.round(perfNow.n * 1000 / (now - perfNow.at)); perfNow.ms = cost; perfNow.n = 0; perfNow.at = now; }
  if (gfx != "auto" || scene != "fight" || paused || document.hidden) return;
  // Phones in low power mode hand out half the frames whatever we draw. If trimming changed nothing, put the detail back.
  if (tryAt && frames3 - tryAt > 260) { tryAt = 0; if (gapAvg > 30 && cost < 8) { capped = true; trim = 0; } }
  const bad = cost > 12 || !capped && gapAvg > 20.8, good = cost < 7 && (capped || gapAvg < 17.8);
  slowFor = bad ? slowFor + 1 : 0; fastFor = good ? fastFor + 1 : 0;
  if (slowFor > 75 && trim < 2) { trim++; slowFor = 0; cost *= .7; if (cost < 8) tryAt = frames3; }
  if (fastFor > 1500 * wait3 && trim) { trim--; fastFor = 0; wait3 = Math.min(8, wait3 * 2); }
}
// The optional readout: frames per second, time spent drawing each one, and how much detail is showing
const perfLine = () => perfNow.fps + " fps   " + perfNow.ms.toFixed(0) + " ms   " + (low() ? "Low detail" : lite() ? "Lighter effects" : "Full detail");
