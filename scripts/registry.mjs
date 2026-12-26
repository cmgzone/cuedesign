// Builds the shadcn registry (registry.json) from the components folder, writes the install lines in the README,
// and puts the credit line on top of every component.
// People then install with: npx shadcn@latest add madewithcue/cuedesign/<name>
// Run it after adding or changing a component: node scripts/registry.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const HOME = "https://cuedesign.space";
const REPO = "madewithcue/cuedesign";
const TYPES = { three: "@types/three" };
const read = (f) => readFileSync(f, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

// Titles, descriptions and categories come from the README tables.
const info = {};
let category = "";
for (const line of read("README.md").split("\n")) {
  if (line.startsWith("### ")) category = line.slice(4).trim();
  const m = line.match(/\*\*\[(.+?)\]\(components\/([\w-]+)\)\*\*<br>(.*?)(?:<br>`npx [^`]*`)? \|/);
  if (m && category) info[m[2]] = { title: m[1], description: m[3], category: category.toLowerCase().replace(/[^a-z0-9]+/g, "-") };
}

const packages = (code) => {
  const found = new Set();
  const plain = code.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of plain.matchAll(/^import\s[^;'"]*?from\s+["']([^"'.][^"']*)["']|^import\s+["']([^"'.][^"']*)["']/gm)) {
    const parts = (m[1] || m[2]).split("/");
    const name = parts[0].startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
    if (name !== "react" && name !== "react-dom") found.add(name);
  }
  return [...found].sort();
};

const items = [], skipped = [];
for (const name of readdirSync("components").sort()) {
  const file = readdirSync(`components/${name}`).find((f) => f.endsWith(".tsx"));
  if (!file) { skipped.push(name); continue; }
  if (!info[name]) throw new Error(`${name} is not in the README`);
  const path = `components/${name}/${file}`;
  const code = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  // It goes below "use client": the shadcn CLI drops anything above that line.
  if (!code.includes("// Cue: ")) {
    if (!/^["']use client["']/.test(code)) throw new Error(`${path} must start with "use client"`);
    writeFileSync(path, code.replace("\n", `\n// Cue: ${info[name].title}, ${HOME}\n// Free to use in your products. Credit is required: link to cuedesign.space where people can see it. Don't resell the component itself.\n`));
  }
  const dependencies = packages(read(path));
  const devDependencies = dependencies.map((d) => TYPES[d]).filter(Boolean);
  items.push({
    name,
    type: "registry:component",
    title: info[name].title,
    description: info[name].description,
    author: `Cue <${HOME}>`,
    categories: [info[name].category],
    ...(dependencies.length && { dependencies }),
    ...(devDependencies.length && { devDependencies }),
    files: [{ path, type: "registry:component" }],
  });
}

const targets = items.map((i) => i.files[0].path.split("/").pop());
const twice = targets.filter((t, i) => targets.indexOf(t) !== i);
if (twice.length) throw new Error(`Two components share a file name: ${twice}`);

const list = { $schema: "https://ui.shadcn.com/schema/registry.json", name: "cue", homepage: HOME, items };
writeFileSync("registry.json", JSON.stringify(list, null, 2) + "\n");

// The install line goes under each description in the category tables, not in the "New" table.
const names = new Set(items.map((i) => i.name));
const [top, ...rest] = readFileSync("README.md", "utf8").split(/(?=^## Components)/m);
const tables = rest.join("").replace(/(\]\(components\/([\w-]+)\)\*\*<br>.*?)(?:<br>`npx [^`]*`)? \|/g, (all, row, name) =>
  names.has(name) ? `${row}<br>\`npx shadcn@latest add ${REPO}/${name}\` |` : all);
writeFileSync("README.md", top + tables);

console.log(`${items.length} components in the registry. Without React code, so left out: ${skipped.join(", ")}`);
