// Sound effects and music, all generated in code.
function wake2() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || webkitAudioContext)();
      nb = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
      mg = ac.createGain();
      mg.gain.value = 0.5;
      const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; mg.connect(cp); cp.connect(ac.destination);
    } catch (e) {
      ac = null;
    }
  }
  if (ac && ac.state != "running") {
    const p = ac.resume();
    p && p.catch && p.catch(() => {
    });
  }
}
function tone2(f, t, v, ty = "square", f2 = f, at = 0) {
  if (!ac || mute || ac.state != "running") return;
  const o = ac.createOscillator(), g = ac.createGain(), n = at || ac.currentTime;
  o.type = ty;
  o.frequency.setValueAtTime(f, n);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t);
  g.gain.setValueAtTime(v, n);
  g.gain.exponentialRampToValueAtTime(1e-3, n + t);
  o.connect(g);
  g.connect(mg);
  o.start(n);
  o.stop(n + t);
}
function noise2(t, v, fr, at = 0) {
  if (!ac || mute || ac.state != "running") return;
  const o = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(), n = at || ac.currentTime;
  o.buffer = nb;
  b.type = "bandpass";
  b.frequency.value = fr;
  g.gain.setValueAtTime(v, n);
  g.gain.exponentialRampToValueAtTime(1e-3, n + t);
  o.connect(b);
  b.connect(g);
  g.connect(mg);
  o.start(n);
  o.stop(n + t);
}
// Noise pushed through a moving filter: swishes, roars and whooshes
function sweep2(t, v, f0, f1, q = 1, at = 0) {
  if (!ac || mute || ac.state != "running") return;
  const o = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(), n = at || ac.currentTime; o.buffer = nb; o.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f0, n); b.frequency.exponentialRampToValueAtTime(Math.max(40, f1), n + t); g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(v, n + t * .16); g.gain.exponentialRampToValueAtTime(1e-3, n + t); o.connect(b); b.connect(g); g.connect(mg); o.start(n); o.stop(n + t);
}
function music2() {
  if (!ac || mute || ac.state != "running") return;
  if (mT < ac.currentTime) mT = ac.currentTime + 0.05;
  // Eight-bar loop: drums, slap bass, stabs and a lead that changes with the arena
  const fight = scene == "fight", root = fight ? [0, -2, 3, 5, 0, -4, 2, -5][stI] || 0 : 0, spb = fight ? 0.104 : 0.125, hz = (n) => 55 * 2 ** ((n + root) / 12);
  while (mT < ac.currentTime + 0.16) {
    const i = mS % 16, bar = (mS >> 4) % 8, ch = CHORDS[bar], hot = fight && teams && (A(0).hp / A(0).c.hp < .3 || A(1).hp / A(1).c.hp < .3);
    if (i % 4 == 0 || i == 10 || hot && i == 14) { tone2(150, .13, .5, "sine", 36, mT); noise2(.012, .3, 3200, mT); }
    if (i % 8 == 4) { noise2(.13, .4, 1700, mT); tone2(210, .08, .2, "triangle", 120, mT); } if (bar == 7 && i > 11) noise2(.07, .34, 1300 + i * 120, mT);
    noise2(i % 4 == 2 ? .09 : .025, i % 2 ? .05 : .09, 8200, mT);
    const b = BASSL[i]; if (b != null) tone2(hz(ch[0] + b), .12, .2, "sawtooth", hz(ch[0] + b) * .995, mT);
    if ([0, 3, 6, 11].includes(i)) for (const n of ch) tone2(hz(n + 24), i ? .1 : .2, .032, "square", hz(n + 24), mT);
    const l = LEADL[bar % 4][i]; if (l != null && (fight || bar > 3)) { const f = hz(l + 36); tone2(f, .17, .06, "square", f, mT); tone2(f * 1.006, .17, .045, "sawtooth", f * 1.006, mT); if (bar > 3) tone2(f * 1.5, .12, .022, "triangle", f * 1.5, mT); }
    mS++; mT += hot ? spb * .92 : spb;
  }
}
const CHORDS = [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7], [3, 7, 10], [-4, 0, 3], [-5, -1, 2]], BASSL = [0, null, 0, 12, null, 0, null, 10, 0, null, 12, null, 0, 7, null, 10];
const LEADL = [[0, null, 3, 5, null, 7, null, 10, null, 7, 5, null, 3, null, 0, null], [12, null, 10, null, 7, null, 5, 7, null, null, 3, 5, 7, null, null, null], [8, null, 7, 8, null, 12, null, 10, null, 8, null, 7, 5, null, 3, null], [2, null, 5, null, 7, null, 10, null, 14, null, 12, null, 10, 7, 5, 2]];
let ac, mute = false, nb, mg;
// Every hit is layered: a click for attack, a body thump, a crack of noise and a low tail
const S = {
  whiff(b = 0) { sweep2(b ? .2 : .12, b ? .34 : .22, b ? 500 : 900, b ? 2600 : 3600, 1.4); },
  hit(p) {
    const v = .92 + R() * .16; noise2(.018, .9, 5200); tone2((p ? 150 : 210) * v, p ? .26 : .15, p ? .75 : .5, "triangle", p ? 34 : 52); sweep2(p ? .24 : .12, p ? .95 : .7, p ? 2600 : 3400, p ? 240 : 500, .8); tone2(90 * v, p ? .34 : .14, p ? .6 : .34, "sine", 30);
    if (p) { tone2(620 * v, .07, .16, "square", 90); noise2(.34, .28, 150); }
  },
  block() { noise2(.03, .5, 4200); tone2(980, .1, .16, "square", 620); tone2(1470, .16, .1, "triangle", 1200); tone2(160, .08, .3, "triangle", 70); },
  parry() { for (const [f, d] of [[1320, 0], [1980, .03], [2640, .07]]) tone2(f, .34, .16, "triangle", f * .98, ac ? ac.currentTime + d : 0); noise2(.05, .6, 6400); },
  counter() { tone2(300, .3, .3, "sawtooth", 60); noise2(.24, .6, 900); tone2(1200, .12, .14, "square", 240); },
  proj() { sweep2(.26, .4, 700, 3800, 3); tone2(260, .24, .2, "sawtooth", 980); tone2(520, .2, .1, "square", 1500); },
  sup() { tone2(70, .9, .5, "sawtooth", 420); tone2(140, .8, .26, "square", 1120); sweep2(.8, .5, 300, 6000, 2); for (let i = 0; i < 4; i++) tone2(440 * 2 ** (i * 4 / 12), .5, .1, "triangle", 440 * 2 ** (i * 4 / 12), ac ? ac.currentTime + .08 + i * .06 : 0); },
  move() { tone2(880, .045, .13, "square", 1180); noise2(.012, .16, 6000); },
  ok() { tone2(520, .08, .16, "square", 780); tone2(1040, .2, .15, "triangle", 1560, ac ? ac.currentTime + .05 : 0); sweep2(.18, .16, 1800, 7000, 2); },
  ko() { tone2(240, 1.2, .6, "sawtooth", 28); noise2(.9, .9, 220); sweep2(1, .6, 4000, 90, .7); tone2(60, 1.3, .7, "sine", 24); },
  tag() { sweep2(.24, .4, 600, 5200, 2.4); tone2(300, .16, .24, "triangle", 1400); },
  // One voice for each kind of power
  el(k) {
    const n = ac ? ac.currentTime : 0;
    if (k == "fire") { sweep2(.5, .5, 1400, 260, .6); noise2(.4, .3, 420); } else if (k == "bolt") { for (let i = 0; i < 4; i++) noise2(.04, .5, 3000 + R() * 4000, n + i * .035); tone2(90, .2, .24, "sawtooth", 1900); } else if (k == "ice") { for (let i = 0; i < 5; i++) tone2(1800 + R() * 2200, .18, .07, "triangle", 1500, n + i * .028); sweep2(.2, .2, 6000, 2600, 3); }
    else if (k == "water") { sweep2(.5, .45, 380, 1500, 1.6); tone2(300, .3, .12, "sine", 760); } else if (k == "earth") { noise2(.4, .7, 120); tone2(70, .4, .5, "triangle", 32); } else if (k == "wind") sweep2(.5, .4, 500, 2400, 1.2); else if (k == "metal") { for (const f of [1240, 1870, 2790]) tone2(f, .4, .07, "triangle", f * .99); noise2(.03, .4, 5200); }
    else { tone2(420, .4, .12, "sine", 1260); tone2(630, .4, .1, "triangle", 1890, n + .04); sweep2(.36, .2, 900, 5200, 3); }
  }
};
let mT = 0, mS = 0;
