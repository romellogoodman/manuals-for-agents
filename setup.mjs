// Set this folder up with one of the systems in systems/.
//
//   node setup.mjs            -> lists the systems
//   node setup.mjs nasa       -> sets the folder up with systems/nasa-1976
//
// It does two things, and nothing else:
//   1. copies the system's two sections ("The system in this folder" and "Design") from
//      systems/<name>/guidelines.md into AGENTS.md, in place of the ones that are there;
//   2. copies systems/<name>/brief.md to brief.md at the top of the folder.
// Everything else in AGENTS.md (and any section added later, such as Parts) is left alone.
// It needs nothing installed: it works before npm install.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const systemsDir = join(here, "systems");
const names = readdirSync(systemsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(systemsDir, d.name, "guidelines.md")))
  .map((d) => d.name)
  .sort((a, b) => (a.startsWith("nasa") ? -1 : b.startsWith("nasa") ? 1 : a.localeCompare(b)));
const titleOf = (name) => readFileSync(join(systemsDir, name, "guidelines.md"), "utf8").split("\n")[0].replace(/^#\s*/, "").replace(/: guidelines$/, "");
const list = () => names.map((n) => `  ${n}  (${titleOf(n)})`).join("\n");

// Cut a Markdown file into its "## " sections. The first piece is whatever comes before the first one.
function sections(text) {
  const parts = [];
  let current = { heading: null, lines: [] };
  let fenced = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced;
    if (!fenced && /^## (?!#)/.test(line)) { parts.push(current); current = { heading: line.slice(3).trim(), lines: [line] }; }
    else current.lines.push(line);
  }
  parts.push(current);
  return parts;
}
const body = (part) => part.lines.join("\n").trimEnd();

const ask = process.argv.slice(2).join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
if (!ask) {
  console.log("Systems in this folder:\n" + list() + "\n\nSet one up with: node setup.mjs <name>   (part of the name is enough: node setup.mjs nasa)");
  process.exit(0);
}
// Match on the folder name or the title; every word asked for has to be there.
const words = ask.split(" ").filter((w) => !["the", "system", "systems", "with", "manual", "one", "set", "up", "this", "folder"].includes(w));
// Other words people use for a system.
const also = { "nasa-1976": "space worm mission launch", "nps-unigrid-1977": "park parks vignelli seashore", "nyc-transit-1970": "subway mta station unimark sign" };
const hits = names.filter((n) => words.every((w) => (n + " " + titleOf(n) + " " + (also[n] || "")).toLowerCase().includes(w.replace(/s$/, ""))));
if (hits.length !== 1) {
  console.error((hits.length ? `"${ask}" fits more than one system.` : `No system here fits "${ask}".`) + " The systems are:\n" + list());
  process.exit(1);
}
const name = hits[0];

const guide = sections(readFileSync(join(systemsDir, name, "guidelines.md"), "utf8"));
const system = guide.find((p) => p.heading === "The system in this folder");
const design = guide.find((p) => p.heading === "Design");
if (!system || !design) { console.error(`systems/${name}/guidelines.md is missing its "The system in this folder" or "Design" section. Nothing was changed.`); process.exit(1); }

const agentsPath = join(here, "AGENTS.md");
const agents = sections(readFileSync(agentsPath, "utf8"));
const was = agents.find((p) => p.heading === "The system in this folder");
const before = was && (body(was).match(/\(from `systems\/([^/`]+)\/`\)/) || [])[1];
const kept = agents.filter((p) => p.heading !== "The system in this folder" && p.heading !== "Design");
// The two sections go where the old ones were; if there were none, at the end.
const at = agents.findIndex((p) => p.heading === "The system in this folder" || p.heading === "Design");
const index = at < 0 ? kept.length : agents.slice(0, at).filter((p) => kept.includes(p)).length;
kept.splice(index, 0, system, design);
writeFileSync(agentsPath, kept.map(body).join("\n\n") + "\n");
writeFileSync(join(here, "brief.md"), readFileSync(join(systemsDir, name, "brief.md"), "utf8"));

console.log(`Set up with: ${titleOf(name)}  (systems/${name})`);
if (before && before !== name) console.log(`  It replaced ${before}. Layouts, data files and images made for ${before} are still here.`);
console.log("  AGENTS.md now ends with this system's two sections: \"The system in this folder\" and \"Design\".");
console.log("  brief.md, at the top of the folder, is this system's event and the twelve things it needs.");
console.log("  Next: read both, then tell the person about the event.");
