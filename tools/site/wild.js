/*
 * Wild horse pages (EN + DE). These animals are not breeds, so they live outside js/breeds.js
 * and are never counted as one. Texts: content/wild/<id>.md and content/de/wild/<slug>.md.
 */
const photo = (id, height, file, artist, license, licenseUrl) => ({
  src: `/img/photos/${id}.webp`, thumb: `/img/photos/thumb/${id}.webp`, width: 800, height, file, artist, license, licenseUrl,
  source: `https://commons.wikimedia.org/wiki/${encodeURI(file.replace(/ /g, "_"))}`,
});

module.exports = [
  {
    id: "przewalskis-horse",
    slugDe: "przewalski-pferd",
    name: "Przewalski's horse",
    nameDe: "Przewalski-Pferd",
    aliasesDe: ["Tachi", "Wildpferd", "Urwildpferd", "Mongolisches Wildpferd"],
    originDe: "Zentralasien",
    draw: 140, // between the San Diego Zoo averages: 142 cm stallions, 137 cm mares
    compare: ["mongolian", "thoroughbred"],
    photos: [
      { ...photo("przewalskis-horse", 533, "File:Group of Takhi at Hustai.jpg", "Chinneeb", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
        alt: "Four Przewalski's horses with upright dark manes on a grassy ridge in Hustai National Park, Mongolia",
        altDe: "Vier Przewalski-Pferde mit dunkler Stehmähne auf einem Hügel im Nationalpark Chustain Nuruu, Mongolei" },
      { ...photo("przewalskis-horse-2", 600, "File:Mongolian Wild Horse (8368865828).jpg", "A. Omer Karamollaoglu", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"),
        alt: "Przewalski's horse from the side, with short upright mane, pale belly and white muzzle",
        altDe: "Przewalski-Pferd von der Seite mit kurzer Stehmähne, hellem Bauch und weißem Maul" },
    ],
    og: ["Average  142 cm stallions · 137 cm mares", "Weight  200–300 kg", "Wild horse · Central Asia"],
    ogDe: ["Im Schnitt  142 cm Hengste · 137 cm Stuten", "Gewicht  200–300 kg", "Wildpferd · Zentralasien"],
    faq: [
      ["How tall is a Przewalski's horse?", "Stallions average 142 cm (14 hands) and mares 137 cm (13.2 hands) at the withers. That is about the height of a large pony."],
      ["Can you ride a Przewalski's horse?", "They are wild animals, not riding horses. No breed of riding horse comes from them, and the herds are kept or released for conservation."],
      ["Is Przewalski's horse extinct?", "No. It was extinct in the wild after the last sighting in 1969, but it survived in zoos. Today there are more than 3,000 worldwide, and herds roam in Mongolia, China, Kazakhstan and elsewhere. The species is still listed as endangered."],
      ["Is the domestic horse descended from Przewalski's horse?", "No. Genetic studies show that neither descends from the other. Their lines split long before people domesticated horses."],
      ["Is a Mustang a wild horse like Przewalski's horse?", "No. Mustangs are feral: they descend from domestic horses. Przewalski's horse is a separate line with 66 chromosomes instead of 64."],
    ],
    faqDe: [
      ["Wie groß ist ein Przewalski-Pferd?", "Hengste messen im Schnitt 142 cm Stockmaß, Stuten 137 cm. Das entspricht etwa einem großen Pony."],
      ["Kann man Przewalski-Pferde reiten?", "Sie sind Wildtiere und keine Reitpferde. Keine Reitpferderasse stammt von ihnen ab, und die Herden dienen dem Artenschutz."],
      ["Sind Przewalski-Pferde ausgestorben?", "Nein. Nach der letzten Sichtung 1969 galten sie in der Natur als ausgestorben, überlebten aber in Zoos. Heute gibt es weltweit mehr als 3.000 Tiere, und Herden leben wieder in der Mongolei, in China, in Kasachstan und an weiteren Orten. Die Art gilt weiterhin als stark gefährdet."],
      ["Stammt das Hauspferd vom Przewalski-Pferd ab?", "Nein. Erbgutstudien zeigen, dass keines vom anderen abstammt. Die Linien trennten sich, lange bevor Menschen Pferde zähmten."],
      ["Ist der Mustang ein Wildpferd wie das Przewalski-Pferd?", "Nein. Mustangs sind verwildert, ihre Vorfahren waren Hauspferde. Das Przewalski-Pferd ist eine eigene Linie mit 66 statt 64 Chromosomen."],
    ],
  },
];
