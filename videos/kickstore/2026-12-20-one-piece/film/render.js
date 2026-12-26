// Renders the film on the GPU: serves the page and the graded frames to headless Chrome (WebGL2) and saves raw frames.
// usage: node render.js stills <beat,beat,...> <outDir>      full-size JPGs
//        node render.js raw [from] [to]                      raw frames (skips the ones already there)
//        node render.js encode <out.mp4>                     h264_vulkan in chunks, each checked against the raw frames
//        node render.js upscale                              4K copies of the graded frames (libplacebo on the GPU), for the 4K master
//        node render.js film <out.mp4> [frame,frame]         raw + encode in batches, deleting raw frames as it goes (45 GB otherwise);
//                                                            with frames, redo only the batches holding them and keep the other chunks
// Set SCALE=2 for 4K; stills, raw, encode and film all follow it.
const http = require("http"), fs = require("fs"), path = require("path"), { spawn, spawnSync, execFileSync } = require("child_process");
const SCALE = process.env.SCALE === "2" ? 2 : 1, W = 1920 * SCALE, H = 1080 * SCALE, FPS = 30, BEAT = 60 / 171, WORK = "F:/claude-render/onepiece", RAW = `${WORK}/raw${SCALE === 2 ? "-4k" : ""}`, BATCH = 120, CHUNK = BATCH / SCALE ** 2, SRC = SCALE === 2 ? "f4k" : "f", SIZE = W * H * 4, QP = SCALE === 2 ? "18" : "16", MIN_PSNR = 38;
const MATTE = `${WORK}/matte-png`; // SAM 2 cut-out (EffectCraft Object Matte) of the car: m_ side-left-day on odd frames, r_ side-right-day frames 165-226
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const [, , cmd, a1, a2] = process.argv;
const rawFile = (n) => `${RAW}/${String(n).padStart(5, "0")}.rgba`, have = (n) => fs.existsSync(rawFile(n)) && fs.statSync(rawFile(n)).size === SIZE;
const RGBA = ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-"];
function ff(args, input, cwd) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { input, cwd, maxBuffer: 1 << 28 });
  if (r.status) throw new Error(String(r.stderr));
}
// Only these paths are served, and only to this machine.
function file(p) {
  if (/^\/f\/[\w-]+\/\d+\.jpg$/.test(p)) return `${WORK}/${SRC}${p.slice(2)}`;
  if (/^\/(poster\.json|inter\.woff2)$/.test(p)) return WORK + p;
  if (/^\/m\/[mr]_\d+\.png$/.test(p)) return `${MATTE}/${path.basename(p)}`;
  if (/^\/(film\.html|film\.js|scenes\.js|shaders\.js)$/.test(p)) return __dirname + p;
  return null;
}
function run(pick, save) {
  return new Promise((resolve, reject) => {
    let chrome, count = 0;
    const t0 = Date.now(), end = (e) => { srv.close(); if (chrome) chrome.kill(); srv.closeAllConnections(); e ? reject(e) : resolve(); };
    const srv = http.createServer((q, s) => {
      const u = new URL(q.url, "http://127.0.0.1");
      if (q.method === "POST") {
        const c = [];
        q.on("data", (d) => c.push(d));
        q.on("end", () => {
          const body = Buffer.concat(c);
          if (u.pathname === "/done") { s.end("ok"); return end(String(body).startsWith("ERROR") ? new Error(String(body)) : null); }
          try { save(Number(u.searchParams.get("n")), body); } catch (e) { s.statusCode = 500; s.end(); return end(e); }
          s.end("ok");
          if (++count % 60 === 0) console.log(`${count} frames, ${((Date.now() - t0) / count).toFixed(0)} ms each`);
        });
        return;
      }
      if (u.pathname === "/list") return s.end(JSON.stringify(pick(Number(u.searchParams.get("frames")))));
      const m = file(u.pathname);
      if (!m || !fs.existsSync(m)) { s.statusCode = 404; return s.end(); }
      s.setHeader("content-type", TYPES[path.extname(m)]); fs.createReadStream(m).pipe(s);
    }).listen(0, "127.0.0.1", () => {
      chrome = spawn(CHROME, ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--disable-background-timer-throttling", "--no-first-run", `--user-data-dir=${WORK}/prof`, `http://127.0.0.1:${srv.address().port}/film.html?s=${SCALE}`], { stdio: "ignore" });
    });
  });
}
async function stills() {
  fs.mkdirSync(a2, { recursive: true });
  const m = new Map(a1.split(",").map((b) => [Math.round(Number(b) * BEAT * FPS), Number(b)]));
  await run(() => [...m.keys()], (n, d) => ff([...RGBA, "-frames:v", "1", "-pix_fmt", "yuvj444p", "-q:v", "2", `${a2}/b${m.get(n).toFixed(2).padStart(6, "0")}.jpg`], d));
}
async function raw() {
  fs.mkdirSync(RAW, { recursive: true });
  let total;
  await run((t) => { total = t; return Array.from({ length: t }, (_, i) => i).filter((i) => i >= Number(a1 || 0) && i <= Number(a2 || t) && !have(i)); }, (n, d) => { if (d.length !== SIZE) throw new Error("short frame " + n); fs.writeFileSync(rawFile(n), d); });
  fs.writeFileSync(`${RAW}/total.txt`, String(total));
  console.log("RAW-DONE", total);
}
const chunkFile = (i) => `c${SCALE === 2 ? "4k" : ""}${String(i).padStart(2, "0")}.mp4`;
function chunk(i, start, k) {
  const buf = Buffer.concat(Array.from({ length: k }, (_, j) => fs.readFileSync(rawFile(start + j)))), out = `${WORK}/${chunkFile(i)}`, log = `c${i}.log`;
  for (let t = 1; t <= 10; t++) {
    ff(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", ...RGBA, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP, "-g", "15", "-flags", "+cgop", "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", out], buf);
    ff(["-hwaccel", "cuda", "-i", out, ...RGBA, "-lavfi", `[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[r];[0:v]format=yuv420p[e];[e][r]psnr=stats_file=${log}:shortest=1`, "-f", "null", "-"], buf, WORK);
    const v = fs.readFileSync(`${WORK}/${log}`, "utf8").trim().split(/\r?\n/).map((l) => { const x = l.match(/psnr_avg:(\S+)/)[1]; return x === "inf" ? 99 : Number(x); }), w = Math.min(...v);
    fs.rmSync(`${WORK}/${log}`);
    console.log(`chunk ${i}: ${v.length}/${k} frames, worst ${w.toFixed(1)} dB, try ${t}`);
    if (v.length === k && w >= MIN_PSNR) return path.basename(out);
  }
  throw new Error(`chunk ${i} failed the check 10 times`);
}
function encode() {
  const total = Number(fs.readFileSync(`${RAW}/total.txt`, "utf8")), list = [];
  for (let s = 0, i = 0; s < total; s += CHUNK, i++) list.push(`file '${chunk(i, s, Math.min(CHUNK, total - s))}'`);
  join(list);
}
function join(list) {
  fs.writeFileSync(`${WORK}/list.txt`, list.join("\n") + "\n");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-i", "list.txt", "-c", "copy", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0", path.resolve(a1)], { cwd: WORK, stdio: "inherit" });
  console.log("ENCODE-DONE", a1);
}
async function film() {
  fs.mkdirSync(RAW, { recursive: true });
  const list = [], redo = a2 && a2.split(",").map((n) => Math.floor(Number(n) / BATCH));
  let total = redo ? Number(fs.readFileSync(`${RAW}/total.txt`, "utf8")) : 1;
  for (let s = 0; s < total; s += BATCH) {
    if (redo && !redo.includes(s / BATCH)) {
      for (let k = s; k < Math.min(total, s + BATCH); k += CHUNK) list.push(`file '${chunkFile(k / CHUNK)}'`);
      continue;
    }
    await run((t) => { total = t; return Array.from({ length: Math.min(BATCH, t - s) }, (_, i) => s + i).filter((n) => !have(n)); }, (n, d) => { if (d.length !== SIZE) throw new Error("short frame " + n); fs.writeFileSync(rawFile(n), d); });
    const end = Math.min(total, s + BATCH);
    for (let k = s; k < end; k += CHUNK) list.push(`file '${chunk(k / CHUNK, k, Math.min(CHUNK, end - k))}'`);
    for (let n = s; n < end; n++) fs.rmSync(rawFile(n));
    console.log(`BATCH-DONE ${end} / ${total}`);
  }
  fs.writeFileSync(`${RAW}/total.txt`, String(total));
  join(list);
}
function upscale() {
  for (const d of fs.readdirSync(`${WORK}/f`)) {
    fs.mkdirSync(`${WORK}/f4k/${d}`, { recursive: true });
    ff(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", `${WORK}/f/${d}/%04d.jpg`, "-vf", "libplacebo=w=3840:h=2160:upscaler=ewa_lanczossharp:antiringing=0.7:format=yuvj444p", "-q:v", "2", `${WORK}/f4k/${d}/%04d.jpg`]);
    console.log(d, fs.readdirSync(`${WORK}/f4k/${d}`).length);
  }
}
(async () => {
  if (cmd === "film") return film();
  if (cmd === "upscale") return upscale();
  if (cmd === "stills") return stills();
  if (cmd === "raw") return raw();
  if (cmd === "encode") return encode();
  throw new Error("usage: node render.js stills|raw|encode|upscale|film ...");
})().catch((e) => { console.error(e.message); process.exit(1); });
