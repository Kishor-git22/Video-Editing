// Search Wikimedia Commons files and print title, size and licence. Usage: node commons-search.js "query" [limit]
const q = process.argv[2], n = process.argv[3] || 8;
const url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=" + n +
  "&gsrsearch=" + encodeURIComponent(q) + "&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|Credit";
fetch(url, { headers: { "User-Agent": "media-research-script/1.0" } }).then(r => r.json()).then(j => {
  for (const p of Object.values(j.query?.pages || {})) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const m = ii.extmetadata || {};
    console.log(`${(m.LicenseShortName?.value || "?").padEnd(22)} ${ii.width}x${ii.height} ${p.title}`);
  }
}).catch(e => { console.error("search failed:", e.message); process.exit(1); });
