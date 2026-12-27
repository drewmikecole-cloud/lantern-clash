// Screen fitting, the main loop and start-up. Must stay last.
function fit2() {
  const touch = document.body.classList.contains("touch"), p = getComputedStyle($("sa")), px = (k) => parseFloat(p["padding" + k]) || 0;
  const w = innerWidth, h = innerHeight, tall = h > w, it = px("Top"), ir = px("Right"), ib = px("Bottom"), il = px("Left");
  // Landscape: the view is as wide as the screen, so the picture reaches every edge.
  const nv = tall ? w < 600 ? 430 : 640 : clamp(Math.round(VH * w / h), 430, SW);
  if (nv != VW || cv.width != Math.ceil(nv * PX) * CELL) {
    VW = nv;
    cv.width = Math.ceil(VW * PX) * CELL;
    cv.height = VH * PX * CELL; sizeLayer(uiL, Math.ceil(VW * PX), VH * PX);
    wb.width = Math.ceil(VW * PX);
    wb.height = VH * PX;
    stage2(stI);
    cam = clamp(cam, 0, SW - VW);
  }
  const s = tall ? Math.min(w / VW, (touch ? h - it - ib - 215 : h) / VH) : Math.min(w / VW, h / VH);
  const full = !tall && Math.abs(VW * s - w) < 3 && Math.abs(VH * s - h) < 3;
  cv.style.width = (full ? w : VW * s) + "px";
  cv.style.height = (full ? h : VH * s) + "px";
  cv.style.marginTop = tall && touch ? it + "px" : 0;
  document.body.style.justifyContent = tall && touch ? "flex-start" : "center";
  TL = touch && !tall;
  HM = tall ? 0 : Math.max(il, ir) / s;
  TM = tall ? 0 : it / s;
  BM = tall ? 0 : ib / s;
  const bt = $("btns"), low = tall ? Math.max(14, (h - it - ib - VH * s - 190) / 2) : 8;
  stick.style.left = il + 12 + "px";
  stick.style.bottom = ib + low + 14 + "px";
  bt.style.right = ir + 4 + "px";
  bt.style.bottom = ib + low + "px";
  const z = Math.min(1, (w - 20) / 372, tall ? 1 : Math.min(w / 760, h * 0.6 / 190));
  stick.style.transform = bt.style.transform = "scale(" + z + ")";
  stick.style.transformOrigin = "0 100%";
  bt.style.transformOrigin = "100% 100%";
}
function tick2() {
  poll2(); lazyMs = 0;
  regs = [];
  G.setTransform(PX, 0, 0, PX, 0, 0); G.imageSmoothingEnabled = false;
  $("pad").style.visibility = scene == "fight" && !paused && mode != "demo" || innerHeight > innerWidth ? "visible" : "hidden";
  SC[scene]();
  if (sv.fps && !lag && !editing) sm(perfLine(), VW / 2, scene == "fight" && !paused ? 92 + TM : 13 + TM, 13, "#7dff5a", "center", 220);
  if (wipeT > 0) flushUi();
  wipe();
  if (lag) { wipeLayer(uiL); words = []; } else flushUi();
  music2();
}
function frame2(t) {
  requestAnimationFrame(frame2);
  // Phones report frame times in whole milliseconds, which made steps bunch up and drop. Anything near a normal
  // refresh rate counts as exactly that rate.
  const raw = t - last, gap = BEATS.find((v) => Math.abs(raw - v) < v * .16) || raw;
  acc = Math.min(acc + gap, 50);
  last = t;
  const from = performance.now();
  let drew = false;
  while (acc >= 16.6) {
    acc -= 16.667;
    lag = acc >= 16.6;
    tick2();
    drew = true;
  }
  if (drew) timeFrame(performance.now() - from, gap);
}
function begin2(d) {
  loadC();
  load();
  if (d && d.diff != null) {
    diff = d.diff;
    mute = d.mute;
    if (d.pick) {
      mode = d.mode;
      pick = d.pick;
      tour = d.tour;
      stI = d.stI;
      scene = "vs";
    }
  }
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  fit2();
  addEventListener("resize", fit2);
  document.addEventListener("fullscreenchange", fit2);
  // iPhone reports the old size for a moment after turning.
  addEventListener("orientationchange", () => [100, 400, 900].forEach((t) => setTimeout(fit2, t)));
  addEventListener("pageshow", fit2);
  stage2(0); loadSheet();
  requestAnimationFrame(frame2);
}
let last = 0, acc = 0;
const BEATS = [1000 / 120, 1000 / 60, 1000 / 30];
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (scene == "fight" && mode != "demo") paused = true;
    ac == null ? void 0 : ac.suspend();
  } else if (ac) ac.resume().catch(() => {
  });
});
window.LC = { get Photo() { return Photo; },  get dev() { return { dressId, fitSel, ML, openMoves, pickMove, dodgeMove, perfNow, get trim() { return trim; }, set trim(v) { trim = v; }, sel: () => ({ scene, cs: [...cs], pick: pick.map((p) => [...p]) }), beast: beastDraw, themed, THEMES, OPTS, RANGES, MATERIALS, PATTERNS, SLOTS2, EMSHAPES, EMSPOTS, ABILITIES, KINDS, SCHOOLS, RINGS, CONSTRUCTS, ELEMS, POWERS_E, AIRS, DASHES, GADGETS, WEAPONS, M, HUMAN, FORMS, slotsOf, mapSlot, addFit, wearFit, CINE, IRON, COATS, SUPERFX, SPELLS, magic, cast, emit, summons, go: (n) => { scene = n; T = 0; }, sortTest: (l) => { const keep = customs.splice(0, customs.length, ...l.map(([name, fav]) => ({ ...cleanC(NEWC()), name, fav: !!fav }))); install(); const o = customs.map((_, i) => CH[rosterId(BASE + 1 + i)].n); customs.splice(0, customs.length, ...keep); install(); return o; }, rides: (c) => metalRider(c), get camX() { return cam; }, spr: sprite, rosterId, mapThumb, mapTotal, get mapSheetOk() { return !sheetBad; }, SCENES, finOf, headOf: (c) => sprite(c, P.idle, 0, { side: 0, dir: 1, st: "" }).head, ST, mapType: (m, v) => { if (ST[m].types) ST[m].v = v; }, get typeFor() { return typeFor; }, finale: (q) => { phase = "over"; winner = 0; wins[0] = need; pt = 0; const l = A(1); l.hp = 0; set(l, "down"); l.y = 0; l.air = false; set(A(0), "win"); fin = { t: 0, ...(q || finOf(A(0).c)) }; return fin; }, A: (i) => A(i), hurt: (a, v, m) => hurt2(A(a), A(v), m, A(v).x, A(v).y - 70, true), perf: () => ({ draws: spriteDraws, hits: spriteHits, kept: kept.size, fx: fx.length, low: low() }), gfx: (v) => gfx = v, quiet: (v) => lag = v, key, sprite, makeFighter, cleanC, P, CH, PARTS, SPW, SPH, NEWC, COLORS, figure2, install }; }, get scene() { return scene; }, get help() { return showMoves; }, get zoom() { return kz; }, get cam() { return kt; }, get editing() { return editing; }, get list() { return CH.map((c) => c.n); }, get s() {
  return { scene, teams, phase, mode, paused, winner, timer, pr: pr.length, tour, rno, wins, pick, match };
}, tick: tick2, set(m, a, b, i = 0, rounds = 1) {
  match.rounds = rounds;
  mode = m;
  pick = [a, b];
  stI = i;
  newFight2(a, b);
}, hp(s, v) {
  for (const f of teams[s].m) f.hp = v;
} };
document.fonts?.load('900 italic 16px "Kanit Heavy"'); // letters on custom emblems
document.fonts?.load('16px "Press Start 2P"');
document.fonts?.load('400 14px "Jersey 10"');
begin2();
