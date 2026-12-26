// Builds the site into dist/. No packages needed: it joins src/game/*.js in name order.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (f) => readFileSync(root + f, "utf8");

export function build() {
  const parts = readdirSync(root + "src/game").filter((f) => f.endsWith(".js")).sort();
  const game = "{\n" + parts.map((f) => `// ===== ${f} =====\n${read("src/game/" + f).trimEnd()}`).join("\n\n") + "\n}\n";
  const files = { "game.js": game, "app.js": read("src/app.js"), "style.css": read("src/style.css"), "index.html": read("src/index.html") };
  for (const f of ["game.js", "app.js"]) new Script(files[f], { filename: f }); // stops here on a syntax error

  rmSync(root + "dist", { recursive: true, force: true });
  mkdirSync(root + "dist");
  cpSync(root + "public", root + "dist", { recursive: true });
  const assets = readdirSync(root + "public", { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && !d.name.endsWith(".txt")).map((d) => (d.parentPath + "/" + d.name).replaceAll("\\", "/").split("/public/").pop()).sort();
  const hash = createHash("sha256");
  for (const f in files) hash.update(files[f]);
  for (const f of assets) hash.update(readFileSync(root + "public/" + f));
  const version = hash.digest("hex").slice(0, 10);
  files["game.js"] = files["game.js"].replace("__BUILD__", version.slice(0, 6));
  // The photo reader (vision/) is large, so devices only download it when someone first uses a photo.
  const vision = createHash("sha256");
  for (const f of assets) if (f.startsWith("vision/")) vision.update(readFileSync(root + "public/" + f));
  const list = ["./", "game.js", "app.js", "style.css", ...assets.filter((f) => !f.startsWith("vision/"))];
  files["sw.js"] = read("src/sw.js").replace("__VERSION__", version).replace("__FILES__", JSON.stringify(list)).replace("__VISION__", vision.digest("hex").slice(0, 10));
  for (const f in files) writeFileSync(root + "dist/" + f, files[f]);
  writeFileSync(root + "dist/.nojekyll", "");
  return version;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log("Built dist/, version " + build());
