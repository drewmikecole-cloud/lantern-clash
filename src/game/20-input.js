// Keyboard, controller and touch input.
function setTouch2(v) {
  if (document.body.classList.contains("touch") != v) {
    document.body.classList.toggle("touch", v);
    fit2();
  }
}
function stk2(e) {
  const r = stick.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy);
  tp.x = tp.y = 0;
  if (d > 16) {
    const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
    tp.x = Math.round(Math.cos(a));
    tp.y = Math.round(Math.sin(a));
  }
  const k = Math.min(1, 44 / (d || 1));
  nub.style.transform = "translate(".concat(dx * k, "px,").concat(dy * k, "px)");
}
function kb2(m) {
  const o = mk(), a = (l) => l.some((k) => key[k] || tapped[k]) ? 1 : 0;
  o.x = (key[m.R] ? 1 : 0) - (key[m.L] ? 1 : 0);
  o.y = (key[m.D] ? 1 : 0) - (key[m.U] ? 1 : 0);
  for (const b of B) o[b] = a(m[b]);
  o.g = a(m.g);
  o.ok = a(m.ok);
  o.bk = a(m.bk);
  return o;
}
function gp2(p) {
  const o = mk(), b = (i) => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4) ? 1 : 0, ax = p.axes[0] || 0, ay = p.axes[1] || 0, m = padMap(), fight = scene == "fight" && !paused;
  o.x = b(15) || ax > 0.45 ? 1 : b(14) || ax < -0.45 ? -1 : 0;
  o.y = b(13) || ay > 0.5 ? 1 : b(12) || ay < -0.6 || fight && b(m.j) ? -1 : 0;
  for (const k of ["l", "h", "s", "u", "t", "g", "th", "d"]) o[k] = b(m[k]);
  // Flicking the right stick dodges that way
  if (fight) { const rx = p.axes[2] || 0, ry = p.axes[3] || 0; if (Math.hypot(rx, ry) > .6) { o.d = 1; o.x = rx > .38 ? 1 : rx < -.38 ? -1 : 0; o.y = ry > .38 ? 1 : ry < -.38 ? -1 : 0; } }
  // Both triggers at once, as in other tag fighters, fires the super
  if (fight && o.g && o.th) { o.u = 1; o.g = o.th = 0; }
  o.st = b(9);
  o.ok = b(0);
  o.bk = b(1);
  return o;
}
function poll2() {
  var _a2, _b2;
  let ps = [];
  try {
    ps = [...((_a2 = navigator.getGamepads) == null ? void 0 : _a2.call(navigator)) || []].filter((p) => p && p.connected);
  } catch (e) {
    padErr = true;
  }
  if (ps.length && ps.some((p) => p.buttons.some((b2) => b2.pressed))) setTouch2(false);
  if (ps.length != padN) {
    padN = ps.length;
    padId = ((_b2 = ps[0]) == null ? void 0 : _b2.id) || "";
    if (padN) note = "Controller connected";
    noteT = 150;
  }
  let a = mix(mix(mix(kb2(KM[0]), tp), { ...mk(), ...touched }), { ...mk(), ok: key.Enter ? 1 : 0, st: key.Escape || key.KeyP ? 1 : 0 }), b = kb2(KM[1]);
  const two = mode == "vs" && (scene == "select" || scene == "fight");
  if (!two) {
    a = mix(a, b);
    b = mk();
  }
  const pg = ps.map(gp2);
  padOf[0] = two && ps.length == 1 ? null : ps[0] || null;
  padOf[1] = two ? ps.length == 1 ? ps[0] : ps[1] || null : null;
  if (two && pg.length == 1) {
    b = mix(b, pg[0]);
  } else {
    if (pg[0]) a = mix(a, pg[0]);
    if (pg[1]) two ? b = mix(b, pg[1]) : a = mix(a, pg[1]);
  }
  if (scene != "fight" || paused) {
    a.ok = a.ok || tp.l;
    a.bk = a.bk || tp.h;
  }
  for (const k in tapped) delete tapped[k];
  for (const k in touched) delete touched[k];
  [a, b].forEach((n, i) => {
    I[i] = n;
    for (const k in n) {
      ed[i][k] = n[k] && n[k] != pv[i][k] ? n[k] : 0;
    }
    pv[i] = n;
    for (const k of B) {
      if (ed[i][k]) buf[i][k] = 8;
      else if (buf[i][k]) buf[i][k]--;
    }
  });
}
const B = ["l", "h", "s", "u", "t", "th", "d"], mk = () => ({ x: 0, y: 0, l: 0, h: 0, s: 0, u: 0, t: 0, th: 0, d: 0, g: 0, st: 0, ok: 0, bk: 0 });
const key = {}, tapped = {}, touched = {}, KM = [
  { l: ["KeyF"], h: ["KeyG"], s: ["KeyH"], u: ["KeyT"], t: ["KeyR"], g: ["KeyV"], th: ["KeyB"], d: ["KeyC", "ShiftLeft"], L: "KeyA", R: "KeyD", U: "KeyW", D: "KeyS", ok: ["KeyF", "Enter", "Space"], bk: ["KeyG", "Escape", "Backspace"] },
  { l: ["KeyJ", "Numpad1"], h: ["KeyK", "Numpad2"], s: ["KeyL", "Numpad3"], u: ["KeyI", "Numpad5"], t: ["KeyU", "Numpad4"], g: ["KeyM", "Numpad0"], th: ["KeyO", "Numpad6"], d: ["Comma", "NumpadDecimal", "ShiftRight"], L: "ArrowLeft", R: "ArrowRight", U: "ArrowUp", D: "ArrowDown", ok: ["KeyJ", "Numpad1"], bk: ["KeyK", "Numpad2"] }
];
addEventListener("keydown", (e) => {
  if (editing || e.metaKey || e.ctrlKey) return;
  key[e.code] = 1;
  if (!e.repeat) tapped[e.code] = 1;
  wake2();
  setTouch2(false);
  if (/^(Arrow|Space|Back)/.test(e.code)) e.preventDefault();
});
addEventListener("keyup", (e) => key[e.code] = 0);
addEventListener("blur", () => {
  for (const k in key) key[k] = 0;
  if (scene == "fight" && !paused && mode != "demo") paused = true;
});
const tp = mk();
let padN = 0, padErr = false, padId = "";
const stick = $("stick"), nub = $("nub");
// The on-screen controls are drawn as real pixel art, one art pixel to three screen pixels
const padArt = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = fn(x, y); if (!q) continue; const v = parseInt(q.slice(1, 7), 16), i = (y * w + x) * 4; d.data[i] = v >> 16; d.data[i + 1] = v >> 8 & 255; d.data[i + 2] = v & 255; d.data[i + 3] = q.length > 7 ? parseInt(q.slice(7), 16) : 255; } g.putImageData(d, 0, 0); return "url(" + c.toDataURL() + ")"; };
const tone = (c, k) => { const v = parseInt(c.slice(1), 16), to = k > 0 ? 255 : 12, a = Math.abs(k); return "#" + [v >> 16, v >> 8 & 255, v & 255].map((q) => Math.round(q + (to - q) * a).toString(16).padStart(2, "0")).join(""); };
// A lit dome in five flat tones with a checkered step between them, a dark outline and a glint
const dome = (x, y, cx, cy, r, c) => { const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy); if (d > r) return ""; if (d > r - 1.25) return "#140824"; const v = (dx * .55 + dy * .85) / r + d / r * .32 + ((x + y) % 2 ? .07 : -.07), k = [.5, .24, 0, -.24, -.46][clamp(Math.floor((v + .62) * 3.6), 0, 4)]; const gx = dx + r * .38, gy = dy + r * .46; if (Math.abs(gx) + Math.abs(gy) * 1.6 < r * .2) return "#ffffff"; return tone(c, k); };
for (const b of document.querySelectorAll("#btns button")) { const c = b.dataset.c, key = (dip) => padArt(23, 24, (x, y) => dome(x, y, 11.5, 11 + dip, 10.8, dip ? tone(c, .22) : c) || (Math.hypot(x + .5 - 11.5, y + .5 - 12.9) <= 10.8 ? Math.hypot(x + .5 - 11.5, y + .5 - 12.9) > 9.6 ? "#140824" : tone(c, -.66) : "")); b.style.setProperty("--art", key(0)); b.style.setProperty("--on", key(1.6)); }
stick.style.setProperty("--art", padArt(50, 50, (x, y) => { const dx = x + .5 - 25, dy = y + .5 - 25, d = Math.hypot(dx, dy); if (d > 24.6) return ""; if (d > 23.2) return "#140824"; if (d > 21.4) return dy + dx < -6 ? "#a8d4ff" : dy + dx > 12 ? "#24408c" : "#5a8ae0"; if (d > 20.4) return "#140824"; const ax = Math.abs(dx), ay = Math.abs(dy), big = Math.max(ax, ay), low3 = Math.min(ax, ay); if (big > 13 && big < 18 && low3 < 18 - big) return big + low3 > 16.4 ? "#ffffff" : "#ffd84a"; return (x + y) % 2 && d > 14 ? "#1a2a6acc" : d > 9 ? "#22347ecc" : "#182560cc"; }));
nub.style.setProperty("--art", padArt(20, 20, (x, y) => dome(x, y, 10, 10, 9.9, "#ff4a3a")));
let sid = null;
stick.addEventListener("pointerdown", (e) => {
  sid = e.pointerId;
  stick.setPointerCapture(sid);
  stk2(e);
  e.preventDefault();
});
stick.addEventListener("pointermove", (e) => {
  if (e.pointerId == sid) stk2(e);
});
for (const n of ["pointerup", "pointercancel"]) stick.addEventListener(n, () => {
  sid = null;
  tp.x = tp.y = 0;
  nub.style.transform = "";
});
for (const b of document.querySelectorAll("#btns button")) {
  const k = b.dataset.b;
  b.addEventListener("pointerdown", (e) => {
    tp[k] = touched[k] = 1;
    b.classList.add("on");
    wake2();
    e.preventDefault();
  });
  for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, () => {
    tp[k] = 0;
    b.classList.remove("on");
  });
}
addEventListener("touchmove", (e) => { if (!editing) e.preventDefault(); }, { passive: false });
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("dblclick", (e) => { if (!editing) e.preventDefault(); });
addEventListener("pointerup", wake2);
addEventListener("touchend", wake2);
cv.addEventListener("pointermove", (e) => {
  if (e.pointerType != "mouse") return;
  const q = cv.getBoundingClientRect();
  mouse = { x: (e.clientX - q.left) / q.width * VW, y: (e.clientY - q.top) / q.height * VH };
});
let regs = [];
const reg = (x, y, w, h, fn) => regs.push({ x, y, w, h, fn });
cv.addEventListener("pointerdown", (e) => {
  if (e.pointerType == "touch") setTouch2(true);
  wake2();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
  for (let i = regs.length - 1; i >= 0; i--) {
    const q = regs[i];
    if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) {
      q.fn();
      break;
    }
  }
});
const mix = (a, b) => {
  const o = {};
  for (const k in a) o[k] = k == "x" || k == "y" ? a[k] || b[k] : a[k] || b[k] ? 1 : 0;
  return o;
};
const I = [mk(), mk()], pv = [mk(), mk()], ed = [mk(), mk()], buf = [{}, {}];
