// Copies the frozen Roto Brush wing matte (computed in wt4.ecproj, where propagation ran without a GPU device loss)
// onto the "A pop wing" holder's clip layer in film11.ecproj. Property uids are renumbered from film11's next_id.
const fs = require("fs");
const [, , srcPath, dstPath, compName = "A pop wing"] = process.argv;
const src = JSON.parse(fs.readFileSync(srcPath, "utf8")), dst = JSON.parse(fs.readFileSync(dstPath, "utf8"));
function compLayer(p, name) {
  for (const id of Object.keys(p.items)) { const it = p.items[id]; if (it.name === name && it.kind && it.kind.layers) return it.kind.layers[0]; }
  throw new Error("comp not found: " + name);
}
const sl = compLayer(src, compName), dl = compLayer(dst, compName);
if (JSON.stringify(sl.source) !== JSON.stringify(dl.source) || sl.start_time !== dl.start_time) throw new Error("layer source/timing differ: " + JSON.stringify([sl.source, dl.source, sl.start_time, dl.start_time]));
const sfx = sl.props.children.find(c => c.match === "effects"), dfx = dl.props.children.find(c => c.match === "effects");
const roto = sfx.children.find(c => c.match === "ec.matte.rotobrush");
if (!roto) throw new Error("no roto effect in source");
const MATTES = ["ec.matte.rotobrush", "ec.matte.objectmatte"];
const existing = dfx.children.filter(c => MATTES.includes(c.match)).map(c => c.match).join("+") || "none";
const copy = JSON.parse(JSON.stringify(roto));
let next = dst.next_id;
(function renum(o) { if (!o || typeof o !== "object") return; if (typeof o.uid === "number") o.uid = next++; for (const k in o) renum(o[k]); })(copy);
dfx.children = dfx.children.filter(c => !MATTES.includes(c.match)).concat([copy]);
dst.next_id = next;
fs.writeFileSync(dstPath, JSON.stringify(dst, null, 2));
const fr = JSON.parse(copy.children.find(c => c.match === "frozen").value.v);
console.log(compName + ": replaced " + existing + " with the roto matte; frozen frames " + Object.keys(fr.frames).length + "; next_id " + next);
