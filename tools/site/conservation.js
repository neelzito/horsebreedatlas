/*
 * Heritage Horse Breed Conservation Watchlist (EN + DE) for /conservation/ & /de/bedrohte-rassen/
 * and conservation status badges on individual breed profile pages.
 *
 * Primary conservation authorities cited:
 * - RBST (Rare Breeds Survival Trust, UK Watchlist) — https://www.rbst.org.uk/
 * - The Livestock Conservancy (US Conservation Priority List) — https://livestockconservancy.org/
 * - GEH / BLE (Gesellschaft zur Erhaltung alter und gefährdeter Haustierrassen / TGRDEU Germany)
 *   — https://www.g-e-h.de/ & https://tgrdeu.genres.de/
 */

const CONSERVATION_TIERS = [
  { id: "critical",   color: "#b91c1c", en: "Critical / Priority",   de: "Extrem gefährdet / Priorität" },
  { id: "threatened", color: "#c2621a", en: "Threatened / At Risk",  de: "Stark gefährdet / Bedroht" },
  { id: "watch",      color: "#2f6db5", en: "Watch / Endangered",    de: "Gefährdet / Beobachtung" },
];

const CONSERVATION_LIST = [
  // Critical / Priority (Tier 1 highest urgency)
  {
    id: "suffolk-punch", tier: "critical",
    authority: "RBST (Priority) · Livestock Conservancy (Critical)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Britain's oldest native heavy draught breed. Mechanisation decimated farm numbers after WWII; low active stallion counts keep it at the top of both UK and US conservation watchlists.",
    de: "Großbritanniens älteste heimische Kaltblutrasse. Nach der Mechanisierung der Landwirtschaft brachen die Bestände massiv ein – heute höchste Priorität bei RBST und Livestock Conservancy.",
  },
  {
    id: "cleveland-bay", tier: "critical",
    authority: "RBST (Priority) · Livestock Conservancy (Critical)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "England's oldest established bay carriage and sport breed. Despite encouraging recent foal registrations, small global breeding numbers keep it on both UK Priority and US Critical lists.",
    de: "Englands älteste durchgezüchtete braune Wagen- und Sportpferderasse. Trotz leicht steigender Fohlenzahlen weltweit weiter extrem selten.",
  },
  {
    id: "american-cream-draft", tier: "critical",
    authority: "The Livestock Conservancy (Critical)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "The only heavy draught breed developed in the United States, tracing back to a single champagne-coloured mare ('Old Granny'). Fewer than 200 annual registrations place it in Critical status.",
    de: "Die einzige in den USA entstandene Kaltblutrasse, zurückgehend auf eine einzige Stute (‚Old Granny‘). Weniger als 200 jährliche Eintragungen bedeuten Status ‚Critical‘.",
  },
  {
    id: "caspian", tier: "critical",
    authority: "The Livestock Conservancy (Critical)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Ancient miniature-statured riding horse from northern Iran, thought extinct until rediscovered in 1965. Small global studbook numbers keep it critically rare worldwide.",
    de: "Uralte, pferdetypische Kleinpferderasse aus Nordiran, die erst 1965 wiederentdeckt wurde. Sehr kleiner weltweiter Zuchtbestand.",
  },
  {
    id: "canadian-horse", tier: "critical",
    authority: "The Livestock Conservancy (Critical)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Descended from King Louis XIV's royal French horses shipped to Quebec in the 1660s; survived two near-extinctions and remains Critical with small annual foal crops.",
    de: "Nachfahren königlicher französischer Pferde aus den 1660er-Jahren in Québec. Überlebte zweimal knapp das Aussterben und bleibt stark bedroht.",
  },
  {
    id: "hackney", tier: "critical",
    authority: "RBST (Priority) · Livestock Conservancy (Critical)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "High-stepping British harness horse whose breeding mare numbers dropped sharply in recent decades, placing both Hackney Horse and Hackney Pony under urgent RBST monitoring.",
    de: "Britische Kutschpferderasse mit hoher Knieaktion, deren Zuchtstutenbestand in den letzten Jahrzehnten dramatisch zurückging.",
  },
  {
    id: "hackney-pony", tier: "critical",
    authority: "RBST (Priority)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Small harness-driving cousin of the Hackney Horse. Low annual foal registrations make it one of Britain's most critically rare native equines.",
    de: "Kleine Fahrpony-Variante des Hackney. Sehr geringe jährliche Fohlenzahlen machen es zu einem der seltensten britischen Ponys.",
  },
  {
    id: "exmoor-pony", tier: "critical",
    authority: "RBST (Priority) · Livestock Conservancy (Threatened)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Britain's oldest native moorland pony, surviving in semi-feral herds on Exmoor and conservation grazing sites across the UK and Europe.",
    de: "Großbritanniens ursprünglichstes Moorpony, heute geschützt in halbwilden Herden im Exmoor und in Naturschutz-Beweidungsprojekten.",
  },
  {
    id: "dulmen-pony", tier: "critical",
    authority: "GEH Rote Liste (Kategorie I — Extrem gefährdet)",
    sourceUrl: "https://www.g-e-h.de/",
    en: "Germany's famous Merfelder Bruch herd numbers only a few hundred animals alongside small private breeding groups, placing it in GEH's highest endangerment category.",
    de: "Deutschlands bekannte Herde im Merfelder Bruch umfasst samt Privatzucht nur wenige hundert Tiere – höchste Gefährdungsstufe (Kategorie I) der GEH.",
  },
  {
    id: "eriskay-pony", tier: "critical",
    authority: "RBST (Priority — Critical)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "The last surviving Hebridean native pony of Scotland, reduced to roughly 20 animals in the 1970s. Dedicated island societies rebuilt the population to a few hundred, yet it remains critically rare on the RBST Watchlist.",
    de: "Das letzte ursprüngliche Inselpony der schottischen Hebriden sank in den 1970er-Jahren auf rund 20 Tiere. Trotz engagierter Rettung bleibt es auf der britischen RBST-Liste extrem gefährdet.",
  },
  {
    id: "florida-cracker", tier: "critical",
    authority: "The Livestock Conservancy (Critical)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Descended from 16th-century Spanish horses brought to Florida; nearly wiped out after 1930s cattle shifts until private families and the State of Florida established preservation herds.",
    de: "Nachfahren spanischer Pferde des 16. Jahrhunderts in Florida; im 20. Jahrhundert fast verdrängt und heute durch Familien- und Staats-Erhaltungsherden vor dem Aussterben bewahrt.",
  },
  {
    id: "newfoundland-pony", tier: "critical",
    authority: "The Livestock Conservancy (Critical) · Heritage Animal of NL",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Once thousands worked across Newfoundland's fishing villages; mechanisation and meat exports cut numbers to fewer than 100 in the 1980s before provincial heritage protection in 1997 helped stabilize the breed.",
    de: "Einst tausendfach auf Neufundland im Einsatz, schrumpfte der Bestand in den 1980er-Jahren auf unter 100 Tiere; seit 1997 als geschütztes Kulturerbe Neufundlands anerkannt.",
  },
  {
    id: "sorraia", tier: "critical",
    authority: "Portuguese Heritage Conservation (Rare)",
    sourceUrl: "https://en.wikipedia.org/wiki/Sorraia",
    en: "Rescued in 1937 by zoologist Ruy d'Andrade from a wild remnant of twelve animals in Portugal's Sorraia valley; the global purebred population remains only a few hundred horses.",
    de: "1937 vom Zoologen Ruy d’Andrade aus zwölf überlebenden Tieren im portugiesischen Sorraia-Tal gerettet; weltweit existieren heute nur wenige hundert reinrassige Pferde.",
  },
  {
    id: "marsh-tacky", tier: "critical",
    authority: "The Livestock Conservancy (Critical) · Equus Survival Trust",
    sourceUrl: "https://livestockconservancy.org/heritage-breeds/conservation-priority-list/",
    en: "South Carolina's official state horse and a Colonial Spanish coastal survivor; roughly 400 Marsh Tackies remain worldwide, safeguarded by a closed studbook created in 2010.",
    de: "Offizielles Staatspferd von South Carolina mit kolonialspanischen Wurzeln – weltweit existieren nur noch rund 400 Tiere, geschützt durch ein seit 2010 geschlossenes Stutbuch.",
  },
  {
    id: "nokota", tier: "critical",
    authority: "Nokota Horse Conservancy (Rare / Preservation)",
    sourceUrl: "https://www.nokotahorse.org/",
    en: "Preserved from feral bands trapped inside Theodore Roosevelt National Park in the 1940s; Leo and Frank Kuntz founded the Nokota Horse Conservancy in 1999 to protect remaining traditional bloodlines.",
    de: "Erhalten aus halbwilden Herden, die in den 1940er-Jahren im Theodore-Roosevelt-Nationalpark eingeschlossen wurden; die Nokota Horse Conservancy schützt seit 1999 die ursprünglichen Linien.",
  },
  {
    id: "kiso", tier: "critical",
    authority: "FAO DAD-IS (Critically Endangered) · Kiso Pony Conservation Group",
    sourceUrl: "https://www.fao.org/dad-is/en/",
    en: "Honshu's sole native horse breed fell from 6,823 horses in 1899 to just 32 animals in 1976 after Meiji-era military crossbreeding; modern herds descend from a single shrine stallion's son (Daisan-Haruyama, 1951) and number roughly 150.",
    de: "Das einzige heimische Pferd der japanischen Hauptinsel Honshu sank von 6.823 Tieren (1899) auf nur 32 Tiere im Jahr 1976; heutige Bestände (~150 Pferde) gehen auf einen einzigen Tempelhengst zurück.",
  },

  // Threatened / At Risk
  {
    id: "shire", tier: "threatened",
    authority: "RBST (At Risk) · Livestock Conservancy (Critical US)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Once over a million strong on British farms and breweries; now listed At Risk by RBST and Critical in North America as heavy-horse breeding remains niche.",
    de: "Einst über eine Million Tiere in Großbritannien – heute auf der britischen RBST-Liste (‚At Risk‘) und in Nordamerika als ‚Critical‘ geführt.",
  },
  {
    id: "clydesdale", tier: "threatened",
    authority: "RBST (At Risk) · Livestock Conservancy (Threatened)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Iconic Scottish draught horse famous worldwide in hitches, yet global breeding mare numbers remain small enough to keep it on both UK and US conservation watchlists.",
    de: "Weltberühmtes schottisches Kaltblut, dessen tatsächlicher Zuchtstutenbestand weltweit jedoch so klein ist, dass es in Großbritannien und den USA als bedroht gilt.",
  },
  {
    id: "dales-pony", tier: "threatened",
    authority: "RBST (At Risk) · Livestock Conservancy (Critical US)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Hardy black working pony from the Yorkshire Dales that nearly vanished after WWII; active breed society conservation grants support its recovery.",
    de: "Robustes, meist schwarzes Arbeitspferd aus den Yorkshire Dales, das nach dem Zweiten Weltkrieg fast verschwand und heute gezielt gefördert wird.",
  },
  {
    id: "dartmoor-pony", tier: "threatened",
    authority: "RBST (At Risk) · Livestock Conservancy (Threatened)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Native Devon moorland pony showing encouraging recent increases in registered dams, though effective population size still requires careful monitoring.",
    de: "Britisches Moorpony aus Devon mit erfreulich steigenden Zuchtstutenzahlen, das wegen seiner begrenzten Populationsgröße weiter überwacht wird.",
  },
  {
    id: "fell-pony", tier: "threatened",
    authority: "RBST (At Risk) · Livestock Conservancy (Threatened)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Cumbrian mountain pony closely related to the Dales. Strong recent registration growth is helping stabilize genetic diversity.",
    de: "Gebirgspony aus Nordengland und enger Verwandter des Dales-Ponys. Zuletzt deutlich steigende Eintragungen stärken die genetische Basis.",
  },
  {
    id: "highland-pony", tier: "threatened",
    authority: "RBST (At Risk)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Scotland's largest native pony breed, historically carrying deer and peat from the Highlands; safeguarded by the Highland Pony Society and RBST.",
    de: "Schottlands größte heimische Ponyrasse – heute als Kultur- und Freizeitpferd durch die Highland Pony Society und RBST geschützt.",
  },
  {
    id: "schleswig-coldblood", tier: "threatened",
    authority: "GEH Rote Liste (Kategorie II — Stark gefährdet)",
    sourceUrl: "https://www.g-e-h.de/",
    en: "Northern German compact chestnut draught breed closely tied to the Danish Jutland; protected as a conservation population with active anti-inbreeding initiatives.",
    de: "Norddeutsches, meist fuchs-farbenes Kaltblut mit engen Wurzeln zum Jütländer. In der GEH-Kategorie II (stark gefährdet) mit aktiven Erhaltungsprogrammen.",
  },
  {
    id: "gotland-pony", tier: "threatened",
    authority: "The Livestock Conservancy (Threatened)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Ancient Swedish forest pony (Gotlandsruss) with a semi-wild Lojsta Moor herd on Gotland; small global population keeps it under conservation watch.",
    de: "Alte schwedische Waldponyrasse (Gotlandsruss) mit halbwilder Herde auf Gotland; weltweit kleiner Bestand unter Schutzbeobachtung.",
  },
  {
    id: "pottok", tier: "threatened",
    authority: "Basque & French Native Breed Conservation (Endangered)",
    sourceUrl: "https://www.ifce.fr/",
    en: "Genetically distinct Pyrenean mountain pony of the Basque Country; habitat loss and crossbreeding reduced purebred herds, prompting dedicated Book A mountain reserves.",
    de: "Genetisch eigenständiges Pyrenäen-Pony des Baskenlands; Lebensraumverlust und Kreuzungen dezimierten den reinrassigen Bestand, sodass spezielle Schutzreservate eingerichtet wurden.",
  },
  {
    id: "garrano", tier: "threatened",
    authority: "ACERG & DGAV Portugal (Endangered Native Breed)",
    sourceUrl: "https://www.acerg.pt/",
    en: "Ancient Celtic-type mountain pony of northern Portugal's Peneda-Gerês hills; safeguarded by ACERG and valued today for natural wildfire-prevention grazing.",
    de: "Urtümliches keltisches Gebirgspony Nordportugals (Peneda-Gerês); durch die Zuchtvereinigung ACERG geschützt und heute wichtig für die Waldbrand-Beweidung.",
  },

  // Watch / Endangered (German Tier III & Regional Heritage)
  {
    id: "black-forest-horse", tier: "watch",
    authority: "GEH Rote Liste (Kategorie III — Gefährdet)",
    sourceUrl: "https://www.g-e-h.de/",
    en: "Compact dark-chestnut forestry horse with a flaxen mane from southwestern Germany's Black Forest; stabilized by dedicated breeding in Baden-Württemberg but still listed as endangered.",
    de: "Kompaktes Dunkelfuchs-Kaltblut mit heller Mähne aus dem Schwarzwald. Durch engagierte Zucht stabilisiert, aber weiterhin in GEH-Kategorie III (gefährdet).",
  },
  {
    id: "rhenish-german-coldblood", tier: "watch",
    authority: "GEH Rote Liste (Kategorie III — Gefährdet)",
    sourceUrl: "https://www.g-e-h.de/",
    en: "Heavy German farm draught breed modelled on Belgian stock; supported by federal and state livestock conservation programs.",
    de: "Schweres deutsches Kaltblut auf belgischer Grundlage – durch Erhaltungsprogramme stabilisiert, aber weiter als gefährdet eingestuft.",
  },
  {
    id: "south-german-coldblood", tier: "watch",
    authority: "GEH Rote Liste (Kategorie III · BLE Beobachtungspopulation)",
    sourceUrl: "https://tgrdeu.genres.de/",
    en: "Bavarian mountain and forestry coldblood closely related to the Austrian Noriker; healthier numbers than northern German draughts but still monitored.",
    de: "Bayerisches Kaltblut mit enger Verwandtschaft zum österreichischen Noriker. Stabilere Bestände, aber weiterhin in der BLE-Beobachtungspopulation.",
  },
  {
    id: "new-forest-pony", tier: "watch",
    authority: "RBST (Watchlist — Native breed monitored)",
    sourceUrl: "https://www.rbst.org.uk/",
    en: "Semi-feral ponies grazing Hampshire's ancient New Forest common land; numbers remain healthier than moorland cousins yet still monitored for genetic diversity.",
    de: "Halbwilde Ponys im südenglischen New Forest; stabiler als kleinere britische Rassen, aber genetisch unter laufender Beobachtung.",
  },
  {
    id: "lipizzan", tier: "watch",
    authority: "The Livestock Conservancy (Watch)",
    sourceUrl: "https://livestockconservancy.org/",
    en: "Baroque court horse of the Spanish Riding School and Piber/Lipica state studs; fewer than ~10,000 purebred animals worldwide keep it under conservation monitoring.",
    de: "Barockpferd der Spanischen Hofreitschule und der Gestüte Lipica & Piber – mit weltweit unter rund 10.000 reinrassigen Tieren dauerhaft beobachtet.",
  },
  {
    id: "nonius", tier: "watch",
    authority: "Hungarian National Heritage Breed (~450 breeding mares)",
    sourceUrl: "https://noniusz.hu/",
    en: "Reduced to roughly 50 mares after WWII at Mezőhegyes State Stud; dedicated Hungarian preservation programs rebuilt the population to around 450 mares and 80 stallions today.",
    de: "Nach dem Zweiten Weltkrieg am Staatsgestüt Mezőhegyes auf rund 50 Stuten geschrumpft; ungarische Erhaltungsprogramme stabilisierten den Bestand heute auf etwa 450 Zuchtstuten.",
  },
];

const CONSERVATION_BY_ID = Object.fromEntries(CONSERVATION_LIST.map((c) => [c.id, c]));

const CONSERVATION_SOURCES = [
  { labelEn: "Rare Breeds Survival Trust (RBST) — UK Equine Watchlist", labelDe: "Rare Breeds Survival Trust (RBST) — Britische Watchlist für Pferde & Ponys", url: "https://www.rbst.org.uk/" },
  { labelEn: "The Livestock Conservancy — Equine Conservation Priority List (CPL)", labelDe: "The Livestock Conservancy — US-Prioritätsliste gefährdeter Pferderassen", url: "https://livestockconservancy.org/" },
  { labelEn: "GEH — Rote Liste der gefährdeten einheimischen Nutztierrassen (Deutschland)", labelDe: "GEH — Rote Liste der gefährdeten einheimischen Nutztierrassen (Deutschland)", url: "https://www.g-e-h.de/" },
  { labelEn: "BLE / TGRDEU — Zentrale Dokumentation Tiergenetischer Ressourcen in Deutschland", labelDe: "BLE / TGRDEU — Zentrale Dokumentation Tiergenetischer Ressourcen in Deutschland", url: "https://tgrdeu.genres.de/" },
];

module.exports = { CONSERVATION_TIERS, CONSERVATION_LIST, CONSERVATION_BY_ID, CONSERVATION_SOURCES };
