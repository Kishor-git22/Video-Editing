// Search Openverse for CC0 / public-domain-mark photos. Usage: node openverse-search.js "query" [n]
const q = process.argv[2], n = process.argv[3] || 8;
const url = "https://api.openverse.org/v1/images/?license=cc0,pdm&category=photograph&page_size=" + n + "&q=" + encodeURIComponent(q);
fetch(url, { headers: { "User-Agent": "media-research-script/1.0" } }).then(async r => { const t = await r.text(); try { return JSON.parse(t); } catch { throw new Error(r.status + " " + t.slice(0, 120)); } }).then(j => {
  for (const r of j.results || []) console.log(`${r.license.padEnd(4)} ${String(r.width).padStart(5)}x${String(r.height).padEnd(5)} ${r.source.padEnd(12)} ${(r.title || "").slice(0, 50).padEnd(50)} ${r.url}`);
}).catch(e => { console.error("search failed:", e.message); process.exit(1); });
