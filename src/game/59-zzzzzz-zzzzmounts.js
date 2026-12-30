const MOUNTS = {
  none: ["On foot", "Fight without a mount.", 0, 1, "", ""],
  glider: ["Razorwing Glider", "Jump and hold Up to fly. Steer in the air and use your weapons while riding.", 23, 1, "#6b70ae", "#70fbdb"],
  horse: ["Wraith Horse", "Ride a spectral horse at a quick gallop. Jump and attack from the saddle.", 31, 1.08, "#595674", "#9df3ee"],
  bike: ["Ember Cycle", "Ride a fast motorcycle with glowing wheels. Jump and attack from the seat.", 6, 1.14, "#853b4c", "#ff973e"]
};
const mountOf = (c) => {
  const k = c?.custom?.mount;
  return k && k != "none" && Object.hasOwn(MOUNTS, k) ? k : "";
};
const mountPalette = (d, k) => [d.pcol?.mountBody || MOUNTS[k][4], d.pcol?.mountLight || MOUNTS[k][5]];
const mountPose = (q, kind) => {
  if (!kind) return q;
  if (kind == "glider") return [...q.slice(0, 5), .24, -.16, -.29, .14];
  if (kind == "horse") return [...q.slice(0, 5), .82, -.30, .54, -.45];
  return [...q.slice(0, 5), 1.04, -.44, .78, -.55];
};

const drawGlider = (g, c, light, t, speed) => {
  const sway = Math.sin(t * .12) * 1.5;
  g.translate(0, -22 + sway);
  bloom(g, -33, 9, 34, light, .52);
  for (let i = 0; i < (speed > .04 ? 5 : 3); i++) {
    const len = 16 + i * 8 + (t * 2 + i * 11) % 12;
    line(g, [-32 - i * 4, 7 + i * 1.5, -len - 39, 13 + i * 1.8], i % 2 ? light : shade2(light, -.4), 2 + i * .15);
  }
  // The far swept wing sits above the center deck; the near wing angles down in perspective.
  pg(g, [-16, -2, -47, -31, -15, -24, 12, -12, 66, -10, 49, 0], shade2(c, -.3), 1.65);
  pg(g, [-21, 3, 25, -9, 79, -8, 49, 9, 16, 14, -24, 10, -56, 19, -41, 1], c, 2);
  pg(g, [-11, 7, 15, 6, 41, 12, 20, 16, -30, 24, -45, 25, -30, 11], shade2(c, -.27), 1.4);
  line(g, [-42, -25, -16, -21, 14, -10, 57, -9], shade2(c, .47), 2);
  line(g, [-29, 5, 19, 0, 58, -5], light, 2.4);
  line(g, [-34, 19, -1, 15, 20, 11], light, 2);
  pg(g, [-25, -7, 22, -7, 31, -3, 14, 2, -20, 2], shade2(c, .33), 1.3);
  for (const x of [-15, 6, 26]) dot(g, x, 5 - x * .08, 2.8, light);
};
const drawWraithHorse = (g, c, light, t, speed, air) => {
  const trot = t * (.09 + speed * .025), moving = speed > .035, belly = -55;
  for (const [i, base] of [-40, 34, -28, 48].entries()) {
    const far = i < 2, kick = air ? (i % 2 ? 14 : -12) : moving ? Math.sin(trot + i * Math.PI * .86) * 19 : i % 2 ? 4 : -4;
    const foot = [base + kick, air ? -13 : -3 - (moving ? Math.max(0, Math.cos(trot + i * Math.PI * .86)) * 14 : 0)];
    const knee = [base + kick * .26 + (base < 0 ? -4 : 8), -31 - (air ? 7 : 0)];
    const h = shade2(c, far ? -.36 : -.08);
    tube(g, base, belly, far ? 7 : 9, ...knee, 6, h, 1.4);
    tube(g, ...knee, 6, ...foot, 4.4, h, 1.4);
    pg(g, [foot[0] - 5, foot[1] - 4, foot[0] + 4, foot[1] - 4, foot[0] + 8, foot[1] + 2, foot[0] - 6, foot[1] + 2], "#231f32", 1);
    if (!far) bloom(g, ...foot, 13, light, .44);
  }
  const tail = Math.sin(trot) * (moving ? 7 : 3);
  pg(g, [-49, -67, -64, -74, -72, -62 + tail, -83, -32 + tail, -72, -44 + tail, -58, -55], shade2(c, -.45), 1.7);
  pg(g, [-54, -63, -44, -78, -15, -81, 22, -77, 43, -86, 55, -73, 50, -52, 31, -45, -28, -44, -49, -51], c, 1.8);
  pg(g, [34, -58, 41, -89, 50, -112, 58, -115, 66, -95, 77, -86, 76, -75, 62, -73, 52, -91, 49, -61], c, 1.6);
  pg(g, [50, -107, 49, -121, 56, -115, 62, -124, 64, -105], c, 1.45);
  pg(g, [46, -104, 34, -91, 33, -77, 44, -87, 47, -69, 54, -91, 53, -108], shade2(c, -.48), 1.3);
  line(g, [57, -102, 63, -92, 71, -87], shade2(c, .6), 2.4);
  line(g, [67, -89, 63, -84, 55, -88, 25, -70], shade2(light, -.25), 1.5);
  dot(g, 61, -98, 3.2, light); bloom(g, 61, -98, 16, light, .58);
  pg(g, [-30, -77, -22, -81, 18, -81, 27, -75, 17, -59, -23, -61], "#2c273c", 1.5);
  line(g, [-26, -76, 19, -76, 21, -71], light, 2);
};
const drawEmberCycle = (g, c, light, t, speed) => {
  const spin = t * (.045 + speed * .076);
  for (const x of [-46, 50]) {
    bloom(g, x, -17, 31, light, .5);
    ringAt(g, x, -17, 17, 17, "#211929", 8);
    ringAt(g, x, -17, 14, 14, shade2(light, -.26), 3.4);
    ringAt(g, x, -17, 10.5, 10.5, light, 1.7);
    for (let i = 0; i < 4; i++) {
      const angle = spin + i * TAU / 4;
      line(g, [x + Math.cos(angle) * 3, -17 + Math.sin(angle) * 3, x + Math.cos(angle) * 9, -17 + Math.sin(angle) * 9], light, 1.3);
    }
    dot(g, x, -17, 3.2, "#d5c6dc");
  }
  line(g, [-46, -17, -19, -42, 23, -38, 50, -17], "#302738", 8);
  pg(g, [-59, -38, -34, -45, -9, -46, 13, -55, 37, -46, 53, -32, 39, -30, 27, -37, 4, -23, -28, -25, -37, -34], c, 2);
  pg(g, [-34, -44, -22, -49, 3, -48, 8, -43, -23, -41], "#2a2338", 1.4);
  line(g, [50, -17, 32, -50, 23, -57, 14, -55], "#b4a9c7", 3.5);
  line(g, [-38, -30, -8, -32, 4, -37, 28, -41], light, 2.4);
  pg(g, [40, -41, 49, -39, 52, -34, 45, -35], light, 1);
  const trail = 18 + Math.min(29, speed * 4);
  for (let i = 0; i < 3; i++) {
    const phase = (t * .08 + i / 3) % 1;
    line(g, [-38 - phase * trail, -27 + i * 2, -52 - phase * trail, -24 + i * 4], i ? shade2(light, -.31) : light, 2 + phase);
  }
};
const drawMount = (g, c, t, f) => {
  const kind = mountOf(c);
  if (!kind) return;
  const [body, light] = mountPalette(c.custom, kind), speed = Math.abs(f.vx || 0);
  g.save();
  if (kind == "glider") drawGlider(g, body, light, t, speed);
  else if (kind == "horse") drawWraithHorse(g, body, light, t, speed, f.air);
  else drawEmberCycle(g, body, light, t, speed);
  g.restore();
};
