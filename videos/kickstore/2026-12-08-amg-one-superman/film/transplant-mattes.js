// Copies the frozen Object Mattes (SAM 2.1, made by mattes-v11.txt) from a matted build into a fresh build of the same
// film script, so a rebuild after a small change does not have to recompute them (about 17 minutes on the GPU).
// Each "car ..." comp's clip layer must have the same source and start time in both projects. Property uids are
// renumbered from the target's next_id. After Geisha film-v11/effectcraft/transplant-matte.js.
// usage: node transplant-mattes.js <matted.ecproj> <fresh.ecproj>
const fs = require("fs");
const [, , srcPath, dstPath] = process.argv;
if (!srcPath || !dstPath) throw new Error("usage: node transplant-mattes.js <matted.ecproj> <fresh.ecproj>");
const src = JSON.parse(fs.readFileSync(srcPath, "utf8")), dst = JSON.parse(fs.readFileSync(dstPath, "utf8"));
const MATTE = "ec.matte.objectmatte";
function carLayers(p) {
  const out = {};
  for (const id of Object.keys(p.items)) {
    const it = p.items[id];
    if (/^car\d? shot-\d+$/.test(it.name) && it.kind && it.kind.layers) out[it.name] = it.kind.layers[0];
  }
  return out;
}
const sl = carLayers(src), dl = carLayers(dst);
let next = dst.next_id, done = 0;
for (const name of Object.keys(dl)) {
  const s = sl[name], d = dl[name];
  if (!s) throw new Error("no matted comp for " + name);
  if (JSON.stringify(s.source) !== JSON.stringify(d.source) || s.start_time !== d.start_time) throw new Error(name + ": layer source or timing differ");
  const sfx = s.props.children.find((c) => c.match === "effects"), dfx = d.props.children.find((c) => c.match === "effects");
  const matte = sfx.children.find((c) => c.match === MATTE);
  if (!matte) throw new Error(name + ": no object matte in the source");
  const copy = JSON.parse(JSON.stringify(matte));
  (function renum(o) { if (!o || typeof o !== "object") return; if (typeof o.uid === "number") o.uid = next++; for (const k in o) renum(o[k]); })(copy);
  dfx.children = dfx.children.filter((c) => c.match !== MATTE).concat([copy]);
  const frozen = JSON.parse(copy.children.find((c) => c.match === "frozen").value.v || "{}");
  console.log(name + ": object matte copied, frozen frames " + Object.keys(frozen.frames || {}).length);
  done++;
}
dst.next_id = next;
fs.writeFileSync(dstPath, JSON.stringify(dst, null, 2));
console.log(done + " mattes copied; next_id " + next);
