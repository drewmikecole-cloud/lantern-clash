// npm test: plays the built game in a real browser. The site only updates if this passes.
import { chromium } from "playwright";
import { build } from "../scripts/build.mjs";
import { serve } from "../scripts/serve.mjs";
import assert from "node:assert/strict";

build();
const server = await serve(8123, "/lantern-clash/"), url = "http://127.0.0.1:8123/lantern-clash/";
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const step = (name) => console.log("ok  " + name);
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errors = [], outside = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // The photo library prints its own start-up notes as errors, so those are skipped
  page.on("console", (m) => m.type() == "error" && !/^(INFO|W\d{4}|I\d{4})|TensorFlow|XNNPACK|OpenGL/.test(m.text()) && errors.push(m.text()));
  page.on("request", (q) => { if (!q.url().startsWith(url) && !/^(data|blob):/.test(q.url())) outside.push(q.url()); });
  // A pretend controller, switched on later
  await page.addInitScript(() => { window.pad = null; navigator.getGamepads = () => [window.pad]; });
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  assert.equal(await page.evaluate(() => LC.scene), "title"); step("title screen");

  await page.touchscreen.tap(420, 150); await page.waitForFunction(() => LC.scene == "menu" && LC.cam == 1);
  await page.touchscreen.tap(80, 105); await page.waitForFunction(() => LC.scene == "setup"); await page.waitForTimeout(500); await page.keyboard.press("Enter", { delay: 150 }); await page.waitForFunction(() => LC.scene == "select" && LC.zoom == 1); step("menu, match setup and zoom to fighter select");

  await page.evaluate(() => { requestAnimationFrame = () => 0; }); await page.waitForTimeout(80);
  await page.evaluate(() => {
    window.key = (c, d) => dispatchEvent(new KeyboardEvent(d ? "keydown" : "keyup", { code: c }));
    window.run = (n) => { for (let i = 0; i < n; i++) LC.tick(); };
    window.me = () => { const t = LC.s.teams[0]; return t.m[t.a]; };
  });
  for (let a = 0; a < 8; a++) await page.evaluate((a) => { LC.set("demo", [a, (a + 1) % 8], [(a + 3) % 8, (a + 5) % 8], a % 3); run(500); }, a);
  step("all eight fighters in computer fights");

  // Savage frenzy must cross the ground on foot, both ways, never jumping; Phoenix burst must reach a rival at the far wall
  const sup = await page.evaluate(() => ["maul", "phoenix"].map((k) => {
    LC.set("train", [0, 1], [4, 6], 0); run(150); const f = me(), o = LC.s.teams[1].m[LC.s.teams[1].a], was = f.c.su; f.c.su = { k, n: k }; f.x = k == "maul" ? 300 : 40; o.x = k == "maul" ? 420 : 5000; run(3);
    let far = 0, turns = 0, dir = 0, x = f.x, low = o.hp; key("KeyT", 1); run(2); key("KeyT", 0); for (let i = 0; i < 330; i++) { run(1); const d = f.x - x; x = f.x; far = Math.max(far, Math.abs(d)); if (Math.abs(d) > 3 && Math.sign(d) != dir) { dir = Math.sign(d); turns++; } low = Math.min(low, o.hp); }
    f.c.su = was; return { far, turns, hurt: o.hp - low, y: f.y };
  }));
  assert.ok(sup[0].far < 45 && sup[0].turns >= 5 && sup[0].hurt > 100 && sup[0].y == 0, "Savage frenzy " + JSON.stringify(sup[0]));
  assert.ok(sup[1].hurt > 100 && sup[1].y == 0, "Phoenix burst " + JSON.stringify(sup[1])); step("claw charges and phoenix fire");

  // A form stays until its button is pressed again, and one shared cooldown covers every change
  const form = await page.evaluate(() => {
    LC.set("train", [0, 1], [4, 6], 0); run(150); const f = me(), o = LC.s.teams[1].m[LC.s.teams[1].a], own = f.c, D = LC.dev, go = (k) => { D.KINDS[D.ABILITIES[k].kind](f, D.ABILITIES[k], o); run(45); }, r = [];
    go("h_grow"); r.push(f.formId == "h_grow"); go("h_grow"); r.push(f.formId == "h_grow"); go("bearform"); r.push(f.formId == "h_grow");
    run(1500); r.push(f.formId == "h_grow"); go("g_vboost"); run(600); r.push(f.formId == "h_grow" && f.c != own);
    go("bearform"); r.push(f.formId == "bear" && f.c.beast == "bear"); run(500); go("bearform"); r.push(f.c == own && !f.formId); go("x_giant"); r.push(f.c == own); return r;
  });
  assert.ok(form.every(Boolean), "forms last and share a cooldown " + form); step("forms last and share a cooldown");

  // No super may lose track of where anyone is, hit or miss, and body flames keep the parts that were picked
  const lost = await page.evaluate(() => { const D = LC.dev, bad = []; D.quiet(true); for (const k of Object.keys(D.SUPERFX)) for (const miss of [0, 1]) { LC.set("train", [0, 1], [4, 6], 0); run(130); const f = me(), o = LC.s.teams[1].m[LC.s.teams[1].a]; o.x = f.x + 190; D.SUPERFX[k](f, o); for (let i = 0; i < 190; i++) { if (miss) o.inv = 9; run(1); if (![f.x, f.y, o.x, o.y].every(Number.isFinite)) { bad.push(k + miss); break; } } } D.quiet(false); return bad; });
  assert.deepEqual(lost, []); step("every super keeps both fighters in the arena");
  const flame = await page.evaluate(() => { const D = LC.dev, n = D.NEWC(), q = (burn) => D.cleanC({ ...n, look: { ...n.look, burn } }).look.burn.join(), old = D.cleanC({ ...n, moves: { ...n.moves, fx: "torch", flame: ["legs"], pcol: { torch: "#3060ff" } } }); return [q(["legs", "x"]), q([]), q(["arms", "head"]), old.look.burn.join() + old.look.col.burn + old.moves.fx]; });
  assert.deepEqual(flame, ["legs", "", "head,arms", "legs#3060ffnone"]); step("body flames remember their parts");
  const lit = await page.evaluate(() => { const D = LC.dev, r = (burn) => { const n = D.NEWC(); n.look.burn = burn; return !!D.headOf(D.makeFighter(D.cleanC(n), "t")); }; return [r(["head"]), r(["arms"])]; });
  assert.deepEqual(lit, [true, false]); step("fire eyes sit on the drawn head");
  // Every type of every map plays, the choice is remembered, and the picker reaches them
  const types = await page.evaluate(() => { const D = LC.dev, bad = [], n = []; D.ST.forEach((m, i) => { n.push(m.types ? m.types.map((t) => t.n).join("|") : "-"); for (let v = 0; v < (m.types ? m.types.length : 1); v++) { D.mapType(i, v); LC.set("train", [0, 1], [4, 6], i); run(3); if (LC.scene != "fight") bad.push(i + "." + v); } D.mapType(i, 0); }); return { bad, n: n.join() }; });
  assert.deepEqual(types.bad, []); assert.equal(types.n, "-,-,Normal day|Incursion,Normal night|Incursion,-,-,Normal|Incursion,Incursion|Normal day|Wasteland,Normal|Incursion,Normal day|Incursion|Wasteland,Fight night|Wasteland,-,-,Rainy night|Incursion,Normal day|Chaos,Normal|Chaos,Normal|Incursion|Chaos"); step("every type of every map");
  // The ground metal weapon throws on both buttons, from well outside arm's reach
  const rip = await page.evaluate(() => ["KeyF", "KeyG"].map((k) => { const D = LC.dev, n = D.NEWC(); n.moves.wp = "metalw"; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 260; let hit = 0; key(k, 1); for (let i = 0; i < 60; i++) { if (i == 3) key(k, 0); LC.tick(); if (o.st == "hit" || o.st == "fall") hit = 1; } D.quiet(false); return hit; }));
  assert.deepEqual(rip, [1, 1]); step("ground metal hits from range on Light and Heavy");
  const hot = await page.evaluate(() => ["fireblast", "firebeam"].flatMap((w) => ["KeyF", "KeyG"].map((k) => { const D = LC.dev, n = D.NEWC(); n.moves.wp = w; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 180; let hit = 0; key(k, 1); for (let i = 0; i < 60; i++) { if (i == 3) key(k, 0); LC.tick(); if (o.st == "hit" || o.st == "fall") hit = 1; } D.quiet(false); return hit; })));
  assert.deepEqual(hot, [1, 1, 1, 1]); step("fire blast and fire beam hit on Light and Heavy");
  // The Starheart rod strikes up close on Light and fires from range on Heavy, also when it is only on Heavy
  const rod = await page.evaluate(() => [["KeyF", 70, "rod", "same"], ["KeyF", 260, "rod", "same"], ["KeyG", 260, "rod", "same"], ["KeyG", 260, "sword", "rod"]].map(([k, gap, wp, wph]) => { const D = LC.dev, n = D.NEWC(); n.moves.wp = wp; n.moves.wph = wph; LC.set("train", [0, 1], [4, 6], 0); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + gap; let hit = 0; key(k, 1); for (let i = 0; i < 60; i++) { if (i == 3) key(k, 0); run(1); if (o.st == "hit" || o.st == "fall") hit = 1; } return hit; }));
  assert.deepEqual(rod, [1, 0, 1, 1]); step("Starheart rod strikes up close and fires from range");
  // Metalbenders stand on a slab to fly; nobody else does
  const slab = await page.evaluate(() => [{ pw: ["g_mbgird"], air: "flight" }, { air: "metal" }, { air: "flight" }].map((m) => { const D = LC.dev, n = D.NEWC(); LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(); f.c = D.makeFighter(D.cleanC({ ...n, moves: { ...n.moves, ...m } }), "t"); key("KeyW", 1); run(40); D.quiet(false); run(2); key("KeyW", 0); return !!f.flying + "," + D.rides(f.c); }));
  assert.deepEqual(slab, ["true,true", "true,true", "true,false"]); step("metal flight rides a slab");
  // Back tentacles reach farther than fists, and each of their powers lands
  const reach = await page.evaluate(() => ["KeyF", "KeyG", "ytflurry", "ytslam", "ytspear"].map((k) => { const D = LC.dev, n = D.NEWC(); n.moves.wp = "tentw"; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 150; let hit = 0; if (k[0] == "K") key(k, 1); else D.KINDS.spell(f, D.ABILITIES["g_" + k]); for (let i = 0; i < 70; i++) { if (i == 3 && k[0] == "K") key(k, 0); LC.tick(); if (o.st == "hit" || o.st == "fall") hit = 1; } D.quiet(false); run(2); return hit; }));
  assert.deepEqual(reach, [1, 1, 1, 1, 1]); step("tentacles hit from range, as a weapon and as powers");
  // A heavy crowbar swing breaks a barrier and still lands; a heavy sword swing is soaked up by it
  const pry = await page.evaluate(() => ["crowbar", "sword"].map((wp) => { const D = LC.dev, n = D.NEWC(); n.moves.wp = wp; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 80; o.ward = { hp: 9999, t: 999 }; let hurt = 0; key("KeyG", 1); for (let i = 0; i < 40; i++) { if (i == 3) key("KeyG", 0); run(1); if (o.st == "hit" || o.st == "fall") hurt = 1; } D.quiet(false); return hurt + "," + !!o.ward; }));
  assert.deepEqual(pry, ["1,false", "0,true"]); step("crowbar breaks barriers");
  // The same fighter on both sides wears something else, for built-in and saved fighters, through to the result screen
  const twin = await page.evaluate(() => { const D = LC.dev, out = []; D.fitSel[3] = "alt"; const n = D.dressId(3); out.push(n < 0, D.CH[n].n == D.CH[3].n, D.CH.length < 100); LC.set("arcade", [3], [n], 0); run(200); out.push(D.A(1).c.alt == 1 && !D.A(0).c.alt); D.A(1).hp = 0; run(700); delete D.fitSel[3]; out.push(D.dressId(5) == 5); return out; });
  assert.deepEqual(twin, [true, true, true, true, true]); step("same fighter, separate outfits");
  // Every illusion hits, and both of the class weapons do on Light and Heavy
  const trick = await page.evaluate(() => [...Object.keys(LC.dev.ABILITIES).filter((k) => LC.dev.ABILITIES[k].trick && k != "g_tkbox"), "sigilw/KeyF", "sigilw/KeyG", "smokeb/KeyF", "smokeb/KeyG"].filter((k) => { const D = LC.dev, n = D.NEWC(), [wp, b] = k.split("/"); if (b) n.moves.wp = wp; n.look.smoke = 1.5; n.look.hat = "space"; n.look.bubz = .6; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 170; let hit = 0, last = o.hp; if (b) key(b, 1); else D.KINDS.spell(f, D.ABILITIES[k], o); for (let i = 0; i < 190; i++) { if (i == 3 && b) key(b, 0); if (i % 40 == 9) D.quiet(false); run(1); D.quiet(true); if (o.hp < last) hit = 1; last = o.hp; } D.quiet(false); return !hit || !Number.isFinite(f.x + f.y + o.x + o.y) || f.y || o.y; }));
  assert.deepEqual(trick, []); step("illusions and trick weapons");
  // The wand hits from range on both buttons, every wizard spell lands, and the mirror charm turns a shot around
  const wiz = await page.evaluate(() => [...Object.keys(LC.dev.ABILITIES).filter((k) => LC.dev.ABILITIES[k].wiz && k != "g_wzward"), "KeyF", "KeyG"].filter((k) => { const D = LC.dev, n = D.NEWC(), b = k[0] == "K"; if (b) n.moves.wp = "wand"; LC.set("train", [0, 1], [4, 6], 0); D.quiet(true); run(130); const f = me(), o = D.A(1); f.c = D.makeFighter(D.cleanC(n), "t"); o.x = f.x + 170; let hit = 0, last = o.hp; if (b) key(k, 1); else D.KINDS.spell(f, D.ABILITIES[k], o); for (let i = 0; i < 190; i++) { if (i == 3 && b) key(k, 0); if (i % 40 == 9) D.quiet(false); run(1); D.quiet(true); if (o.hp < last) hit = 1; last = o.hp; } D.quiet(false); return !hit || !Number.isFinite(f.x + f.y + o.x + o.y) || f.y || o.y; }));
  assert.deepEqual(wiz, []);
  const mirror = await page.evaluate(() => { const D = LC.dev, n = D.NEWC(); LC.set("train", [0, 1], [4, 6], 0); run(130); const f = me(), o = D.A(1), hp = f.hp, was = o.hp; o.x = f.x + 300; D.KINDS.spell(f, D.ABILITIES.g_wzward, o); run(20); const c = o.c; n.moves.wp = "wand"; o.c = D.makeFighter(D.cleanC(n), "t"); D.KINDS.spell(o, D.ABILITIES.g_wzdisarm, f); let hurt = 0; for (let i = 0; i < 90; i++) { run(1); if (o.hp < was) hurt = 1; } o.c = c; return [f.hp == hp, hurt]; });
  assert.deepEqual(mirror, [true, 1]); step("wand and wizard spells");
  const wear = await page.evaluate(() => { const D = LC.dev, n = D.NEWC(), q = (l) => { const c = D.cleanC({ ...n, look: { ...n.look, ...l, col: { ...n.look.col, ...l.col } } }).look; return [c.smoke, c.smokeat, c.col.smoke, c.bubz, c.col.bubble].join(); }; return [q({}), q({ smoke: 9, smokeat: "x", bubz: 7 }), q({ smoke: 1, smokeat: "ground", bubz: .5, col: { smoke: "#102030", bubble: "#ff0000" } })]; });
  assert.deepEqual(wear, ["0,both,#7fe0a0,0,#6a5aff", "2.5,both,#7fe0a0,0,#6a5aff", "1,ground,#102030,0.5,#ff0000"]); step("smoke and glass tint save");
  // A swipe that starts on a picture in the creator has to scroll the list
  const swipe = await page.evaluate(() => { const p = document.getElementById("cpane"), c = document.createElement("canvas"), b = document.createElement("button"); b.className = "ctile"; b.append(c); p.append(b); const v = [getComputedStyle(c).touchAction, getComputedStyle(b).touchAction, getComputedStyle(document.querySelector("body > canvas, #c")).touchAction]; b.remove(); return v; });
  assert.deepEqual(swipe, ["manipulation", "manipulation", "none"]); step("creator pictures scroll");
  // The dodge: back, through the rival, up and both diagonals, and nothing lands during it
  const dodge = await page.evaluate(() => [[], ["KeyD"], ["KeyW"], ["KeyW", "KeyD"], ["KeyW", "KeyA"]].map((K) => { LC.set("train", [0, 1], [4, 6], 0); run(130); const D = LC.dev, f = me(), o = D.A(1); o.x = f.x + 80; const x = f.x, hp = f.hp; let top = 0; K.forEach((k) => key(k, 1)); key("KeyC", 1); run(2); K.forEach((k) => key(k, 0)); key("KeyC", 0); const safe = D.hurt(1, 0, { d: 50, st: 20, kb: 3 }) === false && f.hp == hp; for (let i = 0; i < 60; i++) { run(1); top = Math.min(top, f.y); } return [Math.sign(Math.round((f.x - x) / 40)), top < -40, safe, f.st, f.y].join(); }));
  assert.deepEqual(dodge, ["-1,false,true,idle,0", "1,false,true,idle,0", "0,true,true,idle,0", "1,true,true,idle,0", "-1,true,true,idle,0"]); step("dodge every way");
  // The move list performs moves in a match of its own; the paused one must come back exactly as it was
  const list = await page.evaluate(() => { LC.set("arcade", [0, 1], [4, 6], 0); run(140); const D = LC.dev, look = () => JSON.stringify([0, 1].map((i) => { const f = D.A(i); return [f.x, f.y, f.hp, f.st, f.t]; })) + LC.s.mode + LC.s.timer; const was = look(); key("KeyP", 1); run(1); key("KeyP", 0); D.openMoves(); run(2); let hits = 0, n = 0; for (let i = 0; i < D.ML.rows.length; i++) { D.pickMove(i); run(150); n++; if (Math.max(D.ML.best, D.ML.dmg) > 0) hits++; } key("KeyG", 1); run(1); key("KeyG", 0); run(2); return [was == look(), LC.s.paused, LC.help, n >= 9, hits >= 6]; });
  assert.deepEqual(list, [true, true, false, true, true]); step("move list previews");
  // Slow frames trim the effects a step at a time, never the whole game at once
  const trims = await page.evaluate(() => { const D = LC.dev, out = [D.trim]; D.trim = 1; out.push(D.perf().low); D.trim = 2; out.push(D.perf().low); D.trim = 0; return out; });
  assert.deepEqual(trims, [0, false, true]); step("effects trim in steps");
  // Your own fighters: favorites first, then A to Z, without moving the saved order
  const shelf = await page.evaluate(() => { const D = LC.dev, had = localStorage.getItem("lanternclash.custom.v1"); return { ids: D.sortTest([["zed"], ["Bo"], ["mia", 1], ["ada"], ["Kit", 1]]), had: had === localStorage.getItem("lanternclash.custom.v1"), sheet: D.mapSheetOk }; });
  assert.deepEqual(shelf, { ids: ["Kit", "mia", "ada", "Bo", "zed"], had: true, sheet: true }); step("roster order and ready-made map previews");
  // The finality follows the weapon and the powers, and every scene plays to the end
  const fins = await page.evaluate(() => {
    const D = LC.dev, n = D.NEWC(), made = (m) => D.makeFighter(D.cleanC({ ...n, moves: { ...n.moves, pw: [], fx: "none", wp: "none", ...m } }), "t"), name = (m) => D.finOf(made(m)).k + "/" + D.finOf(made(m)).el, bad = [];
    D.quiet(true); for (const k of Object.keys(D.SCENES)) { LC.set("arcade", [0, 1], [4, 6], 0); run(130); const f = me(); D.finale(Object.assign({}, D.finOf(made({})), { k })); for (let i = 0; i < 262; i++) { if (i == 100 || i == 152) { D.quiet(false); run(1); D.quiet(true); } else run(1); if (!Number.isFinite(f.x + f.y)) { bad.push(k); break; } } if (Math.abs(f.y) > 1) bad.push(k + " left in the air"); } D.quiet(false);
    return { bad, names: [name({ wp: "katana", pw: ["fire"] }), name({ wp: "bow", pw: ["ice"] }), name({ pw: ["g_ylash", "g_yspikes"] }), name({ wp: "hammer" }), name({}), name({ pw: ["g_mbgird", "g_mbwrap"] })] };
  });
  assert.deepEqual(fins.bad, []); assert.deepEqual(fins.names, ["cuts/fire", "volley/ice", "devour/", "crash/", "fists/", "coffin/"]); step("finalities follow weapon and powers");

  const box = await page.evaluate(() => { LC.set("train", [0, 1], [4, 6], 0); run(110); document.body.classList.add("touch"); dispatchEvent(new Event("resize")); run(1); return [...document.querySelectorAll("#stick,#btns button")].every((e) => { const r = e.getBoundingClientRect(); return r.width > 30 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }); });
  assert.ok(box, "touch controls are on screen");
  for (const b of ["l", "h", "s", "u", "t", "d"]) {
    const st = await page.evaluate((b) => { LC.set("train", [0, 1], [4, 6], 0); run(170); const before = me().id, e = document.querySelector(`[data-b=${b}]`); e.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 1 })); run(3); e.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1 })); return b == "t" ? me().id != before : me().st == "atk"; }, b);
    assert.ok(st, "touch button " + b);
  }
  step("touch controls");

  const pad = await page.evaluate(() => { const mk = (on) => ({ connected: true, id: "test", axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: on.includes(i), value: +on.includes(i) })) }); LC.set("train", [0, 1], [4, 6], 0); run(110); const x = me().x; pad = mk([15]); run(12); const walked = me().x > x; pad = mk([]); run(5); pad = mk([2]); run(3); const hit = me().st == "atk"; pad = null; run(40); return walked && hit; });
  assert.ok(pad); step("controller");

  const won = await page.evaluate(() => { LC.set("arcade", [0, 1], [4, 6], 0); run(110); key("KeyD", 1); for (let i = 0; i < 4000 && LC.s.phase == "go"; i++) { LC.hp(0, 900); for (const f of LC.s.teams[1].m) if (f.hp > 1) f.hp = 1; key("KeyF", i % 14 < 3); LC.tick(); } key("KeyD", 0); key("KeyF", 0); for (let i = 0; i < 600 && LC.scene == "fight"; i++) LC.tick(); run(20); return LC.scene + LC.s.winner; });
  assert.equal(won, "result0"); step("knockout and results screen");

  await page.evaluate(() => localStorage.setItem("lanternclash.custom.v1", JSON.stringify([{ name: "Tester", pw: ["fly", "laser", "chest", "bolt", "toss"], wp: "hammer", el: "fire", shield: "round" }])));
  await page.reload(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => LC.list.at(-1)), "Tester"); step("custom fighters are saved");

  // A save from the first creator (above) must still open, and a new-style fighter must fight
  const made = await page.evaluate(() => { const c = LC.dev.makeFighter(LC.dev.cleanC(LC.dev.NEWC()), "t"); return !!c.look && c.id == "t"; });
  assert.ok(made, "new fighter");
  await page.evaluate(() => { requestAnimationFrame = () => 0; }); await page.waitForTimeout(80);
  for (let a = 0; a < 3; a++) await page.evaluate((a) => { const n = LC.list.length - 1; LC.set("demo", [n, a], [a + 2, n], a); for (let i = 0; i < 900; i++) LC.tick(); }, a);
  step("custom fighter in computer fights");

  // Every part, slider end, finish, pattern, emblem and theme must draw in several poses, and survive saving
  const wide = await page.evaluate(() => {
    const D = LC.dev, bad = []; let n = 0;
    const draw = (name, patch, moves) => { try { const d = D.NEWC(); patch(d.look, d.moves); const c = D.makeFighter(D.cleanC(JSON.parse(JSON.stringify(d))), "x"); for (const p of ["idle", "kick", "win"]) { const v = D.sprite(c, D.P[p], 30, { st: p == "kick" ? "atk" : "idle", dir: 1 }); if (p == "idle") { const q = v.getContext("2d").getImageData(100, 80, 60, 105).data; let on = 0; for (let i = 3; i < q.length; i += 4) on += q[i] > 200; if (on < 300) bad.push(name + " blank"); } } n++; } catch (e) { bad.push(name + ": " + e.message); } };
    for (const k in D.PARTS) for (const [v] of D.PARTS[k]) draw(k + "=" + v, (l) => { l[k] = v; if (k == "capes" || k == "capeat") l.back = "cape"; });
    for (const k in D.RANGES) for (const i of [0, 1]) draw(k + i, (l) => { l[k] = D.RANGES[k][i]; });
    for (const s in D.SLOTS2) { for (const m in D.MATERIALS) draw(s + ":" + m, (l) => { l.mat = { [s]: m }; l.armor = "full"; l.back = "cape"; l.hat = "cap"; }); for (const m in D.PATTERNS) draw(s + "/" + m, (l) => { l.pat = { [s]: m }; }); }
    for (const e of [...Object.keys(D.EMSHAPES), "star", "K", "7"]) draw("emblem " + e, (l) => { l.em = Object.keys(D.EMSPOTS).map((at) => ({ s: e, c: "#ffffff", x: 0, y: 0, z: 1, r: 30, m: 1, o: 1, at })); });
    for (const k of ["stance", "vic", "flyp", "atk", "shp", "imp", "wfin", "wp"]) for (const v of D.OPTS[k]) draw(k + "=" + v, (l, m) => { m[k] = v; if (k == "wfin") m.wp = "sword"; });
    const full = D.NEWC(); full.look.em = [{ s: "disc", c: "#112233", x: .5, y: -.5, z: 1.5, r: 45, m: 1, o: 0, at: "back" }]; full.look.mat = { top: "chrome" }; full.look.pat = { pants: "hex" }; full.look.patc = { pants: "#abcdef" }; full.look.tall = 1.2; full.moves.shp = "dragon";
    const kept = D.cleanC(JSON.parse(JSON.stringify(full))); if (JSON.stringify(kept.look) != JSON.stringify(full.look) || kept.moves.shp != "dragon") bad.push("save changed");
    const junk = D.cleanC({ look: { em: [{ s: "<b>", at: "x" }, 5, null], mat: { top: "zzz", constructor: "metal" }, pat: 7, patc: { top: "red" }, tall: 99 }, moves: { shp: "nope", wsz: 40, wt: "x" } }); if (junk.look.em.length || Object.keys(junk.look.mat).length || Object.keys(junk.look.pat).length || junk.look.tall != 1 || junk.moves.shp != "auto" || junk.moves.wsz != 1) bad.push("junk save let through");
    return { n, bad };
  });
  assert.deepEqual(wide.bad, []); step(wide.n + " creator options draw and save");

  // Creator: open it, make a fighter from a picture with no face, move around with the arrow keys
  await page.reload(); await page.waitForTimeout(300);
  await page.touchscreen.tap(420, 150); await page.waitForFunction(() => LC.scene == "menu" && LC.cam == 1);
  // Held briefly and spaced out, so a slow machine still sees each press
  const tap = async (k) => { await page.keyboard.press(k, { delay: 150 }); await page.waitForTimeout(250); };
  await page.waitForTimeout(300);
  for (let i = 0; i < 3; i++) await tap("ArrowDown");
  await tap("Enter"); await page.waitForFunction(() => LC.editing); step("creator opens");
  const blank = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#789"; g.fillRect(0, 0, 256, 256); return c.toDataURL().split(",")[1]; });
  await page.setInputFiles("#cfile", { name: "wall.png", mimeType: "image/png", buffer: Buffer.from(blank, "base64") });
  await page.waitForFunction(() => /face/i.test(document.getElementById("cmsg").textContent), null, { timeout: 60000 }); step("photo reader loads and runs on this device");
  if (process.env.PHOTO) {
    await page.setInputFiles("#cfile", process.env.PHOTO);
    await page.waitForFunction(() => /ready/i.test(document.getElementById("cmsg").textContent), null, { timeout: 60000 }); step("photo becomes a fighter");
  }
  // Every magical aura and spell hand draws, and broken layer data in a save is dropped
  const magic = await page.evaluate(() => { const D = LC.dev, n = D.NEWC(), bad = []; n.look.hat = "cap"; n.look.layers = [{ s: "hat", k: "crown", c: { hat: "#ffd23a", x: 1 } }, { s: "hat", k: "crown" }, { s: "nope", k: "x" }, { s: "legs", k: "jeans" }, null]; const c = D.cleanC(n), old = D.NEWC(); delete old.look.layers; delete old.moves.shand; delete old.moves.fx2; const o = D.cleanC(old); return [JSON.stringify(c.look.layers), o.look.layers.length, o.moves.shand, o.moves.fx2].join("|"); });
  assert.equal(magic, '[{"s":"hat","k":"crown","c":{"hat":"#ffd23a"}}]|0|spark|none'); step("stacked pieces clean up and old saves load");
  // Whole move sets go from one outfit to another, undo works, and the size readout follows the slider
  const mine = () => page.evaluate(() => JSON.parse(localStorage.getItem("lanternclash.custom.v1")).map((d) => ({ su: d.moves.su, pw: d.moves.pw.join() })));
  await page.click("#h-fighters"); await page.click("#n-symbiote"); await page.click("#h-moves"); await page.click("#b-copy"); await page.click("#cm-copy");
  await page.click("#h-fighters"); await page.click("#n-hero"); await page.click("#t-fit"); await page.click("#h-moves"); await page.click("#b-copy"); await page.click("#cm-paste");
  let all = await mine(); assert.equal(all.at(-1).su, "frenzy"); assert.equal(all.at(-1).pw, all.at(-2).pw);
  await page.click("#t-undo"); all = await mine(); assert.notEqual(all.at(-1).su, "frenzy"); step("move sets copy, paste and undo");
  // Search reaches both halves of the creator and lands on the right control
  await page.click("#h-moves"); await page.click("#b-find"); await page.fill("#f-q", "girder hurl"); await page.click("#f-0"); assert.equal(await page.evaluate(() => document.querySelector("#w-g_mbgird").className.includes("hit") + "," + document.querySelector("#b-metal").getAttribute("aria-selected")), "true,true");
  await page.click("#b-find"); await page.fill("#f-q", "space bubble"); await page.click("#f-0"); assert.ok(await page.evaluate(() => !!document.querySelector("#p-hat-space") && document.querySelector("#h-look").getAttribute("aria-pressed") == "true"));
  await page.click("#h-moves"); await page.click("#b-classes"); await page.click("#k-trick"); assert.ok(await page.evaluate(() => !!document.querySelector("#w-g_tkswap"))); step("creator search and classes");
  await page.click("#h-look"); await page.click("#b-body");
  const size = await page.evaluate(() => { const r = document.getElementById("r-tall"), read = (v) => { r.value = v; r.dispatchEvent(new Event("input")); return document.getElementById("meas-tall").textContent; }; return [read(.8), read(1.22)]; });
  assert.match(size[0], /^4'\d+" . \d+ cm$/); assert.match(size[1], /^7'\d+" . \d+ cm$/); step("height shows in feet and cm");
  // Spell hand looks can be changed whether the weapon is on Light or only on Heavy
  const hands = () => page.evaluate(() => { const d = JSON.parse(localStorage.getItem("lanternclash.custom.v1")).at(-1).moves; return [d.shand, ...[...document.querySelectorAll('[id^="m-shand-"][aria-pressed="true"]')].map((b) => b.id.slice(8))].join(); });
  await page.click("#h-moves"); await page.click("#b-weapon"); await page.click("#m-wp-spellbolt"); for (const k of ["star", "eye"]) { await page.click("#m-shand-" + k); assert.equal(await hands(), k + "," + k); }
  await page.click("#m-wph-spellbolt"); await page.click("#m-wp-sword"); await page.click("#m-shand-book"); assert.equal(await hands(), "book,book"); await page.click("#m-wph-same"); await page.click("#h-look"); step("spell hands change on Light and Heavy");
  // Stacked pieces: added, recolored, taken off, and kept in the save
  const stack = () => page.evaluate(() => JSON.parse(localStorage.getItem("lanternclash.custom.v1")).at(-1).look.layers.filter((q) => q.s == "hat").map((q) => q.k).join());
  await page.click("#b-gear"); await page.click("#p-hat-cap"); await page.click("#st2-hat"); await page.click("#p-hat-crown"); await page.click("#p-hat-phones"); assert.equal(await stack(), "crown,phones");
  await page.click("#lyu-hat-1"); assert.equal(await stack(), "phones,crown"); await page.click("#lyx-hat-0"); assert.equal(await stack(), "crown"); await page.click("#st1-hat"); assert.equal(await stack(), ""); step("clothes and features stack");
  await page.click("#cdone"); assert.equal(await page.evaluate(() => LC.editing), false); step("creator closes");

  await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => LC.scene), "title"); step("plays offline from a subfolder");
  assert.deepEqual(outside, []); step("no requests to any other site");
  assert.deepEqual(errors, []); step("no errors");
} finally { await browser.close(); server.close(); }
