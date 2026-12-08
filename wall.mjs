// Put several images side by side in one picture: the wall.
//
//   node wall.mjs out/poster--event.png out/sign--event.png out/ticket--event.png   -> wall.png
//   node wall.mjs --name twenty out/poster--01.png out/poster--02.png               -> twenty.png
//   node wall.mjs                                                                    -> every image in out/
//
// Images keep their real proportions and sit in rows of the same height, each with its name underneath.
// The picture is saved at the top of the folder, not in out/, so it does not land on the canvas itself.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import satori from "satori";
import { html } from "satori-html";
import { Resvg } from "@resvg/resvg-js";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const font = readFileSync(join(dirname(require.resolve("@fontsource/inter/package.json")), "files", "inter-latin-500-normal.woff"));

const args = process.argv.slice(2);
const n = args.indexOf("--name");
const name = n >= 0 ? args.splice(n, 2)[1].replace(/\.png$/, "") : "wall";
let files = args;
if (!files.length) files = readdirSync(join(here, "out")).filter((f) => f.endsWith(".png")).sort().map((f) => join("out", f));
if (!files.length) { console.error("wall: there are no images yet. Render something first."); process.exit(1); }

// A PNG says its own size in bytes 16 to 23.
const images = files.map((file) => {
  let data;
  try { data = readFileSync(file); } catch { console.error(`wall: cannot find ${file}`); process.exit(1); }
  return { file, label: basename(file, ".png"), data, w: data.readUInt32BE(16), h: data.readUInt32BE(20) };
});

// Rows of one height. Fill each row to about the wall's width, then start the next.
const rowH = 420, gap = 48, pad = 64, caption = 44, wallW = 2600;
const rows = [[]];
let x = pad;
for (const img of images) {
  img.dw = Math.round((img.w * rowH) / img.h);
  if (x + img.dw > wallW - pad && rows.at(-1).length) { rows.push([]); x = pad; }
  img.x = x; rows.at(-1).push(img); x += img.dw + gap;
}
const width = Math.max(...rows.map((r) => r.at(-1).x + r.at(-1).dw)) + pad;
const height = pad + rows.length * (rowH + caption + gap) - gap + pad;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let labels = "";
let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#e9e7e2"/>`;
rows.forEach((row, r) => {
  const y = pad + r * (rowH + caption + gap);
  for (const img of row) {
    svg += `<rect x="${img.x}" y="${y}" width="${img.dw}" height="${rowH}" fill="#ffffff"/>`;
    svg += `<image x="${img.x}" y="${y}" width="${img.dw}" height="${rowH}" preserveAspectRatio="none" xlink:href="data:image/png;base64,${img.data.toString("base64")}"/>`;
    labels += `<div style="display: flex; position: absolute; left: ${img.x}px; top: ${y + rowH + 10}px; width: ${img.dw + gap - 8}px; height: 28px; overflow: hidden; font-size: 20px; color: #333333;">${esc(img.label)}</div>`;
  }
});
// The names are drawn by Satori, the same way render.mjs draws type, and laid over the images.
const names = await satori(html(`<div style="display: flex; position: relative; width: 100%; height: 100%; font-family: Inter;">${labels}</div>`), { width, height, fonts: [{ name: "Inter", weight: 500, style: "normal", data: font }] });
svg += names.replace(/^<svg[^>]*>/, "<g>").replace(/<\/svg>\s*$/, "</g>") + "</svg>";
const png = new Resvg(svg).render().asPng();
writeFileSync(join(here, name + ".png"), png);
console.log(`${name}.png  ${width} x ${height}  (${images.length} images side by side)`);
console.log("  Open it and look at the set, not the pieces.");
