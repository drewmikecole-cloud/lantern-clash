// Comic-book figure drawing: muscled limbs, torsos, hands, feet and faces, shared by every fighter.
// ---------- Proportions (game units) ----------
const HEADZ = .95, LEGL = 32.5, ARML = 23, TORL = 38;
const HAIRLINE = "#150a18";
// A smooth closed outline through a list of [x, y] points
const blob = (g, pts) => {
  const n = pts.length; g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    if (!i) g.moveTo(b[0], b[1]);
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  g.closePath();
};
const curve = (g, x0, y0, cx, cy, x1, y1, c, w = 1.1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
// A brush stroke: thick in the middle, pointed at both ends
const brush = (g, x0, y0, cx, cy, x1, y1, w, c) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx + nx, cy + ny, x1, y1); g.quadraticCurveTo(cx - nx, cy - ny, x0, y0); g.fill(); };

// ---------- Limbs ----------
// Each row: how far along the limb, then the bulge toward the front and toward the back
const MUSCLE = {
  upper: [[-.06, .95, 1.08], [.1, 1.26, 1.34], [.3, 1.1, 1.14], [.52, 1.26, 1.1], [.76, 1.02, 1.06], [1, .84, .9]],
  fore: [[0, .9, .96], [.2, 1.2, 1.14], [.42, 1.12, .98], [.72, .8, .78], [1, .68, .68]],
  thigh: [[-.06, .98, 1.14], [.16, 1.2, 1.2], [.42, 1.26, 1.12], [.7, 1.04, .94], [.9, .92, .8], [1, .92, .8]],
  calf: [[0, .94, .86], [.12, .86, 1.02], [.3, .86, 1.36], [.5, .8, 1.18], [.78, .62, .68], [1, .6, .62]]
};
// p: kind, x1, y1, r1, x2, y2, r2, colour, bulk (0 slim to 1.4 huge), cloth (0 skin tight, 1 loose)
const flesh = (g, p, pass) => {
  const [kind, x1, y1, r1, x2, y2, r2, c, mu = 1, cloth = 0] = p, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, amp = cloth ? .55 * mu : mu;
  const at = (u, v) => [x1 + dx * u + uy * v, y1 + dy * u - ux * v], rad = (u) => lerp(r1, r2, clamp(u, 0, 1));
  const M = MUSCLE[kind], side = (k, s, z, off) => M.map((m) => at(m[0], s * rad(m[0]) * (1 + (m[k] - 1) * amp) * z + off));
  const outline = (z = 1, off = 0) => { const a = side(1, 1, z, off), b = side(2, -1, z, off).reverse(); blob(g, [...a, at(1 + r2 * .5 / d, off), ...b, at(-r1 * .62 / d, off)]); };
  if (pass == 1) { outline(); g.strokeStyle = ink(c); g.lineWidth = 2.8; g.lineJoin = "round"; return g.stroke(); }
  // Which edge of the limb faces the light, up and behind
  const lit = uy * -.55 + ux * .83 > 0 ? 1 : -1, r = (r1 + r2) / 2, lo = shade2(c, -.42), hi = shade2(c, .3), ln = shade2(c, -.62);
  g.save(); outline(); g.fillStyle = lo; g.fill(); g.clip();
  g.save(); g.translate(-r * .16, -r * .14); outline(.86, lit * r * .1); g.fillStyle = c; g.fill(); g.restore();
  const lens = (u0, u1, v, w, col, bow = 0) => { const a = at(u0, v), b = at(u1, v), m = at((u0 + u1) / 2, v + bow); brush(g, a[0], a[1], m[0], m[1], b[0], b[1], w, col); };
  const mark = (u0, v0, um, vm, u1, v1, w = 1) => { const a = at(u0, v0 * r), m = at(um, vm * r), b = at(u1, v1 * r); curve(g, a[0], a[1], m[0], m[1], b[0], b[1], ln, w); };
  if (MATS && finishOf(c)) { g.save(); g.translate(x1, y1); g.rotate(Math.atan2(dy, dx) - Math.PI / 2); finish(g, c, -r1 * 1.4, -r1, r1 * 2.8, d + r1 + r2); g.restore(); const a = at(-.1, -lit * r * .9), b = at(1.1, -lit * r * .8), m = at(.5, -lit * r * 1.05); brush(g, a[0], a[1], m[0], m[1], b[0], b[1], r * .6, "rgba(20,6,36,.42)"); }
  if (cloth) {
    // Loose cloth: a long light plane and creases gathering at the joint
    lens(.06, .84, lit * r * .48, r * .42, hi, lit * r * .1);
    const s = lit; mark(.62, -s * .95, .7, -s * .2, .74, s * .3, 1.1); mark(.8, -s * .95, .84, -s * .3, .88, s * .1, 1); mark(.1, s * .9, .2, s * .3, .16, -s * .3, 1);
    if (kind == "calf") mark(.9, -s * .8, .84, 0, .92, s * .7, 1.1);
  } else if (kind == "upper") {
    lens(-.04, .32, lit * r * .55, r * .62, hi, lit * r * .3); lens(.4, .74, lit * r * .5, r * .42, hi, lit * r * .2);
    if (mu > .55) { mark(.12, 1.05, .46, .5, .38, -.1); mark(.38, -.1, .3, -.5, .14, -1.1); mark(.44, -.12, .62, -.32, .9, -.24, .9); }
  } else if (kind == "fore") {
    lens(.06, .56, lit * r * .5, r * .5, hi, lit * r * .25);
    if (mu > .55) { mark(.08, .2, .34, .5, .62, .1, .9); mark(.2, -.55, .44, -.5, .74, -.1, .8); }
  } else if (kind == "thigh") {
    lens(.04, .66, lit * r * .5, r * .46, hi, lit * r * .2);
    if (mu > .55) { mark(.12, .1, .44, .62, .78, .28, .9); mark(.62, 1, .76, .66, .88, .74, 1); mark(.66, -.2, .8, -.02, .9, -.3, .9); }
  } else {
    lens(.1, .52, -r * .62, r * .5, lit < 0 ? hi : shade2(c, .1), -r * .3); lens(.16, .86, r * .34, r * .16, hi);
    if (mu > .55) { mark(.12, -.2, .38, .06, .56, -.62, .9); mark(.5, -.3, .66, -.3, .84, -.12, .8); }
  }
  g.restore();
};
// Outlines first, then the fills, so joints blend into one arm or leg
const flesh2 = (g, ...parts) => { for (const pass of [1, 2]) for (const p of parts) flesh(g, p, pass); };

// ---------- Torso ----------
const torsoPath = (S, B, N, mu = 1) => [[-B * 1.04, 6], [-B * lerp(.98, .88, mu), -N * .2], [-B * 1.02, -N * .4], [-lerp(B, S, .86) * .99, -N * .62], [-S * 1.0, -N * .84], [-S * .86, -N * .98], [-S * .5, -N - 4.6], [-S * .16, -N - 7.4], [S * .3, -N - 7.4], [S * .6, -N - 4.6], [S * .9, -N * .96], [S * 1.0, -N * .8], [lerp(B, S, .86), -N * .6], [B * 1.02, -N * .4], [B * lerp(.98, .9, mu), -N * .2], [B * 1.04, 6]];
// Chest, stomach and shoulder muscles laid over whatever is worn. k: how much shows through
const muscles = (g, S, B, N, k, mu = 1) => {
  if (k <= 0) return; const q = S * .12, dk = (a) => "rgba(18,6,30," + clamp(a * k, 0, 1) + ")", lt = (a) => "rgba(255,246,230," + clamp(a * k, 0, 1) + ")";
  const pec = [-S * .74, -N * .66, -S * .3, -N * .46, q, -N * .56], pec2 = [S * .86, -N * .66, S * .56, -N * .47, q, -N * .56];
  // Light planes
  g.fillStyle = lt(.3); blob(g, [[-S * .74, -N * .86], [-S * .3, -N * .93], [-S * .02, -N * .8], [-S * .14, -N * .64], [-S * .5, -N * .62], [-S * .74, -N * .7]]); g.fill();
  g.fillStyle = lt(.2); blob(g, [[S * .24, -N * .84], [S * .5, -N * .9], [S * .7, -N * .78], [S * .56, -N * .64], [S * .28, -N * .64]]); g.fill();
  // Shadow tucked under the chest and down the far side
  for (const e of [pec, pec2]) { brush(g, e[0], e[1], e[2], e[3] + 4, e[4], e[5], 2.6, dk(.5)); curve(g, ...e, dk(.8), 1.3); }
  curve(g, q, -N * .92, q * .7, -N * .7, q, -N * .54, dk(.7), 1.2);
  curve(g, -S * .56, -N * .98, -S * .2, -N * .9, q - 1, -N * .95, dk(.5), 1.1); curve(g, S * .66, -N * .98, S * .4, -N * .9, q + 2, -N * .95, dk(.5), 1.1);
  if (mu > .5) {
    curve(g, q, -N * .52, q * .5, -N * .3, B * .12, -1, dk(.6), 1.1);
    for (const [y, w] of [[.38, .46], [.24, .44], [.11, .38]]) { curve(g, q - 1, -N * y, -B * .2, -N * y + 3, -B * w - 1, -N * y - 1, dk(.55), 1.1); curve(g, q + 1, -N * y, B * .4, -N * y + 3, B * (w + .22), -N * y - 1, dk(.55), 1.1); }
    for (const [y, x0, x1] of [[.45, -.42, .02], [.31, -.42, .02], [.18, -.38, .02], [.45, .22, .58], [.31, .22, .56]]) { g.fillStyle = lt(.2); blob(g, [[B * x0, -N * y - 1], [B * x1, -N * y - 1.4], [B * x1, -N * y + 2.4], [B * x0 + 1, -N * y + 2.2]]); g.fill(); }
    curve(g, -B * .56, -N * .42, -B * .7, -N * .18, -B * .3, 2, dk(.5), 1.1); curve(g, B * .74, -N * .42, B * .84, -N * .18, B * .5, 2, dk(.5), 1.1);
    for (let i = 0; i < 3; i++) curve(g, -B * (.98 - i * .02), -N * (.52 - i * .09), -B * .82, -N * (.5 - i * .09), -B * .66, -N * (.46 - i * .09), dk(.45), 1);
  }
};
// Form shadow over the finished torso: the far side falls away, with a hard cel edge
const torsoShade = (g, S, B, N) => {
  g.fillStyle = "rgba(20,6,36,.34)"; g.beginPath(); g.moveTo(S * .62, -N - 9); g.quadraticCurveTo(S * .74, -N * .8, S * .56, -N * .62); g.quadraticCurveTo(B * .5, -N * .5, B * .66, -N * .36); g.quadraticCurveTo(B * .4, -N * .2, B * .62, 0); g.lineTo(B * .5, 9); g.lineTo(S + 8, 9); g.lineTo(S + 8, -N - 9); g.fill();
  g.fillStyle = "rgba(255,250,236,.2)"; g.beginPath(); g.moveTo(-S * .98, -N * .9); g.quadraticCurveTo(-S * .9, -N * .6, -B * .98, -N * .4); g.lineTo(-B * .98, 4); g.lineTo(-B * .72, 4); g.quadraticCurveTo(-B * .64, -N * .4, -S * .72, -N * .62); g.quadraticCurveTo(-S * .7, -N * .86, -S * .56, -N * .98); g.fill();
};

// ---------- Hands and feet ----------
// Drawn at the wrist with +y running down the arm. kind: 0 fist, 1 open palm, 2 pointing or casting
const fistOf = (g, z, c, kind = 0) => {
  const lo = shade2(c, -.4), hi = shade2(c, .32), ln = ink(c);
  if (kind) {
    const fing = (x, y, a, l, w) => { const ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l; for (const [k, v] of [[w + 1.8, ln], [w, c]]) { g.strokeStyle = v; g.lineWidth = k; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + Math.cos(a) * 1.4, (y + ey) / 2, ex, ey); g.stroke(); } };
    const spread = kind == 1 ? .26 : .1; for (let i = 0; i < 4; i++) fing(-z * .56 + i * z * .38, z * .5, (i - 1.5) * spread - .06, z * (kind == 2 && i > 1 ? .55 : [.95, 1.16, 1.14, .86][i]), z * .36);
    fing(z * .6, -z * .1, 1.05, z * .84, z * .4);
    blob(g, [[-z * .7, -z * .6], [z * .66, -z * .6], [z * .84, 0], [z * .7, z * .66], [-z * .66, z * .7], [-z * .84, 0]]); g.fillStyle = c; g.fill(); g.strokeStyle = ln; g.lineWidth = 1.2; g.stroke();
    brush(g, -z * .5, -z * .4, -z * .7, 0, -z * .4, z * .5, z * .2, hi); curve(g, -z * .3, z * .1, z * .1, z * .3, z * .5, -z * .1, lo, 1); return;
  }
  blob(g, [[-z * .74, -z * .74], [z * .5, -z * .78], [z * .96, -z * .3], [z * .98, z * .4], [z * .56, z * .96], [-z * .4, z * 1.02], [-z * .96, z * .52], [-z * .98, -z * .2]]);
  g.fillStyle = lo; g.fill(); g.strokeStyle = ln; g.lineWidth = 1.5; g.stroke(); g.save(); g.clip();
  g.fillStyle = c; blob(g, [[-z * 1.1, -z * 1.1], [z * .4, -z * 1.1], [z * .72, -z * .2], [z * .5, z * .56], [-z * .3, z * .78], [-z * 1.2, z * .4]]); g.fill();
  g.fillStyle = hi; blob(g, [[-z * .8, -z * .66], [-z * .1, -z * .7], [-z * .2, -z * .26], [-z * .76, z * .1]]); g.fill(); finish(g, c, -z, -z, z * 2, z * 2); g.restore();
  // Knuckles and the thumb folded across them
  for (const k of [-.42, 0, .4]) curve(g, z * k, z * .34, z * k + z * .06, z * .62, z * k, z * .9, ln, 1);
  g.fillStyle = c; blob(g, [[z * .1, -z * .3], [z * .8, -z * .1], [z * 1.02, z * .26], [z * .66, z * .4], [z * .06, z * .14]]); g.fill(); g.strokeStyle = ln; g.lineWidth = 1; g.stroke();
};
// kind: boot, heavy, sneaker, dress. Origin is the ankle; the toe points toward +x
const footOf = (g, c, kind, z = 1) => {
  const lo = shade2(c, -.42), hi = shade2(c, .34), dress = kind == "dress", top = dress ? -4.4 : -7;
  g.save(); g.scale(z, z); blob(g, [[-6.4, top], [4.6, top], [8.4, -2.4], [14.4, dress ? 0 : -1.2], [18.4, 2.6], [17.6, 5.2], [6, 5], [-6.4, 5.2], [-8.6, 2.4], [-7.6, -2]]);
  g.fillStyle = lo; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.6; g.stroke(); g.save(); g.clip();
  g.fillStyle = c; blob(g, [[-10, top - 3], [4, top - 3], [9, -3.4], [15, -1], [17, 1.6], [4, 2.2], [-10, 2]]); g.fill();
  brush(g, -4, top + 1.4, 2, -3.4, 12, -.6, 2, hi); finish(g, c, -8, top, 27, 13); g.fillStyle = kind == "sneakers" ? "#f4f0e6" : "#120b16"; g.fillRect(-10, kind == "sneakers" ? 1.8 : 3.2, 32, 5);
  g.restore(); if (!dress) { curve(g, 3, top + 1, 7, -2.6, 5, 2, ink(c), 1); if (kind == "sneakers") for (const x of [1, 3.6]) curve(g, x, -5 + x * .3, x + 2, -4.6, x + 4, -4.2 + x * .3, "#f4f0e6", 1.2); }
  g.restore();
};
// How far a foot tips with the shin: flat on the ground, pointed once it leaves it
const footTurn = (shin, lift) => -shin * clamp(lift / 14, 0, 1) * .92 - (lift > 6 ? .12 : 0);

// ---------- Faces ----------
// Head space: chin near 0,2, crown near 0,-28, looking toward +x. mood: "", "yell", "hurt", "calm"
const moodOf = (f) => f.st == "atk" ? "yell" : f.st == "hit" || f.st == "down" || f.st == "fall" ? "hurt" : "";
const EYESHAPE = { sharp: [1.75, .16], round: [2.3, 0], narrow: [1.15, .12], wide: [2.7, 0], sleepy: [1.35, -.1], lash: [2, .12] };
const inkEye = (g, x, w, C, style, shut, solid, far, t) => {
  const [h0, tilt] = EYESHAPE[style] || EYESHAPE.sharp, h = h0, y = -11.6, s = far ? 1 : -1, k = "#120b16", in0 = far ? x - w : x + w, out = far ? x + w : x - w, yi = y + tilt * w, yo = y - tilt * w;
  if (shut) return brush(g, x - w - .4, y + .4, x, y + 1.6, x + w + .4, y + .2, 1.2, k);
  g.beginPath(); g.moveTo(in0, yi); g.quadraticCurveTo(x, y - h * 1.25, out, yo); g.quadraticCurveTo(x, y + h * 1.05, in0, yi); g.closePath(); g.fillStyle = C.eye2 || "#ffffff"; g.fill(); g.save(); g.clip();
  g.fillStyle = "rgba(20,10,40,.24)"; g.fillRect(x - w, y - h, w * 2, h * .62);
  if (!solid) { const ix = x + (far ? .1 : .7), r = Math.min(1.75, h * .92 + .3); g.fillStyle = shade2(C.eye, -.45); g.beginPath(); g.arc(ix, y - .05, r, 0, TAU); g.fill(); g.fillStyle = C.eye; g.beginPath(); g.arc(ix, y + .25, r * .76, 0, TAU); g.fill(); g.fillStyle = k; g.beginPath(); g.arc(ix, y, r * .44, 0, TAU); g.fill(); g.fillStyle = "#ffffff"; g.fillRect(ix - r * .7, y - r * .7, .95, .95); }
  g.restore();
  // Heavy upper lid, light lower lid
  g.fillStyle = k; g.beginPath(); g.moveTo(in0, yi + .3); g.quadraticCurveTo(x, y - h * 1.25 - 1.5, out + (far ? .5 : -.7), yo - .3); g.quadraticCurveTo(x, y - h * 1.12, in0, yi + .3); g.fill();
  curve(g, lerp(in0, out, .2), y + h * .62, x, y + h * .95, lerp(in0, out, .85), y + h * .42, "rgba(18,11,22,.55)", .7);
  if (style == "lash") for (const q of [0, .8]) curve(g, out, yo - .2, out + (far ? 1 : -1) * 1.2, yo - 1 - q, out + (far ? 1 : -1) * 1.9, yo - 1.6 - q * 1.6, k, .8);
  if (style == "sleepy") curve(g, x - w, y - h - .9, x, y - h - 1.9, x + w, y - h - .7, "rgba(18,11,22,.5)", .8);
};
const inkBrow = (g, style, c, mood) => {
  if (style == "none") return; const d = mood == "yell" ? 1.1 : mood == "hurt" ? -1.2 : 0, w = { angry: 1.3, flat: 1.1, arched: 1, thick: 2 }[style] || 1.2;
  const [o, m, i] = { angry: [-17, -17.4, -14.6], flat: [-16, -16.6, -15.8], arched: [-15.6, -18.6, -16.2], thick: [-16.4, -17.4, -15] }[style] || [-17, -17.4, -14.6];
  brush(g, -.6, o, 3, m + d * .4, 6.8, i + d, w, c); brush(g, 14.2, o + .2, 11.4, m + .2 + d * .4, 8.8, i + d, w * .92, c);
};
const inkNose = (g, style, skin, my) => {
  const lo = shade2(skin, -.42), hi = shade2(skin, .32), [x, y, w] = { small: [9.6, -6.6, 1.3], straight: [10.4, -6.2, 1.7], broad: [10.6, -6, 2.4], pointed: [12, -6.6, 1.6], hooked: [11.4, -5.4, 1.8] }[style] || [10.4, -6.2, 1.7], b = y + my * .4;
  curve(g, 8.2, -12, style == "hooked" ? 11 : 9, -9.4, x, b - .7, lo, 1); brush(g, 7.4, -11.6, 7.8, -9.4, 8.8, b - 1.2, .8, hi);
  curve(g, x, b - .7, x + .7, b + .5, x - .6, b + .8, ink(skin), 1); curve(g, x - 1, b + .9, x - w * .8, b + 1.3, x - w * 1.4, b + .3, ink(skin), .9);
};
const inkMouth = (g, style, C, my, mood, t) => {
  const y = -2.6 + my * .9, x = 6.6, k = shade2(C.lips, -.62), T1 = "#fff8ec";
  if (mood == "yell" && style != "smirk") { g.beginPath(); g.moveTo(x - 3.2, y - 1.2); g.quadraticCurveTo(x + .4, y - 2.4, x + 4.2, y - 1.4); g.quadraticCurveTo(x + 4.2, y + 1.6, x + .4, y + 2); g.quadraticCurveTo(x - 2.8, y + 1.6, x - 3.2, y - 1.2); g.fillStyle = "#2a0812"; g.fill(); g.save(); g.clip(); g.fillStyle = T1; g.fillRect(x - 4, y - 2.4, 9, 1.7); g.fillRect(x - 3, y + 1, 7, 1.2); g.restore(); g.strokeStyle = k; g.lineWidth = .9; return g.stroke(); }
  if (mood == "hurt") { blob(g, [[x - 2.4, y - .8], [x + 2.6, y - 1.2], [x + 2.8, y + 1.2], [x - 2, y + 1.4]]); g.fillStyle = "#2a0812"; g.fill(); g.save(); g.clip(); g.fillStyle = T1; g.fillRect(x - 3, y - 1.6, 7, 1.5); g.restore(); g.strokeStyle = k; g.lineWidth = .8; return g.stroke(); }
  if (style == "smile") { curve(g, x - 3.4, y - 1, x + .4, y + 1.8, x + 4, y - 1.2, k, 1.2); curve(g, x - 1.2, y + 1.8, x + .6, y + 2.4, x + 2, y + 1.6, shade2(C.lips, -.1), .8); }
  else if (style == "grin") { g.beginPath(); g.moveTo(x - 3.6, y - 1.6); g.quadraticCurveTo(x + .4, y - .4, x + 4.4, y - 1.8); g.quadraticCurveTo(x + 3.2, y + 2, x + .2, y + 1.9); g.quadraticCurveTo(x - 2.8, y + 1.4, x - 3.6, y - 1.6); g.fillStyle = T1; g.fill(); g.strokeStyle = k; g.lineWidth = 1; g.stroke(); for (const q of [-1.4, .4, 2.2]) curve(g, x + q, y - 1, x + q, y, x + q, y + 1.6, "rgba(60,30,40,.4)", .5); }
  else if (style == "frown") curve(g, x - 3, y + 1.2, x + .4, y - 1.5, x + 3.8, y + 1, k, 1.2);
  else if (style == "full") { g.fillStyle = C.lips; blob(g, [[x - 3, y], [x - .4, y - 1.5], [x + 1, y - 1.1], [x + 2, y - 1.4], [x + 3.8, y - .1], [x + 1, y + 1.7]]); g.fill(); curve(g, x - 3.2, y, x + .4, y + .5, x + 3.9, y - .2, k, .9); brush(g, x - .8, y + .9, x + .6, y + 1.2, x + 2, y + .8, .4, shade2(C.lips, .4)); }
  else if (style == "smirk") { curve(g, x - 2.6, y + .4, x + 1.4, y + 1.2, x + 4.4, y - 1.6, k, 1.2); curve(g, x + 4.3, y - 2.2, x + 5, y - 1.4, x + 4.6, y - .6, k, .8); }
  else { curve(g, x - 2.8, y, x + .4, y + .4, x + 3.6, y - .2, k, 1.2); curve(g, x - 1, y + 1.8, x + .6, y + 2.2, x + 1.8, y + 1.7, shade2(C.skin || "#c98a5e", -.3), .8); }
};
// Cheekbone, eye socket and jaw planes
const facePlanes = (g, skin, jx, cy, my) => {
  const lo = shade2(skin, -.3), hi = shade2(skin, .26);
  brush(g, -.4, -13.6, 3, -15.4, 7.2, -12.4, 1.8, lo); brush(g, 8.4, -13, 11, -15.4, 13.6, -13, 1.4, lo);
  g.fillStyle = lo; g.beginPath(); g.moveTo(-5.6, -8); g.quadraticCurveTo(-1, -6.8, 1.6, -3.6); g.quadraticCurveTo(-.4, -2, .4, cy + 1); g.lineTo(-10, 4); g.fill();
  brush(g, 1, -8.4, 4, -8.8, 6.6, -7.6, 1.1, hi); brush(g, 3, -19.4, 7, -20.4, 11.6, -18.6, 1.6, hi); brush(g, 4.4, cy - 1.7, 6, cy - 1.9, jx - .4, cy - 1.6, .7, hi);
};

// Small details that live on a grid (glasses, scars, moustaches, logos) are smoothed up from their maps
const smoothC = new Map();
const scale2 = (a, w, h) => { const o = new Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = a[y * w + x], b = y ? a[(y - 1) * w + x] : ".", d = x ? a[y * w + x - 1] : ".", f = x < w - 1 ? a[y * w + x + 1] : ".", q = y < h - 1 ? a[(y + 1) * w + x] : ".", i = y * 2 * w * 2 + x * 2; o[i] = d == b && b != f && d != q ? d : e; o[i + 1] = b == f && b != d && f != q ? f : e; o[i + w * 2] = d == q && d != b && q != f ? d : e; o[i + w * 2 + 1] = q == f && d != q && b != f ? f : e; } return o; };
const smoothMap = (rows, pal, id) => {
  let c = smoothC.get(id); if (c) return c;
  let w = Math.max(...rows.map((r) => r.length)), h = rows.length, a = rows.flatMap((r) => [...r.padEnd(w, ".")]); for (let i = 0; i < 3; i++) { a = scale2(a, w, h); w *= 2; h *= 2; }
  c = document.createElement("canvas"); c.width = w; c.height = h; const k = c.getContext("2d");
  for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const v = a[y * w + x]; let n = 1; while (x + n < w && a[y * w + x + n] == v) n++; if (v != "." && pal[v]) { k.fillStyle = pal[v]; k.fillRect(x, y, n, 1); } x += n; }
  if (smoothC.size > 260) smoothC.delete(smoothC.keys().next().value); smoothC.set(id, c); return c;
};
// Places a map so one of its cells is z units wide
const stampMap = (g, x, y, rows, pal, z = 1.29) => { if (!rows.length) return; const id = rows.join("|") + Object.values(pal).join(), c = smoothMap(rows, pal, id); g.imageSmoothingEnabled = true; g.drawImage(c, x, y, c.width / 8 * z, c.height / 8 * z); };

// ---------- Print texture ----------
let dotsC = null;
const dots = (g) => dotsC || (dotsC = (() => { const c = document.createElement("canvas"); c.width = c.height = 6; const k = c.getContext("2d"); k.fillStyle = "#1a0830"; for (const [x, y] of [[1.5, 1.5], [4.5, 4.5]]) { k.beginPath(); k.arc(x, y, .95, 0, TAU); k.fill(); } return g.createPattern(c, "repeat"); })());
