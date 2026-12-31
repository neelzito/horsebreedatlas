/*
 * "Start Here: Complete Beginner's Horse Roadmap" & Homepage Encyclopedia Showcase
 * for /start-here/, /de/einstieg/, / and /de/.
 */

const ROADMAP_STEPS = [
  {
    id: "step-size",
    num: 1,
    timeEn: "5 min", timeDe: "5 Min.",
    color: "#a7421d",
    en: {
      title: "Understand horse size, 'hands' & the pony rule",
      summary: "Every horse is measured vertically at the withers in hands (1 hh = 4 in / 10.16 cm). Learn why 14.2 hands (148 cm) divides ponies from horses—and compare breeds beside a human silhouette.",
      links: [
        ["Compare breeds to scale →", "/"],
        ["Hands-to-cm & weight calculators", "/calculators/"],
        ["Horse vs. pony rule explained", "/articles/horse-vs-pony-size/"],
      ],
    },
    de: {
      title: "Stockmaß, Hands & die Ponygrenze verstehen",
      summary: "Pferde werden senkrecht am Widerrist gemessen (1 Hand = 10,16 cm). Erfahre, warum 148 cm Ponys von Großpferden trennen – und vergleiche Rassen direkt neben einem Menschen.",
      links: [
        ["Rassen im Maßstab vergleichen →", "/de/"],
        ["Hands-, Gewichts- & Decken-Rechner", "/de/rechner/"],
        ["Unterschied Pferd vs. Pony", "/de/ratgeber/unterschied-pferd-und-pony/"],
      ],
    },
  },
  {
    id: "step-anatomy",
    num: 2,
    timeEn: "8 min", timeDe: "8 Min.",
    color: "#2f6db5",
    en: {
      title: "Learn the 32 parts of a horse & inside the hoof",
      summary: "Know your withers from your poll, hock, fetlock, pastern and frog—essential vocabulary for talking safely with instructors, farriers and vets. Test yourself in quiz mode.",
      links: [
        ["Interactive 32-point anatomy & hoof lab →", "/anatomy/"],
        ["A–Z equestrian glossary (84 terms)", "/glossary/"],
      ],
    },
    de: {
      title: "Die 32 Körperteile & Huf-Anatomie kennenlernen",
      summary: "Widerrist, Genick, Sprunggelenk, Fesselkopf und Strahl sicher benennen – unverzichtbares Basiswissen für Reitunterricht, Hufschmied und Tierarzt samt Quiz.",
      links: [
        ["Interaktives Anatomie- & Huf-Labor →", "/de/anatomie/"],
        ["Pferde-Lexikon A–Z (84 Begriffe)", "/de/pferde-lexikon/"],
      ],
    },
  },
  {
    id: "step-behaviour",
    num: 3,
    timeEn: "8 min", timeDe: "8 Min.",
    color: "#15803d",
    en: {
      title: "Read horse body language & pain cues safely",
      summary: "Before stepping into a paddock or grooming stall, learn the 5 ear positions, tail and vocal warnings, the Horse Grimace Scale (HGS) and our 6-scenario barn safety quiz.",
      links: [
        ["Interactive body language & HGS lab →", "/behaviour/"],
      ],
    },
    de: {
      title: "Körpersprache & Schmerzzeichen sicher lesen",
      summary: "Bevor du in die Box oder auf die Koppel gehst: 5 Ohrenstellungen, Schweif- und Lautsignale, die Horse Grimace Scale (HGS) und das 6-Fragen-Stallquiz.",
      links: [
        ["Körpersprache- & HGS-Labor →", "/de/pferdeverhalten/"],
      ],
    },
  },
  {
    id: "step-gaits",
    num: 4,
    timeEn: "6 min", timeDe: "6 Min.",
    color: "#7b4fb5",
    en: {
      title: "See & hear all 10 horse gaits in motion",
      summary: "Watch animated footfalls and listen to hoofbeat rhythms for walk, trot, canter and gallop—plus smooth 4-beat gaited specialties like Icelandic tölt, running walk and fox trot.",
      links: [
        ["Animated horse gaits & beat lab →", "/gaits/"],
      ],
    },
    de: {
      title: "Alle 10 Gangarten in Bewegung sehen & hören",
      summary: "Animierte Fußungsfolgen mit Hufschlag-Ton für Schritt, Trab, Galopp und Renngalopp sowie Tölt, Rennpass, Running Walk, Foxtrot, Paso Fino und Rack.",
      links: [
        ["Animiertes Gangarten-Labor →", "/de/gangarten/"],
      ],
    },
  },
  {
    id: "step-colours",
    num: 5,
    timeEn: "7 min", timeDe: "7 Min.",
    color: "#a3631c",
    en: {
      title: "Identify 18 coat colours, markings & foal genetics",
      summary: "Tell a bay from a chestnut, a buckskin from a dun, and a true roan from a grey—practice face & leg markings (star, blaze, sock) and predict foal colours across 11 DNA loci.",
      links: [
        ["18 illustrated coat colours →", "/colours/"],
        ["Face & leg markings quiz", "/colours/markings/"],
        ["11-locus foal colour calculator", "/colours/calculator/"],
      ],
    },
    de: {
      title: "18 Fellfarben, Abzeichen & Farbgenetik unterscheiden",
      summary: "Brauner vs. Fuchs, Buckskin vs. Falbe, Stichelhaarig vs. Schimmel – übe Kopf- & Beinabzeichen im Quiz und berechne Fohlenfarben über 11 Genorte.",
      links: [
        ["18 illustrierte Fellfarben →", "/de/fellfarben/"],
        ["Kopf- & Beinabzeichen-Quiz", "/de/fellfarben/abzeichen/"],
        ["Fohlenfarben-Rechner (Genetik)", "/de/fellfarben/farbrechner/"],
      ],
    },
  },
  {
    id: "step-tack-disc",
    num: 6,
    timeEn: "8 min", timeDe: "8 Min.",
    color: "#6b4f3a",
    en: {
      title: "Explore saddles, bridles & 10 riding disciplines",
      summary: "Click through 31 parts of an English saddle, Western saddle and snaffle bridle, then compare Olympic Dressage, Jumping, Eventing, Endurance, Western, Driving and Working Equitation.",
      links: [
        ["Interactive saddle & bridle lab →", "/tack/"],
        ["10 equestrian disciplines & breeds", "/disciplines/"],
      ],
    },
    de: {
      title: "Sattel, Trense & 10 Reitsport-Disziplinen entdecken",
      summary: "31 klickbare Teile an Englischsattel, Westernsattel und Trense samt Gebisskunde – plus 10 Disziplinen von Dressur und Springen bis Western, Fahren und Working Equitation.",
      links: [
        ["Sattel- & Trensen-Labor →", "/de/ausruestung/"],
        ["10 Reitsport-Disziplinen", "/de/reitsport/"],
      ],
    },
  },
  {
    id: "step-care-vitals",
    num: 7,
    timeEn: "10 min", timeDe: "10 Min.",
    color: "#b91c1c",
    en: {
      title: "Master vital signs, toxic plants & daily horse care",
      summary: "Bookmark normal TPR values (temperature, pulse, respiration), learn Henneke Body Condition Scoring (1–9), check 18 toxic pasture/hay plants and review annual farrier & vet care.",
      links: [
        ["Normal vital signs (TPR), BCS 1–9 & hay →", "/vitals/"],
        ["Toxic plants lookup (18) & owner guide", "/care/"],
        ["Genetic health & DNA panels (6-Panel, WFFS)", "/genetics-health/"],
      ],
    },
    de: {
      title: "Vitalwerte (PAT), Giftpflanzen & Pferdehaltung meistern",
      summary: "Normale PAT-Werte, interaktiver Henneke-BCS (1–9), Heu-/Wasserrechner, 18 gefährliche Giftpflanzen auf Weide & im Heu sowie der Jahres-Pflegekalender.",
      links: [
        ["Pferde-Vitalwerte (PAT), BCS & Heubedarf →", "/de/gesundheit-werte/"],
        ["Giftpflanzen (18) & Erstbesitzer-Guide", "/de/pferdehaltung/"],
        ["Gentests & Erbkrankheiten (6-Panel, WFFS)", "/de/erbkrankheiten/"],
      ],
    },
  },
  {
    id: "step-breeds-history",
    num: 8,
    timeEn: "10 min", timeDe: "10 Min.",
    color: "#1e7c7b",
    en: {
      title: "Find your ideal breed & trace 50 million years of history",
      summary: "Filter all breeds by height, purpose and coat colour, explore where breeds evolved on our interactive World Atlas, inspect the breed family tree and meet Przewalski's wild horse.",
      links: [
        ["Interactive breed finder →", "/finder/"],
        ["Guess the Horse Breed quiz", "/quiz/"],
        ["World horse breed atlas", "/origins/"],
        ["Breed family tree & lineage", "/lineage/"],
        ["Domestication history & wild horses", "/articles/history-of-the-horse/"],
      ],
    },
    de: {
      title: "Passende Rasse finden & Pferdegeschichte entdecken",
      summary: "Filtere alle Rassen nach Stockmaß, Disziplin und Farbe, erkunde unsere interaktive Weltkarte, den Stammbaum aller Rassen sowie Wildpferde und Domestizierung.",
      links: [
        ["Interaktiver Pferderassen-Finder →", "/de/rassenfinder/"],
        ["Pferderassen-Quiz spielen", "/de/rassen-quiz/"],
        ["Weltkarte der Pferderassen", "/de/herkunft/"],
        ["Stammbaum & Abstammungslinien", "/de/stammbaum/"],
        ["Geschichte der Domestizierung", "/de/ratgeber/geschichte-des-pferdes/"],
      ],
    },
  },
];

// Curated cards for the homepage "Explore the Interactive Horse Encyclopedia" showcase
const HOME_SHOWCASE = [
  { urlEn: "/finder/",          urlDe: "/de/rassenfinder/",     tagEn: "Tool",  tagDe: "Tool",    en: { title: "Horse Breed Finder", desc: "Filter all breeds by height, discipline, 4-beat gaits, coat colour, continent and rarity." }, de: { title: "Pferderassen-Finder", desc: "Alle Rassen filtern nach Stockmaß, Disziplin, Gangpferd, Fellfarbe, Kontinent & Seltenheit." } },
  { urlEn: "/origins/",         urlDe: "/de/herkunft/",         tagEn: "Atlas", tagDe: "Atlas",   en: { title: "World Horse Breed Atlas", desc: "Interactive Robinson-projection world map & country guides tracing global breed origins." }, de: { title: "Weltkarte der Rassen", desc: "Interaktive Weltkarte und Länderseiten zu den Ursprüngen der Pferderassen weltweit." } },
  { urlEn: "/anatomy/",         urlDe: "/de/anatomie/",         tagEn: "Lab",   tagDe: "Labor",   en: { title: "32-Point Anatomy & Hoof Lab", desc: "Clickable external body parts, internal hoof cross-section and Pony Club exam quiz." }, de: { title: "Anatomie- & Huf-Labor", desc: "32 klickbare Körperteile, Huf-Querschnitt und interaktives Quiz fürs Reitabzeichen." } },
  { urlEn: "/gaits/",           urlDe: "/de/gangarten/",        tagEn: "Lab",   tagDe: "Labor",   en: { title: "Animated Horse Gaits Lab", desc: "Live leg kinematics, footfall timelines and hoofbeat audio for 10 natural & specialty gaits." }, de: { title: "Animiertes Gangarten-Labor", desc: "Bewegungsabläufe, Fußungs-Diagramme und Hufschlag-Ton für 10 Gangarten." } },
  { urlEn: "/behaviour/",       urlDe: "/de/pferdeverhalten/",  tagEn: "Lab",   tagDe: "Labor",   en: { title: "Body Language & Pain Scale", desc: "5 illustrated ear positions, 12 signals, Horse Grimace Scale (HGS) and barn safety quiz." }, de: { title: "Körpersprache & HGS", desc: "5 Ohrenstellungen, 12 Signale, Horse Grimace Scale (Schmerzmimik) & Sicherheits-Quiz." } },
  { urlEn: "/colours/",         urlDe: "/de/fellfarben/",       tagEn: "Lab",   tagDe: "Labor",   en: { title: "18 Coats & Foal Genetics", desc: "Illustrated coat guide, face & leg markings quiz and 11-locus Mendelian foal calculator." }, de: { title: "18 Fellfarben & Genetik", desc: "Illustrierter Farbführer, Abzeichen-Quiz und 11-Lokus-Fohlenfarben-Rechner." } },
  { urlEn: "/tack/",            urlDe: "/de/ausruestung/",      tagEn: "Lab",   tagDe: "Labor",   en: { title: "Saddle & Bridle Tack Lab", desc: "31 clickable parts across English & Western saddles and snaffle bridle plus bit guide." }, de: { title: "Sattel- & Trensen-Labor", desc: "31 klickbare Teile an Englisch-, Westernsattel & Trense samt Gebisskunde und Quiz." } },
  { urlEn: "/vitals/",          urlDe: "/de/gesundheit-werte/", tagEn: "Tool",  tagDe: "Tool",    en: { title: "Vital Signs, BCS & Hay Guide", desc: "Normal AAEP TPR norms, interactive Henneke BCS (1–9) and NRC daily hay/water estimator." }, de: { title: "Vitalwerte, BCS & Heu", desc: "Normale PAT-Werte, interaktiver Henneke-BCS (1–9) und NRC Heu-/Wasserrechner." } },
  { urlEn: "/care/",            urlDe: "/de/pferdehaltung/",    tagEn: "Guide", tagDe: "Ratgeber",en: { title: "Toxic Plants (18) & Care", desc: "Searchable poisonous pasture & hay plant database (ASPCA / CliniTox) & annual care calendar." }, de: { title: "Giftpflanzen (18) & Haltung", desc: "Giftpflanzen-Suche für Weide & Heu (CliniTox / ASPCA) sowie Jahres-Pflegekalender." } },
  { urlEn: "/disciplines/",     urlDe: "/de/reitsport/",        tagEn: "Guide", tagDe: "Ratgeber",en: { title: "10 Riding Disciplines", desc: "Dressage, Jumping, Eventing, Endurance, Western, Driving & Working Equitation with top breeds." }, de: { title: "10 Reitsport-Disziplinen", desc: "Dressur, Springen, Vielseitigkeit, Distanz, Western, Fahren & Working Equitation." } },
  { urlEn: "/calculators/",     urlDe: "/de/rechner/",          tagEn: "Tool",  tagDe: "Tool",    en: { title: "5 Horse & Rider Calculators", desc: "Hands↔cm, Carroll & Huntington weight estimator, blanket sizes, teeth age & rider match." }, de: { title: "5 Pferde- & Reiter-Rechner", desc: "Hands↔cm, Gewichtsrechner, Deckengrößen, Pferdealter & Reiter-Pferd-Vergleich." } },
  { urlEn: "/glossary/",        urlDe: "/de/pferde-lexikon/",   tagEn: "Guide", tagDe: "Lexikon", en: { title: "A–Z Horse Glossary (84)", desc: "Searchable bilingual horse dictionary covering anatomy, gaits, tack, genetics & health." }, de: { title: "Pferde-Lexikon A–Z (84)", desc: "Durchsuchbares Fachwörterbuch zu Anatomie, Gangarten, Genetik, Sattelzeug & PAT." } },
];

module.exports = { ROADMAP_STEPS, HOME_SHOWCASE };
