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
      mg.connect(ac.destination);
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
function music2() {
  if (!ac || mute || ac.state != "running") return;
  if (mT < ac.currentTime) mT = ac.currentTime + 0.05;
  while (mT < ac.currentTime + 0.15) {
    const i = mS % 16, b = (mS >> 4) % 4, hz = (n) => 55 * 2 ** (n / 12);
    tone2(hz(bass[i] + (b == 3 ? -2 : 0)), 0.13, 0.13, "sawtooth", hz(bass[i] + (b == 3 ? -2 : 0)), mT);
    if (i % 4 == 0) tone2(120, 0.12, 0.4, "sine", 38, mT);
    if (i % 8 == 4) noise2(0.1, 0.25, 1900, mT);
    if (i % 2) noise2(0.03, 0.07, 7e3, mT);
    if (b > 1 && lead[i]) tone2(hz(lead[i] + 12), 0.11, 0.045, "square", hz(lead[i] + 12), mT);
    mS++;
    mT += scene == "fight" ? 0.112 : 0.13;
  }
}
let ac, mute = false, nb, mg;
const S = { whiff() {
  noise2(0.09, 0.2, 1800);
}, hit(p) {
  noise2(0.12 + p * 0.1, 0.7, 500 + R() * 300);
  tone2(170 - p * 50, 0.14 + p * 0.1, 0.4, "triangle", 45);
}, block() {
  noise2(0.06, 0.35, 2600);
  tone2(420, 0.06, 0.12);
}, proj() {
  tone2(300, 0.22, 0.16, "sawtooth", 900);
}, sup() {
  tone2(110, 0.6, 0.3, "sawtooth", 880);
  noise2(0.5, 0.3, 3e3);
}, move() {
  tone2(520, 0.05, 0.12);
}, ok() {
  tone2(420, 0.07, 0.16);
  tone2(840, 0.14, 0.14);
}, ko() {
  tone2(220, 0.9, 0.45, "sawtooth", 40);
  noise2(0.5, 0.8, 300);
}, tag() {
  tone2(300, 0.12, 0.2, "triangle", 1200);
} };
let mT = 0, mS = 0;
const bass = [0, 0, 12, 0, 3, 3, 10, 3, 5, 5, 12, 5, -2, -2, 10, 7], lead = [19, 0, 22, 17, 0, 15, 17, 0, 12, 0, 15, 19, 0, 22, 24, 0];
