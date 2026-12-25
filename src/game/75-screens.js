// Title, menu, fighter select, versus, fight and results screens (SC).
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
      stI = R() * 3 | 0;
      newFight2(a.slice(0, 2), a.slice(2, 4));
    }
  },
  menu() {
    T++;
    camTo(1, 0);
    const mi = sv.tour ? [["Continue tour", "c"], ...MI] : MI, n = VW < 500, k = ease(clamp((kt - .35) / .65, 0, 1)) * (1 - ease(clamp(kz * 2.2, 0, 1)));
    scenery([0, 4]);
    const x = HM + (n ? 16 : 30) - (1 - k) * 260, w = n ? 206 : 274, gap = mi.length > 7 ? 30 : mi.length > 6 ? 33 : 37, y0 = 82;
    const sh = G.createLinearGradient(0, 0, HM + w * 1.55, 0);
    sh.addColorStop(0, "rgba(3,16,23," + .93 * k + ")"); sh.addColorStop(.6, "rgba(3,16,23," + .62 * k + ")"); sh.addColorStop(1, "rgba(3,16,23,0)");
    G.fillStyle = sh; G.fillRect(0, 0, HM + w * 1.55, VH);
    logo("Lantern", x + 8, 33 + TM, n ? 21 : 26, "left");
    logo("Clash", x + 8, (n ? 56 : 66) + TM, n ? 21 : 26, "left");
    if (mouse && k > .9) { const i = Math.floor((mouse.y - y0) / gap); if (mouse.x > x - 20 && mouse.x < x + w && mi[i] && i != cur) { cur = i; S.move(); } }
    mouse = null;
    mi.forEach((m, i) => {
      const y = y0 + i * gap, on = i == cur, small = "dms".includes(m[1]), t = m[0] + (m[1] == "d" ? ": " + ["easy", "normal", "hard"][diff] : m[1] == "s" ? mute ? ": off" : ": on" : m[1] == "c" ? ", match " + (sv.tour.i + 1) : "");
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
    if (editing) { regs = []; Ed.pad(ed[0], I[0]); return; }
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
  select() {
    T++;
    camTo(1, 1);
    const n = VW < 500, two = mode == "vs", solo = pick[0].length < 2 ? pick[0].length : 1;
    // Alone: left is your fighter, right is your partner. Two players: one side each.
    const L = two ? pick[0].length > 1 ? pick[0][1] : cs[0] : pick[0].length ? pick[0][0] : cs[0];
    const RT = two ? pick[1].length > 1 ? pick[1][1] : cs[1] : pick[0].length > 1 ? pick[0][1] : pick[0].length ? cs[0] : 4;
    const dim = !two && !pick[0].length ? .84 * ease(clamp(kz * 1.6 - .5, 0, 1)) : 0;
    const c = scenery(null), k = ease(clamp((kz - .5) / .5, 0, 1));
    // First picks wait behind their team-mate
    if (two && k > 0) for (const p of [0, 1]) if (pick[p].length) actor(pick[p][0], c.cx + (p ? 1 : -1) * c.half * (n ? .5 : .56), c.feet - 26, c.s * .78, p ? -1 : 1, .38);
    actor(L, c.cx - c.half, c.feet, c.s, 1);
    actor(RT, c.cx + c.half, c.feet, c.s, -1, dim);
    // Roster rises from the bottom
    const N = CH.length, one = (VW - 2 * HM - 20 - (N - 1) * 4) / N, rows = one < 40 ? 2 : 1, per = Math.ceil(N / rows), cw = rows > 1 ? Math.min(40, (VW - 2 * HM - 12) / per - 4) : Math.min(62, one), gx = VW / 2 - (cw * per + (per - 1) * 4) / 2, gy = VH - (cw + 4) * rows - 8 - BM + (1 - k) * 110;
    const f = G.createLinearGradient(0, gy - 74, 0, VH); f.addColorStop(0, "rgba(3,16,23,0)"); f.addColorStop(.62, "rgba(3,16,23," + .85 * k + ")"); f.addColorStop(1, "rgba(3,16,23," + .96 * k + ")");
    G.fillStyle = f; G.fillRect(0, gy - 74, VW, VH);
    CH.forEach((q, i) => {
      const x = gx + i % per * (cw + 4), gy0 = gy, hot = [0, 1].map((p) => (!p || two) && cs[p] == i && pick[p].length < 2), y = gy0 + (i / per | 0) * (cw + 4) - ((hot[0] || hot[1]) && rows < 2 ? 5 : 0);
      box2(x, y, cw, cw, OUT, 2);
      G.drawImage(port2(i, 124, 124), x, y, cw, cw);
      for (const p of [0, 1]) {
        const at = pick[p].indexOf(i);
        if (at >= 0) {
          G.fillStyle = p ? "#c93768e6" : "#137a70e6";
          G.fillRect(x, y + (p ? 0 : cw - 15), cw, 15);
          sm(two ? "P" + (p + 1) : at ? "Partner" : "Fighter", x + cw / 2, y + (p ? 12 : cw - 3), 13, "#fff", "center", cw - 4);
        }
        if (hot[p]) { G.strokeStyle = p ? "#ff9fc0" : "#8fffe4"; G.lineWidth = 3.5; const q2 = p ? 3 : -1; G.strokeRect(x + q2, y + q2, cw - 2 * q2, cw - 2 * q2); }
      }
      if (k > .8) reg(x - 2, rows > 1 ? y - 2 : gy - 6, cw + 4, rows > 1 ? cw + 4 : cw + 14, () => {
        const p = pick[0].length < 2 ? 0 : two ? 1 : 0;
        if (cs[p] == i) choose2(p, i);
        else { cs[p] = i; S.move(); }
      });
    });
    G.globalAlpha = k;
    tx2(pick[0].length < 2 ? (two ? "Player 1: " : "") + (pick[0].length ? "Choose your partner" : "Choose your fighter") : two && pick[1].length < 2 ? "Player 2: " + (pick[1].length ? "Choose your partner" : "Choose your fighter") : "Team set", VW / 2, 28 + TM, n ? 14 : 19, "#fff1d0", "center", 4, "head", VW - (n ? 110 : 220 + 2 * HM));
    const nm = (i, al) => {
      const x = al == "left" ? HM + (n ? 12 : 22) : VW - HM - (n ? 12 : 22), w = VW * (n ? .4 : .3);
      tx2(CH[i].n, x, gy - 26, n ? 17 : 22, "#7dff5a", al, 4, "head", w);
      sm(CH[i].tag, x, gy - 10, 14, "#fff1d0", al, w);
    };
    nm(L, "left");
    if (dim < .1) nm(RT, "right");
    const q = CH[solo && !two ? RT : L], ready = !(two ? pick[0].length > 1 && pick[1].length > 1 : pick[0].length > 1);
    if (!two) {
      const r = [["Special", q.sp.n], [q.custom ? "Forward + Special" : "Down + Special", q.sp2.n], ["Super", q.su.n]];
      if (n) sm(r.map((v) => v[1]).join("  |  "), VW / 2, 48, 13, "#ffd0a8", "center", VW - 30);
      else {
        panel(VW / 2 - 84, 44 + TM, 168, 112, "#0d2a4cd9", 3); G.strokeStyle = "#8fdcf4"; G.lineWidth = 1.5; G.strokeRect(VW / 2 - 81, 47 + TM, 162, 106);
      }
      if (!n) r.forEach((v, i) => { sm(v[0], VW / 2, 62 + TM + i * 34, 13, "#ffc48f", "center", 150); sm(v[1], VW / 2, 77 + TM + i * 34, 15, "#fff1d0", "center", 150); });
    }
    if (ready && k > .8) item2("Pick", VW / 2, gy - 44, 96, true, () => {
      const p = pick[0].length < 2 ? 0 : 1;
      choose2(p, cs[p]);
    }, 32);
    const back = () => { scene = "menu"; cur = 0; kz = Math.min(kz, 1); S.move(); };
    item2("Back", VW - HM - 46, 8 + TM, 74, false, back, 30);
    G.globalAlpha = 1;
    if (k > .5) for (const p of [0, 1]) {
      if (p && !two) continue;
      const e = ed[p];
      if (pick[p].length < 2) {
        if (e.x) {
          do cs[p] = (cs[p] + e.x + CH.length) % CH.length; while (pick[p].includes(cs[p]));
          S.move();
        }
        if (e.ok) choose2(p, cs[p]);
      }
      if (e.bk) {
        if (pick[p].length) { cs[p] = pick[p].pop(); S.move(); }
        else if (!p) { back(); return; }
      }
    }
    if (pick[0].length > 1 && (!two || pick[1].length > 1) && T > 45) {
      if (!two) {
        const r = shuf([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !pick[0].includes(i)));
        if (mode == "arcade") {
          tour = { i: 0, op: [r.slice(0, 2), r.slice(2, 4), r.slice(4, 6)] };
          sv.tour = { i: 0, me: pick[0], op: tour.op };
          save();
        }
        pick[1] = r.slice(0, 2);
      }
      stI = mode == "arcade" ? 0 : R() * 3 | 0;
      scene = "vs";
      T = 0;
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
      stand2(pick[p][1], x(n ? 118 : 196), n ? 250 : 290, n ? 1 : 1.35, d);
      stand2(pick[p][0], x(n ? 62 : 98), n ? 318 : 318, n ? 1.25 : 1.75, d);
    }
    g.save(); g.globalCompositeOperation = "lighter"; bolt(g, VW * .58, -5, VW * .42, VH + 5, "#ffb84a", 3.4, 30); if (T % 3) bolt(g, VW * .58, -5, VW * .42, VH + 5, "#ff3a5a", 2, 60); g.restore();
    blit2();
    logo("VS", VW / 2, n ? 200 : 206, n ? 62 : 92);
    for (const p of [0, 1]) {
      tx2(CH[pick[p][0]].n, p ? VW - 14 - HM : 14 + HM, 38, n ? 16 : 23, "#fff1d0", p ? "right" : "left", 4, "head", VW / 2 - 24 - HM);
      sm("with " + CH[pick[p][1]].n, p ? VW - 14 - HM : 14 + HM, 60, 16, "#fff1d0", p ? "right" : "left");
    }
    sm((tour ? "Match ".concat(tour.i + 1, " of 3, ") : "") + ST[stI].n, VW / 2, 346, 16, "#fff1d0", "center");
    reg(0, 0, VW, VH, () => T = 200);
    if (ed[0].ok || ed[1].ok) T = Math.max(T, 200);
    if (T > 130) newFight2(pick[0], pick[1]);
  },
  fight() {
    fight2();
    if (scene != "fight") return;
    if (LC.quiet) return;
    world2();
    blit2();
    hud2();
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
      G.fillStyle = "#04262bcc";
      G.fillRect(0, 0, VW, VH);
      if (showMoves) return moves2();
      tx2("Paused", VW / 2, 92, 36, "#ffd84a", "center", 5);
      ["Resume", "How to fight", "Quit match"].forEach((t, i) => item2(t, VW / 2, 120 + i * 52, 240, i == pcur, [() => paused = false, () => showMoves = true, quit2][i], 42));
    }
  },
  result() {
    T++;
    const w = A(winner), me = mode != "vs" && winner == 1, champ = tour && winner == 0 && tour.i == 2;
    backdrop2(me ? "#20383d" : "#e0902a", me ? "#28444a" : "#e89d36");
    stand2(w.id, VW / 2 + 30, 280, 1.15, 1, P.win);
    const p = teams[winner].m[1 - teams[winner].a];
    stand2(p.id, VW / 2 - 80, 280, 1.05, 1);
    blit2();
    tx2(champ ? "Tour champion" : mode == "vs" ? "Player ".concat(winner + 1, " wins") : me ? "Defeated" : "You win", VW / 2, 44, n2() ? 27 : 36, "#fff1d0", "center", 5);
    sm(w.c.n + " takes the match", VW / 2, 66, 16, "#fff1d0", "center");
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
          stI = tour.i;
          pick[1] = tour.op[tour.i];
        }
      }
      scene = "vs";
      T = 0;
    }, o = [[champ ? "Finish" : tour && winner == 0 ? "Next match" : "Rematch", next], ["Change team", () => go2(mode)], ["Menu", quit2]];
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
