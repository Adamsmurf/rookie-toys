#!/usr/bin/env node
// Adds a toy entry to data/toys.ts.
// All fields can come from --flags; anything missing is prompted for.
//   npm run add -- --character "Skeletor" --franchise "Masters of the Universe" \
//     --toyLine "MOTU (Mattel)" --manufacturer "Mattel" --year 1982 --region US \
//     --blurb "Mattel launched MOTU in 1982; Skeletor shipped with wave 1."
// Extras: --slug  --status confirmed|under-research|disputed  --notes  --image
//         --related "slug1,slug2"  --evidence "Label=url;Label2=url"  --deploy

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { execSync } from "node:child_process";
import { stdin as input, stdout as output } from "node:process";

const REGIONS = new Set(["US", "JP", "EU"]);
const STATUSES = new Set(["confirmed", "under-research", "disputed"]);
const FILE = path.join(process.cwd(), "data", "toys.ts");

function die(msg) {
  console.error(`add-toy: ${msg}`);
  process.exit(1);
}

// ---- parse flags (--key value or --key=value)
const argv = process.argv.slice(2);
const flags = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith("--")) die(`unexpected argument "${a}" (use --key value)`);
  const eq = a.indexOf("=");
  const key = eq > 0 ? a.slice(2, eq) : a.slice(2);
  const val = eq > 0 ? a.slice(eq + 1) : argv[++i];
  if (!key || val === undefined || val === "") die(`missing value for --${key || a}`);
  flags[key] = val;
}

// ---- prompt helper. Interactive TTY → readline; piped stdin → read all
// lines up front and hand them out in order (readline drops buffered lines
// between awaits).
let rl = null;
const piped = !input.isTTY
  ? fs.readFileSync(0, "utf8").split(/\r?\n/).filter((l, i, a) => !(l === "" && i === a.length - 1))
  : null;
async function ask(prompt) {
  if (piped) {
    const line = piped.shift() ?? "";
    console.log(`${prompt}: ${line}`);
    return line.trim();
  }
  rl ??= readline.createInterface({ input, output });
  return (await rl.question(`${prompt}: `)).trim();
}

// ---- collect fields
const e = {};
e.character = flags.character ?? (await ask("Character (e.g. Skeletor)"));
e.franchise = flags.franchise ?? (await ask("Franchise (e.g. Masters of the Universe)"));
e.toyLine = flags.toyLine ?? (await ask("Toy line (e.g. MOTU (Mattel))"));
e.manufacturer = flags.manufacturer ?? (await ask("Manufacturer (e.g. Mattel)"));
e.blurb = flags.blurb ?? (await ask("Blurb — 1-3 sentences, the story of the first"));

e.year = Number(flags.year ?? (await ask("Retail year of the toy (e.g. 1982)")));
if (!Number.isInteger(e.year) || e.year < 1900 || e.year > 2035) {
  die(`bad year: ${flags.year ?? "(empty)"}`);
}

e.region = (flags.region ?? (await ask("Region — US / JP / EU"))).toUpperCase();
if (!REGIONS.has(e.region)) die(`region must be one of ${[...REGIONS].join(", ")}`);

e.status = (flags.status ?? "confirmed").toLowerCase().replace(/\s+/g, "-");
if (!STATUSES.has(e.status)) die(`status must be one of ${[...STATUSES].join(", ")}`);

for (const k of ["character", "franchise", "toyLine", "manufacturer", "blurb"]) {
  if (!e[k]) die(`--${k} is required`);
}

e.slug = flags.slug ?? `${slugify(e.character)}-${e.year}`;
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) {
  die(`bad slug "${e.slug}" (lowercase letters/digits separated by dashes)`);
}

const src = fs.readFileSync(FILE, "utf8");
if (src.includes(`slug: "${e.slug}"`)) die(`slug "${e.slug}" already exists in data/toys.ts`);

const evidence = parseEvidence(flags.evidence);
const related = flags.related
  ? flags.related.split(",").map((s) => s.trim()).filter(Boolean)
  : [];
for (const s of related) {
  if (!src.includes(`slug: "${s}"`)) {
    console.warn(
      `add-toy: warning: --related "${s}" is not an existing slug (fine if you plan to add it later)`,
    );
  }
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function parseEvidence(raw) {
  if (!raw) return [];
  return raw.split(";").map((pair) => {
    const i = pair.indexOf("=");
    if (i < 1) die(`bad --evidence pair "${pair}" (want Label=url, pairs separated by ";")`);
    return { label: pair.slice(0, i).trim(), url: pair.slice(i + 1).trim() };
  });
}

// ---- build the TS block (JSON.stringify = safe quoting, matches file style)
const q = JSON.stringify;
let block = "  {\n";
block += `    slug: ${q(e.slug)},\n`;
block += `    character: ${q(e.character)},\n`;
block += `    franchise: ${q(e.franchise)},\n`;
block += `    toyLine: ${q(e.toyLine)},\n`;
block += `    manufacturer: ${q(e.manufacturer)},\n`;
block += `    year: ${e.year},\n`;
block += `    region: "${e.region}",\n`;
block += `    status: "${e.status}",\n`;
if (flags.image) block += `    image: ${q(flags.image)},\n`;
block += `    blurb:\n      ${q(e.blurb)},\n`;
if (flags.notes) block += `    notes:\n      ${q(flags.notes)},\n`;
if (evidence.length) {
  block += "    evidence: [\n";
  for (const ev of evidence) block += `      { label: ${q(ev.label)}, url: ${q(ev.url)} },\n`;
  block += "    ],\n";
}
if (related.length) block += `    related: [${related.map(q).join(", ")}],\n`;
block += "  },\n";

// ---- insert before the toys array's closing "];"
const start = src.indexOf("export const toys: Toy[] = [");
if (start < 0) die("couldn't find the toys array in data/toys.ts");
const close = src.indexOf("\n];", start);
if (close < 0) die("couldn't find the end of the toys array");
fs.writeFileSync(FILE, src.slice(0, close + 1) + block + src.slice(close + 1));

console.log(`added ${e.slug} to data/toys.ts`);
if (rl) rl.close();

if (flags.deploy) {
  execSync("git add data/toys.ts public/images", { stdio: "inherit" });
  execSync(`git commit -m ${q(`Add entry: ${e.character} (${e.year})`)}`, { stdio: "inherit" });
  execSync("git push", { stdio: "inherit" });
  console.log("pushed — Vercel will deploy in about a minute");
} else {
  console.log("next: check http://localhost:3210, then commit and push (or re-run with --deploy)");
}
