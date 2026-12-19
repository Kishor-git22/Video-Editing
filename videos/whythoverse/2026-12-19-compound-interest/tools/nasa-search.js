// Search the NASA Image Library (public domain) and print id, title, and the largest asset.
const q = process.argv[2], n = +(process.argv[3] || 5);
(async () => {
  const j = await (await fetch("https://images-api.nasa.gov/search?media_type=image&q=" + encodeURIComponent(q))).json();
  for (const it of j.collection.items.slice(0, n)) {
    const d = it.data[0];
    const a = await (await fetch(it.href)).json();
    const orig = a.find((u) => /~orig\./.test(u)) || a[0];
    console.log(`${d.nasa_id} | ${d.title.slice(0, 70)} | ${orig}`);
  }
})().catch((e) => { console.error("FAILED", e.message); process.exit(1); });
