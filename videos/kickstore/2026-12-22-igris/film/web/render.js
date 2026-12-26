// Renders an IGRIS version on the GPU: serves the page and the graded frames to headless Chrome (WebGL2) and saves raw frames,
// then encodes them with h264_vulkan in chunks, each checked frame by frame against the raw frames (PSNR).
// Set SCALE=2 for 4K; stills and film follow it.
// usage: node render.js stills <v> <beat,beat,...> <outDir>   full-size JPGs
//        node render.js film <v> <out.mp4> [frame,frame]      whole film (with frames: redo only the batches holding them)
//        node render.js upscale                               4K copies of the graded frames (libplacebo on the GPU), for the 4K master
//        node render.js check <v>                             edit checks: no clip range twice, no shot below 1x, inside each clip
const http = require("http"), fs = require("fs"), path = require("path"), { spawn, spawnSync, execFileSync } = require("child_process");
const { pathToFileURL } = require("url");
const SCALE = process.env.SCALE === "2" ? 2 : 1, W = 1920 * SCALE, H = 1080 * SCALE, FPS = 60, P = 0.42858, WORK = "F:/claude-render/igris", BATCH = 120, CHUNK = BATCH / SCALE ** 2, SRC = SCALE === 2 ? "f4k" : "f", SIZE = W * H * 4, QP = SCALE === 2 ? "18" : "16", MIN_PSNR = 38;
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const [, , cmd, ver, a1, a2] = process.argv;
if (cmd !== "upscale" && !/^[2-689]$/.test(ver || "")) throw new Error("version must be 2-6, 8 or 9");
const RAW = `${WORK}/raw-v${ver}${SCALE === 2 ? "-4k" : ""}`, CH = `${WORK}/v${ver}${SCALE === 2 ? "-4k" : ""}`;
const rawFile = (n) => `${RAW}/${String(n).padStart(5, "0")}.rgba`, have = (n) => fs.existsSync(rawFile(n)) && fs.statSync(rawFile(n)).size === SIZE;
const RGBA = ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-"];
function ff(args, input, cwd) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { input, cwd, maxBuffer: 1 << 28 });
  if (r.status) throw new Error(String(r.stderr));
}
// Only these paths are served, and only to this machine.
function file(p) {
  if (/^\/f\/c\d\d\/\d{4}\.jpg$/.test(p)) return `${WORK}/${SRC}${p.slice(2)}`;
  if (/^\/inter-\d00\.woff2$/.test(p)) return WORK + p;
  if (/^\/fonts\/(blackhansans|orbitron|chakrapetch|metalmania|barlowcondensed)\.ttf$/.test(p)) return WORK + p;
  if (p === "/igris-wordmark.png") return WORK + p;
  if (/^\/(film\.html|core\.js|fx\.js|v[2-689]\.js)$/.test(p)) return __dirname + p;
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
      s.setHeader("content-type", TYPES[path.extname(m)]); s.setHeader("cache-control", "no-store"); fs.createReadStream(m).pipe(s);
    }).listen(0, "127.0.0.1", () => {
      chrome = spawn(CHROME, ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--disable-background-timer-throttling", "--no-first-run", `--user-data-dir=${WORK}/prof-${cmd}-${ver}-${SCALE}`, `http://127.0.0.1:${srv.address().port}/film.html?v=${ver}&s=${SCALE}`], { stdio: "ignore" });
    });
  });
}
async function stills() {
  fs.mkdirSync(a2, { recursive: true });
  const m = new Map(a1.split(",").map((b) => [Math.round(Number(b) * P * FPS), Number(b)]));
  await run(() => [...m.keys()], (n, d) => ff([...RGBA, "-frames:v", "1", "-pix_fmt", "yuvj444p", "-q:v", "2", `${a2}/b${m.get(n).toFixed(2).padStart(6, "0")}.jpg`], d));
}
const chunkFile = (i) => `c${String(i).padStart(SCALE === 2 ? 3 : 2, "0")}.mp4`;
function chunk(i, start, k) {
  const buf = Buffer.concat(Array.from({ length: k }, (_, j) => fs.readFileSync(rawFile(start + j)))), out = `${CH}/${chunkFile(i)}`, log = `c${i}.log`;
  for (let t = 1; t <= 10; t++) {
    ff(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", ...RGBA, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP, "-g", "15", "-flags", "+cgop", "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", out], buf);
    ff(["-hwaccel", "cuda", "-i", out, ...RGBA, "-lavfi", `[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[r];[0:v]format=yuv420p[e];[e][r]psnr=stats_file=${log}:shortest=1`, "-f", "null", "-"], buf, CH);
    const v = fs.readFileSync(`${CH}/${log}`, "utf8").trim().split(/\r?\n/).map((l) => { const x = l.match(/psnr_avg:(\S+)/)[1]; return x === "inf" ? 99 : Number(x); }), w = Math.min(...v);
    fs.rmSync(`${CH}/${log}`);
    console.log(`chunk ${i}: ${v.length}/${k} frames, worst ${w.toFixed(1)} dB, try ${t}`);
    if (v.length === k && w >= MIN_PSNR) return path.basename(out);
  }
  throw new Error(`chunk ${i} failed the check 10 times`);
}
function join(list, out) {
  fs.writeFileSync(`${CH}/list.txt`, list.join("\n") + "\n");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-i", "list.txt", "-c", "copy", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0", path.resolve(out)], { cwd: CH, stdio: "inherit" });
  console.log("ENCODE-DONE", out);
}
async function film() {
  fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(CH, { recursive: true });
  const list = [], redo = a2 && a2.split(",").map((n) => Math.floor(Number(n) / BATCH));
  let total = redo ? Number(fs.readFileSync(`${CH}/total.txt`, "utf8")) : 1;
  for (let s = 0; s < total; s += BATCH) {
    if (redo && !redo.includes(s / BATCH)) { for (let k = s; k < Math.min(total, s + BATCH); k += CHUNK) list.push(`file '${chunkFile(k / CHUNK)}'`); continue; }
    await run((t) => { total = t; return Array.from({ length: Math.min(BATCH, t - s) }, (_, i) => s + i).filter((n) => !have(n)); }, (n, d) => { if (d.length !== SIZE) throw new Error("short frame " + n); fs.writeFileSync(rawFile(n), d); });
    const end = Math.min(total, s + BATCH);
    for (let k = s; k < end; k += CHUNK) list.push(`file '${chunk(k / CHUNK, k, Math.min(CHUNK, end - k))}'`);
    for (let n = s; n < end; n++) fs.rmSync(rawFile(n));
    console.log(`BATCH-DONE ${end} / ${total}`);
  }
  fs.writeFileSync(`${CH}/total.txt`, String(total));
  join(list, a1);
}
// four clips at a time; a clip whose 4K frames are all there is skipped
async function upscale() {
  const count = (d) => (fs.existsSync(d) ? fs.readdirSync(d).length : 0), todo = fs.readdirSync(`${WORK}/f`).filter((d) => count(`${WORK}/f4k/${d}`) !== count(`${WORK}/f/${d}`));
  const one = (d) => new Promise((ok, no) => {
    fs.mkdirSync(`${WORK}/f4k/${d}`, { recursive: true });
    spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-start_number", "0", "-i", `${WORK}/f/${d}/%04d.jpg`, "-vf", "libplacebo=w=3840:h=2160:upscaler=ewa_lanczossharp:antiringing=0.7:format=yuvj444p", "-q:v", "2", "-start_number", "0", `${WORK}/f4k/${d}/%04d.jpg`], { stdio: "inherit" })
      .on("close", (code) => (code || count(`${WORK}/f4k/${d}`) !== count(`${WORK}/f/${d}`) ? no(new Error("upscale failed: " + d)) : (console.log(d, count(`${WORK}/f4k/${d}`)), ok())));
  });
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()); }));
}
async function check() {
  const v = await import(pathToFileURL(`${__dirname}/v${ver}.js`).href), core = fs.readFileSync(`${__dirname}/core.js`, "utf8");
  const N = JSON.parse(core.match(/FRAMES_IN = (\{[^}]+\})/)[1].replace(/(\w+):/g, '"$1":'));
  const herm = new Function("return " + core.match(/export function hermite[\s\S]*?\n\}/)[0].replace("export ", ""))();
  const used = {}; let bad = 0;
  for (const [name, [b0, b1]] of Object.entries(v.USE)) {
    const [clip, k] = v.SHOTS[name], e0 = herm(k, b0), e1 = herm(k, b1), s0 = Math.min(e0, e1), s1 = Math.max(e0, e1);
    let minSp = 99; // a shot may play reversed on purpose; its speed is still at least 1x
    for (let b = b0; b < b1; b += 0.05) minSp = Math.min(minSp, Math.abs(herm(k, b + 0.05) - herm(k, b)) / (0.05 * P));
    const len = N[clip] / 60, ok = s0 >= -0.001 && s1 <= len + 0.001 && minSp >= 0.98;
    if (!ok) bad++;
    console.log(`${ok ? "ok " : "BAD"} ${name.padEnd(8)} ${clip} beats ${b0}-${b1} src ${s0.toFixed(2)}-${s1.toFixed(2)} of ${len.toFixed(2)}, slowest ${minSp.toFixed(2)}x`);
    for (const [a, z] of used[clip] || []) if (s0 < z - 0.01 && s1 > a + 0.01) { bad++; console.log(`BAD ${clip} range used twice`); }
    (used[clip] = used[clip] || []).push([s0, s1]);
  }
  console.log(bad ? `CHECK FAILED (${bad})` : "CHECK OK");
  if (bad) process.exit(1);
}
(async () => {
  if (cmd === "film") return film();
  if (cmd === "stills") return stills();
  if (cmd === "check") return check();
  if (cmd === "upscale") return upscale();
  throw new Error("usage: node render.js stills|film|check <v> ... or upscale");
})().catch((e) => { console.error(e.message); process.exit(1); });
