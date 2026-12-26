// The other animals, built from the same muscled limbs and coats as the fighters.
const coatOf = (g, pts, c, n, box, dy = 9) => {
  const lo = shade2(c, -.38); blob(g, pts); g.fillStyle = lo; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.4; g.stroke(); g.save(); g.clip(); g.translate(-3, -dy); blob(g, pts); g.fillStyle = c; g.fill(); g.translate(-2, -dy * 2.2); blob(g, pts); g.fillStyle = shade2(c, .2); g.fill(); g.restore();
  g.save(); blob(g, pts); g.clip(); for (let i = 0; i < n; i++) { const x = box[0] + (i * .618 % 1) * box[2], y = box[1] + (i * .377 % 1) * box[3]; brush(g, x + 5, y - 1, x, y + 1, x - 6, y + 5, 1.5, i % 3 == 0 ? shade2(c, .34) : shade2(c, -.3)); } g.restore();
};
const slitEye = (g, x, y, c) => { brush(g, x - 4, y - 2, x + 1, y - 4, x + 6, y + 1, 2.4, "#150d14"); g.fillStyle = c; g.beginPath(); g.ellipse(x + 1.4, y + .6, 2.8, 1.9, .3, 0, TAU); g.fill(); g.fillStyle = "#150d14"; g.fillRect(x + 1.4, y - 1, 1.2, 3); bloom(g, x + 1, y, 8, c, .5); };
const legFour = (g, x, s, col, o, hind, air) => {
  const sx = air ? (hind ? -30 : 34) : s * o.st, fx2 = x + sx, fy = air ? -18 : -Math.max(0, s) * 9, kx = x + sx * .45 + (hind ? 8 : -3), ky = -o.h * .52, mx = lerp(kx, fx2, .5) + (hind ? -7 : 1), my = lerp(ky, fy, .56), r = o.r;
  flesh2(g, ["thigh", x, -o.h + 6, r * (hind ? 1.5 : 1.2), kx, ky, r * .84, col, 1.2], ["fore", kx, ky, r * .84, mx, my, r * .56, col, .9], ["fore", mx, my, r * .56, fx2, fy - 5, r * .54, col, .6]);
  if (o.hoof) pg(g, [fx2 - r * .7, fy - 8, fx2 + r * .7, fy - 8, fx2 + r * 1.1, fy, fx2 - r * .8, fy], "#2a2028", 1.5); else { blob(g, [[fx2 - r * .7, fy - 8], [fx2 + r * .7, fy - 8], [fx2 + r * 1.5, fy - 3], [fx2 + r * 1.3, fy], [fx2 - r * .7, fy]]); g.fillStyle = col; g.fill(); g.strokeStyle = ink(col); g.lineWidth = 1.4; g.stroke(); }
};
Object.assign(MOREBEASTS, {
  panther: (g, c, t, q) => {
    const o = { h: 46, r: 8.4, st: 24 }, step = q.run ? Math.sin(t * .34) : 0, lo = shade2(c, -.42), hi = shade2(c, .4), w = Math.sin(t * .13) * 7;
    legFour(g, -30, -step, lo, o, true, q.air); legFour(g, 28, step, lo, o, false, q.air);
    taper(g, [[-42, -52], [-60, -44], [-76, -48 + w], [-86, -64 + w], [-82, -82 + w], [-72, -88 + w]], (u) => 5.4 - u * 2, c);
    coatOf(g, [[-46, -48], [-40, -64], [-20, -64], [6, -59], [30, -70], [44, -64], [46, -48], [36, -34], [14, -34], [-6, -42], [-26, -40], [-42, -36]], c, 20, [-46, -66, 92, 34], 7);
    legFour(g, -22, step, c, o, true, q.air); legFour(g, 38, -step, c, o, false, q.air);
    for (const [x, y, r1] of [[-24, -52, 14], [36, -54, 12]]) { blob(g, [[x - r1, y], [x - r1 * .5, y - r1 * .9], [x + r1 * .6, y - r1 * .8], [x + r1, y], [x, y + r1 * .7]]); g.fillStyle = c; g.fill(); brush(g, x - r1 * .6, y - 3, x - 2, y - r1 * .8, x + r1 * .5, y - r1 * .6, 2.6, hi); }
    const y = q.atk ? -62 : -70, x = 52; for (const [a, k] of [[-9, lo], [3, c]]) pg(g, [x + a - 5, y - 10, x + a - 4, y - 22, x + a + 7, y - 13], k, 1.5);
    blob(g, [[x - 18, y + 8], [x - 14, y - 9], [x + 2, y - 15], [x + 15, y - 8], [x + 27, y], [x + 27, y + 7], [x + 14, y + 11], [x - 4, y + 16]]); g.fillStyle = shade2(c, -.3); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2; g.stroke(); blob(g, [[x - 16, y + 3], [x - 12, y - 9], [x + 2, y - 14], [x + 13, y - 7], [x + 22, y - 1], [x + 8, y + 4]]); g.fillStyle = c; g.fill(); brush(g, x - 8, y - 9, x + 2, y - 12, x + 11, y - 7, 2, hi);
    if (q.atk) { pg(g, [x + 10, y + 6, x + 27, y + 5, x + 22, y + 17, x + 8, y + 15], "#5a0f1c", 1.6); for (const [a, b] of [[14, 11], [24, 11]]) pg(g, [x + a - 2, y + 5, x + a + 2, y + 5, x + a, y + b], "#fff8ec", .8); }
    pg(g, [x + 23, y - 2, x + 29, y - 1, x + 26, y + 4], "#1a1018", 1); slitEye(g, x + 7, y - 4, "#5affa0"); for (const k of [0, 3]) line(g, [x + 20, y + 5 + k, x + 34, y + 3 + k * 2], hi, .8);
  },
  bull: (g, c, t, q) => {
    const o = { h: 58, r: 11, st: 20, hoof: 1 }, step = q.run ? Math.sin(t * .34) : 0, lo = shade2(c, -.42), hi = shade2(c, .34), w = Math.sin(t * .13) * 5;
    legFour(g, -34, -step, lo, o, true, q.air); legFour(g, 26, step, lo, o, false, q.air);
    curve(g, -52, -78, -70, -70 + w, -66, -38 + w, ink(c), 5); curve(g, -52, -78, -70, -70 + w, -66, -38 + w, c, 3); lock(g, -66, -42 + w, -68, -22 + w, 5, "#2a1a1c", 2);
    coatOf(g, [[-56, -60], [-52, -82], [-30, -86], [-6, -86], [16, -106], [40, -104], [54, -82], [50, -54], [32, -38], [4, -38], [-22, -44], [-48, -44]], c, 34, [-56, -106, 110, 66], 11);
    legFour(g, -24, step, c, o, true, q.air); legFour(g, 38, -step, c, o, false, q.air);
    for (const [x, y, r1] of [[-28, -66, 19], [32, -74, 21]]) { blob(g, [[x - r1, y], [x - r1 * .5, y - r1 * .9], [x + r1 * .6, y - r1 * .8], [x + r1, y], [x, y + r1 * .8]]); g.fillStyle = c; g.fill(); brush(g, x - r1 * .6, y - 3, x - 2, y - r1 * .8, x + r1 * .5, y - r1 * .6, 3.4, hi); curve(g, x - r1 * .8, y + 4, x, y + r1 * .7, x + r1 * .8, y + 2, shade2(c, -.5), 1.6); }
    const x = 58, y = q.atk || q.run ? -62 : -76; for (let i = 0; i < 5; i++) lock(g, 30 + i * 5, -104 + i * 3, 26 + i * 6, -90 + i * 5, 4.4, "#2a1a1c", 2);
    lock(g, x - 6, y - 12, x + 6, y - 40, 5, "#c8b890", -9); blob(g, [[x - 16, y - 2], [x - 10, y - 17], [x + 8, y - 16], [x + 18, y - 3], [x + 26, y + 10], [x + 20, y + 19], [x + 6, y + 18], [x - 8, y + 12]]); g.fillStyle = shade2(c, -.3); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.2; g.stroke(); blob(g, [[x - 14, y - 5], [x - 9, y - 16], [x + 7, y - 15], [x + 15, y - 3], [x + 18, y + 6], [x, y + 6]]); g.fillStyle = c; g.fill();
    blob(g, [[x + 11, y + 6], [x + 24, y + 6], [x + 29, y + 13], [x + 21, y + 20], [x + 10, y + 18]]); g.fillStyle = "#d8b0a0"; g.fill(); g.strokeStyle = ink("#d8b0a0"); g.lineWidth = 1.5; g.stroke(); g.fillStyle = "#1a1018"; g.beginPath(); g.ellipse(x + 23, y + 11, 2.2, 1.7, 0, 0, TAU); g.fill(); ringAt(g, x + 25, y + 19, 4.4, 4.4, "#1a1018", 3.6); ringAt(g, x + 25, y + 19, 4.4, 4.4, "#ffd23a", 2);
    lock(g, x + 2, y - 14, x + 24, y - 38, 6, "#efe2c0", 10); pg(g, [x - 12, y - 8, x - 26, y - 4, x - 14, y + 1], c, 1.5); slitEye(g, x + 6, y - 4, "#ff4a2a"); if (q.atk || q.run) puff(g, "#e8e0d8", [[x + 34, y + 12, 5], [x + 41, y + 9, 3.4]]);
  },
  gorilla: (g, c, t, q) => {
    const lo = shade2(c, -.42), hi = shade2(c, .34), skin = "#8a7468", b = q.run ? Math.sin(t * .34) : 0, up = q.atk;
    const arm = (x, y, ex, ey, hx, hy, col) => { flesh2(g, ["upper", x, y, 15, ex, ey, 11.5, col, 1.4], ["fore", ex, ey, 12.6, hx, hy, 9.6, col, 1.4]); g.save(); g.translate(hx, hy); g.rotate(-Math.atan2(hx - ex, hy - ey)); g.translate(0, 5); fistOf(g, 10.6, col == lo ? shade2(skin, -.4) : skin, 0); g.restore(); for (let i = 0; i < 5; i++) lock(g, lerp(ex, hx, i * .17), lerp(ey, hy, i * .17), lerp(ex, hx, i * .17) - 11, lerp(ey, hy, i * .17) + 9, 3.4, col, 1); };
    const leg = (x, s, col) => { flesh2(g, ["thigh", x, -46, 15, x + 9 + s * 8, -25, 12, col, 1.2], ["calf", x + 9 + s * 8, -25, 11.6, x - 2 + s * 14, -7, 8.6, col, 1]); g.save(); g.translate(x - 2 + s * 14, -5); FEET2.bare(g, null, col == lo ? shade2(skin, -.4) : skin, 1.15); g.restore(); };
    leg(-22, b, lo); up ? arm(30, -96, 56, -122, 40, -150, lo) : arm(34, -84, 52, -50, 50 - b * 14, -14, lo);
    coatOf(g, [[-38, -44], [-42, -74], [-24, -102], [6, -114], [34, -106], [46, -84], [42, -58], [22, -38], [-6, -32], [-28, -34]], c, 40, [-42, -114, 88, 80], 12);
    blob(g, [[16, -100], [36, -98], [44, -80], [38, -62], [20, -64], [12, -82]]); g.fillStyle = skin; g.fill(); g.strokeStyle = shade2(skin, -.6); g.lineWidth = 1.5; g.stroke(); curve(g, 15, -80, 26, -72, 42, -80, shade2(skin, -.55), 1.8); curve(g, 28, -98, 27, -84, 28, -76, shade2(skin, -.55), 1.6); brush(g, 18, -94, 22, -97, 27, -90, 2.4, shade2(skin, .35)); brush(g, 31, -94, 35, -96, 39, -88, 2, shade2(skin, .35));
    leg(-10, -b, c);
    const x = 32, y = up ? -120 : -112; blob(g, [[x - 17, y + 10], [x - 18, y - 10], [x - 8, y - 25], [x + 6, y - 24], [x + 17, y - 10], [x + 19, y + 6], [x + 10, y + 16], [x - 8, y + 17]]); g.fillStyle = lo; g.fill(); g.strokeStyle = ink(c); g.lineWidth = 2.2; g.stroke(); blob(g, [[x - 16, y + 4], [x - 16, y - 10], [x - 7, y - 24], [x + 4, y - 23], [x + 10, y - 12], [x - 4, y - 6]]); g.fillStyle = c; g.fill(); brush(g, x - 13, y - 8, x - 9, y - 20, x, y - 21, 2.4, hi);
    blob(g, [[x - 2, y - 9], [x + 16, y - 10], [x + 22, y + 2], [x + 20, y + 12], [x + 8, y + 15], [x - 2, y + 9]]); g.fillStyle = skin; g.fill(); g.strokeStyle = shade2(skin, -.6); g.lineWidth = 1.4; g.stroke(); blob(g, [[x - 5, y - 11], [x + 6, y - 14], [x + 20, y - 11], [x + 19, y - 6], [x + 6, y - 7], [x - 4, y - 6]]); g.fillStyle = shade2(c, -.2); g.fill(); for (const e of [2, 13]) slitEye(g, x + e, y - 3.4, "#ffb02a"); g.fillStyle = "#1a1018"; g.fillRect(x + 11, y + 2, 2.4, 1.8); g.fillRect(x + 15.4, y + 2, 2.4, 1.8);
    if (up) { blob(g, [[x + 2, y + 6], [x + 19, y + 6], [x + 17, y + 14], [x + 5, y + 14]]); g.fillStyle = "#5a0f1c"; g.fill(); for (const e of [5, 15]) pg(g, [x + e - 2, y + 6, x + e + 2, y + 6, x + e, y + 12], "#fff8ec", .8); } else curve(g, x + 4, y + 9, x + 12, y + 7, x + 20, y + 9, "#3a1a20", 1.6);
    up ? arm(-4, -98, 14, -132, 2, -160, c) : arm(-2, -90, 14, -56, 10 + b * 14, -16, c);
  },
  hawk: (g, c, t, q) => {
    const y = q.air ? -66 + Math.sin(t * .12) * 2 : -40, flap = q.atk ? -.62 : q.air ? Math.sin(t * .24) : .95, lo = shade2(c, -.36), cream = mixHex(c, "#fff4dc", .74);
    // A wing: a bent arm carrying long fingers of feathers, two shorter rows over their roots
    const wing = (col, dx) => { g.save(); g.translate(dx, y - 8); const lift = -flap * 1.05 - .1, a1 = [Math.cos(Math.PI + lift * .9) * 34, Math.sin(Math.PI + lift * .9) * -34 * -1], el = [a1[0], -flap * 30 - 8], tip = [el[0] - 46, el[1] - flap * 26 + 2]; const arm = (u) => u < .5 ? [lerp(0, el[0], u * 2), lerp(0, el[1], u * 2)] : [lerp(el[0], tip[0], u * 2 - 1), lerp(el[1], tip[1], u * 2 - 1)];
      for (const [n, l0, l1, wd, v] of [[10, 26, 50, 5, 0], [8, 18, 26, 4.8, .14], [7, 10, 14, 4.4, .3]]) for (let i = 0; i < n; i++) { const u = .04 + i / (n - 1) * .96, [x, yy] = arm(u), a = lerp(1.7, 2.9, u) + flap * .25, l = lerp(l0, l1, u), ex = x + Math.cos(a) * l, ey = yy + Math.sin(a) * l; lock(g, x, yy, ex, ey, wd, v ? shade2(col, v) : i % 2 ? col : shade2(col, -.16), 3); }
      curve(g, 4, 3, el[0] * .5, el[1] * .7 - 4, ...el, ink(col), 10); curve(g, ...el, (el[0] + tip[0]) / 2, el[1] - 4, ...tip, ink(col), 8); curve(g, 4, 3, el[0] * .5, el[1] * .7 - 4, ...el, shade2(col, .3), 7); curve(g, ...el, (el[0] + tip[0]) / 2, el[1] - 4, ...tip, shade2(col, .3), 5); g.restore(); };
    wing(lo, 22); for (let i = 0; i < 5; i++) lock(g, -18, y + 4, -58 + i * 3, y + 2 + i * 5, 5, i % 2 ? lo : c, 2);
    for (const x of [0, 13]) { const d = q.atk ? 17 : 0, f0 = y + (q.air ? 32 : 40); flesh2(g, ["thigh", x, y + 8, 6.4, x + d * .5, y + 20, 4, c, .8]); line(g, [x + d * .5, y + 20, x + d, f0 - 5], "#1a1018", 5); line(g, [x + d * .5, y + 20, x + d, f0 - 5], "#f0b02a", 2.8); for (const s of [-6, 2, 9]) { curve(g, x + d, f0 - 5, x + d + s * .8, f0 - 6, x + d + s, f0, "#1a1018", 4); curve(g, x + d, f0 - 5, x + d + s * .8, f0 - 6, x + d + s, f0, "#f0b02a", 2.2); } }
    coatOf(g, [[-26, y + 2], [-14, y - 12], [10, y - 20], [28, y - 20], [36, y - 6], [26, y + 10], [4, y + 17], [-16, y + 12]], c, 12, [-26, y - 20, 60, 34], 5); blob(g, [[8, y - 6], [30, y - 10], [28, y + 6], [6, y + 14], [-4, y + 8]]); g.fillStyle = cream; g.fill(); for (let i = 0; i < 9; i++) curve(g, 2 + i * 7 % 24, y - 4 + (i * 5 % 14), 4 + i * 7 % 24, y - 1 + (i * 5 % 14), 7 + i * 7 % 24, y - 4 + (i * 5 % 14), shade2(c, -.1), 1.3);
    blob(g, [[20, y - 12], [22, y - 28], [34, y - 37], [47, y - 32], [51, y - 22], [44, y - 12], [32, y - 6]]); g.fillStyle = shade2(cream, -.3); g.fill(); g.strokeStyle = ink(c); g.lineWidth = 1.9; g.stroke(); blob(g, [[21, y - 15], [23, y - 28], [34, y - 36], [45, y - 31], [47, y - 24], [34, y - 14]]); g.fillStyle = cream; g.fill(); for (let i = 0; i < 4; i++) lock(g, 23, y - 26 + i * 5, 14, y - 25 + i * 6, 2.6, cream, 1);
    blob(g, [[46, y - 30], [56, y - 29], [65, y - 20], [63, y - 12], [57, y - 19], [48, y - 19]]); g.fillStyle = "#f0b02a"; g.fill(); g.strokeStyle = "#4a2a08"; g.lineWidth = 1.5; g.stroke(); brush(g, 49, y - 27, 56, y - 27, 61, y - 21, 1.4, "#ffe89a"); slitEye(g, 39, y - 25, "#ffd83a");
    wing(c, 4);
  }
});
