// ---------- Four arenas with their own weather and disasters ----------
const arenaSky = (g, w, colors) => rect(g, 0, -TOPX, w, TOPX + 280, vgrad(g, -TOPX, 280, ...colors));
const arenaDeck = (g, w, colors, seam, seed) => {
  const rn = rng(seed);
  rect(g, 0, HZ - 2, w, 96, seam);
  persp(g, w, 48, (g, p) => {
    pg(g, p, jitter(colors[Math.floor(rn() * colors.length)], rn, .1), 0);
    line(g, [...p, p[0], p[1]], seam, 1.4);
    line(g, [p[0] + 3, p[1] + 2, p[2] - 3, p[3] + 2], "#ffffff22", 1);
  });
};
const nocturne = {
  mc: "#ff63bf", light: "#dca7ff", haze: "#352449",
  sky(g, w) {
    arenaSky(g, w, ["#120f2a", "#502139", "#b3434e"]);
    glow(g, w * .73, 87, 96, "255,144,112", .7);
    dot(g, w * .73, 87, 36, "#ffc39e");
  },
  far(g, w) {
    const rn = rng(2381);
    for (let x = -12; x < w;) {
      const a = 21 + rn() * 51, y = 54 + rn() * 139;
      rect(g, x, y, a, 276 - y, "#27233d");
      rect(g, x + a * .2, y - 12, a * .6, 15, "#27233d");
      rect(g, x + a * .48, y - 26, 2, 24, "#44304c");
      for (let row = y + 10; row < 262; row += 13) for (let j = x + 5; j < x + a - 4; j += 8) {
        if (rn() > .44) rect(g, j, row, 2.4, 5, rn() > .55 ? "#d49570" : "#927da4");
      }
      x += a + 4;
    }
  },
  mid(g, w) {
    const rn = rng(2383);
    stones(g, 0, 198, w, 78, "#383348", rn, 12, 31);
    for (const [k, y, c, word] of [[.19, 165, "#ff6cb9", "NOCTURNE"], [.39, 211, "#6dfaff", "METRO"], [.62, 171, "#ffa661", "ORBIT CAFE"], [.81, 204, "#93afff", "ARCADE"]]) {
      const x = w * k;
      rect(g, x - 34, y - 19, 68, HZ - y + 19, "#19192c");
      box3(g, x - 32, y, 64, 16, "#22182e", 1.6);
      glow(g, x, y + 8, 42, rgb(c), .7);
      tiny(g, word, x - 27, y + 4, c);
      line(g, [x - 30, y + 14, x + 30, y + 14], c, 2);
    }
    rect(g, 0, 266, w, 7, "#a26f90");
  },
  floor(g, w) {
    arenaDeck(g, w, ["#242337", "#343044", "#383246"], "#161626", 2389);
    for (const [k, c] of [[.25, "#fc61a744"], [.46, "#64f6ff55"], [.56, "#ffa46144"], [.72, "#a189ff44"]]) {
      const x = w * k;
      pg(g, [x - 12, 274, x + 13, 274, x + 53, 355, x - 36, 355], c, 0);
    }
  },
  live(g) {
    for (let i = 0; i < 70; i++) {
      const y = (i * 71 + T * (5 + i % 4)) % 275;
      const x = (i * 91 + (T * 2) % (VW + 40) + y * .22) % (VW + 40) - 20;
      line(g, [x, y, x - 3, y - 12], i % 5 ? "#afbfff65" : "#f9e4ffad", 1);
      if (i % 6 === 0) ringAt(g, x, 291 + i % 31, 3 + (y % 20) * .4, 2, "#a6b6f066", 1);
    }
  }
};
nocturne.still = nocturne.live;

// ---------- Briarspire Academy ----------
const courtWindow = (g, x, y, a, h, stone, glass) => {
  gothic(g, x, y, a + 3, h + 3);
  g.fillStyle = stone; g.fill();
  gothic(g, x, y + 5, a, h - 5);
  g.fillStyle = "#20233a"; g.fill();
  g.save(); g.clip();
  rect(g, x - a, y + 6, a * 2, h - 4, glass);
  for (let jy = y + 14; jy < y + h; jy += 11) {
    pg(g, [x - a, jy, x, jy - 9, x + a, jy, x, jy + 8], (jy | 0) % 2 ? "#e0ad68" : "#9e6da0", 1);
    line(g, [x - a, jy + 6, x + a, jy + 6], "#43374d", 1);
  }
  line(g, [x, y + 5, x, y + h], "#43374d", 1.8);
  g.restore();
  rect(g, x - a - 4, y + h, a * 2 + 8, 3, stone);
};
const academyRoof = (g, x, y, w, h, color) => {
  const pts = [x - 6, y, x + w * .18, y - h, x + w * .82, y - h, x + w + 6, y];
  pg(g, pts, color, 2);
  for (let i = 1; i < 7; i++) {
    const k = i / 7;
    line(g, [lerp(pts[0], pts[2], k), y - h * k, lerp(pts[6], pts[4], k), y - h * k], "#9e82924d", 1.2);
  }
  line(g, [pts[2], pts[3], pts[4], pts[5]], "#b08e91", 2.1);
};
const academyTower = (g, x, y, a, base, rn, glass) => {
  const stone = "#9b8d77";
  stones(g, x - a, y, a * 2, base - y, stone, rn, 7, 19);
  pg(g, [x - a - 4, y + 2, x + 4, y - a * 2.5, x + a + 4, y + 2], "#394255", 2);
  pg(g, [x - a, y - 1, x + 4, y - a * 2.41, x + 4, y - 1], "#626576", 0);
  for (let i = 1; i < 6; i++) {
    const k = i / 6;
    line(g, [x + 4 - (a + 6) * k, y - a * 2.5 * (1 - k), x + 4 + a * k, y - a * 2.5 * (1 - k)], "#888192", 1);
  }
  line(g, [x + 4, y - a * 2.5, x + 4, y - a * 2.5 - 11], "#493948", 1.6);
  dot(g, x + 4, y - a * 2.5 - 10, 2.5, "#ddba72");
  rect(g, x + a * .55, y + 3, a * .45, base - y - 3, "#38314255");
  for (let wy = y + 10; wy < base - 20; wy += 35) courtWindow(g, x, wy, a * .28, 23, "#c1ad90", glass);
  for (const by of [y + 4, base - 10]) box3(g, x - a - 3, by, a * 2 + 6, 5, "#ad9b83", 1.2);
};
const academyTree = (g, x, y, z, tint) => {
  g.save(); g.translate(x, y); g.scale(z, z);
  line(g, [0, 0, -2, -26, 1, -48], "#584337", 4);
  for (const [dx, dy, r] of [[-12,-26,12],[10,-28,14],[0,-43,14],[-9,-37,11],[9,-46,10],[1,-54,8]]) {
    dot(g, dx + 2, dy + 3, r, "#304534");
    dot(g, dx - 2, dy - 2, r * .84, tint);
    dot(g, dx - 4, dy - 5, r * .48, shade2(tint, .22));
  }
  g.restore();
};
const spellCourt = (chaos) => ({
  mc: chaos ? "#e09aff" : "#a9c990", light: chaos ? "#dcc0ff" : "#fff4d6", haze: "#577a85",
  sky(g, w) {
    arenaSky(g, w, chaos ? ["#191937", "#564666", "#a3839e"] : ["#2d4f78", "#77a9ca", "#f3dca8"]);
    glow(g, w * .72, 64, 134, chaos ? "197,140,232" : "255,228,179", .75);
    const rn = rng(2411);
    for (let j = 0; j < 3; j++) {
      const p = [0, 275];
      for (let x = 0; x <= w + 20; x += 20) p.push(x, 126 + j * 23 + Math.sin(x * .013 + j * 3) * 31 + rn() * 14);
      pg(g, [...p, w, 275], ["#718b9e", "#54797b", "#3e6361"][j], 0);
    }
    for (let i = 0; i < 14; i++) {
      const x = rn() * w, y = 59 + rn() * 88;
      brush(g, x - 65, y, x + 10, y - 12, x + 76, y, 5 + rn() * 10, chaos ? "#bda6d044" : "#fff2d967");
    }
  },
  far(g, w) {
    const rn = rng(2417), c = w / 2, glass = chaos ? "#ab68df" : "#577f9a";
    for (let i = -7; i <= 7; i++) {
      const x = c + i * 61, y = 207 - rn() * 31;
      if (Math.abs(i) > 2) academyTower(g, x, y, 12 + rn() * 9, 267, rn, glass);
    }
    // The main hall has a nave, rose window and a deep entrance behind the colonnade.
    const x = c - 162, y = 122, a = 292;
    stones(g, x, y, a, 142, "#a69780", rn, 7, 22);
    academyRoof(g, x, y + 4, a, 46, "#3f4b61");
    pg(g, [x + 96, 264, x + 96, 115, x + 146, 67, x + 196, 115, x + 196, 264], "#c0ad91", 2);
    pg(g, [x + 103, 115, x + 146, 76, x + 189, 115], "#746780", 1.5);
    for (const r of [21, 15, 9]) ringAt(g, x + 146, 132, r, r, r === 21 ? "#e1ccb0" : glass, r === 21 ? 4 : 3);
    for (let i = 0; i < 8; i++) {
      const theta = i * TAU / 8;
      line(g, [x + 146, 132, x + 146 + Math.cos(theta) * 19, 132 + Math.sin(theta) * 19], "#3b3a51", 1.5);
    }
    courtWindow(g, x + 146, 170, 25, 88, "#e0c9aa", "#474357");
    for (const dx of [30, 73, 220, 263]) {
      courtWindow(g, x + dx, 139, 12, 63, "#d3bd9c", glass);
      pg(g, [x + dx + 16, 258, x + dx + 18, 182, x + dx + 22, 169, x + dx + 26, 239, x + dx + 36, 258], "#8b7d6e", 1.4);
      line(g, [x + dx + 19, 184, x + dx + 18, 249], "#d1b997", 2);
    }
    for (const [dx, yy, ww] of [[-224,119,22],[-119,92,26],[102,108,19],[174,92,25],[228,139,18]]) {
      academyTower(g, c + dx, yy, ww, 264, rn, glass);
    }
  },
  mid(g, w) {
    const c = w / 2, rn = rng(2437);
    rect(g, 0, 253, w, 25, "#516946");
    for (const d of [-1, 1]) {
      for (let i = 0; i < 5; i++) academyTree(g, c + d * (171 + i * 70), 253, .81 + rn() * .44, chaos ? "#4f664f" : "#648556");
      const x = d < 0 ? c - 282 : c + 107;
      box3(g, x, 251, 177, 14, "#746f64", 1.6);
      for (let i = 0; i < 4; i++) {
        const a = x + 16 + i * 45;
        gothic(g, a, 205, 16, 47); g.strokeStyle = "#bbac8f"; g.lineWidth = 5; g.stroke();
        pillar(g, a - 19, 220, 6, 33, "#aaa086", 2);
      }
      roofRail(g, x - 4, 201, 185);
    }
    for (const [r, y, col] of [[92, 266, "#565e6b"], [87, 262, "#d0c6b4"], [79, 261, "#3c8291"], [52, 257, "#9ec5bc"]]) {
      g.beginPath(); g.ellipse(c, y, r, r * .15, 0, 0, TAU);
      g.fillStyle = col; g.fill();
    }
    pillar(g, c - 7, 233, 14, 28, "#aaad9f", 3);
    ringAt(g, c, 235, 24, 6, "#e6d8bb", 4);
    pg(g, [c - 6, 233, c - 6, 219, c, 211, c + 6, 219, c + 6, 233], "#cbbda1", 1.4);
    for (const dx of [-134, -101, 105, 144]) {
      const x = c + dx;
      line(g, [x, 269, x, 233], "#564943", 3);
      box3(g, x - 5, 224, 10, 12, "#dca761", 1.4);
      glow(g, x, 230, 15, "255,199,117", .7);
    }
  },
  floor(g, w) {
    const c = w / 2;
    arenaDeck(g, w, ["#6c7780", "#88908a", "#9a9386"], "#515762", 2423);
    for (const [r, color] of [[189, "#3d5258"], [181, "#c0ab88"], [153, "#788b86"], [124, "#c0ab88"]]) ringAt(g, c, 329, r, r * .225, color, 2.5);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, x = c + Math.cos(a) * 167, y = 329 + Math.sin(a) * 38;
      pg(g, [x - 7, y, x, y - 4, x + 7, y, x, y + 4], "#c9b18c", 1);
    }
  },
  live(g, w, X) {
    const x = X(w * .5, .64), color = chaos ? "#deb0ff" : "#b7f4ff";
    for (const d of [-1, 1]) {
      curve(g, x, 218, x + d * 34, 204, x + d * 55, 261, color, 1.8);
      curve(g, x + d * 4, 232, x + d * 20, 226, x + d * 31, 256, color, 1.3);
    }
    for (let i = 0; i < (chaos ? 22 : 11); i++) {
      const q = (T * .011 + i * .137) % 1, a = T * .022 + i * 2.4;
      const y = 254 - q * (chaos ? 175 : 37), px = x + Math.sin(a) * (8 + q * (chaos ? 133 : 58));
      dot(g, px, y, 1.4 + q * 2, color);
      if (chaos && i % 4 === 0) ringAt(g, px, y, 9 + q * 8, 4 + q * 4, "#c386f0", 1.6);
    }
    if (chaos) {
      bloom(g, x, 226, 76, "#b967fb", .64);
      for (const d of [-1, 1]) if (T % 80 < 24) bolt(g, x, 249, x + d * 111, 134, "#e4abff", 2.2, 18);
    }
  }
});
const roofRail = (g, x, y, w) => {
  box3(g, x, y, w, 7, "#a79b83", 1.5);
  for (let dx = 4; dx < w - 4; dx += 14) box3(g, x + dx, y - 6, 8, 6, "#b9a88e", 1.1);
};

// ---------- Dawnspan Bridge ----------
const rainbowLanes = ["#e96f73", "#e7a461", "#e8cc72", "#6bc997", "#69b8e9", "#a386dd"];
const dawnRoof = (g, x, y, a, h, brass) => {
  pg(g, [x - a - 4, y, x - a * .6, y - h * .38, x - a * .21, y - h * .72, x, y - h, x + a * .62, y - h * .42, x + a + 4, y], "#34475f", 1.7);
  pg(g, [x - a, y - 2, x - a * .55, y - h * .43, x, y - h + 2, x + a * .13, y - h * .64, x - a * .35, y - 1], "#65787d", 0);
  line(g, [x - a - 3, y, x, y + 2, x + a + 3, y], brass, 2.5);
  line(g, [x, y - h + 3, x, y - h - 9, x + 6, y - h - 11, x + 11, y - h - 8], brass, 1.9);
};
const dawnHall = (g, x, y, a, h, roof, salt) => {
  const brass = "#efc17b", timber = salt % 2 ? "#9b634b" : "#b58257";
  box3(g, x - a, y, a * 2, h, timber, 1.6);
  pg(g, [x + a * .48, y + 2, x + a - 1, y + 2, x + a - 1, y + h, x + a * .48, y + h], "#4a314653", 0);
  for (let dx = -a + 6; dx < a - 4; dx += 9) line(g, [x + dx, y + 4, x + dx, y + h], "#d29b644d", 1);
  for (let wy = y + 8; wy < y + h - 5; wy += 15) {
    for (let dx = -a + 10; dx < a - 4; dx += 15) {
      rect(g, x + dx - 2, wy, 6, 9, "#513a49");
      rect(g, x + dx, wy + 2, 2, 5, (dx + wy + salt) % 5 ? "#ffda91" : "#86dcef");
    }
  }
  dawnRoof(g, x, y, a, roof, brass);
  line(g, [x - a, y + h, x + a, y + h], "#e0b171", 2.5);
};
const dawnSpan = (chaos) => ({
  mc: "#ffd97e", light: "#ffe4ba", haze: "#876989",
  sky(g, w) {
    arenaSky(g, w, chaos ? ["#10162f", "#4b3566", "#d07d83"] : ["#0e2343", "#4c628f", "#f1b797"]);
    const rn = rng(2519), px = w * .74, py = 65;
    for (let i = 0; i < 112; i++) {
      const x = rn() * w, y = -30 + rn() * 146, r = .5 + rn() * 1.4;
      dot(g, x, y, r, i % 3 ? "#dfccffa8" : "#ffe6a6");
    }
    glow(g, px, py, 157, "255,140,145", .51);
    g.save(); g.translate(px, py); g.rotate(-.23);
    ringAt(g, 0, 0, 125, 22, "#fac4a381", 5);
    ringAt(g, 0, 0, 139, 28, "#eacdf077", 2);
    orb3(g, 0, 0, 48, "#c78383");
    g.beginPath(); g.ellipse(0, 0, 125, 22, 0, 0, Math.PI); g.strokeStyle = "#ffe0b9b0"; g.lineWidth = 3.3; g.stroke();
    g.restore();
    orb3(g, w * .22, 78, 16, "#9eafe4");
    for (let j = 0; j < 5; j++) {
      const sky = [], bottom = [];
      for (let x = -20; x < w + 40; x += 26) {
        const y = 146 + j * 13 + Math.sin(x * .007 + j) * 32 + Math.sin(x * .017) * 11;
        sky.push(x, y); bottom.unshift(x, y + 12 + j * 2);
      }
      pg(g, [...sky, ...bottom], j % 2 ? "#baf3e642" : "#e1abeb59", 0);
    }
  },
  far(g, w) {
    const c = w / 2, x = c + 76, rn = rng(2521);
    // A floating basalt shelf carries the capital, with a second ridge behind it.
    for (let r = 0; r < 2; r++) {
      const p = [];
      for (let j = 0; j <= 23; j++) p.push(j * w / 23, 235 + 22 * r - rn() * (29 - 8 * r));
      pg(g, [...p, w, 292, 0, 292], r ? "#493956" : "#51496e", 0);
    }
    pg(g, [x - 111, 246, x - 105, 155, x - 77, 121, x - 40, 103, x - 25, 88, x - 32, 56, x - 20, 34, x + 12, 24, x + 35, 41, x + 37, 71, x + 29, 99, x + 70, 112, x + 105, 142, x + 121, 246], "#594761", 2.4);
    pg(g, [x - 102, 155, x - 75, 123, x - 36, 106, x - 17, 84, x - 26, 55, x - 15, 38, x + 12, 29, x + 18, 50, x + 9, 80, x - 8, 116, x - 55, 156], "#a1828a", 0);
    pg(g, [x - 24, 56, x - 8, 61, x - 3, 67, x - 21, 63], chaos ? "#ffd29a" : "#d0b4bc", 0);
    pg(g, [x + 9, 65, x + 28, 54, x + 31, 63, x + 13, 71], chaos ? "#ffd29a" : "#c3a9b6", 0);
    line(g, [x + 1, 58, x - 5, 77, x + 8, 81, x - 1, 91, x + 17, 94], "#3a334e", 2.2);
    for (let i = 0; i < 7; i++) line(g, [x - 88 + i * 26, 139, x - 48 + i * 18, 173, x - 38 + i * 14, 226], "#c5a7af55", 3);
    for (let i = -9; i <= 9; i++) {
      const a = 13 + rn() * 10, h = 28 + rn() * 37, px = c + i * 47;
      dawnHall(g, px, 235 - h + rn() * 14, a, h, 22 + rn() * 31, i);
    }
  },
  mid(g, w) {
    const c = w / 2, x = c - 67;
    // Palace terraces, copper roofs, rune banners and the outer ramparts.
    pg(g, [x - 190, 270, x - 135, 234, x + 140, 234, x + 195, 269], "#654856", 2);
    for (let i = 0; i < 5; i++) box3(g, x - 120 + i * 11, 252 - i * 5, 240 - i * 22, 7, i % 2 ? "#b77c54" : "#c79464", 1.4);
    dawnHall(g, x - 88, 171, 34, 64, 53, 1);
    dawnHall(g, x + 87, 162, 32, 72, 57, 2);
    dawnHall(g, x, 153, 52, 82, 67, 3);
    dawnHall(g, x, 185, 77, 50, 42, 4);
    gothic(g, x, 187, 19, 49); g.fillStyle = "#433241"; g.fill();
    line(g, [x, 188, x, 234], "#d3a172", 2);
    for (const d of [-1, 1]) {
      const a = x + d * 43;
      pillar(g, a - 5, 185, 10, 49, "#dfbd83", 3);
      pg(g, [a - 14, 192, a + 14, 192, a + 14, 223, a, 216, a - 14, 223], "#336a79", 1.4);
      rune(g, a, 204, 6, 2, "#ffe5a2");
      for (let i = 0; i < 5; i++) {
        const px = c + d * (179 + i * 55);
        box3(g, px - 26, 236 + (i % 2) * 4, 52, 28, "#795464", 1.5);
        for (let j = -2; j <= 2; j++) rect(g, px + j * 10 - 2, 246, 4, 9, "#e7b77e");
        if (i % 2 === 0) dawnHall(g, px, 223, 16, 41, 26, i);
      }
      const spill = c + d * 252;
      pg(g, [spill - 10, 248, spill + 8, 248, spill + 20, 278, spill - 14, 278], "#80cddf", 0);
      line(g, [spill - 4, 250, spill - 7, 266, spill - 4, 278], "#e0fff1", 2.5);
    }
    for (let i = -7; i <= 7; i++) {
      const px = c + i * 56;
      box3(g, px - 8, 252, 16, 25, "#443e60", 1.5);
      pg(g, [px - 10, 251, px, 243, px + 10, 251, px, 259], "#d8a46f", 1.2);
      dot(g, px, 252, 2.5, "#ffedac");
    }
    line(g, [0, 257, w, 257], "#bd886b", 2);
    line(g, [0, 268, w, 268], "#5e485c", 3);
  },
  floor(g, w) {
    const c = w / 2;
    rect(g, 0, HZ - 2, w, 94, "#35304c");
    rainbowLanes.forEach((color, i) => {
      const a = i - 3;
      pg(g, [c + a * 69, HZ, c + (a + 1) * 69, HZ, c + (a + 1) * w * .24, 367, c + a * w * .24, 367], color, 0);
      line(g, [c + a * 69, HZ, c + a * w * .24, 367], "#ffead58c", 2.2);
    });
    for (let y = HZ + 8; y < 364; y += 14) {
      rect(g, 0, y, w, 2, "#27254481");
      for (let dx = -240; dx <= 240; dx += 48) {
        const x = c + dx * (1 + (y - HZ) / 90);
        pg(g, [x - 8, y - 2, x, y - 5, x + 8, y - 2, x, y + 1], "#fff2ce85", 0);
      }
    }
    fadeFloor(g, w, "#fff0c659", "#201d3978");
  },
  live(g, w, X) {
    const palace = X(w * .5 - 67, .64), titan = X(w * .5 + 76, .3);
    for (let i = 0; i < (chaos ? 19 : 10); i++) {
      const q = (T * .008 + i * .137) % 1, x = palace + Math.sin(i * 6) * (65 + 160 * q);
      const y = 247 - q * 91, color = rainbowLanes[i % 6];
      if (chaos) pg(g, [x - 4, y, x + 3, y - 6, x + 7, y + 3], color, 1);
      else dot(g, x, y, 1.4 + q, color);
    }
    // Lantern skiffs travel beyond the outer parapet.
    for (let i = 0; i < 2; i++) {
      const x = (T * (.46 + i * .19) + i * 232) % (VW + 140) - 70, y = 97 + i * 51;
      pg(g, [x - 20, y, x + 13, y + 1, x + 28, y - 8, x + 11, y + 7, x - 12, y + 6], "#6e5576", 1);
      pg(g, [x, y, x, y - 17, x + 13, y - 12, x + 11, y], "#d1aaa0", 1);
      glow(g, x - 17, y + 4, 12, "120,214,255", .68);
    }
    if (chaos) {
      if (T % 96 < 24) for (const d of [-1, 1]) bolt(g, titan + d * 24, 84, palace + d * 137, 239, "#ffe7a3", 2.6, 20);
      bloom(g, palace, 239, 79, "#ff9858", .65);
    }
  }
});



const relayStation = (mode) => {
  const invasion = mode === "incursion", alarm = mode !== "normal";
  const marker = alarm ? "#ff7460" : "#7ae2ff";
  return {
    mc: marker, light: alarm ? "#ffb5aa" : "#ccecff", haze: "#465b73",
    sky(g, w) {
      arenaSky(g, w, ["#090b20", "#111a37", "#202b48"]);
      const rn = rng(2473);
      for (let i = 0; i < 140; i++) dot(g, rn() * w, rn() * 235, .7 + rn(), "#c7d9ee");
      orb3(g, w * .52, 136, invasion ? 91 : 54, invasion ? "#ae594b" : "#477dba");
      if (invasion) for (let i = 0; i < 7; i++) {
        const x = w * .25 + i * w * .083, y = 68 + i * 27 % 99;
        pg(g, [x - 25, y - 2, x + 5, y - 9, x + 24, y, x + 4, y + 7], "#342738", 1.6);
        line(g, [x - 20, y, x + 8, y + 2], "#ff755a", 2);
      }
    },
    far(g, w) {
      for (const [y,h,c] of [[-TOPX, TOPX + 58, "#394a5a"], [217, 62, "#465564"]]) rect(g, 0, y, w, h, c);
      for (const y of [54, 216, 257]) {
        rect(g, 0, y, w, 5, "#182630");
        rect(g, 0, y + 4, w, 2, marker);
      }
    },
    mid(g, w) {
      for (let i = -4; i <= 4; i++) {
        const x = w / 2 + i * 128;
        pg(g, [x - 47, -TOPX, x - 29, 53, x - 15, 80, x - 15, 193, x - 40, 229, x - 46, 274, x + 29, 274, x + 22, 233, x + 16, 200, x + 16, 76, x + 31, 54, x + 47, -TOPX], "#99a9b5", 2.6);
        line(g, [x - 25, 2, x - 3, 68, x - 3, 211, x - 22, 255], "#40576a", 8);
        line(g, [x + 8, 94, x + 8, 152], marker, 3);
        for (let j = 0; j < 4; j++) rect(g, x - 17 + j * 7, 238, 4, 15, "#313f52");
        box3(g, x + 35, 228, 55, 27, "#283a4c", 2);
        line(g, [x + 43, 241, x + 80, 241], marker, 2);
      }
    },
    floor(g, w) {
      arenaDeck(g, w, ["#465564", "#576574", "#617283"], "#253340", 2477);
      for (const d of [-1, 1]) line(g, [w / 2 + d * 92, HZ, w / 2 + d * 172, 362], marker, 3);
    },
    live(g, w, X) {
      for (let i = -3; i <= 3; i++) {
        const x = X(w / 2 + i * 128, .64);
        bloom(g, x, 124, 19, marker, alarm ? .3 + Math.abs(Math.sin(T * .055 + i)) * .65 : .4);
        if (mode === "chaos" && (T + i * 15 + 160) % 80 < 18) {
          bolt(g, x + 8, 47, x + 54, 106, "#c7edff", 2.1, 13);
          for (let j = 0; j < 4; j++) dot(g, x + j * 9, 103 + (T + j * 11) % 63, 2, "#ffc47c");
        }
        if (invasion && (T + i * 19 + 160) % 90 < 28) line(g, [x + 23, 126, x + 90, 111], "#ff9b73", 2.2);
      }
    }
  };
};

const newArenas = [
  ["Nocturne District", [
    { n: "Rainy night", scene: nocturne },
    { n: "Incursion", scene: chaosOf(nocturne, { px: .63, py: 68, sky: ["#170c2a", "#64213f", "#bd5658"], grade: "#6b3447", haze: "#5d354e", fires: [[.32, 244, .65], [.71, 233, .8]], rubble: [.28, .78], seed: 2491 }) }
  ]],
  ["Briarspire Academy", [{ n: "Normal day", scene: spellCourt(false) }, { n: "Chaos", scene: spellCourt(true) }]],
  ["Dawnspan Bridge", [{ n: "Normal", scene: dawnSpan(false) }, { n: "Chaos", scene: dawnSpan(true) }]],
  ["Argent Relay", [{ n: "Normal", scene: relayStation("normal") }, { n: "Incursion", scene: relayStation("incursion") }, { n: "Chaos", scene: relayStation("chaos") }]]
];
for (const [n, variants] of newArenas) {
  const arena = { n };
  for (const { scene } of variants) {
    scene.still = n === "Nocturne District" ? nocturne.live : scene.live;
  }
  mapTypes(arena, variants);
  ST.push(arena);
}

