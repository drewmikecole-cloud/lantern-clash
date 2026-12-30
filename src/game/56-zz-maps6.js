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

const spellCourt = (chaos) => ({
  mc: chaos ? "#e09aff" : "#8de2ac", light: chaos ? "#d0a8ff" : "#fff5dc", haze: "#708a96",
  sky(g, w) {
    arenaSky(g, w, chaos ? ["#242443", "#655070", "#aa7287"] : ["#294769", "#80b0cb", "#e6d8b7"]);
    const rn = rng(2411);
    for (let j = 0; j < 2; j++) {
      const p = [0, 275];
      for (let x = 0; x <= w + 20; x += 20) p.push(x, 132 + j * 26 + Math.sin(x * .011 + j * 3) * 29 + rn() * 14);
      pg(g, [...p, w, 275], j ? "#4f7068" : "#637b85", 0);
    }
  },
  far(g, w) {
    const rn = rng(2417);
    stones(g, w * .14, 158, w * .73, 119, "#8f8572", rn, 9, 22);
    for (const [k, h, a] of [[.16, 119, 26], [.31, 175, 34], [.47, 129, 24], [.63, 202, 32], [.78, 146, 25], [.89, 108, 20]]) {
      const x = w * k, y = 254 - h;
      stones(g, x - a, y, a * 2, h + 23, "#9f9382", rn, 9, 16);
      pg(g, [x - a - 5, y, x - a * .67, y - 15, x + 4, y - 56, x + a * .83, y - 14, x + a + 5, y], "#403552", 1.7);
      line(g, [x + 4, y - 54, x - 14, y - 3], "#a0768d", 2);
      for (let wy = y + 12; wy < 232; wy += 26) {
        gothic(g, x, wy, 6, 18);
        g.fillStyle = chaos && (wy | 0) % 3 ? "#b768ef" : "#42394a";
        g.fill();
      }
    }
  },
  mid(g, w) {
    const x = w * .5;
    rect(g, 0, 250, w, 27, "#50664e");
    for (let j = 0; j < 25; j++) dot(g, j * w / 24, 250, 9 + j % 4 * 2, "#536e49");
    for (const [a, y] of [[84, 265], [67, 259], [49, 251]]) {
      ringAt(g, x, y, a, 8, "#e0cec0", 5);
      rect(g, x - 5, y - 8, 10, 9, "#b9ab99");
    }
    for (const k of [.21, .35, .65, .79]) {
      const bx = w * k;
      line(g, [bx, 265, bx, 222], "#4f4846", 4);
      dot(g, bx, 222, 5, "#fff0bd");
    }
  },
  floor(g, w) { arenaDeck(g, w, ["#88857e", "#a4a197", "#92988d"], "#555653", 2423); },
  live(g, w, X) {
    const x = X(w * .5, .64);
    for (let i = 0; i < (chaos ? 20 : 8); i++) {
      const q = (T * .009 + i * .137) % 1, a = T * .022 + i * 2.4;
      const y = 250 - q * (chaos ? 164 : 33);
      const px = x + Math.sin(a) * (6 + q * (chaos ? 110 : 23));
      dot(g, px, y, 1.8 + q * 2, chaos ? "#deb0ff" : "#adf3ff");
      if (chaos && i % 4 === 0) ringAt(g, px, y, 9 + q * 9, 4 + q * 4, "#c386f0", 1.6);
    }
    if (chaos) {
      bloom(g, x, 226, 78, "#b967fb", .65);
      for (const d of [-1, 1]) if (T % 80 < 24) bolt(g, x, 249, x + d * 90, 139, "#e4abff", 2.2, 18);
    }
  }
});

const rainbowLanes = ["#e96f73", "#e7a461", "#e8cc72", "#6bc997", "#69b8e9", "#a386dd"];
const dawnSpan = (chaos) => ({
  mc: "#ffd97e", light: "#ffe2ad", haze: "#9d727e",
  sky(g, w) {
    arenaSky(g, w, chaos ? ["#171e47", "#6d456b", "#e08b7e"] : ["#19365a", "#666692", "#ffd39d"]);
    orb3(g, w * .74, 49, 23, "#ffdbab");
    for (let i = 0; i < 9; i++) {
      const x = (i * .172 % 1) * w;
      brush(g, x - 98, 120 + i * 14, x, 122 + i * 14, x + 124, 106 + i * 14, 10 + i % 3 * 4, "#ffd1ad4d");
    }
  },
  far(g, w) {
    const x = w * .5;
    // Kronos is a mountain-sized titan rising behind the temple.
    pg(g, [x - 123, 247, x - 112, 143, x - 82, 104, x - 38, 88, x - 29, 70, x - 34, 38, x - 21, 14, x + 11, 6, x + 35, 25, x + 40, 66, x + 29, 85, x + 86, 104, x + 115, 149, x + 125, 247], "#544f72", 2);
    pg(g, [x - 112, 145, x - 77, 109, x - 33, 94, x - 23, 72, x - 27, 38, x - 15, 20, x + 10, 11, x + 18, 35, x + 12, 65, x - 8, 108, x - 61, 159], "#8e7990", 0);
    pg(g, [x - 26, 45, x - 7, 48, x - 2, 54, x - 25, 51, x + 10, 55, x + 30, 47, x + 31, 55, x + 9, 60], chaos ? "#ffd29a" : "#bbabbd", 0);
    line(g, [x + 1, 48, x - 5, 67, x + 7, 71, x + 0, 83, x + 17, 88], "#3a334e", 2);
    for (let i = 0; i < 6; i++) line(g, [x - 80 + i * 26, 120, x - 50 + i * 20, 167, x - 38 + i * 14, 221], "#a091ab55", 3);
  },
  mid(g, w) {
    const x = w * .5;
    pg(g, [x - 149, 263, x - 108, 223, x + 111, 223, x + 153, 263], "#534364", 2);
    box3(g, x - 80, 214, 160, 27, "#ad795d", 2);
    for (let i = -3; i <= 3; i++) pillar(g, x + i * 20 - 5, 173, 10, 47, "#e1b879", 2);
    pg(g, [x - 90, 177, x, 142, x + 90, 177], "#e4ae79", 2);
    pg(g, [x - 65, 172, x, 149, x + 65, 172], "#ad6e5e", 1.5);
    dot(g, x, 163, 6, "#fff2a6");
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) {
      const px = x + d * (104 + i * 18), y = 185 + i * 7;
      pg(g, [px - 7, 242, px - 5, y, px, y - 19, px + 5, y, px + 7, 242], "#bb8969", 1.4);
    }
  },
  floor(g, w) {
    const c = w / 2;
    rect(g, 0, HZ - 2, w, 94, "#333251");
    rainbowLanes.forEach((color, i) => {
      const a = i - 3;
      pg(g, [c + a * 69, HZ, c + (a + 1) * 69, HZ, c + (a + 1) * w * .24, 367, c + a * w * .24, 367], color, 0);
      line(g, [c + a * 69, HZ, c + a * w * .24, 367], "#fff0dc62", 2);
    });
    for (let y = HZ + 6; y < 364; y += 13) rect(g, 0, y, w, 2, "#27254458");
    fadeFloor(g, w, "#fff0c65c", "#24204488");
  },
  live(g, w, X) {
    if (!chaos) return;
    const x = X(w * .5, .3);
    for (let i = 0; i < 15; i++) {
      const q = (T * .009 + i * .139) % 1, px = x + Math.sin(i * 6) * (35 + 140 * q);
      const y = 246 - q * 89;
      pg(g, [px - 5, y, px + 3, y - 6, px + 8, y + 3], rainbowLanes[i % 6], 1);
    }
    if (T % 96 < 24) for (const d of [-1, 1]) bolt(g, x + d * 26, 87, x + d * 134, 240, "#ffe7a3", 2.6, 20);
    bloom(g, x, 239, 73, "#ff9858", .65);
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

