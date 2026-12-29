/*
 * Curated comparison pairs and breed-vs-breed distinction notes (EN & DE).
 */

const PAIRS_CURATED = [
  // Heavy draught matchups
  ["shire", "clydesdale"],
  ["shire", "percheron"],
  ["shire", "belgian-draught"],
  ["clydesdale", "percheron"],
  ["clydesdale", "belgian-draught"],
  ["percheron", "belgian-draught"],
  // Warmblood & sport horse matchups
  ["hanoverian", "holsteiner"],
  ["hanoverian", "trakehner"],
  ["holsteiner", "trakehner"],
  ["thoroughbred", "hanoverian"],
  // American stock & saddle matchups
  ["quarter-horse", "american-paint"],
  ["quarter-horse", "appaloosa"],
  ["quarter-horse", "morgan"],
  ["quarter-horse", "thoroughbred"],
  ["american-paint", "appaloosa"],
  // Hot-blooded & baroque matchups
  ["arabian", "thoroughbred"],
  ["arabian", "akhal-teke"],
  ["arabian", "morgan"],
  ["friesian", "andalusian"],
  ["friesian", "gypsy-vanner"],
  // Mountain horses, cobs & ponies
  ["haflinger", "fjord"],
  ["icelandic", "fjord"],
  ["icelandic", "haflinger"],
  ["shetland-pony", "falabella"],
  ["shetland-pony", "welsh-pony"],
  ["welsh-pony", "connemara"],
  ["connemara", "haflinger"],
  // Neighbours, relatives and look-alikes
  ["fell-pony", "dales-pony"],
  ["dartmoor-pony", "exmoor-pony"],
  ["welsh-pony", "welsh-pony-b"],
  ["shetland-pony", "american-miniature"],
  ["highland-pony", "fjord"],
  ["konik", "dulmen-pony"],
  ["hanoverian", "oldenburg"],
  ["hanoverian", "dutch-warmblood"],
  ["andalusian", "lusitano"],
  ["andalusian", "lipizzan"],
  ["arabian", "barb"],
  ["thoroughbred", "standardbred"],
  ["standardbred", "french-trotter"],
  ["paso-fino", "peruvian-paso"],
  ["quarter-horse", "mustang"],
  ["black-forest-horse", "haflinger"],
  ["suffolk-punch", "shire"],
  ["ardennes", "belgian-draught"],
  // Extreme contrast
  ["falabella", "shire"],
];

// Keyed by sorted "idA|idB" so order doesn't matter.
const PAIR_NOTES = {
  "clydesdale|shire": {
    en: "Although both are tall, heavily feathered British draught breeds, the English Shire averages heavier in sheer body mass (stallions 900–1,100 kg) and bars chestnut and roan stallions in the UK studbook. The Scottish Clydesdale was bred for high-stepping showy action and almost always carries bold sabino white stockings, a wide blaze and frequent roaning.",
    de: "Beide sind großrahmige britische Kaltblüter mit üppigem Fesselbehang. Das englische Shire Horse bringt im Schnitt noch mehr Masse mit (Hengste 900–1.100 kg) und erlaubt im britischen Stutbuch keine Fuchs- oder Stichelhaar-Hengste. Das schottische Clydesdale ist auf hohe Aktion gezüchtet und zeigt fast immer hohe weiße Sabino-Abzeichen an Beinen und Kopf.",
  },
  "belgian-draught|shire": {
    en: "The Shire stands noticeably taller on longer, heavily feathered legs, whereas the Belgian Draught (Brabant) packs comparable mass onto a shorter, wider, deeper-girthed frame with shorter cannon bones and much lighter feathering in North American lines.",
    de: "Das Shire Horse steht auf längeren, stark behangenen Beinen deutlich höher im Stockmaß. Das Belgische Kaltblut (Brabant) verteilt fast ebenso viel Gewicht auf einen kürzeren, extrem breiten und rumpftiefen Körper mit kürzeren Röhrbeinen.",
  },
  "percheron|shire": {
    en: "Height and weight overlap at the top end, but their legs and coats set them apart immediately: the French Percheron is clean-legged (little or no feathering) and restricted to grey or black in France and Britain, while the English Shire carries dense silky feathering from knees and hocks.",
    de: "Bei Größe und Gewicht liegen beide eng beieinander, doch Beine und Farbe trennen sie sofort: Der französische Percheron hat trockene Beine fast ohne Fesselbehang und ist in Frankreich auf Schimmel und Rappen beschränkt, während das Shire Horse langen, seidigen Behang ab Vorderfußwurzel und Sprunggelenk trägt.",
  },
  "hanoverian|holsteiner": {
    en: "These neighbouring northern German warmbloods overlap almost completely in height and weight. The Hanoverian has a much larger studbook split into specialised dressage and jumping bloodlines, while the smaller Schleswig-Holstein studbook has historically concentrated on grand-prix show-jumping scope, high neck set and bascule.",
    de: "Die beiden norddeutschen Warmblüter liegen bei Stockmaß und Gewicht fast gleichauf. Der Hannoveraner verfügt über die deutlich größere Zuchtpopulation mit spezialisierten Dressur- und Springlinien, während die kompaktere Holsteiner Zucht traditionell ganz auf Springvermögen, Bascule und Galoppade ausgerichtet ist.",
  },
  "hanoverian|trakehner": {
    en: "Unlike the open Hanoverian studbook, the Trakehner runs a closed registry admitting only pure Trakehner, Thoroughbred and Arabian blood. As a result, a Trakehner is typically finer-boned, lighter in the head and more 'blood-typed'—making it a favourite in three-day eventing and as a refiner sire in Hanoverian breeding.",
    de: "Anders als das offene Hannoveraner Stutbuch wird der Trakehner in Reinzucht geführt (zugelassen sind nur Vollblut- und Araberkreuzungen). Dadurch steht der Trakehner meist edler, trockener und blutgeprägter im Typ – besonders gefragt in der Vielseitigkeit und als Veredler in anderen Warmblutzuchten.",
  },
  "holsteiner|trakehner": {
    en: "Both stand around 160–173 cm, but the Holsteiner carries heavier bone, a higher-set arched neck and explosive show-jumping power, whereas the closed-studbook Trakehner reflects heavy Thoroughbred and Arabian influence with a lighter frame and ground-covering endurance stride.",
    de: "Beide messen meist 160–173 cm, unterscheiden sich aber deutlich im Rahmen: Der Holsteiner bringt mehr Kaliber, kräftige Gelenke und enormes Springvermögen mit, während der reingezogene Trakehner durch seinen hohen Vollblutanteil leichter, trockener und ausdauernder gebaut ist.",
  },
  "american-paint|quarter-horse": {
    en: "Physically and genealogically they are close cousins: the American Paint Horse descends directly from Quarter Horse and Thoroughbred stock lines, sharing the same 15-hand muscular build, low centre of gravity and Western versatility, differentiated by APHA pinto coat patterns (tobiano, overo, tovero).",
    de: "Körperbau und Abstammung sind nahezu identisch: Das American Paint Horse geht direkt auf Quarter-Horse- und Vollblutlinien zurück, teilt denselben muskulösen 150-cm-Stock-Horse-Rahmen und unterscheidet sich vor allem durch die gescheckten Fellmuster (Tobiano, Overo, Tovero).",
  },
  "american-paint|appaloosa": {
    en: "Both are colourful American stock horses of nearly identical size, yet their coat genetics are completely unrelated: Paint Horses carry pinto white-patching genes (tobiano/overo), whereas Appaloosas carry the leopard-complex (`LP`) gene along with mottled skin, striped hooves and a white sclera around the eye.",
    de: "Beide sind farbenfrohe amerikanische Western- und Freizeitpferde fast gleicher Größe, doch genetisch grundverschieden: Das Paint Horse trägt Scheckungs-Gene (Tobiano/Overo) mit großen weißen Platten, der Appaloosa dagegen das Tigerschecken-Gen (`LP`) samt gefleckter Haut, gestreiften Hufen und sichtbarer weißer Lederhaut am Auge.",
  },
  "arabian|thoroughbred": {
    en: "Every Thoroughbred traces back to three 17th/18th-century Arabian and Oriental foundation stallions, bred onto taller English mares for flat-racing speed. Today an average Thoroughbred stands roughly 13 cm (over 3 hands) taller and 100 kg heavier, with longer legs for ~65 km/h track sprints, while the smaller Arabian remains unmatched over 100-mile endurance rides.",
    de: "Jedes Englische Vollblut geht in männlicher Linie auf drei orientalische Gründerhengste um 1700 zurück. Heute überragt das Vollblut den Araber im Schnitt um rund 13 cm und gut 100 kg: Es ist auf maximale Galoppgeschwindigkeit auf der Rennbahn gebaut, während der kompaktere Araber auf 160-km-Distanzritten ungeschlagen bleibt.",
  },
  "akhal-teke|arabian": {
    en: "Both are ancient desert hot-bloods built for arid stamina, but their silhouettes contrast sharply: the Arabian is short-backed with a dished face and high tail carriage, while the Turkmen Akhal-Teke is long, tubular and greyhound-lean with almond eyes, a sparse mane and an iridescent metallic coat.",
    de: "Beide sind uralte, extrem ausdauernde Wüstenpferde, doch ihre Silhouetten könnten kaum verschiedener sein: Der Araber ist kurz im Rücken mit konkavem Hechtkopf und hohem Schweifansatz, der turkmenische Achal-Tekkiner dagegen langlinig und windhundartig schmal mit Mandelaugen, spärlicher Mähne und metallischem Fellglanz.",
  },
  "andalusian|friesian": {
    en: "Two classic European baroque breeds with arched necks, flowing manes and elevated knee action. The Dutch Friesian is slightly taller and heavier, strictly black and carries lower-leg feathering; the Spanish Andalusian (PRE) is clean-legged, slightly more compact (~155 cm) and predominantly grey.",
    de: "Zwei klassische europäische Barockpferde mit hoch angesetztem Hals, üppigem Langhaar und erhabener Aktion. Der niederländische Friese ist etwas größer und schwerer, ausnahmslos Rappe und trägt Fesselbehang; der spanische Andalusier (PRE) hat trockene Beine, ist mit rund 155 cm kompakter und meist Schimmel.",
  },
  "fjord|haflinger": {
    en: "Often confused at a glance because both are sturdy, pale-maned 14-hand mountain horses classified as horses rather than ponies. Colour settles it instantly: every Haflinger is chestnut with a white/flaxen mane and no dark dorsal stripe, whereas every Fjord is dun with a dark stripe running down the middle of its upright crescent-trimmed mane and spine.",
    de: "Auf den ersten Blick oft verwechselt, da beide kräftige, rund 140–145 cm große Gebirgspferde mit hellem Langhaar sind. Die Farbe klärt es sofort: Jeder Haflinger ist ein Lichtfuchs mit weißer Mähne ohne Aalstrich; jedes Fjordpferd ist ein Falbe mit dunklem Aalstrich mitten durch die traditionell sichelförmig gestutzte Stehmähne bis in den Schweif.",
  },
  "fjord|icelandic": {
    en: "Two Viking-era Nordic mountain breeds kept pure for over a millennium and always called horses despite pony-range height. The Norwegian Fjord is heavier-boned (400–500 kg) and exclusively dun, built for both light draught and riding; the lighter Icelandic (330–380 kg) comes in over 40 coat colours and performs the four-beat tölt and flying pace.",
    de: "Zwei nordische Rassen aus der Wikingerzeit, die trotz Ponymaß immer als Pferde gelten. Das norwegische Fjordpferd ist mit 400–500 kg kalibriger, ausschließlich falbfarben und gleichermaßen Zug- wie Reitpferd; das leichtere Islandpferd (330–380 kg) kommt in über 40 Farben vor und beherrscht neben den Grundgangarten Tölt und Rennpass.",
  },
  "falabella|shetland-pony": {
    en: "A Shetland is taller (up to 107 cm) and much heavier (135–270 kg), built with thick bone and a deep draught-like barrel so small children can ride it and adults can drive it. The Argentine Falabella (63–86 cm, 70–80 kg) is a fine-boned miniature horse—proportioned like a tiny Thoroughbred—and is never ridden.",
    de: "Das Shetlandpony ist mit bis zu 107 cm größer und mit 135–270 kg deutlich schwerer, kräftig und rumpftief gebaut – stark genug für kleine Reiterkinder und den Fahrsport. Das argentinische Falabella (63–86 cm, 70–80 kg) ist dagegen ein feinknochiges Miniaturpferd mit den Proportionen eines winzigen Großpferds und darf nicht geritten werden.",
  },
  "falabella|shire": {
    en: "The two outer poles of the equine world: a mature Shire stands well over twice as tall at the withers as a Falabella and weighs roughly 12 to 14 times as much—a 75 kg Falabella could walk cleanly beneath a 178 cm Shire's chest.",
    de: "Die beiden Extreme der Pferdewelt: Ein ausgewachsenes Shire Horse ist am Widerrist mehr als doppelt so hoch wie ein Falabella und bringt das Zwölf- bis Vierzehnfache auf die Waage – ein 76 cm kleines Falabella passt beinahe unter den Brustkorb eines 178 cm großen Shires.",
  },
};

// Small breeds that are traditionally called horses, not ponies.
const SMALL_HORSES = ["icelandic", "fjord", "haflinger", "caspian", "hucul", "konik", "camargue", "merens", "yakutian", "mongolian", "bardigiano"];

module.exports = { PAIRS_CURATED, PAIR_NOTES, SMALL_HORSES };
