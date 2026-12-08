// Turn a layout into an image.
//
//   node render.mjs layouts/poster.html                     -> out/poster.png
//   node render.mjs layouts/poster.html data/long-title.json -> out/poster--long-title.png
//   node render.mjs layouts/poster.html data/lecture.json --width 300 -> the same poster, 300 px wide
//   node render.mjs layouts/poster.html data/01.json data/02.json data/03.json -> three images, one per data file
//   node render.mjs --keep out/poster--event.png before-round-1 -> a copy, out/poster--event--before-round-1.png, that later renders leave alone
//
// A layout is one HTML file. Its first element sets the size:  <div data-width="900" data-height="1200" style="...">
// Names in {{double braces}} are filled in from a data file (JSON), so one layout can make many images.
// If data/defaults.json exists, its values are used for any name the data file leaves out.
// If tokens.json exists, its values can be used too, by their dotted names: {{color.ink}}, {{size.title}}.
//   A token whose value starts with "=" is worked out from other tokens:  "margin": "= grid.gutter * 2"
// {{> graphics/moon.html}} drops another file in at that spot (a mark, a drawing), so layouts can share it.
// A name with no value anywhere stops the render, so a half-filled poster never replaces a good one.
// Every image is listed in out/renders.js, which canvas.html reads.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import satori from "satori";
import { html } from "satori-html";
import { Resvg } from "@resvg/resvg-js";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const fontDir = join(dirname(require.resolve("@fontsource/inter/package.json")), "files");
// Inter stands in for the system's own typeface. Satori needs the font files themselves; add more weights here if a layout needs them.
const fonts = [
  ...[300, 400, 500, 700, 900].map((weight) => ({ name: "Inter", weight, style: "normal", data: readFileSync(join(fontDir, `inter-latin-${weight}-normal.woff`)) })),
  { name: "Inter", weight: 400, style: "italic", data: readFileSync(join(fontDir, "inter-latin-400-italic.woff")) },
];

// tokens.json, flattened to dotted names, with "= …" relationships worked out.
function readTokens() {
  const file = join(here, "tokens.json");
  if (!existsSync(file)) return {};
  const flat = {};
  const walk = (obj, prefix) => { for (const [k, v] of Object.entries(obj)) v && typeof v === "object" ? walk(v, prefix + k + ".") : (flat[prefix + k] = v); };
  walk(JSON.parse(readFileSync(file, "utf8")), "");
  const solve = (name, seen = []) => {
    const v = flat[name];
    if (typeof v !== "string" || !v.trim().startsWith("=")) return v;
    if (seen.includes(name)) throw new Error(`tokens.json: ${name} depends on itself`);
    const sum = v.trim().slice(1).replace(/[A-Za-z_][\w.-]*/g, (ref) => {
      if (!(ref in flat)) throw new Error(`tokens.json: ${name} uses "${ref}", which is not a token`);
      return solve(ref, [...seen, name]);
    });
    if (!/^[\d\s.+\-*/()]+$/.test(sum)) throw new Error(`tokens.json: cannot work out ${name} from "${v}"`);
    return (flat[name] = Math.round(Function(`"use strict"; return (${sum});`)() * 1000) / 1000);
  };
  for (const name of Object.keys(flat)) solve(name);
  return flat;
}

async function render(layoutPath, dataPath, outWidth) {
  const include = (text, depth = 0) => text.replace(/\{\{>\s*([^}\s]+)\s*\}\}/g, (m, file) => {
    if (depth > 5) throw new Error(`${file}: files include each other in a loop`);
    if (!existsSync(join(here, file))) throw new Error(`${layoutPath} includes ${file}, which does not exist`);
    return include(readFileSync(join(here, file), "utf8"), depth + 1);
  });
  let markup = include(readFileSync(layoutPath, "utf8")).replace(/<!--[\s\S]*?-->/g, "").trim();
  const defaultsPath = join(here, "data", "defaults.json");
  const data = { ...readTokens(), ...(existsSync(defaultsPath) ? JSON.parse(readFileSync(defaultsPath, "utf8")) : {}), ...(dataPath ? JSON.parse(readFileSync(dataPath, "utf8")) : {}) };
  markup = markup.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, key) => (key in data ? String(data[key]) : m));
  const left = [...new Set([...markup.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map((m) => m[1]))];
  if (left.length) throw new Error(`${layoutPath} needs a value for: ${left.join(", ")}. ` + (dataPath ? `Add ${left.length > 1 ? "them" : "it"} to ${dataPath}, data/defaults.json or tokens.json.` : "Pass a data file: node render.mjs <layout> data/<name>.json"));
  const width = +(markup.match(/data-width="(\d+)"/) || [])[1], height = +(markup.match(/data-height="(\d+)"/) || [])[1];
  if (!width || !height) throw new Error(`${layoutPath}: the first element needs data-width and data-height`);
  // Letters the installed font cannot draw would come out as empty boxes. Say so instead of staying quiet.
  const odd = [...new Set((markup.replace(/<[^>]*>/g, "").match(/[^\u0000-\u024F\u2010-\u2027\u2030-\u205E\u20AC\u2122\s]/g) || []))];
  if (odd.length) console.warn(`  warning: Inter may not have these characters, check the image: ${odd.join(" ")} (draw symbols such as arrows with <svg> instead)`);

  const svg = await satori(html(markup), { width, height, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: outWidth || width } }).render().asPng();
  const name = basename(layoutPath, ".html") + (dataPath ? "--" + basename(dataPath, ".json") : "") + (outWidth ? `--${outWidth}w` : "");
  if (outWidth) { var shownW = outWidth, shownH = Math.round((height * outWidth) / width); }
  mkdirSync(join(here, "out"), { recursive: true });
  writeFileSync(join(here, "out", name + ".png"), png);
  record({ name, file: `out/${name}.png`, width: shownW || width, height: shownH || height, layout: layoutPath, data: dataPath || null, at: new Date().toISOString() });
  console.log(`out/${name}.png  ${shownW || width} x ${shownH || height}`);
  console.log("  The renderer cannot tell if text runs off the edge or overlaps. Open the image and look.");
}

// Keep the list the canvas reads. It is a .js file so the canvas works when opened straight from disk.
function record(entry) {
  const file = join(here, "out", "renders.js");
  let list = [];
  if (existsSync(file)) { try { list = JSON.parse(readFileSync(file, "utf8").replace(/^window\.RENDERS = /, "").replace(/;\s*$/, "")); } catch {} }
  // An image keeps its place on the canvas when it is rendered again; images whose file was deleted drop off.
  const old = list.find((r) => r.name === entry.name);
  entry.first = old ? old.first || old.at : entry.at;
  list = list.filter((r) => r.name !== entry.name && existsSync(join(here, r.file)));
  list.push(entry);
  list.sort((a, b) => (a.first || a.at).localeCompare(b.first || b.at));
  writeFileSync(file, "window.RENDERS = " + JSON.stringify(list, null, 1) + ";\n");
}

const args = process.argv.slice(2);
const w = args.indexOf("--width");
const outWidth = w >= 0 ? +args.splice(w, 2)[1] : 0;
try {
  if (args[0] === "--keep") {
    // Keep a copy of an image as it is now, so the next render of the same layout does not replace it.
    const [, file, label] = args;
    const list = existsSync(join(here, "out", "renders.js")) ? JSON.parse(readFileSync(join(here, "out", "renders.js"), "utf8").replace(/^window\.RENDERS = /, "").replace(/;\s*$/, "")) : [];
    const from = basename(file || "", ".png");
    const old = list.find((r) => r.name === from);
    if (!file || !label || !existsSync(join(here, "out", from + ".png"))) throw new Error("to keep a copy: node render.mjs --keep out/<image>.png <label>   (for example: --keep out/poster--event.png before-round-1)");
    const name = `${from}--${label.replace(/[^\w-]+/g, "-")}`;
    copyFileSync(join(here, "out", from + ".png"), join(here, "out", name + ".png"));
    const png = readFileSync(join(here, "out", name + ".png"));
    record({ name, file: `out/${name}.png`, width: png.readUInt32BE(16), height: png.readUInt32BE(20), layout: old ? old.layout : null, data: old ? old.data : null, at: new Date().toISOString() });
    console.log(`out/${name}.png  kept: a copy of ${from}.png as it is now. It is on the canvas beside the others.`);
  } else if (args[0]) {
    // One layout, and after it any number of data files: each makes its own image.
    for (const dataPath of args.length > 1 ? args.slice(1) : [undefined]) await render(args[0], dataPath, outWidth);
  } else {
    console.log("usage: node render.mjs layouts/<name>.html [data/<name>.json ...] [--width 300]");
  }
} catch (e) {
  console.error("render failed: " + e.message);
  process.exit(1);
}
