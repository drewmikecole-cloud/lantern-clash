// The fighter creator screen: photo, part pickers, colors, undo, compare, touch and controller control.
const setMode = (m) => { mode = m; };
const BUILD_ID = "__BUILD__";
const Ed = (() => {
  const root = $("cr"), pane = $("cpane"), pv = $("cpv"), ref = $("cref");
  const LOOKTABS = [["find", "\u2315 Find"], ["outfits", "Outfits"], ["photo", "Photo"], ["body", "Body"], ["limbs", "Limbs"], ["face", "Face"], ["eyes", "Eyes"], ["hair", "Hair"], ["gear", "Headgear"], ["masks", "Masks"], ["top", "Clothes"], ["coats", "Coats"], ["arms", "Arms"], ["legs", "Legs"], ["armor", "Armor"], ["fire", "Flames"], ["smoke", "Smoke"], ["back", "Back"], ["finish", "Finishes"], ["emblem", "Emblems"]], MOVETABS = [["find", "⌕ Find"], ["buttons", "Buttons"], ["classes", "● Classes"], ["copy", "Copy moves"], ["powers", "● Powers"], ["weapon", "Weapon"], ["mount", "Mounts"], ["super", "Super"], ["shield", "Shield"], ["fx", "Effects"], ["magic", "● Magic"], ["rings", "● Rings"], ["elements", "● Elements"], ["gadgets", "● Gadgets"], ["force", "● Force"], ["shielder", "● Shields"], ["blade", "● Swords"], ["archer", "● Archery"], ["shifter", "● Shapeshift"], ["brute", "● Brute"], ["speed", "● Speedster"], ["symb", "● Symbiote"], ["feral", "● Berserker"], ["prowl", "● Prowler"], ["stone", "● Gauntlet"], ["elast", "● Stretch"], ["metal", "● Metal"], ["trick", "● Illusion"], ["stingtail", "\u25cf Stinger"], ["flamechain", "\u25cf Chain Warden"], ["rig", "\u25cf Rig Pilot"], ["gunner", "\u25cf Gunner"], ["prism", "\u25cf Prism Sight"], ["ember", "\u25cf Ember Brawler"], ["wiz", "● Wizard"], ["human", "● Superhuman"], ["forms", "● Forms"], ["style", "Style"], ["motion", "Animations"], ["move", "Movement"]];
  let cur = 0, mode = "fighters", tab = "photo", photo = null, compare = false, busy = false, armed = -1, act = 0, past = [], next = [], lastKey = "", lastAt = 0, hold = 0, jobs = [], bslot = -1;
  const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const a in p) if (a in e && !a.startsWith("aria") && a != "role" && a != "list") e[a] = p[a]; else e.setAttribute(a, p[a]); e.append(...k.flat().filter((v) => v != null)); return e; };
  const btn = (text, onclick, p = {}) => el("button", { type: "button", onclick, ...p }, text), D = () => customs[cur], L = () => D().look, M1 = () => D().moves, say3 = (t) => { $("cmsg").textContent = t; };
  // ----- changes, undo, redo -----
  const store = () => { install(); if (!saveC()) say3("This browser can't save. Your fighter lasts until you close the page."); };
  const change = (fn, key = "") => { const now = performance.now(); if (!key || key != lastKey || now - lastAt > 900) { past.push(JSON.stringify(D())); if (past.length > 80) past.shift(); } lastKey = key; lastAt = now; next = []; fn(); store(); tools(); };
  const step2 = (from, to) => { if (!from.length) return; to.push(JSON.stringify(D())); customs[cur] = cleanC(JSON.parse(from.pop())); lastKey = ""; store(); draw(); };
  const undo = () => step2(past, next), redo = () => step2(next, past);
  const any = (a) => a[R() * a.length | 0], tint = (s0, s1, l0, l1) => { const h = R() * 6, s = lerp(s0, s1, R()), l = lerp(l0, l1, R()), a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h * 2) % 12; return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
  const random = () => change(() => {
    if (mode == "moves") { const m = M1(); m.style = any(OPTS.style); m.su = any(OPTS.su); m.fx = any(OPTS.fx.slice(0, 5)); m.wp = R() < .4 ? "none" : any(OPTS.wp); m.el = any(OPTS.el); m.shield = R() < .5 ? "none" : any(OPTS.shield); m.em = any(OPTS.em); m.glow = tint(.8, 1, .5, .62); m.s1 = tint(.4, .8, .25, .45); m.s2 = tint(.2, .7, .7, .85); m.wc = any(["#cfd8e6", "#e0b04a", "#8a93a8", "#c86a4a"]); m.pw = Object.keys(POWERS).filter(() => R() < .3); if (!actives(m).length) m.pw.push(any(ACTIVE.slice(0, 6))); return; }
    const l = L(), c = l.col, rare = (k, p) => { l[k] = R() < p ? any(PARTS[k].slice(1))[0] : "none"; }; for (const k of ["hair", "brows", "eyes", "nose", "mouth", "build", "torso", "sleeves", "hands", "legs", "feet"]) l[k] = any(PARTS[k])[0]; if (l.brows == "none") l.brows = "flat"; const s = any(PARTS.shape)[0]; l.shape = s; [l.jaw, l.len] = SHAPES[s]; rare("beard", .3); rare("marks", .2); rare("glasses", .18); rare("hat", .2); rare("ears", .2); rare("neck", .25); rare("belt", .7); rare("armor", .25); rare("back", .25); l.shoulders = lerp(.9, 1.14, R()); l.tall = lerp(.94, 1.06, R()); l.leg = lerp(.95, 1.05, R());
    c.skin = any(SWATCH.skin); c.hair = R() < .75 ? any(SWATCH.hair) : tint(.5, .9, .35, .6); c.brow = mixHex(c.hair, "#17131c", .4); c.beard = c.hair; c.eye = any(SWATCH.eye); c.lips = mixHex(c.skin, "#a02a34", .5); const a = tint(.35, .8, .25, .5), b = tint(.4, .9, .4, .65), n = any(["#22283c", "#2a2f48", "#3a3028", "#e8e4d8"]); c.top = a; c.sleeve = R() < .7 ? a : b; c.top2 = any(["#f0e8d8", b]); c.pants = R() < .6 ? n : tint(.3, .6, .2, .4); for (const k of ["hands", "shoes", "neck", "back", "hat"]) c[k] = R() < .7 ? b : a; c.belt = any(["#ffc83a", "#3a2a20", b]); c.armor = any(["#9aa8bc", "#e0aa3c", "#5a6478"]);
    // Now and then something from the wider wardrobe
    if (R() < .45) rollLook(l, [any(["torso", "coat", "hands", "legs", "feet", "belt", "armor", "hat", "back", "tail", "extra"])], [], tint); if (R() < .3) { const k = any(Object.keys(SLOTS2)); l.mat = { [k]: any(Object.keys(MATERIALS).slice(1)) }; } if (R() < .3) { const k = any(["top", "pants", "sleeve", "back"]); l.pat = { [k]: any(Object.keys(PATTERNS).slice(1)) }; }
  }) || draw();
  // ----- animated preview: the real fight poses -----
  const cyc = (n, t) => P[n[(t / 26 | 0) % n.length]], ANIM = [["Stand", () => ["relax"]], ["Idle", (t) => ["idle"]], ["Walk", null], ["Jump", () => ["crouch", "jump", "jump", "crouch"]], ["Crouch", () => ["crouch"]], ["Block", () => ["block"]], ["Punch", () => ["jabW", "jab", "hvW", "hv"]], ["Kick", () => ["kickW", "kick", "idle"]], ["Grab", () => ["jabW", "hv", "cast"]], ["Special", () => ["castW", "cast", "chest", "cast"]], ["Hit", () => ["hit", "hit", "idle"]], ["Knockdown", () => ["fall"]], ["Victory", () => ["win"]], ["Fly", () => ["fly"]]];
  // The preview holds the Heavy weapon right after you pick or change it
  let showHv = false;
  let wasAct = 0, pose = [...P.idle], py = 0, rot = 0, turn = 0, face = 1, zoomK = 0, zk = 1, zy = 0, grab = null;
  const VIEWS = [["Full", 1, 0], ["Head", 2.5, 104], ["Chest", 2, 62], ["Legs", 1.9, 4]];
  // Drag sideways to turn the fighter around, tap to step the zoom
  pv.style.touchAction = "none"; pv.addEventListener("pointerdown", (e) => { grab = { x: e.clientX, t: turn, far: 0 }; pv.setPointerCapture?.(e.pointerId); });
  pv.addEventListener("pointermove", (e) => { if (!grab) return; const d = e.clientX - grab.x; grab.far = Math.max(grab.far, Math.abs(d)); turn = grab.t + d / pv.clientWidth * Math.PI * 1.6; });
  for (const n of ["pointerup", "pointercancel"]) pv.addEventListener(n, () => { if (!grab) return; if (grab.far < 6 && n == "pointerup") { zoomK = (zoomK + 1) % VIEWS.length; tools(); } grab = null; turn = Math.round(turn / Math.PI) * Math.PI; });
  const loop = () => {
    if (!editing) return; requestAnimationFrame(loop);
    // Part thumbnails are drawn a few at a time so the screen stays quick
    for (let n = 0; n < 3 && jobs.length; n++) jobs.shift()();
    let c = CH[BASE + cur]; const g = pv.getContext("2d"); if (!c) return; if (showHv && tab == "weapon" && mode == "moves" && !carriesBoth(c.custom)) c = { ...c, custom: { ...c.custom, wp: heavyWp(c.custom) } }; const [name, seq] = ANIM[act], t = T; let q;
    if (name == "Walk") { q = [...P[c.stance || "idle"]]; const s = Math.sin(t * .16); q[5] = s * .6 + .1; q[6] = s * .5 - .35; q[7] = -s * .6 + .1; q[8] = -s * .5 - .35; } else { const fake = { c, st: name == "Victory" ? "win" : ["Punch", "Kick"].includes(name) ? "atk" : "", mv: null }; q = name == "Fly" ? P[poseFor(fake, "fly")] : P[poseFor(fake, seq(t)[(t / 26 | 0) % seq(t).length])]; if (q == P.idle && c.stance) q = P[c.stance]; }
    if (t % 4 == 0 || act != wasAct) { wasAct = act; pose = pose.map((v, i) => Math.abs(q[i] - v) < .06 ? q[i] : lerp(v, q[i], .62)); } const jump = name == "Fly" || name == "Jump" && [1, 2].includes((t / 26 | 0) % 4), down = name == "Knockdown"; py = lerp(py, jump ? -26 : 0, .14); rot = lerp(rot, down ? -1.45 : 0, .18);
    const st = { Block: "block", Crouch: "crouch", Hit: "hit", Knockdown: "down" }[name] || (["Punch", "Kick", "Grab", "Special"].includes(name) ? "atk" : "");
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.fillStyle = vgrad(g, 0, 400, "#1a0a2c", shade2(c.glow, -.72), "#0a0512"); g.setTransform(.5, 0, 0, .5, 0, 0); g.fillRect(0, 0, 400, 400); bloom(g, 200, 220, 210, c.glow, .55); { const v = VIEWS[zoomK]; zk = lerp(zk, v[1], .16); zy = lerp(zy, v[2] * (c.look.tall || 1), .16); if (!grab) turn = lerp(turn, Math.round(turn / Math.PI) * Math.PI, .2); face = Math.cos(turn); }
    g.scale(2, 2); g.translate(100, 100); g.scale(zk, zk); g.translate(-100, -100 - (zk - 1) * 84 / zk + zy);
    g.fillStyle = "#0008"; g.beginPath(); g.ellipse(100, 187, 42, 5, 0, 0, TAU); g.fill(); if (mode == "moves") flames(g, 100, 184 + py, 58, 130, c.glow, .8, true, c.fx);
    const wideWeapon = WEAPON_PALETTES[c.custom.wp] || GUNNER_WEAPONS[c.custom.wp] || carriesBoth(c.custom) || rigEquipped(c.custom); const fit = (mountOf(c) ? .76 : rigEquipped(c.custom) ? .79 : wideWeapon ? .91 : 1.2) / Math.max(1, (c.look.tall || 1) * ((c.look.leg || 1) + 1) / 2 * 1.02); g.save(); g.translate(100 + (wideWeapon ? 13 * face : 0) - (name == "Kick" || name == "Punch" ? 16 : 4) * face, 184 + py); g.scale(fit * (Math.sign(face) || 1) * Math.max(.16, Math.abs(face)), fit); const how = { dir: face < 0 ? -1 : 1, rim: mode == "moves" && c.fx != "none" ? c.glow : "", st, rot: Math.abs(rot) > .02 ? rot : 0, air: jump, flying: name == "Fly" }; const rider = mountOf(c), rideFrame = { ...how, vx: name == "Walk" ? 3 * how.dir : 0 }; const mountedPose = mountPose(pose, rider, c, ["Stand", "Walk", "Jump"].includes(name) ? rideFrame : null); drawMount(g, c, t, rideFrame); burning(g, c, mountedPose, { real: how }, () => figure2(g, c, mountedPose, t, how)); g.restore(); pixelate(g, 200, 200);
  };
  const REST = [0, -.4, -.25, .55, .4, .3, .05, -.3, -.25], ZOOM = { head: [2.2, 131], hat: [1.7, 138], torso: [1.5, 92], legs: [1.4, 30], body: [.54, 76], back: [.54, 76, 18] };
  let indexing = false;
  const thumb = (patch, head) => { if (indexing) return el("i"); const c = el("canvas", { width: 96, height: 96 }); const d = JSON.parse(JSON.stringify(D())); patch(d); jobs.push(() => { if (!c.isConnected) return; const g = c.getContext("2d"), k = makeFighter(d, "tmp"); g.imageSmoothingEnabled = true; const [z, y, ox] = ZOOM[head], tall = (d.look.tall || 1) * (head == "head" || head == "hat" || head == "torso" ? lerp(1, d.look.leg || 1, .5) : 1); g.translate(ox ? 46 + ox : head == "head" || head == "hat" ? 42 : 46, 48 + y * z * (head == "body" || head == "back" ? 1 : tall));  g.scale(z, z); { const p = head == "torso" || head == "body" || head == "back" ? P.relax : REST; burning(g, k, p, {}, () => figure2(g, k, p, 30)); } pixelate(g, 96, 96); }); return c; };
  // ----- pickers -----
  const SWATCH = { white: ["#ffffff", "#101018", "#ff2020", "#ffd02a", "#20ff60", "#30d0ff", "#3a6cff", "#a040ff", "#ff50b0", "#ff8a1f"], skin: ["#fbe0cc", "#f4ccac", "#eab88e", "#dca074", "#c98a5e", "#b27248", "#965a38", "#7a472c", "#613722", "#48281a"], hair: ["#17131c", "#2a1a18", "#5a3620", "#7a4a28", "#c08a48", "#f0dca0", "#a03c22", "#cc5a2c", "#a0a2ac", "#e4e4ec", "#1fc4b4", "#d84a9a"], eye: ["#4a2a18", "#7a4a24", "#8a6a30", "#4a8a4c", "#3a7cc8", "#7a8a9c", "#a03a3a", "#8a4ac8"], any: ["#17131c", "#3a4050", "#8a93a8", "#f0e8d8", "#c4382f", "#e8782a", "#ffc83a", "#4a9a4c", "#1fa89c", "#3a7cc8", "#28407a", "#7a3aa8", "#d84a8a", "#7a4a2c"] };
  const colorRow = (label, obj, key, set, after) => { const now = obj()[key], pickC = (v, k) => { change(() => { obj()[key] = v; after && after(v); }, k); mark(); }, row = el("div", { className: "ccol" }, el("span", {}, label)), input = el("input", { type: "color", id: "c-" + key, value: now, "aria-label": label + ", custom color", oninput: (e) => pickC(e.target.value, "c" + key), onchange: () => draw() }), sw = SWATCH[set].map((v) => btn("", () => { pickC(v); refresh(); }, { className: "sw", id: "s-" + key + v.slice(1), style: "--c:" + v, "aria-label": label + " " + v })), mark = () => { sw.forEach((b, i) => b.setAttribute("aria-pressed", SWATCH[set][i] == obj()[key])); input.value = obj()[key]; }; row.append(...sw, input); mark(); return row; };
  const shown = { parts: new Set(), col: new Set() };
  const look = (label, key, set = "any", after) => shown.col.add(key) && colorRow(label, () => L().col, key, set, after);
  const setPart = (l, key, v) => { if (key == "form") return useForm(l, v); l[key] = v; if (key == "shape") [l.jaw, l.len] = SHAPES[v]; };
  // ----- Stacking: wear several pieces in one spot. Each piece on top keeps its own colors. -----
  const stackOn = new Set(), stacking = (key) => !!STACKS[key] && (stackOn.has(key) || L().layers.some((q) => q.s == key));
  const stackBar = (key) => {
    if (!STACKS[key]) return []; const on = stacking(key), nameOf = (v) => (PARTS[key].find((o) => o[0] == v) || [0, v])[1], mine = L().layers.filter((q) => q.s == key), at = (q) => L().layers.indexOf(q);
    const swap = (a, b) => { const l = L().layers.slice(), i = at(a), j = at(b); [l[i], l[j]] = [l[j], l[i]]; return l; };
    const btns = el("div", { className: "crow" }, btn("Wear one", () => { stackOn.delete(key); change(() => { L().layers = L().layers.filter((q) => q.s != key); }); refresh(); }, { id: "st1-" + key, "aria-pressed": !on }), btn("Stack several", () => { stackOn.add(key); refresh(); }, { id: "st2-" + key, "aria-pressed": on }));
    if (!on) return [btns]; const row1 = (n, name, ...more) => el("div", { className: "lay" }, el("b", {}, n + ". " + name), ...more);
    return [btns, el("p", {}, key == "legs" ? "Tap to add or remove. Shorts, skirts, hakama, loincloths and thigh boots can go over any legs." : "Tap pieces to add or remove them, up to " + (MAXLAY + 1) + ". Later ones sit on top."),
      ...(mine.length ? [row1(1, nameOf(L()[key]), el("small", {}, "uses the colors below")), ...mine.map((q, i) => row1(i + 2, nameOf(q.k),
        ...STACKS[key].map((c, j) => el("input", { type: "color", id: "ly-" + key + "-" + i + "-" + j, value: q.c[c] || L().col[c], "aria-label": nameOf(q.k) + " color " + (j + 1), oninput: (e) => change(() => { L().layers = L().layers.map((v) => v.s == key && v.k == q.k ? { ...v, c: { ...v.c, [c]: e.target.value } } : v); }, "ly" + key + i + j), onchange: () => refresh() })),
        btn("\u2191", () => { change(() => { if (i) L().layers = swap(q, mine[i - 1]); }); refresh(); }, { id: "lyu-" + key + "-" + i, disabled: !i, "aria-label": "Move down a layer" }), btn("\u2715", () => { change(() => { stackTap(L(), key, q.k); }); refresh(); }, { id: "lyx-" + key + "-" + i, "aria-label": "Take off " + nameOf(q.k) })))] : [])];
  };
  const tiles = (title, key, head) => shown.parts.add(key) && [el("h3", {}, title), ...stackBar(key), el("div", { className: "ctiles" }, PARTS[key].map(([v, n]) => { const b = btn("", () => { if (stacking(key)) { let msg = ""; change(() => { msg = stackTap(L(), key, v); }); say3(msg); return refresh(); } change(() => { setPart(L(), key, v); if (STACKS[key]) L().layers = L().layers.filter((q) => q.s != key); }); draw(); }, { className: "ctile", id: "p-" + key + "-" + v, "aria-pressed": L()[key] == v || STACKS[key] && v != "none" && L().layers.some((q) => q.s == key && q.k == v) }); b.append(thumb((d) => { if (STACKS[key]) d.look.layers = d.look.layers.filter((q) => q.s != key && !(key == "torso" && q.s == "coat")); setPart(d.look, key, v); if (["hair", "earz", "feat", "half", "glasses", "eyes", "eyefx", "brows", "mouth", "nose", "beard", "marks", "shape"].includes(key) && (COVERS[d.look.hat] || SEALED[d.look.hat])) d.look.hat = "none"; if (key == "torso" && COATS[d.look.coat]) d.look.coat = "none"; if (["capes", "capeat"].includes(key)) d.look.back = "cape"; }, head), n); return b; }))];
  const slide = (key) => { shown.parts.add(key); const [a, b, n] = RANGES[key]; return el("label", { className: "csl" }, el("span", {}, n), el("input", { type: "range", id: "r-" + key, min: a, max: b, step: (b - a) / (sizeText[key] ? 60 : 20), value: L()[key], oninput: (e) => { change(() => { L()[key] = +e.target.value; }, "r" + key); sizes(); }, onchange: () => refresh() }), sizeText[key] ? el("b", { className: "meas", id: "meas-" + key }, sizeText[key](L())) : null); };
  // Height and weight readouts follow the slider while it moves
  const sizes = () => { for (const k in sizeText) if ($("meas-" + k)) $("meas-" + k).textContent = sizeText[k](L()); $("sz-chart")?.repaint(); };
  // A fighter class tab: its moves, their color, the weapons that suit it and its super
  const classTab = (tag, text, colors, weapons, supers) => [el("p", {}, text), pickCards(ACTIVE.filter((k) => ABILITIES[k][tag])),
    ...colors.flatMap(([key, label, base]) => [el("h3", {}, label), el("label", { className: "csl" }, el("span", {}, "Color"), el("input", { type: "color", id: key + "-color", value: (M1().pcol || {})[key] || (key == "tent" && L().back == "tentacles" ? L().col.back : base), oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [key]: e.target.value }; }, key + "c") }))]),
    ...(weapons.length ? [el("h3", {}, "Weapon"), el("div", { className: "crow" }, weapons.map(([w, n]) => btn(n, () => { change(() => { M1().wp = w; }); draw(); }, { id: tag + "-" + w, "aria-pressed": M1().wp == w })))] : []),
    el("h3", {}, "Super"), el("div", { className: "crow" }, supers.map(([su, name], i) => btn(name, () => { change(() => { M1().su = su; }); draw(); }, { id: tag + "-super" + (i || ""), "aria-pressed": M1().su == su })))];
  const stingerColors = () => [
    el("h3", {}, "Scorpion Tail colors"),
    ...[["stingPlate", "Tail plates", stingerPlate], ["stingJoint", "Tail joints", stingerJoint], ["stingtail", "Stinger glow", (m) => lashColor(m, "stingtail")]].map(([key, label, resolve]) =>
      colorRow(label, () => ({
        get [key]() { return resolve(M1()); },
        set [key](value) { M1().pcol[key] = value; }
      }), key, "any"))
  ];
  const lashClass = (weapon) => {
    const [name, className, su, superName, color, text] = LASH_WEAPONS[weapon];
    return [
      btn("Equip " + className, () => {
        change(() => {
          const m = M1();
          m.wp = weapon;
          m.wph = "same";
          m.carry = "swap";
          m.su = su;
          m.pw = [...m.pw.filter((k) => !ACTIVE.includes(k)), ...Object.keys(LASH_SKILLS).filter((k) => ABILITIES[k][weapon])];
          delete m.map;
        });
        draw();
      }, { id: weapon + "-equip", className: "go" }),
      ...(weapon == "stingtail" ? stingerColors() : []),
      ...classTab(weapon, text, weapon == "stingtail" ? [] : [[weapon, "Effect color", color]], [[weapon, name]], [[su, superName]])
    ];
  };
  const row = (title, key, names) => [el("h3", {}, title), el("div", { className: "crow" }, OPTS[key].map((v) => btn(names(v), () => { change(() => { M1()[key] = v; }); if (key == "wp" || key == "wph" || key == "shand") showHv = key == "wph" || key == "shand" && M1().wp != "spellbolt"; draw(); }, { id: "m-" + key + "-" + v, "aria-pressed": M1()[key] == v })))];
  const mcolor = (label, key) => colorRow(label, M1, key, "any");
  // ----- photo -----
  const showRef = () => { const on = compare && photo; ref.hidden = !on; ref.parentNode.classList.toggle("two", !!on); if (!on) return; const F = photo.F, g = ref.getContext("2d"), s = F ? F.h * 3.1 : Math.min(photo.c.width, photo.c.height), w = s * .75, x = F ? F.x + F.w / 2 - w / 2 : (photo.c.width - w) / 2, y = F ? F.y - F.h * .8 : 0; g.fillStyle = "#0a1630"; g.fillRect(0, 0, 300, 400); g.drawImage(photo.c, x, y, w, s, 0, 0, 300, 400); };
  const build = async (F) => {
    if (busy) return; busy = true; const mine = photo, who = cur; photo.F = F; compare = true; draw(); say3("Studying hair, face and clothes");
    try { const r = await Photo.measure(photo.c, F); if (!editing || photo != mine || cur != who) return; photo.found = r.found; change(() => { D().look = cleanC({ look: Photo.toLook(r), moves: M1() }).look; }); say3("Fighter ready. Change anything you like."); }
    catch (e) { console.warn(e); say3("The photo couldn't be studied. Try again or use another photo."); } finally { busy = false; if (editing) draw(); }
  };
  const read = async (file) => {
    if (!file || busy) return; busy = true; photo = null; draw(); say3("Loading the photo tools. The first time can take a moment.");
    try { const c = await Photo.open(file).catch(() => { throw new Error("open"); }), f = await Photo.faces(c); if (!editing) return; photo = { c, faces: f }; busy = false; if (!f.length) { say3("No face found. Use a clear photo of someone facing the camera."); compare = true; draw(); } else if (f.length == 1) await build(f[0]); else { say3("Which person?"); draw(); } }
    catch (e) { console.warn(e); say3(e.message == "open" ? "That picture couldn't be opened. Try a JPG or PNG." : "The photo tools couldn't load. Check your connection and try again."); } finally { busy = false; if (editing) draw(); }
  };
  const photoPane = () => {
    const out = [el("h3", {}, "Make a fighter from a photo"), el("p", {}, "The game studies the hair, face, skin tone and clothes, then draws a new fighter from its own pixel parts. The photo stays on this device."), btn(busy ? "Working" : photo ? "Use another photo" : "Choose a photo", () => $("cfile").click(), { id: "cpick", className: "go", disabled: busy })];
    if (photo && photo.faces.length > 1) out.push(el("h3", {}, "Who should it be?"), el("div", { className: "ctiles" }, photo.faces.map((F, i) => { const c = el("canvas", { width: 96, height: 96 }), b = btn("", () => build(F), { className: "ctile", id: "f-" + i, disabled: busy, "aria-pressed": photo.F == F }); c.getContext("2d").drawImage(photo.c, F.x - F.w * .3, F.y - F.h * .3, F.h * 1.5, F.h * 1.5, 0, 0, 96, 96); b.append(c, "Person " + (i + 1)); return b; })));
    if (photo && photo.found) out.push(el("h3", {}, "What the game saw"), el("ul", { className: "cfound" }, photo.found.map((f) => el("li", { className: f.sure ? "" : "no" }, (f.sure ? "" : "Not sure: ") + f.text))), el("p", {}, "Use the other tabs to fix anything it got wrong. Scars, tattoos and jewelry have to be added by hand."));
    else out.push(el("p", {}, "Best results: one person, facing the camera, good light. Show the shoulders to copy the clothes too."));
    return out;
  };
  const pickCards = (keys) => { const on = slotsOf(M1()); return el("div", { className: "cards" }, keys.map((k) => { const has = M1().pw.includes(k), i = on.indexOf(k); return btn([POWERS[k][0], el("small", {}, POWERS[k][1]), i >= 0 ? el("small", {}, SLOT[i]) : null], () => { if (!has && on.filter(Boolean).length > 7) return say3("8 attack powers is the most. Turn one off first."); say3(""); change(() => { const m = M1(); if (has) m.pw = m.pw.filter((v) => v != k); else m.pw.push(k); }); draw(); }, { id: "w-" + k, "aria-pressed": has }); })); };
  // Which moves tabs hold powers that each take one of the 8 Special buttons
  const SLOTTABS = ["powers", "magic", "rings", "elements", "gadgets", "force", "shielder", "blade", "archer", "shifter", "brute", "speed", "symb", "feral", "prowl", "stone", "elast", "metal", "trick", "wiz", "ember", "prism", "gunner", "rig", "stingtail", "flamechain", "human", "forms"];
  const slotBar = () => {
    if (["buttons", "copy", "find", "classes"].includes(tab)) return [];
    if (!SLOTTABS.includes(tab)) return [el("p", { className: "slotbar free" }, "FREE. Nothing on this tab uses your 8 buttons.")];
    const on = slotsOf(M1()).filter(Boolean);
    return [el("div", { className: "slotbar" }, el("p", {}, "\u25cf Each power here takes 1 of your 8 buttons. Used: " + on.length + " of 8." + (tab == "powers" ? " The \"Always on\" ones are free." : "")),
      el("div", { className: "crow" }, on.map((k) => btn("\u2715 " + POWERS[k][0], () => { say3(""); change(() => { M1().pw = M1().pw.filter((v) => v != k); }); draw(); }, { id: "off-" + k, "aria-label": "Remove " + POWERS[k][0] }))))];
  };
  const badge = () => { const on = slotsOf(M1()); for (const b of pane.querySelectorAll('button[id^="w-"]')) { const k = b.id.slice(2), i = on.indexOf(k), free = PASSIVE.includes(k); [...b.querySelectorAll("small")].slice(1).forEach((e) => e.remove()); b.append(el("small", { className: "tag" }, free ? "FREE" : i >= 0 ? "\u2713 ON: " + SLOT[i] : "\u25cf 1 button")); } };
  // Put one tab back to normal, or roll the dice on just that tab
  const tabTools = () => { const parts = [...shown.parts], cols = [...shown.col]; return el("div", { className: "crow tabtools" }, btn("Random on this tab", () => { change(() => { L().layers = L().layers.filter((q) => !parts.includes(q.s)); rollLook(L(), parts, cols, tint); }); refresh(); }, { id: "tb-rand" }), btn("Reset this tab", () => { change(() => { const n = NEWLOOK(), l = L(); for (const k of parts) l[k] = n[k]; l.layers = l.layers.filter((q) => !parts.includes(q.s)); for (const k of cols) l.col[k] = n.col[k]; if (tab == "finish") { l.mat = {}; l.pat = {}; l.patc = {}; } if (tab == "emblem") l.em = []; }); say3("Reset. Undo brings it back."); refresh(); }, { id: "tb-reset" })); };
  // Every color picker also takes a typed HEX code
  const hexBoxes = () => { for (const c of pane.querySelectorAll('input[type="color"]:not([id^="ly-"])')) { const h = el("input", { type: "text", className: "hex", id: c.id + "-hex", value: c.value, maxLength: 7, autocomplete: "off", spellcheck: false, "aria-label": "HEX color code", oninput: () => { let v = h.value.trim(); if (v[0] != "#") v = "#" + v; if (/^#[0-9a-f]{3}$/i.test(v)) return; if (!HEX.test(v)) return; c.value = v.toLowerCase(); c.dispatchEvent(new Event("input")); }, onchange: () => { let v = h.value.trim(); if (v[0] != "#") v = "#" + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + [...v.slice(1)].map((q) => q + q).join(""); if (HEX.test(v)) { c.value = v.toLowerCase(); c.dispatchEvent(new Event("input")); } h.value = c.value; refresh(); } }); c.addEventListener("input", () => { if (document.activeElement != h) h.value = c.value; }); c.after(h); } };
  const Kit = lookKit({ el, btn, tiles, slide, look, thumb, change, draw: () => draw(), refresh: () => refresh(), L, D, say3, jobs: (f) => jobs.push(f), row: (...a) => row(...a), cards: (...a) => pickRow(...a), shown, colorRow, M1, mcolor: (...a) => mcolor(...a) });
  const pickRow = (title, key, table) => [el("h3", {}, title), el("div", { className: "crow" }, OPTS[key].map((k) => btn(table[k][0], () => { change(() => { M1()[key] = k; }); draw(); }, { id: "m-" + key + "-" + k, "aria-pressed": M1()[key] == k })))];
  // Whole move sets can be copied between outfits and fighters. The copy is kept until another is made.
  const CLIP = "lanternclash.moves.v1"; let moveClip = null; try { const q = JSON.parse(localStorage.getItem(CLIP)); if (q && q.moves) moveClip = { from: String(q.from).slice(0, 40), moves: cleanC({ look: {}, moves: q.moves }).moves }; } catch (e) {}
  const copyMoveSet = () => { const d = D(); moveClip = { from: d.name + (d.fits ? ", " + d.fits[d.wear || 0].n : ""), moves: copyMoves(d.moves) }; try { localStorage.setItem(CLIP, JSON.stringify(moveClip)); } catch (e) {} say3("Moves copied. Switch outfit or fighter, then paste."); };
  const putMoves = (m, from) => { if (!m) return; change(() => { D().moves = copyMoves(m); }); say3("Moves pasted from " + from + ". Undo brings the old ones back."); refresh(); };
  const LOOK_CLIP = "lanternclash.look.v1";
  let lookClip = null;
  try {
    const clip = JSON.parse(localStorage.getItem(LOOK_CLIP));
    if (clip?.look && typeof clip.look == "object") lookClip = { from: String(clip.from).slice(0, 60), look: cleanLook(clip.look) };
  } catch (e) {}
  const copyOutfitLook = () => {
    const d = D(), from = d.name + ", " + (d.fits?.[d.wear || 0]?.n || "Outfit 1");
    lookClip = { from: from.slice(0, 60), look: copyLook(d.look) };
    try { localStorage.setItem(LOOK_CLIP, JSON.stringify(lookClip)); } catch (e) {}
    say3("Look copied. Switch outfit or fighter, then paste.");
    draw();
  };
  const pasteOutfitLook = () => {
    if (!lookClip) return;
    change(() => { D().look = copyLook(lookClip.look); });
    say3("Look pasted from " + lookClip.from + ". Undo brings the old look back.");
    refresh();
  };
  // Which parts of the body burn. At least one always does.
  const tentRows = () => [...row("Tentacle type", "tstyle", (v) => TSTYLES[v]), ...row("How many tentacles", "tn", (v) => v), el("p", {}, "Want them on your back without fighting with them? Pick Tentacles under Look, Back.")];
  const firePane = () => {
    const on = L().burn, put = (v) => { change(() => { L().burn = burnParts(v); }); draw(); }, all = TORCHPARTS.map((q) => q[0]);
    return [el("p", {}, "Worn like gear. It burns for the whole match, in every pose and form, and you can still pick any aura."),
      el("h3", {}, "Set on fire"), el("div", { className: "crow" }, btn("Off", () => put([]), { id: "tf-none", "aria-pressed": !on.length }), btn("Whole body", () => put(all), { id: "tf-all", "aria-pressed": on.length == 4 }), ...TORCHPARTS.map(([k, n]) => btn(n + " only", () => put([k]), { id: "tf-only-" + k, "aria-pressed": on.length == 1 && on[0] == k }))),
      el("p", {}, "Or mix them:"), el("div", { className: "crow" }, TORCHPARTS.map(([k, n]) => btn(n, () => put(on.includes(k) ? on.filter((q) => q != k) : [...on, k]), { id: "tf-" + k, "aria-pressed": on.includes(k) }))),
      el("h3", {}, "Fire color"), colorRow("Color", () => L().col, "burn", "any")];
  };
  const smokePane = () => {
    const now = L().smoke, put = (v) => { change(() => { L().smoke = v; }); draw(); };
    return [el("p", {}, "Smoke that curls around you for the whole match, in every pose and form. It goes with flames and any aura."),
      el("h3", {}, "How much"), el("div", { className: "crow" }, [["Off", 0], ["A little", .5], ["Medium", 1], ["Heavy", 1.7], ["Huge", 2.5]].map(([n, v]) => btn(n, () => put(v), { id: "sk-" + v * 10, "aria-pressed": now == v }))),
      now ? el("label", { className: "csl" }, el("span", {}, "Amount"), el("input", { type: "range", id: "sk-amt", min: .3, max: 2.5, step: .1, value: now, oninput: (e) => change(() => { L().smoke = +e.target.value; }, "smoke") })) : null,
      el("h3", {}, "Where"), el("div", { className: "crow" }, Object.keys(SMOKEAT).map((k) => btn(SMOKEAT[k], () => { change(() => { L().smokeat = k; if (!L().smoke) L().smoke = 1; }); draw(); }, { id: "sk-" + k, "aria-pressed": L().smokeat == k }))),
      el("h3", {}, "Smoke color"), colorRow("Color", () => L().col, "smoke", "any", () => { if (!L().smoke) L().smoke = 1; })];
  };
  // ----- Classes: every family of powers on one page, instead of twenty tabs in a row -----
  const CLASSINFO = {
    stingtail: ["Stinger", "Scorpion tail strikes and Stinger Lock"],
    flamechain: ["Chain Warden", "Flaming Chains and Inferno Coil"],
    rig: ["Rig Pilot", "Four mechanical arms, claw attacks and Hydraulic Lockdown"],
    gunner: ["Gunner", "Pistol, scattergun, pulse carbine and Full Salvo"],
    prism: ["Prism Sight", "Twin eye lasers that bend at sharp angles"],
    ember: ["Ember Brawler", "Flaming punches, flame shots and Furnace Barrage"],
    magic: ["Magic", "Nine schools of spells, from arcane to void", (q) => q.magic], rings: ["Energy rings", "Hard light constructs from nine kinds of ring", (q) => q.ring], elements: ["Elements", "Fire, water, ice, wind, earth and lightning", (q) => q.elem], gadgets: ["Gadgets", "Bombs, turrets, drones and charged cards", (q) => q.gad && !CLASSKEYS.some((k) => q[k])],
    force: ["Mind force", "Push, pull, throw and choke without touching"], shielder: ["Shields", "Throw it, ride it, hide behind it"], blade: ["Swords", "Draw cuts, storms of steel, clean counters"], archer: ["Archery", "Trick arrows for every distance"], shifter: ["Shapeshift", "Wolves, bears, hawks and more", (q) => q.shift || q.kind == "beast"], brute: ["Brute", "Rage, smashes and thrown rubble"], speed: ["Speedster", "Too fast to follow"],
    symb: ["Symbiote", "Living ooze and back tentacles"], feral: ["Berserker", "Claws, pounces and healing"], prowl: ["Prowler", "Moonlit claws and shadow steps"], stone: ["Gauntlet", "Six crystals, six rules to break"], elast: ["Stretch", "Rubber limbs from across the arena"], metal: ["Metal", "Girders, scrap and magnetism"], trick: ["Illusion", "Doubles, trapdoors and lies"], wiz: ["Wizard", "Wand duels, charms, curses and a broom"], human: ["Superhuman", "Strength, invisibility, body forms", (q) => q.hum], forms: ["Forms", "Change into something else entirely", (q) => q.form && q.kind != "beast"]
  }, CLASSKEYS = ["force", "shielder", "blade", "archer", "brute", "speed", "symb", "feral", "prowl", "stone", "elast", "metal", "trick", "wiz", "ember", "prism", "gunner", "rig", "stingtail", "flamechain"];
  const classesPane = () => { const on = slotsOf(M1()).filter(Boolean); return [el("p", {}, "Pick a class to see its powers, weapons, super and colors. You can mix powers from as many as you like."), el("div", { className: "cards" }, Object.keys(CLASSINFO).map((k) => { const [n, t, is] = CLASSINFO[k], c = on.filter((p) => { const q = ABILITIES[p]; return q && (is ? is(q) : q[k]); }).length; return btn([n, el("small", {}, t), c ? el("small", { className: "tag" }, "\u2713 " + c + (c > 1 ? " powers on" : " power on")) : null].filter(Boolean), () => { tab = k; draw(true); }, { id: "k-" + k, "aria-pressed": !!c }); }))]; };
  // ----- Find: one box that searches every tab. The list is read off the tabs themselves, so it can never be out of date -----
  let query = "", found = null;
  const NOFIND = ["find", "classes", "outfits", "photo", "buttons", "copy", "emblem"];
  const indexAll = () => {
    if (found) return found; found = []; indexing = true; const keep = jobs, was = tab, wasMode = mode; jobs = [];
    for (const [m, tabs] of [["moves", MOVETABS], ["look", LOOKTABS]]) for (const [k, n] of tabs) {
      const name = n.replace(/^\W+ /, ""); if (k != "find") found.push({ m, k, id: "", n: name, s: (m == "look" ? "Look" : "Moves") + " tab", w: 0 }); if (NOFIND.includes(k)) continue; mode = m; tab = k;
      try { let head = ""; for (const top of PANES[k]().flat(3)) { if (!top || !top.querySelectorAll) continue; if (top.tagName == "H3") { head = top.textContent; continue; } for (const e of [top, ...top.querySelectorAll("button,input,label")]) { if (!e.id || /(^|\s)sw(\s|$)/.test(e.className)) continue; const small = [...e.querySelectorAll?.("small") || []].map((q) => q.textContent), lab = e.tagName == "INPUT" ? (e.closest("label")?.querySelector("span")?.textContent || e.getAttribute("aria-label") || "").replace(", custom color", " color") : [...e.childNodes].filter((q) => q.nodeType == 3).map((q) => q.textContent).join(" ").trim(); if (lab.length > 1) found.push({ m, k, id: e.id, n: lab, s: [name, head && head != lab ? head : ""].filter(Boolean).join(", "), t: small[0] || "", w: 1 }); } } } catch (e) {}
    }
    const seen = new Set(); found = found.filter((r) => { const v = r.m + r.k + r.n + r.s; return !seen.has(v) && seen.add(v); }); indexing = false; jobs = keep; tab = was; mode = wasMode; shown.parts.clear(); shown.col.clear(); return found;
  };
  const SAME = { colour: "color", colours: "color", colors: "color", tall: "height", big: "size", gun: "blast", guns: "blast", helmet: "helm", hat: "hat", fly: "fli", flying: "fli", invisible: "invisib", clone: "double", clones: "double", snake: "serpent", snakes: "serpent", spider: "web", eyes: "eye" };
  const search = (q) => { const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => SAME[w] || w); if (!words.length) return []; return indexAll().map((r) => { const n = r.n.toLowerCase(), all = n + " " + r.s.toLowerCase() + " " + (r.t || "").toLowerCase(); let v = 0; for (const w of words) { if (!all.includes(w)) return null; v += n == w ? 12 : n.startsWith(w) ? 8 : n.includes(" " + w) ? 6 : n.includes(w) ? 4 : r.s.toLowerCase().includes(w) ? 2 : 1; } return [v + (r.w ? 0 : 3), r]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 40).map((v) => v[1]); };
  const goFound = (r) => { mode = r.m; tab = r.k; bslot = -1; draw(true); const e = r.id && $(r.id); if (e) { const box2 = e.tagName == "INPUT" ? e.closest("label,.ccol") || e : e; box2.scrollIntoView({ block: "center" }); box2.classList.add("hit"); setTimeout(() => box2.classList.remove("hit"), 2200); } };
  const findPane = () => {
    const list = el("div", { className: "cards", id: "f-list" }), note = el("p", {}), fill = () => { const L2 = search(query); list.className = query.trim() ? "cards" : "crow"; note.textContent = !query.trim() ? "Search every power, weapon, super, outfit part and slider in both Look and Moves. Try one of these:" : L2.length ? "Tap a result to go straight to it." : "Nothing called that. Try a shorter word."; list.replaceChildren(...(query.trim() ? L2.map((r, i) => btn([r.n, el("small", {}, r.s + (r.t ? ". " + r.t : ""))], () => goFound(r), { id: "f-" + i })) : ["cape", "smoke", "bow", "flight", "sword", "tentacles", "muscle", "dash"].map((w) => btn(w, () => { query = w; inp.value = w; fill(); }, { id: "f-try-" + w })))); };
    const inp = el("input", { type: "text", id: "f-q", value: query, "aria-label": "Search the creator", placeholder: "Type to search", autocomplete: "off", oninput: (e) => { query = e.target.value; fill(); } }); fill();
    return [el("div", { className: "crow find" }, inp, btn("Clear", () => { query = inp.value = ""; fill(); inp.focus(); }, { id: "f-x" })), note, list];
  };
  const PANES = {
    find: findPane, classes: classesPane,
    motion: () => [el("p", {}, "These change how your fighter moves on screen. Reach, speed and damage stay the same."), ...pickRow("Fighting stance", "stance", STANCES), ...pickRow("Bare-handed attacks", "atk", ATTACKS), ...pickRow("Victory pose", "vic", VICS), ...pickRow("Flying pose", "flyp", FLIES), el("p", {}, "Use the animation button under the picture to watch each one.")],
    buttons: () => {
      const m = M1(), s = slotsOf(m);
      if (bslot < -1) {
        const key = bslot == -2 ? "wp" : "wph", pick = (k) => { change(() => { M1()[key] = k; }); bslot = -1; draw(true); };
        return [el("h3", {}, "Choose a weapon for " + (key == "wp" ? "Light" : "Heavy")), el("div", { className: "crow" }, btn("Cancel", () => { bslot = -1; draw(true); }, { id: "bk-cancel" })),
          el("div", { className: "cards" }, OPTS[key].map((k) => btn(k == "same" ? "Same as Light" : WEAPONS[k][0], () => pick(k), { id: "bw-" + k, "aria-pressed": M1()[key] == k })))];
      }
      if (bslot >= 0) {
        const pickK = (k) => { if (k && !s.includes(k) && !s[bslot] && s.filter(Boolean).length > 7) return say3("8 attack powers is the most. Pick one of the 8 you have."); say3(""); change(() => mapSlot(M1(), bslot, k)); bslot = -1; draw(true); };
        const have = s.filter(Boolean), rest = ACTIVE.filter((k) => !have.includes(k));
        const grid = (keys) => el("div", { className: "cards" }, keys.map((k) => btn([POWERS[k][0], el("small", {}, s.indexOf(k) >= 0 ? "Now on " + SLOT[s.indexOf(k)] : POWERS[k][1])], () => pickK(k), { id: "bk-" + k, "aria-pressed": s[bslot] == k })));
        return [el("h3", {}, "Choose a power for " + SLOT[bslot]), el("div", { className: "crow" }, btn("Cancel", () => { bslot = -1; draw(true); }, { id: "bk-cancel" }), s[bslot] ? btn("Remove from this button", () => pickK(""), { id: "bk-none" }) : null),
          have.length ? el("h3", {}, "Your powers (picking one swaps places)") : null, grid(have), el("h3", {}, "Add a new power"), grid(rest)];
      }
      const rows = buttonList(m), card = ([b, what, i]) => btn([b, el("small", {}, what)], () => { if (i != null) { bslot = i; draw(true); } else if (b == "Super") { tab = "super"; draw(true); } else if (b == "Light" || b == "Heavy") { bslot = b == "Light" ? -2 : -3; draw(true); } }, { id: "bt-" + b.replace(/\W+/g, "-"), "aria-pressed": i != null && !!s[i] });
      return [el("p", {}, "Tap Light or Heavy to give each its own weapon. Tap a Special button to choose its power."), el("h3", {}, "Weapon buttons"), el("div", { className: "cards" }, rows.filter((r) => r[0] == "Light" || r[0] == "Heavy").map(card)), el("h3", {}, "Special button, on the ground"), el("div", { className: "cards" }, rows.filter((r) => r[2] < 4).map(card)),
        el("h3", {}, "Special button, in the air"), el("div", { className: "cards" }, rows.filter((r) => r[2] >= 4).map(card)), el("h3", {}, "Other buttons"), el("div", { className: "cards" }, rows.filter((r) => r[2] == null && r[0] != "Light" && r[0] != "Heavy").map(card)),
        el("p", {}, "Keyboard: F Light, G Heavy, H Special, T Super, R Tag. Controller: X Light, Y Heavy, B Special, RB Super, LB Tag."),
        m.map ? el("div", { className: "crow" }, btn("Back to automatic order", () => { change(() => { delete M1().map; }); draw(); }, { id: "bt-auto" })) : null];
    },
    fire: firePane, smoke: smokePane,
    outfits: () => {
      const d = D(), fits = d.fits || [{ n: "Outfit 1" }], worn = d.wear || 0;
      return [el("p", {}, "Each outfit keeps its own look and moves. Changes you make go to the outfit that is on."),
        el("div", { className: "cards" }, fits.map((q, i) => btn([q.n, el("small", {}, i == worn ? "Wearing now" : "Tap to wear")], () => { if (i == worn) return; change(() => wearFit(D(), i)); draw(); }, { id: "fit-" + i, "aria-pressed": i == worn }))),
        el("div", { className: "crow" }, btn("Add new outfit", () => { change(() => addFit(D())); say3("Copied. Changes to looks and moves now stay on this outfit."); draw(); }, { id: "fit-add", className: "go", disabled: fits.length >= MAXFITS }), d.fits && fits.length > 1 ? btn("Delete this outfit", () => { change(() => dropFit(D())); say3("Deleted. Undo brings it back."); draw(); }, { id: "fit-drop" }) : null),
        el("h3", {}, "Look"), el("div", { className: "crow" },
          btn("Copy outfit look", copyOutfitLook, { id: "fit-lcopy" }),
          btn("Paste look", pasteOutfitLook, { id: "fit-lpaste", disabled: !lookClip })),
        lookClip ? el("p", {}, "Copied look from " + lookClip.from) : null,
        el("h3", {}, "Moves"), el("div", { className: "crow" }, btn("Copy this outfit's moves", () => { copyMoveSet(); draw(); }, { id: "fit-mcopy" }), btn(moveClip ? "Paste moves from " + moveClip.from : "Paste moves", () => putMoves(moveClip.moves, moveClip.from), { id: "fit-mpaste", disabled: !moveClip })),
        d.fits ? el("h3", {}, "Name of this outfit") : null, d.fits ? el("input", { type: "text", id: "fit-name", value: d.fits[worn].n, "aria-label": "Outfit name", autocomplete: "off", maxLength: 18, oninput: (e) => change(() => { D().fits[D().wear].n = e.target.value.trim() || "Outfit"; }, "fit-name") }) : null];
    },
    photo: photoPane,
    ...Kit.panes,
    style: () => [el("h3", {}, "Fighting style"), el("div", { className: "cards" }, OPTS.style.map((k) => btn([STYLES[k].n, el("small", {}, STYLES[k].t)], () => { change(() => { M1().style = k; }); draw(); }, { id: "y-" + k, "aria-pressed": M1().style == k }))), el("p", {}, "Style sets speed, health and stance. Looks never do.")],
    powers: () => { const on = slotsOf(M1()), grid = (keys) => el("div", { className: "cards" }, keys.map((k) => { const has = M1().pw.includes(k), i = on.indexOf(k); return btn([POWERS[k][0], el("small", {}, POWERS[k][1]), i >= 0 ? el("small", {}, SLOT[i]) : null], () => { if (!has && ACTIVE.includes(k) && on.filter(Boolean).length > 7) return say3("8 attack powers is the most. Turn one off first."); say3(""); change(() => { const m = M1(); if (has) m.pw = m.pw.filter((v) => v != k); else { if (k == "toss" && m.shield == "none") m.shield = "round"; m.pw.push(k); } }); draw(); }, { id: "w-" + k, "aria-pressed": has }); })); return [el("h3", {}, "Always on"), grid(PASSIVE), el("h3", {}, "Special attacks"), el("p", {}, "Up to 8. They go on the Special button in the order you pick them."), grid(ACTIVE.filter((k) => !SPELLKEYS.includes(k) && !RINGKEYS.includes(k) && !ELEMKEYS.includes(k) && !GADKEYS.includes(k) && !HUMKEYS.includes(k) && !FORMKEYS.includes(k)))]; },
    gadgets: () => {
      return [el("p", {}, "They share the 8 Special slots with your other attack powers. Press Test to try them."), pickCards(GADKEYS.filter((k) => !ABILITIES[k].iron && !CLASSKEYS.some((q) => ABILITIES[k][q]))), el("h3", {}, "Powers of the ten iron rings"), pickCards(GADKEYS.filter((k) => ABILITIES[k].iron)),
        el("h3", {}, "Gadget color"), el("label", { className: "csl" }, el("span", {}, "Color"), el("input", { type: "color", id: "gd-color", value: M1().gc || "#ff5a3a", oninput: (e) => change(() => { M1().gc = e.target.value; }, "gc") })),
        el("div", { className: "crow" }, btn("Use normal color", () => { change(() => { M1().gc = ""; }); draw(); }, { id: "gd-reset" })),
        ...row("Projectile trail", "gtrail", (v) => GTRAILS[v])];
    },
    force: () => [el("p", {}, "Move things with your mind. These share the 8 Special slots. Press Test to try them."), pickCards(GADKEYS.filter((k) => ABILITIES[k].force)),
      el("h3", {}, "Force color"), el("label", { className: "csl" }, el("span", {}, "Color"), el("input", { type: "color", id: "fc-color", value: (M1().pcol || {}).force || "#7ab8ff", oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, force: e.target.value }; }, "fcc") })),
      el("h3", {}, "Super"), el("div", { className: "crow" }, btn("Mind storm", () => { change(() => { M1().su = "mindstorm"; }); draw(); }, { id: "fc-super", "aria-pressed": M1().su == "mindstorm" })),
      el("h3", {}, "Energy sword"), el("div", { className: "crow" }, btn("Use an energy sword", () => { change(() => { M1().wp = "saber"; }); draw(); }, { id: "fc-saber", "aria-pressed": M1().wp == "saber" }))],
    shielder: () => [el("p", {}, "Fight with a shield you can throw. These share the 8 Special slots. Press Test to try them."), pickCards(GADKEYS.filter((k) => ABILITIES[k].shielder)),
      el("h3", {}, "Weapon"), el("p", {}, "Light bashes with the shield. Heavy throws it and it comes back."), el("div", { className: "crow" }, btn("Use the throwing shield", () => { change(() => { M1().wp = "shieldw"; }); draw(); }, { id: "sh-weapon", "aria-pressed": M1().wp == "shieldw" })),
      el("h3", {}, "Super"), el("div", { className: "crow" }, btn("Shield barrage", () => { change(() => { M1().su = "shieldstorm"; }); draw(); }, { id: "sh-super", "aria-pressed": M1().su == "shieldstorm" })),
      el("h3", {}, "Shield design"), el("p", {}, "The thrown shield uses the shape, colors and emblem you pick on the Shield tab."), el("div", { className: "crow" }, btn("Change the design", () => { tab = "shield"; draw(true); }, { id: "sh-design" }))],
    blade: () => classTab("blade", "Sword moves. These share the 8 Special slots. Press Test to try them.", [["blade", "Effect color", "#9ad8ff"]], [["katana", "Katana"], ["sword", "Sword"], ["great", "Greatsword"], ["saber", "Energy sword"]], [["cuts", "Thousand cuts"]]),
    archer: () => classTab("archer", "Arrow moves. These share the 8 Special slots. Press Test to try them.", [["archer", "Effect color", "#7aff8a"]], [["bow", "Bow and arrow"]], [["arrowstorm", "Arrow storm"]]),
    shifter: () => classTab("shifter", "Turn into animals or call their spirits. These share the 8 Special slots.", [["hawk", "Hawk color", BEASTS.hawk], ["bear", "Bear color", BEASTS.bear], ["wolf", "Wolf color", BEASTS.wolf], ["gorilla", "Gorilla color", BEASTS.gorilla], ["panther", "Panther color", BEASTS.panther], ["bull", "Bull color", BEASTS.bull]], [], [["stampede", "Stampede"], ["wolfpack", "Wolf pack"]]),
    speed: () => classTab("speed", "Pure speed. These share the 8 Special slots. Pick your lightning color below.", [["speed", "Lightning color", "#ffd83a"]], [["none", "Bare hands"]], [["blitz", "Speed blitz"]]),
    brute: () => classTab("brute", "Raw strength. These share the 8 Special slots. Rage and Rampage turn your skin the color below.", [["brute", "Rage color", "#5aa84a"]], [["none", "Bare hands"]], [["rampage", "Rampage"]]),
    feral: () => classTab("feral", "Claws, fury and wounds that close by themselves. These share the 8 Special slots. Press Test to try them.", [["feral", "Slash color", "#ffa62a"]], [["claws", "Claws on both hands"], ["none", "Bare hands"]], [["maul", "Savage frenzy"]]),
    stone: () => [...classTab("stone", "Six crystals, each bending one thing: might, space, time, mind, soul and the world itself. These share the 8 Special slots. Press Test to try them.", CRYSTALS.map(([k, n, c]) => [k, n + " crystal color", c]), [], [["unmake", "Unmake"], ["sixstone", "Six-stone blast"]]),
      el("h3", {}, "Gauntlet"), el("div", { className: "crow" }, btn("Wear the crystal gauntlet", () => { change(() => { Object.assign(M1(), { wp: "relic", glove: "shards", wc: "#4a4e62" }); }); draw(); }, { id: "st-wear", "aria-pressed": M1().wp == "relic" && M1().glove == "shards" }), btn("Bare hands", () => { change(() => { M1().wp = "none"; }); draw(); }, { id: "st-bare", "aria-pressed": M1().wp == "none" }))],
    elast: () => { const on = M1().pw.includes("rubber"); return [...classTab("elast", "A body like rubber. Your own arms, neck and face stretch. These share the 8 Special slots. Press Test to try them.", [["elast", "Impact color", "#ff9ac0"]], [["none", "Bare hands"]], [["fullstretch", "Full stretch"]]),
      el("h3", {}, "Rubber arms"), el("p", {}, "Free. With bare hands, Light and Heavy punches stretch much farther."), el("div", { className: "crow" }, btn(on ? "On" : "Off", () => { change(() => { const m = M1(); m.pw = on ? m.pw.filter((v) => v != "rubber") : [...m.pw, "rubber"]; }); draw(); }, { id: "el-rubber", "aria-pressed": on }))]; },
    trick: () => [...classTab("trick", "Nothing is where it looks. Many of these pick their own outcome, so even you won't know. They share the 8 Special slots. Press Test to try them.", [["trick", "Smoke color", TRICKC], ["trick2", "Sigil color", SIGILC]], [["sigilw", "Palm sigils"], ["smokeb", "Smoke bombs"], ["none", "Bare hands"]], [["doubles", "Hall of doubles"]]), ...row("Sigil design", "sig", (v) => SIGILS[v]), el("p", {}, "Want smoke around you the whole match? Turn it on under Look, Smoke.")],
    stingtail: () => lashClass("stingtail"),
    flamechain: () => lashClass("flamechain"),
    rig: () => [
      btn("Equip Rig Pilot", () => {
        change(() => {
          const m = M1();
          m.wp = "arms";
          m.wph = "same";
          m.carry = "swap";
          m.su = "riglock";
          m.pw = [...m.pw.filter((k) => !ACTIVE.includes(k)), ...Object.keys(RIG_SKILLS)];
          delete m.map;
        });
        draw();
      }, { id: "rig-equip", className: "go" }),
      ...classTab("rig", "Two arms hold you above the floor while the upper claws fight. Equip the full set or pick the moves individually.", [["rigMetal", "Arm plate color", M1().wc || RIG_METAL], ["rigJoint", "Joint color", RIG_JOINT], ["rigLight", "Claw light color", RIG_LIGHT]], [["arms", "Mechanical Arms"]], [["riglock", "Hydraulic Lockdown"]])
    ],
    gunner: () => [
      btn("Equip Gunner", () => {
        change(() => {
          const m = M1();
          m.wp = "gunpistol";
          m.wph = "gunscatter";
          m.carry = "both";
          m.su = "gunnerbarrage";
          m.pw = [...m.pw.filter((k) => !ACTIVE.includes(k)), ...Object.keys(GUNNER_SKILLS)];
          delete m.map;
        });
        draw();
      }, { id: "gunner-equip", className: "go" }),
      ...classTab("gunner", "Equip the whole set to replace your weapon loadout, Super and Special slots.", [["gunner", "Tracer color", GUNNER_COLOR]], Object.keys(GUNNER_WEAPONS).map((k) => [k, WEAPONS[k][0]]), [["gunnerbarrage", "Full Salvo"]])
    ],
    prism: () => [
      btn("Equip Prism Sight", () => {
        change(() => {
          const m = M1();
          m.wp = "prismeyes";
          m.wph = "same";
          m.su = "prismstorm";
          m.pw = [...m.pw.filter((k) => !ACTIVE.includes(k)), ...Object.keys(PRISM_SKILLS)];
          delete m.map;
        });
        draw();
      }, { id: "prism-equip", className: "go" }),
      ...classTab("prism", "Equip the whole set to replace your weapons, Super and Special slots, or pick moves individually.", [["prism", "Laser color", PRISM_COLOR]], [["prismeyes", "Prism Eye Lasers"]], [["prismstorm", "Prism Convergence"]])
    ],
    ember: () => [
      btn("Equip Ember Brawler", () => {
        change(() => {
          const m = M1();
          m.wp = "firefists";
          m.wph = "same";
          m.su = "furnace";
          m.pw = [...m.pw.filter((k) => !ACTIVE.includes(k)), ...Object.keys(EMBER_SKILLS)];
          delete m.map;
        });
        draw();
      }, { id: "ember-equip", className: "go" }),
      ...classTab("ember", "Equip the whole set to replace your weapons, Super and Special slots, or choose moves individually.", [["firew", "Flame color", "#ff6a1a"]], [["firefists", "Flaming Fists"]], [["furnace", "Furnace Barrage"]])
    ],
    wiz: () => [...classTab("wiz", "Wand magic: bolts for dueling, charms for trouble, and one curse nobody should use. These share the 8 Special slots. Press Test to try them.", [["wiz", "Charm color", WIZC.wiz], ["wiz1", "Dueling color", WIZC.wiz1], ["wiz2", "Curse and potion color", WIZC.wiz2], ["wiz3", "Guardian color", WIZC.wiz3]], [["wand", "Magic wand"], ["none", "Bare hands"]], [["duel", "Wizards' duel"]]), ...row("Wand", "wand", (v) => WANDS[v][0]), mcolor("Wand light", "bc")],
    metal: () => classTab("metal", "Steel does what you tell it. These share the 8 Special slots. Press Test to try them.", [["metal", "Magnetic field color", MAGC], ["metal2", "Metal color", STEELC]], [["metalw", "Ground metal"], ["none", "Bare hands"]], [["polarstorm", "Polar storm"]]),
    prowl: () => classTab("prowl", "A silent night hunter whose suit stores the force of every hit. These share the 8 Special slots. Press Test to try them.", [["prowl", "Energy color", "#4ab8ff"]], [["claws", "Claws on both hands"], ["none", "Bare hands"]], [["nighthunt", "Night hunt"]]),
    symb: () => [...classTab("symb", "Living ooze that lashes, bites and suits you up. These share the 8 Special slots. Press Test to try them.", [["symb", "Ooze color", "#1f6a66"], ["symb2", "Eye color", "#ffc23a"], ["tent", "Tentacle color", "#3a2844"], ["tent2", "Suckers and barbs", "#d85a6a"]], [["tentw", "Back tentacles"], ["none", "Bare hands"]], [["frenzy", "Feeding frenzy"], ["writhe", "Writhing storm"]]),
      ...tentRows(),
      el("h3", {}, "Look the part"), el("div", { className: "crow" }, btn("Wear the suit all the time", () => { change(() => { const l = L(), o = (M1().pcol || {}).symb || "#1f6a66", e = (M1().pcol || {}).symb2 || "#ffc23a"; Object.assign(l, { mouth: "none", feat: "mandibles", eyefx: "four", eyes: "round", hair: "mohawk", brows: "none", nose: "none", earz: "none", hat: "none", half: "none", glasses: "none", beard: "none", coat: "none", torso: "body", extra: "spikes", sleeves: "long", legs: "fitted", hands: "claws", feet: "claw", belt: "none", muscle: 1.4 }); for (const k of ["skin", "top", "sleeve", "pants"]) l.col[k] = o; l.col.hands = l.col.shoes = mixHex(o, e, .3); l.col.hair = mixHex(o, e, .4); l.col.eye2 = l.col.eye = l.col.extra = e; l.col.feat = "#e8dcb8"; }); say3("Suited up. Undo takes it off."); refresh(); }, { id: "sy-look" }))],
    copy: () => {
      const d = D(), fits = d.fits || [{ n: "Outfit 1" }], worn = d.wear || 0, here = d.name + (d.fits ? ", " + fits[worn].n : ""), clip = moveClip;
      const list = (m) => slotsOf(m).filter(Boolean).map((k) => POWERS[k][0]).join(", ") || "No attack powers";
      const cards = (who, c) => (c.fits || [{ n: "Outfit 1", moves: c.moves }]).map((q, i) => ({ q, i, own: c == d && i == worn, moves: c == d && i == worn || !c.fits || i == (c.wear || 0) ? c.moves : q.moves || c.moves })).filter((r) => !r.own).map((r) => btn([c == d ? r.q.n : c.name + (c.fits ? ", " + r.q.n : ""), el("small", {}, list(r.moves))], () => putMoves(r.moves, c == d ? r.q.n : c.name), { id: "cm-" + who + "-" + r.i }));
      const mine = cards("me", d), rest = customs.flatMap((c, i) => c == d ? [] : cards(i, c));
      return [el("p", {}, "Copies everything on the Moves tabs: powers, buttons, weapons, shield, super, style and effects. Looks are left alone."),
        el("h3", {}, "Now wearing: " + here), el("div", { className: "crow" }, btn("Copy these moves", () => { copyMoveSet(); draw(); }, { id: "cm-copy", className: "go" }), btn("Paste moves here", () => putMoves(clip.moves, clip.from), { id: "cm-paste", disabled: !clip })),
        el("p", {}, clip ? "Copied: " + clip.from + ". " + list(clip.moves) + "." : "Nothing copied yet."),
        fits.length > 1 ? el("div", { className: "crow" }, btn("Put these moves on all " + fits.length + " outfits", () => { change(() => { for (const q of D().fits) q.moves = copyMoves(D().moves); }); say3("Every outfit now has these moves."); draw(); }, { id: "cm-all" })) : null,
        mine.length ? el("h3", {}, "Take moves from another outfit") : null, el("div", { className: "cards" }, mine), rest.length ? el("h3", {}, "Take moves from another fighter") : null, el("div", { className: "cards" }, rest)];
    },
    human: () => [el("p", {}, "They share the 8 Special slots with your other attack powers. Strength, iron skin and healing are under Powers."), pickCards(HUMKEYS)],
    forms: () => {
      const picked = FORMKEYS.filter((k) => M1().pw.includes(k));
      const opts = picked.flatMap((k) => {
        const id = ABILITIES[k].form, F = FORMS[id];
        // Animal forms only have a fur or feather color
        if (!F) { const b = id.beast; return [el("h3", {}, ABILITIES[k].n + " color"), el("label", { className: "csl" }, el("span", {}, "Color"), el("input", { type: "color", id: "bc-" + b, value: (M1().pcol || {})[b] || BEASTS[b], oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [b]: e.target.value }; }, "bc" + b) }))]; }
        const color = (label, key, def) => el("label", { className: "csl" }, el("span", {}, label), el("input", { type: "color", id: key + "-" + id, value: (M1()[key] || {})[id] || def, oninput: (e) => change(() => { M1()[key] = { ...M1()[key], [id]: e.target.value }; }, key + id) }));
        return [el("h3", {}, F[0] + " look"), color("Main color", "fc", F[2]), color("Second color", "fc2", F[3]),
          el("div", { className: "crow" }, Object.keys(AURAS).map((a) => btn(AURAS[a], () => { change(() => { M1().ffx = { ...M1().ffx, [id]: a }; }); draw(); }, { id: "ffx-" + id + "-" + a, "aria-pressed": ((M1().ffx || {})[id] || F[4]) == a })))];
      });
      return [el("p", {}, "A form lasts 9 seconds. Pick one, then set its colors and aura below."), pickCards(FORMKEYS), ...opts];
    },
    mount: () => {
      const pick = (table, key) => el("div", { className: "cards" }, OPTS[key].map((k) => btn([table[k][0], el("small", {}, table[k][1])], () => { change(() => { M1()[key] = k; }); draw(); }, { id: "v-" + key + "-" + k, "aria-pressed": M1()[key] == k })));
      const mount = M1().mount || "none";
      const paints = mount == "none" ? [] : [["mountBody", "Mount body", MOUNTS[mount][4]], ["mountLight", "Mount glow", MOUNTS[mount][5]]].map(([key, label, fallback]) =>
        el("label", { className: "csl" }, el("span", {}, label), el("input", { type: "color", id: "mv-" + key, value: M1().pcol?.[key] || fallback, oninput: (e) => change(() => { M1().pcol[key] = e.target.value; }, key) })));
      return [el("h3", {}, "Mount"), pick(MOUNTS, "mount"), ...paints,
        el("p", {}, "Mounts stay with your fighter for the full match. You can use the same weapons and moves while riding.")];
    },
    move: () => {
      const pick = (table, key) => el("div", { className: "cards" }, OPTS[key].map((k) => btn([table[k][0], el("small", {}, table[k][1])], () => { change(() => { M1()[key] = k; }); draw(); }, { id: "v-" + key + "-" + k, "aria-pressed": M1()[key] == k })));
      const SWING = { auto: ["With webs", "Swing whenever web blasters or web strings are equipped."], on: ["Always", "Swing even without a web weapon. Replaces the air power."], off: ["Never", "No swinging."] };
      return [el("p", {}, "These do not use Special slots. Pick one of each, then press Test."),
        el("h3", {}, "Trait: web swinging"), el("p", {}, "Jump, then press Up again to catch a web. Left and right swing, Up climbs, Down lowers, tap Down twice to let go. Attack while swinging; a fast hit knocks the rival down."), pick(SWING, "swing"),
        el("h3", {}, "In the air: jump, then use Up"), pick(AIRS, "air"), el("h3", {}, "Double-tap left or right"), pick(DASHES, "dash"),
        el("h3", {}, "Effect color"), el("label", { className: "csl" }, el("span", {}, "Movement color"), el("input", { type: "color", id: "mv-color", value: M1().mvc || "#60e8ff", oninput: (e) => change(() => { M1().mvc = e.target.value; }, "mvc") })),
        el("div", { className: "crow" }, btn("Use normal colors", () => { change(() => { M1().mvc = ""; }); draw(); }, { id: "mv-reset" }))];
    },
    elements: () => {
      const on = slotsOf(M1());
      const card = (k) => { const has = M1().pw.includes(k), i = on.indexOf(k); return btn([POWERS[k][0], el("small", {}, POWERS[k][1]), i >= 0 ? el("small", {}, SLOT[i]) : null], () => { if (!has && on.filter(Boolean).length > 7) return say3("8 attack powers is the most. Turn one off first."); say3(""); change(() => { const m = M1(); if (has) m.pw = m.pw.filter((v) => v != k); else m.pw.push(k); }); draw(); }, { id: "w-" + k, "aria-pressed": has }); };
      const color = (label, k, q) => el("label", { className: "csl" }, el("span", {}, label), el("input", { type: "color", id: "el-" + k + q, value: (M1().ecol || {})[k + q] || ELEMS[k]["c" + q], oninput: (e) => change(() => { M1().ecol = { ...M1().ecol, [k + q]: e.target.value }; }, k + q), onchange: () => refresh() }));
      // Older single powers of the same element are listed with their family
      const older = { fire: ["fire"], lightning: ["bolt"], ice: ["ice"], water: ["water", "tide"] };
      return [el("p", {}, "Mix any elements. They share the 8 Special slots with your other attack powers. Press Test to try them."),
        ...Object.entries(ELEMS).flatMap(([k, E]) => [el("h3", {}, E.n), el("div", { className: "cards" }, [...(older[k] || []), ...ELEMKEYS.filter((v) => ABILITIES[v].elem == k)].map(card)), color(E.n + " color", k, 1), color(E.n + " glow color", k, 2)]),
        el("h3", {}, "All elements"), el("label", { className: "csl" }, el("span", {}, "Glow"), el("input", { type: "range", id: "r-eglow", min: .3, max: 1.8, step: .1, value: M1().eglow, oninput: (e) => change(() => { M1().eglow = +e.target.value; }, "eglow") })),
        el("div", { className: "crow" }, btn("Use normal colors", () => { change(() => { M1().ecol = {}; }); draw(); }, { id: "el-reset" }))];
    },
    rings: () => {
      const on = slotsOf(M1()), R0 = RINGS[M1().ring];
      const items = el("div", { className: "cards" }, RINGKEYS.map((k) => { const has = M1().pw.includes(k), i = on.indexOf(k); return btn([POWERS[k][0], el("small", {}, POWERS[k][1]), i >= 0 ? el("small", {}, SLOT[i]) : null], () => { if (!has && on.filter(Boolean).length > 7) return say3("8 attack powers is the most. Turn one off first."); say3(""); change(() => { const m = M1(); if (has) m.pw = m.pw.filter((v) => v != k); else m.pw.push(k); }); draw(); }, { id: "w-" + k, "aria-pressed": has }); }));
      const kinds = el("div", { className: "cards" }, OPTS.ring.map((k) => btn([RINGS[k].n, el("small", {}, RINGS[k].t)], () => { change(() => { M1().ring = k; M1().rc1 = ""; M1().rc2 = ""; }); draw(); }, { id: "y-" + k, "aria-pressed": M1().ring == k })));
      const color = (label, key, n) => el("label", { className: "csl" }, el("span", {}, label), el("input", { type: "color", id: "rg-" + key, value: M1()[key] || R0[n], oninput: (e) => change(() => { M1()[key] = e.target.value; }, key), onchange: () => refresh() }));
      return [el("h3", {}, "Ring type"), el("p", {}, "The passive works once at least one construct below is turned on."), kinds, el("h3", {}, "Constructs"), el("p", {}, "They share the 8 Special slots with your other attack powers. Press Test to try them."), items,
        el("h3", {}, "Super"), el("div", { className: "crow" }, btn(SUPERS.serpents, () => { change(() => { M1().su = "serpents"; }); draw(); }, { id: "rg-super", "aria-pressed": M1().su == "serpents" })), el("p", {}, "A nest of light snakes lifts you up and strikes from under you. It takes the ring colors below."),
        el("h3", {}, "Ring colors"), color("Main color", "rc1", "c1"), color("Second color", "rc2", "c2"), el("div", { className: "crow" }, btn("Use type colors", () => { change(() => { M1().rc1 = ""; M1().rc2 = ""; }); draw(); }, { id: "rg-reset" })),
        el("label", { className: "csl" }, el("span", {}, "Glow"), el("input", { type: "range", id: "r-rglow", min: .3, max: 1.8, step: .1, value: M1().rglow, oninput: (e) => change(() => { M1().rglow = +e.target.value; }, "rglow") })),
        ...Object.entries(RLOOK).flatMap(([key, [title]]) => row(title, key, (v) => v[0].toUpperCase() + v.slice(1)))];
    },
    magic: () => {
      const on = slotsOf(M1()), S0 = SCHOOLS[M1().school];
      const spells = el("div", { className: "cards" }, SPELLKEYS.map((k) => { const has = M1().pw.includes(k), i = on.indexOf(k); return btn([POWERS[k][0], el("small", {}, POWERS[k][1]), i >= 0 ? el("small", {}, SLOT[i]) : null], () => { if (!has && on.filter(Boolean).length > 7) return say3("8 attack powers is the most. Turn one off first."); say3(""); change(() => { const m = M1(); if (has) m.pw = m.pw.filter((v) => v != k); else m.pw.push(k); }); draw(); }, { id: "w-" + k, "aria-pressed": has }); }));
      const school = el("div", { className: "cards" }, OPTS.school.map((k) => btn([SCHOOLS[k].n, el("small", {}, SCHOOLS[k].t)], () => { change(() => { M1().school = k; M1().mc1 = ""; M1().mc2 = ""; }); draw(); }, { id: "z-" + k, "aria-pressed": M1().school == k })));
      const color = (label, key, n) => el("label", { className: "csl" }, el("span", {}, label), el("input", { type: "color", id: "mg-" + key, value: M1()[key] || S0[n], oninput: (e) => change(() => { M1()[key] = e.target.value; }, key), onchange: () => refresh() }));
      return [el("h3", {}, "School of magic"), school, el("h3", {}, "Spells"), el("p", {}, "They share the 8 Special slots with other attack powers. Strong spells need time to recharge. Press Test to try them."), spells,
        el("h3", {}, "Spell colors"), color("Main color", "mc1", "c1"), color("Second color", "mc2", "c2"), el("div", { className: "crow" }, btn("Use school colors", () => { change(() => { M1().mc1 = ""; M1().mc2 = ""; }); draw(); }, { id: "mg-reset" })),
        el("label", { className: "csl" }, el("span", {}, "Glow"), el("input", { type: "range", id: "r-glow", min: .3, max: 1.8, step: .1, value: M1().glowAmt, oninput: (e) => change(() => { M1().glowAmt = +e.target.value; }, "glow") })),
        ...Object.entries(MLOOK).flatMap(([key, [title]]) => row(title, key, (v) => v == "auto" ? "School" : v[0].toUpperCase() + v.slice(1)))];
    },
    super: () => [...row("Super move", "su", (v) => SUPERS[v]), el("p", {}, M1().su == "none" ? "No Super is equipped." : M1().su == "stingerlock" ? "Hook the rival, lift them, and fling them away. Costs one bar of meter." : M1().su == "infernocoil" ? "Pull the rival in with both burning chains and launch them. Costs one bar of meter." : M1().su == "riglock" ? "Lock onto the rival with two claws, hoist them up and slam them down. Costs one bar of meter." : M1().su == "thunderfall" ? "Rise into the sky and call lightning down on a marked spot. Costs one bar of meter." : M1().su == "gunnerbarrage" ? "Draw two pistols and fire six volleys. Costs one bar of meter." : M1().su == "prismstorm" ? "Fire three waves of angular eye lasers. The final wave launches the rival. Costs one bar of meter." : M1().su == "energydrain" ? "Channel the Starheart Rod to steal up to 80 meter after the opening hit. Costs one bar of meter." : M1().su == "furnace" ? "Three flame punches and a wide finishing burst. Costs one bar of meter." : M1().su == "electricweb" ? "Snares the rival in a web and shocks them repeatedly. Costs one bar of meter." : "Costs one bar of meter."), el("h3", {}, "Your finality"), el("p", { id: "fin-name" }, finOf(CH[BASE + cur]).n + ". The weapon you carry sets the scene, and your strongest kind of power lands the last blow. Change either and this changes."), ...(M1().su == "beam" ? row("Beam comes from", "orig", (v) => ({ hands: "Hands", chest: "Chest", eyes: "Eyes" })[v]) : []), ...(CINE[M1().su] ? [...row("Finishing effect", "sfin", (v) => FINISHES[v]), el("p", {}, M1().su == "armory" || M1().su == "timestop" ? "Uses your equipped melee weapon." : M1().su == "deck" ? "Uses your card color unless you pick a super color." : "")] : []),
      el("h3", {}, "Super color"), el("label", { className: "csl" }, el("span", {}, "Color"), el("input", { type: "color", id: "su-color", value: (M1().pcol || {}).super || M1().glow, oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, super: e.target.value }; }, "pcsuper"), onchange: () => draw() })),
      el("div", { className: "crow" }, btn("Use normal color", () => { change(() => { const p = { ...M1().pcol }; delete p.super; M1().pcol = p; }); draw(); }, { id: "su-reset" }))],
    weapon: () => {
      const m = M1(), w = m.wp, both = m.carry == "both";
      const sideName = m.hand == "left" ? "Left" : "Right", otherName = m.hand == "left" ? "Right" : "Left";
      const loadout = [
        ...row("Weapon carry", "carry", (v) => v == "both" ? "Hold both weapons" : "Swap on attack"),
        ...(both ? [
          el("p", {}, sideName + " hand (Light): " + WEAPONS[w][0] + ". " + otherName + " hand (Heavy): " + WEAPONS[heavyWp(m)][0] + "."),
          btn("Swap hands", () => { change(() => { m.hand = m.hand == "left" ? "right" : "left"; }); draw(); }, { id: "wp-swap-hands" }),
          ...(!carriesBoth(m) ? [el("p", {}, "Choose a hand-held weapon or Bare hands in each slot to use Hold both weapons.")] : [])
        ] : []),
        ...(tailArmed(m) ? stingerColors() : [])
      ]; const oneHand = !LASH_WEAPONS[w] && w != "prismeyes" && w != "none" && w != "webshot" && w != "armblast" && w != "spellbolt" && w != "metalw" && w != "sigilw" && !FIREWP[w] && w != "tentw" && w != "shrinker" && w != "grower" && w != "twin" && w != "claws" && w != "rings" && w != "arms" && !(PAIRED[w] && M1().wq == 2); const side = oneHand && !both ? [el("h3", {}, "Which hand holds it"), el("div", { className: "crow" }, OPTS.hand.map((v) => btn(v == "right" ? "Right hand" : "Left hand", () => { change(() => { M1().hand = v; }); draw(); }, { id: "m-hand-" + v, "aria-pressed": M1().hand == v }))), el("p", {}, "The other hand stays empty, or holds your shield.")] : []; const pair = PAIRED[w] && !both ? [el("h3", {}, "How many"), el("div", { className: "crow" }, [1, 2].map((n) => btn(n == 1 ? "One" : "Two", () => { change(() => { M1().wq = n; }); draw(); }, { id: "m-wq-" + n, "aria-pressed": M1().wq == n })))] : [];
      const glow = ["saber", "relic", "staff", "baton", "rod", "wand"].includes(w) || ["rod", "wand"].includes(heavyWp(M1())) ? [mcolor(w == "wand" || heavyWp(M1()) == "wand" ? "Wand light" : w == "rod" || !["saber", "relic", "staff", "baton"].includes(w) ? "Star color" : w == "saber" ? "Blade color" : w == "relic" ? "Crystal color" : "Energy color", "bc")] : [];
      const gun = w == "none" || WEAPONS[w][5];
      const hw = heavyWp(M1()), palettes = [...new Set([w, hw])].filter((k) => WEAPON_PALETTES[k]);
      const recolor = palettes.flatMap((weapon) => [
        el("h3", {}, WEAPONS[weapon][0] + " colors"),
        ...WEAPON_PALETTES[weapon].map(([key, label, fallback]) => el("label", { className: "csl" },
          el("span", {}, label),
          el("input", { type: "color", id: "wp-color-" + key, value: M1().pcol?.[key] || fallback, oninput: (e) => change(() => { M1().pcol[key] = e.target.value; }, "weapon-color-" + key) })))
      ]);
      const heavyRow = [...row(both ? otherName + " hand weapon (Heavy)" : "Heavy button weapon", "wph", (v) => v == "same" ? both ? "Match Light hand" : "Same as Light" : WEAPONS[v][0]), ...(hw != w && (hw == "cards" || hw == "onecard") && w != "cards" && w != "onecard" ? [mcolor("Card color", "card")] : [])];
      const card = w == "cards" || w == "onecard" ? [mcolor("Card color", "card"), el("p", {}, w == "cards" ? "Light throws a card. Every third throw in a row fans out into three. Heavy still hits by hand." : "Each tap of Light throws exactly one card. Heavy still hits by hand.")] : [];
      if (w == "tentw") return [...loadout, ...row(both ? sideName + " hand weapon (Light)" : "Light button weapon", "wp", (v) => WEAPONS[v][0]), ...heavyRow, ...recolor, el("p", {}, "They grow from your back. Light stabs with one, and every third Light stabs with half of them at once. Heavy smashes them all down. Down + Heavy throws the rival upward."), ...tentRows(), ...[["tent", "Tentacle color", "#3a2844"], ["tent2", "Suckers and barbs", "#d85a6a"]].map(([k, n, c]) => el("label", { className: "csl" }, el("span", {}, n), el("input", { type: "color", id: "tw-" + k, value: (M1().pcol || {})[k] || (k == "tent" && L().back == "tentacles" ? L().col.back : c), oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [k]: e.target.value }; }, "tw" + k) })))];
      const web = w == "webshot" || w == "webline"; if (web) return [...loadout, ...row(both ? sideName + " hand weapon (Light)" : "Light button weapon", "wp", (v) => WEAPONS[v][0]), ...heavyRow, ...recolor, ...side, el("p", {}, w == "webshot" ? "Heavy fires a web that snares the rival and slows them. Light still punches. Jump, then press Up again to swing." : "Light and Heavy lash out from far away and snare the rival. Jump, then press Up again to swing."), mcolor("Web color", "wc")];
      const make = WEAPON_PALETTES[w] ? [] : w == "relic" ? row("Gauntlet style", "glove", (v) => v == "shards" ? "Crystal shards" : "Set stones") : gun ? [] : [el("h3", {}, "Material"), el("div", { className: "crow" }, OPTS.wmat.map((k) => btn(WMATS[k][0], () => { change(() => { M1().wmat = k; M1().wc = WMATS[k][1]; }); draw(); }, { id: "m-wmat-" + k, "aria-pressed": M1().wmat == k }))), ...(w == "saber" || w == "arms" || w == "rings" ? [] : row("Shape", "wshape", (v) => WSHAPES[v])),
        el("p", {}, "Three Light attacks in a row end in this weapon's own finisher." + (w == "crowbar" || hw == "crowbar" ? " A Heavy crowbar swing breaks magic barriers." : ""))];
      const tracer = [w, hw].some((k) => GUNNER_WEAPONS[k]) ? [el("label", { className: "csl" }, el("span", {}, "Tracer color"), el("input", { type: "color", id: "gunner-weapon-color", value: gunnerColor(m), oninput: (e) => change(() => { m.pcol.gunner = e.target.value; }, "gunner-color") }))] : [];
      const laserColor = [w, hw].includes("prismeyes") ? [el("label", { className: "csl" }, el("span", {}, "Laser color"), el("input", { type: "color", id: "prism-weapon-color", value: M1().pcol?.prism || PRISM_COLOR, oninput: (e) => change(() => { M1().pcol.prism = e.target.value; }, "prism-color") }))] : [];
      const style2 = [w, hw].every((k) => k == "none" || k == "prismeyes") ? [] : [el("h3", {}, "Weapon size and finish"), el("label", { className: "csl" }, el("span", {}, "Size"), el("input", { type: "range", id: "r-wsz", min: .6, max: 1.6, step: .05, value: M1().wsz || 1, oninput: (e) => change(() => { M1().wsz = +e.target.value; }, "wsz") })), el("p", {}, "Size changes the look, not the reach."), mcolor("Weapon color", "wc"), el("label", { className: "csl" }, el("span", {}, "Trim color"), el("input", { type: "color", id: "c-wt", value: M1().wt || L().col.belt, oninput: (e) => change(() => { M1().wt = e.target.value; }, "cwt") })), el("div", { className: "crow" }, OPTS.wfin.map((k) => btn(MATERIALS[k], () => { change(() => { M1().wfin = k; }); draw(); }, { id: "m-wfin-" + k, "aria-pressed": (M1().wfin || "none") == k })))];
      return [...loadout, ...row(both ? sideName + " hand weapon (Light)" : "Light button weapon", "wp", (v) => WEAPONS[v][0]), ...recolor, ...tracer, ...laserColor, ...heavyRow, ...(HEAVYTHROW[hw] ? [el("p", {}, HEAVYTHROW[hw].name + ": Heavy throws the weapon on the ground or in the air. Down + Heavy launches the rival.")] : []), ...style2, ...pair, ...side, ...(WEAPONS[w]?.[5] == 8 || WEAPONS[hw]?.[5] == 8 ? [...row("Blast comes from", "borig", (v) => ({ hands: "Hands", chest: "Chest", eyes: "Eyes" })[v]), ...(w == "spellbolt" || hw == "spellbolt" ? row("What your spell hands and bolts look like", "shand", (v) => HANDN[v]) : []), ...([w, hw].every((k) => WEAPONS[k]?.[5] != 8 || k == "fireblast") ? [] : [mcolor(w == "spellbolt" || hw == "spellbolt" ? "Spell color" : "Blast color", "laser")])] : []), ...(FIREWP[w] || FIREWP[hw] ? [el("label", { className: "csl" }, el("span", {}, "Fire color"), el("input", { type: "color", id: "firew-color", value: fireCol(M1()), oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, firew: e.target.value }; }, "firew") }))] : []), ...card, ...(w == "wand" || hw == "wand" ? row("Wand", "wand", (v) => WANDS[v][0]) : []), ...glow, ...(WEAPONS[w]?.[5] == 15 || WEAPONS[hw]?.[5] == 15 ? [...row("Sigil design", "sig", (v) => SIGILS[v]), ...[["trick", "Smoke color", TRICKC], ["trick2", "Sigil color", SIGILC]].map(([k, n, c]) => el("label", { className: "csl" }, el("span", {}, n), el("input", { type: "color", id: "tkw-" + k, value: (M1().pcol || {})[k] || c, oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [k]: e.target.value }; }, "tkw" + k) })))] : []), ...make, ...(w == "none" ? [] : [el("p", {}, LASH_WEAPONS[w] ? LASH_WEAPONS[w][5] : w == "arms" ? "The rig holds you above the floor. Light jabs with a claw, Heavy slams with both, and Down + Heavy scoops the rival up." : GUNNER_WEAPONS[w] ? "Light and Heavy fire shots. Down + Heavy launches the rival up close." : w == "prismeyes" ? "Light fires quick eye lasers. Heavy sends them farther along split paths. Down + Heavy angles them up into a launcher." : w == "crescent" ? "Light strikes with the scepter. Heavy fires a bolt from its crystal. Down + Heavy launches the rival." : w == "firefists" ? "Light punches with burning fists. Heavy shoots a flame. Down + Heavy launches the rival." : w == "wand" ? "Light flicks a spark, and every third Light throws three. Heavy sends one big bolt. Down + Heavy launches them. An element changes the color of the light." : HEAVYTHROW[w] ? "Light swings the weapon up close." : w == "rod" ? "Light strikes with the rod up close. Heavy fires a star from its tip, on the ground or in the air. Down + Heavy swings upward and launches them." : WEAPONS[w][5] == 6 ? "" : WEAPONS[w][5] == 13 ? "Light breathes a quick jet of fire up close. Heavy fires a long beam that burns the whole way across." : WEAPONS[w][5] == 15 ? w == "smokeb" ? "Light lobs a glass ball of smoke, and every third Light throws three. Heavy bursts into dream smoke that swaps left and right. Down + Heavy pops one under them." : "Light sends a sigil that flies straight, weaves, or sneaks past and comes back. Every third Light does all three. Heavy opens a sigil beside the rival, in front, behind or overhead, and it blasts them. Down + Heavy opens one in the floor." : WEAPONS[w][5] == 12 ? "Light tears scrap out of the ground and throws it. Every third Light in a row throws three. Heavy hurls a girder, a car door or a slab. Down + Heavy drives metal up under them." : WEAPONS[w][5] == 9 ? "Heavy shrinks you. Your next punch brings you back to full size and hits much harder." : WEAPONS[w][5] == 10 ? "Heavy makes you huge as the punch lands, for much more damage." : WEAPONS[w][5] == 8 ? "Each press of Light or Heavy fires one blast. Heavy is bigger and slower." : WEAPONS[w][5] ? "Heavy fires. Light still punches." : "Light and Heavy swing it. Longer weapons reach farther, heavier ones hit harder but slower."), ...row("Element", "el", (v) => ELEM[v][0]), el("p", {}, { plain: "No extra effect.", fire: "Burns the rival for a moment.", bolt: "The rival recovers slower.", water: "Splashes and shoves the rival back.", ice: "The rival walks slower." }[M1().el]), mcolor("Metal color", "wc")])]; },
    shield: () => [...row("Shield", "shield", (v) => ({ none: "None", round: "Round", kite: "Kite", tower: "Tower", hex: "Hexagon" })[v]), ...(M1().shield == "none" ? [] : [el("p", {}, "Blocking takes no damage and bounces shots back."), ...row("Symbol", "em", (v) => ({ none: "None", bolt: "Bolt", star: "Star", cross: "Cross", flame: "Flame", eye: "Eye" })[v]), el("label", { className: "csl" }, el("span", {}, "Size"), el("input", { type: "range", id: "r-sz", min: .7, max: 1.4, step: .05, value: M1().sz, oninput: (e) => change(() => { M1().sz = +e.target.value; }, "sz") })), mcolor("Face color", "s1"), mcolor("Rim and symbol color", "s2")])],
    fx: () => [...pickRow("Shape of your blasts", "shp", SHOTS2), el("p", {}, "Blasts, fireballs, water shots, spell bolts and lasers all take this shape."), ...pickRow("When a hit lands", "imp", IMPACTS), ...row("Aura", "fx", (v) => AURAS[v]), ...row("Second aura, stacked on top", "fx2", (v) => AURAS[v]), ...(M1().fx2 != "none" ? [el("label", { className: "csl" }, el("span", {}, "Second aura color"), el("input", { type: "color", id: "fx2-color", value: (M1().pcol || {}).fx2 || M1().glow, oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, fx2: e.target.value }; }, "fx2c") }))] : []), ...(M1().fx == "metal" ? [["pulse", "Pulse color", MAGC], ["metal2", "Metal color", STEELC]].map(([k, n, c]) => el("label", { className: "csl" }, el("span", {}, n), el("input", { type: "color", id: "am-" + k, value: (M1().pcol || {})[k] || c, oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [k]: e.target.value }; }, "am" + k) }))) : []), mcolor("Energy color", "glow"), el("p", {}, "Colors your aura, blasts and super."),
      el("h3", {}, "Power colors"), el("p", {}, "Change one power at a time. Magic, Rings and Elements have their own colors in their tabs."),
      ...PCOLORS.map(([k, n, c]) => el("label", { className: "csl" }, el("span", {}, n), el("input", { type: "color", id: "pc-" + k, value: (M1().pcol || {})[k] || c || M1().glow, oninput: (e) => change(() => { M1().pcol = { ...M1().pcol, [k]: e.target.value }; }, "pc" + k), onchange: () => refresh() }))),
      el("div", { className: "crow" }, btn("Use normal colors", () => { change(() => { M1().pcol = {}; }); draw(); }, { id: "pc-reset" }))]
  };
  // Move saved fighters between copies of the game, as a text file or pasted text
  const pack = () => JSON.stringify({ game: "lanternclash", fighters: customs });
  const exportAll = async () => {
    const name = "lanternclash-fighters.txt";
    try { const file = new File([pack()], name, { type: "text/plain" }); if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return say3("Exported " + customs.length + " fighters."); } } catch (e) { if (e.name == "AbortError") return; }
    const a = el("a", { href: URL.createObjectURL(new Blob([pack()], { type: "text/plain" })), download: name }); document.body.append(a); a.click(); a.remove(); say3("Saved " + name + " to your downloads.");
  };
  const copyAll = async () => { try { await navigator.clipboard.writeText(pack()); say3("Copied " + customs.length + " fighters. Open the other copy and press Paste fighters."); } catch (e) { say3("Copying was blocked. Use Export all instead."); } };
  const importAll = (text) => {
    let list; try { const d = JSON.parse(text); list = d.game == "lanternclash" ? d.fighters : null; } catch (e) {}
    if (!Array.isArray(list)) return say3("That isn't a Lantern Clash fighter export.");
    const have = new Set(customs.map((d) => JSON.stringify(d))); let n = 0; const spare = customs.length == 1 && JSON.stringify(customs[0]) == JSON.stringify(cleanC(NEWC())) ? customs[0] : null;
    for (const d of list) { if (customs.length >= MAXC) break; const c = cleanC(d), k = JSON.stringify(c); if (have.has(k)) continue; have.add(k); customs.push(c); n++; }
    if (n) { if (spare) customs.splice(customs.indexOf(spare), 1); cur = customs.length - 1; past = []; next = []; photo = null; store(); } draw(); say3(n ? "Imported " + n + " fighters." : "Nothing new to import.");
  };
  const openFile = () => { const i = el("input", { type: "file", accept: ".txt,.json,text/plain,application/json" }); i.onchange = async () => { if (i.files[0]) importAll(await i.files[0].text()); }; i.click(); };
  const paste = async () => { let t = ""; try { t = await navigator.clipboard.readText(); } catch (e) {} if (t) importAll(t); else say3("Nothing to paste. Use Import file instead."); };
  const fightersPane = () => {
    const make = (d) => { if (d.name == "New hero") d.name = "Hero " + (customs.length + 1); customs.push(d); cur = customs.length - 1; past = []; next = []; photo = null; store(); }, full = customs.length >= MAXC;
    return [el("h3", {}, "New fighter"), el("div", { className: "crow" }, btn("From a photo", () => { make(NEWC()); mode = "look"; tab = "photo"; draw(true); }, { id: "n-photo", className: "go", disabled: full }), btn("From scratch", () => { const n = NEWC(); Object.assign(n.moves, { pw: [], fx: "none", su: "none" }); make(n); mode = "look"; tab = "body"; draw(true); }, { id: "n-new", disabled: full }), btn("Random", () => { make(NEWC()); mode = "look"; random(); past = []; mode = "moves"; random(); past = []; mode = "fighters"; draw(); }, { id: "n-rand", disabled: full })),
      el("h3", {}, "Random by theme"), el("div", { className: "crow" }, Object.keys(THEMES).map((k) => btn(THEMES[k].n, () => { const d = NEWC(); themed(d, k, tint); d.name = THEMES[k].n; make(cleanC(d)); draw(); }, { id: "n-" + k, disabled: full }))),
      full ? el("p", {}, "All " + MAXC + " places are used. Delete one to make another.") : null, el("h3", {}, "Name"), el("input", { type: "text", id: "cname", value: D().name, "aria-label": "Fighter name", autocomplete: "off", oninput: (e) => change(() => { D().name = e.target.value.trim() || "Hero"; }, "name") }),
      el("h3", {}, "Saved fighters, " + customs.length + " of " + MAXC), el("div", { className: "ctiles" }, shelve().map((i) => [customs[i], i]).map(([d, i]) => { const b = btn("", () => { cur = i; past = []; next = []; photo = null; compare = false; armed = -1; say3(""); draw(); }, { className: "ctile", id: "g-" + i, "aria-pressed": i == cur }), c = el("canvas", { width: 96, height: 96 }); jobs.push(() => c.getContext("2d").drawImage(port2(BASE + i, 96, 96), 0, 0)); b.append(c, (d.fav ? "\u2605 " : "") + d.name); return b; })),
      el("h3", {}, "Move fighters"), el("div", { className: "crow" }, btn("Export all", exportAll, { id: "x-out", disabled: !customs.length }), btn("Import file", openFile, { id: "x-in" }), btn("Copy all", copyAll, { id: "x-copy", disabled: !customs.length }), btn("Paste fighters", paste, { id: "x-paste" })),
      el("div", { className: "crow" }, btn("Edit look", () => { mode = "look"; tab = "face"; draw(true); }, { id: "g-look" }), btn("Edit moves", () => { mode = "moves"; tab = "style"; draw(true); }, { id: "g-moves" }), btn("Copy", () => { const d = cleanC(JSON.parse(JSON.stringify(D()))); d.name = (d.name.slice(0, 12) + " 2").slice(0, 14); make(d); draw(); }, { id: "g-copy", disabled: full }), btn(armed == cur ? "Press again to delete" : "Delete", () => { if (armed != cur) { armed = cur; draw(); return; } armed = -1; customs.splice(cur, 1); if (sv.tour && [...sv.tour.me, ...sv.tour.op.flat()].some((v) => v >= BASE)) { sv.tour = null; save(); } if (!customs.length) customs.push(NEWC()); cur = Math.min(cur, customs.length - 1); past = []; next = []; photo = null; store(); draw(); }, { id: "g-del" }))];
  };
  // ----- drawing the screen -----
  const tools = () => {
    const f = document.activeElement?.id, fits = D().fits || [], many = fits.length > 1;
    // Flip through this fighter's outfits from any tab; with only one, offer to make another
    const outfit = btn(many ? "Outfit " + ((D().wear || 0) + 1) + "/" + fits.length + " \u25b8" : "+ Outfit", () => {
      if (many) { change(() => wearFit(D(), ((D().wear || 0) + 1) % D().fits.length)); say3("Wearing " + D().fits[D().wear].n); }
      else { change(() => addFit(D())); say3("Outfit added. Change its look and moves on the other tabs."); }
      refresh();
    }, { id: "t-fit", "aria-label": many ? "Next outfit. Wearing " + fits[D().wear || 0].n : "Add an outfit" });
    $("ctools").replaceChildren(outfit, btn(ANIM[act][0] + " \u25b8", () => { act = (act + 1) % ANIM.length; tools(); }, { id: "t-anim", "aria-label": "Preview move: " + ANIM[act][0] }), btn(VIEWS[zoomK][0] + " \u2315", () => { zoomK = (zoomK + 1) % VIEWS.length; tools(); }, { id: "t-zoom", "aria-label": "Zoom: " + VIEWS[zoomK][0] }), btn("\u21c4", () => { turn += Math.PI; }, { id: "t-turn", "aria-label": "Turn around" }), btn("Undo", undo, { id: "t-undo", disabled: !past.length }), btn("Redo", redo, { id: "t-redo", disabled: !next.length }), btn(D().fav ? "\u2605" : "\u2606", () => { change(() => { if (D().fav) delete D().fav; else D().fav = true; }); refresh(); }, { id: "g-fav", "aria-label": D().fav ? "Remove from favorites" : "Favorite", "aria-pressed": !!D().fav }), ...(mode == "fighters" ? [] : [btn("Random", random, { id: "t-rand" })]), ...(photo ? [btn("Photo", () => { compare = !compare; showRef(); tools(); }, { id: "t-cmp", "aria-pressed": compare, "aria-label": "Compare with photo" })] : []), btn("Test", test, { id: "t-test" })); if (f && f.startsWith("t-")) $(f)?.focus({ preventScroll: true });
  };
  let tabKey = "", allTabs = false;
  const GROUPS = { movesfind: "Set up", movespowers: "Powers", movesmagic: "Classes", movesstyle: "Fighting", lookfind: "Start", lookbody: "Body and head", lookgear: "Wear", lookfire: "Effects", lookback: "Extras" };
  const tabRow = (tabs) => {
    const row = $("ctabs"), key = tabs.map((t) => t[0]).join();
    row.hidden = !tabs.length;
    if (key != tabKey) { tabKey = key; allTabs = false; row.replaceChildren(...(tabs.length ? [btn("", () => { allTabs = !allTabs; draw(); }, { id: "c-all", "aria-label": "Show all tabs" })] : []), ...tabs.flatMap(([k, n]) => [...(GROUPS[mode + k] ? [el("b", { className: "tgroup" }, GROUPS[mode + k])] : []), btn(n, () => { tab = k; bslot = -1; allTabs = false; draw(true); if (k == "find") $("f-q")?.focus({ preventScroll: true }); }, { role: "tab", id: "b-" + k })])); }
    // Class tabs stay folded away under Classes, except the one that is open
    for (const [k] of tabs) { const b = $("b-" + k); b.setAttribute("aria-selected", tab == k); b.hidden = !allTabs && mode == "moves" && !!CLASSINFO[k] && tab != k; }
    if (tabs.length) $("c-all").textContent = allTabs ? "\u2715 Close" : "\u25a6 All";
    row.classList.toggle("all", allTabs);
  };
  const refresh = () => { const y = pane.scrollTop; draw(); pane.scrollTop = y; };
  const draw = (top) => {
    if (!editing) return; if (top && !busy) say3(""); const f = document.activeElement?.id, y = top ? 0 : pane.scrollTop, tabs = mode == "look" ? LOOKTABS : mode == "moves" ? MOVETABS : []; jobs = []; if (tabs.length && !tabs.some((t) => t[0] == tab)) tab = tabs[1][0];
    $("cmode").replaceChildren(...[["fighters", "Fighters"], ["look", "Look"], ["moves", "Moves"]].map(([k, n]) => btn(n, () => { mode = k; armed = -1; draw(true); }, { id: "h-" + k, "aria-pressed": mode == k })));
    tabRow(tabs);
    // A tab that fails says why instead of coming up empty
    shown.parts.clear(); shown.col.clear();
    try { const body = mode == "fighters" ? fightersPane() : [...(mode == "moves" ? slotBar() : []), ...PANES[tab]()]; if (mode == "look" && shown.parts.size) body.push(tabTools()); pane.replaceChildren(...body.filter((v) => v != null)); if (mode == "moves") badge(); hexBoxes(); }
    catch (e) { pane.replaceChildren(el("p", {}, "This tab hit a problem. Send a screenshot of this message: " + tab + ": " + e.message)); }
    pane.append(el("p", { className: "ver" }, "Version " + BUILD_ID));
    // Only the list itself scrolls: put back anything a phone browser has nudged out of place
    for (const q of [root, root.querySelector(".cbody"), root.querySelector(".cside")]) q.scrollTop = 0;
    pane.scrollTop = y; tools(); showRef(); $("b-" + tab)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (f && document.activeElement?.id != f) { const e = $(f); if (e && root.contains(e) && !e.disabled) e.focus({ preventScroll: true }); else if (root.classList.contains("pad")) (pane.querySelector("button:not(:disabled),input") || $("cdone")).focus(); }
  };
  // ----- controller and arrow keys: move to the nearest control in that direction -----
  const spots = () => [...root.querySelectorAll("button:not(:disabled),input:not([type=file])")].filter((e) => e.offsetParent), box = (e) => e.getBoundingClientRect();
  const zone = (e) => e.closest("header,#ctools,#ctabs,#cpane");
  // Up and down never jump sideways into the other column
  const col = (e) => e.closest("header,.cview,.cside"), above = (m, n) => { const p = box(m), q = box(n); return p.left < q.right - 1 && q.left < p.right - 1; };
  const steer = (dx, dy, joy) => {
    root.classList.add("pad"); const a = document.activeElement; if (!root.contains(a) || a == root || a == document.body) { (pane.querySelector("button:not(:disabled),input") || $("cdone")).focus(); return; }
    if (a.type == "range" && dx) { a.value = +a.value + dx * +a.step; a.dispatchEvent(new Event("input", { bubbles: true })); return; }
    const p = box(a), px = p.left + p.width / 2, py = p.top + p.height / 2; let best = null, bd = 1e9;
    // Stay in the same section while there is somewhere to go, then cross to the next one
    for (const same of [true, false]) { if (best) break; for (const e of spots()) { if (e == a || (zone(e) == zone(a)) != same || joy && e.type == "color") continue; if (dy && !same && !above(col(e), col(a))) continue; const q = box(e), mx = q.left + q.width / 2 - px, my = q.top + q.height / 2 - py, fwd = dx ? dx * (dx > 0 ? q.left - p.left : p.right - q.right) : dy * (dy > 0 ? q.top - p.top : p.bottom - q.bottom) * 1, main = dx ? mx * dx : my * dy, side = dx ? Math.max(0, Math.abs(my) - (p.height + q.height) / 2 + 4) : Math.max(0, Math.abs(mx) - (p.width + q.width) / 2 + 4); if (main <= 4) continue; const d = main + side * 3.2 + (dx ? Math.abs(my) : Math.abs(mx)) * .25 + (e.parentNode != a.parentNode ? 8 : 0); if (dx && same && side > 0) continue; if (d < bd) { bd = d; best = e; } } }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: "nearest", inline: "nearest" }); S.move(); }
  };
  const hop = (n) => { const tabs = mode == "look" ? LOOKTABS : mode == "moves" ? MOVETABS : null, modes = ["fighters", "look", "moves"]; root.classList.add("pad"); let i = tabs ? tabs.findIndex((t) => t[0] == tab) + n : n > 0 ? 1e3 : -1; if (tabs && tabs[i]) { tab = tabs[i][0]; draw(true); $("b-" + tab).focus(); } else { mode = modes[(modes.indexOf(mode) + (n > 0 ? 1 : 2)) % 3]; const t = mode == "look" ? LOOKTABS : mode == "moves" ? MOVETABS : null; if (t) tab = t[n > 0 ? 0 : t.length - 1][0]; draw(true); $("h-" + mode).focus(); } S.move(); };
  // Called every step while open. e: fresh presses, h: what is held
  const pad = (e, h) => {
    const x = h.x, y = h.y; if (x || y) { hold++; if (e.x || e.y || hold > 22 && hold % 5 == 0) steer(e.x || (hold > 22 ? x : 0), e.x ? 0 : e.y || (hold > 22 && !x ? y : 0), true); } else hold = 0;
    if (e.ok) { const a = document.activeElement; root.classList.add("pad"); if (root.contains(a)) a.type == "color" ? a.showPicker?.() : a.click(); else steer(0, 1, true); } else if (e.bk) { if (mode == "fighters") close(); else { mode = "fighters"; draw(true); $("h-fighters").focus(); } } else if (e.t) hop(-1); else if (e.u) hop(1); else if (e.l) undo(); else if (e.h) redo(); else if (e.st) close();
  };
  addEventListener("keydown", (e) => {
    if (!editing) return; const a = document.activeElement, typing = a && a.type == "text"; if (e.key == "Escape") { e.preventDefault(); return mode == "fighters" ? close() : (mode = "fighters", draw(true)); }
    if ((e.ctrlKey || e.metaKey) && !typing && e.code == "KeyZ") { e.preventDefault(); return e.shiftKey ? redo() : undo(); } if ((e.ctrlKey || e.metaKey) && !typing && e.code == "KeyY") { e.preventDefault(); return redo(); }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && !(typing && d[0]) && !(a && a.type == "range" && d[0])) { e.preventDefault(); steer(...d); }
  });
  root.addEventListener("pointerdown", () => root.classList.remove("pad"));
  $("cfile").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; read(f); };
  const open = () => { if (!customs.length) customs.push(NEWC()); cur = Math.min(cur, customs.length - 1); past = []; next = []; photo = null; compare = false; armed = -1; mode = "fighters"; editing = true; root.hidden = false; for (const k in key) key[k] = 0; store(); say3(""); draw(true); (padN ? $("n-photo") : $("cdone")).focus({ preventScroll: true }); loop(); };
  const close = () => { editing = false; root.hidden = true; photo = null; jobs = []; busy = false; S.ok(); };
  const test = () => { const i = BASE + cur; close(); setMode("arcade"); tour = null; const r = shuf([0, 1, 2, 3, 4, 5, 6, 7]); pick = [[i, r[0]], [r[1], r[2]]]; stI = R() * ST.length | 0; kz = 1; newFight2(pick[0], pick[1]); teams[0].mt = 300; };
  $("cdone").onclick = close;
  // Back goes to the fighter list, and from there out to the main menu
  $("cback").onclick = () => { if (mode == "fighters") return close(); mode = "fighters"; armed = -1; draw(true); $("h-fighters").focus(); };
  // Straight to the match with the fighter being edited already picked
  $("cfight").onclick = () => { const i = BASE + cur; close(); setMode("arcade"); tour = null; preset = i; openSetup(); };
  return { open, pad, read };
})();
