#!/usr/bin/env node
// Brings materia-ui/THEME.md in step with the materia-ui submodule.
//
// THEME.md copies part of upstream's CSS so that it works on its own (and so
// baron-hines.github.io, which doesn't check out nested submodules, can render
// it). The copied parts sit between "BEGIN upstream" and "END upstream"
// comments. This script rebuilds them from materia-ui/upstream, and points the
// CDN links at the submodule's version and commit.
//
// Usage:
//   node scripts/sync-materia-ui.mjs           dry run: says what would change, exits 1 if THEME.md is stale
//   node scripts/sync-materia-ui.mjs --write   rewrites THEME.md
//
// History (newest first):
//   2026-12-07  First version, for materia-ui v0.1.2 (commit 03bbf90).

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const upstream = join(root, "materia-ui", "upstream");
const cssDir = join(upstream, "packages", "css");
const themePath = join(root, "materia-ui", "THEME.md");

// Upstream component sections copied into THEME.md, by their exact
// "/* ---------- Title ---------- */" heading in components.css.
const SECTIONS = [
  "Exact PSX Gloved Hand Cursor",
  "Command List / Menu / Listbox",
  "Button",
  "Button Variants (shadcn-style)",
  "Gauges (HP/MP razor underline + EXP/Limit/ATB 3D cylindrical bars)",
  "Tabs",
  "Switch / Config Toggle",
  "Banner / Toast (\"Received 'Sniper CR' !\")",
  "Card",
  "Badge",
  "Alert",
  "Separator (High-contrast double-bevel tiled window seam from gained.png)",
  "Checkbox (Materia Socket + Slotted Orb)",
  "Input & Label (Mirrored directly from references/name-entry.jpg)",
  "Field (Form Field Wrapper)",
  "Table",
];

const read = (...p) => readFileSync(join(...p), "utf8").replace(/\r\n/g, "\n");

let commit;
try {
  commit = execFileSync("git", ["-C", upstream, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
} catch {
  console.error("materia-ui/upstream is not checked out. Run: git submodule update --init materia-ui/upstream");
  process.exit(2);
}
const short = commit.slice(0, 7);
const version = JSON.parse(read(cssDir, "package.json")).version;

const tokensCss = read(cssDir, "src", "tokens.css");
const baseCss = read(cssDir, "src", "base.css");
const componentsCss = read(cssDir, "src", "components.css");

// Tokens: the body of the plain :root block, with each sprite placeholder
// pointing at the PNG on jsDelivr at the pinned commit.
const rootBody = tokensCss.match(/^:root \{\n([\s\S]*?)^\}/m)?.[1];
if (!rootBody) throw new Error("tokens.css has no plain :root block");
const sprite = (name) => `url("https://cdn.jsdelivr.net/gh/bruceblay/materia-ui@${short}/packages/css/sprites/${name}.png")`;
const tokensOut = rootBody.replace(/\/\*__([A-Z_]+)_URI__\*\//g, (_, key) =>
  sprite(key.toLowerCase().replace(/_/g, "-")),
);

// Window Color presets: the :root[data-mako-theme] blocks. They go with the
// components, so the showcase doesn't list them as duplicate swatches.
const presets = [...tokensCss.matchAll(/^:root\[data-mako-theme[\s\S]*?^\}\n/gm)].map((m) => m[0]).join("\n");

// Component sections.
const parts = componentsCss.split(/^(?=\/\* -{6,} .+ -{6,} \*\/$)/m);
const byTitle = new Map(
  parts
    .map((p) => [p.match(/^\/\* -{6,} (.+?) -{6,} \*\/$/m)?.[1], p.trimEnd() + "\n"])
    .filter(([t]) => t),
);
const missing = SECTIONS.filter((t) => !byTitle.has(t));
if (missing.length) {
  console.error(`components.css no longer has these sections, update SECTIONS in this script:\n  ${missing.join("\n  ")}`);
  process.exit(2);
}
const baseOut = baseCss.replace(/^\/\* @bruceblay[^\n]*\n+/, "");
const componentsOut = [
  "/* Window Color presets: set data-mako-theme on <html> */\n" + presets,
  baseOut,
  ...SECTIONS.map((t) => byTitle.get(t)),
].join("\n");

function replaceRegion(md, label, body) {
  const re = new RegExp(`(^[ \\t]*/\\* BEGIN upstream ${label}[^\\n]*\\*/\\n)[\\s\\S]*?(^[ \\t]*/\\* END upstream ${label} \\*/$)`, "m");
  if (!re.test(md)) throw new Error(`THEME.md has no "BEGIN upstream ${label}" ... "END upstream ${label}" region`);
  return md.replace(re, (_, begin, end) => begin + body.replace(/\n*$/, "\n") + end);
}

const before = read(themePath);
let after = replaceRegion(before, "tokens", tokensOut);
after = replaceRegion(after, "components", componentsOut);
after = after
  .replace(/@bruceblay\/materia-ui-css@\d+\.\d+\.\d+/g, `@bruceblay/materia-ui-css@${version}`)
  .replace(/bruceblay\/materia-ui@[0-9a-f]{7,40}/g, `bruceblay/materia-ui@${short}`)
  .replace(/bruceblay\/materia-ui\/tree\/[0-9a-f]{7,40}/g, `bruceblay/materia-ui/tree/${short}`)
  .replace(/(Pinned to v)\d+\.\d+\.\d+( \(commit `)[0-9a-f]{7,40}`\)/g, `$1${version}$2${short}\`)`);

if (after === before) {
  console.log(`THEME.md is in step with materia-ui v${version} (${short}).`);
  process.exit(0);
}
if (process.argv.includes("--write")) {
  writeFileSync(themePath, after);
  console.log(`Rewrote materia-ui/THEME.md for materia-ui v${version} (${short}).`);
} else {
  const a = before.split("\n"), b = after.split("\n");
  console.log(`Dry run: materia-ui/THEME.md is out of step with materia-ui v${version} (${short}).`);
  console.log(`It would change from ${a.length} to ${b.length} lines. Run with --write to rewrite it.`);
  process.exit(1);
}
