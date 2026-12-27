// Shared game state, saved progress and small helpers.
function shade2(h, k) {
  const id = h + k;
  if (shadeC[id]) return shadeC[id];
  // Shadows lean toward violet and highlights toward warm light, the way printed comics are colored
  const n = parseInt(h.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255], to = k < 0 ? [26, 6, 48] : [255, 248, 226], q = Math.abs(k);
  return shadeC[id] = "#" + v.map((c, i) => clamp(Math.round(k < 0 ? lerp(c * (1 - q), to[i], q * .22) : lerp(c, to[i], q)), 0, 255).toString(16).padStart(2, "0")).join("");
}
function layer2(w, fn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = VH;
  fn(c.getContext("2d"), w);
  return c;
}
const shadeC = {}, SLIM = { brinna: 1, quill: 1, luma: 1 };
const shade22 = (h) => {
  const m = /^#/.test(h) ? parseInt(h.slice(1), 16) : 0;
  return "#" + [m >> 16, m >> 8 & 255, m & 255].map((v) => Math.round(v * 0.7).toString(16).padStart(2, "0")).join("");
};
const ST = [{ n: "Lantern Harbour", sky: ["#12525c", "#f2854a"], sun: "#ffe1a0" }, { n: "The Glasshouse", sky: ["#0f3b3a", "#7fc7a0"], sun: "#eaffd0" }, { n: "Clock Roof", sky: ["#7a1f2e", "#f7a24a"], sun: "#fff0b8" }];
let bgL = [];
let scene = "title", mode = "arcade", diff = 1, cur = 0, T = 0, paused = false, pcur = 0, showMoves = false, note = "", noteT = 0, teams, pr = [], fx = [], cam = 160, shake = 0, stop = 0, timer = 99, tk = 0, phase = "", pt = 0, msg = "", msgT = 0, tour = null, winner = 0, stI = 0, zoom = null, fin = null;
let pick = [[], []], cs = [0, 3];
// Match options: fighters per team (tags = size - 1), best-of rounds, and who picks the rival
const match = { size: 2, rounds: 1, rival: "choose" };
let rno = 1, wins = [0, 0], need = 1, preset = null;
const SIZES = [1, 2, 3], ROUNDS = [1, 3, 5, 7];
const short = (s, n = 14) => s.length > n ? s.slice(0, n - 1) + ".." : s;
// The next team-mate still standing, if any
const nextUp = (t) => { for (let k = 1; k < t.m.length; k++) { const f = t.m[(t.a + k) % t.m.length]; if (f.hp > 0) return f; } return null; };
const SK = "lanternclash.v1", sv = { diff: 1, mute: false, w: 0, l: 0, t: 0, tour: null };
const save = () => { sv.diff = diff; sv.mute = mute; sv.gfx = gfx; sv.match = { ...match, v: 2 }; try { localStorage.setItem(SK, JSON.stringify(sv)); } catch (e) {} };
const load = () => {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SK)); } catch (e) {}
  if (!d || typeof d != "object") return;
  const num = (v) => Number.isInteger(v) && v > 0 ? v : 0, team = (p) => Array.isArray(p) && p.length >= 1 && p.length <= 3 && p.every((i) => Number.isInteger(i) && CH[i]);
  const o = d.match || {};
  if (d.mapv && typeof d.mapv == "object") for (const s of ST) if (s.types && Number.isInteger(d.mapv[s.n])) { s.v = clamp(d.mapv[s.n], 0, s.types.length - 1); (sv.mapv ||= {})[s.n] = s.v; }
  if (SIZES.includes(o.size)) match.size = o.size;
  if (ROUNDS.includes(o.rounds)) match.rounds = o.rounds;
  // Older saves stored "random" without anyone choosing it, so only newer ones count
  if (o.v == 2 && o.rival == "random") match.rival = o.rival;
  if ([0, 1, 2].includes(d.diff)) diff = d.diff;
  mute = d.mute === true;
  if (["auto", "high", "low"].includes(d.gfx)) gfx = d.gfx;
  sv.fps = d.fps === true;
  if (d.pad && typeof d.pad == "object") sv.pad = { map: d.pad.map, rumble: d.pad.rumble !== false };
  sv.w = num(d.w); sv.l = num(d.l); sv.t = num(d.t);
  const q = d.tour;
  if (q && [0, 1, 2].includes(q.i) && team(q.me) && Array.isArray(q.op) && q.op.length == 3 && q.op.every(team)) sv.tour = { i: q.i, me: q.me, op: q.op, rounds: ROUNDS.includes(q.rounds) ? q.rounds : 1 };
};
const mkF = (id, side) => ({ c: CH[id], id, side, x: SW / 2 + (side ? 90 : -90), y: 0, vx: 0, vy: 0, dir: side ? -1 : 1, st: "idle", t: 0, hp: CH[id].hp, red: CH[id].hp, p: [...P.idle], rot: 0, mv: null, rk: 0, hit: 0, combo: 0, air: false, inv: 0, fl: 0, dj: 0 });
const A = (i) => teams[i].m[teams[i].a], opp = (f) => A(1 - f.side);
const set = (f, s) => {
  f.st = s;
  f.t = 0;
  f.mv = null;
};
const sm = (s, x, y, z, c, al, max) => tx2(s, x, y, z, c, al, 2, "body", max);
const pc = {};
const MI = [["Fight", "arcade"], ["Two players", "vs"], ["Training", "train"], ["Create a fighter", "e"], ["Difficulty", "d"], ["How to fight", "m"], ["Controller", "k"], ["Sound", "s"]];
const shuf = (a) => a.map((v) => [R(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]);
