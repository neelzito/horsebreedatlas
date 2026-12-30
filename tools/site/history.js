/*
 * "Where horses come from" (EN + DE): photos, timeline, map, size chart and FAQ.
 * Texts: content/articles/history-of-the-horse.md and content/de/articles/geschichte-des-pferdes.md.
 */
const photo = (id, height, file, artist, license, licenseUrl, alt, altDe) => ({
  src: `/img/photos/${id}.webp`, thumb: `/img/photos/thumb/${id}.webp`, width: 800, height, file, artist, license, licenseUrl, alt, altDe,
  source: `https://commons.wikimedia.org/wiki/${encodeURI(file.replace(/ /g, "_"))}`,
});
const wiki = (t) => `https://en.wikipedia.org/wiki/${t}`;

module.exports = {
  slug: "history-of-the-horse",
  slugDe: "geschichte-des-pferdes",
  photos: {
    eohippus: photo("history-eohippus", 589, "File:HyracotheriumVasacciensisLikeHorse.JPG", "Jeff Kubina", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0",
      "Skeleton of the early horse Eohippus in the National Museum of Natural History, Washington", "Skelett des Urpferds Eohippus im National Museum of Natural History, Washington"),
    lascaux: photo("history-lascaux", 532, "File:Lascaux II.jpg", "Jack Versloot", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0",
      "Horses painted on a cave wall, from the Lascaux II replica in France", "Gemalte Pferde an einer Höhlenwand, Nachbildung Lascaux II in Frankreich"),
    chariot: photo("history-shang-chariot", 533, "File:Shang Chariot Burial 04.jpg", "Gary Todd", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/",
      "Excavated chariot with spoked wheels in a burial pit at Anyang, China", "Ausgegrabener Streitwagen mit Speichenrädern in einer Grabgrube in Anyang, China"),
  },
  // Shoulder heights of early horses; the last bar is the Arabian from js/breeds.js
  sizes: [
    { name: "Eohippus", cm: 35, label: "25–45 cm", when: "52 million years ago", whenDe: "vor 52 Mio. Jahren", toes: "4 toes in front", toesDe: "vorn 4 Zehen" },
    { name: "Mesohippus", cm: 60, label: "60 cm", when: "37–32 million years ago", whenDe: "vor 37–32 Mio. Jahren", toes: "3 toes", toesDe: "3 Zehen" },
    { name: "Merychippus", cm: 100, label: "100 cm", when: "16–5 million years ago", whenDe: "vor 16–5 Mio. Jahren", toes: "3 toes, big middle one", toesDe: "3 Zehen, Mitte am größten" },
  ],
  // kind: feral = wild ancestors, managed = early signs of horse keeping, wild = domestic horses (colours shared with the herd map)
  events: [
    { id: "eohippus", no: 1, kind: "feral", lat: 43, lon: -108, date: "52 million years ago", dateDe: "vor 52 Mio. Jahren",
      text: "Eohippus, a fox-sized early horse, lives in the forests of North America.", textDe: "Eohippus, ein Urpferd so groß wie ein Fuchs, lebt in den Wäldern Nordamerikas.", src: ["Wikipedia", wiki("Evolution_of_the_horse")] },
    { id: "cave-art", date: "30,000 BC", dateDe: "30.000 v. Chr.",
      text: "People in Europe paint wild horses on cave walls and hunt them for meat.", textDe: "Menschen in Europa malen Wildpferde an Höhlenwände und jagen sie wegen des Fleischs.", src: ["Wikipedia", wiki("Domestication_of_the_horse")] },
    { id: "extinct", date: "About 8000 BC", dateDe: "um 8000 v. Chr.",
      text: "Horses die out in the Americas. They survive in Europe and Asia.", textDe: "In Amerika sterben die Pferde aus. In Europa und Asien überleben sie.", src: ["Wikipedia", wiki("Domestication_of_the_horse")] },
    { id: "botai", no: 2, kind: "managed", lat: 53.3, lon: 67.6, dx: 52, dy: -36, date: "3700–3500 BC", dateDe: "3700–3500 v. Chr.",
      text: "The people of Botai in Kazakhstan live almost entirely off horses. Whether they kept or hunted them is disputed.", textDe: "Die Menschen von Botai in Kasachstan leben fast nur von Pferden. Ob sie sie hielten oder jagten, ist umstritten.", src: ["Outram et al. 2009", "https://doi.org/10.1126/science.1168594"] },
    { id: "riders", no: 3, kind: "managed", lat: 45, lon: 26, dx: -44, dy: -30, date: "3000–2500 BC", dateDe: "3000–2500 v. Chr.",
      text: "Five skeletons from Romania, Bulgaria and Hungary show bone changes typical of riders.", textDe: "Fünf Skelette aus Rumänien, Bulgarien und Ungarn zeigen Knochenveränderungen, wie sie für Reiter typisch sind.", src: ["Trautmann et al. 2023", "https://doi.org/10.1126/sciadv.ade2451"] },
    { id: "homeland", no: 4, kind: "wild", lat: 48, lon: 44, date: "About 2200 BC", dateDe: "um 2200 v. Chr.",
      text: "People near the lower Volga and Don control how their horses breed. Today’s domestic horses come from here.", textDe: "Menschen an der unteren Wolga und am Don steuern die Zucht ihrer Pferde. Von hier stammen die heutigen Hauspferde.", src: ["Librado et al. 2024", "https://doi.org/10.1038/s41586-024-07597-5"] },
    { id: "chariots", no: 5, kind: "wild", lat: 52.5, lon: 60, dx: 0, dy: -52, date: "About 2000 BC", dateDe: "um 2000 v. Chr.",
      text: "The oldest known spoke-wheeled chariots are buried in graves of the Sintashta culture, east of the southern Urals.", textDe: "In Gräbern der Sintaschta-Kultur östlich des südlichen Urals liegen die ältesten bekannten Streitwagen mit Speichenrädern.", src: ["Wikipedia", wiki("Chariot")] },
    { id: "egypt", no: 6, kind: "wild", lat: 30, lon: 31, date: "By 1600 BC", dateDe: "bis 1600 v. Chr.",
      text: "Horse-drawn chariots are common in the wars of the ancient Near East. Egypt adopts them too.", textDe: "Streitwagen mit Pferden sind in den Kriegen des Alten Orients verbreitet. Auch Ägypten übernimmt sie.", src: ["Wikipedia", wiki("Horses_in_warfare")] },
    { id: "china", no: 7, kind: "wild", lat: 36.1, lon: 114.4, date: "About 1250 BC", dateDe: "um 1250 v. Chr.",
      text: "Chariots appear in China under the late Shang dynasty.", textDe: "In China tauchen Streitwagen zur Zeit der späten Shang-Dynastie auf.", src: ["Wikipedia", wiki("Chariot")] },
    { id: "stirrups", date: "4th century AD", dateDe: "4. Jh. n. Chr.",
      text: "Paired stirrups come into use in China and later spread to Europe.", textDe: "In China kommen paarige Steigbügel auf und gelangen später nach Europa.", src: ["Wikipedia", wiki("Stirrup")] },
    { id: "collar", date: "10th–12th century", dateDe: "10.–12. Jh.",
      text: "The padded horse collar becomes widespread. Horses can now plough and pull with full strength.", textDe: "Das gepolsterte Kummet setzt sich durch. Pferde können nun mit voller Kraft pflügen und ziehen.", src: ["Wikipedia", wiki("Horse_collar")] },
    { id: "return", no: 8, kind: "wild", lat: 19, lon: -70, date: "1493", dateDe: "1493",
      text: "Columbus brings Iberian horses to the Caribbean. Horses are back in the Americas.", textDe: "Kolumbus bringt iberische Pferde in die Karibik. Damit gibt es in Amerika wieder Pferde.", src: ["Wikipedia", wiki("Evolution_of_the_horse")] },
    { id: "studbook", date: "1791", dateDe: "1791",
      text: "England’s General Stud Book starts recording the pedigrees of Thoroughbreds.", textDe: "In England beginnt das General Stud Book, die Abstammung der Vollblüter festzuhalten.", src: ["Wikipedia", wiki("General_Stud_Book")] },
  ],
  faq: [
    ["Where did horses originally come from?", "North America. The horse family began there about 55 million years ago. Later horses crossed a land bridge into Asia, and the ones left behind in the Americas died out about 10,000 years ago."],
    ["When were horses first domesticated?", "The horses we have today were bred under human control from about 2200 BC. Many archaeologists think people already kept, milked and rode horses more than a thousand years earlier."],
    ["Where were horses first domesticated?", "The ancestors of all modern domestic horses lived on the steppe around the lower Volga and Don rivers, in what is now southern Russia. People at Botai in Kazakhstan may have kept a different line of horses earlier."],
    ["Did Native Americans have horses before Columbus?", "No. Horses had died out in the Americas about 10,000 years ago. The Spanish brought them back from 1493 on."],
    ["What was the first horse called?", "Eohippus, which means “dawn horse”. It stood 25 to 45 cm at the shoulder and had four toes on each front foot and three on each hind foot."],
  ],
  faqDe: [
    ["Woher stammt das Pferd ursprünglich?", "Aus Nordamerika. Dort entstand die Familie der Pferde vor rund 55 Millionen Jahren. Später wanderten Pferde über eine Landbrücke nach Asien. Die in Amerika verbliebenen starben vor etwa 10.000 Jahren aus."],
    ["Seit wann gibt es Hauspferde?", "Die heutigen Hauspferde werden seit etwa 2200 v. Chr. gezielt gezüchtet. Viele Fachleute aus der Archäologie glauben, dass Menschen schon über tausend Jahre früher Pferde hielten, molken und ritten."],
    ["Wo wurde das Pferd domestiziert?", "Die Vorfahren aller heutigen Hauspferde lebten in der Steppe an der unteren Wolga und am Don, im Süden des heutigen Russlands. In Botai in Kasachstan hielten Menschen vielleicht schon früher Pferde einer anderen Linie."],
    ["Gab es in Amerika Pferde vor Kolumbus?", "Ja, aber sie waren längst verschwunden. Die Pferde Amerikas starben vor etwa 10.000 Jahren aus. Ab 1493 brachten die Spanier neue mit."],
    ["Wie hieß das erste Pferd?", "Eohippus, auf Deutsch „Pferd der Morgenröte“. Es hatte eine Schulterhöhe von 25 bis 45 cm, vorn vier Zehen und hinten drei."],
  ],
};
