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

  const box = await page.evaluate(() => { LC.set("train", [0, 1], [4, 6], 0); run(110); document.body.classList.add("touch"); dispatchEvent(new Event("resize")); run(1); return [...document.querySelectorAll("#stick,#btns button")].every((e) => { const r = e.getBoundingClientRect(); return r.width > 30 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }); });
  assert.ok(box, "touch controls are on screen");
  for (const b of ["l", "h", "s", "u", "t"]) {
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
  await page.click("#cdone"); assert.equal(await page.evaluate(() => LC.editing), false); step("creator closes");

  await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => LC.scene), "title"); step("plays offline from a subfolder");
  assert.deepEqual(outside, []); step("no requests to any other site");
  assert.deepEqual(errors, []); step("no errors");
} finally { await browser.close(); server.close(); }
