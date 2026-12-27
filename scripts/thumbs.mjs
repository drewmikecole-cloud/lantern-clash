// Redraws public/maps.webp, the map previews. Run after adding or changing an arena: node scripts/thumbs.mjs
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { serve } from "./serve.mjs";
const port = 8790, s = await serve(port), b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const g = await (await b.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: "block" })).newPage();
await g.goto(`http://127.0.0.1:${port}/`); await g.waitForTimeout(800);
const url = await g.evaluate(() => { const D = LC.dev, o = document.createElement("canvas"); let n = 0; o.width = 1280; o.height = Math.ceil(D.mapTotal() / 4) * 180; const x = o.getContext("2d"); D.ST.forEach((m, i) => { for (let v = 0; v < (m.types ? m.types.length : 1); v++, n++) x.drawImage(D.mapThumb(i, v, true), n % 4 * 320, (n >> 2) * 180); }); return o.toDataURL("image/webp", .86); });
writeFileSync(new URL("../public/maps.webp", import.meta.url), Buffer.from(url.split(",")[1], "base64"));
await b.close(); s.close(); console.log("Wrote public/maps.webp");
