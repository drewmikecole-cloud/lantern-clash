// Controller buttons: a fighting game layout, remapping, button names and rumble.
const PADACT = [["l", "Light attack", 2], ["h", "Heavy attack", 3], ["s", "Special", 1], ["u", "Super", 4], ["t", "Tag partner", 5], ["g", "Block (hold)", 7], ["th", "Throw", 6], ["j", "Jump", 0], ["d", "Dodge", 11]];
const padDef = () => Object.fromEntries(PADACT.map(([k, , n]) => [k, n]));
const PADOK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 16, 17];
// The saved layout, or the standard one if it is missing or damaged
const padMap = () => {
  const m = sv.pad && sv.pad.map;
  // Layouts saved before the dodge existed keep everything and get it on a free button
  if (m && m.d == null) { const free = [11, 10, 8, 16, 17].find((n) => !Object.values(m).includes(n)); if (free != null) m.d = free; }
  if (m && PADACT.every(([k]) => PADOK.includes(m[k])) && new Set(PADACT.map(([k]) => m[k])).size == PADACT.length) return m;
  return (sv.pad = { ...sv.pad, map: padDef() }).map;
};
const PADNAMES = {
  xbox: ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "Left stick click", "Right stick click"],
  ps: ["Cross", "Circle", "Square", "Triangle", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3"],
  nin: ["B", "A", "Y", "X", "L", "R", "ZL", "ZR", "Minus", "Plus", "Left stick click", "Right stick click"]
};
const padKind = () => /057e|nintendo|switch|joy-con/i.test(padId) ? "nin" : /054c|dualsense|dualshock|playstation|wireless controller/i.test(padId) && !/xbox/i.test(padId) ? "ps" : "xbox";
const padName = (n) => PADNAMES[padKind()][n] || "Button " + n;
const padBtn = (k) => padName(padMap()[k]);
const padLine = () => "Pad: " + [["l", "light"], ["h", "heavy"], ["s", "special"], ["u", "super"], ["t", "tag"], ["g", "block"], ["th", "throw"], ["d", "dodge"]].map(([k, n]) => padBtn(k) + " " + n).join(", ");
// Move lists show the controller's own button names while one is plugged in
const padWords = (s) => padN ? s.replace(/\b(Light|Heavy|Special|Super|Tag)\b/g, (w) => padBtn({ Light: "l", Heavy: "h", Special: "s", Super: "u", Tag: "t" }[w])) : s;

const padOf = [null, null];
const rumble = (side, power, ms) => {
  if (mode == "demo" || ML.live || sv.pad && sv.pad.rumble === false) return;
  try { const a = padOf[side] && padOf[side].vibrationActuator; if (a) a.playEffect("dual-rumble", { duration: ms, strongMagnitude: power, weakMagnitude: power * .6 }).catch(() => {}); } catch (e) {}
};

let padOpen = false, padCur = 0, padWait = null, padHeld = new Set(), padAge = 0;
const padDown = () => { const s = new Set(); try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected) p.buttons.forEach((b, i) => { if (b.pressed || b.value > .4) s.add(i); }); } catch (e) {} return s; };
const openPad = () => { padOpen = true; padCur = 0; padWait = null; padAge = 0; };
const closePad = () => { padOpen = false; padWait = null; S.move(); };
const padAssign = (k, n) => {
  const m = { ...padMap() }, other = PADACT.find(([q]) => q != k && m[q] == n);
  if (other) m[other[0]] = m[k];
  m[k] = n; sv.pad = { ...sv.pad, map: m }; save(); S.ok();
};
function padScreen() {
  padAge++;
  regs = [];
  box2(10, 10, VW - 20, VH - 20, "#0d2a4c", 3);
  const w = Math.min(470, VW - 44), x = VW / 2 - w / 2, down = padDown(), m = padMap();
  tx2("Controller buttons", VW / 2, 37, 19, "#ffd84a", "center", 3, "head", VW - 50);
  sm(padN ? "Pick an action, then press the button you want" : "No controller yet. Plug it in and press any button", VW / 2, 53, 13, "#8fdcf4", "center", w);
  const start = (i) => { padCur = i; if (padN) { padWait = PADACT[i][0]; padHeld = down; S.move(); } };
  const rumbleFlip = () => { sv.pad = { ...sv.pad, rumble: sv.pad.rumble === false }; save(); S.ok(); };
  const reset = () => { sv.pad = { ...sv.pad, map: padDef() }; save(); S.ok(); };
  PADACT.forEach(([k, label], i) => {
    const y = 58 + i * 28.4, on = i == padCur, wait = padWait == k, lit = !padWait && down.has(m[k]);
    panel(x, y, w, 26, wait ? "#c43a20" : lit ? "#2a8a5a" : on ? "#f0602a" : "#1b4f86", 2);
    tx2(label, x + 12, y + 18, 14, "#fff6d0", "left", 2, "head", w * .5);
    tx2(wait ? "Press a button..." : padName(m[k]), x + w - 12, y + 18, 14, "#ffe04a", "right", 2, "head", w * .46);
    reg(x, y, w, 26, () => start(i));
  });
  sm("Dodge: flick the right stick any way. Pause: " + padName(9) + ". Block + Throw together: Super", VW / 2, 320, 12, "#4fe0c8", "center", w);
  [["Rumble: " + (sv.pad.rumble === false ? "off" : "on"), rumbleFlip], ["Reset", reset], ["Done", closePad]].forEach(([t, fn], i) => item2(t, x + w * (i * 2 + 1) / 6, 325, w / 3 - 8, padCur == PADACT.length + i, fn, 26));
  if (padWait) {
    for (const n of padHeld) if (!down.has(n)) padHeld.delete(n);
    for (const n of down) {
      if (padHeld.has(n)) continue;
      if (n == 9) { padWait = null; S.move(); break; }
      if (PADOK.includes(n)) { padAssign(padWait, n); padWait = null; break; }
    }
    return;
  }
  if (padAge < 3) return;
  const e = [ed[0], ed[1]], n = PADACT.length + 3, y = e[0].y || e[1].y, side = e[0].x || e[1].x;
  if (y) { padCur = (padCur + y + n) % n; S.move(); }
  else if (side && padCur >= PADACT.length) { padCur = PADACT.length + (padCur - PADACT.length + side + 3) % 3; S.move(); }
  else if (e[0].bk || e[1].bk) closePad();
  else if (e[0].ok || e[1].ok) {
    if (padCur < PADACT.length) start(padCur);
    else [rumbleFlip, reset, closePad][padCur - PADACT.length]();
  }
}
