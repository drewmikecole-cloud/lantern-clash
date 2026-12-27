// Title, menu, fighter select, versus, fight and results screens (SC).
// -1 is a random map
let mapPick = -1, mapCur = 0;
// typeFor: the map whose types are being shown, or -1. A random map also gets a random type.
let typeFor = -1, typeCur = 0, typed = false;
// One map's types, large, with a random one at the end. Back returns to the maps.
const pickType = (done, gap) => {
  const m = typeFor, L = [...ST[m].types.map((t) => t.n), "Random type"], n = L.length, cols = VW < 500 ? n > 3 ? 2 : 1 : n, rows = Math.ceil(n / cols), tw = Math.min(250, (VW - 2 * HM - 30 - gap * (cols - 1)) / cols), th = Math.min(tw * 9 / 16 + 24, (VH - 86 - gap * (rows - 1)) / rows), x0 = (VW - cols * tw - (cols - 1) * gap) / 2, y0 = 56 + Math.max(0, (VH - 86 - rows * th - (rows - 1) * gap) / 2);
  const go = (i) => { if (T < 12) return; setType(m, i < n - 1 ? i : R() * (n - 1) | 0); save(); typeFor = -1; typed = true; done(m + 1); }, back = () => { typeFor = -1; T = 0; S.move(); };
  tx2(ST[m].n + (VW < 500 ? "" : ": choose a type"), VW / 2, 34, 22, "#ffe04a", "center", 4, "head", VW - 190); typeCur = clamp(typeCur, 0, n - 1);
  for (let i = 0; i < n; i++) {
    const x = x0 + (i % cols) * (tw + gap), y = y0 + (i / cols | 0) * (th + gap); panel(x, y, tw, th, i == typeCur ? "#f0602a" : "#1c4f86", 3);
    if (i < n - 1) { const im = mapThumb(m, i), a = (tw - 6) / (th - 26), sw = Math.min(320, 180 * a), sh = sw / a; G.drawImage(im, (320 - sw) / 2, (180 - sh) * .6, sw, sh, x + 3, y + 3, tw - 6, th - 26); } else tx2("?", x + tw / 2, y + (th - 18) / 2 + 12, 34, "#ffe04a", "center", 4);
    sm(L[i], x + tw / 2, y + th - 8, 16, "#fff1d0", "center", tw - 8); reg(x, y, tw, th, () => { typeCur = i; go(i); });
  }
  item2("Back", VW - HM - 46, 8 + TM, 74, false, back, 30);
  for (const e of ed) { const d = e.x || e.y * cols; if (d) { typeCur = (typeCur + d + n) % n; S.move(); } if (e.ok) { go(typeCur); break; } if (e.bk) { back(); break; } }
};
const mapFor = () => { if (mapPick >= 0 && mapPick < ST.length) return mapPick; const i = R() * ST.length | 0; if (ST[i].types) ST[i].v = R() * ST[i].types.length | 0; return i; };
// The roster shows a random tile between the built-in fighters and your own
const onRnd = [false, false];
let usedRnd = false;
const rosterLen = () => CH.length + (CH.length > BASE ? 1 : 0);
const rosterAt = (p) => onRnd[p] ? BASE : cs[p] >= BASE && CH.length > BASE ? BASE + 1 + shelf.indexOf(cs[p] - BASE) : cs[p];
// Which fighter stands at a place in the roster: the built-in ones, the Random tile (-1), then your own in shelf order
const rosterId = (pos) => CH.length <= BASE || pos < BASE ? pos : pos == BASE ? -1 : BASE + shelf[pos - BASE - 1];
const rosterGo = (p, pos) => { onRnd[p] = CH.length > BASE && pos == BASE; if (!onRnd[p]) cs[p] = rosterId(pos); };
// Picks one of your own fighters that this side doesn't have yet
const pickRandom = (p) => {
  const pool = CH.map((_, i) => i).filter((i) => i >= BASE && !pick[p].includes(i));
  if (!pool.length || pick[p].length >= match.size) return;
  const i = pool[R() * pool.length | 0];
  usedRnd = true; onRnd[p] = false; cs[p] = i; choose2(p, i);
  // Stay on the tile while this side still has room, so it can be tapped again
  onRnd[p] = pick[p].length < match.size;
};
const SC = {
  title() {
    T++;
    camTo(0, 0);
    const n = VW < 500, c = scenery([0, 4]), z = n ? 52 : 68, touch = document.body.classList.contains("touch");
    G.globalAlpha = 1 - ease(kt);
    logo("Lantern", VW / 2, 200, z);
    logo("Clash", VW / 2, 200 + z * 0.96, z * 1.1);
    if (T % 60 < 42 || calm) tx2(touch ? "Tap to start" : "Press any button", VW / 2, 306, n ? 16 : 18, "#fff1d0", "center", 4);
    const hint = innerHeight > innerWidth && touch ? "Turn your phone sideways for a bigger view" : padErr ? "This browser is blocking controllers here" : padN ? "Controller ready" : touch ? "" : "Keyboard or controller";
    if (hint) sm(hint, VW / 2, 328, 14, padN ? "#8fffe4" : "#fff1d0", "center", VW - 20);
    G.globalAlpha = 1;
    const on = () => { scene = "menu"; cur = 0; S.ok(); };
    reg(0, 0, VW, VH, on);
    if (ed[0].ok || ed[0].l || ed[0].h || ed[0].s || ed[0].st) on();
    if (T > 900) {
      mode = "demo";
      const a = shuf([0, 1, 2, 3, 4, 5, 6, 7]);
      stI = R() * ST.length | 0;
      newFight2(a.slice(0, 2), a.slice(2, 4));
    }
  },
  menu() {
    T++;
    if (editing) { regs = []; Ed.pad(ed[0], I[0]); return; }
    camTo(1, 0);
    const mi = sv.tour ? [["Continue tour", "c"], ...MI] : MI, n = VW < 500, k = ease(clamp((kt - .35) / .65, 0, 1)) * (1 - ease(clamp(kz * 2.2, 0, 1)));
    scenery([0, 4]);
    const x = HM + (n ? 16 : 30) - (1 - k) * 260, w = n ? 206 : 274, gap = mi.length > 8 ? 27 : mi.length > 7 ? 30 : mi.length > 6 ? 33 : 37, y0 = 82;
    const sh = G.createLinearGradient(0, 0, HM + w * 1.55, 0);
    sh.addColorStop(0, "rgba(3,16,23," + .93 * k + ")"); sh.addColorStop(.6, "rgba(3,16,23," + .62 * k + ")"); sh.addColorStop(1, "rgba(3,16,23,0)");
    G.fillStyle = sh; G.fillRect(0, 0, HM + w * 1.55, VH);
    logo("Lantern", x + 8, 33 + TM, n ? 21 : 26, "left");
    logo("Clash", x + 8, (n ? 56 : 66) + TM, n ? 21 : 26, "left");
    if (mouse && k > .9) { const i = Math.floor((mouse.y - y0) / gap); if (mouse.x > x - 20 && mouse.x < x + w && mi[i] && i != cur) { cur = i; S.move(); } }
    mouse = null;
    mi.forEach((m, i) => {
      const y = y0 + i * gap, on = i == cur, small = "dmsk".includes(m[1]), t = m[0] + (m[1] == "d" ? ": " + ["easy", "normal", "hard"][diff] : m[1] == "s" ? mute ? ": off" : ": on" : m[1] == "c" ? ", match " + (sv.tour.i + 1) : "");
      if (on) {
        const b = G.createLinearGradient(x, 0, x + w, 0); ["#f0602a", "#f0602a", "#e04a24", "#c43a20", "#8f2412"].forEach((v, q) => { b.addColorStop(q / 5, v); b.addColorStop((q + .99) / 5, v); });
        G.fillStyle = b; G.beginPath(); G.moveTo(-10, y + 2); G.lineTo(x + w - 8, y + 2); G.lineTo(x + w - 8, y + 8); G.lineTo(x + w, y + 8); G.lineTo(x + w, y + gap - 9); G.lineTo(x + w - 8, y + gap - 9); G.lineTo(x + w - 8, y + gap - 3); G.lineTo(-10, y + gap - 3); G.fill();
      }
      tx2(t, x + (on ? 8 : 0), y + gap / 2 + (small ? 5 : 7), (small ? n ? 11 : 16 : n || m[1] == "c" ? 16 : 22), on ? "#fff6d0" : small ? "#8fdcf4" : "#ffe9a0", "left", 2, "head", w - 14);
      if (k > .9) reg(0, y, x + w, gap, () => { cur = i; go2(m[1]); });
    });
    G.globalAlpha = k;
    if (mi[cur]) sm(DESC[mi[cur][1]], x, 344 - BM, 14, "#fff1d0", "left", n ? VW - 32 : Math.min(320, VW * .42));
    if (sv.w + sv.l) sm("Won " + sv.w + "   Lost " + sv.l + "   Tours " + sv.t, VW - HM - 14, 24 + TM, 13, "#fff1d0", "right");
    G.globalAlpha = 1;
    if (padOpen) return padScreen();
    if (showMoves) {
      regs = [];
      moves2();
      if (ed[0].ok || ed[0].bk) showMoves = false;
      return;
    }
    if (ed[0].y) {
      cur = (cur + ed[0].y + mi.length) % mi.length;
      S.move();
    }
    if (k > .5 && (ed[0].ok || ed[0].st)) go2(mi[cur][1]);
  },
  setup() {
    T++;
    camTo(1, 0);
    scenery([0, 4]);
    const rows = setupRows(), n = rows.length, w = Math.min(380, VW - 24), x = VW / 2 - w / 2;
    cur = clamp(cur, 0, n - 1);
    G.fillStyle = "#06162acc"; G.fillRect(0, 0, VW, VH);
    tx2("Match setup", VW / 2, 40 + TM, 22, "#ffd84a", "center", 5);
    if (preset != null && CH[preset]) sm("Your fighter: " + short(CH[preset].n, 24), VW / 2, 62 + TM, 15, "#8fffe4", "center", w);
    rows.forEach((r, i) => {
      const y = 74 + i * 46, step = (d) => { cur = i; r[2](d); };
      item2(r[1] ? r[0] + ": " + r[1] : r[0], VW / 2, y, w, i == cur, () => step(1), 36);
    });
    const e = ed[0];
    if (e.y) { cur = (cur + e.y + n) % n; S.move(); }
    else if (e.x && rows[cur][1]) rows[cur][2](e.x);
    else if (T > 8 && (e.ok || e.st)) rows[cur][2](1);
    else if (e.bk) rows[n - 1][2]();
  },
  select() {
    T++;
    camTo(1, 1);
    const n = VW < 500, two = mode == "vs", rival = two || picksRival() || usedRnd, size = match.size;
    const full = (p) => pick[p].length >= size;
    // Which side is picking now (both at once with two players)
    const side = full(0) && rival ? 1 : 0;
    const lead = (p) => full(p) ? pick[p][0] : cs[p];
    let L, RT;
    if (rival) { L = lead(0); RT = two || full(0) ? lead(1) : 4; }
    else { L = pick[0].length ? pick[0][0] : cs[0]; RT = pick[0].length > 1 ? pick[0][1] : pick[0].length && !full(0) ? cs[0] : 4; }
    const dim = (rival ? !two && !full(0) : !pick[0].length || size < 2) ? .84 * ease(clamp(kz * 1.6 - .5, 0, 1)) : 0;
    const c = scenery(null), k = ease(clamp((kz - .5) / .5, 0, 1));
    actor(L, c.cx - c.half, c.feet, c.s, 1);
    actor(rival ? dressId(RT) : RT, c.cx + c.half, c.feet, c.s, -1, dim);
    // Roster rises from the bottom; with many fighters it is split into pages
    const N = rosterLen(), room = VW - 2 * HM - 12, one = (room - 8 - (N - 1) * 4) / N, rows = one < 40 ? 2 : 1;
    let per = Math.ceil(N / rows), cw = rows > 1 ? Math.min(40, room / per - 4) : Math.min(62, one);
    const paged = cw < 30;
    if (paged) { cw = 36; per = Math.floor((room - 76) / 40); }
    const size2 = paged ? per * 2 : N, at0 = rosterAt(two ? 0 : side), page = Math.floor(at0 / size2), from = page * size2;
    const gx = VW / 2 - (cw * per + (per - 1) * 4) / 2, gy = VH - (cw + 4) * rows - 8 - BM + (1 - k) * 110;
    const f = G.createLinearGradient(0, gy - 74, 0, VH); f.addColorStop(0, "rgba(3,16,23,0)"); f.addColorStop(.62, "rgba(3,16,23," + .85 * k + ")"); f.addColorStop(1, "rgba(3,16,23," + .96 * k + ")");
    G.fillStyle = f; G.fillRect(0, gy - 74, VW, VH);
    for (let i = from; i < Math.min(N, from + size2); i++) {
      const id = rosterId(i);
      const j = i - from, x = gx + j % per * (cw + 4), hot = [0, 1].map((p) => (two || p == side) && rosterAt(p) == i && !full(p)), y = gy + (j / per | 0) * (cw + 4) - ((hot[0] || hot[1]) && rows < 2 ? 5 : 0);
      box2(x, y, cw, cw, OUT, 2);
      if (id >= 0) { const q = Math.round(cw * PX), m = G.getTransform(); G.imageSmoothingEnabled = false; G.setTransform(1, 0, 0, 1, Math.round(m.a * x + m.e), Math.round(m.d * y + m.f)); G.drawImage(port2(id, q, q), 0, 0); G.setTransform(m); if (id >= BASE && customs[id - BASE]?.fav) { const X = x + cw - 7, Y = y + 7, p = []; for (let v = 0; v < 10; v++) { const a = v * TAU / 10 - TAU / 4, r = v % 2 ? 2.6 : 6; p.push(X + Math.cos(a) * r, Y + Math.sin(a) * r); } shape(p, "#ffd84a", OUT, 2); } }
      else { box2(x + 1, y + 1, cw - 2, cw - 2, "#5a2a8a", 0); tx2("?", x + cw / 2, y + cw * .62, cw * .55, "#ffe04a", "center", 3); sm("Random", x + cw / 2, y + cw - 3, 12, "#fff1d0", "center", cw - 2); }
      for (const p of [0, 1]) {
        const at = pick[p].indexOf(id);
        if (at >= 0) {
          G.fillStyle = p ? "#c93768e6" : "#137a70e6";
          G.fillRect(x, y + (p ? 0 : cw - 15), cw, 15);
          sm(two ? "P" + (p + 1) : p ? "Rival" : at ? "Tag " + at : "You", x + cw / 2, y + (p ? 12 : cw - 3), 13, "#fff", "center", cw - 4);
        }
        if (hot[p]) { G.strokeStyle = p ? "#ff9fc0" : "#8fffe4"; G.lineWidth = 3.5; const q2 = p ? 3 : -1; G.strokeRect(x + q2, y + q2, cw - 2 * q2, cw - 2 * q2); }
      }
      if (k > .8) reg(x - 2, y - 2, cw + 4, cw + 4, () => {
        const p = !full(0) ? 0 : rival ? 1 : 0;
        if (id < 0) pickRandom(p);
        else if (cs[p] == id && !onRnd[p]) choose2(p, id);
        else { onRnd[p] = false; cs[p] = id; S.move(); }
      });
    }
    const turnPage = (d) => { const p = two && full(0) ? 1 : side, pages = Math.ceil(N / size2); rosterGo(p, ((page + d + pages) % pages) * size2); S.move(); };
    if (paged && k > .8) { item2("<", gx - 22, gy + 20, 30, false, () => turnPage(-1), 34); item2(">", VW - gx + 22, gy + 20, 30, false, () => turnPage(1), 34); }
    G.globalAlpha = k;
    const what = (p) => size < 2 || !pick[p].length ? "Choose your fighter" : "Choose tag partner " + pick[p].length;
    const title = !full(0) ? (two ? "Player 1: " : "") + what(0) : rival && !full(1) ? (two ? "Player 2: " + what(1) : "Choose the rival" + (size > 1 ? " " + (pick[1].length + 1) + " of " + size : "")) : "Team set";
    tx2(title, VW / 2, 28 + TM, n ? 14 : 19, "#fff1d0", "center", 4, "head", VW - (n ? 110 : 220 + 2 * HM));
    const nm = (i, al) => {
      const x = al == "left" ? HM + (n ? 12 : 22) : VW - HM - (n ? 12 : 22), w = VW * (n ? .4 : .3);
      tx2(CH[i].n, x, gy - 26, n ? 17 : 22, "#7dff5a", al, 4, "head", w);
      sm(CH[i].tag, x, gy - 10, 14, "#fff1d0", al, w);
    };
    nm(L, "left");
    if (dim < .1) nm(RT, "right");
    const q = CH[two ? L : cs[side]], ready = !full(0) || rival && !full(1);
    if (!two) {
      const r = [["Special", q.sp.n], [q.custom ? "Forward + Special" : "Down + Special", q.sp2.n], ["Super", q.su.n]];
      if (n) sm(r.map((v) => v[1]).join("  |  "), VW / 2, 48, 13, "#ffd0a8", "center", VW - 30);
      else {
        panel(VW / 2 - 84, 44 + TM, 168, 112, "#0d2a4cd9", 3); G.strokeStyle = "#8fdcf4"; G.lineWidth = 1.5; G.strokeRect(VW / 2 - 81, 47 + TM, 162, 106);
        r.forEach((v, i) => { sm(v[0], VW / 2, 62 + TM + i * 34, 13, "#ffc48f", "center", 150); sm(v[1], VW / 2, 77 + TM + i * 34, 15, "#fff1d0", "center", 150); });
      }
    }
    if (ready && k > .8) item2("Pick", VW / 2, gy - 44, 96, true, () => {
      const p = !full(0) ? 0 : 1;
      if (onRnd[two ? p : side]) pickRandom(two ? p : side); else choose2(p, cs[p]);
    }, 32);
    // Outfits change before the fight. Yours is saved with the fighter; the rival's is only for this match, so the same
    // fighter can stand on both sides in different clothes.
    for (const p of two ? [0, 1] : [side]) {
      const i = cs[p], d = customs[i - BASE], many = d && d.fits && d.fits.length > 1; if (full(p) || onRnd[p] || k <= .8 || !(many || p && pick[0].includes(i))) continue;
      const L2 = fitsOf(i), next = p ? () => { fitSel[i] = L2[(L2.indexOf(rivalFit(i)) + 1) % L2.length]; S.move(); } : () => { wearFit(d, (d.wear + 1) % d.fits.length); saveC(); install(); S.move(); };
      item2((p ? fitName(i, rivalFit(i)) : d.fits[d.wear].n) + "  >", two ? VW / 2 + (p ? 1 : -1) * Math.min(104, VW * .24) : VW / 2, gy - 80, two ? Math.min(196, VW * .46) : 220, false, next, 30);
      if (ed[two ? p : 0].t) next();
    }
    const back = () => { openSetup(); kz = Math.min(kz, 1); S.move(); };
    item2("Back", VW - HM - 46, 8 + TM, 74, false, back, 30);
    G.globalAlpha = 1;
    if (k > .5) for (const p of two ? [0, 1] : [0]) {
      const e = ed[p], s = two ? p : side;
      if (!full(s)) {
        if (e.x || e.y) {
          const d = e.x || e.y * per;
          do rosterGo(s, (rosterAt(s) + d % N + N) % N); while (!onRnd[s] && pick[s].includes(cs[s]) && e.x);
          S.move();
        }
        if (e.ok && T > 8) { if (onRnd[s]) pickRandom(s); else choose2(s, cs[s]); }
      }
      if (e.bk) {
        if (pick[s].length) { cs[s] = pick[s].pop(); S.move(); }
        else if (s == 1 && !two) { cs[0] = pick[0].pop(); S.move(); }
        else if (!p) { back(); return; }
      }
    }
    if (full(0) && (!rival || full(1)) && T > 45) {
      if (!rival) {
        // Random rivals come from the built-in roster; arcade is a run of three
        const r = shuf([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !pick[0].includes(i)));
        const op = [0, 1, 2].map((m) => Array.from({ length: size }, (_, j) => r[(m * size + j) % r.length]));
        if (mode == "arcade") {
          tour = { i: 0, op };
          sv.tour = { i: 0, me: pick[0], op, rounds: match.rounds };
          save();
        }
        pick[1] = op[0];
      } else pick[1] = pick[1].map(dressId);
      scene = "stage"; typeFor = -1;
      T = 0;
    }
  },
  // Pick where to fight. Every map in ST shows up here, so new ones need no change to this screen.
  stage() {
    T++;
    const n = ST.length + 1, cols = VW < 500 ? n > 8 ? 3 : 2 : n > 8 ? 5 : 4, rows = Math.ceil(n / cols), g = W;
    g.setTransform(PX, 0, 0, PX, 0, 0); g.fillStyle = vgrad(g, 0, VH, "#0a1430", "#1a0c24"); g.fillRect(0, 0, VW, VH); blit2();
    const gap = 10, tw = Math.min(170, (VW - 2 * HM - 24 - gap * (cols - 1)) / cols), th = Math.min(tw * 9 / 16 + 20, (VH - 74 - gap * (rows - 1)) / rows), x0 = (VW - cols * tw - (cols - 1) * gap) / 2;
    const done = (i) => {
      if (T < 12) return;
      if (i && ST[i - 1].types && !typed) { typeFor = i - 1; typeCur = ST[i - 1].v; T = 0; S.ok(); return; }
      typed = false; mapPick = i - 1;
      if (tour) { sv.tour.map = tour.map = mapPick; save(); }
      stI = mapFor();
      S.ok();
      scene = "vs";
      T = 0;
    };
    if (typeFor >= 0) { pickType(done, gap); return; }
    tx2("Choose a map", VW / 2, 34, 22, "#ffe04a", "center", 4, "head", VW - 190);
    mapCur = clamp(mapCur, 0, n - 1);
    for (let i = 0; i < n; i++) {
      const x = x0 + (i % cols) * (tw + gap), y = 52 + (i / cols | 0) * (th + gap), on = i == mapCur;
      panel(x, y, tw, th, on ? "#f0602a" : "#1c4f86", 3);
      if (i) { const im = mapThumb(i - 1), a = (tw - 6) / (th - 22), sw = Math.min(320, 180 * a), sh = sw / a; G.drawImage(im, (320 - sw) / 2, (180 - sh) * .6, sw, sh, x + 3, y + 3, tw - 6, th - 22); }
      else tx2("?", x + tw / 2, y + (th - 18) / 2 + 12, 34, "#ffe04a", "center", 4);
      sm(i ? ST[i - 1].n : "Random", x + tw / 2, y + th - 6, 15, "#fff1d0", "center", tw - 8);
      if (i && ST[i - 1].types) { const n2 = ST[i - 1].types.length + " types"; G.fillStyle = "#1a0610cc"; G.fillRect(x + tw - 53, y + 4, 49, 15); sm(n2, x + tw - 28.5, y + 15, 12, "#ffe04a", "center", 46); }
      reg(x, y, tw, th, () => { mapCur = i; done(i); });
    }
    const back = () => { toSelect(); };
    item2("Back", VW - HM - 46, 8 + TM, 74, false, back, 30);
    for (const e of ed) {
      const d = e.x || e.y * cols;
      if (d) { mapCur = (mapCur + d + n) % n; S.move(); }
      if (e.ok) { done(mapCur); if (scene != "stage") break; }
      if (e.bk) { back(); break; }
    }
  },
  vs() {
    T++;
    const g = W;
    g.setTransform(PX, 0, 0, PX, 0, 0);
    const c0 = CH[pick[0][0]].glow, c1 = CH[pick[1][0]].glow;
    g.fillStyle = shade2(c0, -.72);
    g.fillRect(0, 0, VW, VH);
    g.fillStyle = shade2(c1, -.72);
    g.beginPath();
    g.moveTo(VW * 0.58, 0);
    g.lineTo(VW, 0);
    g.lineTo(VW, VH);
    g.lineTo(VW * 0.42, VH);
    g.fill();
    g.fillStyle = "#ffffff16";
    for (let i = 0; i < 20; i++) g.fillRect((i * 151 + T * (i % 2 ? 9 : -9) + 9e4) % (VW + 200) - 100, i * 19, 130, 4);
    bloom(g, VW * .2, VH * .55, 240, c0, .8);
    bloom(g, VW * .8, VH * .55, 240, c1, .8);
    const k = 1 - Math.pow(1 - clamp(T / 22, 0, 1), 3), n = VW < 500, o = (1 - k) * 300;
    for (const p of [0, 1]) {
      const d = p ? -1 : 1, x = (q) => p ? VW - q + o : q - o;
      if (pick[p][2] != null) stand2(pick[p][2], x(n ? 170 : 270), n ? 225 : 262, n ? .8 : 1.1, d);
      if (pick[p][1] != null) stand2(pick[p][1], x(n ? 118 : 196), n ? 250 : 290, n ? 1 : 1.35, d);
      stand2(pick[p][0], x(n ? 62 : 98), n ? 318 : 318, n ? 1.25 : 1.75, d);
    }
    g.save(); g.globalCompositeOperation = "lighter"; bolt(g, VW * .58, -5, VW * .42, VH + 5, "#ffb84a", 3.4, 30); if (T % 3) bolt(g, VW * .58, -5, VW * .42, VH + 5, "#ff3a5a", 2, 60); g.restore();
    blit2();
    logo("VS", VW / 2, n ? 200 : 206, n ? 62 : 92);
    for (const p of [0, 1]) {
      tx2(CH[pick[p][0]].n, p ? VW - 14 - HM : 14 + HM, 38, n ? 16 : 23, "#fff1d0", p ? "right" : "left", 4, "head", VW / 2 - 24 - HM);
      if (pick[p].length > 1) sm("with " + pick[p].slice(1).map((i) => short(CH[i].n)).join(" and "), p ? VW - 14 - HM : 14 + HM, 60, 16, "#fff1d0", p ? "right" : "left", VW / 2 - 24 - HM);
    }
    sm((tour ? "Match ".concat(tour.i + 1, " of 3, ") : "") + (match.rounds > 1 && mode != "train" ? "Best of " + match.rounds + ", " : "") + ST[stI].n + (ST[stI].types ? ", " + typeOf(stI) : ""), VW / 2, 346, 16, "#fff1d0", "center");
    reg(0, 0, VW, VH, () => T = 200);
    if (ed[0].ok || ed[1].ok) T = Math.max(T, 200);
    if (T > 36 && T < 110 && T % 18 == 0) warmScene(ST[stI].scene, T / 18 - 3);
    if (T > 130) newFight2(pick[0], pick[1]);
  },
  fight() {
    fight2();
    if (scene != "fight") return;
    // Catching up after a slow frame: run the rules only and draw once at the end
    if (lag) return;
    world2();
    blit2();
    if (fin) finOverlay(); else { if (zoom) cineBars(clamp((46 - zoom.t) / 8, 0, 1) * clamp(zoom.t / 6, 0, 1), 22); hud2(); }
    if (mode == "demo") {
      tx2("Demo", VW / 2, 318, 18, "#fff1d0", "center");
      regs = [];
      reg(0, 0, VW, VH, () => {
        scene = "menu";
      });
      if (ed[0].ok || ed[0].l || ed[0].s || ed[0].h) scene = "menu", ed[0] = mk();
    }
    if (paused) {
      regs = [];
      G.fillStyle = "#0c0628cc";
      G.fillRect(0, 0, VW, VH);
      if (showMoves) return moves2();
      if (padOpen) return padScreen();
      tx2("Paused", VW / 2, 92, 36, "#ffd84a", "center", 5);
      ["Resume", "How to fight", "Controller", "Graphics: " + { auto: "Auto", high: "High", low: "Low" }[gfx], "Quit match"].forEach((t, i) => item2(t, VW / 2, 112 + i * 45, 240, i == pcur, [() => paused = false, () => showMoves = true, openPad, nextGfx, quit2][i], 37));
    }
  },
  result() {
    T++;
    const w = A(winner), me = mode != "vs" && winner == 1, champ = tour && winner == 0 && tour.i == 2;
    backdrop2(me ? "#20383d" : "#e0902a", me ? "#28444a" : "#e89d36");
    const near = teams[winner].m.length > 1;
    teams[winner].m.filter((q) => q != w).forEach((q, i) => stand2(q.id, VW / 2 - 118 - i * 62, 272 - i * 14, .95 - i * .12, 1));
    showOff(w.id, VW / 2 + (near ? 44 : 0), 280, 1.15);
    blit2();
    tx2(champ ? "Tour champion" : mode == "vs" ? "Player ".concat(winner + 1, " wins") : me ? "Defeated" : "You win", VW / 2, 44, n2() ? 27 : 36, "#fff1d0", "center", 5);
    sm(short(w.c.n, 30) + " takes the match" + (need > 1 ? " " + wins[winner] + " to " + wins[1 - winner] : ""), VW / 2, 66, 16, "#fff1d0", "center", VW - 24);
    const next = () => {
      S.ok();
      if (tour) {
        if (winner == 0) {
          if (champ) {
            tour = null;
            scene = "menu";
            cur = 0;
            return;
          }
          tour.i++;
          stI = mapFor();
          pick[1] = tour.op[tour.i];
        }
      }
      scene = "vs";
      T = 0;
    }, o = [[champ ? "Finish" : tour && winner == 0 ? "Next match" : "Rematch", next], ["Change team", () => { tour = null; openSetup(); }], ["Menu", quit2]];
    o.forEach((q, i) => item2(q[0], VW / 2 + (i - 1) * (n2() ? 134 : 190), 292, n2() ? 124 : 172, i == cur, () => {
      if (T > 20) q[1]();
    }, 42));
    if (ed[0].x || ed[1].x) {
      cur = (cur + (ed[0].x || ed[1].x) + 3) % 3;
      S.move();
    }
    if (T > 25 && (ed[0].ok || ed[1].ok)) o[cur][1]();
  }
};
const n2 = () => VW < 500;
