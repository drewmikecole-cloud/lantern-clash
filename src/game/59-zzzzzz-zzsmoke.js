// Living smoke: thick, inked billows with curled ends. Worn as gear it circles the fighter for the whole match, and the
// illusionist's tricks are made of the same stuff.
const SMOKEC = "#7fe0a0", SMOKEAT = { both: "Ribbons and ground cloud", swirl: "Ribbons only", ground: "Ground cloud only" };
const smokeOf2 = (c) => { const L = c.look; return L && L.smoke > 0 ? { n: L.smoke, c: (L.col || {}).smoke || SMOKEC, at: L.smokeat || "both" } : null; };
// Puffs [x, y, r] merged into one cloud: ink edge, shaded underside, body, lit top. All hard-edged.
const SMK = new Map(), smokeCols = (c) => { let v = SMK.get(c); if (!v) { if (SMK.size > 40) SMK.clear(); SMK.set(c, v = [shade2(c, -.8), shade2(c, -.3), c, mixHex(c, "#ffffff", .3)]); } return v; };
const billow = (g, P1, c, ink = 1.7) => { const C = smokeCols(c); for (const [k, dx, dy, v, o] of [[1, 0, 0, C[0], ink], [1, 0, 0, C[1], 0], [.92, -.05, -.13, C[2], 0], [.66, -.12, -.36, C[3], 0]]) { g.fillStyle = v; g.beginPath(); for (const [x, y, r] of P1) { const q = r * k + o; if (q < .5 || k == .66 && r < 5) continue; g.moveTo(x + r * dx + q, y + r * dy); g.arc(x + r * dx, y + r * dy, q, 0, TAU); } g.fill(); } };
// The curl drawn inside a puff
const curlIn = (g, x, y, r, a, c, d = 1) => { g.strokeStyle = smokeCols(c)[0]; g.lineWidth = Math.max(1.2, r * .1); g.lineCap = "butt"; g.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, q = r * (.82 - u * .62), b = a + d * u * 5.2; g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.stroke(); };
// A burst: puffs roll outward, then shrink to nothing
const smokePop = (g, x, y, u, c, R1 = 60, seed = 0) => { if (u < 0 || u > 26) return; const k = 1 - (1 - Math.min(1, u / 12)) ** 2, z = u < 6 ? u / 6 : 1 - (u - 6) / 48, P1 = []; for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed, q = R1 * k * (.18 + (i * 37 % 10) / 12); P1.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .86 - u * .8, R1 * .4 * z * (.7 + (i * 53 % 10) / 20)]); } if (u < 7) bloom(g, x, y, R1 * 1.3, c, .8 - u * .1); g.save(); g.globalAlpha *= clamp((26 - u) / 11, 0, 1); billow(g, P1, c); for (let i = 0; i < 11; i += 2) if (P1[i][2] > 6) curlIn(g, P1[i][0], P1[i][1], P1[i][2] * .8, i + u * .08, c, i % 4 ? 1 : -1); g.restore(); };

// Drawn in the fighter's own space, once behind them and once in front. The face always stays clear.
const smokeRing = (g, c, front, f = {}) => {
  const q = smokeOf2(c); if (!q) return; const slim = lite(), s = c.look ? 1.1 * (c.look.tall || 1) : c.s || 1, amt = slim ? Math.min(q.n, 1.1) : q.n, fat = Math.sqrt(amt), t = T, drag = clamp((f.vx || 0) * (f.dir || 1) * 3, -22, 22), P1 = [], curls = []; g.save(); g.scale(s, s);
  if (!front) bloom(g, 0, -52, 84, q.c, .22 + .1 * amt);
  if (q.at != "ground") {
    // Each ribbon is a swept strand: thin at the foot, fat in the middle, drawn out to a curl, with bumps on its outer edge
    // and a thin strand torn loose beside it
    const n = clamp(Math.round(1 + amt * 1.1), 1, 3), N = slim ? 34 : 62;
    for (let r = 0; r < n; r++) {
      const ph = t * .032 * (r % 2 ? .8 : 1) + r * 2.3, way = r % 2 ? -1 : 1, W1 = 8.6 * fat, at = (u, off = 0) => { const a = ph * way + way * u * 5.6, R1 = 47 + r * 6 + Math.sin(u * 5 + r) * 8 + off; return [Math.cos(a) * R1 - drag * u * 1.3, -3 - u * (100 + r * 7) - (r % 2) * 8 + Math.sin(a) * 9 + Math.sin(t * .05 + u * 6 + r) * 4, a]; }, inFrontOf = ([, y, a]) => Math.sin(a) > 0 && y > -80;
      let was = null, was2 = null; const add = (x, y, z, l) => { if (l && Math.hypot(x - l[0], y - l[1]) < z * .5 && Math.abs(z - l[2]) < 1.2) return l; if (l && z > .6) { const m = Math.min(6, Math.ceil(Math.hypot(x - l[0], y - l[1]) / Math.max(1.2, z * .8))); for (let k = 1; k < m; k++) P1.push([lerp(l[0], x, k / m), lerp(l[1], y, k / m), lerp(l[2], z, k / m)]); } P1.push([x, y, z]); return [x, y, z]; };
      for (let i = 0; i <= N; i++) {
        // In front it thins away before it reaches the face, and carries on behind the head
        const u = i / N, p = at(u), near = Math.sin(p[2]) > 0, thin = front ? near ? clamp((p[1] + 86) / 26, 0, 1) : 0 : near && p[1] > -62 ? 0 : 1; if (!thin) { was = was2 = null; continue; }
        const z = W1 * thin * Math.sin(Math.PI * Math.min(1, u * .9 + .05)) ** 1.25 * (.86 + .26 * Math.sin(u * 11 + r * 2 - t * .06)); if (z < .7) { was = null; continue; } was = add(p[0], p[1], z, was);
        if (i % (slim ? 5 : 7) == 3 && z > 3.4) { const k = i % 2 ? 1 : -1; P1.push([p[0] + Math.cos(p[2]) * z * .3, p[1] - k * z * .5, z * (.72 + .12 * Math.sin(i + t * .08))]); }
        const loose = (Math.sin(u * 13 + r * 3 + t * .04) - .1) * thin; if (u > .16 && u < .84 && loose > .1) { const p2 = at(u, 14 * fat); was2 = add(p2[0], p2[1] - 10 * fat, 2.3 * fat * loose, was2); } else was2 = null;
      }
      // Ink streaks that follow the flow
      for (const [a, b] of [[.2, .34], [.44, .62], [.7, .8]]) { const L2 = []; for (let i = 0; i <= 8; i++) { const p = at(lerp(a, b, i / 8)); if (inFrontOf(p) == front) L2.push(p[0], p[1] + W1 * .18); } if (L2.length > 6) curls.push(L2); }
      const e = at(1); if (inFrontOf(e) == front) for (let i = 0; i < 16; i++) { const u = i / 15, b = e[2] + way * (1.57 + u * 5), q2 = 9.5 * fat * (1 - u * .72), cx = e[0] - Math.cos(e[2] + way * 1.57) * 9.5 * fat, cy = e[1] - Math.sin(e[2] + way * 1.57) * 9.5 * fat; P1.push([cx + Math.cos(b) * q2, cy + Math.sin(b) * q2, (2.7 - u * 1.1) * fat]); }
    }
  }
  if (q.at != "swirl") { const n = Math.round((slim ? 5 : 7) + amt * 2), wide = 44 + amt * 16; for (let i = 0; i < n; i++) { const v = (i / (n - 1) - .5) * 2, r = (front ? 7.5 : 11.5) * fat * (1.12 - Math.abs(v) * .45 + .2 * Math.sin(t * .045 + i * 2.1)); P1.push([v * wide + Math.sin(t * .03 + i * 1.7) * 5 - drag * .5, (front ? 1 : -5) - r * (front ? .34 : .75) - (front ? 0 : Math.sin(t * .04 + i) * 3), r]); } }
  // Loose wisps let go and rise
  if (!front && !slim) for (let i = 0; i < 2 + amt * 2; i++) { const k = (t * .007 + i * .37) % 1; P1.push([Math.sin(i * 4.7 + k * 3) * (44 + i * 5) - drag * k * 2, -30 - k * 110, 5.4 * fat * Math.sin(Math.PI * k)]); }
  billow(g, P1, q.c, 1.5); for (const L2 of curls) { g.strokeStyle = smokeCols(q.c)[1]; g.lineWidth = 1.5; g.lineCap = "butt"; g.beginPath(); for (let i = 0; i < L2.length; i += 2) g.lineTo(L2[i], L2[i + 1]); g.stroke(); } if (q.at != "swirl") for (let i = P1.length - 1, k = 0; i >= 0 && k < 5; i--) if (P1[i][2] > 6.5 && P1[i][1] > -22) { curlIn(g, P1[i][0], P1[i][1], P1[i][2] * .82, t * .02 + i * 1.3, q.c, i % 2 ? 1 : -1); k++; }
  g.restore();
};
