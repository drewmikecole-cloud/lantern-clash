// Stacked clothes and features. The main piece of a slot lives where it always has (look.hat, look.coat ...). Anything worn
// with it is a layer: { s: slot, k: part, c: { its own colors } }. Drawing code walks worn(L, slot), main piece first.
const STACKS = {
  hat: ["hat", "hat2"], glasses: ["glasses", "lens"], half: ["half"], marks: ["mark", "mark2"], feat: ["feat"], ears: ["ears"],
  torso: ["top", "top2"], coat: ["coat", "coat2"], armor: ["armor"], neck: ["neck"], belt: ["belt"], extra: ["extra"], legs: ["pants", "top2"], back: ["back", "back2"], tail: ["tail"]
};
const MAXLAY = 4, NOLAY = [];
// Legs that can go over other legs, and tops that make no sense over another
const OVERLEGS = ["shorts", "skirt", "loin", "hakama", "thigh"], NOTOVER = { torso: ["bare", "body", "mech", "ribs", "dress", "wrapped", "none"] };
const canLayer = (s, k) => !!STACKS[s] && k != "none" && (s != "legs" || OVERLEGS.includes(k)) && !(NOTOVER[s] || NOLAY).includes(k) && !(s == "hat" && SEALED[k]);
const layMemo = new WeakMap();
const lay = (L, s) => {
  if (!L.layers || !L.layers.length) return NOLAY; let m = layMemo.get(L); if (!m) layMemo.set(L, m = {});
  return m[s] ||= L.layers.filter((q) => q.s == s).map((q) => ({ ...L, [s]: q.k, col: { ...L.col, ...q.c }, layers: NOLAY }));
};
const worn = (L, s) => { const m = lay(L, s); return m.length ? [L, ...m] : [L]; };
const cleanLayers = (a, n) => { if (!Array.isArray(a)) return; const count = {}; for (const q of a) { if (!q || !Object.hasOwn(STACKS, q.s) || !canLayer(q.s, q.k) || !PARTS[q.s].some((o) => o[0] == q.k) || n[q.s] == "none" || n[q.s] == q.k || n.layers.some((v) => v.s == q.s && v.k == q.k) || (count[q.s] = (count[q.s] || 0) + 1) > MAXLAY) continue; const c = {}; for (const k of STACKS[q.s]) if (q.c && HEX.test(q.c[k])) c[k] = q.c[k]; n.layers.push({ s: q.s, k: q.k, c }); } };
// Taps in the creator while stacking. A full mask has to be the main piece, so it takes that place and the old one goes on top.
const stackTap = (l, s, k) => {
  const cols = () => Object.fromEntries(STACKS[s].map((q) => [q, l.col[q]])), mine = () => l.layers.filter((q) => q.s == s), rest = () => l.layers.filter((q) => q.s != s);
  if (k == "none") { l[s] = "none"; l.layers = rest(); return ""; }
  if (l[s] == k) { const [up, ...more] = mine(); if (up) { l[s] = up.k; Object.assign(l.col, up.c); l.layers = [...rest(), ...more]; } else if (PARTS[s].some((o) => o[0] == "none")) l[s] = "none"; return ""; }
  if (mine().some((q) => q.k == k)) { l.layers = l.layers.filter((q) => q.s != s || q.k != k); return ""; }
  if (l[s] == "none") { l[s] = k; return ""; }
  if (mine().length >= MAXLAY) return MAXLAY + 1 + " pieces is the most for one spot. Take one off first.";
  if (canLayer(s, k)) { l.layers = [...l.layers, { s, k, c: cols() }]; return ""; }
  if (canLayer(s, l[s])) { l.layers = [...rest(), { s, k: l[s], c: cols() }, ...mine()].slice(0, 99); l[s] = k; return ""; }
  l[s] = k; return s == "hat" ? "Only one full mask or helmet fits at a time, so it was swapped." : "Those two can't be worn together, so it was swapped.";
};
