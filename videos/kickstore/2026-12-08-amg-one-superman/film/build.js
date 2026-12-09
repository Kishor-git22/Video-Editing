// Builds the EffectCraft project: film.jsx with measured.json placed at its top (EffectCraft scripts may only read files
// in the project's folder, and that safety preference stays on). Output: F:/claude-render/amg/build/film.ecproj.
// usage: node build.js [film-v2.jsx]   (a film*.jsx in this folder; default film.jsx)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const EC = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";
const OUT = "F:/claude-render/amg/build";
const name = process.argv[2] || "film.jsx";
if (!/^film[\w-]*\.jsx$/.test(name) || !fs.existsSync(path.join(__dirname, name))) throw new Error(`no such film script here: ${name}`);
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "measured.json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });
const script = `${OUT}/film-built.jsx`;
fs.writeFileSync(script, `var DATA_INLINE = ${JSON.stringify(data)};\n` + fs.readFileSync(path.join(__dirname, name), "utf8"));
fs.rmSync(`${OUT}/film.ecproj`, { force: true });
const log = execFileSync(EC, ["--gpu", "--empty", "script", script, "--save-as", "film.ecproj"], { cwd: OUT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
console.log(log.trim().split(/\r?\n/).slice(-2).join("\n"));
