// Download original Commons audio files that are public domain or CC0. Args: outDir then pairs name=Title.
const fs = require("fs"), path = require("path");
const [out, ...pairs] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  for (const pair of pairs) {
    const [name, title] = pair.split(/=(.*)/s);
    const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&titles=" + encodeURIComponent(title);
    const j = await (await fetch(u, { headers: { "User-Agent": "media-research-script/1.0" } })).json();
    const ii = Object.values(j.query.pages)[0].imageinfo?.[0];
    if (!ii) throw new Error("missing " + title);
    const lic = ii.extmetadata.LicenseShortName?.value;
    if (!["Public domain", "CC0"].includes(lic)) throw new Error(`${title} is ${lic}`);
    const r = await fetch(ii.url, { headers: { "User-Agent": "media-research-script/1.0" } });
    if (!r.ok) throw new Error(`${r.status} ${ii.url}`);
    const file = path.join(out, name + path.extname(new URL(ii.url).pathname).toLowerCase());
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    console.log(`${lic} | ${file} | ${title} | ${ii.descriptionurl || ""}`);
    await sleep(15000);
  }
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
