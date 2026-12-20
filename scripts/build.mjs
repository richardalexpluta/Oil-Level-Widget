#!/usr/bin/env node
// Regenerates the files that are derived from widget.js and SETUP.md, or checks that they are up to date.
//   node scripts/build.mjs           write examples/*.js, PROMPT.md and README.md
//   node scripts/build.mjs --check   change nothing; exit 1 if anything is out of date or invalid
// widget.js is the single source of truth. An example car file is that file with only its header + CAR block
// swapped, so edit the CAR block of an example by hand and everything below it is regenerated.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const check = process.argv.includes("--check");
const errors = [];
const outputs = new Map();

// head = leading comments + the CAR block (through its closing "};"), body = everything after.
function split(src, file) {
  const m = src.match(/^const CAR = \{[\s\S]*?^\};\n/m);
  if (!m) { errors.push(`${file}: no "const CAR = { ... };" block found`); return { head: src, body: "" }; }
  const end = m.index + m[0].length;
  return { head: src.slice(0, end), body: src.slice(end) };
}

function validateCar(head, file) {
  let car;
  try { car = vm.runInNewContext(head + "\nCAR"); } catch (e) { errors.push(`${file}: CAR block does not run: ${e.message}`); return; }
  for (const k of ["name", "model", "year", "engine", "oil", "approval", "capacityL", "minToMaxL", "color", "paint", "photo"])
    if (!(k in car)) errors.push(`${file}: CAR.${k} is missing (use null when unknown)`);
  if (!["black", "white", "other"].includes(car.color)) errors.push(`${file}: CAR.color must be "black", "white" or "other"`);
  if (!/^#[0-9A-Fa-f]{6}$/.test(car.paint ?? "")) errors.push(`${file}: CAR.paint must be a #RRGGBB colour`);
  for (const k of ["capacityL", "minToMaxL"]) if (car[k] !== null && !(typeof car[k] === "number" && car[k] > 0)) errors.push(`${file}: CAR.${k} must be a positive number or null`);
  if (car.photo !== null && !/^https:\/\/\S+\.(png|jpe?g)$/i.test(car.photo)) errors.push(`${file}: CAR.photo must be null or a direct https link to a .png/.jpg`);
  if (!/\bsources?\b/i.test(head)) errors.push(`${file}: the comment above the CAR block must list the sources ("Sources: ...")`);
}

const master = read("widget.js");
const { head: masterHead, body: masterBody } = split(master, "widget.js");
validateCar(masterHead, "widget.js");
if (master.split("\n").length >= 300) errors.push("widget.js must stay under 300 lines");
try { new vm.Script(master, { filename: "widget.js" }); } catch (e) { errors.push(`widget.js does not parse: ${e.message}`); }
if (master.includes("```")) errors.push("widget.js must not contain triple backticks (it is embedded in PROMPT.md)");

// Examples: own header + CAR block, current widget.js body.
const exampleDir = path.join(root, "examples");
for (const name of fs.readdirSync(exampleDir).filter((n) => n.endsWith(".js")).sort()) {
  const file = `examples/${name}`;
  const { head } = split(read(file), file);
  validateCar(head, file);
  outputs.set(file, head + masterBody);
}

// PROMPT.md: the one thing a stranger copies.
const setup = read("SETUP.md").trim();
if (setup.includes("```")) errors.push("SETUP.md must not contain triple backticks (it is embedded in PROMPT.md)");
const prompt = read("scripts/prompt.template.txt").trimEnd().replace("{{SETUP}}", () => setup).replace("{{WIDGET}}", () => master.trim());
const promptBlock = "```text\n" + prompt + "\n```";
outputs.set("PROMPT.md", `# Copy this into Claude

This is everything Claude needs to build the Oil Level widget for **your** car: the rules, the widget code and the design. Nothing else to download. (The same block is in the [README](README.md#get-it-for-your-car).)

1. Tap the **copy icon** at the top right of the grey block below. It copies the whole block.
2. Open the **Claude app on your iPhone**, start a **new chat** (not incognito) and paste. Send it.
3. Answer Claude's questions about your car. Done when it says the widget is ready.

> Needs a Claude Pro, Max or Ultra plan and iOS 26.4 or later.

${promptBlock}

<sub>Generated from [\`SETUP.md\`](SETUP.md) and [\`widget.js\`](widget.js) by \`node scripts/build.mjs\`. Do not edit by hand.</sub>
`);
// README.md: scripts/readme.template.md with the same block placed under the install steps.
outputs.set("README.md", read("scripts/readme.template.md").replace("{{PROMPT_BLOCK}}", () => promptBlock));

if (errors.length) { console.error(errors.map((e) => "✗ " + e).join("\n")); process.exit(1); }

let stale = 0;
for (const [file, text] of outputs) {
  const abs = path.join(root, file);
  const current = fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : null;
  if (current === text) continue;
  if (check) { console.error(`✗ ${file} is out of date. Run: node scripts/build.mjs`); stale++; }
  else { fs.writeFileSync(abs, text); console.log(`wrote ${file}`); }
}
if (stale) process.exit(1);
console.log(check ? "✓ everything is up to date" : `✓ done (${outputs.size} files; PROMPT.md block is ${prompt.length} characters)`);
