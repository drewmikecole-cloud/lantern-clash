const MOUNTS = {
  none: ["On foot", "Fight without a mount.", 0, 1, "", ""],
  glider: ["Razorwing Glider", "Jump and hold Up to fly. Steer in the air and use your weapons while riding.", 23, 1, "#6b70ae", "#70fbdb"],
  horse: ["Wraith Horse", "Ride a spectral horse at a quick gallop. Jump and attack from the saddle.", 31, 1.08, "#595674", "#9df3ee"],
  bike: ["Ember Cycle", "Ride a low-slung cruiser with flaming tires. Jump and attack from the saddle.", 15, 1.14, "#6f263c", "#ff7828"]
};
const mountOf = (c) => {
  const k = c?.custom?.mount;
  return k && k != "none" && Object.hasOwn(MOUNTS, k) ? k : "";
};
const mountPalette = (d, k) => [d.pcol?.mountBody || MOUNTS[k][4], d.pcol?.mountLight || MOUNTS[k][5]];
const CYCLE_GRIPS = [[33, -96], [49, -101]];
const mountPose = (q, kind, fighter, riding) => {
  if (!kind) return q;
  if (kind == "glider") return [...q.slice(0, 5), .24, -.16, -.29, .14];
  if (kind == "horse") return [...q.slice(0, 5), .82, -.30, .54, -.45];
  const pose = [...q.slice(0, 5), 1.17, -.46, .92, -.52];
  if (!riding || !fighter.look) return pose;
  pose[0] = .18 + clamp(riding.vx * riding.dir / 40, -.14, .18);
  const joints = jointsOf(fighter, pose), length = ARML * (fighter.look.armlen || 1) * joints.s;
  for (const [i, [x, y]] of CYCLE_GRIPS.entries()) {
    const [sx, sy] = i ? joints.far : joints.near;
    const aim = Math.atan2(x - sx, y - sy);
    const bend = Math.acos(clamp((Math.hypot(x - sx, y - sy) - 3) / (2 * length), .06, .98));
    pose[1 + i * 2] = aim - bend;
    pose[2 + i * 2] = aim + bend;
  }
  return pose;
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
const cycleWheel = (g, x, radius, colors, spin, rush, t, air) => {
  const y = -radius, [dusk, hot, core, white] = colors;
  bloom(g, x, y, radius * 2.2, hot, .62);
  // Each flame has a steady root on the tire and flickers outward from the tread.
  for (let i = 0; i < 8; i++) {
    const a = Math.PI + i * Math.PI / 7, sx = Math.cos(a), sy = Math.sin(a);
    const height = (12 + rush * 13 + (i % 3) * 5) * (.77 + .23 * Math.sin(t * .42 + i * 2.8));
    g.save();
    g.translate(x + sx * (radius - 2), y + sy * (radius - 2));
    g.rotate((a + Math.PI / 2) * .56);
    pg(g, [-7, 3, -9, -height * .32, -4, -height * .47, -6 - rush * 9, -height,
      3, -height * .66, 8, -height * .42, 7, 2], dusk, 0);
    pg(g, [-5, 3, -6, -height * .3, -2, -height * .43, -4 - rush * 7, -height * .84,
      3, -height * .59, 6, -height * .31, 5, 2], hot, 0);
    pg(g, [-3, 1, -2, -height * .25, -3 - rush * 4, -height * .57, 3, -height * .29, 3, 1], core, 0);
    g.restore();
  }
  ringAt(g, x, y, radius - 2, radius - 2, "#221b28", 7.5);
  ringAt(g, x, y, radius - 5, radius - 5, "#655970", 2);
  ringAt(g, x, y, radius - 8, radius - 8, core, 1.6);
  for (let i = 0; i < 6; i++) {
    const a = spin + i * TAU / 6, sx = Math.cos(a), sy = Math.sin(a);
    line(g, [x + sx * 3, y + sy * 3, x + sx * (radius - 7), y + sy * (radius - 7)], i % 2 ? "#b7aebf" : "#737084", 1.65);
    dot(g, x + sx * (radius - 2), y + sy * (radius - 2), 1.4, hot);
  }
  ringAt(g, x, y, 4.8, 4.8, "#bcb8c6", 2.8);
  dot(g, x, y, 2.5, white);
  const drift = .08 + rush * .10;
  for (let i = 0; i < 5; i++) {
    const u = (t * drift + i / 5) % 1, px = x - radius * .4 - u * (25 + rush * 49);
    const py = y + radius * .42 - u * (air ? 30 : 16) + (i % 3) * 3;
    line(g, [px, py, px - (3 + rush * 6) * (1 - u), py + u * 4], i % 2 ? core : hot, 1 + (1 - u) * 1.4);
  }
};
const drawEmberCycle = (g, c, light, t, f) => {
  const rush = clamp(Math.abs(f.vx || 0) / 6, 0, 1), chrome = "#b4a9c5", skin = shade2(c, .5);
  const spin = f.cycleSpin ?? t * .12 * rush;
  const pitch = f.air ? clamp((f.vy || 0) * .011, -.16, .14) : 0;
  const rumble = Math.sin(t * 1.05) * (rush ? 1.3 : .65);
  if (!f.air) {
    g.save();
    g.globalAlpha *= .38;
    ringAt(g, -59 - rush * 12, 1, 24 + rush * 20, 3, light, 4);
    ringAt(g, 65, 1, 17, 2, light, 3);
    g.restore();
  }
  g.rotate(pitch);
  const colors = fireSet(light);
  cycleWheel(g, -59, 23, colors, spin, rush, t, f.air);
  cycleWheel(g, 67, 20, colors, spin * 1.13, rush * .83, t + 6, f.air);
  g.translate(0, rumble);
  // Low frame, swept tank, V-twin and paired pipes.
  line(g, [-59, -23, -34, -48, 15, -65, 40, -51, 25, -24, -19, -19, -44, -39], "#282131", 10);
  line(g, [-59, -23, -32, -42, 14, -52, 40, -49], "#62516b", 4.4);
  pg(g, [-82, -32, -74, -47, -60, -53, -45, -51, -34, -43, -41, -39, -52, -46, -67, -47, -75, -38], c, 1.8);
  line(g, [-76, -39, -67, -48, -58, -49, -46, -46], skin, 2);
  pg(g, [-35, -58, -26, -67, -8, -67, 5, -63, 12, -56, -7, -55, -25, -58], "#2b2030", 1.65);
  line(g, [-27, -62, -13, -64, 3, -61], "#82708a", 1.6);
  pg(g, [8, -60, 19, -70, 34, -70, 46, -64, 43, -55, 24, -48, 12, -49], c, 2);
  line(g, [17, -62, 25, -66, 38, -65], skin, 2.9);
  line(g, [17, -55, 33, -59, 40, -60], light, 1.7);
  for (const [x, y, dir] of [[-3, -40, -1], [16, -42, 1]]) {
    g.save();
    g.translate(x, y);
    g.rotate(dir * .43);
    pg(g, [-8, -11, 7, -11, 9, 6, 4, 11, -6, 10, -9, 2], "#5a5065", 1.65);
    for (const y0 of [-7, -2, 3, 8]) line(g, [-8, y0, 8, y0], chrome, 2);
    g.restore();
  }
  line(g, [11, -28, 2, -19, -26, -17, -63, -15, -78, -17], "#4a3e56", 9);
  line(g, [10, -29, 1, -22, -32, -20, -74, -20], chrome, 4.2);
  line(g, [16, -25, 8, -14, -31, -12, -62, -11], chrome, 4.2);
  line(g, [26, -23, 37, -21], "#242035", 5);
  line(g, [67, -20, 50, -55, 40, -60], "#51445f", 8);
  line(g, [65, -20, 48, -55, 40, -61], chrome, 3.5);
  pg(g, [44, -65, 58, -63, 61, -57, 54, -53, 46, -54], "#332736", 1.4);
  pg(g, [56, -62, 61, -59, 59, -55, 55, -55], "#fff0bc", 0);
  bloom(g, 58, -58, 19, light, .58);
  for (const [i, [x, y]] of CYCLE_GRIPS.entries()) {
    line(g, [43, -61, 41 + i * 9, -79, x + 4, y + 1, x, y], chrome, 3.7);
    line(g, [x - 5, y + 1, x + 3, y], "#28202e", 5.3);
  }
  // The exposed tread spits flames in front of the fenders as well as behind them.
  for (const [i, [x, y]] of [[-79, -28], [-69, -38], [83, -26], [75, -38]].entries()) {
    const h = (15 + rush * 17) * (i % 2 ? 1.16 : .91);
    tongue(g, x, y, h, 5.5 + rush * 2, -9 - rush * 13, colors, i + 4);
    const rise = (t * .10 + i * .23) % 1;
    spark4(g, x - rise * (18 + rush * 29), y - rise * h * 1.42, 3.3 * (1 - rise), colors[2]);
  }
};
const drawMount = (g, c, t, f) => {
  const kind = mountOf(c);
  if (!kind) return;
  const [body, light] = mountPalette(c.custom, kind), speed = Math.abs(f.vx || 0);
  g.save();
  if (kind == "glider") drawGlider(g, body, light, t, speed);
  else if (kind == "horse") drawWraithHorse(g, body, light, t, speed, f.air);
  else drawEmberCycle(g, body, light, t, f);
  g.restore();
};
