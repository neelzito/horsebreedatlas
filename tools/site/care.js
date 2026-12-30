/*
 * Horse Care, Toxic Plants Lookup (18 pasture/hay hazards) & First-Time Owner Guide
 * for /care/ & /de/pferdehaltung/.
 *
 * Primary references:
 * - ASPCA Animal Poison Control — Toxic and Non-Toxic Plants for Horses
 * - CliniTox / VetPharm, Institute of Veterinary Pharmacology & Toxicology, Univ. of Zurich
 * - AAEP (American Association of Equine Practitioners) — Vaccination & Parasite Control Guidelines
 * - British Horse Society (BHS) — Horse Care & Welfare Standards
 * - BMEL / BMLEH (Germany) — Leitlinien zur Beurteilung von Pferdehaltungen unter Tierschutzgesichtspunkten
 */

const RISK_LEVELS = [
  { id: "fatal",    color: "#b91c1c", en: "Fatal / Emergency",  de: "Lebensgefährlich / Notfall" },
  { id: "high",     color: "#c2621a", en: "High / Cumulative",  de: "Hochgiftig / Kumulativ" },
  { id: "moderate", color: "#2f6db5", en: "Moderate / Irritant",de: "Mäßig giftig / Reizend" },
];

const TOXIC_PLANTS = [
  {
    id: "yew", risk: "fatal", hayToxic: true, region: "both",
    latin: "Taxus baccata / T. cuspidata",
    en: { name: "Yew (English & Japanese Yew)", parts: "Needles, bark, seeds (all parts except red aril flesh)", toxin: "Taxine alkaloids", signs: "Sudden collapse and acute cardiac arrest—often within hours and without prior symptoms. Even a single mouthful (~100–200 g) can be lethal; never plant near paddocks or toss garden clippings over fences." },
    de: { name: "Eibe", parts: "Nadeln, Rinde, Samen (alle Teile außer rotem Samenmantel)", toxin: "Taxin-Alkaloide", signs: "Plötzlicher Kreislaufkollaps und akuter Herzstillstand – oft binnen Stunden ohne Vorwarnung. Bereits 100–200 g Nadeln wirken tödlich; niemals an Weiden pflanzen oder Grünschnitt über Zäune werfen." },
  },
  {
    id: "sycamore-maple", risk: "fatal", hayToxic: true, region: "both",
    latin: "Acer pseudoplatanus / A. negundo",
    en: { name: "Sycamore Maple & Box Elder", parts: "Helicopter seeds ('samaras') in autumn and young seedlings in spring", toxin: "Hypoglycin A", signs: "Causes Equine Atypical Myopathy (severe acute muscle breakdown): dark coffee-coloured urine, trembling, sweating, stiffness and recumbency. Fence off fallen seeds and spring saplings." },
    de: { name: "Bergahorn & Eschen-Ahorn", parts: "Flügelsamen im Herbst sowie junge Keimlinge im Frühjahr", toxin: "Hypoglycin A", signs: "Auslöser der Atypischen Weidemyopathie (schwerster akuter Muskelzerfall): kaffeebrauner Urin, Muskelzittern, Schwitzen, Festliegen. Samenbereiche im Herbst und Keimlinge im Frühjahr unbedingt auszäunen." },
  },
  {
    id: "ragwort", risk: "high", hayToxic: true, region: "both",
    latin: "Jacobaea vulgaris (Senecio jacobaea)",
    en: { name: "Tansy Ragwort (Common Ragwort)", parts: "Entire plant—remains fully toxic when wilted or dried in hay", toxin: "Pyrrolizidine alkaloids (PAs)", signs: "Cumulative, irreversible liver damage over weeks or months: weight loss, jaundice, head-pressing and neurological signs. Horses usually avoid fresh bitter plants but readily eat dried ragwort in hay." },
    de: { name: "Jakobskreuzkraut", parts: "Gesamte Pflanze – bleibt im Heu und in der Silage voll giftig!", toxin: "Pyrrolizidinalkaloide (PA)", signs: "Schleichende, irreversible Leberschädigung über Wochen bis Monate: Abmagerung, Gelbsucht, Kopfpressen und Taumeln. Frisch meist gemieden, getrocknet im Heu jedoch unbemerkt mitgefressen." },
  },
  {
    id: "red-maple", risk: "fatal", hayToxic: true, region: "na",
    latin: "Acer rubrum",
    en: { name: "Red Maple (Wilted Leaves)", parts: "Wilted, storm-downed or dried autumn leaves (fresh leaves are far less hazardous)", toxin: "Gallic acid / oxidants", signs: "Destroys red blood cells (acute haemolytic anaemia): dark brown/red urine, pale or muddy-brown gums, rapid breathing and kidney failure. Remove downed branches immediately after storms." },
    de: { name: "Rot-Ahorn (gewelktes Laub)", parts: "Gewelkte, abgebrochene oder getrocknete Blätter (vor allem Nordamerika & Parks)", toxin: "Gallussäure / Oxidanzien", signs: "Zerstört rote Blutkörperchen (akute hämolytische Anämie): dunkelbrauner Urin, blasse oder bräunliche Schleimhäute, Atemnot und Nierenversagen." },
  },
  {
    id: "oleander", risk: "fatal", hayToxic: true, region: "both",
    latin: "Nerium oleander",
    en: { name: "Oleander", parts: "Leaves, stems, flowers (fresh or dried)", toxin: "Cardiac glycosides (oleandrin)", signs: "Severe colic, profuse sweating, irregular heart rhythm and fatal cardiac arrest from as few as 30–40 leaves. Ornamental patios and warm-climate hedgerows must be kept strictly clear of horses." },
    de: { name: "Oleander", parts: "Blätter, Zweige, Blüten (frisch und getrocknet)", toxin: "Herzglykoside (Oleandrin)", signs: "Schwere Kolik, starkes Schwitzen, Herzrhythmusstörungen und tödlicher Herzstillstand schon nach rund 30–40 Blättern. Kübelpflanzen im Stallhof streng außer Reichweite halten." },
  },
  {
    id: "autumn-crocus", risk: "fatal", hayToxic: true, region: "eu",
    latin: "Colchicum autumnale",
    en: { name: "Autumn Crocus (Meadow Saffron)", parts: "Bulb, leaves, seed capsules and purple autumn flowers—stays toxic in hay", toxin: "Colchicine", signs: "Severe bloody diarrhoea, colic, sweating, circulatory shock and respiratory paralysis. Because leaves emerge in spring hay meadows before autumn flowers appear, inspect European wet-meadow hay carefully." },
    de: { name: "Herbstzeitlose", parts: "Zwiebel, Blätter, Samenkapseln und Blüten – bleibt im Heu hochgiftig!", toxin: "Colchicin", signs: "Schwere blutige Durchfälle, Kolik, Kreislaufschock und Atemlähmung. Die Blätter wachsen im Frühjahr auf Feuchtwiesen mit ins Heu – Heuherkunft genau prüfen." },
  },
  {
    id: "water-hemlock", risk: "fatal", hayToxic: true, region: "both",
    latin: "Cicuta virosa / C. maculata",
    en: { name: "Water Hemlock (Cowbane)", parts: "Chambered roots, stems and leaves along ditches and pond banks", toxin: "Cicutoxin", signs: "One of the most acutely toxic plants in the northern hemisphere: violent muscle tremors, frothing at the mouth, dilated pupils and severe seizures within 15–60 minutes." },
    de: { name: "Wasserschierling", parts: "Gekammerte Wurzel, Stängel und Blätter an Gräben und Ufern", toxin: "Cicutoxin", signs: "Zählt zu den giftigsten heimischen Pflanzen: schwerste Muskelkrämpfe, Schaum vor dem Maul, weite Pupillen und Krampfanfälle binnen 15–60 Minuten." },
  },
  {
    id: "deadly-nightshade", risk: "fatal", hayToxic: true, region: "eu",
    latin: "Atropa belladonna",
    en: { name: "Deadly Nightshade (Belladonna)", parts: "Glossy black berries, leaves and roots", toxin: "Atropine & scopolamine", signs: "Dry mucous membranes, dilated pupils, racing heart rate, gut shutdown (ileus colic), agitation and respiratory failure." },
    de: { name: "Schwarze Tollkirsche", parts: "Glänzend schwarze Beeren, Blätter und Wurzeln", toxin: "Atropin & Scopolamin", signs: "Trockene Schleimhäute, weite Pupillen, Herzrasen, Darmstillstand (Kolik), Unruhe und Atemlähmung." },
  },
  {
    id: "black-walnut", risk: "high", hayToxic: true, region: "na",
    latin: "Juglans nigra",
    en: { name: "Black Walnut (Wood Shavings)", parts: "Heartwood shavings/sawdust used as stall bedding (contact triggers toxicity!)", toxin: "Juglone & unknown vasoactive factors", signs: "Standing on bedding containing even 5–20% black walnut shavings can trigger severe limb oedema and acute laminitis within 8–12 hours. Never use mixed hardwood sawmill shavings." },
    de: { name: "Schwarznuss (Hobelspäne / Einstreu)", parts: "Kernholz-Späne und Sägemehl in der Boxeneinstreu (bereits Haut-/Hufkontakt reicht!)", toxin: "Juglon u. gefäßaktive Stoffe", signs: "Schon 5–20 % Schwarznussspäne in der Einstreu können binnen 8–12 Stunden angelaufene Beine und akute Hufrehe auslösen. Niemals unkontrollierte Laubholz-Sägespäne einstreuen." },
  },
  {
    id: "rhododendron", risk: "fatal", hayToxic: true, region: "both",
    latin: "Rhododendron spp. / Azalea",
    en: { name: "Rhododendron & Azalea", parts: "Evergreen leaves, flowers and pruned branches", toxin: "Grayanotoxins", signs: "Profuse salivation, attempts to retch, abdominal pain, weakness, heart arrhythmia and collapse. Garden trimmings dumped over pasture rails are the #1 exposure cause." },
    de: { name: "Rhododendron & Azalee", parts: "Immergrüne Blätter, Blüten und Schnittgut", toxin: "Grayanotoxine", signs: "Starkes Speicheln, Würgereiz, Bauchschmerzen, Schwäche, Herzrhythmusstörungen und Kollaps. Häufigste Ursache ist über den Zaun geworfener Gartenschnitt." },
  },
  {
    id: "black-locust", risk: "high", hayToxic: true, region: "both",
    latin: "Robinia pseudoacacia",
    en: { name: "Black Locust (False Acacia)", parts: "Inner bark, young shoots, leaves and seed pods", toxin: "Robin & phasin (toxalbumins)", signs: "Colic, diarrhoea, depression, irregular heartbeat and laminitis. Never use unpeeled or chewable Robinia rails where bored horses crib or chew fence posts." },
    de: { name: "Gewöhnliche Robinie (Falsche Akazie)", parts: "Rinde, junge Triebe, Blätter und Samen", toxin: "Robin & Phasin (Toxalbumine)", signs: "Kolik, Durchfall, Apathie, Herzrhythmusstörungen und Hufrehe. Unbehandelte Robinienpfähle dürfen nicht angenagt werden." },
  },
  {
    id: "oak-acorns", risk: "high", hayToxic: true, region: "both",
    latin: "Quercus spp.",
    en: { name: "Oak Acorns & Young Buds", parts: "Green/fallen acorns in heavy mast autumns and young spring leaves", toxin: "Gallotannins", signs: "Some horses develop a craving for fallen acorns: causes severe constipation followed by dark bloody diarrhoea, kidney damage and colic. Fence off oak trees in autumn." },
    de: { name: "Eicheln & junges Eichenlaub", parts: "Grüne und abgefallene Eicheln in Mastjahren sowie junge Triebe", toxin: "Gallotannine (Gerbstoffe)", signs: "Manche Pferde fressen Eicheln regelrecht gierig – Folge sind schwere Verstopfung, später blutiger Durchfall, Kolik und Nierenschäden. Eichen im Herbst auszäunen." },
  },
  {
    id: "bracken-fern", risk: "high", hayToxic: true, region: "both",
    latin: "Pteridium aquilinum",
    en: { name: "Bracken Fern", parts: "Fronds and rhizomes (fresh or dried in hay/bedding)", toxin: "Thiaminase (destroys vitamin B1)", signs: "Cumulative vitamin B1 deficiency after weeks of grazing sparse pasture or contaminated hay: wide-based stance, arched back, staggering and muscle tremors." },
    de: { name: "Adlerfarn", parts: "Wedel und Wurzelstock (frisch sowie im Heu und in der Einstreu)", toxin: "Thiaminase (zerstört Vitamin B1)", signs: "Schleichender Vitamin-B1-Mangel bei karger Weide oder verunreinigtem Heu: breitbeiniger Stand, aufgekrümmter Rücken, Taumeln und Muskelzittern." },
  },
  {
    id: "horsetail", risk: "high", hayToxic: true, region: "both",
    latin: "Equisetum arvense / E. palustre",
    en: { name: "Field & Marsh Horsetail", parts: "Green stems—stays toxic when dried in hay", toxin: "Thiaminase & alkaloids (palustrine)", signs: "Like bracken fern, destroys vitamin B1 over weeks of contaminated hay intake: uncoordinated hind limbs, nervousness, trembling and weight loss." },
    de: { name: "Sumpf- & Acker-Schachtelhalm", parts: "Grüne Triebe – bleibt im Heu voll wirksam!", toxin: "Thiaminase & Palustrin", signs: "Zerstört bei längerer Aufnahme über Heu Vitamin B1: Koordinationsstörungen der Hinterhand (Ataxie), Schreckhaftigkeit, Zittern und Gewichtsverlust." },
  },
  {
    id: "hoary-alyssum", risk: "high", hayToxic: true, region: "both",
    latin: "Berteroa incana",
    en: { name: "Hoary Alyssum", parts: "Stems, white flowers and seed pods—stays toxic in hay", toxin: "Unidentified vasotoxin", signs: "Stocking up (swollen lower legs), fever, diarrhoea and acute laminitis—typically appearing 12–24 hours after eating contaminated hay." },
    de: { name: "Graukresse", parts: "Stängel, weiße Blüten und Schoten – bleibt im Heu giftig", toxin: "Ungeklärtes Gefäßgift", signs: "Stark angelaufene Beine (Ödeme), Fieber, Durchfall und akute Hufrehe – meist 12–24 Stunden nach Aufnahme von kontaminiertem Heu." },
  },
  {
    id: "st-johns-wort", risk: "moderate", hayToxic: true, region: "both",
    latin: "Hypericum perforatum",
    en: { name: "St. John's Wort", parts: "Yellow flowers and leaves (fresh or in hay)", toxin: "Hypericin", signs: "Primary photosensitisation: painful sunburn, blistering and peeling skin on unpigmented pink muzzles, blazes and white socks when exposed to bright sunlight." },
    de: { name: "Echtes Johanniskraut", parts: "Gelbe Blüten und Blätter (frisch und im Heu)", toxin: "Hypericin", signs: "Primäre Photosensibilisierung: schmerzhafter Sonnenbrand, Blasen und Krusten an unpigmentierten rosa Nüstern, Blessen und weißen Beinen bei Sonnenlicht." },
  },
  {
    id: "buttercup", risk: "moderate", hayToxic: false, region: "both",
    latin: "Ranunculus acris / R. bulbosus",
    en: { name: "Meadow Buttercup (Fresh)", parts: "Fresh green leaves and yellow flowers (neutralises when fully dried in hay)", toxin: "Protoanemonin", signs: "Acrid blistering of lips and mouth, drooling and mild colic if horses are forced to graze overgrazed pastures. Properly cured dry hay is generally safe." },
    de: { name: "Scharfer Hahnenfuß (frisch)", parts: "Frische Blätter und Blüten (verliert Giftigkeit beim vollständigen Trocknen im Heu)", toxin: "Protoanemonin", signs: "Reizung und Blasenbildung an Lippen und Maulschleimhaut, Speicheln und leichte Koliken auf überweideten Flächen. Gut durchgetrocknetes Heu ist in der Regel unbedenklich." },
  },
  {
    id: "alsike-clover", risk: "moderate", hayToxic: true, region: "both",
    latin: "Trifolium hybridum",
    en: { name: "Alsike Clover", parts: "Fresh pasture stands and clover-heavy hay", toxin: "Suspected mycotoxin / liver factor", signs: "Causes 'dew poisoning' (painful crusty dermatitis on white legs and muzzle) and, with heavy ongoing intake, progressive liver injury ('big liver disease')." },
    de: { name: "Schwedenklee (Bastardklee)", parts: "Frische Weidebestände und kleereiches Heu", toxin: "Lebertoxischer / phototoxischer Faktor", signs: "Verursacht schmerzhafte Hautentzündungen an hellen Beinen und Maul sowie bei längerer starker Aufnahme Leberschäden." },
  },
];

const ANNUAL_CARE = [
  {
    id: "farrier", freqEn: "Every 6–8 weeks", freqDe: "Alle 6–8 Wochen",
    en: { title: "Hoof trimming & farrier care", desc: "Balanced hoof walls and healthy frogs prevent tendon strain and lameness—whether barefoot or shod. Never skip trims even when a horse is resting on pasture." },
    de: { title: "Hufbearbeitung & Hufschmied", desc: "Regelmäßiges Ausbalancieren von Hufwand und Strahl beugt Sehnen- und Gelenkschäden vor – bei Barhufpferden genauso unverzichtbar wie bei Beschlag." },
  },
  {
    id: "dentist", freqEn: "Every 6–12 months", freqDe: "Alle 6–12 Monate",
    en: { title: "Equine dental exam ('floating')", desc: "Horse teeth erupt continuously throughout life and wear sharp enamel points on the cheek edges. Annual veterinary dental checks prevent chewing pain, weight loss and bit resistance." },
    de: { title: "Zahnkontrolle (Zähne raspeln)", desc: "Pferdezähne schieben lebenslang nach und bilden scharfe Kanten. Regelmäßige Kontrollen verhindern Kaubeschwerden, Gewichtsverlust und Rittigkeitsprobleme." },
  },
  {
    id: "vaccines", freqEn: "1–2× per year (vet plan)", freqDe: "1–2× jährlich (Tierarztplan)",
    en: { title: "Core vaccinations (AAEP / StIKo Vet)", desc: "Tetanus is essential for every horse worldwide (horses are extremely susceptible). Core regional schedules also cover Equine Influenza, West Nile Virus, Eastern/Western Encephalomyelitis, Rabies and EHV." },
    de: { title: "Pflicht- & Core-Impfungen (StIKo Vet / FN)", desc: "Tetanus ist weltweit überlebenswichtig (Pferde sind extrem empfindlich). Hinzu kommen Influenza (Turnierpflicht), Equines Herpesvirus (EHV) und regional West-Nil-Virus." },
  },
  {
    id: "deworming", freqEn: "2–4× fecal tests / year", freqDe: "2–4× Kotproben / Jahr",
    en: { title: "Targeted parasite control (FEC)", desc: "Modern veterinary guidelines (AAEP & ESCCAP) replace blind calendar deworming with Fecal Egg Counts (FEC) to slow drug resistance, paired with a strategic autumn/winter tapeworm & encysted small-strongyle treatment." },
    de: { title: "Zeitgemäße Entwurmung (Kotproben)", desc: "Statt starrer pauschaler Wurmkuren empfehlen Tierärzte selektive Kotproben-Untersuchungen gegen Resistenzen – ergänzt durch eine strategische Herbst-/Winterbehandlung." },
  },
  {
    id: "forage-water", freqEn: "Daily (24/7 water & salt)", freqDe: "Täglich (24/7 Wasser & Salz)",
    en: { title: "Forage-first feeding & hydration", desc: "Horses are trickle-feeding hindgut fermenters designed to chew fibre 14–18 hours a day: provide ≥1.5% body weight in hay/forage dry matter, free-choice clean water and a plain salt block." },
    de: { title: "Raufutter-Basis, Wasser & Salz", desc: "Pferde sind Dauerfresser mit kleinem Magen: Mindestens 1,5 % des Körpergewichts als Raufutter-Trockenmasse (keine langen Fresspausen >4 Std.), stets frisches Wasser und Salzleckstein." },
  },
  {
    id: "three-fs", freqEn: "Every day (Welfare core)", freqDe: "Jeden Tag (Tierschutz-Kern)",
    en: { title: "The 3 Fs: Friends, Forage & Freedom", desc: "Horses are social flight animals (BMEL / BHS welfare guidelines). Daily turnout with compatible equine companions, free movement and weather shelter prevent ulcers, stereotypic cribbing/weaving and stress." },
    de: { title: "Die 3 Säulen: Sozialkontakt, Raufutter & Bewegung", desc: "Als Herdentiere brauchen Pferde täglichen freien Auslauf, Artgenossen-Kontakt und Witterungsschutz (BMEL-Leitlinien). Das beugt Magengeschwüren, Weben und Koppen wirksam vor." },
  },
];

const FIRST_OWNER_CHECKLIST = [
  {
    en: { title: "Always do a Pre-Purchase Exam (PPE)", desc: "Before buying any horse, hire an independent equine veterinarian (not the seller's vet) for a clinical soundness, heart/lung, eye and flexion exam—plus X-rays where appropriate." },
    de: { title: "Immer eine Ankaufsuntersuchung (AKU) durchführen", desc: "Vor jedem Pferdekauf eine unabhängige Tierärztin bzw. einen unabhängigen Tierarzt (nicht den Stalltierarzt des Verkäufers) mit klinischer AKU – und je nach Kaufpreis Röntgenbildern – beauftragen." },
  },
  {
    en: { title: "Budget for ongoing upkeep, not just purchase price", desc: "The purchase price is the smallest part of horse ownership. Plan for monthly boarding/forage, farrier every 6–8 weeks, annual vet/dental care, fitted saddle checks, liability insurance and an emergency colic fund." },
    de: { title: "Laufende Kosten und Notfallrücklage einplanen", desc: "Der Kaufpreis ist der kleinste Posten: Monatliche Stallmiete/Futter, Hufschmied alle 6–8 Wochen, Tierarzt & Zahnarzt, Sattelanpassung, Pferdehalter-Haftpflicht sowie eine OP-/Kolik-Rücklage sind entscheidend." },
  },
  {
    en: { title: "Safe fencing & shelter (no barbed wire)", desc: "Never turn horses out behind barbed wire or loose wire mesh. Use visible wooden post-and-rail, safe high-tensile electric tape or smooth-coated rail fencing with run-in shelter against wind, rain and summer flies." },
    de: { title: "Pferdegerechte Einzäunung & Unterstand (kein Stacheldraht)", desc: "Stacheldraht ist auf Pferdeweiden lebensgefährlich (Tierschutz-Leitlinien). Gut sichtbare Holzriegel oder straffe Breitband-Elektrozäune sowie ein trockener Unterstand schützen zuverlässig." },
  },
  {
    en: { title: "Start with lessons & a half-lease before buying", desc: "If you are brand new to horses, spend 6–12 months taking structured riding and horsemanship lessons and try a part-lease first. You will learn daily handling, grooming, saddling and spotting subtle lameness safely." },
    de: { title: "Erst Reitunterricht & Reitbeteiligung vor dem eigenen Pferd", desc: "Wer neu in die Pferdewelt einsteigt, sammelt idealerweise erst 6–12 Monate Erfahrung im qualifizierten Unterricht und mit einer Reitbeteiligung – so lernt man Umgang, Pflege und Gesundheitszeichen sicher im Alltag." },
  },
];

const CARE_SOURCES = [
  { labelEn: "ASPCA Animal Poison Control — Toxic and Non-Toxic Plants for Horses", labelDe: "ASPCA Animal Poison Control — Giftpflanzen-Datenbank für Pferde (EN)", url: "https://www.aspca.org/pet-care/animal-poison-control/horse-plant-list" },
  { labelEn: "CliniTox / VetPharm (University of Zurich) — Veterinary Toxicology & Poisonous Plants", labelDe: "CliniTox / VetPharm (Universität Zürich) — Veterinärtoxikologie & Giftpflanzen", url: "https://www.vetpharm.uzh.ch/" },
  { labelEn: "British Horse Society (BHS) — Horse Care, Health & Welfare Advice", labelDe: "British Horse Society (BHS) — Leitfaden für Pferdehaltung & Tierwohl (EN)", url: "https://www.bhs.org.uk/" },
  { labelEn: "BMLEH (German Federal Ministry) — Animal Welfare Guidelines for Keeping Horses", labelDe: "BMLEH — Leitlinien zur Beurteilung von Pferdehaltungen unter Tierschutzgesichtspunkten", url: "https://www.bmleh.de/" },
  { labelEn: "Deutsche Reiterliche Vereinigung (FN) — Horse Husbandry & Preventive Health", labelDe: "Deutsche Reiterliche Vereinigung (FN) — Pferdehaltung, Impfung & Gesundheit", url: "https://www.pferd-aktuell.de/" },
];

module.exports = { RISK_LEVELS, TOXIC_PLANTS, ANNUAL_CARE, FIRST_OWNER_CHECKLIST, CARE_SOURCES };
