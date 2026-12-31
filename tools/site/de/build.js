/*
 * Builds the complete German edition under /de/ and writes js/i18n-de.js.
 * Mirrors every English page type with native German equestrian prose and pairs
 * every English URL with its German counterpart for hreflang & topbar switching.
 */
const fs = require("fs");
const path = require("path");
const D = require("./lang");
const { PAIR_NOTES } = require("../content-data");

module.exports = function buildDe(ctx) {
  const {
    ROOT, SITE, BREEDS, BY_ID, N, GROUP_ORDER, COLOUR_FAMILIES, COLOURS, breedsIn, mayAlso,
    FACE_MARKINGS, LEG_MARKINGS, faceSvg, legSvg, ORIGINS, ANATOMY, GAITS, CALCULATORS, LINEAGE, CONSERVATION, EQUIDS, GENETICS_HEALTH, TACK, VITALS, GLOSSARY, DISCIPLINES, CARE, BEHAVIOUR, START_HERE, IMAGES,
    GAITED_IDS, breedDisciplineTags, breedContinent,
    PAIRS, PAIRS_BY_BREED, fmt, esc, round, pct, COLORS,
    shapeOf, renderSceneSvg, sampsonSectionHtml, nearest, distance,
    markdown, frontMatter, crumbs, faqBlock, shareChartCard,
    ogHorse, OG_JOBS, page, registerPage, write, today, fitDesc,
    handsTableHtml, ponyCutoffSceneHtml, measureDiagramHtml, WILD, WILD_HORSES, HERDS, HISTORY, HISTORY_ROWS, historyBlocks, wildBlocks, wildIndexBlocks,
  } = ctx;

  const {
    slug, n, name, cap, pron, aliasesDe, BREED_SLUG_DE, breedUrlDe,
    GROUP_DE, BREED_META_DE, COLOUR_FAMILIES_DE, COLOURS_DE, numDe, fmtDe, horseOrPonyDe, bodyLandmarkDe, listDe,
  } = D;

  const SITE_NAME_DE = "Pferderassen-Atlas";
  const NAV_DE = [
    ["/de/rassen/", "Rassen"],
    ["/de/herkunft/", "Weltkarte"],
    ["/de/vergleich/", "Vergleiche"],
    ["/de/fellfarben/", "Fellfarben"],
    ["/de/ratgeber/", "Ratgeber"],
  ];

  const byNameDe = [...BREEDS].sort((a, b) => n(a).localeCompare(n(b), "de"));
  const byHeightDesc = [...BREEDS].sort((a, b) => b.draw - a.draw || b.wEst - a.wEst);
  const lcFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const wTag = (b) => (b.weight ? ` · ~${Math.round(b.wAvg)} kg` : "");
  const byWeightDesc = BREEDS.filter((b) => b.weight).sort((a, b) => b.wAvg - a.wAvg || b.draw - a.draw);

  const deCompareUrl = (p) => `/de/vergleich/${BREED_SLUG_DE[p.a.id]}-vs-${BREED_SLUG_DE[p.b.id]}/`;
  const deColourUrl = (c) => `/de/fellfarben/${COLOURS_DE[c.id].slug}/`;
  const refHorseFor = (b) => (b.id === "thoroughbred" ? BY_ID["arabian"] : BY_ID["thoroughbred"]);
  const other = (p, b) => (p.a === b ? p.b : p.a);

  // Pre-compute EN -> DE URL map so links inside content/de/**/*.md rewrite cleanly
  const urlPairs = {
    "/": "/de/",
    "/breeds/": "/de/rassen/",
    "/origins/": "/de/herkunft/",
    "/compare/": "/de/vergleich/",
    "/colours/": "/de/fellfarben/",
    "/colours/calculator/": "/de/fellfarben/farbrechner/",
    "/colours/markings/": "/de/fellfarben/abzeichen/",
    "/articles/": "/de/ratgeber/",
    "/anatomy/": "/de/anatomie/",
    "/gaits/": "/de/gangarten/",
    "/calculators/": "/de/rechner/",
    "/lineage/": "/de/stammbaum/",
    "/about/": "/de/ueber-uns/",
    "/conservation/": "/de/bedrohte-rassen/",
    "/equids/": "/de/pferdeverwandte/",
    "/embed/": "/de/einbetten/",
    "/finder/": "/de/rassenfinder/",
    "/genetics-health/": "/de/erbkrankheiten/",
    "/tack/": "/de/ausruestung/",
    "/vitals/": "/de/gesundheit-werte/",
    "/glossary/": "/de/pferde-lexikon/",
    "/disciplines/": "/de/reitsport/",
    "/care/": "/de/pferdehaltung/",
    "/behaviour/": "/de/pferdeverhalten/",
    "/start-here/": "/de/einstieg/",
    "/quiz/": "/de/rassen-quiz/",
    "/wild-horses/": "/de/wildpferde/",
    "/photo-credits/": "/de/bildnachweise/",
    "/legal-notice/": "/de/impressum/",
    "/articles/tallest-horse-breeds/": "/de/ratgeber/groesste-pferderassen/",
    "/articles/smallest-horse-breeds/": "/de/ratgeber/kleinste-pferderassen/",
    "/articles/heaviest-horse-breeds/": "/de/ratgeber/schwerste-pferderassen/",
  };
  for (const b of BREEDS) urlPairs[b.url] = breedUrlDe(b);
  for (const c of COLOURS) urlPairs[`/colours/${c.id}/`] = deColourUrl(c);
  for (const p of PAIRS) urlPairs[p.url] = deCompareUrl(p);
  for (const w of WILD) urlPairs[`/wild-horses/${w.id}/`] = `/de/wildpferde/${w.slugDe}/`;
  for (const o of ORIGINS.ORIGIN_PAGES) urlPairs[`/origins/${o.slugEn}/`] = `/de/herkunft/${o.slugDe}/`;

  const deArtDir = path.join(ROOT, "content/de/articles");
  if (fs.existsSync(deArtDir)) {
    for (const f of fs.readdirSync(deArtDir).filter((x) => x.endsWith(".md"))) {
      const { meta } = frontMatter(fs.readFileSync(path.join(deArtDir, f), "utf8"));
      const deSlug = f.replace(/\.md$/, "");
      if (meta.en) urlPairs[`/articles/${meta.en}/`] = `/de/ratgeber/${deSlug}/`;
    }
  }

  function rewriteLinksDe(html) {
    return html.replace(/href="(\/[^"#?]*)([#?][^"]*)?"/g, (m, pth, tail = "") => {
      if (pth.startsWith("/de/")) return m;
      const mapped = urlPairs[pth] || (pth.endsWith("/") ? null : urlPairs[pth + "/"]);
      return mapped ? `href="${mapped}${tail}"` : m;
    });
  }

  // Write js/i18n-de.js for topbar search & interactive comparison tool
  const i18nPayload = {
    names: Object.fromEntries([...BREEDS.map((b) => [b.id, n(b)]), ...WILD.map((w) => [w.id, w.nameDe])]),
    urls: Object.fromEntries([...BREEDS.map((b) => [b.id, breedUrlDe(b)]), ...WILD.map((w) => [w.id, `/de/wildpferde/${w.slugDe}/`])]),
    aliases: Object.fromEntries([...BREEDS.map((b) => [b.id, aliasesDe(b)]), ...WILD.map((w) => [w.id, w.aliasesDe])]),
    groups: { ...Object.fromEntries(GROUP_ORDER.map((g) => [g, GROUP_DE[g].name])), "Wild horse": "Wildpferd" },
    origins: Object.fromEntries([...BREEDS.map((b) => [b.id, BREED_META_DE[b.id].origin]), ...WILD.map((w) => [w.id, w.originDe])]),
    colours: [
      ...COLOURS.map((c) => ({
        id: c.id,
        name: COLOURS_DE[c.id].name,
        url: deColourUrl(c),
        aliases: [...new Set([c.name, ...(COLOURS_DE[c.id].aliases || [])])],
      })),
      { id: "farbrechner", name: "Fohlenfarben-Rechner (Genetik)", url: "/de/fellfarben/farbrechner/", aliases: ["farbrechner", "fohlenfarbe", "genetik", "coat calculator"] },
      { id: "abzeichen", name: "Kopf- & Beinabzeichen", url: "/de/fellfarben/abzeichen/", aliases: ["abzeichen", "blesse", "stern", "schnippe", "socke", "markings"] },
      { id: "weltkarte", name: "Weltkarte der Pferderassen", url: "/de/herkunft/", aliases: ["weltkarte", "herkunft", "laender", "atlas", "world map"] },
      { id: "anatomie", name: "Pferde-Anatomie & Huf (Quiz)", url: "/de/anatomie/", aliases: ["anatomie", "koerperteile", "widerrist", "huf", "reitabzeichen", "anatomy"] },
      { id: "gangarten", name: "Gangarten-Labor (animiert)", url: "/de/gangarten/", aliases: ["gangarten", "schritt", "trab", "galopp", "toelt", "pass", "gaits"] },
      { id: "rechner", name: "Pferde-Rechner (Hands, Gewicht, Decken, Alter)", url: "/de/rechner/", aliases: ["rechner", "gewichtsrechner", "deckengroesse", "pferdealter", "hands", "reitergewicht", "calculator"] },
      { id: "stammbaum", name: `Stammbaum aller ${N} Pferderassen`, url: "/de/stammbaum/", aliases: ["stammbaum", "abstammung", "linien", "family tree", "lineage"] },
      { id: "ueber-uns", name: "Methodik & Quellen (Über uns)", url: "/de/ueber-uns/", aliases: ["methodik", "quellen", "ueber uns", "about"] },
      { id: "bedrohte-rassen", name: "Bedrohte Pferderassen (Rote Liste)", url: "/de/bedrohte-rassen/", aliases: ["bedrohte rassen", "rote liste", "geh", "rbst", "selten", "endangered"] },
      { id: "pferdeverwandte", name: "Esel, Maultiere, Zebras & Equiden", url: "/de/pferdeverwandte/", aliases: ["esel", "maultier", "maulesel", "zebra", "tarpan", "quagga", "wildesel", "equiden", "donkey", "mule"] },
      { id: "einbetten", name: "Größen-Widget & Druck-Poster", url: "/de/einbetten/", aliases: ["widget", "einbetten", "poster", "drucken", "embed"] },
      { id: "rassenfinder", name: `Pferderassen-Finder (${N} Rassen)`, url: "/de/rassenfinder/", aliases: ["rassenfinder", "finder", "welche rasse", "filter", "breed finder"] },
      { id: "erbkrankheiten", name: "Gentests & Erbkrankheiten (6-Panel, WFFS)", url: "/de/erbkrankheiten/", aliases: ["gentest", "erbkrankheiten", "6-panel", "wffs", "pssm", "hypp", "olws", "genetics"] },
      { id: "ausruestung", name: "Sattel & Trense: Interaktives Ausrüstungs-Labor", url: "/de/ausruestung/", aliases: ["sattel", "trense", "ausruestung", "westernsattel", "gebiss", "kandare", "reitabzeichen", "tack"] },
      { id: "vitalwerte", name: "Pferde-Vitalwerte (PAT), BCS 1–9 & Heubedarf", url: "/de/gesundheit-werte/", aliases: ["vitalwerte", "pat", "puls", "atmung", "temperatur", "bcs", "henneke", "heubedarf", "futter", "vitals"] },
      { id: "pferde-lexikon", name: `Pferde-Lexikon A–Z (${GLOSSARY.GLOSSARY_TERMS.length} Begriffe)`, url: "/de/pferde-lexikon/", aliases: ["lexikon", "glossar", "fachbegriffe", "woerterbuch", "anfaenger", "glossary"] },
      { id: "reitsport", name: "Reitsport-Disziplinen & passende Rassen (10 Sportarten)", url: "/de/reitsport/", aliases: ["reitsport", "disziplinen", "dressur", "springen", "vielseitigkeit", "distanzreiten", "western", "fahrsport", "working equitation", "disciplines"] },
      { id: "pferdehaltung", name: "Pferdehaltung, Giftpflanzen (18) & Erstbesitzer-Guide", url: "/de/pferdehaltung/", aliases: ["pferdehaltung", "giftpflanzen", "eibe", "jakobskreuzkraut", "bergahorn", "herbstzeitlose", "hufschmied", "impfung", "erstes pferd", "care", "toxic plants"] },
      { id: "pferdeverhalten", name: "Pferdeverhalten, Körpersprache & Schmerzgesicht (HGS)", url: "/de/pferdeverhalten/", aliases: ["verhalten", "koerpersprache", "ohren", "ohrenspiel", "flehmen", "schmerzgesicht", "grimace scale", "hgs", "schweif", "quiz", "behaviour"] },
      { id: "einstieg", name: "Einstieg: Pferdewissen für Anfänger in 8 Schritten", url: "/de/einstieg/", aliases: ["einstieg", "anfaenger", "start", "lernen", "roadmap", "neu bei pferden", "start here"] },
      { id: "rassen-quiz", name: `Pferderassen-Quiz: Erkennst du alle ${N} Rassen?`, url: "/de/rassen-quiz/", aliases: ["quiz", "spiel", "rassen raten", "schattenriss", "wissenstest", "breed quiz"] },
      ...ORIGINS.ORIGIN_PAGES.slice(0, 6).map((o) => ({ id: `origin-${o.iso}`, name: `${o.de.adj} Pferderassen`, url: `/de/herkunft/${o.slugDe}/`, aliases: [o.de.name, o.en.name] })),
    ],
  };
  write("js/i18n-de.js", `window.I18N_DE = ${JSON.stringify(i18nPayload)};\n`);

  // ---------- German OG helpers ----------
  // Site-wide DE OG image
  OG_JOBS.push({
    out: "img/og-image-de.png",
    kind: "site",
    kicker: "",
    title: "Pferderassen-Größenvergleich",
    lines: [[`${N} Rassen maßstabsgetreu`, "fact"], ["Stockmaß in cm & Hands · Fellfarben", "fact"]],
    horses: ["falabella", "shetland-pony", "arabian", "friesian", "shire"].map((id, i) => ({
      ...ogHorse(BY_ID[id], COLORS[i], false),
      name: n(BY_ID[id]),
    })),
  });

  function breedOgDe(b, ref) {
    const out = `img/og/de/rassen/${BREED_SLUG_DE[b.id]}.png`;
    OG_JOBS.push({
      out,
      kind: "breed",
      kicker: "Pferderasse · Größe",
      title: n(b),
      lines: [
        [`Stockmaß  ${fmtDe.height(b)}`, "fact"],
        ...(b.weight ? [[`Gewicht  ${fmtDe.weight(b)}`, "fact"]] : []),
        [`${GROUP_DE[b.group].name} · ${BREED_META_DE[b.id].origin}`, "small"],
      ],
      horses: [
        { ...ogHorse(b, "#a7421d", false), name: n(b) },
        { ...ogHorse(ref, "#8c857a", true), name: n(ref) },
      ],
    });
    return "/" + out;
  }

  function compareOgDe(A, B, deUrl) {
    const out = `img/og${deUrl.replace(/\/$/, "")}.png`;
    OG_JOBS.push({
      out,
      kind: "compare",
      kicker: "",
      title: `${n(A)} vs. ${n(B)}`,
      lines: [["Maßstabsgetreuer Größenvergleich", "fact"], ["Stockmaß & Gewicht", "fact"]],
      horses: [
        { ...ogHorse(A, COLORS[0], false), name: n(A) },
        { ...ogHorse(B, COLORS[1], false), name: n(B) },
      ],
    });
    return "/" + out;
  }

  // ---------- German cards & layout ----------
  function photoTitleDe(p) {
    const lic = p.license === "Public domain" ? "gemeinfrei" : p.license;
    return `Foto: ${p.artist === "Unknown author" ? "Urheber unbekannt" : p.artist}, ${lic}, Wikimedia Commons (zugeschnitten)`;
  }
  function photoCreditDe(p) {
    const licTxt = p.license === "Public domain" ? "gemeinfrei" : p.license;
    const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" rel="license noopener" target="_blank">${esc(licTxt)}</a>` : esc(licTxt);
    const art = p.artist === "Unknown author" ? "Urheber unbekannt" : p.artist;
    return `Foto: <a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(art)}</a>, ${lic}, über Wikimedia Commons`;
  }
  function photoLdDe(b) {
    return (
      b.photo && {
        "@type": "ImageObject",
        contentUrl: SITE + b.photo.src,
        width: b.photo.width,
        height: b.photo.height,
        name: n(b),
        creditText: b.photo.artist,
        creator: { "@type": "Person", name: b.photo.artist },
        license: b.photo.licenseUrl || undefined,
        acquireLicensePage: b.photo.source,
        copyrightNotice: `${b.photo.artist}, ${b.photo.license}`,
      }
    );
  }

  function breedCardDe(b) {
    const img = b.photo
      ? `<img class="bcard-photo" src="${b.photo.thumb}" alt="" title="${esc(photoTitleDe(b.photo))}" loading="lazy" decoding="async" width="80" height="60">`
      : `<img class="bcard-ill" src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy" decoding="async" width="76" height="54">`;
    return `<a class="bcard" href="${breedUrlDe(b)}">${img}<span class="bcard-meta"><span class="bcard-name">${esc(n(b))}</span><span class="bcard-st">${esc(fmtDe.height(b))}</span><span class="bcard-x">${esc([b.weight && fmtDe.weight(b), GROUP_DE[b.group].name].filter(Boolean).join(" · "))}</span></span></a>`;
  }
  const breedGridDe = (list) => `<div class="bgrid">${list.map(breedCardDe).join("")}</div>`;

  function colourGridDe(skipId) {
    return `<div class="colour-grid">${COLOURS.filter((c) => c.id !== skipId).map((c) => {
      const cd = COLOURS_DE[c.id];
      return `<a class="colour-card" href="${deColourUrl(c)}"><img class="coat-thumb" src="/img/colours/web/${c.id}.webp" alt="${esc(cd.name)} Fellfarbe" loading="lazy" decoding="async"><strong>${esc(cd.name)}</strong><span>${esc(cd.text)}</span></a>`;
    }).join("")}</div>`;
  }

  function pageDe(opts) {
    return page({
      ...opts,
      lang: "de",
      siteName: SITE_NAME_DE,
      nav: NAV_DE,
      ogImage: opts.ogImage || "/img/og-image-de.png",
      ogAlt: opts.ogAlt || "Pferderassen vom Falabella bis zum Shire Horse maßstabsgetreu nebeneinander",
    });
  }

  function emitDe(file, deUrl, html, { noindex = false } = {}) {
    registerPage(file, deUrl, html, { noindex });
  }

  // ======================================================================
  // 1. German Home (/de/)
  // ======================================================================
  {
    const url = "/de/";
    const defaultScene = renderSceneSvg(
      ["shetland-pony", "arabian", "friesian", "shire"].map((id, i) => ({
        b: BY_ID[id],
        hCm: BY_ID[id].draw,
        label: `${i + 1}. ${n(BY_ID[id])}`,
        sub: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh`,
        color: COLORS[i],
      })),
      { human: 175, width: 920, height: 420, lang: "de", title: "Shetlandpony, Araber, Friese und Shire Horse maßstabsgetreu neben einem 175 cm großen Menschen" }
    ).replace(/^<figure class="scene">|<\/figure>$/g, "");

    const hero = `<header class="site-header">
    <div class="wrap">
      <div class="horse-lineup" aria-hidden="true">
        <img src="/img/horses/web/shetland-pony.webp" alt="" />
        <img src="/img/horses/web/arabian.webp" alt="" />
        <img src="/img/horses/web/shire.webp" alt="" />
      </div>
      <h1>Pferderassen im Größenvergleich</h1>
      <p class="lede">Stelle bis zu 8 Pferde- und Ponyrassen maßstabsgetreu nebeneinander – neben einem Erwachsenen oder einem Kind. Mit Stockmaß in cm und Hands, Gewicht und Fellfarben.</p>
    </div>
  </header>`;

    const allSorted = [...BREEDS].sort((a, b) => a.draw - b.draw);
    const fullTable = `<div class="table-scroll"><table class="data-table"><thead><tr><th>Rasse</th><th>Kategorie</th><th>Stockmaß (cm &amp; Hands)</th><th>Gewicht</th><th>Herkunft</th></tr></thead><tbody>${allSorted.map((b) =>
      `<tr><td class="breed"><a href="${breedUrlDe(b)}">${esc(n(b))}</a></td><td>${esc(GROUP_DE[b.group].name)}</td><td>${esc(fmtDe.height(b))}</td><td>${esc(fmtDe.weight(b))}</td><td>${esc(BREED_META_DE[b.id].origin)}</td></tr>`
    ).join("")}</tbody></table></div>`;

    const homeFaq = faqBlock([
      ["Wie wird das Stockmaß eines Pferdes gemessen?", "Das Stockmaß wird senkrecht vom ebenen Boden bis zum höchsten Punkt des Widerrists gemessen – dem knöchernen Übergang vom Hals zum Rücken über den Schulterblättern. Da Kopf und Hals beweglich sind, bildet der Widerrist den festen Referenzpunkt. Alle Darstellungen auf dieser Website skalieren die Pferde nach ihrem Widerristmaß."],
      ["Was bedeutet die englische Größenangabe in Hands (hh)?", "Ein Hand entspricht genau 4 Zoll (10,16 cm). Die Ziffer nach dem Punkt zählt ganze Zoll von 0 bis 3 (keine Zehntel): 15.2 hh bedeutet 15 Hands und 2 Zoll = 62 Zoll = 157 cm; 16.0 hh entspricht 64 Zoll = 163 cm."],
      ["Ab wann gilt ein Pferd als Großpferd statt als Pony?", "Im internationalen Turniersport (FEI/FN) liegt die Grenze bei 148 cm Stockmaß ohne Hufeisen (149 cm mit Eisen). Züchterisch gelten robuste Rassen wie Islandpferd, Fjordpferd und Haflinger trotz Maßen unter 148 cm jedoch immer als Pferde, und das winzige Falabella (63–86 cm) zählt als Miniaturpferd."],
      ["Welche sind die größten und kleinsten Pferderassen hier?", `Unter den ${N} Rassen auf dieser Website sind Clydesdale (167–183 cm), Shire Horse (163–178+ cm) und Percheron (bis 185 cm) mit Gewichten bis über 1.000 kg die größten. Die kleinste Rasse ist das argentinische Falabella mit 63–86 cm Stockmaß und 70–80 kg, gefolgt vom American Miniature Horse und dem Shetlandpony (bis 107 cm).`],
      ["Woher stammen die Größen- und Gewichtsangaben?", "Jedes Rasseporträt nennt seine eigenen Quellen. Ein Teil der Werte stammt von Zuchtverbänden, Universitäten und aus Futtermittel-Tabellen. Bei vielen selteneren Rassen stützen wir uns auf Wikipedia in mehreren Sprachen und auf Erhaltungsorganisationen. Wo wir kein verlässliches Gewicht gefunden haben, sagen wir das, statt zu schätzen."],
    ], "Häufige Fragen zur Pferdegröße");

    const body = `<section class="panel" aria-label="Ausgewählte Rassen und Einstellungen">
  <div class="add-row">
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.13l4.24 4.23-1.42 1.42-4.23-4.24A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"/></svg>
      <input id="quick-search" type="search" role="combobox" placeholder="Pferderasse hinzufügen… (z. B. Haflinger, Hannoveraner, Isländer)" aria-label="Pferderasse hinzufügen" autocomplete="off" aria-autocomplete="list" aria-controls="quick-results" aria-expanded="false" />
      <ul id="quick-results" class="quick-results" role="listbox" hidden></ul>
    </div>
    <div class="presets" id="presets" aria-label="Beispielvergleiche"></div>
  </div>
  <ul id="chips" class="chips" aria-label="Ausgewählte Rassen"></ul>
  <div class="controls">
    <div class="control">
      <span class="control-label">Einheiten</span>
      <div class="seg" id="units" role="group" aria-label="Einheiten">
        <button type="button" data-v="metric" aria-pressed="true">cm · hh · kg</button>
        <button type="button" data-v="imperial" aria-pressed="false">hh · in · lb</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Darstellung</span>
      <div class="seg" id="size-mode" role="group" aria-label="Größenwert im Bereich">
        <button type="button" data-v="min" aria-pressed="false">Min.</button>
        <button type="button" data-v="avg" aria-pressed="true">Typisch</button>
        <button type="button" data-v="max" aria-pressed="false">Max.</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Mensch zum Vergleich</span>
      <div class="human-ctl">
        <label class="switch"><input type="checkbox" id="human-on" checked aria-label="Mensch als Maßstab einblenden" /><span></span></label>
        <input type="range" id="human-h" min="90" max="210" step="1" value="175" aria-label="Körpergröße Mensch" />
        <output id="human-h-out">175 cm</output>
      </div>
      <div class="human-presets" id="human-presets" aria-label="Körpergrößen-Vorlagen">
        <button type="button" data-h="175" aria-pressed="true">Erwachsener (175 cm)</button>
        <button type="button" data-h="130" aria-pressed="false">Kind (130 cm)</button>
        <button type="button" data-h="190" aria-pressed="false">Groß (190 cm)</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Widerrist &amp; Spanne</span>
      <label class="switch"><input type="checkbox" id="ranges-on" aria-label="Widerristlinie und Größenspanne anzeigen" /><span></span></label>
    </div>
  </div>
</section>

<section class="stage-card" aria-label="Größenvergleich">
  <div class="stage-actions">
    <span class="stage-kicker">Klicke auf einen Rassenamen, um das Rasseporträt zu öffnen</span>
    <button type="button" id="dl-png" class="btn-ghost">⤓ Grafik speichern (PNG)</button>
  </div>
  <div id="stage" class="stage">${defaultScene}</div>
  <p class="stage-note">Alle Pferde sind maßstabsgetreu nach ihrem Stockmaß am Widerrist skaliert. Hals und Kopf ragen – wie beim echten Pferd – über diese Linie hinaus.</p>
</section>

<section id="insight" class="insight" aria-live="polite"></section>

<section class="data-grid" aria-label="Größen- und Gewichtsspannen">
  <div class="card"><h2>Stockmaß (Widerristhöhe)</h2><div id="height-bars" class="bars"></div></div>
  <div class="card"><h2>Gewicht ausgewachsen</h2><div id="weight-bars" class="bars"></div></div>
</section>

<section class="card">
  <div class="card-head"><h2>Ausgewählte Rassen im Direktvergleich</h2><a class="btn-ghost" href="/de/rassen/">Alle ${N} Rasseporträts →</a></div>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Rasse</th><th>Kategorie</th><th>Stockmaß</th><th>Gewicht</th><th>Herkunft</th></tr></thead><tbody id="selected-tbody"></tbody></table></div>
</section>

<section class="card">
  <div class="start-banner">
    <div>
      <h2>Neu in der Pferdewelt? Starte mit dem 8-Schritte-Leitfaden</h2>
      <p class="small muted" style="margin:0;">Stockmaß &amp; Hands, 32 Körperteile, Körpersprache, Gangarten, Fellfarben, Sattelzeug, PAT-Werte und Giftpflanzen Schritt für Schritt – mit abhakbarer Checkliste.</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <a class="btn-primary" href="/de/einstieg/">Hier starten (8 Schritte) →</a>
      <a class="btn-ghost" href="/de/rassen-quiz/">Rassen-Quiz (${N}) →</a>
    </div>
  </div>
  <div class="card-head"><h2>Die interaktive Pferde-Enzyklopädie entdecken</h2><a class="btn-ghost" href="/de/ratgeber/">Alle Ratgeber &amp; Rankings →</a></div>
  <div class="hub-grid">
    ${START_HERE.HOME_SHOWCASE.map((h) => `<a class="hub-card" href="${h.urlDe}"><span class="hub-tag">${esc(h.tagDe)}</span><strong>${esc(h.de.title)}</strong><span class="muted">${esc(h.de.desc)}</span></a>`).join("")}
  </div>
</section>

<section class="card">
  <div class="card-head"><h2>Rassebibliothek (${N} Rassen + 1 Wildpferd)</h2><span class="muted small">Klick zum Hinzufügen/Entfernen, oder <em>i</em> für das vollständige Rasseporträt</span></div>
  <div class="lib-filters">
    <input type="search" id="lib-search" placeholder="Nach Rasse, Zweitname oder Herkunft filtern…" aria-label="Rassen filtern" autocomplete="off" />
    <select id="lib-group" aria-label="Nach Kategorie filtern">
      <option value="">Alle Kategorien</option>
      ${GROUP_ORDER.map((g) => `<option value="${esc(g)}">${esc(GROUP_DE[g].name)} (${BREEDS.filter((b) => b.group === g).length})</option>`).join("")}
      <option value="Wild horse">Wildpferd (${WILD_HORSES.length})</option>
    </select>
  </div>
  <div id="lib-list" class="lib-list"></div>
</section>

<section class="card">
  <h2>Alle ${N} Pferderassen: Stockmaß und Gewicht</h2>
  <p class="muted small" style="margin:0 0 10px;">Sortiert vom kleinsten typischen Stockmaß bis zum größten.</p>
  ${fullTable}
</section>

<section>
  <h2 class="sec-h">Fellfarben der Pferde</h2>
  <p class="lede" style="margin-bottom:14px;">Dasselbe Referenzpferd in ${COLOURS.length} Fellfarben gezeichnet – vom Braunen, Fuchs und Rappen bis zum Falben und Tigerschecken.</p>
  ${colourGridDe()}
</section>

${homeFaq.html}`;

    emitDe(
      "de/index.html",
      url,
      pageDe({
        url,
        current: "/de/",
        title: `Pferderassen-Größenvergleich: ${N} Rassen maßstabsgetreu | Pferderassen-Atlas`,
        description: `Vergleiche ${N} Pferde- und Ponyrassen maßstabsgetreu nebeneinander neben einem Erwachsenen oder Kind. Mit Stockmaß in cm und Hands, Gewicht und Fellfarben.`,
        hero,
        body,
        ld: [homeFaq.ld],
        scripts: ["/js/breeds.js", "/js/i18n-de.js", "/js/horse-images.js", "/js/app.js"],
      })
    );
  }

  // ======================================================================
  // 2. German Breeds Directory (/de/rassen/)
  // ======================================================================
  {
    const url = "/de/rassen/";
    const cr = crumbs([["/de/", "Start"], [url, "Rassen"]]);
    const lineupIds = ["clydesdale", "hanoverian", "friesian", "arabian", "icelandic", "falabella"];
    const lineupScene = renderSceneSvg(
      lineupIds.map((id, i) => ({
        b: BY_ID[id],
        hCm: BY_ID[id].draw,
        label: n(BY_ID[id]),
        sub: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh`,
        color: COLORS[i],
      })),
      { human: 175, lang: "de", title: "Sechs Pferderassen vom größten Kaltblut bis zum Falabella maßstabsgetreu neben einem 175 cm großen Menschen" }
    );
    const letters = [...new Set(byNameDe.map((b) => n(b)[0].toUpperCase()))];

    const body = `${cr.html}
<header class="page-head">
  <h1>Alle ${N} Pferderassen nach Größe</h1>
  <p class="lede">Jede Pferde- und Ponyrasse auf dieser Website mit Stockmaß am Widerrist, Gewicht, Foto und ausführlichem Rasseporträt.</p>
</header>
<section class="card">
  ${lineupScene}
  <p class="scene-note">Querschnitt vom großen Kaltblut bis zum Miniaturpferd Falabella, maßstabsgetreu neben einem 175 cm großen Erwachsenen.</p>
  <div class="cta-row"><a class="btn" href="/de/#b=${lineupIds.join(",")}">Diese Auswahl im Vergleichstool öffnen →</a></div>
</section>
<section class="card">
  <h2>Nach Kategorie</h2>
  <div class="pill-row">${GROUP_ORDER.map((g) => `<a class="pill-link" href="#group-${GROUP_DE[g].slug}">${esc(GROUP_DE[g].name)} <span>${BREEDS.filter((b) => b.group === g).length}</span></a>`).join("")}</div>
  <h2>Nach Fellfarbe</h2>
  <div class="pill-row">${COLOURS.map((c) => `<a class="pill-link" href="${deColourUrl(c)}">${esc(COLOURS_DE[c.id].name)}</a>`).join("")}</div>
</section>
${GROUP_ORDER.map((g) => {
  const gd = GROUP_DE[g];
  const bs = [...BREEDS].filter((b) => b.group === g).sort((a, b) => b.draw - a.draw);
  return `<section id="group-${gd.slug}" class="az-sec">
  <h2 class="sec-h">${esc(gd.name)} (${bs.length})</h2>
  <p class="muted" style="margin:-6px 0 12px;max-width:74ch;">${esc(gd.blurb)}</p>
  ${breedGridDe(bs)}
</section>`;
}).join("\n")}
<h2 class="sec-h">Alle Rassen A–Z</h2>
<nav class="az" aria-label="Zum Anfangsbuchstaben springen">${letters.map((l) => `<a href="#az-${l}">${l}</a>`).join("")}</nav>
${letters.map((l) => `<section id="az-${l}" class="az-sec"><h3 class="sec-h" style="font-size:18px;margin:18px 0 8px;">${l}</h3>${breedGridDe(byNameDe.filter((b) => n(b)[0].toUpperCase() === l))}</section>`).join("\n")}`;

    emitDe(
      "de/rassen/index.html",
      url,
      pageDe({
        url,
        current: url,
        title: `Alle ${N} Pferderassen nach Größe: Stockmaß & Gewicht A–Z | Pferderassen-Atlas`,
        description: `Alle ${N} Pferde- und Ponyrassen A–Z und nach Kategorie: Stockmaß in cm und Hands, Gewicht, Fotos und maßstabsgetreue Größenvergleiche.`,
        body,
        ld: [
          cr.ld,
          {
            "@type": "ItemList",
            itemListElement: byHeightDesc.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + breedUrlDe(b), name: n(b) })),
          },
        ],
      })
    );
  }

  // ======================================================================
  // 3. German Dedicated Breed Pages (/de/rassen/<slug>/)
  // ======================================================================
  for (const b of BREEDS) {
    const url = breedUrlDe(b);
    const ref = refHorseFor(b);
    const meta = BREED_META_DE[b.id];
    const gd = GROUP_DE[b.group];
    const mdFile = path.join(ROOT, "content/de/breeds", `${b.id}.md`);
    if (!fs.existsSync(mdFile)) throw new Error(`Missing German breed guide: content/de/breeds/${b.id}.md`);
    const handWritten = rewriteLinksDe(markdown(fs.readFileSync(mdFile, "utf8")));

    const cr = crumbs([
      ["/de/", "Start"],
      ["/de/rassen/", "Rassen"],
      [`/de/rassen/#group-${gd.slug}`, gd.name],
      [url, n(b)],
    ]);

    const og = breedOgDe(b, ref);
    const sceneHtml = renderSceneSvg(
      [
        { b, hCm: b.draw, label: n(b), sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh${wTag(b)}`, color: "#a7421d" },
        { b: ref, hCm: ref.draw, label: `${n(ref)} (Vergleich)`, sub: `${ref.draw} cm · ${fmt.hands(ref.draw)} hh`, color: "#8c857a" },
      ],
      { human: 175, lang: "de", title: `${n(b)} maßstabsgetreu neben einem 175 cm großen Menschen und ${name.einem(ref)}` }
    );

    const hp = horseOrPonyDe(b);
    const hRank = byHeightDesc.indexOf(b) + 1;
    const wRank = byWeightDesc.indexOf(b) + 1;
    const tallerThan = BREEDS.filter((x) => x !== b && x.draw < b.draw).length;
    const heavierThan = BREEDS.filter((x) => x !== b && x.weight && b.weight && x.wAvg < b.wAvg).length;

    const introParts = [
      `${cap(name.der(b))} ist ein ${lcFirst(meta.build)} ${meta.aus} und zählt auf dieser Website zu ${gd.dat}.`,
      `Ausgewachsene Pferde erreichen ein Stockmaß von ${fmtDe.height(b)} am Widerrist${b.weight ? ` und wiegen typischerweise ${fmtDe.weight(b)}` : ""}.`,
      hRank === 1
        ? `Nach dem typischen Stockmaß (${b.draw} cm) ist ${pron(b)} damit die größte der ${N} Rassen auf dieser Website.`
        : hRank === N
          ? `Nach dem typischen Stockmaß (${b.draw} cm) ist ${pron(b)} damit die kleinste der ${N} Rassen auf dieser Website.`
          : `Unter den ${N} hier porträtierten Rassen ist ${pron(b)} damit größer als ${Math.round((tallerThan / (N - 1)) * 100)} %${wRank === 1 ? " und nach Durchschnittsgewicht die schwerste von allen" : b.weight ? ` und schwerer als ${Math.round((heavierThan / (byWeightDesc.length - 1)) * 100)} % der Rassen mit belegtem Gewicht (Platz ${wRank})` : ""}.`,
    ];

    const shape = shapeOf(b);
    const pollCm = Math.round(shape.maxY * b.draw);
    const mult = round(b.wAvg / 75, 1);
    const humanParts = [
      `Neben einem 175 cm großen Erwachsenen erreicht ${name.ein(b)} mit einem typischen Stockmaß von ${b.draw} cm (${fmt.hands(b.draw)} Hands) rund ${Math.round((b.draw / 175) * 100)} % der Körpergröße des Menschen – der Widerrist liegt damit ${bodyLandmarkDe(b.draw, 175)}.`,
      `Da Hals, Genick und Ohren beim stehenden Pferd deutlich über die Schulter hinausragen, liegt der höchste Punkt des Kopfes bei rund ${pollCm} cm, wodurch das Pferd in natura spürbar größer wirkt als der reine Widerristwert.`,
      `Neben einem 130 cm großen Kind liegt der Widerrist ${bodyLandmarkDe(b.draw, 130)}.`,
      !b.weight ? "" : `Beim Gewicht bringt ${name.ein(b)} (im Schnitt rund ${Math.round(b.wAvg).toLocaleString("de-DE")} kg) ${mult < 1.3 ? "etwa genauso viel" : `rund das ${numDe(mult)}-Fache`} eines 75 kg schweren Menschen auf die Waage.`,
    ];

    const directColours = COLOURS.filter((c) => breedsIn(c, [b]).length);
    const matchedColours = COLOURS.filter((c) => breedsIn(c, [b]).length || mayAlso(c, [b]).length);
    const colourCardsMini = (directColours.length ? directColours : matchedColours).length
      ? `<div class="colour-mini-list">${(directColours.length ? directColours : matchedColours)
          .map((c) => `<a class="colour-mini" href="${deColourUrl(c)}"><img src="/img/colours/web/${c.id}.webp" alt="" loading="lazy"><span>${esc(COLOURS_DE[c.id].name)}</span></a>`)
          .join("")}</div>`
      : "";

    const bPairs = PAIRS_BY_BREED[b.id] || [];
    const similar = nearest(b, 6);
    const sameGroup = BREEDS.filter((x) => x.group === b.group && x !== b).sort((x, y) => distance(b, x) - distance(b, y));

    const pIso = ORIGINS.primaryCountryOf(b);
    const origPg = pIso && ORIGINS.ORIGIN_PAGE_BY_ISO[pIso];
    const originValDe = origPg
      ? `<a href="/de/herkunft/${origPg.slugDe}/">${esc(meta.origin)}</a>`
      : `<a href="/de/herkunft/">${esc(meta.origin)}</a>`;
    const facts = [
      ["Stockmaß (cm)", `${esc(fmtDe.heightCmOnly(b))}<span class="fact-sub">Typisch gezeichnet: ${b.draw} cm</span>`],
      ["Maß in Hands", `${esc(fmt.heightHands(b))}<span class="fact-sub">${esc(fmt.heightImperial(b))}</span>`],
      ["Gewicht", `${esc(fmtDe.weight(b))}${b.weight ? `<span class="fact-sub">${fmt.weightLb(b, "de-DE")}</span>` : ""}`],
      ["Kategorie", `<a href="/de/rassen/#group-${gd.slug}">${esc(gd.name)}</a>`],
      ["Einstufung", esc(hp.short)],
      ["Herkunft", originValDe],
      ["Größen-Rang", `${hRank}. von ${N}<span class="fact-sub">nach Stockmaß</span>`],
    ];

    const specsTable = `<div class="table-scroll"><table class="data-table"><thead><tr><th>Maß</th><th>${esc(n(b))}</th><th>Hinweise</th></tr></thead><tbody>
      <tr><td>Stockmaß in Zentimetern</td><td><strong>${esc(fmtDe.heightCmOnly(b))}</strong></td><td>${esc(meta.heightNote || "Typischer Bereich ausgewachsener Pferde am Widerrist")}</td></tr>
      <tr><td>Größe in Hands (hh)</td><td><strong>${esc(fmt.heightHands(b))}</strong></td><td>1 Hand = 4 Zoll (10,16 cm); Skizze gezeichnet bei ${b.draw} cm (${fmt.hands(b.draw)} hh)</td></tr>
      <tr><td>Gewicht ausgewachsen</td><td><strong>${esc(fmtDe.weight(b))}</strong></td><td>${esc(meta.weightNote || (b.weight ? "Typisches Gewicht ausgewachsener Tiere" : "Ohne verlässliche Quelle nennen wir keinen Wert"))}</td></tr>
      <tr><td>Herkunft</td><td>${esc(meta.origin)}</td><td>Kategorie: ${esc(gd.name)}</td></tr>
    </tbody></table></div>`;

    const faq = faqBlock([
      [`Wie groß wird ${name.ein(b)} (Stockmaß)?`, `Ausgewachsen erreicht ${name.ein(b)} ein Stockmaß von ${fmtDe.height(b)} am Widerrist.${meta.heightNote ? ` ${meta.heightNote}` : ""} In unserer Maßstabsgrafik ist die Rasse mit repräsentativen ${b.draw} cm (${fmt.hands(b.draw)} Hands) dargestellt.`],
      [`Wie schwer wird ${name.ein(b)}?`, !b.weight ? `Für ${name.den(b)} haben wir keine Gewichtsangabe gefunden, die sich auf eine verlässliche Quelle zurückführen lässt. Deshalb nennen wir keine. Das Stockmaß beträgt ${fmtDe.height(b)}.` : `Das typische Gewicht ausgewachsener Tiere liegt bei ${fmtDe.weight(b)}.${meta.weightNote ? ` ${meta.weightNote}` : ""} Das entspricht rund dem ${numDe(mult)}-Fachen eines 75 kg schweren Menschen.`],
      [`Zählt ${name.der(b)} als Pferd oder als Pony?`, hp.detail],
      [`Welche Fellfarben gibt es bei ${name.dem(b)}?`, `${meta.colours}.`],
      [`Woher stammt ${name.der(b)}?`, `${cap(name.der(b))} stammt ${meta.aus} und wird heute vor allem für ${meta.uses} eingesetzt.`],
    ], `${n(b)}: häufige Fragen`);

    const photoHtml = b.photo
      ? `<figure class="breed-photo">
      <img src="${b.photo.src}" width="${b.photo.width}" height="${b.photo.height}" alt="${esc(`${n(b)} — ${meta.build}`)}" loading="eager" decoding="async">
      <figcaption>${photoCreditDe(b.photo)}</figcaption>
    </figure>`
      : "";

    const allDeAliases = [...aliasesDe(b), ...(n(b) !== b.name ? [`engl. ${b.name}`] : [])];

    const body = `${cr.html}
<header class="page-head">
  <h1>${esc(n(b))}: Stockmaß &amp; Größe im Vergleich zum Menschen</h1>
  <p class="lede">${esc(n(b))}: ${esc(lcFirst(meta.build))} ${esc(meta.aus)}.${allDeAliases.length ? ` Auch bekannt als ${esc(listDe(allDeAliases))}.` : ""} Stockmaß in cm und Hands, Gewicht, Fellfarben und Geschichte – maßstabsgetreu gezeichnet.</p>
</header>

<section class="card">
  ${sceneHtml}
  <p class="scene-note">Maßstabsgetreu bei typischen ${b.draw} cm (${fmt.hands(b.draw)} Hands) am Widerrist, neben einem 175 cm großen Menschen und ${name.einem(ref)} (${ref.draw} cm) als Referenz.</p>
  <div class="cta-row">
    <a class="btn" href="/de/#b=${b.id},${ref.id}">${esc(n(b))} mit anderen Rassen vergleichen →</a>
    <a class="btn-ghost" href="${og}" download>Grafik herunterladen (PNG)</a>
  </div>
</section>

<section class="facts">${facts.map(([k, v]) => `<div class="fact"><span class="fact-k">${esc(k)}</span><span class="fact-v">${v}</span></div>`).join("")}</section>

${(() => {
  const c = CONSERVATION.CONSERVATION_BY_ID[b.id];
  if (!c) return "";
  const t = CONSERVATION.CONSERVATION_TIERS.find((x) => x.id === c.tier);
  return `<aside class="cons-banner" style="border-left-color:${t.color};">
  <div><span class="anat-badge" style="background:${t.color};">${esc(t.de)}</span> <strong>${esc(c.authority)}</strong></div>
  <p>${esc(c.de)} <a href="/de/bedrohte-rassen/">Alle ${CONSERVATION.CONSERVATION_LIST.length} bedrohten Rassen auf der Watchlist →</a></p>
</aside>`;
})()}

<nav class="page-toc" aria-label="Auf dieser Seite">
  <a href="#groesse">Stockmaß &amp; Daten</a>
  <a href="#mensch">vs. Mensch</a>
  <a href="#fellfarben">Fellfarben</a>
  <a href="#portraet">Porträt &amp; Geschichte</a>
  <a href="#quellen">Quellen</a>
  <a href="#aehnliche">Ähnliche Rassen</a>
  <a href="#faq">FAQ</a>
</nav>

<div class="cols">
<article class="prose">
  ${photoHtml}
  <h2 id="groesse">Wie groß ist ${esc(name.ein(b))}?</h2>
  <p>${esc(introParts.join(" "))}</p>
  ${specsTable}
  ${bPairs.length ? `<p class="inline-links">Direktvergleiche: ${bPairs.slice(0, 4).map((p) => `<a href="${deCompareUrl(p)}">${esc(n(p.a))} vs. ${esc(n(p.b))}</a>`).join(" · ")}</p>` : ""}

  <h2 id="mensch">${esc(n(b))} im Vergleich zum Menschen</h2>
  <p>${esc(humanParts.filter(Boolean).join(" "))}</p>
  <p class="inline-links">Ratgeber: <a href="/de/ratgeber/unterschied-pferd-und-pony/">Unterschied Pferd &amp; Pony (148-cm-Regel)</a> · <a href="/de/ratgeber/stockmass-hand-in-cm-tabelle/">Hands in cm umrechnen</a></p>

  <h2 id="fellfarben">Fellfarben bei ${esc(name.dem(b))}</h2>
  <p>${esc(meta.colours)}. ${directColours.length ? "In diesen Farbporträts siehst du die Merkmale im Detail:" : matchedColours.length ? "Da in dieser Rasse fast alle Farben vorkommen, sind unter anderem folgende Fellfarben möglich:" : ""}</p>
  ${colourCardsMini}
  <p class="inline-links"><a href="/de/fellfarben/">Alle ${COLOURS.length} Pferde-Fellfarben im direkten Bildvergleich →</a></p>

  <h2 id="portraet">Über ${esc(name.den(b))}</h2>
  ${handWritten}

  <h2 id="quellen">Quellen</h2>
  <ul class="src-note">${b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join("")}</ul>

  ${shareChartCard(og, `${n(b)} Größenvergleich maßstabsgetreu neben ${name.einem(ref)}`, "de")}
</article>

<aside class="side">
  <div class="card">
    <h2>${esc(n(b))} auf einen Blick</h2>
    <ul class="trait-list">
      <li><span class="tr-k">Kategorie</span><span class="tr-v">${esc(gd.name)}</span></li>
      <li><span class="tr-k">Einstufung</span><span class="tr-v">${esc(hp.short)}</span></li>
      <li><span class="tr-k">Typ</span><span class="tr-v">${esc(meta.build)}</span></li>
      <li><span class="tr-k">Stockmaß</span><span class="tr-v">${esc(fmtDe.heightCmOnly(b))} (${fmt.hands(b.draw)} hh)</span></li>
      <li><span class="tr-k">Gewicht</span><span class="tr-v">${esc(fmtDe.weight(b))}</span></li>
      <li><span class="tr-k">Behang</span><span class="tr-v">${esc(meta.feathering)}</span></li>
      <li><span class="tr-k">Einsatz</span><span class="tr-v">${esc(meta.uses)}</span></li>
    </ul>
  </div>

  ${bPairs.length ? `<div class="card">
    <h2>${esc(n(b))}-Vergleiche</h2>
    <ul class="link-list">
      ${bPairs.slice(0, 7).map((p) => `<li><a href="${deCompareUrl(p)}">${esc(n(p.a))} vs. ${esc(n(p.b))}</a></li>`).join("")}
    </ul>
    <p><a href="/de/vergleich/">Alle Rassevergleiche →</a></p>
  </div>` : ""}

  <div class="card">
    <h2>Weitere ${esc(gd.name)}</h2>
    <ul class="link-list">
      ${sameGroup.slice(0, 12).map((x) => `<li><a href="${breedUrlDe(x)}">${esc(n(x))}</a><span class="meta">${esc(fmtDe.heightCmOnly(x))}</span></li>`).join("")}
    </ul>
    <p><a href="/de/rassen/#group-${gd.slug}">Alle ${esc(gd.name)} →</a></p>
  </div>
</aside>
</div>

<section id="aehnliche">
  <h2 class="sec-h">Ähnlich große Pferderassen</h2>
  ${breedGridDe(similar)}
  <p><a href="/de/#b=${[b.id, ...similar.map((x) => x.id)].join(",")}">Alle ${similar.length + 1} Rassen nebeneinander im Vergleichstool ansehen →</a></p>
</section>

<div id="faq">${faq.html}</div>

<aside class="disclaimer" role="note">Stockmaße und Gewichte sind Zuchtbuch- oder typische Richtwerte für ausgewachsene Pferde; einzelne Tiere sowie Sport- und Arbeitslinien können abweichen. <a href="/de/impressum/">Impressum &amp; Haftungshinweis</a>.</aside>`;

    emitDe(
      `de/rassen/${BREED_SLUG_DE[b.id]}/index.html`,
      url,
      pageDe({
        url,
        current: "/de/rassen/",
        title: `${n(b)} Größe, Stockmaß & Gewicht: Vergleich zum Menschen | Pferderassen-Atlas`,
        description: fitDesc([
          `Wie groß ist ${name.ein(b)}? ${fmtDe.height(b)}${b.weight ? `, ${fmtDe.weight(b)}` : ""}. Maßstabsgetreu neben einem Menschen mit Farben, Geschichte und Quellen.`,
          `Wie groß ist ${name.ein(b)}? ${fmtDe.height(b)}${b.weight ? `, ${fmtDe.weight(b)}` : ""}. Maßstabsgetreu mit Fellfarben, Geschichte und Quellen.`,
          `${n(b)}: ${fmtDe.height(b)}${b.weight ? `, ${fmtDe.weight(b)}` : ""}. Maßstabsgetreu neben einem Menschen mit Fellfarben und Quellen.`,
        ]),
        body,
        ld: [cr.ld, faq.ld, photoLdDe(b)].filter(Boolean),
        ogImage: og,
        ogAlt: `${n(b)} maßstabsgetreu neben ${name.einem(ref)}`,
      })
    );
  }

  // ======================================================================
  // 4. German Head-to-Head Comparisons (/de/vergleich/ & /de/vergleich/<a-vs-b>/)
  // ======================================================================
  for (const p of PAIRS) {
    const { a: A, b: B, curated } = p;
    const url = deCompareUrl(p);
    const cr = crumbs([["/de/", "Start"], ["/de/vergleich/", "Vergleiche"], [url, `${n(A)} vs. ${n(B)}`]]);
    const og = curated ? compareOgDe(A, B, url) : "/img/og-image-de.png";

    const [tall, short] = A.draw >= B.draw ? [A, B] : [B, A];
    const diffCm = Math.abs(A.draw - B.draw);
    const [heavy, light] = A.wAvg >= B.wAvg ? [A, B] : [B, A];
    const bothW = A.weight && B.weight;
    const wRatio = heavy.wAvg / light.wAvg;

    const sentences = [];
    if (diffCm <= 2) {
      sentences.push(`${cap(name.der(A))} und ${name.der(B)} liegen im typischen Stockmaß nahezu gleichauf: ${n(A)} wird hier bei ${A.draw} cm (${fmt.hands(A.draw)} hh) dargestellt, ${n(B)} bei ${B.draw} cm (${fmt.hands(B.draw)} hh).`);
    } else {
      sentences.push(`${cap(name.der(tall))} ist die größere Rasse am Widerrist: Mit typischen ${tall.draw} cm (${fmt.hands(tall.draw)} hh) überragt ${pron(tall)} ${name.den(short)} (${short.draw} cm / ${fmt.hands(short.draw)} hh) um rund ${diffCm} cm${tall.draw / short.draw >= 1.25 ? ` – also etwa das ${numDe(round(tall.draw / short.draw, 1))}-Fache der Widerristhöhe` : ""}.`);
    }
    if (!bothW) {
      sentences.push(`Für ${listDe([A, B].filter((x) => !x.weight).map((x) => name.den(x)))} liegt uns kein verlässliches Gewicht vor, deshalb vergleichen wir hier nur die Größe.`);
    } else if (wRatio < 1.08) {
      sentences.push(`Auch beim Körpergewicht liegen beide dicht beieinander (${n(A)}: ${fmtDe.weight(A)}, ${n(B)}: ${fmtDe.weight(B)}).`);
    } else {
      sentences.push(`Beim Gewicht ist ${name.der(heavy)} ${wRatio >= 1.95 ? `rund ${numDe(round(wRatio, 1))}-mal so schwer` : `rund ${Math.round((wRatio - 1) * 100)} % schwerer`}: ${fmtDe.weight(heavy)} gegenüber ${fmtDe.weight(light)} bei ${name.dem(light)}.`);
    }
    if (A.group === B.group) {
      sentences.push(`Beide Rassen gehören zu ${GROUP_DE[A.group].dat} (${n(A)}: ${BREED_META_DE[A.id].origin}; ${n(B)}: ${BREED_META_DE[B.id].origin}).`);
    } else {
      sentences.push(`${cap(name.der(A))} zählt zu ${GROUP_DE[A.group].dat} (${BREED_META_DE[A.id].origin}), während ${name.der(B)} zu ${GROUP_DE[B.group].dat} (${BREED_META_DE[B.id].origin}) gehört.`);
    }

    const pairKey = [A.id, B.id].sort().join("|");
    const extraNote = PAIR_NOTES[pairKey] ? PAIR_NOTES[pairKey].de : "";

    const sceneHtml = renderSceneSvg(
      [
        { b: A, hCm: A.draw, label: n(A), sub: `${A.draw} cm · ${fmt.hands(A.draw)} hh${wTag(A)}`, color: COLORS[0] },
        { b: B, hCm: B.draw, label: n(B), sub: `${B.draw} cm · ${fmt.hands(B.draw)} hh${wTag(B)}`, color: COLORS[1] },
      ],
      { human: 175, lang: "de", title: `${n(A)} und ${n(B)} maßstabsgetreu neben einem 175 cm großen Menschen` }
    );

    const photosHtml =
      A.photo && B.photo
        ? `<div class="cmp-photos">
        ${[A, B].map((x) => `<figure><a href="${breedUrlDe(x)}"><img src="${x.photo.src}" width="${x.photo.width}" height="${x.photo.height}" alt="${esc(n(x))}" loading="lazy" decoding="async"></a><span class="cmp-name"><a href="${breedUrlDe(x)}">${esc(n(x))}</a></span><figcaption>${photoCreditDe(x.photo)}</figcaption></figure>`).join("")}
      </div>`
        : "";

    const row = (k, va, vb) => `<tr><td>${k}</td><td>${va}</td><td>${vb}</td></tr>`;
    const table = `<div class="table-scroll"><table class="data-table cmp-table"><thead><tr><th>Merkmal</th><th><a href="${breedUrlDe(A)}">${esc(n(A))}</a></th><th><a href="${breedUrlDe(B)}">${esc(n(B))}</a></th></tr></thead><tbody>
      ${row("Stockmaß (cm)", esc(fmtDe.heightCmOnly(A)), esc(fmtDe.heightCmOnly(B)))}
      ${row("Größe in Hands", esc(fmt.heightHands(A)), esc(fmt.heightHands(B)))}
      ${row("Typischer Richtwert", `${A.draw} cm (${fmt.hands(A.draw)} hh)`, `${B.draw} cm (${fmt.hands(B.draw)} hh)`)}
      ${row("Gewicht", esc(fmtDe.weight(A)), esc(fmtDe.weight(B)))}
      ${row("Kategorie", esc(GROUP_DE[A.group].name), esc(GROUP_DE[B.group].name))}
      ${row("Einstufung", esc(horseOrPonyDe(A).short), esc(horseOrPonyDe(B).short))}
      ${row("Herkunft", esc(BREED_META_DE[A.id].origin), esc(BREED_META_DE[B.id].origin))}
      ${row("Fellfarben", esc(BREED_META_DE[A.id].colours), esc(BREED_META_DE[B.id].colours))}
      ${row("Behang", esc(BREED_META_DE[A.id].feathering), esc(BREED_META_DE[B.id].feathering))}
      ${row("Einsatz", esc(BREED_META_DE[A.id].uses), esc(BREED_META_DE[B.id].uses))}
    </tbody></table></div>`;

    const faq = faqBlock([
      [`Welche Rasse ist größer: ${n(A)} oder ${n(B)}?`, sentences[0]],
      ...(!bothW ? [] : [[`Wie unterscheiden sich ${n(A)} und ${n(B)} beim Gewicht?`, `${cap(name.ein(A))} wiegt ausgewachsen ${fmtDe.weight(A)}, während ${name.ein(B)} ${fmtDe.weight(B)} auf die Waage bringt.`]]),
    ], `${n(A)} vs. ${n(B)}: kurze Antworten`);

    const moreFor = (x) => (PAIRS_BY_BREED[x.id] || []).filter((q) => q !== p).slice(0, 6);
    const moreCard = (x) =>
      moreFor(x).length
        ? `<div class="card"><h2>Weitere Vergleiche mit ${esc(name.dem(x))}</h2><ul class="link-list">${moreFor(x).map((q) => `<li><a href="${deCompareUrl(q)}">${esc(n(x))} vs. ${esc(n(other(q, x)))}</a></li>`).join("")}</ul></div>`
        : "";

    const body = `${cr.html}
<header class="page-head">
  <h1>${esc(n(A))} vs. ${esc(n(B))}: Größenvergleich</h1>
  <p class="lede">${esc(n(tall))} oder ${esc(n(short))}? Stockmaß am Widerrist, Gewicht, Fellfarben und beide Rassen maßstabsgetreu neben einem 175 cm großen Menschen.</p>
</header>
<section class="card">
  ${sceneHtml}
  <p class="scene-note">Beide Rassen im selben Maßstab bei typischem Stockmaß neben einem 175 cm großen Erwachsenen.</p>
  <div class="cta-row">
    <a class="btn" href="/de/#b=${A.id},${B.id}">Im interaktiven Vergleichstool öffnen →</a>
    ${curated ? `<a class="btn-ghost" href="${og}" download>Grafik herunterladen (PNG)</a>` : ""}
  </div>
</section>
<div class="cols">
  <article class="prose">
    ${photosHtml}
    <h2>Größe und Körperbau im Vergleich</h2>
    ${sentences.map((s) => `<p>${esc(s)}</p>`).join("")}
    ${extraNote ? `<aside class="note"><strong>Woran man sie unterscheidet:</strong> ${esc(extraNote)}</aside>` : ""}
    <h2>Alle Daten nebeneinander</h2>
    ${table}
    ${curated ? shareChartCard(og, `${n(A)} vs. ${n(B)} Größenvergleich maßstabsgetreu`, "de") : ""}
  </article>
  <aside class="side">
    <div class="card"><h2>Rasseporträts</h2>${breedCardDe(A)}${breedCardDe(B)}</div>
    ${moreCard(A)}${moreCard(B)}
  </aside>
</div>
${faq.html}`;

    emitDe(
      `de/vergleich/${BREED_SLUG_DE[A.id]}-vs-${BREED_SLUG_DE[B.id]}/index.html`,
      url,
      pageDe({
        url,
        current: "/de/vergleich/",
        title: `${n(A)} vs. ${n(B)}: Welche Rasse ist größer? (Maßstabsgrafik)`,
        description: fitDesc([
          `${n(A)} vs. ${n(B)} im Vergleich: Stockmaß (${A.draw} vs. ${B.draw} cm), Gewicht, Fellfarben und Einsatz maßstabsgetreu neben einem Menschen.`,
          `${n(A)} vs. ${n(B)}: Stockmaß (${A.draw} vs. ${B.draw} cm), Gewicht und Fellfarben maßstabsgetreu im Vergleich.`,
          `${n(A)} vs. ${n(B)}: Größenvergleich (${A.draw} vs. ${B.draw} cm), Gewicht und Merkmale maßstabsgetreu.`,
        ]),
        body,
        ld: [cr.ld, faq.ld, photoLdDe(A), photoLdDe(B)].filter(Boolean),
        ogImage: og,
        ogAlt: `${n(A)} und ${n(B)} maßstabsgetreu nebeneinander`,
        noindex: !curated,
      }),
      { noindex: !curated }
    );
  }

  // /de/vergleich/ index
  {
    const url = "/de/vergleich/";
    const cr = crumbs([["/de/", "Start"], [url, "Vergleiche"]]);
    const li = (p) => `<li><a href="${deCompareUrl(p)}">${esc(n(p.a))} vs. ${esc(n(p.b))}</a></li>`;
    const autoPairs = PAIRS.filter((p) => !p.curated);
    const body = `${cr.html}
<header class="page-head">
  <h1>Pferderassen im Direktvergleich</h1>
  <p class="lede">${PAIRS.length} Gegenüberstellungen beliebter und leicht zu verwechselnder Pferderassen – jeweils maßstabsgetreu gezeichnet. Eigene Kombination gewünscht? <a href="/de/">Stelle bis zu 8 Rassen frei zusammen →</a></p>
</header>
<section class="card"><h2>Beliebte Vergleiche &amp; ähnliche Rassen</h2><ul class="link-cols">${PAIRS.filter((p) => p.curated).map(li).join("")}</ul></section>
${autoPairs.length ? `<section class="card"><h2>Weitere Nachbarvergleiche nach Größe</h2><ul class="link-cols">${autoPairs.map(li).join("")}</ul></section>` : ""}`;

    emitDe(
      "de/vergleich/index.html",
      url,
      pageDe({
        url,
        current: url,
        title: "Pferderassen-Vergleiche: Welche Rasse ist größer? | Pferderassen-Atlas",
        description: `${PAIRS.length} Direktvergleiche bekannter Pferde- und Ponyrassen mit maßstabsgetreuer Grafik, Stockmaß, Gewicht und Fotos.`,
        body,
        ld: [cr.ld],
      })
    );
  }

  // ======================================================================
  // 5. German Coat Colours (/de/fellfarben/, /farbrechner/, /abzeichen/, & 18 colours)
  // ======================================================================
  {
    const byCid = Object.fromEntries(COLOURS.map((c) => [c.id, c]));
    const familyGridDe = (famId) =>
      `<div class="colour-grid">${COLOURS.filter((c) => c.family === famId).map((c) => {
        const cd = COLOURS_DE[c.id];
        return `<a class="colour-card" href="${deColourUrl(c)}"><img class="coat-thumb" src="/img/colours/web/${c.id}.webp" alt="Pferdefarbe ${esc(cd.name)}" loading="lazy" decoding="async"><div class="colour-card-top"><strong>${esc(cd.name)}</strong><span class="geno-pill">${esc(c.genotype)}</span></div><span>${esc(cd.text)}</span></a>`;
      }).join("")}</div>`;

    const idxUrl = "/de/fellfarben/";
    const crIdx = crumbs([["/de/", "Start"], [idxUrl, "Fellfarben"]]);
    const idxFaq = faqBlock([
      ["Welche Grundfarben gibt es beim Pferd?", "Genetisch basieren alle Pferdefarben auf nur zwei Grundpigmenten (Extension MC1R & Agouti ASIP): Fuchs (nur rotes Pigment ohne schwarzes Haar) und Rappe (schwarzes Pigment), das beim Braunen durch Agouti auf Mähne, Schweif, Ohrränder und Unterbeine beschränkt wird. Aufhellungsgene (Cream, Dun, Silver, Champagne), Scheckungen und das Schimmelgen erzeugen daraus alle weiteren Farben."],
      ["Was unterscheidet Schimmel, Cremello und Dominant Weiß?", "Ein Schimmel wird dunkel mit dunkler Haut geboren und wird im Alter weiß. Ein Cremello hat zwei Cream-Allele auf Fuchsbasis (rahmfarben, rosa Haut, blaue Augen). Ein weißgeborenes Pferd (Dominant Weiß) kommt reinweiß mit rosa Haut und meist dunklen Augen zur Welt."],
      ["Wie unterscheidet man Brauner, Fuchs, Buckskin und Falbe?", "Entscheidend sind die Points (Beine, Mähne, Schweif) und der Rücken: Ein Brauner hat rotbraunes Fell und schwarze Points; ein Fuchs hat keinerlei schwarzes Haar; ein Buckskin ist goldfarben mit schwarzen Beinen ohne Aalstrich; ein echter Falbe trägt immer einen scharfen dunklen Aalstrich."],
      ["Bekommen zwei Palominos immer ein Palomino-Fohlen?", "Nein. Palomino ist mischerbig für das Cream-Gen (ee Cr/n). Zwei Palominos ergeben statistisch 50 % Palomino, 25 % Fuchs und 25 % Cremello. Für 100 % Palominos verpaart man Cremello mit Fuchs."],
    ], "Häufige Fragen zu Fellfarben beim Pferd");

    emitDe(
      "de/fellfarben/index.html",
      idxUrl,
      pageDe({
        url: idxUrl,
        current: idxUrl,
        title: `Fellfarben beim Pferd & Genetik: ${COLOURS.length} Farben erklärt | Pferderassen-Atlas`,
        description: `Alle ${COLOURS.length} Pferdefarben am selben Pferd gezeichnet – von Brauner und Fuchs bis Mausfalbe, Windfarben und Champagne – plus Fohlenfarben-Rechner & Abzeichen.`,
        body: `${crIdx.html}
<header class="page-head">
  <h1>Fellfarben &amp; Farbgenetik beim Pferd</h1>
  <p class="lede">Dasselbe Referenzpferd in ${COLOURS.length} Fellfarben aus allen wichtigen Genfamilien – damit allein Pigment, Aufhellung und Abzeichen den Unterschied machen.</p>
</header>
<div class="colour-tools-grid">
  <a class="tool-banner" href="/de/fellfarben/farbrechner/">
    <span class="kicker">Interaktives Genetik-Labor</span>
    <strong>Fohlenfarben-Rechner &amp; Gen-Baukasten →</strong>
    <span>Kreuze Hengst &amp; Stute über 11 Farbgenorte (Extension, Agouti, Cream, Dun, Silver, Champagne, Schimmel, Roan, Tobiano, Overo, Tigerschecke) mit visueller Vorschau &amp; OLWS-Warnung.</span>
  </a>
  <a class="tool-banner" href="/de/fellfarben/abzeichen/">
    <span class="kicker">Bildratgeber &amp; Reitabzeichen-Quiz</span>
    <strong>Kopf- &amp; Beinabzeichen beim Pferd →</strong>
    <span>Stern, Strich, Blesse, Schnippe, Laterne sowie Krone, Fessel, Socke und hochweißer Fuß mit klaren Zeichnungen und interaktivem Quiz.</span>
  </a>
</div>
${COLOUR_FAMILIES_DE.map((f) => `<section class="az-sec" id="familie-${f.id}"><h2 class="sec-h">${esc(f.title)}</h2><p class="muted" style="margin:-6px 0 12px;max-width:76ch;">${esc(f.blurb)}</p>${familyGridDe(f.id)}</section>`).join("")}
${idxFaq.html}`,
        ld: [crIdx.ld, idxFaq.ld],
      })
    );

    // German Foal Coat Colour Calculator (/de/fellfarben/farbrechner/)
    {
      const url = "/de/fellfarben/farbrechner/";
      const cr = crumbs([["/de/", "Start"], ["/de/fellfarben/", "Fellfarben"], [url, "Fohlenfarben-Rechner"]]);
      const calcFaq = faqBlock([
        ["Wie genau ist ein Fohlenfarben-Rechner?", "Für monogene Merkmale (Extension, Agouti, Cream, Dun, Silver, Champagne, Schimmel, Tobiano, Frame Overo, Leopard-Komplex) sind die Mendelschen Wahrscheinlichkeiten exakt, wenn die Genotypen beider Eltern per DNA-Test bekannt sind."],
        ["Warum warnt der Rechner bei Frame Overo × Frame Overo vor OLWS?", "Zwei Kopien des Frame-Overo-Gens (O/O im EDNRB-Gen) verursachen das tödliche Overo Lethal White Syndrome. Zwei O/n-Träger dürfen daher niemals miteinander verpaart werden."],
        ["Warum kann ein Fuchs unsichtbar Silver oder Agouti vererben?", "Füchse (ee) bilden nur rotes Pigment. Da Agouti (ASIP) und Silver (PMEL17) ausschließlich auf schwarzes Pigment wirken, bleiben sie beim Fuchs äußerlich unsichtbar – werden aber normal an die Fohlen weitergegeben."],
      ], "Häufige Fragen zur Farbgenetik beim Pferd");

      const ogRel = "img/og/de/colours/calculator.png";
      OG_JOBS.push({
        out: ogRel,
        kind: "colour",
        kicker: "Interaktives Genetik-Labor",
        title: "Fohlenfarben-Rechner",
        lines: [
          ["Fohlenfarben über 11 Pferdefarb-Genorte berechnen – mit visueller Vorschau.", "fact"],
          ["Mendelsche Vererbung · OLWS- & MCOA-Check", "small"],
        ],
        img: "img/colours/web/palomino.webp",
      });

      emitDe(
        "de/fellfarben/farbrechner/index.html",
        url,
        pageDe({
          url,
          current: "/de/fellfarben/",
          title: "Fohlenfarben-Rechner: Pferde-Farbgenetik visuell berechnen | Pferderassen-Atlas",
          description: "Fohlenfarbe aus Hengst × Stute über 11 Genorte berechnen (Cream, Falbe, Silver, Champagne, Schimmel, Schecke, Tigerschecke) – mit Vorschau & OLWS-Check.",
          ogImage: `/${ogRel}`,
          ogAlt: "Fohlenfarben-Rechner – Pferde-Farbgenetik visuell berechnen",
          scripts: ["/js/coat-calc.js"],
          body: `${cr.html}
<header class="page-head">
  <h1>Fohlenfarben-Rechner &amp; Farbgenetik-Studio</h1>
  <p class="lede">Wähle Hengst und Stute – oder stelle exakte DNA-Allele an 11 Farbgenorten ein – und berechne die genauen Mendelschen Wahrscheinlichkeiten mit visueller Fohlenvorschau.</p>
</header>
<div id="coat-studio"><noscript><p class="card">Bitte aktiviere JavaScript für den interaktiven Fohlenfarben-Rechner.</p></noscript></div>
<section class="card prose prose-wide" style="margin-top:22px;">
  <h2>So funktioniert die Farbvererbung beim Pferd</h2>
  <p>Jedes Fohlen erbt an jedem Genort ein Allel vom Vater und eines von der Mutter. Die beiden Grundgene <strong>Extension (MC1R)</strong> und <strong>Agouti (ASIP)</strong> entscheiden über die Basis: <a href="/de/fellfarben/fuchs/">Fuchs</a> (<code>ee</code>), <a href="/de/fellfarben/rappe/">Rappe</a> (<code>E_ aa</code>) oder <a href="/de/fellfarben/brauner/">Brauner</a> (<code>E_ A_</code>). Aufhellungsgene wie <a href="/de/fellfarben/palomino/">Cream</a>, <a href="/de/fellfarben/falbe/">Dun (Falbe)</a>, <a href="/de/fellfarben/windfarben/">Silver</a> und <a href="/de/fellfarben/champagne/">Champagne</a> verändern diese Grundfarbe, während <a href="/de/fellfarben/schimmel/">Schimmel</a>, <a href="/de/fellfarben/stichelhaarig/">Roan</a> und Scheckungsgene weißes Haar darüberlegen.</p>
  <p class="small muted">Wissenschaftliche Quellen: <a href="https://vgl.ucdavis.edu/resources/horse-coat-color" rel="noopener" target="_blank">UC Davis Veterinary Genetics Laboratory</a> · Marklund et al. (1996) · Rieder et al. (2001) · Mariat et al. (2003) · Brunberg et al. (2006) · Cook et al. (2008) · Pielberg et al. (2008) · Bellone et al. (2013) · Imsland et al. (2016).</p>
</section>
${calcFaq.html}`,
          ld: [
            cr.ld,
            { "@type": "WebApplication", name: "Fohlenfarben-Rechner", url: SITE + url, applicationCategory: "ReferenceApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
            calcFaq.ld,
          ],
        })
      );
    }

    // German Face & Leg Markings Guide + Quiz (/de/fellfarben/abzeichen/)
    {
      const url = "/de/fellfarben/abzeichen/";
      const cr = crumbs([["/de/", "Start"], ["/de/fellfarben/", "Fellfarben"], [url, "Abzeichen"]]);
      const markFaq = faqBlock([
        ["Was unterscheidet Strich, Blesse und Laterne?", "Entscheidend ist die Breite: Ein Strich ist ein schmaler weißer Streifen auf dem Nasenrücken; eine Blesse bedeckt den Nasenrücken breit, bleibt aber zwischen den Augen; eine Laterne reicht seitlich über mindestens ein Auge hinaus."],
        ["Wann spricht man von weißer Fessel, halbweißem Fuß und hochweißem Fuß?", "Beinabzeichen richten sich exakt nach den Gelenken: Weiße Fessel endet unter dem Fesselkopf; halbweißer Fuß reicht etwa bis zur Mitte des Röhrbeins; ein hochweißer Fuß (Stiefel) reicht bis auf oder über das Knie bzw. Sprunggelenk."],
        ["Warum stehen weiße Abzeichen im Equidenpass?", "Weiße Abzeichen wachsen über unpigmentierter Haut und bleiben lebenslang unverändert – anders als saisonale Fellschattierungen oder Ausschimmeln. Deshalb dienen sie in Equidenpässen und Zuchtbüchern zur eindeutigen Identifizierung."],
      ], "Häufige Fragen zu Pferde-Abzeichen");

      const ogRel = "img/og/de/colours/markings.png";
      OG_JOBS.push({
        out: ogRel,
        kind: "colour",
        kicker: "Bildratgeber & Quiz",
        title: "Kopf- & Beinabzeichen",
        lines: [
          ["Stern, Strich, Blesse, Schnippe, Laterne, Krone, Fessel, Socke & Stiefel.", "fact"],
          ["14 Abzeichen-Zeichnungen + Quiz fürs Reitabzeichen", "small"],
        ],
        img: "img/colours/web/bay.webp",
      });

      emitDe(
        "de/fellfarben/abzeichen/index.html",
        url,
        pageDe({
          url,
          current: "/de/fellfarben/",
          title: "Kopf- & Beinabzeichen beim Pferd erklärt (Zeichnungen + Quiz) | Pferderassen-Atlas",
          description: "Alle Pferde-Abzeichen mit Zeichnungen: Stern, Strich, Blesse, Schnippe, Laterne sowie Krone, Fessel, Socke und hochweißer Fuß – inkl. Quiz.",
          ogImage: `/${ogRel}`,
          ogAlt: "Kopf- und Beinabzeichen beim Pferd im Überblick",
          scripts: ["/js/coat-calc.js"],
          body: `${cr.html}
<header class="page-head">
  <h1>Kopf- &amp; Beinabzeichen beim Pferd</h1>
  <p class="lede">Die wichtigsten weißen Abzeichen für Equidenpass, Pferdeführerschein und Reitabzeichen – klar gezeichnet mit interaktivem Übungsquiz.</p>
</header>

<section class="az-sec">
  <h2 class="sec-h">Kopfabzeichen (7 Grundformen)</h2>
  <p class="muted" style="margin:-6px 0 14px;max-width:76ch;">Kopfabzeichen werden von oben nach unten beschrieben – nach Lage (Stirn, Nasenrücken, Nüstern) und Breite im Verhältnis zu den Augen.</p>
  <div class="mark-grid">
    ${FACE_MARKINGS.map((m) => `<article class="mark-card" data-mark-id="${m.id}" data-mark-kind="face" data-mark-name="${esc(m.de.name)}">
      ${faceSvg(m)}
      <h3>${esc(m.de.name)}</h3>
      <p class="mark-short">${esc(m.de.short)}</p>
      <p class="muted small">${esc(m.de.detail)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="az-sec">
  <h2 class="sec-h">Beinabzeichen (von unten nach oben)</h2>
  <p class="muted" style="margin:-6px 0 14px;max-width:76ch;">Beinabzeichen werden genau danach benannt, bis zu welchem Gelenk das weiße Haar reicht – vom Kronrand direkt über dem Huf bis zum Knie oder Sprunggelenk.</p>
  <div class="mark-grid">
    ${LEG_MARKINGS.map((m) => `<article class="mark-card" data-mark-id="${m.id}" data-mark-kind="leg" data-mark-name="${esc(m.de.name)}">
      ${legSvg(m, "de")}
      <h3>${esc(m.de.name)}</h3>
      <p class="mark-short">${esc(m.de.short)}</p>
      <p class="muted small">${esc(m.de.detail)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" id="quiz">
  <div class="card-head">
    <h2>Teste dein Wissen: Abzeichen-Quiz</h2>
    <span class="muted small">Erkenne alle 14 Kopf- &amp; Beinabzeichen</span>
  </div>
  <div id="markings-quiz"><noscript><p class="muted">Bitte aktiviere JavaScript für das interaktive Abzeichen-Quiz.</p></noscript></div>
</section>

<p class="inline-links" style="margin-top:16px;">Mehr entdecken: <a href="/de/fellfarben/">Alle ${COLOURS.length} Pferdefarben</a> · <a href="/de/fellfarben/farbrechner/">Fohlenfarben-Rechner →</a></p>
${markFaq.html}`,
          ld: [cr.ld, markFaq.ld],
        })
      );
    }

    for (const c of COLOURS) {
      const cd = COLOURS_DE[c.id];
      const url = deColourUrl(c);
      const cr = crumbs([["/de/", "Start"], ["/de/fellfarben/", "Fellfarben"], [url, cd.name]]);
      const named = breedsIn(c, byNameDe);
      const also = mayAlso(c, byNameDe);
      const faq = faqBlock([
        [`Woran erkennt man die Fellfarbe ${cd.name}?`, `${cd.text} ${cd.tell}`],
        [`Welche Gene verursachen ${cd.name} beim Pferd?`, `${cd.geneLabel} (${c.genotype}). ${cd.genetics}`],
        [
          `Bei welchen Pferderassen kommt ${cd.name} vor?`,
          named.length
            ? `Zu den Rassen auf dieser Website, bei denen ${cd.name} ausdrücklich zum Farbspektrum zählt, gehören ${listDe(named.slice(0, 8).map(n))}${named.length > 8 ? " und weitere" : ""}${also.length ? ` sowie farboffene Rassen wie ${listDe(also.map(n))}` : ""}.`
            : also.length
              ? `Unter den Rassen auf dieser Website tritt ${cd.name} vor allem bei Rassen auf, die nahezu alle Pferdefarben zulassen, darunter ${listDe(also.map(n))}.`
              : `${cd.name} ist vergleichsweise selten und tritt gezielt in Rassen mit dem entsprechenden Genort (${cd.geneLabel}) auf.`,
        ],
      ], `${cd.name}: wichtige Fragen`);

      const ogRel = `img/og/de/colours/${c.id}.png`;
      OG_JOBS.push({
        out: ogRel,
        kind: "colour",
        kicker: `Fellfarbe · ${c.genotype}`,
        title: cd.name,
        lines: [
          [cd.text, "fact"],
          [cd.geneLabel, "small"],
        ],
        img: `img/colours/web/${c.id}.webp`,
      });

      const confusedHtml = (cd.confusedWith || []).length
        ? `<h2>Häufig verwechselt mit</h2><div class="confused-list">${cd.confusedWith.map(([oid, diff]) => {
            const o = byCid[oid];
            const od = COLOURS_DE[oid];
            if (!o || !od) return "";
            return `<a class="confused-item" href="${deColourUrl(o)}"><img src="/img/colours/web/${o.id}.webp" alt="" loading="lazy" width="84" height="74"><div><strong>vs. ${esc(od.name)}</strong><p>${esc(diff)}</p></div></a>`;
          }).join("")}</div>`
        : "";

      const srcItems = [
        ...(c.sources || []).filter(([, href]) => !href.includes("en.wikipedia.org")),
        [`Wikipedia (DE): ${cd.wiki.replace(/_/g, " ")}`, `https://de.wikipedia.org/wiki/${cd.wiki}`],
      ].map(([lbl, href]) => `<li><a href="${esc(href)}" rel="noopener" target="_blank">${esc(lbl)}</a></li>`).join("");

      const calcPreset = c.id === "dominant-white" ? "grey" : c.id;

      emitDe(
        `de/fellfarben/${cd.slug}/index.html`,
        url,
        pageDe({
          url,
          current: "/de/fellfarben/",
          title: `${cd.name} beim Pferd: Fellfarbe, Genetik & Rassen | Pferderassen-Atlas`,
          description: fitDesc([
            `${cd.name} (${c.genotype}): ${cd.text} Merkmale, Genetik und Rassen.`,
            `${cd.name}: ${cd.text} Merkmale und Genetik.`,
            `Fellfarbe ${cd.name} beim Pferd: Erkennungsmerkmale, Genetik (${c.genotype}) und typische Pferderassen.`,
          ]),
          ogImage: `/${ogRel}`,
          ogAlt: `Pferdefarbe ${cd.name} als Illustration`,
          body: `${cr.html}
<header class="page-head">
  <span class="geno-pill" style="margin-bottom:8px;display:inline-block;">${esc(c.genotype)} · ${esc(cd.geneLabel)}</span>
  <h1>${esc(cd.name)} (Pferdefarbe)</h1>
  <p class="lede">${esc(cd.text)}</p>
</header>
<div class="cols">
  <article class="prose">
    <figure class="coat-stage"><img src="/img/colours/web/${c.id}.webp" alt="Pferd in der Fellfarbe ${esc(cd.name)} in Seitenansicht" loading="eager" decoding="async"></figure>
    <h2>Erkennungsmerkmale</h2>
    <p>${esc(cd.tell)}</p>
    <h2>Genetik &amp; Vererbung</h2>
    <p>${esc(cd.genetics)}</p>
    ${cd.shades ? `<h2>Nuancen &amp; Varianten</h2><p>${esc(cd.shades)}</p>` : ""}
    ${cd.healthNote ? `<aside class="alert-warn"><strong>Zucht- &amp; Genetik-Hinweis:</strong> ${esc(cd.healthNote)}</aside>` : ""}
    ${confusedHtml}
    <h2>Quellen</h2>
    <ul class="src-note">${srcItems}</ul>
  </article>
  <aside class="side">
    <div class="card">
      <h2>Genetik auf einen Blick</h2>
      <ul class="trait-list">
        <li><span class="tr-k">Genotyp</span><span class="tr-v"><code>${esc(c.genotype)}</code></span></li>
        <li><span class="tr-k">Genort</span><span class="tr-v">${esc(cd.geneLabel)}</span></li>
        <li><span class="tr-k">Familie</span><span class="tr-v"><a href="/de/fellfarben/#familie-${c.family}">${esc(COLOUR_FAMILIES_DE.find((f) => f.id === c.family).title)}</a></span></li>
      </ul>
      <div style="margin-top:12px;"><a class="btn" style="width:100%;text-align:center;" href="/de/fellfarben/farbrechner/#sire=${calcPreset}&amp;dam=bay">${esc(cd.name)} im Farbrechner testen →</a></div>
    </div>
    <div class="card">
      <h2>Kopf- &amp; Beinabzeichen</h2>
      <p class="small muted">Weiße Abzeichen wie Blesse, Stern oder Socke können auf jeder Fellfarbe auftreten, ohne die Grundfarbe zu verändern.</p>
      <p style="margin:8px 0 0;"><a href="/de/fellfarben/abzeichen/">Alle 14 Abzeichen + Quiz →</a></p>
    </div>
  </aside>
</div>
${named.length ? `<section><h2 class="sec-h">Pferderassen in der Farbe ${esc(cd.name)} (${named.length})</h2>${breedGridDe(named)}</section>` : ""}
${also.length ? `<section><h2 class="sec-h">${named.length ? "Ebenfalls möglich bei" : "Möglich bei"}</h2><p class="muted" style="margin:-6px 0 12px;">Diese Rassen lassen nahezu alle Pferdefarben zu:</p>${breedGridDe(also)}</section>` : ""}
${faq.html}
<section><h2 class="sec-h">Alle ${COLOURS.length} Fellfarben</h2>${colourGridDe(c.id)}</section>`,
          ld: [cr.ld, faq.ld],
        })
      );
    }
  }

  // ======================================================================
  // 5b. German Interactive World Horse Atlas (/de/herkunft/ & /de/herkunft/<land>/)
  // ======================================================================
  {
    const byIso = ORIGINS.buildOriginIndex(BREEDS, WILD_HORSES);
    const activeCountries = [...byIso.values()].filter((r) => r.breeds.length > 0);
    const totalCountries = activeCountries.length;

    const clientCountries = {};
    for (const r of activeCountries) {
      const pg = ORIGINS.ORIGIN_PAGE_BY_ISO[r.id];
      clientCountries[r.id] = {
        name: r.de,
        pageUrl: pg ? `/de/herkunft/${pg.slugDe}/` : null,
        breeds: r.breeds.map((b) => ({
          id: b.id,
          name: n(b),
          url: breedUrlDe(b),
          draw: b.draw,
          height: fmtDe.height(b),
          group: b.group,
          groupLabel: GROUP_DE[b.group].name,
          thumb: b.photo ? b.photo.thumb : null,
        })),
      };
    }

    const idxUrl = "/de/herkunft/";
    const crIdx = crumbs([["/de/", "Start"], [idxUrl, "Weltkarte"]]);
    const mapSvg = ORIGINS.renderAtlasSvg(byIso, "de");
    const idxOg = "img/og/de/origins/weltkarte.png";
    OG_JOBS.push({
      out: idxOg,
      kind: "site",
      kicker: "",
      title: "Weltkarte der Pferderassen",
      lines: [[`${N} Rassen aus ${totalCountries} Ländern`, "fact"], ["Interaktiver Herkunfts-Atlas nach Land & Größe", "fact"]],
      horses: ["arabian", "hanoverian", "quarter-horse", "shire", "mongolian"].map((id, i) => ({
        ...ogHorse(BY_ID[id], COLORS[i], false),
        name: n(BY_ID[id]),
      })),
    });

    const countryCards = ORIGINS.ORIGIN_PAGES.map((p) => {
      const listB = (byIso.get(p.iso) || { breeds: [] }).breeds.sort((a, b) => b.draw - a.draw);
      const sample = listB.slice(0, 4).map(n).join(", ");
      return `<a class="country-card" href="/de/herkunft/${p.slugDe}/">
        <div class="country-card-head"><strong>${esc(p.de.name)}</strong><span class="geno-pill">${listB.length} Rassen</span></div>
        <p class="small muted">${esc(sample)}${listB.length > 4 ? ` + ${listB.length - 4} weitere` : ""}</p>
      </a>`;
    }).join("");

    const singleBreeds = activeCountries
      .filter((r) => !ORIGINS.ORIGIN_PAGE_BY_ISO[r.id])
      .sort((a, b) => a.de.localeCompare(b.de, "de"));

    const idxFaq = faqBlock([
      ["Aus welchen Ländern stammen die meisten Pferderassen im Atlas?", "Großbritannien führt mit 18 Rassen (darunter neun alte Mountain-&-Moorland-Ponys, Englisches Vollblut, Shire und Clydesdale), gefolgt von den USA (16), Deutschland (12 inklusive Trakehner) und Frankreich (10 inklusive Ardenner)."],
      ["Wie verbreiteten sich Hauspferde über alle Kontinente?", "Alle heutigen Hauspferde gehen auf die Steppe an Wolga und Don um 2200 v. Chr. zurück. Von dort breiteten sie sich über Eurasien und Nordafrika aus, kehrten ab 1493 mit spanischen Schiffen nach Amerika zurück und gelangten 1788 nach Australien."],
      ["Kann man alle Pferderassen eines Landes direkt vergleichen?", "Ja – klicke einfach ein farbiges Land auf der Weltkarte an und öffne die heimischen Rassen mit einem Klick maßstabsgetreu im Vergleichstool."],
    ], "Häufige Fragen zur Herkunft der Pferderassen");

    emitDe(
      "de/herkunft/index.html",
      idxUrl,
      pageDe({
        url: idxUrl,
        current: idxUrl,
        title: `Weltkarte der Pferderassen: Interaktiver Atlas für ${N} Rassen | Pferderassen-Atlas`,
        description: `Entdecke ${N} Pferde- und Ponyrassen auf der interaktiven Weltkarte nach Herkunftsland, Kontinent und Kategorie – inkl. historischer Verbreitungsrouten.`,
        ogImage: `/${idxOg}`,
        ogAlt: "Weltkarte der Pferderassen nach Herkunftsland",
        scripts: ["/js/atlas-map.js"],
        body: `${crIdx.html}
<header class="page-head">
  <h1>Weltkarte der Pferderassen</h1>
  <p class="lede">Entdecke die Herkunft von ${N} Pferde- und Ponyrassen aus ${totalCountries} Ländern. Klicke ein farbiges Land an, filtere nach Typ oder blende historische Verbreitungsrouten ein.</p>
</header>

<section class="card atlas-card">
  <div class="atlas-toolbar">
    <div class="atlas-ctl-group">
      <span class="control-label">Region zoomen</span>
      <div class="presets">
        ${ORIGINS.CONTINENT_VIEWS.map((v, i) => `<button type="button" data-zoom-vb="${v.vb}" aria-pressed="${i === 0}">${esc(v.de)}</button>`).join("")}
      </div>
    </div>
    <div class="atlas-ctl-group">
      <span class="control-label">Nach Kategorie filtern</span>
      <div class="presets">
        <button type="button" data-atlas-group="" aria-pressed="true">Alle (${N})</button>
        ${GROUP_ORDER.map((g) => `<button type="button" data-atlas-group="${esc(g)}" aria-pressed="false">${esc(GROUP_DE[g].name)}</button>`).join("")}
      </div>
    </div>
    <label class="atlas-routes-lbl"><input type="checkbox" id="atlas-routes-toggle" /> <span>Historische Verbreitungsrouten anzeigen</span></label>
  </div>

  <div class="atlas-wrap">
    ${mapSvg}
    <div id="atlas-tip" class="atlas-tip" hidden></div>
  </div>

  <div class="atlas-legend">
    <span class="small muted">Rassen pro Land:</span>
    <span class="leg-chip"><i class="sw c-h1"></i>1</span>
    <span class="leg-chip"><i class="sw c-h2"></i>2–3</span>
    <span class="leg-chip"><i class="sw c-h3"></i>4–9</span>
    <span class="leg-chip"><i class="sw c-h4"></i>10+</span>
  </div>

  <div id="atlas-route-legend" class="route-legend" hidden>
    ${ORIGINS.DISPERSAL_ROUTES.map((r) => `<div class="route-item"><span class="route-line" style="border-color:${r.color}"></span><span>${esc(r.de)}</span></div>`).join("")}
  </div>
</section>

<section id="atlas-dossier" class="card dossier-card" aria-live="polite">
  <p class="muted">Klicke ein farbig markiertes Land auf der Karte an, um seine Pferderassen zu sehen.</p>
</section>

<section class="az-sec">
  <h2 class="sec-h">Bedeutende Pferdezuchtnationen (${ORIGINS.ORIGIN_PAGES.length})</h2>
  <p class="muted" style="margin:-6px 0 12px;max-width:76ch;">Öffne ein Länderporträt, um die heimischen Pferde- und Ponyrassen maßstabsgetreu nebeneinander zu sehen.</p>
  <div class="country-grid">${countryCards}</div>
</section>

<section class="card">
  <h2>Weitere Länder &amp; historische Regionen</h2>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Land</th><th>Rasse(n)</th><th>Typisches Stockmaß</th></tr></thead><tbody>
    ${singleBreeds.map((r) => `<tr><td class="breed">${esc(r.de)}</td><td>${r.breeds.map((b) => `<a href="${breedUrlDe(b)}">${esc(n(b))}</a>`).join(", ")}</td><td>${r.breeds.map((b) => `${b.draw} cm (${fmt.hands(b.draw)} hh)`).join(" · ")}</td></tr>`).join("")}
  </tbody></table></div>
</section>

<p class="inline-links">Weiterlesen: <a href="/de/ratgeber/geschichte-des-pferdes/">Geschichte &amp; Domestizierung des Pferdes</a> · <a href="/de/wildpferde/">Wildpferde der Welt (Karte)</a></p>
${idxFaq.html}
<script>window.ATLAS_DATA=${JSON.stringify({ defaultIso: "DE", countries: clientCountries }).replace(/</g, "\\u003c")};</script>`,
        ld: [crIdx.ld, idxFaq.ld],
      })
    );

    // Dedicated German Country Pages (/de/herkunft/<slugDe>/)
    for (const p of ORIGINS.ORIGIN_PAGES) {
      const entry = byIso.get(p.iso);
      const listB = [...(entry ? entry.breeds : [])].sort((a, b) => b.draw - a.draw || b.wEst - a.wEst);
      if (!listB.length) continue;
      const url = `/de/herkunft/${p.slugDe}/`;
      const cr = crumbs([["/de/", "Start"], ["/de/herkunft/", "Weltkarte"], [url, p.de.name]]);

      const picks = listB.length <= 6
        ? listB
        : [listB[0], listB[Math.floor(listB.length * 0.2)], listB[Math.floor(listB.length * 0.4)], listB[Math.floor(listB.length * 0.6)], listB[Math.floor(listB.length * 0.8)], listB[listB.length - 1]];
      const uniquePicks = [...new Set(picks)];

      const sc = renderSceneSvg(
        uniquePicks.map((b, i) => ({
          b,
          hCm: b.draw,
          label: n(b),
          sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh`,
          color: COLORS[i % COLORS.length],
        })),
        { human: 175, lang: "de", title: `${p.de.adj} Pferderassen maßstabsgetreu neben einem 175 cm großen Menschen` }
      );

      const ogRel = `img/og/de/origins/${p.slugDe}.png`;
      OG_JOBS.push({
        out: ogRel,
        kind: "site",
        kicker: "",
        title: `${p.de.adj} Pferderassen`,
        lines: [[`${listB.length} Rassen maßstabsgetreu`, "fact"], [`Von ${listB[listB.length - 1].draw} cm bis ${listB[0].draw} cm`, "fact"]],
        horses: uniquePicks.slice(0, 5).map((b, i) => ({
          ...ogHorse(b, COLORS[i % COLORS.length], false),
          name: n(b),
        })),
      });

      const compareIds = listB.slice(0, 8).map((b) => b.id).join(",");
      const faq = faqBlock([
        [`Welche Pferderassen stammen aus ${p.de.name}?`, `Im Pferderassen-Atlas findest du ${listB.length} Rassen mit Herkunft ${p.de.name}: ${listDe(listB.map(n))}.`],
        [`Welches ist die größte und kleinste Rasse aus ${p.de.name}?`, `Am größten ist ${name.der(listB[0])} (typisch ${listB[0].draw} cm / ${fmt.hands(listB[0].draw)} hh), am kleinsten ${name.der(listB[listB.length - 1])} (typisch ${listB[listB.length - 1].draw} cm / ${fmt.hands(listB[listB.length - 1].draw)} hh).`],
      ], `${p.de.adj} Pferderassen: häufige Fragen`);

      emitDe(
        `de/herkunft/${p.slugDe}/index.html`,
        url,
        pageDe({
          url,
          current: "/de/herkunft/",
          title: `${p.de.title} | Pferderassen-Atlas`,
          description: fitDesc([
            `${p.de.adj} Pferderassen (${listB.length}): ${listB.slice(0, 4).map(n).join(", ")} und mehr – maßstabsgetreu neben einem Menschen.`,
            `${p.de.adj} Pferderassen maßstabsgetreu: Stockmaß in cm & Hands, Gewicht, Fotos und ausführliche Rasseporträts.`,
          ]),
          ogImage: `/${ogRel}`,
          ogAlt: `${p.de.adj} Pferderassen maßstabsgetreu gezeichnet`,
          body: `${cr.html}
<header class="page-head">
  <h1>${esc(p.de.h1)}</h1>
  <p class="lede">${esc(p.de.lede)}</p>
</header>

<section class="card">
  ${sc}
  <p class="scene-note">Ausgewählte ${esc(p.de.adj.toLowerCase())} Rassen maßstabsgetreu bei typischem Stockmaß neben einem 175 cm großen Erwachsenen.</p>
  <div class="cta-row">
    <a class="btn" href="/de/#b=${compareIds}">${esc(p.de.adj)} Rassen im Vergleichstool öffnen →</a>
    <a class="btn-ghost" href="/de/herkunft/">Zurück zur Weltkarte</a>
  </div>
</section>

<article class="prose prose-wide">
  <h2>Pferdezucht-Tradition: ${esc(p.de.name)}</h2>
  <p>${esc(p.de.intro)}</p>
</article>

<section class="az-sec">
  <h2 class="sec-h">Alle ${listB.length} Rassen aus ${esc(p.de.name)} (nach Stockmaß)</h2>
  ${breedGridDe(listB)}
</section>

${faq.html}
<section class="az-sec">
  <h2 class="sec-h">Weitere Herkunftsländer entdecken</h2>
  <div class="pill-row">${ORIGINS.ORIGIN_PAGES.filter((o) => o.iso !== p.iso).map((o) => `<a class="pill-link" href="/de/herkunft/${o.slugDe}/">${esc(o.de.name)}</a>`).join("")}<a class="pill-link" href="/de/herkunft/">Interaktive Weltkarte →</a></div>
</section>`,
          ld: [
            cr.ld,
            { "@type": "ItemList", itemListElement: listB.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + breedUrlDe(b), name: n(b) })) },
            faq.ld,
          ],
        })
      );
    }
  }

  // ======================================================================
  // 5c. German Interactive Anatomy (/de/anatomie/) & Gaits Lab (/de/gangarten/)
  // ======================================================================
  {
    const url = "/de/anatomie/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Anatomie"]]);
    const regColors = Object.fromEntries(ANATOMY.ANATOMY_REGIONS.map((r) => [r.id, r.color]));
    const anatSvg = `<svg id="anatomy-svg" class="anat-svg" viewBox="0 0 720 634" role="img" aria-label="Interaktive Anatomie-Zeichnung mit 32 Körperteilen des Pferdes">
      <image href="/img/colours/web/bay.webp" x="0" y="0" width="720" height="634" />
      ${ANATOMY.ANATOMY_POINTS.map((p) => `<g class="anat-pin" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.n}. ${esc(p.de.name)}">
        <circle class="pin-halo" cx="${p.x}" cy="${p.y}" r="18" fill="${regColors[p.r]}" opacity="0"/>
        <circle class="pin-dot" cx="${p.x}" cy="${p.y}" r="12.5" fill="${regColors[p.r]}" stroke="#fffbf3" stroke-width="2.2"/>
        <text class="pin-num" x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#fffbf3" font-size="11.5" font-weight="700">${p.n}</text>
      </g>`).join("")}
    </svg>`;

    const anatPayload = {
      regions: ANATOMY.ANATOMY_REGIONS.map((r) => ({ id: r.id, color: r.color, label: r.de })),
      points: ANATOMY.ANATOMY_POINTS.map((p) => ({ id: p.id, n: p.n, r: p.r, latin: p.latin, name: p.de.name, role: p.de.role, note: p.de.note })),
      hoof: ANATOMY.HOOF_PARTS.map((h) => ({ id: h.id, n: h.n, name: h.de.name, text: h.de.text })),
    };

    const ogRel = "img/og/de/anatomy/pferde-anatomie.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "colour",
      kicker: "Interaktives Lernlabor & Quiz",
      title: "Anatomie des Pferdes",
      lines: [
        ["32 klickbare Körperteile + Huf-Querschnitt für Reitabzeichen & Pferdeführerschein.", "fact"],
        ["Interaktiver Prüfungs-Modus", "small"],
      ],
      img: "img/colours/web/bay.webp",
    });

    const faq = faqBlock([
      ["Warum wird das Stockmaß am Widerrist und nicht am Kopf gemessen?", "Der Widerrist wird von den festen Dornfortsätzen der Brustwirbel gebildet – seine Höhe bleibt konstant, egal ob das Pferd den Kopf hebt oder senkt."],
      ["Welche Gelenke des Pferdes entsprechen menschlichen Gelenken?", "Das Vorderfußwurzelgelenk (Karpalgelenk) entspricht dem menschlichen Handgelenk, das Sprunggelenk dem Knöchel mit Ferse, der Fesselkopf dem Fingerknöchel und der Huf dem Nagel des Mittelfingers."],
      ["Haben Pferde Muskeln in den Unterbeinen?", "Nein. Unterhalb von Karpal- und Sprunggelenk bestehen Pferdebeine nur aus Knochen, Bändern und langen Sehnen – das hält die Beine leicht und ermöglicht hohe Geschwindigkeiten."],
    ], "Anatomie des Pferdes: häufige Fragen");

    emitDe(
      "de/anatomie/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Körperteile des Pferdes: Interaktive Anatomie, Huf & Reitabzeichen-Quiz | Pferderassen-Atlas",
        description: "Lerne alle 32 Körperteile des Pferdes und den inneren Aufbau des Hufs mit interaktiven Zeichnungen und Quiz fürs Reitabzeichen.",
        ogImage: `/${ogRel}`,
        ogAlt: "Anatomie des Pferdes – interaktive Körperteile und Huf-Querschnitt",
        scripts: ["/js/anatomy-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Körperteile des Pferdes: Interaktive Anatomie</h1>
  <p class="lede">Klicke jeden der 32 nummerierten Punkte am Pferd an, entdecke den Huf-Querschnitt oder wechsle in den Quiz-Modus zur Vorbereitung auf Reitabzeichen und Pferdeführerschein.</p>
</header>

<section class="card">
  <div class="atlas-toolbar">
    <div class="atlas-ctl-group">
      <span class="control-label">Lernmodus</span>
      <div class="presets">
        <button type="button" data-anat-mode="explore" aria-pressed="true">Entdecken</button>
        <button type="button" data-anat-mode="pinpoint" aria-pressed="false">Quiz: Am Pferd zeigen</button>
        <button type="button" data-anat-mode="mc" aria-pressed="false">Quiz: Multiple Choice</button>
      </div>
    </div>
    <div class="atlas-ctl-group">
      <span class="control-label">Körperregion</span>
      <div class="presets">
        <button type="button" data-anat-region="" aria-pressed="true">Alle (32)</button>
        ${ANATOMY.ANATOMY_REGIONS.map((r) => `<button type="button" data-anat-region="${r.id}" aria-pressed="false">${esc(r.de)}</button>`).join("")}
      </div>
    </div>
  </div>

  <div class="anat-grid">
    <div class="anat-stage">${anatSvg}</div>
    <div id="anatomy-card" class="anat-info" aria-live="polite"></div>
  </div>
</section>

<section class="card" style="margin-top:18px;">
  <div class="card-head">
    <h2>Aufbau des Pferdehufs (interaktiver Querschnitt)</h2>
    <span class="muted small">Klicke eine Nummer zum Erkunden</span>
  </div>
  <div class="hoof-grid">
    <div class="hoof-stage">${ANATOMY.renderHoofSvg("de")}</div>
    <div>
      <div id="hoof-card" class="anat-info" aria-live="polite"></div>
      <div class="hoof-pills">
        ${ANATOMY.HOOF_PARTS.map((h) => `<button type="button" class="hoof-pill" data-hoof-jump="${h.id}"><span>${h.n}</span>${esc(h.de.name)}</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<section class="az-sec">
  <h2 class="sec-h">Alle 32 Körperteile im Überblick</h2>
  <div class="anat-glossary">
    ${ANATOMY.ANATOMY_REGIONS.map((r) => `<div class="card">
      <h3 style="margin-top:0;color:color-mix(in srgb, ${r.color} 55%, var(--ink));">${esc(r.de)}</h3>
      <ul class="anat-list">
        ${ANATOMY.ANATOMY_POINTS.filter((p) => p.r === r.id).map((p) => `<li><button type="button" data-anat-jump="${p.id}"><strong>${p.n}. ${esc(p.de.name)}</strong><span>${esc(p.de.role)}</span></button></li>`).join("")}
      </ul>
    </div>`).join("")}
  </div>
</section>

<p class="inline-links">Weiter: <a href="/de/gangarten/">Animiertes Gangarten-Labor →</a> · <a href="/de/ratgeber/pferd-messen-stockmass-gewicht/">Stockmaß &amp; Gewicht messen</a> · <a href="/de/fellfarben/abzeichen/">Kopf- &amp; Beinabzeichen</a></p>
${faq.html}
<script>window.ANATOMY_DATA=${JSON.stringify(anatPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interaktive Pferde-Anatomie", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  {
    const url = "/de/gangarten/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Gangarten"]]);
    const gaitsPayload = {
      gaits: GAITS.map((g) => ({
        id: g.id,
        group: g.group,
        beats: g.beats,
        cycleMs: g.cycleMs,
        suspension: g.suspension,
        speedKmh: g.speedKmh,
        speedMph: g.speedMph,
        stance: g.stance,
        name: g.de.name,
        subtitle: g.de.subtitle,
        pattern: g.de.pattern,
        feel: g.de.feel,
        mechanics: g.de.mechanics,
        breedLinks: g.breeds.filter((id) => BY_ID[id]).map((id) => ({ name: n(BY_ID[id]), url: breedUrlDe(BY_ID[id]), height: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh` })),
      })),
    };

    const ogRel = "img/og/de/gaits/gangarten.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Gangarten der Pferde",
      lines: [["Schritt, Trab, Galopp + Tölt, Pass & 4 weitere Spezialgänge", "fact"], ["Animierte Fußfolge, Takt-Zeitleiste & Hufschlag-Ton", "fact"]],
      horses: ["icelandic", "tennessee-walking-horse", "paso-fino", "thoroughbred"].map((id, i) => ({
        ...ogHorse(BY_ID[id], COLORS[i], false),
        name: n(BY_ID[id]),
      })),
    });

    const faq = faqBlock([
      ["Welches sind die natürlichen Grundgangarten beim Pferd?", "Fast jedes Pferd beherrscht von Natur aus Schritt (Viertakt), Trab (diagonaler Zweitakt), Galopp (Dreitakt) und Renngalopp (aufgelöster Viertakt)."],
      ["Warum sind Tölt, Running Walk und Paso Fino so bequem zu sitzen?", "Bei diesen Spezialgangarten im Viertakt bleibt in jedem Moment mindestens ein Huf am Boden – es gibt keine Schwebephase und damit kein Auf-und-Ab-Stoßen wie im Trab."],
      ["Was ist das DMRT3-‚Gangpferde-Gen‘?", "2012 zeigten Forscher in Nature (Andersson et al.), dass eine Mutation im DMRT3-Gen die Nervenverschaltung im Rückenmark verändert und Spezialgangarten wie Tölt, Pass, Foxtrot und Paso Fino ermöglicht."],
    ], "Gangarten beim Pferd: häufige Fragen");

    emitDe(
      "de/gangarten/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Gangarten der Pferde: Animiertes Fußungs-Labor (Schritt, Trab, Galopp, Tölt & Pass) | Pferderassen-Atlas",
        description: "Interaktives Gangarten-Labor mit Animation, Fußungsdiagramm und Hufschlag-Ton für Schritt, Trab, Galopp, Renngalopp, Tölt, Rennpass, Foxtrot und Paso Fino.",
        ogImage: `/${ogRel}`,
        ogAlt: "Animiertes Gangarten-Labor für Pferde",
        scripts: ["/js/gaits-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Gangarten der Pferde: Animiertes Fußungs-Labor</h1>
  <p class="lede">Sieh dir alle 4 Grundgangarten und 6 berühmte Gangpferde-Spezialgangarten in Zeitlupe an, verfolge den Bodenkontakt im Fußungsdiagramm und schalte optional den Hufschlag-Rhythmus ein.</p>
</header>

<div id="gaits-studio"><noscript><p class="card">Bitte aktiviere JavaScript für das animierte Gangarten-Labor.</p></noscript></div>

<section class="card" style="margin-top:20px;">
  <h2>Alle 10 Gangarten im Vergleich</h2>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Gangart</th><th>Takt</th><th>Schwebephase?</th><th>Typisches Tempo</th><th>Fußfolge</th></tr></thead><tbody>
    ${GAITS.map((g) => `<tr><td class="breed">${esc(g.de.name)}</td><td>${g.beats}-Takt</td><td>${g.suspension ? "Ja" : "Nein (weich)"}</td><td>${esc(g.speedKmh)}</td><td>${esc(g.de.pattern)}</td></tr>`).join("")}
  </tbody></table></div>
  <p class="small muted" style="margin:10px 0 0;">Quellen: Hildebrand, M. (1965), <em>Symmetrical gaits of horses</em>, Science (<a href="https://doi.org/10.1126/science.150.3697.701" rel="noopener" target="_blank">DOI: 10.1126/science.150.3697.701</a>) · Andersson et al. (2012), <em>Mutations in DMRT3 affect locomotion in horses</em>, Nature (<a href="https://doi.org/10.1038/nature11399" rel="noopener" target="_blank">DOI: 10.1038/nature11399</a>).</p>
</section>

<p class="inline-links">Weiter entdecken: <a href="/de/anatomie/">Interaktive Pferde-Anatomie &amp; Huf-Quiz →</a> · <a href="/de/rassen/islandpferd/">Islandpferd</a> · <a href="/de/rassen/tennessee-walking-horse/">Tennessee Walking Horse</a> · <a href="/de/rassen/paso-fino/">Paso Fino</a></p>
${faq.html}
<script>window.GAITS_DATA=${JSON.stringify(gaitsPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Animiertes Gangarten-Labor", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // ======================================================================
  // 5b. Wave 3 German: /de/rechner/, /de/stammbaum/ & /de/ueber-uns/
  // ======================================================================
  {
    const url = "/de/rechner/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Pferde-Rechner"]]);
    const calcPayload = {
      rugSizes: CALCULATORS.RUG_SIZES,
      breeds: BREEDS.map((b) => ({
        id: b.id,
        name: n(b),
        url: breedUrlDe(b),
        draw: b.draw,
        hMin: b.height[0] || b.draw,
        hMax: b.height[1] || b.draw,
        wMin: b.weight ? b.weight[0] : null,
        wMax: b.weight ? b.weight[1] : null,
        withersRatio: IMAGES[b.id] ? IMAGES[b.id][1] : 0.78,
      })),
    };
    const ogRel = "img/og/de/rechner/pferde-rechner.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferde- & Reiter-Rechner",
      lines: [["Hands ↔ cm · Gewicht · Deckengrößen", "fact"], ["Pferdealter & Zähne · Reiter-Pferd-Check", "fact"]],
      horses: ["shetland-pony", "quarter-horse", "hanoverian", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Wie genau ist die Gewichtsformel nach Carroll & Huntington (1988)?", "In der Studie von Carroll & Huntington (Equine Veterinary Journal, 1988) lag die Formel Brustumfang² × Körperlänge ÷ 11.877 bei ausgewachsenen Pferden typischerweise innerhalb von ±5 % der geeichten Viehwaage – deutlich präziser als reines Schätzen, bei sehr schweren Kaltblütern oder tragenden Stuten kann die Abweichung etwas größer ausfallen."],
      ["Wie unterscheiden sich EU-, US- und UK-Pferdedeckengrößen?", "Europäische Deckengrößen (z. B. 145 cm) messen die Rückenlänge vom Widerrist bis zum Schweifansatz. US- (Zoll) und UK/AU-Größen (Fuß-Zoll) messen dagegen seitlich von der Brustmitte bis zur Hinterhand."],
      ["Woher stammt die 15–20-%-Regel beim Reitergewicht?", "Biomechanische Studien (u. a. Powell et al. 2008; Dyson et al. 2020) zeigen, dass bis 15 % des gesunden Pferdegewichts (Reiter inkl. Sattelzeug) gut toleriert werden, 15–20 % stark von Trainingszustand und Sattelpassform abhängen und über 20 % häufiger mit Gangunreinheiten und Unbehagen einhergehen."],
    ], "Pferde-Rechner: häufige Fragen");

    emitDe(
      "de/rechner/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferde-Rechner: Hands in cm, Gewicht, Deckengröße, Alter & Reitergewicht | Pferderassen-Atlas",
        description: "Fünf Pferde-Rechner: Hands-cm-Umrechner, Gewichtsrechner, EU/US/UK-Deckengrößen, Pferdealter mit Zahnalter sowie Reiter-Pferd-Gewichtsverhältnis.",
        ogImage: `/${ogRel}`,
        ogAlt: "Pferde-Rechner für Hands, Gewicht, Deckengröße, Alter und Reitergewicht",
        scripts: ["/js/calculators.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Praktische Pferde- &amp; Reiter-Rechner</h1>
  <p class="lede">Fünf wissenschaftlich fundierte Werkzeuge an einem Ort: Hands in cm umrechnen, Pferdegewicht ohne Waage berechnen, EU/US/UK-Deckengrößen finden, Pferdealter samt Zahnalter prüfen und das Reiter-Pferd-Verhältnis maßstabsgetreu visualisieren.</p>
</header>

<div id="calc-studio"><noscript><p class="card">Bitte aktiviere JavaScript, um die interaktiven Pferde-Rechner zu nutzen.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Wissenschaftliche Quellen &amp; Formeln</h2>
  <ul class="link-list">
    ${CALCULATORS.CALC_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Weiter entdecken: <a href="/de/">Interaktiver Pferderassen-Größenvergleich →</a> · <a href="/de/anatomie/">Pferde-Anatomie &amp; Huf-Labor</a> · <a href="/de/stammbaum/">Stammbaum der ${N} Pferderassen</a></p>
${faq.html}
<script>window.CALC_DATA=${JSON.stringify(calcPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Pferde- & Reiter-Rechner", url: SITE + url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  {
    const url = "/de/stammbaum/";
    const cr = crumbs([["/de/", "Start"], ["/de/rassen/", "Rassen"], [url, "Stammbaum"]]);
    const linPayload = {
      groups: LINEAGE.LINEAGE_GROUPS.map((g) => ({
        id: g.id, color: g.color, name: g.de.name, short: g.de.short, summary: g.de.summary, breeds: g.breeds,
      })),
      parents: LINEAGE.BREED_PARENTS,
      breeds: BREEDS.map((b) => ({
        id: b.id, name: n(b), url: breedUrlDe(b), height: fmtDe.height(b), origin: BREED_META_DE[b.id].origin,
      })),
    };
    const ogRel = "img/og/de/stammbaum/pferderassen-stammbaum.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferderassen-Stammbaum",
      lines: [[`Alle ${N} Rassen in 8 Hauptlinien`, "fact"], ["Araber · Iberer · Vollblut · Warmblut · Kaltblut · Ponys", "small"]],
      horses: ["arabian", "andalusian", "thoroughbred", "hanoverian", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Haben alle modernen Hauspferderassen denselben Ursprung?", "Alte-DNA-Studien in Nature (Librado et al., 2021) zeigen, dass sämtliche modernen Hauspferderassen aus der sogenannten DOM2-Linie stammen, die sich ab etwa 2200 v. Chr. aus der Pontisch-Kaspischen Steppe (Wolga-Don-Gebiet) ausbreitete. Das Przewalski-Pferd gehört zu einer eigenständigen Schwesterlinie."],
      ["Welche Pferderassen haben die meisten anderen Rassen mitgeprägt?", `Unter den ${N} Rassen im Pferderassen-Atlas erscheinen das Englische Vollblut, der Araber, der Andalusier (PRE) und der Trakehner am häufigsten als dokumentierte Gründerrassen – für Sportwarmblüter, amerikanische Reit- und Gangpferde sowie europäische Barockrassen.`],
      ["Ist ein Rassen-Stammbaum rein biologisch oder historisch?", "Pferderassen entstehen durch gezielte menschliche Zuchtwahl und regelmäßige Einkreuzungen – ihre Beziehungen bilden daher ein vernetztes Geflecht statt eines starren Arten-Stammbaums. Unser Explorer verbindet genetische Cluster (Petersen et al., 2013) mit dokumentierten Stutbuch-Kreuzungen."],
    ], "Stammbaum der Pferderassen: häufige Fragen");

    emitDe(
      "de/stammbaum/index.html",
      url,
      pageDe({
        url,
        current: "/de/rassen/",
        title: `Stammbaum der Pferderassen: Wie alle ${N} Rassen verwandt sind | Pferderassen-Atlas`,
        description: `Interaktiver Stammbaum aller ${N} Pferderassen in 8 Hauptlinien: von Araber, Iberer und Vollblut über Sportwarmblüter und Kaltblüter bis zu Urponys.`,
        ogImage: `/${ogRel}`,
        ogAlt: `Interaktiver Stammbaum aller ${N} Pferderassen in 8 Hauptlinien`,
        scripts: ["/js/lineage-tree.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Stammbaum &amp; Abstammungslinien der Pferderassen</h1>
  <p class="lede">Entdecke, wie alle ${N} Pferde- und Ponyrassen aus der Pontisch-Kaspischen Steppe (DOM2, ca. 2200 v. Chr.) in 8 Hauptlinien zusammenhängen – und klicke jede beliebige Rasse an, um ihre dokumentierten Vorfahren und Nachfahren zu erkunden.</p>
</header>

<div id="lineage-studio"><noscript><p class="card">Bitte aktiviere JavaScript, um den interaktiven Rassen-Stammbaum zu nutzen.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Genetische &amp; züchterische Quellen</h2>
  <ul class="link-list">
    ${LINEAGE.LINEAGE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Hintergrund lesen: <a href="/de/ratgeber/geschichte-des-pferdes/">Woher das Pferd kommt und wie es gezähmt wurde →</a> · <a href="/de/herkunft/">Weltkarte der Pferderassen</a> · <a href="/de/wildpferde/przewalski-pferd/">Przewalski-Pferd</a></p>
${faq.html}
<script>window.LINEAGE_DATA=${JSON.stringify(linPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Stammbaum der Pferderassen", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  {
    const url = "/de/ueber-uns/";
    const cr = crumbs([["/de/", "Start"], [url, "Methodik & Quellen"]]);
    const primaryCount = BREEDS.filter((b) => (b.sources || []).some((s) => s[1] && !s[1].includes("wikipedia.org"))).length;
    const wikiOnlyCount = N - primaryCount;
    const weightCount = BREEDS.filter((b) => b.weight).length;
    const photoCount = BREEDS.filter((b) => b.photo).length;

    emitDe(
      "de/ueber-uns/index.html",
      url,
      pageDe({
        url,
        current: "",
        title: "Methodik, Quellenstandards & Korrekturen | Pferderassen-Atlas",
        description: "Wie Pferderassen-Atlas Maße, Genetik und Biomechanik über Zuchtverbände, Fachstudien und transparente Quellenstufen prüft – plus Korrekturhinweise.",
        body: `${cr.html}
<header class="page-head">
  <h1>Redaktionelle Methodik &amp; Quellenstandards</h1>
  <p class="lede">Pferderassen-Atlas ist ein unabhängiges visuelles Nachschlagewerk von MILIVON. Jede Maßangabe, Farbgenetik-Regel, Gangart und historische Aussage ist mit einer konkreten Quelle verknüpft – und wo belastbare Zahlen fehlen, sagen wir es offen, statt zu schätzen.</p>
</header>

<section class="facts" aria-label="Aktuelle Datenbasis">
  <div class="fact"><span class="fact-k">Dokumentierte Rassen</span><span class="fact-v">${N} Rassen + 1 Wildpferd</span><span class="fact-sub">100 % mit belegten Quellen</span></div>
  <div class="fact"><span class="fact-k">Zuchtverbände &amp; Primärquellen</span><span class="fact-v">${primaryCount} von ${N} Rassen (${Math.round((primaryCount / N) * 100)} %)</span><span class="fact-sub">${wikiOnlyCount} derzeit über Wikipedia gegengeprüft</span></div>
  <div class="fact"><span class="fact-k">Belegte Rassegewichte</span><span class="fact-v">${weightCount} von ${N} Rassen</span><span class="fact-sub">${N - weightCount} bewusst ohne unbelegte Schätzung</span></div>
  <div class="fact"><span class="fact-k">Frei lizenzierte Rassefotos</span><span class="fact-v">${photoCount} Wikimedia-Commons-Fotos</span><span class="fact-sub">Vollständig nachgewiesen unter Bildnachweise</span></div>
</section>

<article class="card prose prose-wide">
  <h2>Unser 3-Stufen-Quellenmodell</h2>
  <p>Wir ziehen Primärquellen und Fachliteratur jederzeit sekundären Übersichten vor und weisen jede Quelle direkt auf der jeweiligen Seite aus:</p>
  <div class="tier-grid">
    <div class="tier-card">
      <span class="anat-badge" style="background:#15803d;">Stufe 1 · Primärquelle</span>
      <h3>Zuchtverbände, Stutbücher &amp; Fachstudien</h3>
      <p>Offizielle Zuchtverbände (z. B. Shire Horse Society, AQHA, ANCCE, FEIF, KWPN, APSL, Westfälisches Pferdestammbuch), Sportverbände (FEI, USEF, FN), Genetiklabore (UC Davis VGL), Nationalparkbehörden und begutachtete Fachzeitschriften (<em>Nature</em>, <em>Science</em>, <em>PLoS ONE</em>, <em>Equine Veterinary Journal</em>).</p>
    </div>
    <div class="tier-card">
      <span class="anat-badge" style="background:#2f6db5;">Stufe 2 · Wissenschaft &amp; Datenbanken</span>
      <h3>Universitäten &amp; Fachdatenbanken</h3>
      <p>Veröffentlichte Referenztabellen von Universitäten und Laboren (Equi-Analytical, Extension Horses, Oklahoma State Breeds of Livestock), UN-FAO-DAD-IS-Zuchtdaten sowie Standard-Enzyklopädien.</p>
    </div>
    <div class="tier-card">
      <span class="anat-badge" style="background:#9e6717;">Stufe 3 · Gegengeprüfte Sekundärquelle</span>
      <h3>Mehrsprachige Wikipedia (offen gekennzeichnet)</h3>
      <p>Wird bei selteneren Regionalrassen genutzt, deren offizielle Zuchtstandards nicht frei zugänglich online stehen. Widersprechen sich Quellen, weisen wir darauf hin – und rüsten schrittweise auf Stufe-1-Stutbücher um.</p>
    </div>
  </div>

  <h2>Wie unsere Maßstabsgrafiken entstehen</h2>
  <ul>
    <li><strong>Messung am Widerrist:</strong> Jede Pferdesilhouette ist exakt auf ihren pixelgenauen Widerristpunkt kalibriert – identisch zur weltweiten Stockmaß-Messung in cm und Hands (1 Hand = 4 Zoll = 10,16 cm).</li>
    <li><strong>Einheitliche Grundlinie:</strong> Im Vergleichstool und auf allen Vergleichsgrafiken teilen sich Mensch und Pferde eine gemeinsame Standlinie und einen einheitlichen Pixel-pro-cm-Maßstab.</li>
    <li><strong>Transparenz bei Illustrationen:</strong> Unsere Maßstabs- und Fellfarben-Illustrationen sind KI-generierte bzw. farbabgeleitete Studio-Grafiken für eine konsistente Seitenansicht. Echte Rassefotos stammen von Wikimedia Commons unter freien Lizenzen (<a href="/de/bildnachweise/">Bildnachweise</a>).</li>
  </ul>

  <h2>Kein Ersatz für tierärztliche Beratung</h2>
  <p>Pferderassen-Atlas dient der allgemeinen Information und Bildung. Unsere Hinweise zu Erbkrankheiten (OLWS, MCOA, CSNB), der Gewichtsrechner, der Reiter-Pferd-Check und das Zahnalter fassen veröffentlichte Forschung zusammen und ersetzen <strong>niemals</strong> Tierarzt, Sattler, Hufschmied oder einen DNA-Gentest im Labor.</p>

  <h2>Korrektur oder Zuchtverband melden</h2>
  <p>Ein Zuchtstandard hat sich geändert oder du kennst eine offizielle Primärquelle für eine Rasse? Schreib uns an <a href="mailto:support@milivon.com">support@milivon.com</a> mit dem Rassenamen und einem Link zur Quelle. Geprüfte Korrekturen übernehmen wir in der deutschen und englischen Ausgabe.</p>
</article>`,
        ld: [cr.ld, { "@type": "AboutPage", name: "Redaktionelle Methodik & Quellenstandards", url: SITE + url }],
      })
    );
  }

  // ======================================================================
  // 5c. Wave 4 German: /de/bedrohte-rassen/, /de/pferdeverwandte/ & /de/einbetten/
  // ======================================================================
  {
    const url = "/de/bedrohte-rassen/";
    const cr = crumbs([["/de/", "Start"], ["/de/rassen/", "Rassen"], [url, "Bedrohte Pferderassen"]]);
    const list = CONSERVATION.CONSERVATION_LIST;
    const tiers = CONSERVATION.CONSERVATION_TIERS;
    const tierById = Object.fromEntries(tiers.map((t) => [t.id, t]));
    const ogRel = "img/og/de/bedrohte-rassen/bedrohte-pferderassen.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Bedrohte Pferderassen",
      lines: [[`${list.length} seltene Kulturrassen unter Schutzbeobachtung`, "fact"], ["RBST Watchlist · Livestock Conservancy · GEH Rote Liste", "small"]],
      horses: ["suffolk-punch", "cleveland-bay", "exmoor-pony", "caspian"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Warum sind berühmte Kaltblüter wie Shire Horse und Suffolk Punch bedroht?", "Bis Mitte des 20. Jahrhunderts arbeiteten Hunderttausende Kaltblüter in Landwirtschaft, Brauereien und Forstwirtschaft. Mit der schnellen Motorisierung brachen die Zuchtbestände innerhalb einer einzigen Generation drastisch ein."],
      ["Wie erstellen GEH, RBST und The Livestock Conservancy ihre Roten Listen?", "Die Erhaltungsorganisationen erfassen jährliche Fohleneintragungen, aktive Zuchtstuten und Hengste sowie die effektive Populationsgröße (genetische Vielfalt). Selbst weltberühmte Rassen wie Clydesdale oder Shire haben heute überraschend wenige aktive Zuchtstuten."],
      ["Können sich gefährdete Pferderassen wieder erholen?", "Ja: Zuchtprogramme, Naturschutz-Beweidung (z. B. Exmoor-Pony, Konik, Dülmener) und engagierte Züchter haben bereits mehreren Rassen wie dem Dartmoor- und Fell-Pony zu deutlich stabileren Zahlen verholfen."],
    ], "Bedrohte Pferderassen: häufige Fragen");

    const cardsHtml = list.map((c) => {
      const b = BY_ID[c.id];
      const t = tierById[c.tier];
      return `<article class="cons-card card" data-tier="${c.tier}">
        <div class="cons-head">
          <img src="/img/horses/thumb/${b.id}.webp" alt="${esc(n(b))}" width="76" height="54" loading="lazy">
          <div>
            <span class="anat-badge" style="background:${t.color};">${esc(t.de)}</span>
            <h3><a href="${breedUrlDe(b)}">${esc(n(b))}</a></h3>
            <p class="muted small" style="margin:0;">${esc(fmtDe.height(b))} · ${esc(BREED_META_DE[b.id].origin)}</p>
          </div>
        </div>
        <p class="small" style="margin:8px 0 6px;font-weight:650;color:var(--ink-2);">${esc(c.authority)}</p>
        <p class="small muted" style="margin:0;">${esc(c.de)}</p>
      </article>`;
    }).join("");

    emitDe(
      "de/bedrohte-rassen/index.html",
      url,
      pageDe({
        url,
        current: "/de/rassen/",
        title: "Bedrohte Pferderassen: Rote Liste & Watchlist (GEH, RBST, TLC) | Pferderassen-Atlas",
        description: "Bedrohte Pferderassen nach RBST, Livestock Conservancy und GEH Roter Liste: Suffolk Punch, Shire, Dülmener, Schleswiger, Schwarzwälder und Exmoor-Pony.",
        ogImage: `/${ogRel}`,
        ogAlt: "Bedrohte und seltene Pferderassen auf der Watchlist",
        body: `${cr.html}
<header class="page-head">
  <h1>Bedrohte &amp; seltene Pferderassen</h1>
  <p class="lede">Mechanisierung und Spezialisierung im Sport brachten viele alte Arbeits-, Kutsch- und Robustrassen an den Rand des Verschwindens. Hier findest du ${list.length} Rassen unseres Atlas, die auf den offiziellen Listen von GEH (Deutschland), RBST (Großbritannien) und The Livestock Conservancy (USA) stehen.</p>
</header>

<section class="card">
  <div class="atlas-toolbar" style="margin-bottom:0;">
    <div class="atlas-ctl-group">
      <span class="control-label">Nach Gefährdungsstufe filtern</span>
      <div class="presets" id="cons-filters">
        <button type="button" data-tf="all" aria-pressed="true">Alle (${list.length})</button>
        ${tiers.map((t) => `<button type="button" data-tf="${t.id}" aria-pressed="false">${esc(t.de)} (${list.filter((x) => x.tier === t.id).length})</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<div class="cons-grid" id="cons-grid">${cardsHtml}</div>

<section class="card" style="margin-top:18px;">
  <h2>Offizielle Rote Listen &amp; Quellen</h2>
  <ul class="link-list">
    ${CONSERVATION.CONSERVATION_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Weiter entdecken: <a href="/de/wildpferde/przewalski-pferd/">Przewalski-Pferd (aus Zoos gerettet) →</a> · <a href="/de/stammbaum/">Stammbaum der Pferderassen</a> · <a href="/de/herkunft/">Weltkarte der Pferderassen</a></p>
${faq.html}
<script>(function(){var b=document.querySelectorAll('#cons-filters button'),c=document.querySelectorAll('#cons-grid .cons-card');b.forEach(function(btn){btn.addEventListener('click',function(){var f=btn.dataset.tf;b.forEach(function(x){x.setAttribute('aria-pressed',String(x===btn));});c.forEach(function(card){card.hidden=f!=='all'&&card.dataset.tier!==f;});});});})();</script>`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  {
    const url = "/de/pferdeverwandte/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Esel, Maultiere & Zebras"]]);
    const ogRel = "img/og/de/pferdeverwandte/pferdeverwandte-equiden.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferde, Esel, Maultiere & Zebras",
      lines: [["Die Familie Equidae: Schulterhöhe & Chromosomen (32–66)", "fact"], ["Plus ausgestorbene Equiden: Tarpan, Quagga & Eiszeitpferde", "small"]],
      horses: [
        ogHorse({ id: WILD[0].id, name: WILD[0].nameDe, draw: WILD[0].draw }, COLORS[0], false),
        ...["mongolian", "arabian", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i + 1], false), name: n(BY_ID[id]) })),
      ],
    });
    const faq = faqBlock([
      ["Was ist der Unterschied zwischen Maultier und Maulesel?", "Ein Maultier entsteht aus Eselhengst × Pferdestute; ein Maulesel aus Pferdehengst × Eselstute. Maultiere sind deutlich häufiger und in der Regel größer, da die Pferdestute größere Fohlen austrägt."],
      ["Warum sind Maultiere fast immer unfruchtbar?", "Hauspferde haben 64 Chromosomen (32 Paare), Hausesel 62 (31 Paare). Ihre Nachkommen besitzen 63 Chromosomen. Durch die ungerade, strukturell abweichende Zahl können sich die Chromosomen bei der Keimzellbildung kaum regulär paaren."],
      ["Wie viele Chromosomen haben Zebras im Vergleich zum Pferd?", "Innerhalb derselben Gattung Equus schwankt die Chromosomenzahl enorm: Bergzebra 32, Steppenzebra 44, Grevyzebra 46, Asiatischer Wildesel 52–56, Esel 62, Hauspferd 64 und Przewalski-Pferd 66."],
    ], "Pferdeverwandte, Maultiere & Zebras: häufige Fragen");

    emitDe(
      "de/pferdeverwandte/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Esel, Maultiere, Zebras & ausgestorbene Equiden: Die Pferdefamilie | Pferderassen-Atlas",
        description: "Pferde im Vergleich zu Eseln, Maultieren, Zebras, Wildeseln und ausgestorbenen Equiden (Tarpan, Quagga): Schulterhöhe, Chromosomen (32–66) & IUCN-Status.",
        ogImage: `/${ogRel}`,
        ogAlt: "Pferdeverwandte – Pferde, Esel, Maultiere, Zebras und ausgestorbene Equiden im Vergleich",
        body: `${cr.html}
<header class="page-head">
  <h1>Esel, Maultiere, Zebras &amp; ausgestorbene Equiden</h1>
  <p class="lede">Jedes Hauspferd gehört zu einer kompakten biologischen Familie – den <strong>Pferden (Equidae, Gattung <em>Equus</em>)</strong> – gemeinsam mit Eseln, Wildeseln, drei Zebraarten und dem Przewalski-Pferd. Vergleiche Schulterhöhen, Chromosomenzahlen (32 bis 66) und ausgestorbene Verwandte.</p>
</header>

${EQUIDS.renderEquidScaleChart("de")}

<section class="card">
  <h2>Alle lebenden Equiden &amp; Hybriden im Überblick</h2>
  <div class="table-scroll"><table class="data-table">
    <thead><tr><th>Art / Hybrid</th><th>Wissenschaftlicher Name</th><th>Chromosomen (2n)</th><th>Schulterhöhe</th><th>IUCN-Status</th></tr></thead>
    <tbody>
      ${EQUIDS.EQUID_SPECIES.map((e) => `<tr><td class="breed">${e.linkDe ? `<a href="${e.linkDe}">${esc(e.de.name)}</a>` : esc(e.de.name)}</td><td><em>${esc(e.latin)}</em></td><td><strong>${esc(e.chrom)}</strong></td><td>${esc(e.hRange)}</td><td>${esc(e.iucnDe)}</td></tr>`).join("")}
    </tbody>
  </table></div>
</section>

<h2 class="sec-h">Lebende Arten &amp; Hybriden</h2>
<div class="equid-grid">
  ${EQUIDS.EQUID_SPECIES.map((e) => `<article class="equid-card card">
    <div class="colour-card-top">
      <h3 style="margin:0;font-family:var(--font-display);font-size:19px;">${e.linkDe ? `<a href="${e.linkDe}">${esc(e.de.name)}</a>` : esc(e.de.name)}</h3>
      <span class="geno-pill">2n = ${esc(e.chrom)}</span>
    </div>
    <p class="small muted" style="margin:2px 0 8px;"><em>${esc(e.latin)}</em> · ${esc(e.hRange)} · ${esc(e.iucnDe)}</p>
    <p class="small" style="margin:0 0 6px;font-weight:650;">${esc(e.de.role)}</p>
    <p class="small muted" style="margin:0;">${esc(e.de.note)}</p>
  </article>`).join("")}
</div>

<h2 class="sec-h">Berühmte ausgestorbene Equiden</h2>
<div class="equid-grid">
  ${EQUIDS.EXTINCT_EQUIDS.map((x) => `<article class="equid-card card">
    <h3 style="margin:0 0 3px;font-family:var(--font-display);font-size:19px;">${esc(x.de.name)}</h3>
    <p class="small muted" style="margin:0 0 8px;"><em>${esc(x.latin)}</em> · ${esc(x.whenDe)}</p>
    <p class="small muted" style="margin:0;">${esc(x.de.text)}</p>
  </article>`).join("")}
</div>

<section class="card" style="margin-top:18px;">
  <h2>Wissenschaftliche Primärquellen</h2>
  <ul class="link-list">
    ${EQUIDS.EQUID_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Weiter entdecken: <a href="/de/wildpferde/przewalski-pferd/">Przewalski-Pferd →</a> · <a href="/de/ratgeber/geschichte-des-pferdes/">Geschichte &amp; Evolution des Pferdes</a> · <a href="/de/stammbaum/">Stammbaum der Pferderassen</a></p>
${faq.html}`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  {
    const url = "/de/einbetten/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Widget & Druck-Poster"]]);
    const embedPayload = {
      breeds: [...byNameDe].map((b) => ({ id: b.id, name: n(b), draw: b.draw })),
    };
    const posters = [
      { title: "Körperteile des Pferdes (32 Punkte + Huf-Querschnitt)", url: "/de/anatomie/", desc: "Übersichtliches Lernblatt für Reitabzeichen, Reitschule und Stallgasse mit nummerierten Anatomiepunkten." },
      { title: "Hands (hh) in cm Umrechnungstabelle", url: "/de/ratgeber/stockmass-hand-in-cm-tabelle/", desc: "Kompakte Wandtabelle von 8.0 hh (81 cm) bis 20.0 hh (203 cm) inklusive 148-cm-Ponygrenze." },
      { title: "Kopf- & Beinabzeichen beim Pferd (14 Grafiken)", url: "/de/fellfarben/abzeichen/", desc: "Stern, Strich, Blesse, Schnippe, Laterne, Krone, Fessel, Socke und Stiefel auf einen Blick." },
      { title: "18 illustrierte Pferde-Fellfarben & Genetik", url: "/de/fellfarben/", desc: "Visuelle Übersicht nach Farbfamilien samt Genotyp-Kürzeln (MC1R, ASIP, Cream, Dun, Silver, Grey)." },
      { title: `Stammbaum aller ${N} Pferderassen`, url: "/de/stammbaum/", desc: "Grafische Übersicht aller 8 historischen Hauptlinien seit der DOM2-Domestikation." },
    ];

    emitDe(
      "de/einbetten/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferde-Größenvergleich einbetten (Widget) & Druck-Poster | Pferderassen-Atlas",
        description: "Kostenloses Pferde-Größenvergleich-Widget für Websites & Blogs einbetten sowie druckfreundliche Stall- und Lernposter zu Pferde-Anatomie und Abzeichen.",
        scripts: ["/js/embed-builder.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Größenvergleich-Widget &amp; druckfreundliche Lernposter</h1>
  <p class="lede">Bette kostenlos einen maßstabsgetreuen Pferderassen-Vergleich auf deinem Reitblog, Zuchtverein oder Hof ein – oder drucke werbefreie Lernblätter für Stall, Reitabzeichen und Unterricht.</p>
</header>

<div id="embed-builder"><noscript><p class="card">Bitte aktiviere JavaScript, um das Einbettungs-Widget zu konfigurieren.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Druckfreundliche Stall- &amp; Lernblätter (DIN A4)</h2>
  <p class="muted small" style="margin-top:-4px;">Jede dieser Seiten enthält ein eigenes Druck-Stylesheet ohne Kopfzeile und Fußzeile – einfach öffnen und <strong>Strg+P / ⌘P</strong> drücken (oder als PDF sichern).</p>
  <div class="poster-grid">
    ${posters.map((p) => `<a class="poster-card" href="${p.url}"><strong>${esc(p.title)}</strong><span>${esc(p.desc)}</span><span class="poster-cta">Druckansicht öffnen →</span></a>`).join("")}
  </div>
</section>

<script>window.EMBED_DATA=${JSON.stringify(embedPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [cr.ld],
      })
    );
  }

  // ======================================================================
  // 5d. Wave 5 German: /de/rassenfinder/ & /de/erbkrankheiten/
  // ======================================================================
  {
    const url = "/de/rassenfinder/";
    const cr = crumbs([["/de/", "Start"], ["/de/rassen/", "Rassen"], [url, "Rassenfinder"]]);
    const colourMap = {};
    for (const c of COLOURS) {
      const ids = new Set([...breedsIn(c, BREEDS).map((x) => x.id), ...mayAlso(c, BREEDS).map((x) => x.id)]);
      for (const id of ids) {
        if (!colourMap[id]) colourMap[id] = [];
        colourMap[id].push(c.id);
      }
    }
    const payload = {
      colours: COLOURS.map((c) => ({ id: c.id, name: COLOURS_DE[c.id].name })),
      breeds: BREEDS.map((b) => ({
        id: b.id,
        name: n(b),
        url: breedUrlDe(b),
        draw: b.draw,
        height: fmtDe.height(b),
        weight: b.weight ? fmtDe.weight(b) : "",
        origin: BREED_META_DE[b.id].origin,
        continent: breedContinent(b),
        tags: breedDisciplineTags(b),
        gaited: GAITED_IDS.has(b.id),
        colours: colourMap[b.id] || [],
        rareTier: CONSERVATION.CONSERVATION_BY_ID[b.id] ? CONSERVATION.CONSERVATION_BY_ID[b.id].tier : null,
        primary: (b.sources || []).some((s) => s[1] && !s[1].includes("wikipedia.org")),
      })),
    };
    const ogRel = "img/og/de/rassenfinder/pferderassen-finder.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferderassen-Finder",
      lines: [[`Alle ${N} Rassen nach Größe, Gangart & Einsatz filtern`, "fact"], ["Fellfarbe · Kontinent · Rote Liste", "small"]],
      horses: ["welsh-pony", "icelandic", "quarter-horse", "hanoverian"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Nach welchen Kriterien filtert der Pferderassen-Finder?", `Alle Filter greifen direkt auf unsere geprüften Daten zu allen ${N} Rassen zu: Stockmaß, Einsatzzweck, Gangpferde-Merkmale (DMRT3), 18 Fellfarben, Herkunftskontinent und Gefährdungsstatus (GEH, RBST, TLC).`],
      ["Kann ich meine Treffer direkt maßstabsgetreu vergleichen?", "Ja – ab zwei passenden Rassen öffnet der Button ‚Top-Treffer im Größentool vergleichen‘ deine Auswahl sofort nebeneinander neben einem Menschen."],
    ], "Pferderassen-Finder: häufige Fragen");

    emitDe(
      "de/rassenfinder/index.html",
      url,
      pageDe({
        url,
        current: "/de/rassen/",
        title: `Pferderassen-Finder: Alle ${N} Rassen nach Größe, Gangart & Reitweise filtern | Pferderassen-Atlas`,
        description: `Finde aus ${N} Pferde- und Ponyrassen die passende Rasse nach Stockmaß, Reitweise, Gangpferd, Fellfarbe, Kontinent und Seltenheit – plus Größenvergleich.`,
        ogImage: `/${ogRel}`,
        ogAlt: `Interaktiver Pferderassen-Finder für alle ${N} Rassen`,
        scripts: ["/js/breed-finder.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Interaktiver Pferderassen-Finder</h1>
  <p class="lede">Filtere alle ${N} Pferde- und Ponyrassen nach Stockmaß, Reitweise, weichem Viertakt (Gangpferd), Fellfarbe, Kontinent oder Schutzstatus – und vergleiche deine Favoriten direkt im Maßstab.</p>
</header>

<div id="finder-studio"><noscript><p class="card">Bitte aktiviere JavaScript für den interaktiven Rassenfinder oder <a href="/de/rassen/">entdecke alle ${N} Rassen von A–Z</a>.</p></noscript></div>

<p class="inline-links" style="margin-top:20px;">Nützliche Tools: <a href="/de/rechner/#tab=rider">Reiter-Pferd-Gewichts- &amp; Größencheck →</a> · <a href="/de/gangarten/">Animiertes Gangarten-Labor</a> · <a href="/de/stammbaum/">Rassen-Stammbaum</a></p>
${faq.html}
<script>window.FINDER_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interaktiver Pferderassen-Finder", url: SITE + url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  {
    const url = "/de/erbkrankheiten/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Gentests & Erbkrankheiten"]]);
    const groups = GENETICS_HEALTH.PANEL_GROUPS;
    const conds = GENETICS_HEALTH.GENETIC_CONDITIONS;
    const gById = Object.fromEntries(groups.map((g) => [g.id, g]));
    const ogRel = "img/og/de/erbkrankheiten/pferde-gentests.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferde-Gentests & Erbkrankheiten",
      lines: [["6-Panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM) · WFFS", "fact"], ["Araber CA/SCID · Friesen-Panel · OLWS, MCOA & CSNB", "small"]],
      horses: ["quarter-horse", "hanoverian", "arabian", "friesian"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Was umfasst der 6-Panel-Gentest bei Quarter Horses?", "Das aktuelle 6-Panel (UC Davis VGL / AQHA) prüft auf HYPP (SCN4A), PSSM1 (GYS1), GBED (GBE1), HERDA (PPIB), MH (RYR1) und MYHM/IMM (MYH1). Bei gescheckten Westernpferden wird häufig zusätzlich auf Frame Overo / OLWS (EDNRB) getestet."],
      ["Darf man mit einem gesunden Träger von WFFS oder GBED züchten?", "Bei rein rezessiven Erbkrankheiten (WFFS, GBED, HERDA, CA, SCID, Friesen-Zwergwuchs) sind einfache Träger (N/Mutation) klinisch kerngesund. Wird ein Träger ausschließlich mit einem N/N-getesteten Partner verpaart, entstehen keine erkrankten Fohlen, während die genetische Vielfalt der Rasse erhalten bleibt."],
      ["Ersetzt diese Übersicht eine tierärztliche Zuchtberatung?", "Nein. Alle Inhalte fassen veröffentlichte genetische Fachliteratur und Laborbeschreibungen zur allgemeinen Information zusammen und ersetzen niemals einen akkreditierten DNA-Test oder tierärztliche Beratung."],
    ], "Pferde-Gentests: häufige Fragen");

    emitDe(
      "de/erbkrankheiten/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferde-Gentests & Erbkrankheiten: 6-Panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM) & WFFS | Pferderassen-Atlas",
        description: "Leitfaden zu Pferde-Gentests: 6-Panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM), Warmblut-WFFS, Araber CA/SCID, Friesen-Panel sowie OLWS, MCOA und CSNB.",
        ogImage: `/${ogRel}`,
        ogAlt: "Pferde-Gentests und Erbkrankheiten im Überblick",
        body: `${cr.html}
<header class="page-head">
  <h1>Pferde-Gentests &amp; Erbkrankheiten</h1>
  <p class="lede">Ein verständlicher, fachlich belegter Überblick über die 12 wichtigsten genetisch testbaren Erbkrankheiten bei Pferden (auf Basis von UC Davis VGL und Fachstudien) – vom Western-6-Panel über Warmblut-WFFS bis zu fellfarben-gekoppelten Genen.</p>
</header>

<aside class="alert-warn"><strong>Nur zur allgemeinen Information:</strong> Diese Übersicht fasst wissenschaftliche Fachliteratur und Labor-Testprofile zusammen. Für Zucht- oder Gesundheitsentscheidungen bitte stets akkreditierte DNA-Labore und eine Tierärztin oder einen Tierarzt hinzuziehen.</aside>

<section class="card">
  <div class="atlas-toolbar" style="margin-bottom:0;">
    <div class="atlas-ctl-group">
      <span class="control-label">Nach Rasse-Panel filtern</span>
      <div class="presets" id="gen-filters">
        <button type="button" data-gf="all" aria-pressed="true">Alle Panels (${conds.length})</button>
        ${groups.map((g) => `<button type="button" data-gf="${g.id}" aria-pressed="false">${esc(g.de)} (${conds.filter((c) => c.group === g.id).length})</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<div class="gen-grid" id="gen-grid">
  ${conds.map((c) => {
    const g = gById[c.group];
    const links = c.breeds.filter((id) => BY_ID[id]).map((id) => `<a href="${breedUrlDe(BY_ID[id])}">${esc(n(BY_ID[id]))}</a>`).join(" · ");
    return `<article class="gen-card card" data-group="${c.group}">
      <div class="colour-card-top">
        <span class="anat-badge" style="background:${g.color};">${esc(c.code)}</span>
        <span class="geno-pill">${esc(c.gene)}</span>
      </div>
      <h2 style="margin:8px 0 4px;font-size:19px;">${esc(c.de.name)}</h2>
      <p class="small" style="margin:0 0 8px;font-weight:650;color:var(--ink-2);">${esc(c.modeDe)}</p>
      <p class="small muted" style="margin:0 0 8px;">${esc(c.de.summary)}</p>
      <p class="small" style="margin:0 0 10px;line-height:1.45;"><strong>Zuchthinweis:</strong> ${esc(c.de.breeding)}</p>
      <p class="small muted" style="margin:0;border-top:1px solid var(--line);padding-top:8px;"><strong>Wichtige Rassen:</strong> ${links}</p>
    </article>`;
  }).join("")}
</div>

<section class="card" style="margin-top:18px;">
  <h2>Testergebnisse richtig lesen (N/N, Träger, Betroffen)</h2>
  <div class="table-scroll"><table class="data-table">
    <thead><tr><th>Laborbefund</th><th>Bedeutung</th><th>Rezessiver Erbgang (z. B. WFFS, GBED, HERDA)</th><th>Dominanter Erbgang (z. B. HYPP, PSSM1, MH)</th></tr></thead>
    <tbody>
      <tr><td><strong>N/N</strong></td><td>Frei (reinerbig normal)</td><td>Gesund; vererbt die Mutation nicht weiter</td><td>Frei; vererbt die Mutation nicht weiter</td></tr>
      <tr><td><strong>N/Mutation</strong></td><td>Träger (mischerbig)</td><td>Klinisch gesund; 50 % Weitergabe – nur mit N/N verpaaren</td><td>Kann Symptome zeigen; 50 % Weitergabe</td></tr>
      <tr><td><strong>Mut/Mut</strong></td><td>Reinerbig betroffen</td><td>Erkrankt (bei WFFS, GBED, SCID, OLWS tödlich)</td><td>Erkrankt (oft schwer); 100 % Weitergabe</td></tr>
    </tbody>
  </table></div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Primärquellen &amp; Genetiklabore</h2>
  <ul class="link-list">
    ${GENETICS_HEALTH.GENETICS_HEALTH_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Passendes Genetik-Tool: <a href="/de/fellfarben/farbrechner/">Fohlenfarben-Rechner mit OLWS/MCOA/CSNB-Check →</a> · <a href="/de/fellfarben/">Alle 18 Pferde-Fellfarben</a> · <a href="/de/ueber-uns/">Methodik &amp; Quellen</a></p>
${faq.html}
<script>(function(){var b=document.querySelectorAll('#gen-filters button'),c=document.querySelectorAll('#gen-grid .gen-card');b.forEach(function(btn){btn.addEventListener('click',function(){var f=btn.dataset.gf;b.forEach(function(x){x.setAttribute('aria-pressed',String(x===btn));});c.forEach(function(card){card.hidden=f!=='all'&&card.dataset.group!==f;});});});})();</script>`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  // ======================================================================
  // 5e. Wave 6 German: /de/ausruestung/ (Sattel & Trense Labor)
  // ======================================================================
  {
    const url = "/de/ausruestung/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Sattel & Trense"]]);
    const tackPayload = {
      sets: TACK.TACK_SETS.map((s) => ({
        id: s.id,
        name: s.de.name,
        short: s.de.short,
        color: s.id === "english" ? "#a7421d" : s.id === "western" ? "#8c5222" : "#2f6db5",
        svg: TACK.renderTackSvg(s.id, "de"),
        points: s.points.map((p) => ({ id: p.id, n: p.n, name: p.de.name, role: p.de.role, note: p.de.note })),
      })),
    };
    const ogRel = "img/og/de/ausruestung/sattel-und-trense.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Sattel & Trense (Quiz)",
      lines: [["Englischsattel · Westernsattel · Trense (31 Teile)", "fact"], ["Gebissarten · Passform · Reitabzeichen-Quiz", "small"]],
      horses: ["quarter-horse", "hanoverian", "thoroughbred", "arabian"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Was ist der Hauptunterschied zwischen Englisch- und Westernsattel?", "Ein englischer Sattel ist leicht und eng am Pferd gebaut, um feine Sitz- und Schenkelhilfen in Dressur, Springen und Vielseitigkeit zu ermöglichen. Ein Westernsattel hat einen stabilen Baum mit Horn, großem Skirt und breiten Fendern für lange Ranch- und Wanderritte sowie Rinderarbeit."],
      ["Wie fest dürfen Nasenriemen und Kehlriemen verschnallt werden?", "Nach FN-, FEI- und BHS-Tierschutzrichtlinien müssen zwischen Nasenrücken und Reithalfter stets zwei Finger aufrecht passen; beim Kehlriemen eine ganze Handbreit (vier Finger), damit Atmung und Kautätigkeit frei bleiben."],
      ["Worin unterscheiden sich Wassertrense und Kandare?", "Eine Wassertrense wirkt direkt im Verhältnis 1:1 auf Zunge, Laden und Maulwinkel ohne Hebel. Eine Kandare vervielfacht die Zügelhilfe über seitliche Anzüge und Kinnkette und gehört nur in erfahrene Reiterhände."],
    ], "Sattel, Trense & Gebisse: häufige Fragen");

    emitDe(
      "de/ausruestung/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Teile von Sattel & Trense: Interaktives Lernlabor & Reitabzeichen-Quiz | Pferderassen-Atlas",
        description: "Teile von Englischsattel, Westernsattel und Trense interaktiv lernen: klickbare Grafiken, Gebissarten-Übersicht und Reitabzeichen-Quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Teile von Englischsattel, Westernsattel und Trense interaktiv",
        scripts: ["/js/tack-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Teile von Sattel &amp; Trense: Interaktives Lernlabor</h1>
  <p class="lede">Wechsle zwischen Englischem Sattel (12 Teile), Westernsattel (10 Teile) und Englischer Trense (9 Teile), klicke jedes nummerierte Teil für Passform- und Tierschutzhintergründe an oder starte das Reitabzeichen-Quiz.</p>
</header>

<div id="tack-studio"><noscript><p class="card">Bitte aktiviere JavaScript für das interaktive Sattel- und Trensen-Lernlabor.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Gebissarten &amp; ihre Wirkungsweise</h2>
  <div class="tier-grid" style="margin-top:10px;">
    ${TACK.BIT_TYPES.map((bt) => `<article class="tier-card">
      <span class="geno-pill">${esc(bt.de.mech)}</span>
      <h3 style="margin:8px 0 6px;font-family:var(--font-display);font-size:18px;">${esc(bt.de.name)}</h3>
      <p class="small muted" style="margin:0;">${esc(bt.de.text)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Quellen &amp; Ausbildungsrichtlinien</h2>
  <ul class="link-list">
    ${TACK.TACK_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Weiterlernen: <a href="/de/anatomie/">Körperteile des Pferdes (32 Anatomiepunkte &amp; Huf-Quiz) →</a> · <a href="/de/rechner/#tab=blanket">Pferdedecken-Größenrechner</a> · <a href="/de/einbetten/">Druckfreundliche Lernblätter</a></p>
${faq.html}
<script>window.TACK_DATA=${JSON.stringify(tackPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interaktives Sattel- & Trensen-Lernlabor", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 8 German: /de/gesundheit-werte/ ---
  {
    const url = "/de/gesundheit-werte/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Vitalwerte & BCS"]]);
    const payload = {
      scores: VITALS.HENNEKE_SCORES.map((s) => ({ n: s.n, band: s.band, color: s.color, short: s.de.short, label: s.de.label, desc: s.de.desc })),
    };
    const ogRel = "img/og/de/gesundheit-werte/pferde-vitalwerte-bcs.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferde-Vitalwerte & BCS (1–9)",
      lines: [["Normale PAT-Werte, Schleimhäute & Darmgeräusche", "fact"], ["Interaktiver Henneke-BCS · NRC Heu- & Wasserbedarf", "small"]],
      horses: ["quarter-horse", "arabian", "hanoverian", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Wie lauten die normalen PAT-Werte (Puls, Atmung, Temperatur) beim Pferd?", "Beim gesunden ausgewachsenen Pferd in Ruhe liegen die Richtwerte (AAEP) bei 37,2–38,3 °C Körpertemperatur, 28–44 Pulsschlägen pro Minute und 8–16 Atemzügen pro Minute."],
      ["Welcher Henneke Body Condition Score gilt beim Pferd als ideal?", "Auf der neunstufigen Henneke-Skala (1983) gelten Werte zwischen 5 (Normal/Ideal) und 6 (mäßig fleischig) für die meisten Reitpferde als ideal. Werte von 7–9 zeigen Übergewicht mit erhöhtem Hufrehe- und EMS-Risiko, Werte von 1–3 Untergewicht."],
      ["Wie viel Heu und Wasser braucht ein Pferd pro Tag?", "Nach NRC (2007) benötigen gesunde ausgewachsene Pferde mindestens 1,5 % ihres Körpergewichts als Raufutter-Trockenmasse (etwa 8,5–10 kg Heu bei einem 500-kg-Pferd) sowie rund 25–45 Liter frisches Wasser – bei Hitze oder schwerer Arbeit deutlich mehr."],
    ], "Pferde-Vitalwerte & Fütterung: häufige Fragen");

    emitDe(
      "de/gesundheit-werte/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferde-Vitalwerte (PAT), Henneke Body Condition Score (1–9) & Heubedarf | Pferderassen-Atlas",
        description: "Normale Pferde-Vitalwerte (Temperatur, Puls, Atmung, Schleimhäute, Darm), interaktiver Henneke Body Condition Score (1–9) und Heu-/Wasser-Richtwerte.",
        ogImage: `/${ogRel}`,
        ogAlt: "Normale Pferde-Vitalwerte (PAT), Henneke BCS 1-9 und Heubedarf",
        scripts: ["/js/vitals-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Pferde-Vitalwerte (PAT), Body Condition Score (1–9) &amp; Heubedarf</h1>
  <p class="lede">Stalltaugliche Übersicht normaler Vitalparameter ausgewachsener Pferde (AAEP), interaktiver Henneke Body Condition Score (1–9) und NRC-Richtwertrechner für täglichen Heu- und Wasserbedarf – per Strg+P / ⌘P sauber für die Sattelkammer druckbar.</p>
</header>

<aside class="alert-warn"><strong>Keine tierärztliche Beratung:</strong> Jedes Pferd hat eigene individuelle Ruhewerte – notiere die normalen PAT-Werte deines Pferdes an ruhigen Tagen und rufe bei Verdacht auf Kolik, Fieber, Schlundverstopfung oder Hufrehe sofort eine Tierärztin oder einen Tierarzt.</aside>

<section class="card">
  <h2>Normale Vitalwerte ausgewachsener Pferde (in Ruhe)</h2>
  <div class="vital-grid">
    ${VITALS.VITAL_SIGNS.map((v) => `<article class="vital-card">
      <h3>${esc(v.de.name)}</h3>
      <div class="vital-val">${esc(v.valueDe)}</div>
      <p class="small muted" style="margin:6px 0 8px;">${esc(v.de.how)}</p>
      <div class="vital-alert">⚠ ${esc(v.alertDe)}</div>
    </article>`).join("")}
  </div>
</section>

<div id="vitals-studio"><noscript><p class="card">Bitte aktiviere JavaScript für den interaktiven Henneke-BCS (1–9) und Heu-/Wasser-Rechner.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Wissenschaftliche &amp; veterinärmedizinische Quellen</h2>
  <ul class="link-list">
    ${VITALS.VITAL_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Passende Tools: <a href="/de/rechner/#tab=weight">Pferdegewicht berechnen (Carroll &amp; Huntington) →</a> · <a href="/de/anatomie/">32 Körperteile &amp; Huf-Anatomie</a> · <a href="/de/erbkrankheiten/">Pferde-Gentests &amp; Erbkrankheiten</a></p>
${faq.html}
<script>window.VITALS_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Pferde-Vitalwerte, BCS 1-9 & Raufutter-Referenz", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 10A German: /de/pferde-lexikon/ ---
  {
    const url = "/de/pferde-lexikon/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Pferde-Lexikon A–Z"]]);
    const payload = {
      cats: GLOSSARY.GLOSSARY_CATS.map((c) => ({ id: c.id, color: c.color, label: c.de })),
      terms: GLOSSARY.GLOSSARY_TERMS.map((t) => ({ id: t.id, cat: t.cat, term: t.de.term, other: t.en.term, def: t.de.def, link: t.linkDe })),
    };
    const ogRel = "img/og/de/pferde-lexikon/pferde-lexikon.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: `Pferde-Lexikon (${GLOSSARY.GLOSSARY_TERMS.length} Begriffe)`,
      lines: [["Anatomie, Gangarten, Farbgenetik, Sattelzeug & PAT", "fact"], ["Sofortsuche A–Z · Mit englischen Fachbegriffen", "small"]],
      horses: ["arabian", "hanoverian", "icelandic", "friesian"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Welche Pferdebegriffe sollte man als Einsteiger zuerst kennen?", "Am wichtigsten sind Stockmaß & Anatomie (Widerrist, Hands, Fesselkopf, Sprunggelenk, Genick), die Grundgangarten (Schritt, Trab, Galopp), Geschlechtsbezeichnungen (Stute, Hengst, Wallach, Fohlen), Sattelzeug (Wassertrense, Vorderzwiesel, Sattelgurt) und Notfall-Vitalwerte (PAT, Kolik, Hufrehe)."],
      ["Was unterscheidet Warmblut, Vollblut und Kaltblut?", "Die Begriffe beschreiben Körperbau und Temperament – nicht die Bluttemperatur: Vollblüter (Araber, Englisches Vollblut) sind schnelle, edle Dauerläufer; Kaltblüter (Shire, Percheron, Schwarzwälder) kräftige, gelassene Arbeitspferde; Warmblüter verbinden beide Welten für den Reitsport."],
      ["Wo liegt die Grenze zwischen Pony und Großpferd?", "Im internationalen Turniersport (FEI/FN) gelten Pferde bis 148 cm Stockmaß (ohne Hufeisen) als Ponys. Einige Kleinpferderassen wie Islandpferd, Fjordpferd oder Falabella werden traditionell dennoch als Pferde bezeichnet."],
    ], "Pferde-Fachbegriffe: häufige Fragen");

    emitDe(
      "de/pferde-lexikon/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: `Pferde-Lexikon A–Z: ${GLOSSARY.GLOSSARY_TERMS.length} wichtige Pferdebegriffe einfach erklärt | Pferderassen-Atlas`,
        description: `Durchsuchbares Pferde-Lexikon mit ${GLOSSARY.GLOSSARY_TERMS.length} Fachbegriffen zu Anatomie, Gangarten, Farbgenetik, Ausrüstung, PAT-Werten und Reitsport samt Englisch-Übersetzung.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Durchsuchbares Pferde-Lexikon A-Z mit 84 Fachbegriffen",
        scripts: ["/js/glossary-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Pferde-Lexikon A–Z: ${GLOSSARY.GLOSSARY_TERMS.length} wichtige Begriffe einfach erklärt</h1>
  <p class="lede">Verständliches Nachschlagewerk zu Anatomie, Gangarten, Farbgenetik, Sattelzeug, Vitalwerten und Reitsport – durchsuchbar auf Deutsch oder Englisch und direkt verknüpft mit unseren interaktiven Lernlaboren.</p>
</header>

<div id="glossary-studio"><noscript>
  <section class="card">
    <dl>${GLOSSARY.GLOSSARY_TERMS.map((t) => `<dt><strong>${esc(t.de.term)}</strong> <span class="muted">(${esc(t.en.term)})</span></dt><dd style="margin:0 0 10px;">${esc(t.de.def)}</dd>`).join("")}</dl>
  </section>
</noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Fachliche Quellen &amp; Regelwerke</h2>
  <ul class="link-list">
    ${GLOSSARY.GLOSSARY_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Weiter entdecken: <a href="/de/reitsport/">10 Reitsport-Disziplinen &amp; passende Rassen →</a> · <a href="/de/anatomie/">32 Körperteile (Anatomie-Labor)</a> · <a href="/de/gangarten/">Gangarten-Labor</a> · <a href="/de/ausruestung/">Sattel &amp; Trense Labor</a></p>
${faq.html}
<script>window.GLOSSARY_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "DefinedTermSet", name: "Pferderassen-Atlas Pferde-Lexikon", url: SITE + url },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 10B German: /de/reitsport/ ---
  {
    const url = "/de/reitsport/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Reitsport-Disziplinen"]]);
    const payload = {
      disciplines: DISCIPLINES.DISCIPLINES.map((d) => ({
        id: d.id,
        badge: d.badge,
        color: d.color,
        name: d.de.name,
        short: d.de.short,
        summary: d.de.summary,
        lookFor: d.de.lookFor,
        height: d.heightDe,
        bodyUrl: d.bodyUrl,
        bodyLabel: d.bodyLabel,
        breeds: d.breeds.filter((id) => BY_ID[id]).map((id) => {
          const b = BY_ID[id];
          return { id: b.id, name: n(b), url: breedUrlDe(b), height: fmtDe.heightCmOnly(b), origin: BREED_META_DE[b.id].origin };
        }),
      })),
    };
    const ogRel = "img/og/de/reitsport/reitsport-disziplinen.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Reitsport-Disziplinen & Rassen",
      lines: [["Dressur, Springen, Vielseitigkeit, Distanz & Western", "fact"], [`10 Disziplinen verknüpft mit unseren ${N} Rassen`, "small"]],
      horses: ["holsteiner", "arabian", "quarter-horse", "icelandic"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Welche drei Reitsport-Disziplinen sind olympisch?", "Die drei olympischen Pferdesport-Disziplinen unter dem Dach der FEI sind Dressurreiten, Springreiten und Vielseitigkeit (Dressur, Geländeritt und Springen). Para-Dressur ist Teil der Paralympischen Spiele."],
      ["Welche Pferderassen dominieren Dressur und Springen?", "Europäische Sportwarmblüter – allen voran KWPN, Hannoveraner, Holsteiner, Oldenburger, Westfale, Selle Français und Belgisches Warmblut – prägen den modernen Spitzensport, ergänzt durch Lusitanos in der Dressur und Irische Sportpferde in der Vielseitigkeit."],
      ["Was ist der Unterschied zwischen Englisch- und Westernreiten?", "Im Englischreiten nutzt man einen leichteren Flach- oder Dressursattel mit beidhändiger elastischer Zügelverbindung. Westernreiten stammt aus der Rinderarbeit, nutzt einen tiefen Sattel mit Horn und führt ausgebildete Pferde meist einhändig am lockeren Zügel."],
    ], "Reitsport-Disziplinen: häufige Fragen");

    emitDe(
      "de/reitsport/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Reitsport-Disziplinen & beste Pferderassen: 10 Sportarten im Überblick | Pferderassen-Atlas",
        description: "10 große Reitsport-Disziplinen erklärt – Dressur, Springen, Vielseitigkeit, Distanzreiten, Western, Fahrsport, Working Equitation & Gangpferde mit Rassenvergleich.",
        ogImage: `/${ogRel}`,
        ogAlt: "Reitsport-Disziplinen und passende Pferderassen im Maßstab",
        scripts: ["/js/disciplines-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Reitsport-Disziplinen &amp; passende Pferderassen</h1>
  <p class="lede">Von olympischer Dressur, Springreiten und Vielseitigkeit über 160-km-Distanzritte, Westernreiten und Fahrsport bis zu Working Equitation und Gangpferden – 10 Disziplinen mit passenden Rassen im direkten Maßstab.</p>
</header>

<div id="disciplines-studio"><noscript><p class="card">Bitte aktiviere JavaScript für die interaktiven Disziplin-Tabs und Rassekarten.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Alle 10 Disziplinen auf einen Blick</h2>
  <div class="table-wrap">
    <table class="data-table">
      <thead><tr><th>Disziplin</th><th>Verband</th><th>Typisches Stockmaß</th><th>Bekannte Rassen</th></tr></thead>
      <tbody>
        ${DISCIPLINES.DISCIPLINES.map((d) => `<tr>
          <td><strong><a href="#${esc(d.id)}">${esc(d.de.name)}</a></strong></td>
          <td>${esc(d.bodyLabel)}</td>
          <td>${esc(d.heightDe)}</td>
          <td>${d.breeds.slice(0, 4).filter((id) => BY_ID[id]).map((id) => `<a href="${breedUrlDe(BY_ID[id])}">${esc(n(BY_ID[id]))}</a>`).join(", ")}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Verbände &amp; Quellen</h2>
  <ul class="link-list">
    ${DISCIPLINES.DISCIPLINE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Passende Tools: <a href="/de/rassenfinder/">Alle ${N} Rassen nach Disziplin &amp; Größe filtern →</a> · <a href="/de/pferde-lexikon/">Pferde-Lexikon A–Z</a> · <a href="/de/ausruestung/">Englisch- &amp; Western-Ausrüstung</a></p>
${faq.html}
<script>window.DISCIPLINES_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Reitsport-Disziplinen & Pferderassen-Übersicht", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 11 German: /de/pferdehaltung/ ---
  {
    const url = "/de/pferdehaltung/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Pferdehaltung & Giftpflanzen"]]);
    const payload = {
      risks: CARE.RISK_LEVELS.map((r) => ({ id: r.id, color: r.color, label: r.de })),
      plants: CARE.TOXIC_PLANTS.map((p) => ({
        id: p.id, risk: p.risk, hayToxic: p.hayToxic, latin: p.latin,
        name: p.de.name, other: p.en.name, parts: p.de.parts, toxin: p.de.toxin, signs: p.de.signs,
      })),
    };
    const ogRel = "img/og/de/pferdehaltung/pferdehaltung-giftpflanzen.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferdehaltung & Giftpflanzen",
      lines: [["18 giftige Weide- & Heupflanzen (CliniTox / ASPCA)", "fact"], ["Jahres-Pflegekalender · Checkliste fürs erste Pferd", "small"]],
      horses: ["haflinger", "quarter-horse", "fjord", "welsh-cob"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Welche Giftpflanzen sind für Pferde am gefährlichsten?", "Eibe (Taxus), Bergahorn-Samen und Keimlinge (Atypische Weidemyopathie), Jakobskreuzkraut, Herbstzeitlose, Oleander, Wasserschierling, Tollkirsche und Rhododendron können bereits in kleinen Mengen akut tödlich oder irreversibel leberschädigend wirken."],
      ["Werden Giftpflanzen durch Trocknen im Heu ungefährlich?", "Nein – viele der gefährlichsten Pflanzen bleiben im Heu voll giftig, darunter Jakobskreuzkraut, Herbstzeitlose, Eibe, Bergahorn, Adlerfarn, Schachtelhalm und Graukresse. Auch Schwarznuss-Hobelspäne in der Einstreu können allein durch Hufkontakt akute Hufrehe auslösen."],
      ["Wie oft braucht ein Pferd Hufschmied, Zahnarzt und Tierarzt?", "Hufbearbeitung alle 6–8 Wochen, Zahnkontrolle alle 6–12 Monate, regelmäßige Core-Impfungen (Tetanus ist unverzichtbar, dazu Influenza/Herpes nach StIKo Vet) sowie 2–4 gezielte Kotproben pro Jahr gehören zur Grundversorgung."],
    ], "Pferdehaltung & Giftpflanzen: häufige Fragen");

    emitDe(
      "de/pferdehaltung/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferdehaltung, Giftpflanzen-Datenbank (18 Gefahren) & Erstbesitzer-Guide | Pferderassen-Atlas",
        description: "Interaktive Giftpflanzen-Suche für Pferde (Eibe, Bergahorn, Jakobskreuzkraut, Herbstzeitlose), Jahres-Pflegekalender und Checkliste fürs erste Pferd.",
        ogImage: `/${ogRel}`,
        ogAlt: "Pferdehaltung, Giftpflanzen-Datenbank und Jahres-Pflegekalender",
        scripts: ["/js/care-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Pferdehaltung, Giftpflanzen &amp; Erstbesitzer-Guide</h1>
  <p class="lede">Praxisnahes Stall- und Einsteiger-Handbuch: Durchsuche 18 wichtige Giftpflanzen auf Weide und im Heu (CliniTox Zürich &amp; ASPCA), plane Hufschmied, Zahnarzt und Impfungen über das Jahr und prüfe die Grundlagen vor dem ersten eigenen Pferd.</p>
</header>

<aside class="alert-warn"><strong>Notfall-Hinweis:</strong> Bei Verdacht auf Aufnahme von Eibe, Bergahorn-Samen, Oleander oder anderen Giftpflanzen – sowie bei Kolik, dunklem Urin, Zittern oder stark pochendem Digitalpuls – sofort eine Tierärztin oder einen Tierarzt rufen und eine Pflanzen-/Heuprobe sichern.</aside>

<div id="toxic-plants-studio"><noscript>
  <section class="card">
    <h2>18 wichtige Giftpflanzen für Pferde</h2>
    <ul>${CARE.TOXIC_PLANTS.map((p) => `<li><strong>${esc(p.de.name)}</strong> (<em>${esc(p.latin)}</em>) – ${esc(p.de.toxin)}: ${esc(p.de.signs)}</li>`).join("")}</ul>
  </section>
</noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Jahres-Pflegekalender &amp; Vorsorge im Überblick</h2>
  <p class="muted small">Gesunde Pferdehaltung beruht auf klaren, regelmäßigen Routinen – den 3 Tierschutz-Säulen (Sozialkontakt, Raufutter, freie Bewegung) plus konsequenter Huf-, Zahn- und Gesundheitsvorsorge.</p>
  <div class="care-cal-grid" style="margin-top:12px;">
    ${CARE.ANNUAL_CARE.map((c) => `<article class="care-cal-card">
      <span class="care-freq">${esc(c.freqDe)}</span>
      <h3>${esc(c.de.title)}</h3>
      <p class="small muted" style="margin:0;line-height:1.5;">${esc(c.de.desc)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Checkliste für Einsteiger &amp; das erste eigene Pferd</h2>
  <div class="owner-grid" style="margin-top:10px;">
    ${CARE.FIRST_OWNER_CHECKLIST.map((x) => `<article class="owner-card">
      <h3>${esc(x.de.title)}</h3>
      <p class="small muted" style="margin:0;line-height:1.5;">${esc(x.de.desc)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Veterinärtoxikologische &amp; Tierschutz-Quellen</h2>
  <ul class="link-list">
    ${CARE.CARE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Passende Tools: <a href="/de/gesundheit-werte/">Normale Pferde-Vitalwerte (PAT), BCS 1–9 &amp; Heurechner →</a> · <a href="/de/pferde-lexikon/">Pferde-Lexikon A–Z</a> · <a href="/de/rassenfinder/">Anfängerfreundliche Rassen filtern</a></p>
${faq.html}
<script>window.CARE_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Pferdehaltung & Giftpflanzen-Datenbank", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 12 German: /de/pferdeverhalten/ ---
  {
    const url = "/de/pferdeverhalten/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Körpersprache & Verhalten"]]);
    const payload = {
      moods: BEHAVIOUR.MOOD_ZONES.map((m) => ({ id: m.id, color: m.color, label: m.de })),
      ears: BEHAVIOUR.EAR_SIGNALS.map((e) => ({ id: e.id, mood: e.mood, earAngle: e.earAngle, earShape: e.earShape, name: e.de.name, summary: e.de.summary, detail: e.de.detail })),
      signals: BEHAVIOUR.BODY_SIGNALS.map((s) => ({ id: s.id, part: s.partDe, mood: s.mood, name: s.de.name, meaning: s.de.meaning, detail: s.de.detail })),
      hgs: BEHAVIOUR.HGS_UNITS.map((u) => ({ id: u.id, name: u.de.name, s0: u.de.s0, s1: u.de.s1, s2: u.de.s2 })),
      quiz: BEHAVIOUR.BEHAVIOUR_QUIZ.map((q) => ({ q: q.qDe, opts: q.optsDe, ans: q.ans, exp: q.expDe })),
    };
    const ogRel = "img/og/de/pferdeverhalten/pferdeverhalten-koerpersprache.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Pferdeverhalten & Körpersprache",
      lines: [["Ohrensprache, Schweif, Mimik & Sicherheits-Quiz", "fact"], ["Horse Grimace Scale (HGS) & Schmerz-Ethogramm", "small"]],
      horses: ["arabian", "andalusian", "quarter-horse", "icelandic"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Was bedeutet es, wenn ein Pferd die Ohren flach anlegt?", "Eng ins Genick angelegte Ohren sind ein klares Warnsignal (‚Abstand halten!‘) vor Beißen oder Treten – häufig auch ein Zeichen akuter Schmerzen wie Sattelzwang, Magengeschwüre oder Kolik."],
      ["Was ist die Horse Grimace Scale (HGS)?", "Die von Dalla Costa et al. (2014) in PLoS ONE validierte Schmerzskala bewertet 6 mimische Einheiten (steif zurückgelegte Ohren, zusammengekniffene Augen, Sorgenfalte über dem Auge, angespannte Kaumuskulatur, straffes Maul/Kinn, gespannte Nüstern) von 0 bis 2."],
      ["Warum rollen Pferde manchmal die Oberlippe hoch (Flehmen)?", "Beim Flehmen leitet das Pferd interessante Duftstoffe ins Jacobsonsche Organ am Gaumen, um sie genau zu analysieren – es ist weder Lachen noch Drohverhalten."],
    ], "Pferdeverhalten & Körpersprache: häufige Fragen");

    emitDe(
      "de/pferdeverhalten/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Pferdeverhalten, Körpersprache, Ohrenspiel & Schmerzgesicht (HGS) | Pferderassen-Atlas",
        description: "Pferde sicher lesen lernen: 5 illustrierte Ohrenstellungen, 12 Körper-, Schweif- & Lautsignale, interaktive Horse Grimace Scale (HGS) und Stall-Quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Pferdeverhalten, Ohrensprache und Horse Grimace Scale Lernlabor",
        scripts: ["/js/behaviour-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Pferdeverhalten, Körpersprache &amp; Schmerzerkennung</h1>
  <p class="lede">Pferde sicher verstehen, bevor man in den Stall oder Sattel steigt: 5 illustrierte Ohrenstellungen, 12 Körper-, Schweif- und Lautsignale, die wissenschaftliche Horse Grimace Scale (Dalla Costa et al., 2014) und ein Praxis-Quiz.</p>
</header>

<aside class="alert-warn"><strong>Sicherheits- &amp; Tierarzt-Hinweis:</strong> Betrachte immer das ganze Pferd – Ohren, Augen, Maul, Schweif und Situation gemeinsam. Das HGS-Modul ist ein reines Lernwerkzeug und ersetzt keine tierärztliche Diagnose.</aside>

<div id="behaviour-studio"><noscript><p class="card">Bitte aktiviere JavaScript für das interaktive Ohrenspiel-, HGS- und Sicherheits-Quiz-Labor.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Wissenschaftliche Verhaltens- &amp; Tierschutz-Quellen</h2>
  <ul class="link-list">
    ${BEHAVIOUR.BEHAVIOUR_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelDe)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Passende Ratgeber: <a href="/de/pferdehaltung/">Pferdehaltung, Giftpflanzen &amp; Erstbesitzer-Guide →</a> · <a href="/de/gesundheit-werte/">Normale Vitalwerte (PAT) &amp; BCS 1–9</a> · <a href="/de/pferde-lexikon/">Pferde-Lexikon A–Z</a></p>
${faq.html}
<script>window.BEHAVIOUR_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Pferdeverhalten & Horse Grimace Scale Labor", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 13 German: /de/einstieg/ ---
  {
    const url = "/de/einstieg/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Einstieg für Anfänger"]]);
    const ogRel = "img/og/de/einstieg/pferdewissen-einstieg.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Einstieg: Pferdewissen in 8 Schritten",
      lines: [["Von Grund auf sicher verstehen – für Einsteiger", "fact"], ["Größe · Anatomie · Körpersprache · Gangarten · Haltung", "small"]],
      horses: ["shetland-pony", "arabian", "quarter-horse", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Ich weiß noch gar nichts über Pferde – womit fange ich an?", "Starte mit Schritt 1 (Stockmaß & Ponygrenze) und Schritt 3 (Ohrensprache & sicherer Umgang), und klicke dich dann in Ruhe durch Anatomie, Gangarten, Sattelzeug und Pferdehaltung. Alle 8 Schritte dauern zusammen rund eine Stunde."],
      ["Sind alle interaktiven Tools und Quizze auf dieser Seite kostenlos?", "Ja – alle 119 maßstabsgetreuen Rasseporträts, interaktiven Lernlabore (Anatomie, Gangarten, Verhalten, Sattel & Trense, Farbgenetik, Vitalwerte, Giftpflanzen, Rechner, Weltkarte, Stammbaum) und Druckblätter sind dauerhaft kostenlos."],
    ], "Einstieg in die Pferdewelt: häufige Fragen");

    emitDe(
      "de/einstieg/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: "Einstieg für Anfänger: Pferdewissen in 8 interaktiven Schritten | Pferderassen-Atlas",
        description: `Neu in der Pferdewelt? Unser interaktiver 8-Schritte-Leitfaden erklärt Größe, Anatomie, Körpersprache, Gangarten, Fellfarben, Ausrüstung, Haltung & ${N} Rassen.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Einstieg für Anfänger: Pferdewissen in 8 interaktiven Schritten",
        scripts: ["/js/start-here.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Einstieg: Pferdewissen für Anfänger in 8 Schritten</h1>
  <p class="lede">Du kennst dich noch gar nicht mit Pferden aus? Folge diesen 8 kompakten, interaktiven Schritten – vom Stockmaß und der Ohrensprache bis zu Farbgenetik, Vitalwerten, Giftpflanzen und allen ${N} Pferde- und Ponyrassen.</p>
</header>

<div id="roadmap-tracker" class="rm-tracker"><noscript><strong>Pferdewissen in 8 Schritten</strong> – arbeite die Schritte unten der Reihe nach durch.</noscript></div>

<div class="rm-list">
  ${START_HERE.ROADMAP_STEPS.map((s) => `<article class="rm-card" data-step-id="${s.id}" style="--rc:${s.color};">
    <div class="rm-head">
      <div class="rm-title-wrap">
        <span class="rm-num">${s.num}</span>
        <div>
          <h2>${esc(s.de.title)}</h2>
          <span class="small muted">Zeitbedarf: ca. ${esc(s.timeDe)}</span>
        </div>
      </div>
      <label class="rm-check"><input type="checkbox" aria-label="Schritt ${s.num} abhaken"> Erledigt</label>
    </div>
    <p class="small" style="margin:10px 0 0;line-height:1.55;">${esc(s.de.summary)}</p>
    <div class="rm-links">
      ${s.de.links.map(([lbl, href]) => `<a href="${href}">${esc(lbl)}</a>`).join("")}
    </div>
  </article>`).join("")}
</div>

<p class="inline-links" style="margin-top:16px;">Schnell nachschlagen? <a href="/de/pferde-lexikon/">Pferde-Lexikon A–Z (84 Begriffe) →</a> · <a href="/de/einbetten/">Druckfreundliche Stall-Poster</a> · <a href="/de/ueber-uns/">Wie wir unsere Quellen prüfen</a></p>
${faq.html}`,
        ld: [
          cr.ld,
          { "@type": "HowTo", name: "Pferdewissen für Anfänger in 8 Schritten", step: START_HERE.ROADMAP_STEPS.map((s) => ({ "@type": "HowToStep", position: s.num, name: s.de.title, text: s.de.summary })) },
          faq.ld,
        ],
      })
    );
  }

  // --- Wave 15 German: /de/rassen-quiz/ ---
  {
    const url = "/de/rassen-quiz/";
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, "Pferderassen-Quiz"]]);
    const payload = {
      breeds: BREEDS.map((b) => ({ id: b.id, name: n(b), group: GROUP_DE[b.group].name, height: fmtDe.heightCmOnly(b), origin: BREED_META_DE[b.id].origin, url: breedUrlDe(b) })),
    };
    const ogRel = "img/og/de/rassen-quiz/pferderassen-quiz.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: `Pferderassen-Quiz (${N} Rassen)`,
      lines: [[`25 bekannte Klassiker oder alle ${N} Rassen im Experten-Modus`, "fact"], ["Inkl. Schattenriss-Modus · Kostenloses Bilder-Quiz", "small"]],
      horses: ["arabian", "friesian", "appaloosa", "shire"].map((id, i) => ({ ...ogHorse(BY_ID[id], COLORS[i], false), name: n(BY_ID[id]) })),
    });
    const faq = faqBlock([
      ["Woran erkennt man Pferderassen auf den ersten Blick?", "Achte auf vier Merkmale zusammen: Stockmaß und Rahmen (kleines Pony, edles Vollblut, großes Warmblut oder schweres Kaltblut), Kopfform (Hechtkopf beim Araber vs. Ramskopf bei Kladruber/Shire), Fesselbehang und typische Rassefarben (Friese schwarz, Fjordpferd falbe, Haflinger Lichtfuchs)."],
      ["Wie viele Rassen stecken im Experten-Modus?", `Der Experten-Modus wählt zufällig aus allen ${N} illustrierten Pferde- und Ponyrassen auf dieser Website – vom 76 cm kleinen Falabella bis zum Shire Horse sowie seltenen Kulturrassen wie Kiso-Pferd und Garrano.`],
    ], "Pferderassen-Quiz: häufige Fragen");

    emitDe(
      "de/rassen-quiz/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: `Pferderassen-Quiz: Erkennst du alle ${N} Rassen am Bild oder Schattenriss? | Pferderassen-Atlas`,
        description: `Teste dein Pferdewissen im interaktiven Bilder- und Schattenriss-Quiz über 25 berühmte Klassiker oder alle ${N} Pferde- und Ponyrassen.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Interaktives Pferderassen-Quiz im Bilder- und Schattenriss-Modus",
        scripts: ["/js/breed-quiz.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Pferderassen-Quiz: Bilder- &amp; Schattenriss-Challenge</h1>
  <p class="lede">Teste deinen Blick an 25 berühmten Klassikern oder allen ${N} illustrierten Pferde- und Ponyrassen – im <strong>Schattenriss-Modus</strong> zählt allein die Silhouette.</p>
</header>

<div id="breed-quiz-studio"><noscript><p class="card">Bitte aktiviere JavaScript für das interaktive Pferderassen-Quiz.</p></noscript></div>

<p class="inline-links" style="margin-top:16px;">Noch mehr Quizze? <a href="/de/anatomie/">32 Körperteile &amp; Huf-Quiz →</a> · <a href="/de/ausruestung/">Sattel- &amp; Trensen-Quiz</a> · <a href="/de/fellfarben/abzeichen/">Abzeichen-Quiz</a> · <a href="/de/pferdeverhalten/">Stall-Sicherheitsquiz</a></p>
${faq.html}
<script>window.BREED_QUIZ_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "Quiz", name: "Pferderassen-Quiz: Bilder- & Schattenriss-Challenge", url: SITE + url },
          faq.ld,
        ],
      })
    );
  }

  // ======================================================================
  // 6. German Ranked & Practical Articles (/de/ratgeber/ & /de/ratgeber/<slug>/)
  // ======================================================================
  const DE_ARTICLES = [
    { url: "/de/rassen-quiz/", title: `Pferderassen-Quiz: Bilder- & Schattenriss-Challenge (${N} Rassen)`, description: `Teste dein Auge an 25 bekannten Klassikern oder allen ${N} Pferderassen – inklusive Schattenriss-Modus und Bestwert-Zähler.` },
    { url: "/de/einstieg/", title: "Einstieg: Pferdewissen für Anfänger in 8 Schritten", description: `Neu bei Pferden? Strukturierter 8-Schritte-Lernpfad durch Stockmaß, Anatomie, Körpersprache, Gangarten, Fellfarben, Sattelzeug, Haltung & ${N} Rassen.` },
    { url: "/de/rassenfinder/", title: `Interaktiver Pferderassen-Finder (${N} Rassen)`, description: `Filtere alle ${N} Pferde- und Ponyrassen nach Stockmaß, Reitweise, Gangpferd, Fellfarbe, Kontinent und Schutzstatus.` },
    { url: "/de/pferdeverhalten/", title: "Pferdeverhalten, Körpersprache & Schmerzgesicht (HGS)", description: "5 illustrierte Ohrenstellungen, 12 Körper-, Schweif- & Lautsignale, interaktive Horse Grimace Scale (HGS) und Stall-Sicherheitsquiz." },
    { url: "/de/pferdehaltung/", title: "Pferdehaltung, Giftpflanzen (18) & Erstbesitzer-Guide", description: "Interaktive Giftpflanzen-Suche für Pferde (Eibe, Bergahorn, Jakobskreuzkraut, Herbstzeitlose), Jahres-Pflegekalender und Checkliste fürs erste Pferd." },
    { url: "/de/reitsport/", title: "Reitsport-Disziplinen & passende Rassen (10 Sportarten)", description: "Dressur, Springen, Vielseitigkeit, Distanzreiten, Western, Fahrsport, Working Equitation, Rennsport, Gangpferde & Barock mit Rassenvergleich." },
    { url: "/de/pferde-lexikon/", title: `Pferde-Lexikon A–Z (${GLOSSARY.GLOSSARY_TERMS.length} Begriffe)`, description: "Durchsuchbares Nachschlagewerk zu Anatomie, Gangarten, Farbgenetik, Sattelzeug, Vitalwerten und Reitsport samt englischen Fachbegriffen." },
    { url: "/de/rechner/", title: "Praktische Pferde- & Reiter-Rechner (5 Tools)", description: "Hands-cm-Umrechner, Gewichtsrechner nach Carroll & Huntington, EU/US/UK-Deckengrößen, Pferdealter mit Zahnalter sowie Reiter-Pferd-Check." },
    { url: "/de/stammbaum/", title: `Stammbaum & Abstammungslinien (${N} Rassen)`, description: `Interaktiver Stammbaum aller ${N} Pferderassen in 8 Hauptlinien mit klickbaren Gründerrassen und Nachfahren.` },
    { url: "/de/anatomie/", title: "Körperteile des Pferdes: Interaktive Anatomie & Huf-Quiz", description: "32 klickbare Körperteile des Pferdes, Huf-Querschnitt und interaktives Quiz fürs Reitabzeichen." },
    { url: "/de/ausruestung/", title: "Teile von Sattel & Trense: Interaktives Lernlabor & Quiz", description: "Klickbare Grafiken für Englischsattel (12), Westernsattel (10) und Trense (9) samt Gebissarten und Reitabzeichen-Quiz." },
    { url: "/de/gangarten/", title: "Gangarten der Pferde: Animiertes Fußungs-Labor", description: "Schritt, Trab, Galopp, Renngalopp sowie Tölt, Rennpass, Running Walk, Foxtrot, Paso Fino und Rack animiert mit Hufschlag-Ton." },
    { url: "/de/gesundheit-werte/", title: "Pferde-Vitalwerte (PAT), Henneke BCS (1–9) & Heubedarf", description: "Normale PAT-Werte, Schleimhäute & Darmgeräusche (AAEP), interaktiver Body Condition Score 1–9 sowie täglicher Heu- & Wasserrechner." },
    { url: "/de/erbkrankheiten/", title: "Pferde-Gentests & Erbkrankheiten (6-Panel & WFFS)", description: "UC-Davis-VGL-Leitfaden zu HYPP, PSSM1, GBED, HERDA, MH, MYHM, WFFS, CA, SCID, Friesen-Panel sowie OLWS, MCOA und CSNB." },
    { url: "/de/bedrohte-rassen/", title: "Bedrohte & seltene Pferderassen (Rote Liste)", description: `${CONSERVATION.CONSERVATION_LIST.length} gefährdete Kulturrassen nach GEH, RBST und Livestock Conservancy – vom Suffolk Punch und Shire bis zu Dülmener und Schwarzwälder.` },
    { url: "/de/pferdeverwandte/", title: "Esel, Maultiere, Zebras & ausgestorbene Equiden", description: "Die Pferdefamilie Equidae im Größen- und Chromosomenvergleich (32–66) samt Tarpan, Quagga und Eiszeitpferden." },
    { url: "/de/einbetten/", title: "Größenvergleich-Widget & druckfreundliche Lernposter", description: "Kostenloses Embed-Widget für Blogs & Vereine sowie druckfertige Stall- und Lernblätter zu Anatomie, Abzeichen und Hands-Tabelle." },
  ];

  function rankedArticleDe({ slug: s, title, h1, description, lede, intro, ranked, count = 10, itemText, outro = "" }) {
    const url = `/de/ratgeber/${s}/`;
    const top = ranked.slice(0, count);
    const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, h1]]);
    const sc = renderSceneSvg(
      top.slice(0, 5).map((b, i) => ({
        b,
        hCm: b.draw,
        label: `${i + 1}. ${n(b)}`,
        sub: `${b.draw} cm${wTag(b)}`,
        color: COLORS[i],
      })),
      { human: 175, lang: "de", title: h1 }
    );
    const items = top.map((b, i) => `<li class="rank-item" id="${b.id}">
      <div class="rank-head"><span class="rank-n">${i + 1}</span><h3><a href="${breedUrlDe(b)}">${esc(n(b))}</a></h3></div>
      <div class="rank-body"><img src="/img/horses/web/${b.id}.webp" alt="${esc(n(b))}" loading="lazy" decoding="async" width="144" height="100">
        <div><p class="rank-st">Stockmaß: ${esc(fmtDe.height(b))}${b.weight ? ` · Gewicht: ${esc(fmtDe.weight(b))}` : ""} · ${esc(BREED_META_DE[b.id].origin)}</p><p>${esc(itemText(b, i))}</p></div>
      </div>
    </li>`).join("");

    const body = `${cr.html}
<header class="page-head"><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p><p class="byline">Aktualisiert ${today} · Quellen stehen auf jeder Rasseseite</p></header>
<section class="card">${sc}<p class="scene-note">Die Top 5 maßstabsgetreu bei typischem Stockmaß neben einem 175 cm großen Erwachsenen.</p>
<div class="cta-row"><a class="btn" href="/de/#b=${top.slice(0, 8).map((b) => b.id).join(",")}">Top-Rassen im Vergleichstool öffnen →</a></div></section>
<article class="prose">${intro}<ol class="rank-list">${items}</ol>${outro}</article>`;

    DE_ARTICLES.push({ url, title: h1, description });
    emitDe(
      `de/ratgeber/${s}/index.html`,
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title,
        description,
        body,
        ld: [
          cr.ld,
          { "@type": "Article", headline: h1, dateModified: today, author: { "@type": "Organization", name: SITE_NAME_DE }, publisher: { "@type": "Organization", name: "MILIVON" } },
          { "@type": "ItemList", itemListElement: top.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + breedUrlDe(b), name: n(b) })) },
        ],
      })
    );
  }

  rankedArticleDe({
    slug: "groesste-pferderassen",
    title: "Die 10 größten Pferderassen der Welt nach Stockmaß (mit Grafik)",
    h1: "Die 10 größten Pferderassen nach Stockmaß",
    description: `Die größten Pferderassen im Ranking nach Widerristhöhe – angeführt von ${n(byHeightDesc[0])} und ${n(byHeightDesc[1])} – maßstabsgetreu neben einem Menschen.`,
    lede: "Sortiert nach typischem Stockmaß am Widerrist: Vom fast zwei Meter aufragenden britischen Kaltblut bis zu den großen deutschen Sportwarmblütern.",
    intro: `<p>Gemessen wird jedes Pferd am <strong>Widerrist</strong>, nicht am Scheitel. Bei einem 175 bis 180 cm großen Kaltblut liegt bereits die Schulter auf Kopfhöhe eines erwachsenen Menschen – Hals und Ohren ragen über zwei Meter hoch auf. Das größte einzelne Pferd der Geschichte war ein Shire namens <a href="#sampson">Sampson</a>.</p>`,
    ranked: byHeightDesc,
    itemText: (b, i) => `${i === 0 ? "Die im Schnitt höchste Rasse unserer Übersicht. " : ""}${cap(name.der(b))} steht typischerweise bei ${b.draw} cm (${fmt.hands(b.draw)} hh; Spanne ${fmtDe.heightCmOnly(b)}) und reicht einem 175 cm großen Menschen ${bodyLandmarkDe(b.draw, 175)}. ${BREED_META_DE[b.id].build} ${BREED_META_DE[b.id].aus}.`,
    outro: `${sampsonSectionHtml("de", "tallest")}<h2>Groß heißt nicht immer am schwersten</h2><p>Warmblüter wie <a href="${breedUrlDe(BY_ID["hanoverian"])}">Hannoveraner</a> und <a href="${breedUrlDe(BY_ID["holsteiner"])}">Holsteiner</a> erreichen zwar fast das Stockmaß mancher Kaltblüter, wiegen aber deutlich weniger. Das reine Gewichts-Ranking findest du unter <a href="/de/ratgeber/schwerste-pferderassen/">den schwersten Pferderassen</a>.</p>`,
  });

  const byHeightAsc = [...BREEDS].sort((a, b) => a.draw - b.draw || a.wEst - b.wEst);
  rankedArticleDe({
    slug: "kleinste-pferderassen",
    title: "Die 10 kleinsten Pferde- und Ponyrassen der Welt im Vergleich",
    h1: "Die 10 kleinsten Pferde- und Ponyrassen",
    description: `Die kleinsten Pferde- und Ponyrassen nach Stockmaß – vom ${n(byHeightAsc[0])} (${fmtDe.heightCmOnly(byHeightAsc[0])}) und Shetlandpony bis zu robusten Moorponys.`,
    lede: "Vom 76 cm kleinen argentinischen Miniaturpferd bis zu den robusten Ponys Großbritanniens und Nordeuropas.",
    intro: `<p>Nicht jedes kleine Pferd ist ein Pony: Während <a href="${breedUrlDe(BY_ID["shetland-pony"])}">Shetlandpony</a> und <a href="${breedUrlDe(BY_ID["welsh-pony"])}">Welsh-Mountain-Pony</a> echte Ponys sind, zählt das noch kleinere <a href="${breedUrlDe(BY_ID["falabella"])}">Falabella</a> als Miniaturpferd – und <a href="${breedUrlDe(BY_ID["icelandic"])}">Islandpferd</a>, <a href="${breedUrlDe(BY_ID["fjord"])}">Fjordpferd</a> sowie <a href="${breedUrlDe(BY_ID["haflinger"])}">Haflinger</a> gelten trotz Maßen unter 148 cm traditionell als Pferde.</p>`,
    ranked: byHeightAsc,
    itemText: (b, i) => `${i === 0 ? "Die kleinste Rasse im gesamten Atlas. " : ""}Mit typischen ${b.draw} cm am Widerrist (${fmtDe.heightCmOnly(b)})${b.weight ? ` und ${fmtDe.weight(b)}` : ""} reicht ${name.der(b)} einem Erwachsenen ${bodyLandmarkDe(b.draw, 175)}. ${BREED_META_DE[b.id].uses}.`,
    outro: `<h2>Pony oder Kleinpferd?</h2><p>Wo genau die sportliche 148-cm-Grenze verläuft und welche Rassen Erwachsene tragen können, erklärt unser Ratgeber <a href="/de/ratgeber/unterschied-pferd-und-pony/">Unterschied zwischen Pferd und Pony</a>.</p>`,
  });

  rankedArticleDe({
    slug: "schwerste-pferderassen",
    title: "Die 10 schwersten Pferderassen: Kaltblüter im Ranking",
    h1: "Die 10 schwersten Pferderassen nach Gewicht",
    description: fitDesc([
      `Die schwersten Pferderassen nach Gewicht – angeführt von ${n(byWeightDesc[0])}, ${n(byWeightDesc[1])} und ${n(byWeightDesc[2])} mit bis zu 1.000 kg.`,
      `Die 10 schwersten Pferderassen nach Körpergewicht im Ranking – vom Kaltblut um eine Tonne bis zu schweren Zugpferden.`,
    ]),
    lede: "Sortiert nach dem durchschnittlichen Gewicht ausgewachsener Tiere: Die großen europäischen Kaltblutrassen rund um die Ein-Tonnen-Marke. Rassen ohne belegtes Gewicht fehlen.",
    intro: `<p>Ein ausgewachsenes Kaltblut bringt locker das Zwölf- bis Vierzehnfache eines erwachsenen Menschen auf die Waage. Entscheidend für das Gewicht ist neben dem Stockmaß vor allem die Rumpftiefe, Brustbreite und Knochenstärke – weshalb kompakte Rassen wie das <a href="${breedUrlDe(BY_ID["belgian-draught"])}">Belgische Kaltblut</a> oder der <a href="${breedUrlDe(BY_ID["gypsy-vanner"])}">Tinker</a> deutlich schwerer sind als gleich hohe Reitpferde. Das schwerste einzelne Pferd der Geschichte war <a href="#sampson">Sampson</a>.</p>`,
    ranked: byWeightDesc,
    itemText: (b) => `Gewicht: ${fmtDe.weight(b)} bei einem Stockmaß von ${fmtDe.height(b)}. ${BREED_META_DE[b.id].weightNote || BREED_META_DE[b.id].build + "."}`,
    outro: sampsonSectionHtml("de", "heaviest"),
  });

  const blocksDe = {
    hands_table: handsTableHtml("de"),
    pony_cutoff_scene: ponyCutoffSceneHtml("de"),
    measure_diagram: measureDiagramHtml("de"),
  };

  if (fs.existsSync(deArtDir)) {
    for (const f of fs.readdirSync(deArtDir).filter((x) => x.endsWith(".md")).sort()) {
      const { meta, body: md } = frontMatter(fs.readFileSync(path.join(deArtDir, f), "utf8"));
      const s = f.replace(/\.md$/, "");
      const url = `/de/ratgeber/${s}/`;
      const h1 = meta.h1 || meta.title;
      const cr = crumbs([["/de/", "Start"], ["/de/ratgeber/", "Ratgeber"], [url, h1]]);
      const extra = s === HISTORY.slugDe ? historyBlocks("de", photoCreditDe) : null;
      const rendered = rewriteLinksDe(markdown(md, extra ? extra.blocks : blocksDe));
      const body = `${cr.html}
<header class="page-head"><h1>${esc(h1)}</h1>${meta.lede ? `<p class="lede">${esc(meta.lede)}</p>` : ""}<p class="byline">Aktualisiert ${today}</p></header>
<article class="prose prose-wide">${rendered}</article>`;
      DE_ARTICLES.push({ url, title: h1, description: meta.description });
      emitDe(
        `de/ratgeber/${s}/index.html`,
        url,
        pageDe({
          url,
          current: "/de/ratgeber/",
          title: `${meta.title} | Pferderassen-Atlas`,
          description: meta.description,
          body,
          ...(extra ? { ogImage: extra.ogImage, ogAlt: "Przewalski-Pferd und Araber maßstabsgetreu" } : {}),
          ld: [
            cr.ld,
            { "@type": "Article", headline: h1, ...(extra ? { image: SITE + extra.ogImage } : {}), dateModified: today, author: { "@type": "Organization", name: SITE_NAME_DE }, publisher: { "@type": "Organization", name: "MILIVON" } },
            ...(extra ? [extra.faq.ld] : []),
          ],
        })
      );
    }
  }

  // Wildpferde: eigener Bereich, in der Ratgeber-Übersicht verlinkt
  {
    const { meta, body: md } = frontMatter(fs.readFileSync(path.join(ROOT, "content/de/wild/index.md"), "utf8"));
    const url = "/de/wildpferde/";
    const cr = crumbs([["/de/", "Start"], [url, "Wildpferde"]]);
    const { blocks, faq, ogImage } = wildIndexBlocks("de", photoCreditDe);
    const body = `${cr.html}
<header class="page-head"><h1>${esc(meta.h1)}</h1><p class="lede">${esc(meta.lede)}</p><p class="byline">Aktualisiert ${today}</p></header>
<article class="prose prose-wide">${rewriteLinksDe(markdown(md, blocks))}</article>`;
    DE_ARTICLES.push({ url, title: meta.h1, description: meta.description });
    emitDe(
      "de/wildpferde/index.html",
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: `${meta.title} | Pferderassen-Atlas`,
        description: meta.description,
        body,
        ogImage,
        ogAlt: "Przewalski-Pferd und Mustang maßstabsgetreu",
        ld: [
          cr.ld,
          { "@type": "Article", headline: meta.h1, image: SITE + ogImage, dateModified: today, author: { "@type": "Organization", name: SITE_NAME_DE }, publisher: { "@type": "Organization", name: "MILIVON" } },
          faq.ld,
        ],
      })
    );
  }
  for (const w of WILD) {
    const { meta, body: md } = frontMatter(fs.readFileSync(path.join(ROOT, `content/de/wild/${w.slugDe}.md`), "utf8"));
    const url = `/de/wildpferde/${w.slugDe}/`;
    const cr = crumbs([["/de/", "Start"], ["/de/wildpferde/", "Wildpferde"], [url, meta.h1]]);
    const { blocks, faq, ogImage } = wildBlocks(w, "de", photoCreditDe);
    const body = `${cr.html}
<header class="page-head"><h1>${esc(meta.h1)}</h1><p class="lede">${esc(meta.lede)}</p><p class="byline">Aktualisiert ${today}</p></header>
<article class="prose prose-wide">${rewriteLinksDe(markdown(md, blocks))}</article>`;
    DE_ARTICLES.push({ url, title: meta.h1, description: meta.description });
    emitDe(
      `de/wildpferde/${w.slugDe}/index.html`,
      url,
      pageDe({
        url,
        current: "/de/ratgeber/",
        title: `${meta.title} | Pferderassen-Atlas`,
        description: meta.description,
        body,
        ogImage,
        ogAlt: `${meta.h1} maßstabsgetreu neben einem Menschen`,
        ld: [
          cr.ld,
          { "@type": "Article", headline: meta.h1, image: SITE + w.photos[0].src, dateModified: today, author: { "@type": "Organization", name: SITE_NAME_DE }, publisher: { "@type": "Organization", name: "MILIVON" } },
          faq.ld,
        ],
      })
    );
  }

  // /de/ratgeber/ index
  {
    const url = "/de/ratgeber/";
    const cr = crumbs([["/de/", "Start"], [url, "Ratgeber"]]);
    const body = `${cr.html}
<header class="page-head">
  <h1>Ratgeber &amp; Größen-Rankings</h1>
  <p class="lede">Ranglisten der größten, kleinsten und schwersten Pferderassen sowie praktische Anleitungen zu Stockmaß, Hands-Umrechnung und dem Unterschied zwischen Pferd und Pony.</p>
</header>
<div class="art-grid">${DE_ARTICLES.map((a) => `<a class="art-card" href="${a.url}"><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p></a>`).join("")}</div>`;

    emitDe(
      "de/ratgeber/index.html",
      url,
      pageDe({
        url,
        current: url,
        title: "Pferdegröße Ratgeber & Rankings: Stockmaß, Hands & Rassen | Pferderassen-Atlas",
        description: "Die größten, kleinsten und schwersten Pferderassen, Hands in cm umrechnen, Stockmaß am Widerrist messen und Pferd vs. Pony erklärt.",
        body,
        ld: [cr.ld],
      })
    );
  }

  // ======================================================================
  // 7. German Photo Credits (/de/bildnachweise/) & Legal (/de/impressum/)
  // ======================================================================
  {
    const url = "/de/bildnachweise/";
    const cr = crumbs([["/de/", "Start"], [url, "Bildnachweise"]]);
    const rows = byNameDe.filter((b) => b.photo);
    const table = `<div class="table-scroll"><table class="data-table credits-table">
      <thead><tr><th>Foto</th><th>Rasse</th><th>Urheber</th><th>Lizenz</th><th>Quelle</th></tr></thead>
      <tbody>${rows.map((b) => {
        const p = b.photo;
        const licTxt = p.license === "Public domain" ? "gemeinfrei" : p.license;
        const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" rel="license noopener" target="_blank">${esc(licTxt)}</a>` : esc(licTxt);
        const art = p.artist === "Unknown author" ? "Urheber unbekannt" : p.artist;
        return `<tr id="${b.id}"><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="${breedUrlDe(b)}">${esc(n(b))}</a></td><td>${esc(art)}</td><td>${lic}</td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`;
      }).join("\n")}${WILD.flatMap((w) => w.photos.map((p) => `\n<tr><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="/de/wildpferde/${w.slugDe}/">${esc(w.nameDe)}</a> (Wildpferd)</td><td>${esc(p.artist)}</td><td><a href="${p.licenseUrl}" rel="license noopener" target="_blank">${p.license}</a></td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`)).join("")}${HERDS.filter((h) => h.photo).map((h) => { const p = h.photo; return `\n<tr><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="/de/wildpferde/#${h.id}">${esc(h.nameDe)}</a></td><td>${esc(p.artist)}</td><td><a href="${p.licenseUrl}" rel="license noopener" target="_blank">${p.license}</a></td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`; }).join("")}${HISTORY_ROWS("de")}</tbody>
    </table></div>`;

    emitDe(
      "de/bildnachweise/index.html",
      url,
      pageDe({
        url,
        title: "Bildnachweise · Pferderassen-Atlas",
        description: `Urheber, Lizenzen und Wikimedia-Commons-Quellen der ${rows.length} Rassefotos auf Pferderassen-Atlas.`,
        body: `${cr.html}
<header class="page-head">
  <h1>Bildnachweise</h1>
  <p class="lede">Die ${rows.length} Rassefotos auf den Porträtseiten stammen von Wikimedia Commons. Vielen Dank an alle Fotografinnen und Fotografen.</p>
</header>
<section class="card prose prose-wide">
  <p>Jedes Foto wird unter der unten angegebenen freien Lizenz verwendet: Creative Commons Namensnennung (CC BY), Namensnennung – Weitergabe unter gleichen Bedingungen (CC BY-SA) oder gemeinfrei (Public Domain). Über den Quellenlink gelangst du zur Originaldatei auf Wikimedia Commons.</p>
  <p><strong>Bearbeitungen:</strong> Fotos wurden auf maximal 800 px Breite skaliert und ins WebP-Format konvertiert; die kleinen Vorschaubilder auf Rassekarten sind auf das Format 4:3 zugeschnitten. Bei CC-BY-SA-Dateien stehen diese Bearbeitungen unter derselben Lizenz wie das Original.</p>
</section>
<section class="card">${table}</section>`,
        ld: [cr.ld],
      })
    );
  }

  {
    const url = "/de/impressum/";
    const cr = crumbs([["/de/", "Start"], [url, "Impressum & Datenschutz"]]);
    emitDe(
      "de/impressum/index.html",
      url,
      pageDe({
        url,
        title: "Impressum und Datenschutz | Pferderassen-Atlas",
        description: "Impressum, Anbieterkennzeichnung, Urheberrecht und Datenschutzhinweise für Pferderassen-Atlas (MILIVON, Singapur).",
        body: `${cr.html}
<header class="page-head">
  <h1>Impressum &amp; Datenschutz</h1>
  <p class="lede">Pferderassen-Atlas (horsebreedatlas.com) wird herausgegeben von MILIVON.</p>
</header>
<article class="card prose prose-wide">
  <h2>Anbieter</h2>
  <p><strong>MILIVON</strong><br>Einzelunternehmen (Sole Proprietorship), eingetragen in Singapur</p>
  <p>60 Paya Lebar Road, #06-28<br>Paya Lebar Square<br>Singapore 409051</p>

  <h2>Kontakt</h2>
  <p>E-Mail: <a href="mailto:support@milivon.com">support@milivon.com</a></p>
  <p>Fehler in einer Maßangabe entdeckt oder fehlt eine Pferderasse? Schreib uns gern per E-Mail – wir prüfen Korrekturen anhand der veröffentlichten Zuchtbuchstandards.</p>

  <h2 id="datenschutz">Datenschutz</h2>
  <p>Pferderassen-Atlas kommt ohne Werbung und ohne Benutzerkonten aus und setzt keine Cookies. Deine Auswahl im Vergleichstool wird direkt in der Seitenadresse gehalten. Wenn du das helle/dunkle Design oder die Maßeinheit umschaltest, speichert dein Browser diese Einstellung lokal auf deinem Gerät (durch Löschen der Website-Daten jederzeit zurücksetzbar).</p>
  <p>Wir zählen Seitenaufrufe mit Cloudflare Web Analytics. Dieser Dienst setzt keine Cookies und speichert nichts auf deinem Gerät. Bei jedem Seitenaufruf erhält Cloudflare technische Verbindungsdaten wie Seitenadresse, verweisende Seite, Browsertyp und IP-Adresse und stellt uns ausschließlich aggregierte Gesamtzahlen bereit. Siehe die <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener">Datenschutzerklärung von Cloudflare</a>.</p>
  <p>Unser Hosting-Anbieter GitHub Pages verarbeitet reguläre Webanfragen einschließlich deiner IP-Adresse. Siehe die <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>

  <h2 id="urheberrecht">Urheberrecht &amp; Haftungshinweis</h2>
  <p>Texte, Datenzusammenstellung sowie die Maßstabs- und Fellfarben-Illustrationen unterliegen dem Urheberrecht © 2026 MILIVON. Die Maßstabs- und Fellfarben-Illustrationen sind KI-generiert. Die Rassefotos auf den Porträtseiten stammen von Wikimedia Commons und stehen unter ihren jeweiligen freien Lizenzen (<a href="/de/bildnachweise/">Bildnachweise</a>).</p>
  <p>Alle Größen- und Gewichtsangaben stammen aus den auf jeder Rasseseite genannten Quellen. Einzelne Pferde weichen ab; alle Angaben dienen ausschließlich der allgemeinen Information und ersetzen keine tierärztliche oder fachliche Beratung.</p>

  <h2>Schwesterseiten</h2>
  <p>MILIVON betreibt außerdem <a href="https://dogsizecomparison.com/de/">Hundegrößen-Vergleich</a>, <a href="https://animalsize.com/de/">Animal Size</a> und <a href="https://www.explainmyworld.com/de/">Explain my World</a>.</p>
</article>`,
        ld: [cr.ld],
      })
    );
  }

  return urlPairs;
};
