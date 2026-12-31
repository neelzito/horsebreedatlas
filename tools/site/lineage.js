/*
 * Horse Breed Family Tree & Historical Lineage Explorer data (EN + DE)
 * for /lineage/ & /de/stammbaum/.
 * Maps all 104 Horse Breed Atlas breeds across 8 documented historical/genetic
 * clusters descending from the DOM2 Pontic-Caspian steppe domestication (~2200 BC),
 * with Przewalski's horse shown as a separate sister branch.
 *
 * Primary references:
 * - Petersen et al. (2013), Genetic Diversity in the Modern Horse Illustrated from
 *   Genome-Wide SNP Data, PLoS ONE 8(1):e54997 (DOI: 10.1371/journal.pone.0054997)
 * - Librado et al. (2021), The origins and spread of domestic horses from the Western
 *   Eurasian steppes, Nature 598:634-640 (DOI: 10.1038/s41586-021-04018-9)
 * - Wutke et al. (2018), Decline of genetic diversity in ancient domestic stallions,
 *   Nature Communications 9:4463 (DOI: 10.1038/s41467-018-06910-x)
 * - Hendricks, B. L. (2007), International Encyclopedia of Horse Breeds, Univ. of Oklahoma Press
 */

const LINEAGE_GROUPS = [
  {
    id: "oriental",
    color: "#a3631c",
    en: {
      name: "Arabian & Oriental Foundation",
      short: "Oriental",
      summary: "Dry, desert- and steppe-adapted light horses (Arabian, Barb, Akhal-Teke, Caspian) whose endurance, refinement and speed reshaped global breeding via the Thoroughbred and European studs.",
    },
    de: {
      name: "Araber & Orientalische Basis",
      short: "Orientalisch",
      summary: "Trockene, ausdauernde Wüsten- und Steppenpferde (Araber, Berber, Achal-Tekkiner, Kaspisches Pferd), die über das Englische Vollblut und europäische Gestüte die weltweite Zucht prägten.",
    },
    breeds: ["arabian", "barb", "akhal-teke", "caspian", "shagya-arabian", "marwari", "kathiawari", "anglo-arabian", "orlov-trotter"],
  },
  {
    id: "iberian",
    color: "#a7421d",
    en: {
      name: "Iberian, Baroque & New World Spanish",
      short: "Iberian & Baroque",
      summary: "Iberian war and dressage horses (Andalusian/PRE, Lusitano) shaped European royal court breeds (Lipizzan, Kladruber, Friesian) and sailed to the Americas to found the Criollo, Paso Fino and Peruvian Paso.",
    },
    de: {
      name: "Iberische, Barock- & Südamerikarassen",
      short: "Iberisch & Barock",
      summary: "Iberische Reit- und Hofpferde (Andalusier/PRE, Lusitano) prägten europäische Barockrassen (Lipizzaner, Kladruber, Friese) und begründeten in Amerika Criollo, Paso Fino und Paso Peruano.",
    },
    breeds: ["andalusian", "lusitano", "sorraia", "lipizzan", "kladruber", "friesian", "frederiksborger", "knabstrupper", "murgese", "maremmano", "paso-fino", "peruvian-paso", "criollo", "mangalarga-marchador", "azteca", "kiger-mustang", "florida-cracker", "nokota", "marsh-tacky"],
  },
  {
    id: "thoroughbred",
    color: "#2f6db5",
    en: {
      name: "Thoroughbred, Racing & Stock Radiation",
      short: "Thoroughbred & Stock",
      summary: "Three Oriental foundation sires bred to English racing mares created the Thoroughbred (General Stud Book, 1791), radiating into the Quarter Horse, Standardbred, Morgan, Paint and Australian Stock Horse.",
    },
    de: {
      name: "Vollblut-, Renn- & Western-Linie",
      short: "Vollblut & Stock",
      summary: "Aus drei orientalischen Gründerhengsten und englischen Rennstuten entstand das Englische Vollblut (General Stud Book 1791) – Basis für Quarter Horse, Standardbred, Morgan und Australian Stock Horse.",
    },
    breeds: ["thoroughbred", "standardbred", "french-trotter", "hackney", "cleveland-bay", "waler", "australian-stock-horse", "don-horse", "canadian-horse", "quarter-horse", "american-paint", "appaloosa", "morgan", "mustang", "curly-horse"],
  },
  {
    id: "gaited",
    color: "#7b4fb5",
    en: {
      name: "North American Gaited & Saddle Breeds",
      short: "American Gaited",
      summary: "Smooth four-beat plantation and trail breeds carrying the DMRT3 gait-keeper allele, blending Thoroughbred, Standardbred, Morgan, Narragansett Pacer and Canadian Horse bloodlines.",
    },
    de: {
      name: "Nordamerikanische Gangpferde",
      short: "US-Gangpferde",
      summary: "Erschütterungsfreie Viertakt-Gangpferde mit dem DMRT3-Gen, entstanden aus Vollblut-, Standardbred-, Morgan-, Narragansett-Pacer- und Canadian-Horse-Blut.",
    },
    breeds: ["american-saddlebred", "tennessee-walking-horse", "missouri-fox-trotter", "rocky-mountain-horse"],
  },
  {
    id: "warmblood",
    color: "#1e7c7b",
    en: {
      name: "European Sport Warmblood Network",
      short: "Sport Warmbloods",
      summary: "Interconnected European state-stud registries uniting local agricultural/coach mare bases with Thoroughbred, Trakehner and Arabian sires for modern Olympic dressage, jumping and eventing.",
    },
    de: {
      name: "Europäische Sport-Warmblüter",
      short: "Warmblüter",
      summary: "Eng vernetzte europäische Zuchtverbände, die regionale Landstuten mit Vollblut-, Trakehner- und Araberhengsten zu modernen Dressur-, Spring- und Vielseitigkeitspferden weiterentwickelten.",
    },
    breeds: ["hanoverian", "holsteiner", "trakehner", "dutch-warmblood", "oldenburg", "westphalian", "bavarian-warmblood", "selle-francais", "belgian-warmblood", "irish-sport-horse", "swedish-warmblood", "danish-warmblood", "swiss-warmblood", "gelderland", "wielkopolski", "budyonny", "nonius"],
  },
  {
    id: "draught",
    color: "#6b4f3a",
    en: {
      name: "Northern & Forest Heavy Coldbloods",
      short: "Heavy Coldbloods",
      summary: "Heavy-boned agricultural and haulage horses descended from medieval European 'Great Horse' and Flemish/Forest stock—with Belgian Draught, Ardennes and Percheron shaping coldbloods worldwide.",
    },
    de: {
      name: "Europäische & US-Kaltblüter",
      short: "Kaltblüter",
      summary: "Schwere Arbeits- und Zugpferde aus dem mittelalterlichen europäischen ‚Schweren Pferd‘ sowie flämisch-ardennischem Blut – weltweit geprägt durch Belgisches Kaltblut, Ardenner und Percheron.",
    },
    breeds: ["shire", "clydesdale", "percheron", "belgian-draught", "suffolk-punch", "irish-draught", "ardennes", "breton", "boulonnais", "comtois", "freiberger", "noriker", "black-forest-horse", "rhenish-german-coldblood", "south-german-coldblood", "schleswig-coldblood", "american-cream-draft", "jutland", "italian-heavy-draft"],
  },
  {
    id: "nordic-steppe",
    color: "#388053",
    en: {
      name: "Nordic, Alpine & Eurasian Steppe Native",
      short: "Nordic & Steppe",
      summary: "Cold-hardy ancient landraces retaining primitive traits (dun dilution, winter coats, sure-footed mountain conformation) from Mongolia and Siberia through the Alps to Norway and Iceland.",
    },
    de: {
      name: "Nordische, Alpine & Steppenrassen",
      short: "Nordisch & Steppe",
      summary: "Extrem wetterfeste, ursprüngliche Landrassen mit Wildpferdmerkmalen (Falbfarbe, dichtes Winterfell, Trittsicherheit) von der Mongolei und Sibirien über die Alpen bis Norwegen und Island.",
    },
    breeds: ["mongolian", "yakutian", "kiso", "icelandic", "fjord", "dole", "gotland-pony", "haflinger", "hucul", "konik", "dulmen-pony", "camargue", "merens", "pottok", "garrano", "bardigiano"],
  },
  {
    id: "celtic-pony",
    color: "#b84f77",
    en: {
      name: "British/Irish Native, Cobs & Modern Ponies",
      short: "Celtic & Modern Ponies",
      summary: "British and Irish moorland and island ponies (Exmoor, Shetland, Welsh, Connemara, Highland) alongside modern sport ponies and miniature horses bred selectively for small stature.",
    },
    de: {
      name: "Britische/Irische, Cob- & Moderne Ponys",
      short: "Insel- & Moderne Ponys",
      summary: "Ursprüngliche britische und irische Moor- und Inselponys (Exmoor, Shetland, Welsh, Connemara, Highland) sowie moderne Reitponys und gezielt klein gezüchtete Miniaturpferde.",
    },
    breeds: ["shetland-pony", "exmoor-pony", "dartmoor-pony", "eriskay-pony", "welsh-pony", "welsh-pony-b", "welsh-cob", "connemara", "new-forest-pony", "fell-pony", "dales-pony", "highland-pony", "newfoundland-pony", "gypsy-vanner", "hackney-pony", "german-riding-pony", "australian-pony", "american-shetland", "pony-of-the-americas", "chincoteague-pony", "falabella", "american-miniature"],
  },
];

// Documented historical cross / studbook parentage edges: childId -> array of documented parent/foundation breedIds
const BREED_PARENTS = {
  "thoroughbred": ["arabian", "barb", "akhal-teke"],
  "anglo-arabian": ["thoroughbred", "arabian"],
  "shagya-arabian": ["arabian"],
  "orlov-trotter": ["arabian", "friesian"],
  "lipizzan": ["andalusian", "kladruber", "arabian"],
  "kladruber": ["andalusian"],
  "frederiksborger": ["andalusian"],
  "knabstrupper": ["frederiksborger", "andalusian"],
  "paso-fino": ["andalusian", "barb"],
  "peruvian-paso": ["andalusian", "barb"],
  "criollo": ["andalusian", "barb"],
  "mangalarga-marchador": ["lusitano", "andalusian"],
  "azteca": ["andalusian", "quarter-horse", "criollo"],
  "mustang": ["andalusian", "barb", "quarter-horse"],
  "quarter-horse": ["thoroughbred", "andalusian", "morgan"],
  "american-paint": ["quarter-horse", "thoroughbred"],
  "appaloosa": ["andalusian", "quarter-horse", "thoroughbred"],
  "standardbred": ["thoroughbred", "morgan", "hackney"],
  "french-trotter": ["thoroughbred", "hackney"],
  "morgan": ["thoroughbred", "arabian", "welsh-cob"],
  "hackney": ["thoroughbred", "friesian"],
  "hackney-pony": ["hackney", "fell-pony", "welsh-pony"],
  "australian-stock-horse": ["waler", "thoroughbred", "arabian", "welsh-cob"],
  "waler": ["thoroughbred", "arabian", "cleveland-bay"],
  "kiger-mustang": ["andalusian", "sorraia", "mustang"],
  "florida-cracker": ["andalusian", "barb"],
  "nokota": ["andalusian", "thoroughbred", "mustang"],
  "marsh-tacky": ["andalusian", "barb"],
  "murgese": ["andalusian", "barb", "arabian"],
  "maremmano": ["andalusian", "barb", "thoroughbred"],
  "nonius": ["thoroughbred", "arabian"],
  "freiberger": ["hanoverian", "oldenburg", "swedish-warmblood"],
  "kathiawari": ["arabian", "marwari"],
  "newfoundland-pony": ["exmoor-pony", "dartmoor-pony", "new-forest-pony", "connemara"],
  "american-saddlebred": ["thoroughbred", "morgan", "standardbred", "canadian-horse"],
  "tennessee-walking-horse": ["standardbred", "morgan", "american-saddlebred", "thoroughbred"],
  "missouri-fox-trotter": ["morgan", "american-saddlebred", "tennessee-walking-horse", "arabian"],
  "rocky-mountain-horse": ["american-saddlebred", "tennessee-walking-horse"],
  "hanoverian": ["thoroughbred", "trakehner", "holsteiner"],
  "holsteiner": ["thoroughbred", "andalusian", "cleveland-bay"],
  "trakehner": ["thoroughbred", "arabian"],
  "dutch-warmblood": ["gelderland", "thoroughbred", "holsteiner", "hanoverian"],
  "oldenburg": ["friesian", "thoroughbred", "hanoverian", "holsteiner"],
  "westphalian": ["hanoverian", "trakehner", "thoroughbred"],
  "bavarian-warmblood": ["hanoverian", "westphalian", "trakehner", "thoroughbred"],
  "selle-francais": ["thoroughbred", "french-trotter", "anglo-arabian"],
  "belgian-warmblood": ["dutch-warmblood", "hanoverian", "selle-francais", "thoroughbred"],
  "irish-sport-horse": ["irish-draught", "thoroughbred"],
  "swedish-warmblood": ["trakehner", "hanoverian", "thoroughbred", "arabian"],
  "danish-warmblood": ["frederiksborger", "trakehner", "holsteiner", "hanoverian"],
  "swiss-warmblood": ["hanoverian", "holsteiner", "selle-francais", "thoroughbred"],
  "gelderland": ["friesian", "oldenburg", "hackney"],
  "wielkopolski": ["trakehner", "arabian", "thoroughbred"],
  "budyonny": ["don-horse", "thoroughbred", "akhal-teke"],
  "clydesdale": ["shire", "belgian-draught"],
  "rhenish-german-coldblood": ["belgian-draught", "ardennes"],
  "south-german-coldblood": ["noriker"],
  "schleswig-coldblood": ["jutland"],
  "italian-heavy-draft": ["breton", "ardennes"],
  "haflinger": ["arabian", "noriker"],
  "gypsy-vanner": ["shire", "clydesdale", "dales-pony", "fell-pony"],
  "welsh-pony-b": ["welsh-pony", "arabian", "thoroughbred"],
  "welsh-cob": ["welsh-pony", "hackney", "andalusian"],
  "german-riding-pony": ["welsh-pony-b", "arabian", "thoroughbred", "hanoverian"],
  "australian-pony": ["welsh-pony", "shetland-pony", "arabian", "hackney"],
  "american-shetland": ["shetland-pony", "hackney-pony"],
  "pony-of-the-americas": ["shetland-pony", "appaloosa", "arabian", "quarter-horse"],
  "falabella": ["criollo", "shetland-pony", "thoroughbred"],
  "american-miniature": ["shetland-pony", "falabella", "welsh-pony"],
  "chincoteague-pony": ["mustang", "shetland-pony", "welsh-pony"],
};

const LINEAGE_SOURCES = [
  {
    labelEn: "Petersen, J. L. et al. (2013) — Genetic Diversity in the Modern Horse Illustrated from Genome-Wide SNP Data, PLoS ONE 8(1):e54997",
    labelDe: "Petersen, J. L. et al. (2013) — Genetische Vielfalt moderner Pferderassen (SNP-Studie), PLoS ONE 8(1):e54997",
    url: "https://doi.org/10.1371/journal.pone.0054997",
  },
  {
    labelEn: "Librado, P. et al. (2021) — The origins and spread of domestic horses from the Western Eurasian steppes, Nature 598:634–640",
    labelDe: "Librado, P. et al. (2021) — Ursprung und Ausbreitung der Hauspferde aus der Pontisch-Kaspischen Steppe, Nature 598:634–640",
    url: "https://doi.org/10.1038/s41586-021-04018-9",
  },
  {
    labelEn: "Wutke, S. et al. (2018) — Decline of genetic diversity in ancient domestic stallions in Europe, Nature Communications 9:4463",
    labelDe: "Wutke, S. et al. (2018) — Entwicklung der genetischen Vielfalt bei historischen Zuchthengsten, Nature Communications 9:4463",
    url: "https://doi.org/10.1038/s41467-018-06910-x",
  },
  {
    labelEn: "General Stud Book (Weatherbys, 1791) & published national breed studbooks",
    labelDe: "General Stud Book (Weatherbys, 1791) sowie veröffentlichte nationale Rasse-Stutbücher",
    url: "https://www.weatherbys.co.uk/horses-racing/general-stud-book",
  },
];

module.exports = { LINEAGE_GROUPS, BREED_PARENTS, LINEAGE_SOURCES };
