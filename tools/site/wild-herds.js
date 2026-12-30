/*
 * Herds on the wild horses overview (/wild-horses/ and /de/wildpferde/), in map order.
 * kind: "wild" (never proven domestic), "feral" (domestic ancestors, lives free), "managed" (free-living herd inside a reserve with yearly round-ups).
 * dx/dy move the number away from its place on the map where markers would overlap (a line leads back).
 * Every count carries its year and source. Text links use the English URLs; the German build rewrites them.
 */
const WP = "https://en.wikipedia.org/wiki/";
const commons = (file) => `https://commons.wikimedia.org/wiki/${encodeURI(file.replace(/ /g, "_"))}`;
const ph = (id, height, file, artist, license, licenseUrl, alt, altDe) => ({ src: `/img/photos/${id}.webp`, thumb: `/img/photos/thumb/${id}.webp`, width: 800, height, file, artist, license, licenseUrl, source: commons(file), alt, altDe });
const BYSA4 = "https://creativecommons.org/licenses/by-sa/4.0";

module.exports = [
  {
    id: "mongolia", kind: "wild", lon: 105.9, lat: 47.7,
    name: "Przewalski's horse", nameDe: "Przewalski-Pferd", place: "Mongolia, China, Kazakhstan", placeDe: "Mongolei, China, Kasachstan",
    count: "3,000+ worldwide, zoos included", countDe: "über 3.000 weltweit, mit Zoos", year: "2026",
    how: "Bred in zoos, brought back since 1992", howDe: "In Zoos gezüchtet, seit 1992 zurückgebracht",
    text: "The takhi is the only horse here that may never have been domestic. The last wild one was seen in 1969. Zoos had kept enough of them to breed, and from 1992 horses went back to Mongolia. Herds now also live in China and Kazakhstan. The number on the map marks Hustai National Park. The full story is on our page about [Przewalski's horse](/wild-horses/przewalskis-horse/).",
    textDe: "Der Tachi ist das einzige Pferd auf dieser Karte, das vielleicht nie ein Haustier war. Das letzte wilde Tier wurde 1969 gesehen. In Zoos gab es noch genug Pferde für die Zucht, und ab 1992 kehrten sie in die Mongolei zurück. Heute leben auch in China und Kasachstan wieder Herden. Die Nummer auf der Karte steht beim Nationalpark Chustain Nuruu. Die ganze Geschichte liest du auf unserer Seite zum [Przewalski-Pferd](/wild-horses/przewalskis-horse/).",
    sources: [["The Astana Times, December 2026", "https://astanatimes.com/2026/12/kazakhstans-returning-wild-horses-face-first-winter-as-specialists-track-their-adaptation/"], ["Wikipedia: Przewalski's horse", WP + "Przewalski%27s_horse"]],
    photoOf: "przewalski",
  },
  {
    id: "mustang", kind: "feral", lon: -117, lat: 40,
    name: "Mustang", nameDe: "Mustang", place: "Western United States", placeDe: "Westen der USA",
    count: "about 61,500", countDe: "rund 61.500", year: "2026",
    how: "Escaped and traded Spanish horses", howDe: "Entlaufene und gehandelte spanische Pferde",
    text: "Wild horses died out in North America thousands of years ago. The Spanish brought horses back, to the mainland from 1519. Herds in what is now New Mexico grew after 1598, some horses wandered off, and Native peoples traded others north. Later settlers' horses mixed in. A law from 1971 protects them on public land. The Bureau of Land Management estimated 61,523 horses on its land in March 2026, and more than half of them were in Nevada. That is far more than the agency thinks the land can feed, so it rounds up horses and offers them for adoption. More in our [Mustang guide](/breeds/mustang/).",
    textDe: "In Nordamerika starben Wildpferde vor Tausenden von Jahren aus. Die Spanier brachten wieder Pferde mit, ab 1519 auch auf das Festland. Im heutigen New Mexico wuchsen die Herden ab 1598. Manche Pferde liefen davon, andere gelangten durch den Handel indigener Völker nach Norden. Später kamen Pferde der Siedler dazu. Seit 1971 schützt sie ein Gesetz auf öffentlichem Land. Die zuständige Behörde BLM schätzte im März 2026 61.523 Pferde auf ihren Flächen, mehr als die Hälfte davon in Nevada. Das sind weit mehr, als das Land nach Ansicht der Behörde ernähren kann. Deshalb fängt sie Pferde ein und vermittelt sie. Mehr dazu in unserem [Mustang-Porträt](/breeds/mustang/).",
    sources: [["Bureau of Land Management: 2026 estimates", "https://www.blm.gov/programs/wild-horse-and-burro/about-the-program/program-data"], ["Wikipedia: Mustang", WP + "Mustang"], ["Wikipedia: Free-roaming horses in North America", WP + "Free-roaming_horse_management_in_North_America"]],
  },
  {
    id: "assateague", kind: "feral", lon: -75.2, lat: 38, dx: 34, dy: 34,
    name: "Assateague Island horses", nameDe: "Pferde von Assateague Island", place: "Maryland and Virginia, USA", placeDe: "Maryland und Virginia, USA",
    count: "83 in Maryland, about 150 in Virginia", countDe: "83 in Maryland, rund 150 in Virginia", year: "2026",
    how: "Shipwreck or 17th-century farmers", howDe: "Schiffbruch oder Bauern im 17. Jahrhundert",
    text: "A fence on the state line splits this island's horses into two herds. Legend says they swam ashore from a Spanish shipwreck. Others think that farmers from the mainland put them there in the 17th century, because animals on the islands were free of taxes and fencing laws. The Virginia herd belongs to a volunteer fire company. Every July it swims across the channel to Chincoteague Island, where foals are sold at auction. Our [Chincoteague pony guide](/breeds/chincoteague-pony/) has more.",
    textDe: "Ein Zaun an der Staatsgrenze teilt die Pferde der Insel in zwei Herden. Der Legende nach schwammen sie von einem gestrandeten spanischen Schiff an Land. Andere vermuten, dass Bauern vom Festland sie im 17. Jahrhundert dorthin brachten, weil Vieh auf den Inseln keine Steuern kostete und keinen Zaun brauchte. Die Herde in Virginia gehört einer freiwilligen Feuerwehr. Jeden Juli schwimmt sie durch den Kanal nach Chincoteague, wo Fohlen versteigert werden. Mehr dazu im Porträt des [Chincoteague-Ponys](/breeds/chincoteague-pony/).",
    sources: [["National Park Service: March 2026 census", "https://www.nps.gov/articles/000/2026-annual-horse-population-update-for-assateague-island-national-seashore.htm"], ["Wikipedia: Chincoteague pony", WP + "Chincoteague_pony"]],
    photoOf: "chincoteague-pony",
  },
  {
    id: "sable-island", kind: "feral", lon: -59.9, lat: 43.9, dx: 36, dy: -20,
    name: "Sable Island horses", nameDe: "Sable-Island-Pferde", place: "Nova Scotia, Canada", placeDe: "Nova Scotia, Kanada",
    count: "about 420", countDe: "rund 420", year: "Parks Canada, undated", yearDe: "Parks Canada, ohne Datum",
    how: "Shipped there in the 18th century", howDe: "Im 18. Jahrhundert hingebracht",
    text: "Sable Island is a long strip of sand in the Atlantic. Many people believe its horses came from shipwrecks, but they were taken there on purpose. A Boston minister brought the first ones in 1737. After 1755 a Boston ship owner added horses that had belonged to the Acadians, French settlers whom the British had deported. Nobody feeds or manages them today. In recent years their number has moved between 374 and 590.",
    textDe: "Sable Island ist ein langer Sandstreifen im Atlantik. Viele glauben, die Pferde stammten von gestrandeten Schiffen, doch sie wurden absichtlich hingebracht. Ein Geistlicher aus Boston brachte 1737 die ersten. Nach 1755 kamen Pferde der Akadier dazu, französischer Siedler, die von den Briten vertrieben worden waren. Heute füttert und steuert niemand die Herde. In den letzten Jahren schwankte ihre Zahl zwischen 374 und 590.",
    sources: [["Parks Canada: Horses of Sable Island", "https://parks.canada.ca/pn-np/ns/sable/nature/animaux-animals/chevaux-horses"], ["Wikipedia: Sable Island horse", WP + "Sable_Island_horse"]],
    photo: ph("wild-sable-island", 600, "File:Sable Island horses at Shubenacadie Wildlife Park 01.jpg", "Fralambert", "CC BY-SA 4.0", BYSA4, "Two Sable Island horses grazing at Shubenacadie Wildlife Park on the mainland", "Zwei Sable-Island-Pferde beim Grasen im Shubenacadie Wildlife Park auf dem Festland"),
    photoNote: "Taken at a wildlife park on the mainland.", photoNoteDe: "Aufgenommen in einem Wildpark auf dem Festland.",
  },
  {
    id: "dulmen", kind: "managed", lon: 7.2, lat: 51.8, dx: -44, dy: -14,
    name: "Dülmen ponies", nameDe: "Dülmener Wildpferde", place: "Westphalia, Germany", placeDe: "Westfalen, Deutschland",
    count: "300–400", countDe: "300–400", year: "varies by source", yearDe: "je nach Quelle",
    how: "Free-living since at least 1316, reserve since about 1850", howDe: "Mindestens seit 1316 frei, seit etwa 1850 im Schutzgebiet",
    text: "Horses living free near Dülmen were first recorded in 1316. When farmland was divided up in the 19th century they lost their home. Around 1850 Duke Alfred von Croÿ had the last 20 or so caught and gave them a reserve in the Merfelder Bruch. They still live there with little help. On the last Saturday in May the yearling colts are caught by hand and sold. Read more in our [Dülmen pony guide](/breeds/dulmen-pony/).",
    textDe: "Frei lebende Pferde bei Dülmen wurden 1316 zum ersten Mal schriftlich erwähnt. Als das Land im 19. Jahrhundert neu verteilt wurde, verloren sie ihren Lebensraum. Um 1850 ließ Herzog Alfred von Croÿ die letzten rund 20 Tiere einfangen und gab ihnen ein Gehege im Merfelder Bruch. Dort leben sie bis heute mit wenig Hilfe. Am letzten Samstag im Mai werden die einjährigen Hengste von Hand gefangen und verkauft. Mehr dazu im Porträt des [Dülmener Ponys](/breeds/dulmen-pony/).",
    sources: [["deutschland.de: Die Wildpferde aus Dülmen (German)", "https://www.deutschland.de/de/topic/umwelt/ressourcen-nachhaltigkeit/die-wildpferde-aus-duelmen"], ["Wikipedia: Dülmener", WP + "D%C3%BClmener"]],
    photoOf: "dulmen-pony",
  },
  {
    id: "livno", kind: "feral", lon: 17, lat: 43.9, dx: -30, dy: 32,
    name: "Livno wild horses", nameDe: "Wildpferde von Livno", place: "Bosnia and Herzegovina", placeDe: "Bosnien und Herzegowina",
    count: "418", countDe: "418", year: "2019",
    how: "Set free when machines took over farm work", howDe: "Freigelassen, als Maschinen die Feldarbeit übernahmen",
    text: "These horses roam a high plateau below Mount Cincar. Their owners let many of them go when machines replaced them in the fields. Their number grew from 286 in 2013 to 418 in 2019. The town of Livno banned hunting them in 2013, and visitors now come on photo tours. In winter the horses lick road salt, and that leads to accidents.",
    textDe: "Diese Pferde leben auf einer Hochebene unterhalb des Berges Cincar. Viele wurden von ihren Besitzern freigelassen, als Maschinen ihre Arbeit auf den Feldern übernahmen. Ihre Zahl wuchs von 286 im Jahr 2013 auf 418 im Jahr 2019. Die Stadt Livno verbot 2013 die Jagd auf sie, und heute kommen Besucher zu Fototouren. Im Winter lecken die Pferde Streusalz von der Straße, dabei kommt es zu Unfällen.",
    sources: [["Global Voices, February 2020", "https://globalvoices.org/2020/02/18/north-america-has-mustangs-bosnia-and-herzegovina-has-the-wild-horses-of-livno/"], ["Cyprus Mail / Reuters, September 2021", "https://cyprus-mail.com/2021/09/22/bosnias-wild-horses-promising-tourist-attraction-or-farmers-pest"]],
  },
  {
    id: "danube-delta", kind: "feral", lon: 29.5, lat: 45.3, dx: 32, dy: -26,
    name: "Danube Delta horses", nameDe: "Pferde im Donaudelta", place: "Letea Forest, Romania", placeDe: "Letea-Wald, Rumänien",
    count: "1,926 counted from the air", countDe: "1.926 aus der Luft gezählt", year: "2023",
    how: "Old free herds plus horses from closed collective farms", howDe: "Alte freie Herden und Pferde aufgelöster Kolchosen",
    text: "There have been free horses in the delta for hundreds of years. Their number jumped after communism ended, when the collective farms closed in 1990 and their horses were let go. A helicopter count in February 2023 found 1,926 horses, and the counters think the true number is 10 to 12 percent higher. Conservationists worry about rare plants in the Letea Forest, while animal welfare groups want the horses protected.",
    textDe: "Im Delta leben seit Hunderten von Jahren freie Pferde. Nach dem Ende des Kommunismus wurden es viel mehr: 1990 schlossen die Kolchosen, und ihre Pferde kamen frei. Bei einer Zählung aus dem Hubschrauber im Februar 2023 waren es 1.926 Tiere. Die Fachleute schätzen die wahre Zahl 10 bis 12 Prozent höher. Naturschützer sorgen sich um seltene Pflanzen im Letea-Wald, Tierschützer wollen die Pferde bewahren.",
    sources: [["Radio Free Europe, May 2023", "https://www.rferl.org/a/romania-wild-horses-microchips-letea-/32412134.html"], ["Wikipedia: Danube Delta horse", WP + "Danube_Delta_horse"]],
  },
  {
    id: "namib", kind: "feral", lon: 16.1, lat: -26.6,
    name: "Namib Desert horses", nameDe: "Namib-Wildpferde", place: "Garub, Namibia", placeDe: "Garub, Namibia",
    count: "86", countDe: "86", year: "2020",
    how: "Probably army and stud horses from the First World War", howDe: "Wohl Militär- und Gestütspferde aus dem Ersten Weltkrieg",
    text: "Nobody knows for certain how these horses came to the desert. Most likely they go back to German-bred stud horses and to cavalry horses that got loose in the First World War. In 1915 a German plane bombed a South African army camp at Garub and scattered its horses. The herd survives because of a borehole there. It fell from 286 horses in 2012 to about 70 after spotted hyenas moved in. By 2020 it was back to 86, and a 2025 report still put it below 100.",
    textDe: "Niemand weiß genau, wie diese Pferde in die Wüste kamen. Wahrscheinlich stammen sie von deutschen Gestütspferden und von Militärpferden ab, die im Ersten Weltkrieg freikamen. 1915 bombardierte ein deutsches Flugzeug ein südafrikanisches Lager bei Garub und versprengte die Pferde. Die Herde überlebt dank eines Brunnens dort. Als Tüpfelhyänen in das Gebiet zogen, sank ihre Zahl von 286 im Jahr 2012 auf rund 70. 2020 waren es wieder 86, und ein Bericht von 2025 nennt weiterhin weniger als 100.",
    sources: [["The Namibian, February 2020", "https://www.namibian.com.na/wild-horse-population-grows/"], ["The Namibian, May 2025", "https://www.namibian.com.na/born-of-warraised-by-wind-namibias-wild-horses/"], ["Wikipedia: Namib Desert Horse", WP + "Namib_Desert_Horse"]],
    photo: ph("wild-namib", 450, "File:Wild Horses of Garub.jpg", "Leomudde", "CC BY-SA 4.0", BYSA4, "Three Namib Desert horses standing on the dry plain at Garub", "Drei Namib-Wildpferde auf der trockenen Ebene bei Garub"),
  },
  {
    id: "kundudo", kind: "feral", lon: 42.3, lat: 9.4,
    name: "Kundudo horses", nameDe: "Kundudo-Pferde", place: "Mount Kundudo, Ethiopia", placeDe: "Berg Kundudo, Äthiopien",
    count: "about 30", countDe: "rund 30", year: "2022",
    how: "Perhaps army horses lost in the 16th century", howDe: "Vielleicht im 16. Jahrhundert verlorene Kriegspferde",
    text: "A tiny herd lives on top of a mountain in eastern Ethiopia. Local people say the horses have been there for more than 200 years. They may go back to army horses left behind in the wars of the 16th century, but there is no proof. Researchers only took notice of them in 2008. Guards now protect them.",
    textDe: "Auf einem Berg im Osten Äthiopiens lebt eine winzige Herde. Nach Erzählungen der Einheimischen gibt es sie dort seit mehr als 200 Jahren. Vielleicht stammt sie von Kriegspferden ab, die im 16. Jahrhundert zurückblieben, aber Beweise fehlen. Die Forschung wurde erst 2008 auf sie aufmerksam. Heute schützen Wächter die Tiere.",
    sources: [["Wikipedia: Kundudo horse", WP + "Kundudo_horse"]],
    photo: ph("wild-kundudo", 600, "File:Kundudo mare with foal.jpg", "Marcoetio", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "Kundudo mare with a suckling foal on a rocky slope", "Kundudo-Stute mit saugendem Fohlen an einem felsigen Hang"),
  },
  {
    id: "misaki", kind: "feral", lon: 131.3, lat: 31.4,
    name: "Misaki horses", nameDe: "Misaki-Pferde", place: "Cape Toi, Japan", placeDe: "Kap Toi, Japan",
    count: "110", countDe: "110", year: "2026",
    how: "Left from a feudal lord's horse farm", howDe: "Nachkommen aus dem Gestüt eines Fürsten",
    text: "Small dark horses graze on the green hills of Cape Toi, at the southern end of Kyushu. They go back to a horse farm that the local feudal domain set up in the Edo period (1603–1868). Since then they have bred almost without help. Only 53 were left in 1973. In April 2026 there were 110, newborn foals included. The horses and the cape are a protected natural monument.",
    textDe: "Kleine dunkle Pferde grasen auf den grünen Hügeln von Kap Toi an der Südspitze von Kyushu. Sie gehen auf ein Gestüt zurück, das der örtliche Fürst in der Edo-Zeit (1603–1868) anlegte. Seitdem vermehren sie sich fast ohne Hilfe. 1973 waren nur noch 53 übrig. Im April 2026 waren es 110, neugeborene Fohlen mitgezählt. Pferde und Kap stehen als Naturdenkmal unter Schutz.",
    sources: [["Kumamoto Nichinichi Shimbun / Kyodo, April 2026 (Japanese)", "https://kumanichi.com/articles/1984759"], ["Wikipedia: Misaki horse", WP + "Misaki_horse"]],
    photo: ph("wild-misaki", 605, "File:Misaki-uma (cropped).jpg", "JKT-c", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0", "Misaki horses grazing on a green hillside at Cape Toi, Japan", "Misaki-Pferde grasen auf einem grünen Hang am Kap Toi in Japan"),
  },
  {
    id: "brumby", kind: "feral", lon: 148.4, lat: -36.2,
    name: "Brumby", nameDe: "Brumby", place: "Australia", placeDe: "Australien",
    count: "at least 400,000", countDe: "mindestens 400.000", year: "2011",
    how: "Escaped or abandoned settlers' horses", howDe: "Entlaufene oder zurückgelassene Pferde der Siedler",
    text: "Australia has more free-living horses than any other place on this map. The first horses came with the First Fleet in 1788. Some escaped, and others were let go when farms were given up. The last national survey, from 2011, found at least 400,000. They are loved as part of the country's history and disputed because they damage plants and soil. The best-known herds live in Kosciuszko National Park, where the map shows them. A survey there in late 2025 came to a best estimate of 10,309 horses. The law says the number must fall to 3,000 by mid-2027.",
    textDe: "Nirgendwo auf dieser Karte leben mehr freie Pferde als in Australien. Die ersten kamen 1788 mit der Ersten Flotte. Manche entliefen, andere wurden freigelassen, als Farmen aufgegeben wurden. Die letzte landesweite Erhebung von 2011 kam auf mindestens 400.000. Viele lieben sie als Teil der Landesgeschichte, doch sie schaden Pflanzen und Böden und sind deshalb umstritten. Die bekanntesten Herden leben im Kosciuszko-Nationalpark, dort steht die Nummer auf der Karte. Eine Zählung Ende 2025 ergab als besten Schätzwert 10.309 Pferde. Laut Gesetz sollen es bis Mitte 2027 nur noch 3.000 sein.",
    sources: [["New South Wales Government: Kosciuszko survey 2025", "https://www.environment.nsw.gov.au/topics/animals-and-plants/pest-animals-and-weeds/pest-animals/wild-horses/managing-wild-horses/kosciuszko-national-park-wild-horse-management/tracking-the-wild-horse-population"], ["Wikipedia: Brumby", WP + "Brumby"]],
  },
  {
    id: "kaimanawa", kind: "feral", lon: 175.7, lat: -39.3, dx: -30, dy: 26,
    name: "Kaimanawa horses", nameDe: "Kaimanawa-Pferde", place: "North Island, New Zealand", placeDe: "Nordinsel, Neuseeland",
    count: "kept near 300 (goal)", countDe: "Ziel: rund 300", year: "2026",
    how: "Escaped or released farm and army horses", howDe: "Entlaufene oder freigelassene Farm- und Militärpferde",
    text: "Wild horses were first reported in the Kaimanawa mountains in 1876. Horses from sheep farms and cavalry bases joined them. By 1979 only about 174 were left, so the government protected them, and the herd grew to 1,576 by 1994. That was too many for the rare plants there. Today the herd lives on army training land. Horses are rounded up and given new homes, and mares get birth control. The aim is a herd of about 300.",
    textDe: "1876 wurden in den Kaimanawa-Bergen zum ersten Mal wilde Pferde gemeldet. Tiere von Schaffarmen und aus Kavalleriestützpunkten kamen dazu. 1979 waren nur noch etwa 174 übrig. Die Regierung stellte sie unter Schutz, und bis 1994 wuchs die Herde auf 1.576. Das war zu viel für die seltenen Pflanzen dort. Heute lebt sie auf einem Übungsgelände der Armee. Pferde werden zusammengetrieben und vermittelt, Stuten bekommen ein Verhütungsmittel. Ziel ist eine Herde von rund 300 Tieren.",
    sources: [["New Zealand Department of Conservation, May 2026", "https://www.doc.govt.nz/news/media-releases/2026-media-releases/musters-a-win-for-nature-and-kaimanawa-horses/"], ["Wikipedia: Kaimanawa horse", WP + "Kaimanawa_horse"]],
  },
];
