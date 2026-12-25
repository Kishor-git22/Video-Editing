// The four pictures and the YouTube thumbnail: cards.html photographed by headless Chrome at 3840 x 2160.
// usage: node cards.js [1..8]   (1-4 = pictures, 5-8 = thumbnails 1 to 4). Needs the 4K frames from film/web/render.js upscale.
const http = require("http"), fs = require("fs"), path = require("path"), { spawnSync, spawn } = require("child_process");
const WORK = "F:/claude-render/igris", CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = path.resolve(__dirname, "../../../../renders/kickstore/2026-12-22-igris/stills");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".ttf": "font/ttf" };
// Only these paths are served, and only to this machine.
const file = (p) => /^\/f\/c\d\d\/\d{4}\.jpg$/.test(p) ? `${WORK}/f4k${p.slice(2)}` : /^\/(igris-wordmark\.png|fonts\/barlowcondensed\.ttf)$/.test(p) ? WORK + p : /^\/(cards\.html|cutout\.js)$/.test(p) ? __dirname + p : null;
const ff = (...a) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...a]); if (r.status) throw new Error(String(r.stderr)); };
const srv = http.createServer((q, s) => {
  const f = file(new URL(q.url, "http://127.0.0.1").pathname);
  if (!f || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader("content-type", TYPES[path.extname(f)]); fs.createReadStream(f).pipe(s);
}).listen(0, "127.0.0.1", async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of process.argv[2] ? process.argv[2].split(",") : ["1", "2", "3", "4", "5", "6", "7", "8"]) {
    if (!/^[1-8]$/.test(n)) throw new Error("usage: node cards.js [1..8]");
    const thumb = n > "4" ? `thumbnail${n === "5" ? "" : `-${n - 4}`}` : null;
    const png = `${OUT}/igris-${thumb || `picture-0${n}`}-4k.png`;
    const code = await new Promise((ok) => spawn(CHROME, ["--headless=new", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${WORK}/prof-cards`, "--window-size=1920,1080", "--force-device-scale-factor=2", "--virtual-time-budget=15000", `--screenshot=${png}`, `http://127.0.0.1:${srv.address().port}/cards.html?n=${n}`], { stdio: "ignore" }).on("close", ok));
    if (code) throw new Error("chrome exit " + code);
    if (thumb) ff("-i", png, "-vf", "scale=1280:720:flags=lanczos", `${OUT}/${thumb}.png`);
    else ff("-i", png, "-vf", "scale=1920:1080:flags=lanczos", "-pix_fmt", "yuvj444p", "-q:v", "2", `${OUT}/igris-picture-0${n}-1080p.jpg`);
    console.log(png);
  }
  srv.close();
});
