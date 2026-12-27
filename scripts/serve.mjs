// npm run dev: builds, serves on http://localhost:8000 and rebuilds when a file changes.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { watch } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "./build.mjs";

const root = fileURLToPath(new URL("..", import.meta.url)), types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };

// base lets the test serve from a subfolder, the way GitHub Pages does
export const serve = (port, base = "/") => new Promise((ok) => {
  const s = createServer(async (q, r) => {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname);
    if (!path.startsWith(base)) return r.writeHead(404).end("Not found");
    const rel = normalize(path.slice(base.length) || "index.html");
    if (rel.startsWith("..")) return r.writeHead(403).end();
    try { const body = await readFile(join(root, "dist", rel)); r.writeHead(200, { "content-type": types[extname(rel)] || "application/octet-stream", "cache-control": "no-cache" }).end(body); }
    catch { r.writeHead(404).end("Not found"); }
  }).listen(port, "127.0.0.1", () => ok(s));
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build(); await serve(8000); console.log("Playing at http://localhost:8000  (Ctrl+C to stop)");
  let t; for (const d of ["src", "public"]) watch(root + d, { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => { try { console.log("Rebuilt", build()); } catch (e) { console.error(e.message); } }, 120); });
}
