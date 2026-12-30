/*
 * Equine Anatomy & Hoof Cross-Section data (EN + DE) for /anatomy/ & /de/anatomie/.
 * Coordinates (x, y) map directly onto img/colours/web/bay.webp (720 x 634).
 * Standard equestrian terminology (BHS, USPC Pony Club, FEI, German FN Reitabzeichen).
 */

const ANATOMY_REGIONS = [
  { id: "head", color: "#2f6db5", en: "Head & neck", de: "Kopf & Hals" },
  { id: "body", color: "#a7421d", en: "Forehand & body", de: "Vorhand & Rumpf" },
  { id: "hind", color: "#3d8b5a", en: "Hindquarters", de: "Hinterhand" },
  { id: "legs", color: "#8a4fbf", en: "Lower legs & hoof", de: "Beine & Huf" },
];

const ANATOMY_POINTS = [
  // Head & neck (7)
  { id: "poll", n: 1, r: "head", x: 605, y: 34, latin: "Regio occipitalis",
    en: { name: "Poll", role: "Highest point of the skull directly between and behind the ears.", note: "Crucial pivot joint (atlanto-occipital joint) where the horse flexes its head when riding 'on the bit'. Unlike the withers, poll height changes whenever the horse lifts or lowers its head." },
    de: { name: "Genick", role: "Höchster Punkt des Schädels direkt zwischen und hinter den Ohren.", note: "Wichtiges Drehgelenk (Atlanto-Okzipitalgelenk) für die Nachgiebigkeit und Anlehnung beim Reiten. Im Gegensatz zum Widerrist ändert sich die Genickhöhe mit der Kopfhaltung." } },
  { id: "forelock", n: 2, r: "head", x: 635, y: 50, latin: "Cirrus capitis",
    en: { name: "Forelock", role: "Tuft of mane hair falling forward between the ears onto the forehead.", note: "Naturally shields the horse's eyes from sunlight and biting flies. Native ponies and Friesians grow thick forelocks; Przewalski's horse has none." },
    de: { name: "Schopf", role: "Haarbüschel der Mähne, das zwischen den Ohren über die Stirn fällt.", note: "Schützt die Augen natürlich vor Sonne und Insekten. Robustrassen und Friesen haben sehr dichten Schopf, das Przewalski-Pferd besitzt keinen." } },
  { id: "face", n: 3, r: "head", x: 662, y: 108, latin: "Dorsum nasi",
    en: { name: "Face / Nasal bridge", role: "Front profile of the head from the forehead down to the nostrils.", note: "A key breed trait: concave ('dished') in the Arabian, straight in most warmbloods, and convex ('Roman nose') in the Shire, Kladruber and Andalusian." },
    de: { name: "Nasenrücken (Profil)", role: "Vordere Profillinie des Kopfes von der Stirn bis zu den Nüstern.", note: "Typisches Rassemerkmal: konkav (Hechtkopf) beim Araber, gerade bei den meisten Warmblütern und konvex (Ramskopf) bei Shire, Kladruber oder Andalusier." } },
  { id: "muzzle", n: 4, r: "head", x: 698, y: 174, latin: "Regio naris et labiorum",
    en: { name: "Muzzle", role: "Soft, sensitive lower end of the head comprising nostrils, upper/lower lips and chin.", note: "Covered in tactile whiskers (vibrissae) that help horses sense objects directly beneath their blind spot. Skin pigment here distinguishes grey (dark skin) from cremello or dominant white (pink skin)." },
    de: { name: "Maul & Nüstern", role: "Weicher, extrem empfindlicher unterer Kopfbereich mit Nüstern, Lippen und Kinn.", note: "Trägt wichtige Tasthaare (Vibrissen) für den toten Winkel direkt vor der Nase. Die Hautfarbe am Maul hilft, Schimmel (dunkel) von Cremello oder Weißgeborenen (rosa) zu unterscheiden." } },
  { id: "cheek", n: 5, r: "head", x: 605, y: 134, latin: "Mandibula (Bucca)",
    en: { name: "Cheek (Jowl)", role: "Broad curved side of the lower jawbone housing the masseter chewing muscles.", note: "Adequate width between the two jowls allows comfortable flexion at the poll without pinching the windpipe." },
    de: { name: "Ganasche", role: "Breite, gerundete Seitenfläche des Unterkiefers mit kräftiger Kaumuskulatur.", note: "Ausreichende Ganaschenfreiheit ermöglicht eine lockere Beizäumung, ohne Luftröhre oder Ohrspeicheldrüse einzuengen." } },
  { id: "throat-latch", n: 6, r: "head", x: 572, y: 166, latin: "Regio laryngea",
    en: { name: "Throat latch", role: "Area under the jaw where the head meets the underside of the neck.", note: "The bridle's throatlatch strap passes here; trainers fit four fingers of space so breathing is never restricted when the horse flexes." },
    de: { name: "Kehle (Ganaschenübergang)", role: "Übergang zwischen Unterkiefer und Unterseite des Halses.", note: "Hier verläuft der Kehlriemen der Trense – er muss mindestens eine Handbreit Luft lassen, um die Atmung nicht einzuengen." } },
  { id: "crest", n: 7, r: "head", x: 495, y: 76, latin: "Margo dorsalis colli",
    en: { name: "Crest", role: "Upper topline of the neck running from the poll to the withers along the mane.", note: "Supported by the elastic nuchal ligament. Often noticeably thicker and more arched in mature stallions and Iberian or baroque breeds." },
    de: { name: "Mähnenkamm", role: "Obere Halslinie vom Genick bis zum Widerrist entlang des Mähnenansatzes.", note: "Wird vom kräftigen Nackenband gestützt und ist bei Hengsten sowie Barockrassen wie Friesen und Andalusiern besonders stark gewölbt." } },

  // Forehand & body (10)
  { id: "withers", n: 8, r: "body", x: 388, y: 136, latin: "Regio interscapularis",
    en: { name: "Withers", role: "Bony ridge formed by the tall thoracic vertebral spines between the shoulder blades.", note: "The universal reference point for measuring a horse's height in hands and centimetres because its height stays fixed regardless of head position. Also anchors the front of the saddle." },
    de: { name: "Widerrist", role: "Knöcherne Erhebung der langen Dornfortsätze der Brustwirbel zwischen den Schulterblättern.", note: "Der weltweit einheitliche Messpunkt für das Stockmaß, da er sich bei Kopfbewegungen nicht verändert. Zugleich entscheidend für die Sattellage." } },
  { id: "shoulder", n: 9, r: "body", x: 452, y: 232, latin: "Scapula",
    en: { name: "Shoulder", role: "Sloping flat shoulder blade (scapula) linking the foreleg to the ribcage via muscle—horses have no collarbone.", note: "A long, well-sloped shoulder (roughly 45°) allows a longer, freer stride and absorbs shock cleanly when landing from a jump." },
    de: { name: "Schulter", role: "Schräg gelagertes Schulterblatt, das rein muskulär am Rumpf hängt (Pferde haben kein Schlüsselbein).", note: "Eine lange, schräge Schulter ermöglicht raumgreifende Bewegungen und federt Stöße beim Landen weich ab." } },
  { id: "point-of-shoulder", n: 10, r: "body", x: 505, y: 294, latin: "Articulatio humeri",
    en: { name: "Point of shoulder", role: "Forward bony prominence formed by the shoulder joint where scapula meets humerus.", note: "Front endpoint for measuring horse body length in the Carroll & Huntington weight-estimation formula and for fitting horse rugs." },
    de: { name: "Buggelenk", role: "Vordere, spürbare Gelenkspitze zwischen Schulterblatt und Oberarmbein.", note: "Vorderer Messpunkt für die Körperlänge bei der Gewichtsschätzung und für die Passform von Pferdedecken." } },
  { id: "chest", n: 11, r: "body", x: 492, y: 338, latin: "Pectus",
    en: { name: "Chest (Breast)", role: "Muscular front of the horse between the two forelegs.", note: "Wide and heavily muscled in draught horses and stock horses like the Quarter Horse; narrower and deeper in Thoroughbreds and Arabians." },
    de: { name: "Brust", role: "Kräftig bemuskelte Vorderseite des Rumpfes zwischen den Vorderbeinen.", note: "Breit und mächtig bei Kaltblütern und Quarter Horses, schmaler und tief bei Vollblütern und Arabern." } },
  { id: "back", n: 12, r: "body", x: 305, y: 158, latin: "Dorsum",
    en: { name: "Back", role: "Span of thoracic vertebrae from the base of the withers to the last rib.", note: "The weight-bearing bridge where the saddle rests. Supported by the back muscles (longissimus) and abdominal core rather than passive bone alone." },
    de: { name: "Rücken", role: "Bereich der Brustwirbelsäule vom Ende des Widerrists bis zur letzten Rippe.", note: "Die tragende Brücke für den Sattel. Ein starker Rücken entsteht erst im Zusammenspiel aus Rücken- und Bauchmuskulatur." } },
  { id: "loin", n: 13, r: "body", x: 225, y: 145, latin: "Lumbi (Coupling)",
    en: { name: "Loin (Coupling)", role: "Short, strong lumbar region connecting the back to the hindquarters.", note: "Has no supporting ribs underneath, so a short, broad, well-muscled loin transmits pushing power from the hind legs efficiently. Many Arabians have 5 lumbar vertebrae instead of 6." },
    de: { name: "Lende (Nierenpartie)", role: "Kurze, kräftige Lendenwirbelzone zwischen Rücken und Kruppe.", note: "Liegt ohne Rippenstütze frei und überträgt den Schub aus der Hinterhand nach vorn. Viele Araber besitzen 5 statt 6 Lendenwirbel." } },
  { id: "barrel", n: 14, r: "body", x: 312, y: 268, latin: "Thorax",
    en: { name: "Barrel (Ribcage)", role: "Rounded trunk formed by 18 pairs of ribs enclosing the heart, lungs and digestive tract.", note: "Well-sprung ribs give ample room for lung expansion and help a rider's legs drape comfortably around the horse." },
    de: { name: "Rumpf (Rippenbogen)", role: "Gerundeter Brustkorb aus 18 Rippenpaaren zum Schutz von Herz, Lunge und Organen.", note: "Gut gewölbte Rippen bieten viel Platz für die Lunge und geben dem Reiterbein ruhigen Halt." } },
  { id: "heart-girth", n: 15, r: "body", x: 366, y: 336, latin: "Circumferentia thoracis",
    en: { name: "Heart girth", role: "Deepest circumference of the chest immediately behind the elbow and over the base of the withers.", note: "Where the saddle girth sits—and the primary measurement used with a weight tape or the heart-girth weight formula." },
    de: { name: "Gurtlage (Brustumfang)", role: "Umfang des Brustkorbs direkt hinter dem Ellbogen über die Widerristbasis.", note: "Lage des Sattelgurts und zugleich das wichtigste Maß für Gewichtsbänder und die Gewichtsformel." } },
  { id: "flank", n: 16, r: "body", x: 205, y: 296, latin: "Fossa paralumbalis",
    en: { name: "Flank", role: "Sensitive, unribbed area between the last rib and the front of the hind leg.", note: "Useful for checking respiratory rate at rest (normal adult horse: 8–16 breaths per minute) and hydration/gut fill." },
    de: { name: "Flanke", role: "Weicher, rippenfreier Bereich zwischen letzter Rippe und Hinterbein.", note: "Hier lässt sich die Atemfrequenz in Ruhe ablesen (normal beim ausgewachsenen Pferd: 8–16 Atemzüge pro Minute)." } },
  { id: "elbow", n: 17, r: "body", x: 414, y: 356, latin: "Olecranon",
    en: { name: "Elbow", role: "Bony joint at the back of the upper foreleg directly beside the girth area.", note: "Checking elbow clearance ensures the saddle girth sits a hand's width behind the elbow without causing girth galls." },
    de: { name: "Ellbogen", role: "Knöcherner Gelenkhöcker hinten am oberen Vorderbein neben der Gurtlage.", note: "Der Sattelgurt sollte etwa eine Handbreit hinter dem Ellbogen liegen, um Scheuerstellen zu vermeiden." } },

  // Hindquarters (7)
  { id: "croup", n: 18, r: "hind", x: 142, y: 136, latin: "Regio glutea / Sacrum",
    en: { name: "Croup", role: "Top line of the hindquarters from the loin to the base of the tail.", note: "The engine room of the horse: powerful gluteal muscles here drive sprinting, jumping and pulling. Level in Arabians, gently sloped in warmbloods and draught breeds." },
    de: { name: "Kruppe", role: "Oberlinie der Hinterhand von der Lende bis zum Schweifansatz.", note: "Der Motor des Pferdes: Die mächtige Kruppenmuskulatur liefert die Schubkraft für Galopp, Sprung und Zugleistung." } },
  { id: "point-of-hip", n: 19, r: "hind", x: 185, y: 178, latin: "Tuber coxae",
    en: { name: "Point of hip", role: "Prominent forward corner of the pelvis felt beneath the skin ahead of the croup.", note: "Used alongside the point of buttock to evaluate pelvic length and slope in conformation assessment." },
    de: { name: "Hüfthöcker", role: "Deutlich sicht- und tastbare vordere Ecke des Beckens vor der Kruppe.", note: "Dient gemeinsam mit dem Sitzbeinhöcker zur Beurteilung von Kruppenlänge und -neigung." } },
  { id: "dock", n: 20, r: "hind", x: 48, y: 172, latin: "Radix caudae",
    en: { name: "Dock", role: "Solid, muscular upper base of the tail containing the coccygeal vertebrae.", note: "Tail set varies markedly by breed—carried high like a flag in Arabians and Saddlebreds, set lower in heavy draught breeds." },
    de: { name: "Schweifrübe", role: "Fester, muskulöser Ansatz des Schweifs rund um die Schweifwirbel.", note: "Der Schweifansatz ist rassetypisch: hoch getragen bei Arabern, tiefer angesetzt bei vielen Kaltblütern." } },
  { id: "point-of-buttock", n: 21, r: "hind", x: 38, y: 250, latin: "Tuber ischii",
    en: { name: "Point of buttock", role: "Rearmost bony prominence of the hindquarters below the tail.", note: "Rear endpoint for measuring body length (point of shoulder to point of buttock) in equine weight estimation." },
    de: { name: "Sitzbeinhöcker", role: "Hinterster knöcherner Punkt der Hinterhand unterhalb der Schweifrübe.", note: "Hinterer Messpunkt für die Körperlänge (Buggelenk bis Sitzbeinhöcker) bei der Gewichtsformel." } },
  { id: "stifle", n: 22, r: "hind", x: 140, y: 314, latin: "Articulatio genus",
    en: { name: "Stifle", role: "True anatomical knee joint of the hind leg, complete with a kneecap (patella).", note: "Features the unique equine 'stay apparatus' locking mechanism that lets horses doze while standing without tiring their leg muscles." },
    de: { name: "Kniegelenk (Hinterhand)", role: "Das eigentliche anatomische Knie des Pferdes inklusive Kniescheibe (Patella).", note: "Besitzt eine einzigartige Spannsägen-Verriegelung, mit der Pferde entspannt im Stehen dösen können." } },
  { id: "gaskin", n: 23, r: "hind", x: 108, y: 378, latin: "Crus",
    en: { name: "Gaskin (Second thigh)", role: "Muscular region of the hind leg between the stifle and the hock.", note: "Anatomically matches the human calf/lower leg. Long, well-muscled gaskins indicate strong propulsion." },
    de: { name: "Unterschenkel (Hose)", role: "Bemuskelter Abschnitt des Hinterbeins zwischen Kniegelenk und Sprunggelenk.", note: "Entspricht anatomisch dem menschlichen Unterschenkel und liefert entscheidende Schubkraft." } },
  { id: "hock", n: 24, r: "hind", x: 60, y: 444, latin: "Tarsus",
    en: { name: "Hock", role: "Large, complex angled joint midway down the hind leg—equivalent to the human ankle and heel.", note: "Absorbs tremendous propulsion forces during jumping, sliding stops and dressage collection. Clean, well-defined hocks are prized in every discipline." },
    de: { name: "Sprunggelenk", role: "Großes, gewinkeltes Gelenk hinten am Hinterbein – entspricht dem menschlichen Knöchel samt Ferse.", note: "Trägt gewaltige Kräfte beim Absprung, Stopp und in der Versammlung. Trockene, klar ausgeprägte Sprunggelenke sind ein zentrales Qualitätsmerkmal." } },

  // Lower legs & hoof (8)
  { id: "forearm", n: 25, r: "legs", x: 454, y: 386, latin: "Antebrachium",
    en: { name: "Forearm", role: "Muscular upper segment of the foreleg between the elbow and the knee.", note: "Houses the muscles whose long tendons reach all the way down into the hoof—below the knee and hock, a horse's legs have virtually no muscle." },
    de: { name: "Vorarm", role: "Kräftig bemuskelter Abschnitt des Vorderbeins zwischen Ellbogen und Vorderfußwurzelgelenk.", note: "Enthält die Muskeln, deren lange Sehnen bis in den Huf ziehen – unterhalb von Knie und Sprunggelenk liegen fast nur noch Knochen, Bänder und Sehnen." } },
  { id: "knee", n: 26, r: "legs", x: 442, y: 462, latin: "Carpus",
    en: { name: "Knee (Carpus)", role: "Hinge joint midway down the foreleg—anatomically equivalent to the human wrist.", note: "Made up of two rows of small carpal bones that absorb concussive impact when the horse trots or lands." },
    de: { name: "Vorderfußwurzelgelenk (Karpalgelenk)", role: "Gelenk in der Mitte des Vorderbeins – entspricht anatomisch dem menschlichen Handgelenk.", note: "Besteht aus zwei Reihen kleiner Knochen, die Stöße beim Auffußen abfedern (umgangssprachlich oft ‚Vorderknie‘ genannt)." } },
  { id: "chestnut", n: 27, r: "legs", x: 396, y: 434, latin: "Torus carpeus",
    en: { name: "Chestnut", role: "Small, rough keratin growth on the inner side of the forearm above the knee (and below the hock on hind legs).", note: "A harmless evolutionary vestige of an ancestral toe pad—unique in shape on every horse, almost like a fingerprint. Some Icelandic horses and donkeys lack hind chestnuts." },
    de: { name: "Kastanie", role: "Hornige Hautverdickung an der Innenseite des Vorarms über dem Karpalgelenk (sowie innen unterhalb des Sprunggelenks).", note: "Ein harmloses evolutionäres Überbleibsel früherer Zehenballen – bei jedem Pferd so individuell geformt wie ein Fingerabdruck." } },
  { id: "cannon", n: 28, r: "legs", x: 440, y: 514, latin: "Metacarpus III / Metatarsus III",
    en: { name: "Cannon bone", role: "Strong vertical shin bone between knee/hock and fetlock, flanked by two thin splint bones.", note: "Actually equivalent to the single middle palm/foot bone in humans. Heavy draught breeds and cobs have wide, flat 'bone' circumference here." },
    de: { name: "Röhrbein", role: "Kräftiger, gerader Knochen zwischen Karpal-/Sprunggelenk und Fesselkopf, flankiert von zwei Griffelbeinen.", note: "Entspricht dem mittleren Mittelhand- bzw. Mittelfußknochen beim Menschen. Der Röhrbeinumfang ist ein wichtiges Zuchtmaß für Knochenstärke." } },
  { id: "fetlock", n: 29, r: "legs", x: 434, y: 564, latin: "Articulatio metacarpophalangea",
    en: { name: "Fetlock", role: "Flexible, spring-loaded joint at the bottom of the cannon bone—anatomically the middle knuckle.", note: "Sinks toward the ground under load at the gallop and rebounds like a spring, storing and returning elastic energy. Named for the 'foot-lock' of hair behind it." },
    de: { name: "Fesselkopf (Fesselgelenk)", role: "Federndes Gelenk am unteren Ende des Röhrbeins – entspricht anatomisch dem mittleren Fingerknöchel.", note: "Senkt sich im Galopp federnd ab, speichert elastische Energie und schützt das Bein vor harten Stößen." } },
  { id: "pastern", n: 30, r: "legs", x: 447, y: 590, latin: "Phalanx proximalis & media",
    en: { name: "Pastern", role: "Sloping section between the fetlock and the coronet, formed by the long and short pastern bones.", note: "Ideally matches the slope of the shoulder (around 45°–55°), acting as a shock absorber for every stride." },
    de: { name: "Fessel", role: "Schräger Abschnitt zwischen Fesselkopf und Kronrand (Fessel- und Kronbein).", note: "Sollte im Winkel idealerweise der Schulterneigung entsprechen (ca. 45°–55°) und wirkt als wichtiger Stoßdämpfer." } },
  { id: "coronet", n: 31, r: "legs", x: 400, y: 602, latin: "Corona ungulae",
    en: { name: "Coronet (Coronary band)", role: "Thick vascular growth ring right where skin and hair meet the top of the hoof wall.", note: "Produces the entire outer hoof wall, which grows downward roughly 6–10 mm per month—taking 9 to 12 months to replace completely." },
    de: { name: "Kronrand (Kronsaum)", role: "Gut durchbluteter Wachstumsring genau am Übergang von Haut und Haar zur Hufwand.", note: "Bildet das gesamte Wandhorn des Hufs (Wachstum ca. 6–10 mm pro Monat; ein kompletter Huf erneuert sich in 9–12 Monaten)." } },
  { id: "hoof", n: 32, r: "legs", x: 464, y: 620, latin: "Ungula",
    en: { name: "Hoof", role: "Tough keratin capsule enclosing the single third toe (coffin bone) and shock-absorbing internal tissues.", note: "Evolutionarily the horse's single enlarged fingernail. Acts as an auxiliary blood pump with every step ('no foot, no horse')." },
    de: { name: "Huf", role: "Widerstandsfähige Hornkapsel rund um die einzige Zehe (Hufbein) und das empfindliche Innenleben.", note: "Entspricht evolutionär dem vergrößerten Nagel des Mittelfingers und wirkt bei jedem Schritt als Blutpumpe (Hufmechanismus)." } },
];

const HOOF_PARTS = [
  { id: "short-pastern", n: 1, x: 204, y: 68,
    en: { name: "Short pastern bone (P2)", text: "Sits partly inside the top of the hoof capsule, forming the coffin joint with the coffin bone below." },
    de: { name: "Kronbein (Phalanx media)", text: "Liegt teilweise bereits in der Hufkapsel und bildet mit dem Hufbein das Hufgelenk." } },
  { id: "coffin-bone", n: 2, x: 274, y: 156,
    en: { name: "Coffin bone / Pedal bone (P3)", text: "Crescent-shaped bone suspended inside the hoof wall by interlocking laminae—bears the horse's entire weight on that limb." },
    de: { name: "Hufbein (Phalanx distalis)", text: "Halbmondförmiger Knochen, der über die Huflederhaut in der Hornkapsel aufgehängt ist und das Gewicht der Gliedmaße trägt." } },
  { id: "navicular", n: 3, x: 186, y: 146,
    en: { name: "Navicular bone", text: "Small boat-shaped sesamoid bone behind the coffin joint that acts as a smooth pulley for the deep digital flexor tendon." },
    de: { name: "Strahlbein", text: "Kleines Sesambein hinter dem Hufgelenk, das als Gleitrolle (Umlenkrolle) für die tiefe Beugesehne dient." } },
  { id: "ddft", n: 4, x: 150, y: 102,
    en: { name: "Deep digital flexor tendon (DDFT)", text: "Runs down the back of the cannon and pastern, glides over the navicular bone, and attaches under the coffin bone to flex the hoof." },
    de: { name: "Tiefe Beugesehne", text: "Zieht hinten am Bein hinab, gleitet über das Strahlbein und setzt unten am Hufbein an." } },
  { id: "digital-cushion", n: 5, x: 142, y: 188,
    en: { name: "Digital cushion", text: "Wedge-shaped fibro-elastic shock-absorbing pad in the heel that compresses on impact and helps pump blood back up the leg." },
    de: { name: "Strahlkissen (Hufkissen)", text: "Elastisches Stoßdämpfer-Polster im hinteren Hufbereich, das beim Auffußen komprimiert wird und den Blutrückfluss fördert." } },
  { id: "coronary-band", n: 6, x: 276, y: 74,
    en: { name: "Coronary band", text: "Ring of specialized tissue at the top of the hoof that continuously grows the hard outer hoof wall downward." },
    de: { name: "Kronlederhaut (Kronsaum)", text: "Wachstumszone am oberen Hufrand, aus der die harte äußere Hufwand kontinuierlich nach unten wächst." } },
  { id: "hoof-wall", n: 7, x: 344, y: 154,
    en: { name: "Hoof wall", text: "Insensitive, tough keratin outer shell (like a thick fingernail) that supports weight and protects inner structures." },
    de: { name: "Hufwand (Hornwand)", text: "Unempfindliche, extrem belastbare äußere Keratinschicht, die das Gewicht trägt und das Innere schützt." } },
  { id: "laminae", n: 8, x: 314, y: 152,
    en: { name: "Laminae", text: "Velcro-like interlocking sensitive and insensitive leaf-like tissues suspending the coffin bone tightly to the hoof wall." },
    de: { name: "Huflederhaut (Blättchenschicht)", text: "Fein verzahnte Verbindung nach dem Klettverschluss-Prinzip, die das Hufbein fest an der Hufwand aufhängt." } },
  { id: "sole", n: 9, x: 282, y: 232,
    en: { name: "Sole", text: "Slightly concave bottom plate of keratin protecting the underside of the coffin bone from stones and bruising." },
    de: { name: "Hufsohle", text: "Leicht gewölbte Hornplatte an der Unterseite, die das Hufbein vor Steinen und Druck schützt." } },
  { id: "frog", n: 10, x: 146, y: 236,
    en: { name: "Frog", text: "V-shaped rubbery pad on the underside of the heel providing traction, shock absorption and blood circulation." },
    de: { name: "Strahl", text: "V-förmiges, elastisches Polster an der Hufunterseite für Trittsicherheit, Stoßdämpfung und Hufmechanismus." } },
];

function renderHoofSvg(lang = "en") {
  const de = lang === "de";
  return `<svg id="hoof-svg" class="hoof-svg" viewBox="0 0 440 280" role="img" aria-label="${de ? "Querschnitt eines Pferdehufs mit anatomischen Strukturen" : "Cross-section diagram of a horse hoof showing internal bones, tendons and horn structures"}">
    <!-- Ground line -->
    <line x1="25" y1="252" x2="415" y2="252" stroke="currentColor" stroke-width="1.5" opacity="0.35"/>
    <!-- Outer skin/hair of pastern -->
    <path d="M126 16 L246 16 L282 72 Q268 78 258 84 L126 170 Z" fill="#8d5536" opacity="0.28"/>
    <!-- Hoof capsule outer silhouette -->
    <path d="M114 166 Q102 184 96 226 Q116 248 188 248 L368 248 Q386 248 380 226 L300 76 Q282 68 262 76 L114 166 Z" fill="#efe6d8" stroke="#2c1910" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- Outer hoof wall (dorsal wall) -->
    <path d="M294 74 L378 232 Q382 246 364 248 L342 248 L272 88 Z" fill="#7c6c5d" stroke="#2c1910" stroke-width="1.6"/>
    <!-- Laminae layer (velcro red-coral strip between wall & P3) -->
    <path d="M272 88 L342 244 L328 244 L262 94 Z" fill="#c96045" opacity="0.82"/>
    <!-- Sole -->
    <path d="M214 234 Q276 224 342 244 L342 248 L212 248 Z" fill="#b39b7e" stroke="#2c1910" stroke-width="1.2"/>
    <!-- Frog -->
    <path d="M98 228 Q148 214 214 234 L212 248 L108 248 Q98 244 98 228 Z" fill="#5b4d42" stroke="#2c1910" stroke-width="1.4"/>
    <!-- Digital cushion -->
    <path d="M116 172 Q158 164 198 188 L210 228 Q154 212 104 224 Z" fill="#e6be9a" stroke="#9b7352" stroke-width="1.2"/>
    <!-- Deep digital flexor tendon (DDFT) -->
    <path d="M142 18 L168 18 L184 146 Q188 172 224 188 L254 198 L248 208 L212 198 Q170 180 166 146 L142 18 Z" fill="#d9c6a3" stroke="#7d6a4c" stroke-width="1.5"/>
    <!-- Short pastern bone (P2) -->
    <path d="M174 18 L234 18 L236 96 Q216 112 186 102 L174 18 Z" fill="#fcfaf5" stroke="#473c33" stroke-width="2"/>
    <!-- Navicular bone -->
    <ellipse cx="186" cy="146" rx="15" ry="9" transform="rotate(-24 186 146)" fill="#fcfaf5" stroke="#473c33" stroke-width="1.8"/>
    <!-- Coffin bone (P3) -->
    <path d="M210 108 Q242 98 266 118 L322 212 Q314 224 276 218 L210 186 Q198 168 204 128 Z" fill="#fcfaf5" stroke="#473c33" stroke-width="2" stroke-linejoin="round"/>
    <!-- Coronary band highlight -->
    <ellipse cx="278" cy="76" rx="14" ry="8" transform="rotate(24 278 76)" fill="#d67d54" stroke="#2c1910" stroke-width="1.3"/>
    <!-- Interactive numbered pins -->
    ${HOOF_PARTS.map((p) => `<g class="hoof-pin" data-hoof-id="${p.id}" tabindex="0" role="button" aria-label="${p.n}. ${p[lang].name}">
      <circle cx="${p.x}" cy="${p.y}" r="11" fill="#0b1c32" stroke="#fffbf3" stroke-width="2"/>
      <text x="${p.x}" y="${p.y + 3.8}" text-anchor="middle" fill="#fffbf3" font-size="10.5" font-weight="700">${p.n}</text>
    </g>`).join("")}
  </svg>`;
}

module.exports = { ANATOMY_REGIONS, ANATOMY_POINTS, HOOF_PARTS, renderHoofSvg };
