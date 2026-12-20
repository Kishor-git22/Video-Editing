// The four image cards and the YouTube thumbnail: cards.html screenshotted by headless Chrome.
// Design from the film itself: the WANTED-poster paper and ink, the manga panels,
// and the WANTED poster itself. Photos are the film's own graded frames; the car is only cropped, never changed.
// usage: node cards.js [1..5]   (5 = thumbnail). Needs the 4K frames from film/render.js upscale.
const http = require("http"), fs = require("fs"), path = require("path"), { spawnSync, spawn } = require("child_process");
const WORK = "F:/claude-render/onepiece", CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "C:/Users/kisho/Documents/GitHub/Video-Editing/renders/kickstore/2026-12-20-one-piece/stills/final"; // the main folder, not a worktree
const TYPES = { ".html": "text/html", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const file = (p) => /^\/f\/[\w-]+\/\d+\.jpg$/.test(p) ? `${WORK}/f4k${p.slice(2)}` : /^\/m\/[mr]_\d+\.png$/.test(p) ? `${WORK}/matte-png/${path.basename(p)}` : p === "/inter.woff2" ? WORK + p : p === "/cards.html" ? __dirname + p : null;
const ff = (...a) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...a]); if (r.status) throw new Error(String(r.stderr)); };
const srv = http.createServer((q, s) => {
  const f = file(new URL(q.url, "http://127.0.0.1").pathname);
  if (!f || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader("content-type", TYPES[path.extname(f)]); fs.createReadStream(f).pipe(s);
}).listen(0, "127.0.0.1", async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of process.argv[2] ? [process.argv[2]] : ["1", "2", "3", "4", "5"]) {
    const png = `${OUT}/${n > 4 ? "thumbnail-4k" : `one-piece-card-0${n}-4k`}.png`;
    const code = await new Promise((ok) => spawn(CHROME, ["--headless=new", "--no-first-run", "--hide-scrollbars", `--user-data-dir=${WORK}/prof-cards`, "--window-size=1920,1080", "--force-device-scale-factor=2", "--virtual-time-budget=15000", `--screenshot=${png}`, `http://127.0.0.1:${srv.address().port}/cards.html?n=${n}`], { stdio: "ignore" }).on("exit", ok));
    if (code) throw new Error("chrome exit " + code);
    if (n > 4) ff("-i", png, "-vf", "scale=1280:720:flags=lanczos", `${OUT}/thumbnail.png`);
    else ff("-i", png, "-vf", "scale=1920:1080:flags=lanczos", "-pix_fmt", "yuvj444p", "-q:v", "2", `${OUT}/one-piece-card-0${n}-1080p.jpg`);
    console.log(png);
  }
  srv.close();
});
