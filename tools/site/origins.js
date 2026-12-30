/*
 * World Horse Atlas (/origins/ & /de/herkunft/):
 * Maps all 104 horse breeds + Przewalski's horse onto the Robinson-projection
 * country map (extracted from Explain my World: Atlas into atlas-world.json),
 * defines dedicated EN + DE landing pages for major horse-breeding nations,
 * and renders the interactive choropleth SVG world map.
 */
const ATLAS = require("./atlas-world.json");

// Multi-country / historical breeds mapped to modern homeland ISO codes
// Primary ISO is first; secondary ISOs also highlight on the map.
const EXTRA_COUNTRIES = {
  arabian: ["SA", "JO", "OM", "YE"],
  trakehner: ["DE", "PL", "RU"],
  hucul: ["RO", "UA", "PL", "SK"],
  "paso-fino": ["CO", "PR"],
  criollo: ["AR", "UY", "BR"],
  barb: ["MA", "DZ", "TN"],
  ardennes: ["BE", "FR", "LU"],
  pottok: ["FR", "ES"],
};

// Dedicated SEO landing pages for countries with 2+ breeds (primary or shared)
const ORIGIN_PAGES = [
  {
    iso: "GB",
    slugEn: "united-kingdom",
    slugDe: "grossbritannien",
    en: {
      name: "United Kingdom",
      adj: "British",
      title: "British Horse & Pony Breeds: All Native & Heavy Breeds to Scale",
      h1: "British horse & pony breeds",
      lede: "From the 97 cm Shetland pony and hardy moorland natives to the Thoroughbred and towering Shire—every British and Scottish breed on this site, drawn to scale.",
      intro: "No country has shaped the modern horse world across as many sizes as Great Britain. Rugged island and moorland climates produced native mountain and moorland pony breeds (Shetland, Welsh, Exmoor, Dartmoor, Eriskay, New Forest, Fell, Dales, Highland), 17th-century racing created the global Thoroughbred, and heavy clay farmland gave rise to the Shire, Clydesdale and Suffolk Punch.",
    },
    de: {
      name: "Großbritannien",
      adj: "Britische",
      title: "Britische Pferde- & Ponyrassen: Alle Rassen im Maßstab",
      h1: "Britische Pferde- & Ponyrassen",
      lede: "Vom 97 cm kleinen Shetlandpony und robusten Moorponys bis zum Englischen Vollblut und riesigen Shire Horse – alle britischen Rassen maßstabsgetreu.",
      intro: "Kaum ein Land hat so viele eigenständige Pferde- und Ponyrassen hervorgebracht wie Großbritannien: raue Inseln und Moore formten zähe Mountain-&-Moorland-Ponyrassen (darunter Shetland, Welsh, Exmoor, Dartmoor und Eriskay), die Rennbahn brachte das Englische Vollblut hervor, und schwere Ackerböden prägten Giganten wie Shire Horse, Clydesdale und Suffolk Punch.",
    },
  },
  {
    iso: "US",
    slugEn: "united-states",
    slugDe: "usa",
    en: {
      name: "United States",
      adj: "American",
      title: "American Horse Breeds: All US Breeds Drawn to Scale",
      h1: "American horse breeds",
      lede: "Quarter Horses, Mustangs, Nokotas, Marsh Tackies, Appaloosas, Paint Horses, Morgans and gaited breeds—every breed developed in the United States, compared to scale.",
      intro: "Reintroduced by Spanish explorers in the 16th century and crossed with British, European and colonial stock, horses in the United States evolved into distinct working, colonial and gaited traditions: agile Quarter Horses, Paints and Appaloosas, western Mustangs and Nokotas, rare Colonial Spanish Marsh Tackies and Florida Crackers, and smooth four-beat gaited saddle breeds.",
    },
    de: {
      name: "USA",
      adj: "Amerikanische",
      title: "Amerikanische Pferderassen: Alle US-Rassen im Maßstab",
      h1: "Amerikanische Pferderassen",
      lede: "Quarter Horse, Mustang, Nokota, Marsh Tacky, Appaloosa, Paint Horse, Morgan und Gangpferde – alle US-Pferderassen maßstabsgetreu verglichen.",
      intro: "Nach der Wiedereinführung durch spanische Entdecker entstanden in Nordamerika eigenständige Arbeits-, Kolonial- und Gangpferderassen: wendige Westernpferde wie Quarter Horse, Paint und Appaloosa, Präriepferde wie Mustang und Nokota, seltene kolonialspanische Marsh Tackies und Florida Cracker sowie bequeme Gangpferde.",
    },
  },
  {
    iso: "DE",
    slugEn: "germany",
    slugDe: "deutschland",
    en: {
      name: "Germany",
      adj: "German",
      title: "German Horse Breeds: Warmbloods, Coldbloods & Ponies to Scale",
      h1: "German horse breeds",
      lede: "Olympic sport warmbloods (Hanoverian, Holsteiner, Oldenburg, Trakehner, Westphalian), regional heavy coldbloods and native ponies—every German breed to scale.",
      intro: "Germany is the powerhouse of modern Olympic sport-horse breeding. Historic state studs (Landgestüte) transformed carriage and cavalry horses into athletic warmbloods—Hanoverian, Holsteiner, Oldenburg, Westphalian, Trakehner and Bavarian Warmblood—alongside distinct regional draught coldbloods (Black Forest, Rhenish, Schleswig, South German) and the semi-wild Dülmen pony.",
    },
    de: {
      name: "Deutschland",
      adj: "Deutsche",
      title: "Deutsche Pferderassen: Warmblüter, Kaltblüter & Ponys im Maßstab",
      h1: "Deutsche Pferderassen",
      lede: "Olympische Sportwarmblüter (Hannoveraner, Holsteiner, Oldenburger, Trakehner, Westfale), regionale Kaltblüter und Ponys – alle deutschen Rassen im Überblick.",
      intro: "Deutschland zählt weltweit zu den bedeutendsten Pferdezuchtnationen. Historische Landgestüte formten weltberühmte Sportwarmblüter wie Hannoveraner, Holsteiner, Oldenburger, Westfale und Trakehner – ergänzt durch charakterstarke regionale Kaltblutrassen (Schwarzwälder, Rheinisch-Deutsches, Schleswiger, Süddeutsches Kaltblut), das Deutsche Reitpony und die halbwilden Dülmener Ponys.",
    },
  },
  {
    iso: "FR",
    slugEn: "france",
    slugDe: "frankreich",
    en: {
      name: "France",
      adj: "French",
      title: "French Horse Breeds: Percheron, Selle Français, Camargue & More",
      h1: "French horse breeds",
      lede: "From the grey Camargue horses of the Rhône marshes and athletic Selle Français to France's famous heavy draught breeds—all French breeds drawn to scale.",
      intro: "France preserves one of Europe's richest regional horse traditions, anchored by nine historic draught breeds (including the Percheron, Breton, Boulonnais, Comtois and shared Ardennes), world-class sport horses (Selle Français, Anglo-Arabian, French Trotter), and hardy regional mounts like the Camargue and mountain Mérens.",
    },
    de: {
      name: "Frankreich",
      adj: "Französische",
      title: "Französische Pferderassen: Percheron, Selle Français, Camargue & mehr",
      h1: "Französische Pferderassen",
      lede: "Von den weißen Camargue-Pferden der Rhône-Sümpfe über das Selle Français bis zu berühmten französischen Kaltblütern – alle Rassen maßstabsgetreu.",
      intro: "Frankreich bewahrt eine der vielfältigsten regionalen Pferdekulturen Europas: weltbekannte Kaltblüter wie Percheron, Bretone, Boulonnais, Comtois und Ardenner, erfolgreiche Sportpferde (Selle Français, Anglo-Araber, Französischer Traber) sowie urwüchsige Regionalrassen wie das Camargue-Pferd und das schwarze Mérens-Pferd aus den Pyrenäen.",
    },
  },
  {
    iso: "DK",
    slugEn: "denmark",
    slugDe: "daenemark",
    en: {
      name: "Denmark",
      adj: "Danish",
      title: "Danish Horse Breeds: Knabstrupper, Danish Warmblood & Jutland",
      h1: "Danish horse breeds",
      lede: "Royal baroque horses, spotted Knabstruppers, heavy chestnut Jutland draughts and modern Olympic dressage warmbloods—Denmark's 4 breeds drawn to scale.",
      intro: "Despite its small size, Denmark has contributed four unmistakable breeds to equestrian history: the royal Frederiksborger, the leopard-spotted Knabstrupper, the powerhouse Jutland draught horse, and the world-ranked Danish Warmblood.",
    },
    de: {
      name: "Dänemark",
      adj: "Dänische",
      title: "Dänische Pferderassen: Knabstrupper, Dänisches Warmblut & Jütländer",
      h1: "Dänische Pferderassen",
      lede: "Königliche Barockpferde, getupfte Knabstrupper, schwere Jütländer Kaltblüter und moderne Dressur-Warmblüter – alle 4 dänischen Rassen im Maßstab.",
      intro: "Trotz seiner geringen Landesgröße prägt Dänemark die Pferdewelt mit vier unverwechselbaren Rassen: dem königlichen Frederiksborger, dem getigerten Knabstrupper, dem kräftigen Jütländer Kaltblut und dem international erfolgreichen Dänischen Warmblut.",
    },
  },
  {
    iso: "NL",
    slugEn: "netherlands",
    slugDe: "niederlande",
    en: {
      name: "Netherlands",
      adj: "Dutch",
      title: "Dutch Horse Breeds: Friesian, Dutch Warmblood & Gelderlander",
      h1: "Dutch horse breeds",
      lede: "The iconic jet-black Friesian, the Olympic-dominating Dutch Warmblood (KWPN) and the classic Gelderlander carriage horse—compared side by side to scale.",
      intro: "Dutch breeding spans two contrasting masterpieces: the ancient, feathered black Friesian of the northern province of Friesland, and the KWPN registry—which evolved from the versatile Gelderlander into today's top-ranked Dutch Warmblood sport horse.",
    },
    de: {
      name: "Niederlande",
      adj: "Niederländische",
      title: "Niederländische Pferderassen: Friese, KWPN & Gelderländer",
      h1: "Niederländische Pferderassen",
      lede: "Der tiefschwarze Friese, das im Spitzensport führende Niederländische Warmblut (KWPN) und der elegante Gelderländer maßstabsgetreu im Vergleich.",
      intro: "Die niederländische Pferdezucht vereint Tradition und modernen Spitzensport: den weltberühmten schwarzen Friesen aus Friesland sowie den KWPN-Zuchtverband, aus dem neben dem klassischen Gelderländer das weltweit führende Niederländische Warmblut hervorging.",
    },
  },
  {
    iso: "IE",
    slugEn: "ireland",
    slugDe: "irland",
    en: {
      name: "Ireland",
      adj: "Irish",
      title: "Irish Horse Breeds: Connemara, Irish Draught & Irish Sport Horse",
      h1: "Irish horse breeds",
      lede: "Ireland's famous trio—the athletic Connemara pony, the versatile Irish Draught and the world-beating Irish Sport Horse—drawn to scale.",
      intro: "Ireland's limestone pastures and hunting heritage produced three celebrated jumping and eventing breeds: the sure-footed Connemara pony of Galway, the sensible Irish Draught, and the Irish Sport Horse (traditionally an Irish Draught × Thoroughbred cross).",
    },
    de: {
      name: "Irland",
      adj: "Irische",
      title: "Irische Pferderassen: Connemara, Irish Draught & Irish Sport Horse",
      h1: "Irische Pferderassen",
      lede: "Irlands berühmtes Trio – das sprunggewaltige Connemara-Pony, das vielseitige Irish Draught und das erfolgreiche Irish Sport Horse im Maßstab.",
      intro: "Irlands kalkreiche Weiden und Jagdreit-Tradition brachten drei herausragende Spring- und Vielseitigkeitsrassen hervor: das wendige Connemara-Pony, das nervenstarke Irish Draught und das international führende Irish Sport Horse.",
    },
  },
  {
    iso: "RU",
    slugEn: "russia",
    slugDe: "russland",
    en: {
      name: "Russia",
      adj: "Russian",
      title: "Russian Horse Breeds: Orlov Trotter, Budyonny & Yakutian Horse",
      h1: "Russian horse breeds",
      lede: "From Siberia's −70 °C Yakutian horse to the fast Orlov Trotter and golden Budyonny sport horse—Russia's native breeds compared to scale.",
      intro: "Spanning Arctic tundra and southern steppes (the ancient homeland of horse domestication), Russia developed extraordinarily varied breeds: the cold-adapted Yakutian horse of Siberia, Count Orlov's famous 18th-century Orlov Trotter, and the athletic Budyonny.",
    },
    de: {
      name: "Russland",
      adj: "Russische",
      title: "Russische Pferderassen: Orlow-Traber, Budjonny & Jakutenpferd",
      h1: "Russische Pferderassen",
      lede: "Vom sibirischen Jakutenpferd für −70 °C bis zum schnellen Orlow-Traber und dem goldfarbenen Budjonny – russische Pferderassen im Maßstab.",
      intro: "Von der arktischen Tundra bis zu den südlichen Steppen (der Urheimat der Hauspferde) entstanden in Russland extrem unterschiedliche Rassen: das kältefeste Jakutenpferd, der berühmte Orlow-Traber des 18. Jahrhunderts und das ausdauernde Budjonny-Sportpferd.",
    },
  },
  {
    iso: "BE",
    slugEn: "belgium",
    slugDe: "belgien",
    en: {
      name: "Belgium",
      adj: "Belgian",
      title: "Belgian Horse Breeds: Belgian Draught, Ardennes & Belgian Warmblood",
      h1: "Belgian horse breeds",
      lede: "Heavy powerhouse draught breeds (Belgian Draught & Ardennes) alongside the Olympic show-jumping Belgian Warmblood (BWP)—drawn to scale.",
      intro: "Belgium is equally renowned for giant coldbloods—the Belgian Draught (Brabant) and the ancient Ardennes—and for the Belgian Warmblood (BWP), one of the world's top show-jumping studbooks.",
    },
    de: {
      name: "Belgien",
      adj: "Belgische",
      title: "Belgische Pferderassen: Belgisches Kaltblut, Ardenner & BWP",
      h1: "Belgische Pferderassen",
      lede: "Kraftvolle Kaltblutrassen (Belgisches Kaltblut & Ardenner) neben dem im Springsport weltberühmten Belgischen Warmblut (BWP) im Maßstab.",
      intro: "Belgien steht gleichermaßen für gewaltige Kaltblüter – das Belgische Kaltblut (Brabanter) und den urwüchsigen Ardenner – wie für das Belgische Warmblut (BWP), eines der erfolgreichsten Springpferde-Zuchtbücher der Welt.",
    },
  },
  {
    iso: "AT",
    slugEn: "austria",
    slugDe: "oesterreich",
    en: {
      name: "Austria",
      adj: "Austrian",
      title: "Austrian Horse Breeds: Haflinger & Noriker Drawn to Scale",
      h1: "Austrian horse breeds",
      lede: "The golden Alpine Haflinger and the sure-footed Noriker mountain draught horse—Austria's historic alpine breeds compared to scale.",
      intro: "Austria's steep Alpine valleys bred sure-footed, calm mountain horses: the chestnut-and-flaxen Haflinger (developed across Tyrol and South Tyrol) and the muscular, often leopard-spotted Noriker coldblood.",
    },
    de: {
      name: "Österreich",
      adj: "Österreichische",
      title: "Österreichische Pferderassen: Haflinger & Noriker im Maßstab",
      h1: "Österreichische Pferderassen",
      lede: "Der goldblonde Haflinger und das trittsichere Gebirgskaltblut Noriker – Österreichs traditionsreiche Alpenrassen maßstabsgetreu im Vergleich.",
      intro: "In den steilen Alpentälern Österreichs entstanden trittsichere, nervenstarke Gebirgspferde: der unverwechselbare Haflinger (Tirol und Südtirol) sowie das kräftige, oft getigerte Noriker-Kaltblut.",
    },
  },
  {
    iso: "NO",
    slugEn: "norway",
    slugDe: "norwegen",
    en: {
      name: "Norway",
      adj: "Norwegian",
      title: "Norwegian Horse Breeds: Fjord Horse & Dole Gudbrandsdal",
      h1: "Norwegian horse breeds",
      lede: "The iconic dun Fjord horse with its upright striped mane and the sturdy Dole Gudbrandsdal—Norway's native breeds compared to scale.",
      intro: "Norway's mountain farms and steep fjords shaped hardy, versatile working breeds: the unmistakable dun Fjord horse—one of the world's oldest purebreds—and the powerful Dole Gudbrandsdal.",
    },
    de: {
      name: "Norwegen",
      adj: "Norwegische",
      title: "Norwegische Pferderassen: Fjordpferd & Dölepferd im Maßstab",
      h1: "Norwegische Pferderassen",
      lede: "Das falbfarbene Fjordpferd mit seiner Stehmähne und das kräftige Dölepferd (Dølahest) – Norwegens heimische Rassen maßstabsgetreu verglichen.",
      intro: "Norwegens steile Fjorde und karge Bergbauernhöfe formten robuste Allround-Rassen: das weltweit bekannte Fjordpferd mit zweifarbiger Stehmähne und das kraftvolle Dölepferd aus dem Gudbrandsdal.",
    },
  },
  {
    iso: "SE",
    slugEn: "sweden",
    slugDe: "schweden",
    en: {
      name: "Sweden",
      adj: "Swedish",
      title: "Swedish Horse Breeds: Gotland Pony & Swedish Warmblood",
      h1: "Swedish horse breeds",
      lede: "The ancient semi-wild Gotland forest pony and the royal-stud Swedish Warmblood—Sweden's two signature breeds drawn to scale.",
      intro: "Sweden's equine heritage spans from the small, swift Gotland Pony (which still roams free in a forest herd on the island of Gotland) to the Swedish Warmblood, rooted in 17th-century royal cavalry studs.",
    },
    de: {
      name: "Schweden",
      adj: "Schwedische",
      title: "Schwedische Pferderassen: Gotland-Pony & Schwedisches Warmblut",
      h1: "Schwedische Pferderassen",
      lede: "Das urwüchsige Gotland-Pony und das aus königlichen Gestüten stammende Schwedische Warmblut maßstabsgetreu im Vergleich.",
      intro: "Schwedens Pferdetradition reicht vom flinken, halbwilden Gotland-Pony der gleichnamigen Ostseeinsel bis zum Schwedischen Warmblut, das aus königlichen Kavalleriegestüten des 17. Jahrhunderts hervorging.",
    },
  },
  {
    iso: "PL",
    slugEn: "poland",
    slugDe: "polen",
    en: {
      name: "Poland",
      adj: "Polish",
      title: "Polish Horse Breeds: Konik, Wielkopolski & Hucul Drawn to Scale",
      h1: "Polish horse breeds",
      lede: "The mouse-grey Konik forest horse, the athletic Wielkopolski warmblood and the Carpathian Hucul—Poland's breeds compared to scale.",
      intro: "Poland combines ancient primitive horse conservation—through the grullo-coloured Konik and mountain Hucul—with refined warmblood breeding led by the Wielkopolski and East Prussian Trakehner heritage.",
    },
    de: {
      name: "Polen",
      adj: "Polnische",
      title: "Polnische Pferderassen: Konik, Wielkopolski & Huzule im Maßstab",
      h1: "Polnische Pferderassen",
      lede: "Der mausfalbene Konik, das athletische Wielkopolski-Warmblut und der karpatische Huzule – polnische Pferderassen im Maßstab.",
      intro: "Polen verbindet den Erhalt ursprünglicher Kleinpferderassen wie dem mausfalbenen Konik und dem gebirgstauglichen Huzulen mit einer langen Warmblut-Tradition rund um das Wielkopolski.",
    },
  },
  {
    iso: "IT",
    slugEn: "italy",
    slugDe: "italien",
    en: {
      name: "Italy",
      adj: "Italian",
      title: "Italian Horse Breeds: Murgese, Maremmano, Bardigiano & Heavy Draft",
      h1: "Italian horse breeds",
      lede: "From the jet-black Murgese of Puglia and Tuscan Maremmano of the Butteri to the Apennine Bardigiano and Italian Heavy Draft—drawn to scale.",
      intro: "Italy's varied landscapes produced four distinct regional traditions: the baroque black Murgese of Puglia's limestone plateau, the sturdy Maremmano cattle horse of Tuscany, the mountain Bardigiano of the Apennines, and the energetic Italian Heavy Draft of Veneto.",
    },
    de: {
      name: "Italien",
      adj: "Italienische",
      title: "Italienische Pferderassen: Murgese, Maremmano, Bardigiano & Kaltblut",
      h1: "Italienische Pferderassen",
      lede: "Vom schwarzen Murgese Apuliens und toskanischen Maremmano bis zum Bardigiano und Italienischen Kaltblut – Italiens Rassen maßstabsgetreu.",
      intro: "Italiens Regionen prägten vier ganz eigene Pferderassen: den barocken schwarzen Murgese aus Apulien, den zähen Maremmano der toskanischen Butteri, den gebirgstauglichen Bardigiano aus dem Apennin und das bewegungsstarke Italienische Kaltblut.",
    },
  },
  {
    iso: "AU",
    slugEn: "australia",
    slugDe: "australien",
    en: {
      name: "Australia",
      adj: "Australian",
      title: "Australian Horse Breeds: Australian Stock Horse & Australian Pony",
      h1: "Australian horse breeds",
      lede: "The agile Australian Stock Horse built for outback cattle stations and the refined Australian Pony—compared side by side to scale.",
      intro: "Horses arrived in Australia with the First Fleet in 1788 and quickly adapted to vast distances and tough bush country, giving rise to the hardy Australian Stock Horse (descended from the historic Waler), the Australian Pony, and the feral Brumby herds of the Snowy Mountains.",
    },
    de: {
      name: "Australien",
      adj: "Australische",
      title: "Australische Pferderassen: Australian Stock Horse & Australian Pony",
      h1: "Australische Pferderassen",
      lede: "Das ausdauernde Australian Stock Horse des Outbacks und das elegante Australian Pony – Australiens Rassen maßstabsgetreu im Vergleich.",
      intro: "Mit der First Fleet gelangten 1788 die ersten Pferde nach Australien. Unter harten Outback-Bedingungen entstanden das vielseitige Australian Stock Horse, das Australian Pony sowie die verwilderten Brumbies.",
    },
  },
  {
    iso: "AR",
    slugEn: "argentina",
    slugDe: "argentinien",
    en: {
      name: "Argentina",
      adj: "Argentine",
      title: "Argentine Horse Breeds: Falabella & Criollo Drawn to Scale",
      h1: "Argentine horse breeds",
      lede: "The world's smallest horse breed—the 76 cm Falabella—beside the legendary endurance Criollo of the Pampas, drawn to scale.",
      intro: "Argentina showcases an extraordinary contrast in size: the tiny Falabella miniature horse, developed on a single ranch outside Buenos Aires, alongside the tough Criollo descended from 16th-century Spanish horses on the South American Pampas.",
    },
    de: {
      name: "Argentinien",
      adj: "Argentinische",
      title: "Argentinische Pferderassen: Falabella & Criollo im Maßstab",
      h1: "Argentinische Pferderassen",
      lede: "Die kleinste Pferderasse der Welt – das 76 cm kleine Falabella – direkt neben dem legendär ausdauernden Criollo der Pampa.",
      intro: "Argentinien vereint extreme Gegensätze: das winzige Falabella-Miniaturpferd von einer Farm nahe Buenos Aires und den zähen Criollo, der auf spanische Pferde des 16. Jahrhunderts zurückgeht.",
    },
  },
  {
    iso: "BR",
    slugEn: "brazil",
    slugDe: "brasilien",
    en: {
      name: "Brazil",
      adj: "Brazilian",
      title: "Brazilian Horse Breeds: Mangalarga Marchador & Criollo to Scale",
      h1: "Brazilian horse breeds",
      lede: "Brazil's smooth-gaited national horse, the Mangalarga Marchador, alongside the southern Criollo—drawn to scale.",
      intro: "Brazil is home to the world's largest gaited horse registry, the Mangalarga Marchador of Minas Gerais (descended from royal Portuguese Alter Real stock), as well as southern Brazil's thriving Criollo ranch-horse tradition.",
    },
    de: {
      name: "Brasilien",
      adj: "Brasilianische",
      title: "Brasilianische Pferderassen: Mangalarga Marchador & Criollo",
      h1: "Brasilianische Pferderassen",
      lede: "Brasiliens beliebtestes Gangpferd, der Mangalarga Marchador, gemeinsam mit dem südbrasilianischen Criollo im Maßstab.",
      intro: "Brasilien beherbergt mit dem Mangalarga Marchador aus Minas Gerais das weltweit größte Gangpferde-Zuchtbuch sowie eine starke Criollo-Tradition im Süden des Landes.",
    },
  },
  {
    iso: "ES",
    slugEn: "spain",
    slugDe: "spanien",
    en: {
      name: "Spain",
      adj: "Spanish",
      title: "Spanish Horse & Pony Breeds: Andalusian (PRE) & Basque Pottok to Scale",
      h1: "Spanish horse & pony breeds",
      lede: "From the world-renowned Andalusian (Pura Raza Española) to the ancient Pyrenean Pottok pony—Spain's breeds drawn to scale.",
      intro: "Spain is one of the most influential cradles of horse history: the baroque Andalusian (Pura Raza Española) shaped royal court horses across Europe and founded Colonial Spanish breeds throughout the Americas, while the western Pyrenees shelter the ancient, genetically distinct Basque Pottok pony.",
    },
    de: {
      name: "Spanien",
      adj: "Spanische",
      title: "Spanische Pferde- & Ponyrassen: Andalusier (PRE) & Pottok im Maßstab",
      h1: "Spanische Pferde- & Ponyrassen",
      lede: "Vom weltberühmten Andalusier (Pura Raza Española) bis zum ursprünglichen Pyrenäen-Pony Pottok – Spaniens Rassen maßstabsgetreu.",
      intro: "Spanien prägte die Welt der Pferdezucht wie kaum ein zweites Land: Der barocke Andalusier (PRE) formte europäische Hofpferde und begründete Amerikas kolonialspanische Rassen, während in den baskischen Pyrenäen das urtümliche Pottok-Pony überdauert.",
    },
  },
  {
    iso: "CH",
    slugEn: "switzerland",
    slugDe: "schweiz",
    en: {
      name: "Switzerland",
      adj: "Swiss",
      title: "Swiss Horse Breeds: Freiberger & Swiss Warmblood Drawn to Scale",
      h1: "Swiss horse breeds",
      lede: "Switzerland's last native horse—the calm Jura Freiberger (Franches-Montagnes)—beside the athletic Swiss Warmblood, drawn to scale.",
      intro: "Swiss horse breeding combines two contrasting traditions: the closed-studbook Freiberger (Franches-Montagnes) from the Jura plateau, prized as a calm all-round driving and family horse, alongside the modern Olympic-oriented Swiss Warmblood (CH-Sportpferd).",
    },
    de: {
      name: "Schweiz",
      adj: "Schweizer",
      title: "Schweizer Pferderassen: Freiberger & Schweizer Warmblut im Maßstab",
      h1: "Schweizer Pferderassen",
      lede: "Die letzte heimische Pferderasse der Schweiz – der gelassene Freiberger aus dem Jura – neben dem athletischen Schweizer Warmblut.",
      intro: "Die Schweizer Pferdezucht vereint zwei starke Profile: den seit 1997 im geschlossenen Stutbuch geführten Freiberger (Franches-Montagnes) als verlässliches Fahr- und Freizeitpferd sowie das sportliche Schweizer Warmblut (CH-Sportpferd).",
    },
  },
  {
    iso: "PT",
    slugEn: "portugal",
    slugDe: "portugal",
    en: {
      name: "Portugal",
      adj: "Portuguese",
      title: "Portuguese Horse & Pony Breeds: Lusitano, Sorraia & Garrano to Scale",
      h1: "Portuguese horse & pony breeds",
      lede: "Portugal's noble baroque Lusitano beside the primitive dun Sorraia and ancient Celtic mountain Garrano—all three Portuguese breeds drawn to scale.",
      intro: "Portugal preserves remarkable equine diversity: the courageous baroque Lusitano (Puro Sangue Lusitano), the critically rare grullo-dun Sorraia rescued in 1937, and the hardy dark-bay Garrano pony roaming the northern highlands of Peneda-Gerês.",
    },
    de: {
      name: "Portugal",
      adj: "Portugiesische",
      title: "Portugiesische Pferde- & Ponyrassen: Lusitano, Sorraia & Garrano",
      h1: "Portugiesische Pferde- & Ponyrassen",
      lede: "Portugals edler Barockhengst Lusitano neben dem wildfarbenen Urpferd Sorraia und dem Gebirgspony Garrano – alle drei Rassen im Maßstab.",
      intro: "Portugal bewahrt eine beeindruckende Rassenvielfalt: den nervenstarken Lusitano für klassische Dressur und Working Equitation, das 1937 gerettete Urpferd Sorraia sowie das zähe keltische Gebirgspony Garrano aus dem Norden.",
    },
  },
  {
    iso: "HU",
    slugEn: "hungary",
    slugDe: "ungarn",
    en: {
      name: "Hungary",
      adj: "Hungarian",
      title: "Hungarian Horse Breeds: Shagya Arabian & Nonius Drawn to Scale",
      h1: "Hungarian horse breeds",
      lede: "Two historic legacies of Hungary's great imperial state studs—the athletic Shagya Arabian of Bábolna and the dark driving Nonius of Mezőhegyes.",
      intro: "Hungary's famous state studs shaped Central European horse breeding for over two centuries: Bábolna created the refined, enduring Shagya Arabian, while Mezőhegyes developed the heavy-boned, dark driving warmblood Nonius.",
    },
    de: {
      name: "Ungarn",
      adj: "Ungarische",
      title: "Ungarische Pferderassen: Shagya-Araber & Nonius im Maßstab",
      h1: "Ungarische Pferderassen",
      lede: "Zwei legendäre Staatsgestüts-Rassen Ungarns – der ausdauernde Shagya-Araber aus Bábolna und der dunkle Fahr-Warmblüter Nonius aus Mezőhegyes.",
      intro: "Ungarns historische Staatsgestüte prägten Mitteleuropa über Jahrhunderte: In Bábolna entstand der edle, großrahmige Shagya-Araber, in Mezőhegyes der starkknochige, dunkle Fahr-Warmblüter Nonius.",
    },
  },
  {
    iso: "IN",
    slugEn: "india",
    slugDe: "indien",
    en: {
      name: "India",
      adj: "Indian",
      title: "Indian Horse Breeds: Marwari & Kathiawari Drawn to Scale",
      h1: "Indian horse breeds",
      lede: "India's two iconic desert warhorse breeds with unmistakable inward-curving lyre ears—the Marwari of Rajasthan and the Kathiawari of Gujarat.",
      intro: "Western India produced two of the world's most instantly recognisable horse breeds: the tall, proud Marwari of Rajasthan and the slightly more compact desert-hardy Kathiawari of Gujarat—both celebrated for their inward-curving ear tips and smooth revaal gait.",
    },
    de: {
      name: "Indien",
      adj: "Indische",
      title: "Indische Pferderassen: Marwari & Kathiawari im Maßstab",
      h1: "Indische Pferderassen",
      lede: "Indiens zwei berühmte Wüstenrassen mit unverwechselbar nach innen geschwungenen Ohren – der Marwari aus Rajasthan und der Kathiawari aus Gujarat.",
      intro: "Im Westen Indiens entstanden zwei weltweit einzigartige Pferderassen mit markanten sichelförmigen Ohrspitzen und weicher Spezialgangart (Revaal): der stolze Marwari aus Rajasthan und der kompakte, extrem hitzeresistente Kathiawari aus Gujarat.",
    },
  },
  {
    iso: "CA",
    slugEn: "canada",
    slugDe: "kanada",
    en: {
      name: "Canada",
      adj: "Canadian",
      title: "Canadian Horse & Pony Breeds: Canadian Horse & Newfoundland Pony",
      h1: "Canadian horse & pony breeds",
      lede: "Canada's 'Little Iron Horse' of Quebec alongside the critically rare Newfoundland Pony—both Canadian heritage breeds drawn to scale.",
      intro: "Canada's harsh winters forged two remarkably hardy heritage breeds: the dark, muscular Canadian Horse descended from King Louis XIV's royal shipments to Quebec in the 1660s, and the sure-footed Newfoundland Pony of Atlantic Canada.",
    },
    de: {
      name: "Kanada",
      adj: "Kanadische",
      title: "Kanadische Pferde- & Ponyrassen: Canadian Horse & Neufundland-Pony",
      h1: "Kanadische Pferde- & Ponyrassen",
      lede: "Das legendäre ‚Kleine Eisenpferd‘ aus Québec neben dem extrem seltenen Neufundland-Pony – beide kanadischen Erhaltungsrassen im Maßstab.",
      intro: "Kanadas raue Winter formten zwei besonders zähe Kulturrassen: das muskulöse Canadian Horse, das auf königliche Pferde Ludwigs XIV. in Québec zurückgeht, und das trittsichere Neufundland-Pony von der Atlantikküste.",
    },
  },
];

// Historical horse dispersal routes built dynamically from actual country centroids in atlas-world.json
const DISPERSAL_ROUTES = [
  {
    id: "steppe",
    color: "#a7421d",
    en: "Steppe domestication (~2200 BC): Volga–Don → Europe, Middle East & Mongolia",
    de: "Domestizierung in der Steppe (~2200 v. Chr.): Wolga–Don → Europa, Naher Osten & Mongolei",
    hops: [
      [[600, 128], "DE", -20],
      [[600, 128], "MN", -25],
      [[600, 128], "SA", 18],
    ],
  },
  {
    id: "arabian",
    color: "#c9962a",
    en: "Arabian & Barb influence (7th–18th c.): Arabia & Maghreb → Spain & Britain",
    de: "Araber- & Berber-Einfluss (7.–18. Jh.): Arabien & Maghreb → Spanien & Großbritannien",
    hops: [
      ["SA", "MA", 18],
      ["MA", "ES", -10],
      ["ES", "GB", -14],
    ],
  },
  {
    id: "americas",
    color: "#2f6db5",
    en: "Return to the Americas (1493–1519): Spain → Caribbean, Mexico, US & South America",
    de: "Rückkehr nach Amerika (1493–1519): Spanien → Karibik, Mexiko, USA & Südamerika",
    hops: [
      ["ES", "CU", 22],
      ["CU", "MX", -8],
      ["MX", "US", -10],
      ["CU", "AR", -25],
    ],
  },
  {
    id: "colonial",
    color: "#3d8b5a",
    en: "Colonial & sport spread (17th–19th c.): Europe → North America & Australia",
    de: "Koloniale Verbreitung (17.–19. Jh.): Europa → Nordamerika & Australien",
    hops: [
      ["GB", "CA", -24],
      ["GB", "AU", 65],
    ],
  },
];

// Continent zoom viewBoxes on 1000 x 445 isotropic Robinson projection
const CONTINENT_VIEWS = [
  { id: "world", vb: "0 0 1000 445", en: "All world", de: "Weltweit" },
  { id: "europe", vb: "415 40 225 145", en: "Europe", de: "Europa" },
  { id: "north_america", vb: "75 35 320 205", en: "North America", de: "Nordamerika" },
  { id: "south_america", vb: "220 210 210 230", en: "South America", de: "Südamerika" },
  { id: "asia", vb: "525 50 385 235", en: "Asia & Middle East", de: "Asien & Naher Osten" },
  { id: "africa", vb: "415 160 225 225", en: "Africa", de: "Afrika" },
  { id: "oceania", vb: "725 250 245 175", en: "Oceania", de: "Ozeanien" },
];

function countriesOf(b) {
  if (b.country) return [b.country];
  return EXTRA_COUNTRIES[b.id] || [];
}

function primaryCountryOf(b) {
  if (b.country) return b.country;
  return (EXTRA_COUNTRIES[b.id] && EXTRA_COUNTRIES[b.id][0]) || null;
}

function buildOriginIndex(breeds, wildHorses = []) {
  const byIso = new Map();
  for (const r of ATLAS.regions) {
    byIso.set(r.id, { ...r, breeds: [], wild: [] });
  }
  for (const b of breeds) {
    for (const iso of countriesOf(b)) {
      if (byIso.has(iso)) byIso.get(iso).breeds.push(b);
    }
  }
  for (const w of wildHorses) {
    if (byIso.has("MN")) byIso.get("MN").wild.push(w);
  }
  return byIso;
}

function heatClass(count) {
  if (count >= 10) return "c-h4";
  if (count >= 4) return "c-h3";
  if (count >= 2) return "c-h2";
  if (count >= 1) return "c-h1";
  return "c-h0";
}

function renderAtlasSvg(byIso, lang = "en") {
  const de = lang === "de";
  const ptOf = (ref) => {
    if (Array.isArray(ref)) return ref;
    const r = byIso.get(ref);
    return r ? [r.x, r.y] : [500, 220];
  };
  const arcD = (a, b, bend) => {
    const [x1, y1] = ptOf(a);
    const [x2, y2] = ptOf(b);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + bend;
    return `M${x1},${y1} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}`;
  };
  const routesSvg = DISPERSAL_ROUTES.map(
    (rt) => `<g class="atlas-route" data-route="${rt.id}">${rt.hops
      .map(([a, b, bend]) => `<path d="${arcD(a, b, bend)}" fill="none" stroke="${rt.color}" stroke-width="2.2" stroke-dasharray="5 3.5" stroke-linecap="round"/>`)
      .join("")}</g>`
  ).join("");

  const countryPaths = ATLAS.regions
    .map((r) => {
      const entry = byIso.get(r.id);
      const cnt = entry ? entry.breeds.length : 0;
      const lbl = de ? r.de : r.en;
      const cls = `atlas-country ${heatClass(cnt)}${cnt ? " has-breeds" : ""}`;
      const title = cnt
        ? `${lbl} (${cnt} ${de ? (cnt === 1 ? "Rasse" : "Rassen") : cnt === 1 ? "breed" : "breeds"})`
        : lbl;
      return `<path class="${cls}" data-iso="${r.id}" data-cont="${r.c}" d="${r.d}"${cnt ? ` tabindex="0" role="button" aria-label="${title}"` : ""}><title>${title}</title></path>`;
    })
    .join("");

  // Subtle graticule lines for real atlas feel
  const graticule = `<g class="atlas-grat" stroke="currentColor" stroke-width="0.4" opacity="0.16" fill="none">
    <line x1="20" y1="120" x2="980" y2="120"/>
    <line x1="0" y1="242" x2="1000" y2="242" stroke-dasharray="4 4"/>
    <line x1="20" y1="360" x2="980" y2="360"/>
    <line x1="250" y1="12" x2="250" y2="435"/>
    <line x1="500" y1="8" x2="500" y2="437"/>
    <line x1="750" y1="12" x2="750" y2="435"/>
  </g>`;

  return `<svg id="atlas-svg" class="atlas-svg" viewBox="0 0 ${ATLAS.w} ${ATLAS.h}" role="img" aria-label="${de ? "Weltkarte der Pferderassen nach Herkunftsland" : "Interactive world map of horse breeds by country of origin"}">
    <rect class="atlas-ocean" x="0" y="0" width="${ATLAS.w}" height="${ATLAS.h}" rx="12"/>
    ${graticule}
    <g id="atlas-countries">${countryPaths}</g>
    <g id="atlas-routes" hidden>${routesSvg}</g>
  </svg>`;
}

const ORIGIN_PAGE_BY_ISO = Object.fromEntries(ORIGIN_PAGES.map((p) => [p.iso, p]));

module.exports = {
  ATLAS,
  EXTRA_COUNTRIES,
  ORIGIN_PAGES,
  ORIGIN_PAGE_BY_ISO,
  DISPERSAL_ROUTES,
  CONTINENT_VIEWS,
  countriesOf,
  primaryCountryOf,
  buildOriginIndex,
  renderAtlasSvg,
};
