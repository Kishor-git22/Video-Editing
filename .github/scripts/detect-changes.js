// Decides which CI checks a change needs, from its file list (NUL separated on stdin).
// Usage: git diff -z --name-only --no-renames BASE...HEAD | node detect-changes.js
//        node detect-changes.js --full
// Prints full=, scripts= and templates= (a JSON list) for $GITHUB_OUTPUT. Security checks don't depend on this.
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");

const FULL = [".github/workflows/ci.yml", ".github/scripts/"];
const SCRIPT = /\.(js|ps1|psm1|psd1)$/;
const NO_TEMPLATE = [".claude/", ".github/", "brands/", "claude-lessons/", "docs/", "library/", "scripts/", "tools/", "videos/", ".gitignore"];

function decide(files, allTemplates, full = false) {
  const everything = { full: true, scripts: true, templates: [...allTemplates] };
  if (full) return everything;
  const touched = files.filter(Boolean);
  const templates = new Set();
  for (const file of touched) {
    if (FULL.some((prefix) => file.startsWith(prefix))) return everything;
    if (file.endsWith(".md")) continue;
    const template = file.match(/^templates\/([^/]+)\//)?.[1];
    if (allTemplates.includes(template)) templates.add(template);
    else if (!NO_TEMPLATE.some((prefix) => file.startsWith(prefix))) return everything; // unknown path: check it all
  }
  return { full: false, scripts: touched.some((file) => SCRIPT.test(file)), templates: [...templates].sort() };
}

if (require.main === module) {
  const all = execFileSync("git", ["ls-files", "templates/*/hyperframes.json"], { encoding: "utf8" })
    .split("\n").filter(Boolean).map((file) => file.split("/")[1]);
  if (all.length === 0) throw new Error("No templates found");
  const full = process.argv.includes("--full");
  const result = decide(full ? [] : readFileSync(0, "utf8").split("\0"), all, full);
  console.log(`full=${result.full}\nscripts=${result.scripts}\ntemplates=${JSON.stringify(result.templates)}`);
}

module.exports = { decide };
