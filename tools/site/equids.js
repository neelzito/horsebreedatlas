/*
 * Equid Relatives & Extinct Horses Guide (EN + DE) for /equids/ & /de/pferdeverwandte/.
 * Covers all living species of genus Equus (horses, donkeys, zebras, wild asses),
 * sterile hybrids (mule & hinny), and extinct equids (Tarpan, Quagga, Ice Age Equus).
 *
 * Primary references:
 * - IUCN Red List of Threatened Species (https://www.iucnredlist.org/)
 * - Jónsson et al. (2014), Speciation with gene flow in equids despite extensive
 *   chromosomal plasticity, PNAS 111(52):18655-18660 (DOI: 10.1073/pnas.1412627111)
 * - Orlando et al. (2013), Recalibrating Equus evolution using the genome sequence
 *   of an early Middle Pleistocene horse, Nature 499:74-78 (DOI: 10.1038/nature12323)
 */

const EQUID_SPECIES = [
  {
    id: "domestic-horse",
    latin: "Equus ferus caballus",
    chrom: "64",
    hCm: 155,
    hRange: "63–185 cm",
    iucnEn: "Domesticated",
    iucnDe: "Domestiziert",
    iucnCode: "DOM",
    color: "#a7421d",
    en: {
      name: "Domestic Horse",
      role: "The 104+ breeds on Horse Breed Atlas—from 76 cm Falabellas to 180+ cm Shires.",
      note: "All modern breeds descend from the DOM2 Pontic-Caspian steppe lineage (~2200 BC). Carries 64 diploid chromosomes (32 pairs), allowing fertile crosses with Przewalski's horse.",
    },
    de: {
      name: "Hauspferd",
      role: "Alle 104 Rassen im Pferderassen-Atlas – vom 76 cm kleinen Falabella bis zum 180 cm großen Shire Horse.",
      note: "Sämtliche modernen Rassen stammen aus der DOM2-Linie der Pontisch-Kaspischen Steppe (ca. 2200 v. Chr.) und besitzen 64 Chromosomen (32 Paare).",
    },
  },
  {
    id: "przewalski",
    latin: "Equus ferus przewalskii",
    chrom: "66",
    hCm: 140,
    hRange: "130–150 cm",
    iucnEn: "Endangered (EN)",
    iucnDe: "Stark gefährdet (EN)",
    iucnCode: "EN",
    color: "#c97a22",
    linkEn: "/wild-horses/przewalskis-horse/",
    linkDe: "/de/wildpferde/przewalski-pferd/",
    en: {
      name: "Przewalski's Horse (Takhi)",
      role: "The only surviving wild horse lineage outside DOM2—saved from zoo extinction and reintroduced to Mongolia.",
      note: "Has 66 chromosomes (two more than domestic horses) due to a chromosomal split; remarkably, hybrids with domestic horses are still fertile with 65 chromosomes.",
    },
    de: {
      name: "Przewalski-Pferd (Tachi)",
      role: "Einzige erhaltene Wildpferdelinie außerhalb von DOM2 – aus Zoos gerettet und in der Mongolei ausgewildert.",
      note: "Besitzt 66 Chromosomen (zwei mehr als das Hauspferd). Kreuzungen mit Hauspferden bleiben trotz 65 Chromosomen fruchtbar.",
    },
  },
  {
    id: "donkey",
    latin: "Equus africanus asinus",
    chrom: "62",
    hCm: 112,
    hRange: "75–155 cm",
    iucnEn: "Domesticated",
    iucnDe: "Domestiziert",
    iucnCode: "DOM",
    color: "#5b6a77",
    en: {
      name: "Domestic Donkey",
      role: "Domesticated in northeastern Africa ~5,000–7,000 years ago from the African wild ass.",
      note: "Ranges from Miniature Mediterranean donkeys (~80 cm) to giant Poitou and American Mammoth Jackstock (145–155+ cm). Adapted to arid deserts: long heat-radiating ears, upright narrow hooves and calm flight-or-freeze instincts.",
    },
    de: {
      name: "Hausesel",
      role: "Vor ca. 5.000–7.000 Jahren in Nordostafrika aus dem Afrikanischen Wildesel domestiziert.",
      note: "Reicht vom Zwergesel (~80 cm) bis zum riesigen Poitou-Esel (145–155+ cm). An trockene Halbwüsten angepasst: große Ohren zur Wärmeabgabe, steile schmale Hufe und überlegtes Stehenbleiben statt panischer Flucht.",
    },
  },
  {
    id: "mule-hinny",
    latin: "E. caballus × E. asinus",
    chrom: "63",
    hCm: 148,
    hRange: "90–175 cm",
    iucnEn: "Sterile Hybrid",
    iucnDe: "Steriler Hybrid",
    iucnCode: "HYB",
    color: "#7b4fb5",
    en: {
      name: "Mule & Hinny",
      role: "Mule = male donkey (jack) × female horse (mare). Hinny = stallion × female donkey (jenny).",
      note: "Inherits 32 chromosomes from the horse and 31 from the donkey = 63 chromosomes total. Because 63 cannot pair evenly during meiosis, mules and hinnies are almost universally sterile—yet prized for 'hybrid vigour': sure-footedness, endurance and hardiness.",
    },
    de: {
      name: "Maultier & Maulesel",
      role: "Maultier = Eselhengst × Pferdestute. Maulesel = Pferdehengst × Eselstute.",
      note: "Erbt 32 Pferde- und 31 Eselchromosomen = 63 Chromosomen. Durch die ungerade Zahl sind Maultiere und Maulesel fast immer unfruchtbar – aber berühmt für Trittsicherheit, Ausdauer und Robustheit (Heterosis-Effekt).",
    },
  },
  {
    id: "grevys-zebra",
    latin: "Equus grevyi",
    chrom: "46",
    hCm: 150,
    hRange: "140–160 cm",
    iucnEn: "Endangered (EN)",
    iucnDe: "Stark gefährdet (EN)",
    iucnCode: "EN",
    color: "#1f2937",
    en: {
      name: "Grévy's Zebra",
      role: "The largest living wild equid—tall, mule-like rounded ears, narrow pinstripe coat and unstriped white belly.",
      note: "Restricted today to northern Kenya and small pockets of Ethiopia. Stands up to 160 cm (15.3 hands) and weighs 350–450 kg—heavier than a Plains Zebra.",
    },
    de: {
      name: "Grevyzebra",
      role: "Der größte heute lebende Wild-Equide – große runde Ohren, extrem schmale Streifen und weißer Bauch.",
      note: "Kommt heute nur noch im Norden Kenias und in kleinen Teilen Äthiopiens vor. Erreicht bis zu 160 cm Stockmaß und 350–450 kg Gewicht.",
    },
  },
  {
    id: "plains-zebra",
    latin: "Equus quagga",
    chrom: "44",
    hCm: 132,
    hRange: "115–145 cm",
    iucnEn: "Near Threatened (NT)",
    iucnDe: "Potenziell gefährdet (NT)",
    iucnCode: "NT",
    color: "#334155",
    en: {
      name: "Plains Zebra",
      role: "Africa's most widespread zebra, migrating in vast mixed herds across eastern and southern savannas.",
      note: "Broad stripes wrapping all the way under the belly. Despite sharing horse-like size, zebras have aggressive territorial instincts and were never sustainably domesticated.",
    },
    de: {
      name: "Steppenzebra",
      role: "Das häufigste Zebra Afrikas, bekannt aus den großen Wanderherden der ost- und südafrikanischen Savannen.",
      note: "Breite, bis über den Bauch laufende Streifen. Trotz pferdeähnlicher Größe blieben Zebras wegen ihres starken Verteidigungs- und Fluchtverhaltens undomestiziert.",
    },
  },
  {
    id: "mountain-zebra",
    latin: "Equus zebra",
    chrom: "32",
    hCm: 128,
    hRange: "116–146 cm",
    iucnEn: "Vulnerable (VU)",
    iucnDe: "Gefährdet (VU)",
    iucnCode: "VU",
    color: "#475569",
    en: {
      name: "Mountain Zebra",
      role: "Sure-footed cliff-dwelling zebra of South Africa, Namibia and Angola—recognised by its throat dewlap and gridiron rump pattern.",
      note: "Holds the lowest chromosome count of any equid (2n = 32)—more than halved compared to Przewalski's horse (66), illustrating rapid chromosomal fusion across Equus evolution (Jónsson et al., 2014).",
    },
    de: {
      name: "Bergzebra",
      role: "Kletterfähiges Zebra der Gebirge Südafrikas, Namibias und Angolas – erkennbar an der Kehlwamme und dem ‚Gittermuster‘ auf der Kruppe.",
      note: "Besitzt mit nur 32 Chromosomen den niedrigsten Wert aller Equiden – weniger als die Hälfte des Przewalski-Pferdes (66).",
    },
  },
  {
    id: "african-wild-ass",
    latin: "Equus africanus",
    chrom: "62",
    hCm: 125,
    hRange: "115–135 cm",
    iucnEn: "Critically Endangered (CR)",
    iucnDe: "Vom Aussterben bedroht (CR)",
    iucnCode: "CR",
    color: "#b91c1c",
    en: {
      name: "African Wild Ass",
      role: "Wild ancestor of every domestic donkey—fewer than a few hundred individuals survive in Eritrea and Ethiopia.",
      note: "Somali wild asses display striking horizontal zebra-like leg stripes on pale grey-beige coats. The single most threatened wild equid species on Earth.",
    },
    de: {
      name: "Afrikanischer Wildesel",
      role: "Wilder Vorfahre aller Hausesel – in Eritrea und Äthiopien überleben vermutlich nur noch wenige hundert Tiere.",
      note: "Der Somali-Wildesel trägt auffällige Querstreifen an den Beinen. Die weltweit am stärksten vom Aussterben bedrohte Wildpferde-Verwandte.",
    },
  },
  {
    id: "onager-kiang",
    latin: "Equus hemionus / E. kiang",
    chrom: "52–56",
    hCm: 135,
    hRange: "120–142 cm",
    iucnEn: "Near Threatened (NT) / LC",
    iucnDe: "Potenziell gefährdet (NT) / LC",
    iucnCode: "NT",
    color: "#b0731a",
    en: {
      name: "Asiatic Wild Ass (Onager) & Kiang",
      role: "Fast desert and plateau equids of Central Asia, Iran, Mongolia (Khulan) and Tibet (Kiang).",
      note: "Equus hemionus is listed Near Threatened overall (with the Persian Onager subspecies endangered), while the larger Tibetan Kiang (2n = 52) is Least Concern. Capable of 65–70 km/h bursts across stony steppe.",
    },
    de: {
      name: "Asiatischer Wildesel (Onager) & Kiang",
      role: "Schnelle Halbwüsten- und Hochland-Equiden Zentralasiens, Irans, der Mongolei (Khulan) und Tibets (Kiang).",
      note: "Equus hemionus gilt insgesamt als potenziell gefährdet (der Persische Onager als stark bedroht), während der große Tibetische Kiang (52 Chromosomen) als nicht gefährdet eingestuft ist.",
    },
  },
];

const EXTINCT_EQUIDS = [
  {
    id: "tarpan",
    latin: "Equus ferus ferus",
    whenEn: "Extinct late 19th century (last captive mare died 1909)",
    whenDe: "Ausgestorben Ende 19. Jh. (letzte Stute in Gefangenschaft 1909)",
    en: {
      name: "Eurasian Tarpan",
      text: "The native wild horse of European forests and steppes—small (~130 cm), mouse-dun with a dark dorsal stripe and upright mane. Habitat loss, hunting and interbreeding with domestic horses wiped out pure herds by the late 1800s. Modern 'breeding-back' projects produced the Konik and Heck horse, which resemble the Tarpan visually without restoring its extinct genome.",
    },
    de: {
      name: "Eurasischer Tarpan",
      text: "Das ursprüngliche europäische Wildpferd – etwa 130 cm groß, mausgrau (Grullo) mit Aalstrich und Stehmähne. Jagd, Lebensraumverlust und Vermischung mit Hauspferden ließen reine Bestände Ende des 19. Jahrhunderts verschwinden. Rückzüchtungen wie Heckpferd oder Konik ähneln ihm äußerlich, stellen aber nicht sein ausgestorbenes Erbgut wieder her.",
    },
  },
  {
    id: "quagga",
    latin: "Equus quagga quagga",
    whenEn: "Extinct 1883 (last individual died at Artis Zoo, Amsterdam)",
    whenDe: "Ausgestorben 1883 (letztes Tier starb im Artis-Zoo Amsterdam)",
    en: {
      name: "Quagga",
      text: "A striking southern African subspecies of the Plains Zebra that had stripes only on its head, neck and forequarters, fading into solid brown hindquarters and white legs. Relentless hunting drove it to extinction in the wild in the 1870s; ancient DNA confirmed in 1984 that it was a Plains Zebra subspecies rather than a separate species.",
    },
    de: {
      name: "Quagga",
      text: "Eine auffällige südafrikanische Unterart des Steppenzebras, die nur an Kopf, Hals und Vorhand gestreift war und nach hinten hin einfarbig braun auslief. Durch exzessive Bejagung in den 1870er-Jahren ausgerottet; alte DNA bestätigte 1984 die Zugehörigkeit zum Steppenzebra.",
    },
  },
  {
    id: "pleistocene-giants",
    latin: "Equus giganteus / E. occidentalis",
    whenEn: "Late Pleistocene (~10,000–12,000 years ago)",
    whenDe: "Spätes Pleistozän (vor ca. 10.000–12.000 Jahren)",
    en: {
      name: "Ice Age North American Horses (incl. Equus giganteus)",
      text: "Horses evolved in North America for 50 million years before vanishing there at the end of the Ice Age (~10,000 BC). Fossil teeth assigned to Equus giganteus suggest an unusually large Pleistocene horse—often estimated around modern heavy draught heights (180–200+ cm), though because complete skeletons are scarce, exact heights remain scientifically uncertain.",
    },
    de: {
      name: "Eiszeit-Pferde Nordamerikas (u. a. Equus giganteus)",
      text: "Pferde entwickelten sich über 50 Millionen Jahre in Nordamerika, bevor sie am Ende der Eiszeit (~10.000 v. Chr.) dort ausstarben. Fossile Zähne von Equus giganteus deuten auf ein außergewöhnlich großes Urpferd in Kaltblutdimensionen hin – da vollständige Skelette fehlen, bleiben exakte Höhenangaben jedoch unsicher.",
    },
  },
];

const EQUID_SOURCES = [
  { labelEn: "IUCN Red List of Threatened Species — Equidae assessments", labelDe: "IUCN Rote Liste bedrohter Arten — Equidae-Bewertungen", url: "https://www.iucnredlist.org/" },
  { labelEn: "Jónsson, H. et al. (2014) — Speciation with gene flow in equids despite extensive chromosomal plasticity, PNAS 111(52):18655–18660", labelDe: "Jónsson, H. et al. (2014) — Chromosomen-Evolution der Equiden (2n = 32 bis 66), PNAS 111(52):18655–18660", url: "https://doi.org/10.1073/pnas.1412627111" },
  { labelEn: "Orlando, L. et al. (2013) — Recalibrating Equus evolution using an early Middle Pleistocene horse genome, Nature 499:74–78", labelDe: "Orlando, L. et al. (2013) — Evolution der Gattung Equus anhand eiszeitlicher DNA, Nature 499:74–78", url: "https://doi.org/10.1038/nature12323" },
];

function renderEquidScaleChart(lang = "en") {
  const de = lang === "de";
  const rows = [
    { lbl: de ? "Zwergesel" : "Mini Donkey", cm: 82, chrom: "2n=62", col: "#5b6a77" },
    { lbl: de ? "Bergzebra" : "Mountain Zebra", cm: 128, chrom: "2n=32", col: "#475569" },
    { lbl: de ? "Steppenzebra" : "Plains Zebra", cm: 132, chrom: "2n=44", col: "#334155" },
    { lbl: de ? "Przewalski" : "Przewalski's", cm: 140, chrom: "2n=66", col: "#c97a22" },
    { lbl: de ? "Maultier" : "Mule", cm: 148, chrom: "2n=63", col: "#7b4fb5" },
    { lbl: de ? "Grevyzebra" : "Grévy's Zebra", cm: 150, chrom: "2n=46", col: "#1f2937" },
    { lbl: de ? "Vollblut" : "Thoroughbred", cm: 163, chrom: "2n=64", col: "#a7421d" },
    { lbl: de ? "Shire Horse" : "Shire Horse", cm: 173, chrom: "2n=64", col: "#8c3412" },
  ];
  const W = 820, H = 260, baseY = 212, scale = 0.96;
  const colW = (W - 70) / rows.length;
  const grid = [50, 100, 150, 180].map((v) => {
    const y = baseY - v * scale;
    return `<line x1="46" x2="${W - 14}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" opacity="0.14"/>
      <text x="40" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="currentColor" opacity="0.65">${v} cm</text>`;
  }).join("");
  const bars = rows.map((r, i) => {
    const x = 56 + i * colW + colW * 0.16;
    const bw = colW * 0.68;
    const bh = r.cm * scale;
    const y = baseY - bh;
    const cx = x + bw / 2;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="${r.col}" opacity="0.9"/>
      <text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">${r.cm} cm</text>
      <text x="${cx.toFixed(1)}" y="${(y + 18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" opacity="0.92">${r.chrom}</text>
      <text x="${cx.toFixed(1)}" y="${baseY + 18}" text-anchor="middle" font-size="11.5" font-weight="650" fill="var(--ink)">${r.lbl}</text>`;
  }).join("");

  return `<figure class="card" style="padding:14px;">
    <svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:auto;color:var(--ink-3);" role="img" aria-label="${de ? "Schulterhöhe und Chromosomenzahl im Vergleich aller Equiden" : "Shoulder height and chromosome count comparison across living equids"}">
      ${grid}
      <line x1="46" x2="${W - 14}" y1="${baseY}" y2="${baseY}" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
      ${bars}
    </svg>
    <figcaption class="muted small" style="margin-top:6px;">${de ? "Typische Widerrist-/Schulterhöhe und diploide Chromosomenzahl (2n) im Vergleich. Trotz identischer Gattung Equus schwankt 2n von 32 (Bergzebra) bis 66 (Przewalski-Pferd)." : "Typical withers/shoulder height and diploid chromosome count (2n) across genus Equus—ranging from 32 (Mountain Zebra) to 66 (Przewalski's horse)."}</figcaption>
  </figure>`;
}

module.exports = { EQUID_SPECIES, EXTINCT_EQUIDS, EQUID_SOURCES, renderEquidScaleChart };
