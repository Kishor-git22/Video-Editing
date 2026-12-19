// Download Commons files at a capped width. Args: outDir then pairs name=Title. Prints licence per file.
const fs = require("fs"), path = require("path");
const [out, ...pairs] = process.argv.slice(2);
(async () => {
  for (const pair of pairs) {
    const [name, title] = pair.split("=");
    const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=" + (process.env.W || 1600) + "&titles=" + encodeURIComponent(title);
    const j = await (await fetch(u, { headers: { "User-Agent": "media-research-script/1.0" } })).json();
    const ii = Object.values(j.query.pages)[0].imageinfo?.[0];
    if (!ii) throw new Error("missing " + title);
    const lic = ii.extmetadata.LicenseShortName?.value;
    if (!["Public domain", "CC0"].includes(lic)) throw new Error(`${title} is ${lic}, not public domain or CC0`);
    const src = ii.thumburl || ii.url;
    const r = await fetch(src, { headers: { "User-Agent": "media-research-script/1.0" } });
    if (!r.ok) throw new Error(`${r.status} ${src}`);
    const file = path.join(out, name + path.extname(new URL(src).pathname).toLowerCase());
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    console.log(`${lic} | ${file} | ${title}`);
    await new Promise(r => setTimeout(r, 15000));
  }
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
