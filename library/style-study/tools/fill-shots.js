// Writes hand notes into the empty "Picture" and "Type" cells of a breakdown's shot table. Never overwrites a filled cell.
// Usage: node library/style-study/tools/fill-shots.js <style> <id> <notes.json>
// notes.json: { "01": ["picture", "type"], "02": ["picture"], ... } (type optional; "" leaves a cell empty)
const fs = require("fs");
const path = require("path");
const [style, id, notesPath] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(style || "") || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || "")) throw new Error("usage: fill-shots.js <style> <id> <notes.json>");
const md = path.resolve(__dirname, "..", style, "breakdowns", `${id}.md`);
const notes = JSON.parse(fs.readFileSync(notesPath, "utf8"));
const clean = (s) => String(s).replace(/\|/g, "/").trim();
let n = 0;
const out = fs.readFileSync(md, "utf8").split(/\r?\n/).map((l) => {
  const m = l.match(/^\| (\d{2,3}) \|/); if (!m || !notes[m[1]]) return l;
  const c = l.split("|").slice(1, -1).map((x) => x.trim()), [pic, type] = notes[m[1]];
  if (!c[4] && pic) { c[4] = clean(pic); n++; }
  if (!c[6] && type) { c[6] = clean(type); n++; }
  return `| ${c.join(" | ")} |`;
});
fs.writeFileSync(md, out.join("\n"));
console.log(`${id}: filled ${n} cells`);
