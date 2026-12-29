// Writes index.html, breeds/<id>/index.html and sitemap.xml. Run: node tools/build_site.js
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const { BREEDS, fmt } = require("../js/breeds.js");
const { COLOURS, breedsIn, mayAlso } = require("../js/colours.js");
const SITE = "https://horsebreedatlas.com";
const byName = [...BREEDS].sort((a, b) => a.name.localeCompare(b.name));
const aOrAn = (name) => (/^[AEIOU]/.test(name) ? "an" : "a");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const write = (file, html) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), html); };

const page = ({ url, title, description, body, scripts = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${url}">
<link rel="stylesheet" href="/css/styles.css">
</head>
<body>
<header class="wrap top"><a class="brand" href="/">Horse Breed Atlas</a><nav><a href="/colours/">Horse colours</a></nav><a class="family" href="https://www.explainmyworld.com/en/">An Explain my World project</a></header>
<main class="wrap">
${body}
</main>
<footer class="wrap">Heights are measured at the withers. Individual horses can fall outside the ranges. Illustrations are AI-generated. <a href="/legal-notice/">Legal notice and privacy</a></footer>
${scripts}
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "d2dd2d9c17b34959bc233665b6be4c6f"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;

const cards = (skip) => `<ul class="cards">${byName.filter((b) => b.id !== skip).map((b) =>
  `<li><a href="/breeds/${b.id}/"><img src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy"><b>${b.name}</b><span>${fmt.height(b)}</span></a></li>`).join("")}</ul>`;

const breedCards = (list) => `<ul class="cards">${list.map((b) =>
  `<li><a href="/breeds/${b.id}/"><img src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy"><b>${b.name}</b><span>${fmt.height(b)}</span></a></li>`).join("")}</ul>`;
const colourCards = (skip) => `<ul class="cards">${COLOURS.filter((c) => c.id !== skip).map((c) =>
  `<li><a href="/colours/${c.id}/"><img src="/img/colours/web/${c.id}.webp" alt="" loading="lazy"><b>${c.name}</b></a></li>`).join("")}</ul>`;
const colourLinks = (b) => {
  const list = COLOURS.filter((c) => breedsIn(c, [b]).length);
  return list.length ? `<br><small>More about: ${list.map((c) => `<a href="/colours/${c.id}/">${c.name.toLowerCase()}</a>`).join(", ")}</small>` : "";
};

const scripts = `<script src="/js/breeds.js"></script><script src="/js/horse-images.js"></script><script src="/js/app.js"></script>`;

const tool = (start) => `<section id="tool" data-start="${start}">
<div class="panel">
  <div class="group"><input type="search" id="breed-search" list="breed-list" placeholder="Add a breed…" aria-label="Add a breed" autocomplete="off"><datalist id="breed-list">${byName.map((b) => `<option value="${b.name}">`).join("")}</datalist><span id="breed-note" role="status"></span></div>
  <div class="group" id="chosen" aria-label="Breeds shown"></div>
  <div class="group" role="group" aria-label="Person for scale" id="person">
    <button data-h="175">Adult</button><button data-h="130">Child</button><button data-h="0">No person</button>
    <label>Height <input type="range" id="person-h" min="90" max="200"> <output id="person-out"></output></label>
  </div>
</div>
<div class="stage" id="stage"><noscript>The size comparison needs JavaScript. The breed pages below list every figure.</noscript></div>
</section>`;

const table = (list) => `<div class="scroll"><table><thead><tr><th>Breed</th><th>Height</th><th>Weight</th><th>Origin</th></tr></thead><tbody>${list.map((b) =>
  `<tr><th><a href="/breeds/${b.id}/">${b.name}</a></th><td>${fmt.height(b)}</td><td>${fmt.weight(b)}</td><td>${b.origin}</td></tr>`).join("")}</tbody></table></div>`;

write("index.html", page({
  url: "/", title: "Horse Breed Size Comparison | Horse Breed Atlas",
  description: "Compare horse breeds side by side, drawn to scale next to an adult or a child. Heights in hands and cm, weight, colours and origin.",
  body: `<h1>Horse breed size comparison</h1>
<p>Pick breeds and see them side by side, drawn to scale next to an adult or a child.</p>
${tool("shetland-pony,arabian,friesian,shire")}
<h2>Heights and weights</h2>
${table([...BREEDS].sort((a, b) => a.draw - b.draw))}
<h2>Horse colours</h2>
<p>Bay, chestnut, palomino, dun and more: <a href="/colours/">see each colour and the breeds that come in it</a>.</p>
<h2>Breeds</h2>
${cards()}`,
  scripts,
}));

for (const b of BREEDS) {
  write(`breeds/${b.id}/index.html`, page({
    url: `/breeds/${b.id}/`, title: `${b.name} Size: Height, Weight and Colours | Horse Breed Atlas`,
    description: `How big is ${aOrAn(b.name)} ${b.name}? ${fmt.height(b)} at the withers. See it to scale next to a person, with colours, origin and sources.`,
    body: `<h1>${b.name}</h1>
<p>${b.about}</p>
${tool(b.id)}
<dl>
<dt>Height</dt><dd>${fmt.height(b)}<br><small>${b.heightNote}</small></dd>
<dt>Weight</dt><dd>${fmt.weight(b)}</dd>
<dt>Colours</dt><dd>${b.colours.join(b.colours.some((c) => c.includes(",") || c.includes(" ")) ? "; " : ", ")}${colourLinks(b)}</dd>
<dt>Origin</dt><dd>${b.origin}</dd>
</dl>
<h2>Sources</h2>
<ul>${b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>
<h2>Other breeds</h2>
${cards(b.id)}`,
    scripts,
  }));
}

write("colours/index.html", page({
  url: "/colours/", title: "Horse Colours with Pictures | Horse Breed Atlas",
  description: "Horse coat colours with pictures: bay, chestnut, black, grey, palomino, buckskin, dun, roan, cremello, pinto and leopard spotted.",
  body: `<h1>Horse colours</h1>
<p>The same horse in ${COLOURS.length} coats, so the colour is the only difference. Pick one to see how to recognise it and which breeds come in it.</p>
${colourCards()}`,
}));

for (const c of COLOURS) {
  const named = breedsIn(c, byName);
  const also = mayAlso(c, byName);
  const source = `https://en.wikipedia.org/wiki/${c.wiki}`;
  write(`colours/${c.id}/index.html`, page({
    url: `/colours/${c.id}/`, title: `${c.name} Horse: Colour, Pictures and Breeds | Horse Breed Atlas`,
    description: `What is ${aOrAn(c.name)} ${c.name.toLowerCase()} horse? ${c.text}`,
    body: `<h1>${c.name} horses</h1>
<p>${c.text}</p>
<div class="stage"><img class="coat" src="/img/colours/web/${c.id}.webp" alt="A ${c.name.toLowerCase()} horse seen from the side"></div>
<h2>Good to know</h2>
<p>${c.tell}</p>
${named.length ? `<h2>Breeds that come in ${c.name.toLowerCase()}</h2>\n${breedCards(named)}` : ""}
${also.length ? `<h2>${named.length ? "Also possible in" : "Possible in"}</h2>\n<p>These breeds accept most colours: ${also.map((b) => `<a href="/breeds/${b.id}/">${b.name}</a>`).join(", ")}.</p>` : ""}
<h2>Source</h2>
<ul><li><a href="${source}" rel="noopener">Wikipedia: ${c.wiki.replace(/_/g, " ")}</a></li></ul>
<h2>Other colours</h2>
${colourCards(c.id)}`,
  }));
}

write("legal-notice/index.html", page({
  url: "/legal-notice/", title: "Legal Notice and Privacy | Horse Breed Atlas",
  description: "Legal notice, publisher and privacy information for Horse Breed Atlas (MILIVON, Singapore).",
  body: `<h1>Legal notice</h1>
<p>Horse Breed Atlas is published by MILIVON.</p>
<h2>Publisher</h2>
<p><strong>MILIVON</strong><br>Sole proprietorship registered in Singapore</p>
<p>60 Paya Lebar Road, #06-28<br>Paya Lebar Square<br>Singapore 409051</p>
<h2>Contact</h2>
<p>Email: <a href="mailto:support@milivon.com">support@milivon.com</a></p>
<p>Found an inaccuracy or missing a breed? Please let us know by email.</p>
<h2 id="privacy">Privacy</h2>
<p>Horse Breed Atlas runs without ads or accounts, sets no cookies and stores nothing on your device. Your comparison choices are kept in the page address.</p>
<p>We count visits with Cloudflare Web Analytics. For each page view, Cloudflare receives technical data such as the page address, the referring page, your browser type and your IP address, and shows us only totals. See <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener">Cloudflare's privacy policy</a>.</p>
<p>Our hosting provider, GitHub Pages, receives ordinary web requests, including your IP address. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub's privacy statement</a>. Other sites have their own privacy policies.</p>
<h2>Copyright and disclaimer</h2>
<p>Text, data compilation and illustrations are copyright © 2026 MILIVON. The illustrations are AI-generated. Breed figures come from the sources listed on each breed page; individual horses differ, so check with a vet or breeder before relying on them.</p>
<h2>Sister sites</h2>
<p>MILIVON also runs <a href="https://dogsizecomparison.com/">Dog Size Comparison</a>, <a href="https://animalsize.com/">Animal Size</a> and <a href="https://www.explainmyworld.com/en/">Explain my World</a>.</p>`,
}));

write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", ...BREEDS.map((b) => `/breeds/${b.id}/`), "/colours/", ...COLOURS.map((c) => `/colours/${c.id}/`), "/legal-notice/"].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${BREEDS.length + COLOURS.length + 3} pages`);
