/*
 * Equine Body Language, Behaviour & Pain Grimace Scale Lab
 * for /behaviour/ & /de/pferdeverhalten/.
 *
 * Primary peer-reviewed & scientific references:
 * - Dalla Costa, E. et al. (2014) — Development of the Horse Grimace Scale (HGS) as a
 *   Pain Assessment Tool in Horses Undergoing Routine Castration, PLoS ONE 9(3):e92281
 *   (DOI: 10.1371/journal.pone.0092281)
 * - Dyson, S. et al. (2018) — Development of an ethogram for a pain scoring system in
 *   ridden horses, Journal of Veterinary Behavior 23:47-57
 *   (DOI: 10.1016/j.jveb.2017.10.008)
 * - Wathan, J. et al. (2015) — EquiFACS: The Equine Facial Action Coding System,
 *   PLoS ONE 10(8):e0131738 (DOI: 10.1371/journal.pone.0131738)
 * - International Society for Equitation Science (ISES) — First Principles of Horse Training
 */

const MOOD_ZONES = [
  { id: "calm",    color: "#15803d", en: "Relaxed & Friendly", de: "Entspannt & Freundlich" },
  { id: "alert",   color: "#2f6db5", en: "Alert & Curious",    de: "Aufmerksam & Neugierig" },
  { id: "stress",  color: "#b25a18", en: "Anxious / Stress",   de: "Angespannt / Stress" },
  { id: "warning", color: "#b91c1c", en: "Warning / Threat / Pain", de: "Warnung / Drohung / Schmerz" },
];

// 5 Illustrated Ear Positions (rendered as crisp custom SVG head-profile diagrams)
const EAR_SIGNALS = [
  {
    id: "pricked", mood: "alert", earAngle: 18, earShape: "up",
    en: { name: "Pricked forward", summary: "Focused & alert", detail: "Both ears point sharply ahead toward whatever caught the horse's attention. Normal when curious or greeting—if combined with a high rigid neck, flared nostrils and snorting, the horse may be preparing to spook." },
    de: { name: "Gespitzte Ohren nach vorn", summary: "Aufmerksam & fokussiert", detail: "Beide Ohren zeigen klar nach vorn auf einen interessanten Reiz. Freundlich und neugierig – in Kombination mit steif hochgerissenem Hals, geblähten Nüstern und Schnauben jedoch ein mögliches Vorzeichen zum Erschrecken." },
  },
  {
    id: "relaxed", mood: "calm", earAngle: -20, earShape: "soft",
    en: { name: "Soft & slightly out to the sides", summary: "Relaxed or dozing", detail: "Ears hang loosely outward ('airplane ears') with a soft eye, lowered neck, relaxed lower lip and often one hind hoof resting on its toe. A classic sign of comfort and calm." },
    de: { name: "Locker zur Seite gekippt", summary: "Entspannt oder dösend", detail: "Die Ohren fallen weich seitlich ab, das Auge blinzelt ruhig, die Unterlippe hängt locker und oft wird ein Hinterbein entlastet. Klassisches Zeichen von Wohlbefinden." },
  },
  {
    id: "swivelling", mood: "calm", earAngle: 18, earShape: "split",
    en: { name: "Swivelling (one forward, one back)", summary: "Listening & tuned in", detail: "Horses can rotate each ear roughly 180° independently. Under saddle, one ear flicking back toward the rider while the other scans ahead shows calm, attentive listening." },
    de: { name: "Wechselndes Ohrenspiel", summary: "Aufmerksam zuhörend", detail: "Pferde können jedes Ohr unabhängig um rund 180° drehen. Zeigt beim Reiten ein Ohr zum Reiter und das andere nach vorn, lauscht das Pferd entspannt und konzentriert." },
  },
  {
    id: "back", mood: "stress", earAngle: -46, earShape: "back",
    en: { name: "Turned back (not flat)", summary: "Uncertain, listening behind or mild irritation", detail: "Ears angled backward but not pressed flat against the skull mean the horse is monitoring something behind it, feeling crowded, or beginning to feel annoyed. Give space and check context." },
    de: { name: "Nach hinten gedreht (nicht flach)", summary: "Unsicher, nach hinten horchend oder gereizt", detail: "Nach hinten gerichtete, aber nicht flach angelegte Ohren bedeuten Aufmerksamkeit nach hinten, leichte Unsicherheit oder beginnenden Unmut – Kontext und Umgebung beachten." },
  },
  {
    id: "pinned", mood: "warning", earAngle: -82, earShape: "flat",
    en: { name: "Pinned flat against the neck", summary: "Serious warning — bite, kick or acute pain", detail: "Ears flattened tightly back into the mane line alongside a wrinkled muzzle, bared teeth or raised hind leg mean 'Back off immediately!'. Also seen during girth pain, ulcers or acute colic." },
    de: { name: "Flach im Genick angelegt", summary: "Ernstes Warnsignal – Beißen, Treten oder Schmerz", detail: "Eng an den Hals gelegte Ohren mit gerümpfter Oberlippe, gefletschten Zähnen oder gehobenem Hinterbein bedeuten akute Drohung (Abstand halten!) – oft auch bei Sattelgurt- oder Magenschmerzen." },
  },
];

// Full-body, tail, facial & vocal signals (12 essential cues)
const BODY_SIGNALS = [
  { id: "lick-chew", part: "Mouth", partDe: "Maul", mood: "calm",
    en: { name: "Licking & chewing + lowering head", meaning: "Stress release / parasympathetic shift", detail: "After a tense moment or new training exercise, dropping the head, blowing out through the nostrils and licking/chewing signals the nervous system shifting back toward calm." },
    de: { name: "Abkauen, Lecken & Kopfsenken", meaning: "Spannungsabbau & Entspannung", detail: "Nach einer spannenden Situation oder neuen Übung signalisieren Kopfsenken, ruhiges Abschnauben und Kauen das Umschalten des Nervensystems zurück in Entspannung." } },
  { id: "resting-hind", part: "Posture", partDe: "Haltung", mood: "calm",
    en: { name: "Cocked hind hoof (resting one hind leg)", meaning: "Relaxed rest — NOT an imminent kick", detail: "Horses sleep standing up using their hind-leg stay apparatus, shifting weight onto one hind leg while resting the opposite toe. Contrast with a tense, lifted hoof + pinned ears." },
    de: { name: "Entlastetes Hinterbein (Schildern)", meaning: "Ruhiges Dösen – kein Drohen", detail: "Pferde ruhen im Stehen dank Spannsägen-Mechanismus und stellen dabei ein Hinterbein locker auf die Zehe. Völlig harmlos im Gegensatz zu angespannt gehobenem Huf mit angelegten Ohren." } },
  { id: "nicker-snort", part: "Voice", partDe: "Lautäußerung", mood: "calm",
    en: { name: "Soft nicker & relaxed snort", meaning: "Friendly greeting & contentment", detail: "A low rumbling nicker greets familiar people, foals or feeding time. Research (Stomp et al., 2018) found relaxed rhythmic snorts correlate strongly with positive emotional states." },
    de: { name: "Leises Brummeln & entspanntes Schnauben", meaning: "Freundliche Begrüßung & Wohlbefinden", detail: "Tiefes Brummeln begrüßt Bezugspersonen, Fohlen oder Futter. Studien (Stomp et al., 2018) zeigen zudem, dass ruhiges rhythmisches Schnauben eng mit positiven Emotionen verknüpft ist." } },
  { id: "flehmen", part: "Face", partDe: "Gesicht", mood: "alert",
    en: { name: "Flehmen response (curled upper lip)", meaning: "Analysing an unusual scent or pheromone", detail: "Raising the head and curling back the upper lip draws scent molecules into the vomeronasal organ. Common around new foods, medicines or stallions smelling mares—not anger or smiling." },
    de: { name: "Flehmen (hochgerollte Oberlippe)", meaning: "Intensive Geruchsanalyse", detail: "Durch Anheben des Kopfes und Hochrollen der Oberlippe leitet das Pferd Duftstoffe ins Jacobsonsche Organ – typisch bei unbekannten Gerüchen oder Rossigkeit, kein Lachen und keine Aggression." } },
  { id: "high-tail", part: "Tail", partDe: "Schweif", mood: "alert",
    en: { name: "High-flagged tail & high neck", meaning: "High arousal, excitement or flight readiness", detail: "A horse carrying its tail aloft like a banner with wide eyes and elastic trot is energised and on high alert—common when meeting new herd mates or spotting something startling." },
    de: { name: "Hoch getragener Schweif & aufgerichteter Hals", meaning: "Hohe Erregung oder Fluchtbereitschaft", detail: "Ein fahnenartig hoch getragener Schweif mit großen Augen und federndem Trab zeigt starke Erregung und Wachsamkeit – etwa bei neuen Weidepartnern oder Schreckreizen." } },
  { id: "whinny-blow", part: "Voice", partDe: "Lautäußerung", mood: "alert",
    en: { name: "Whinny (neigh) & sharp alarm blow", meaning: "Long-distance contact call or danger alert", detail: "A loud whinny locates separated herd mates; a sharp, forceful 'blow' through rigid nostrils warns the herd of a perceived threat." },
    de: { name: "Wiehern & scharfes Warn-Prusten", meaning: "Kontaktruf zur Herde oder Gefahrensignal", detail: "Lautes Wiehern sucht Kontakt zu getrennten Artgenossen; ein kurzes, kräftiges Prusten durch gespannte Nüstern warnt die Herde vor möglicher Gefahr." } },
  { id: "clamped-tail", part: "Tail", partDe: "Schweif", mood: "stress",
    en: { name: "Tail clamped tightly between hindquarters", meaning: "Fear, cold, submission or acute discomfort", detail: "Tucking the tail tightly against the buttocks signals anxiety, submissive retreat, sudden fright, or back/pelvic pain—especially if accompanied by a hollow tense back." },
    de: { name: "Fest eingeklemmter Schweif", meaning: "Angst, Kälte, Unterwerfung oder Rückenschmerz", detail: "Ein eng zwischen den Hinterschenkeln eingeklemmter Schweif warnt vor starker Angst, Frieren oder akuten Rücken- bzw. Beckenschmerzen." } },
  { id: "worry-wrinkle", part: "Face", partDe: "Gesicht", mood: "stress",
    en: { name: "Triangular 'worry wrinkle' above the eye", meaning: "Anxiety, confusion or physical tension", detail: "Contraction of the levator anguli oculi medialis muscle creates a sharp angled peak over the upper eyelid—a validated EquiFACS & Horse Grimace Scale stress/pain indicator." },
    de: { name: "Dreieckige ‚Sorgenfalte‘ über dem Auge", meaning: "Stress, Überforderung oder Schmerz", detail: "Ein spitz nach oben gezogenes Oberlid bildet eine markante dreieckige Falte über dem Auge – ein wissenschaftlich belegter EquiFACS- und HGS-Indikator für Stress oder Schmerz." } },
  { id: "pawing-pacing", part: "Posture", partDe: "Haltung", mood: "stress",
    en: { name: "Repetitive pawing, weaving or box-walking", meaning: "Frustration, isolation stress or colic", detail: "Impatient pawing at feed time is mild frustration; repetitive weaving/cribbing signals unmet welfare needs (lack of turnout/forage); frantic pawing + flank-watching is a colic red flag." },
    de: { name: "Anhaltendes Scharren, Weben oder Boxenlaufen", meaning: "Frustration, Haltungsstress oder Kolik", detail: "Kurzes Scharren vor dem Füttern zeigt Ungeduld; stereotype Verhaltensweisen (Weben, Koppen) deuten auf Haltungsmängel hin; hektisches Scharren + Blick zum Bauch ist ein Kolik-Notfallzeichen." } },
  { id: "swishing-tail", part: "Tail", partDe: "Schweif", mood: "warning",
    en: { name: "Vigorous tail-swishing (without flies)", meaning: "Irritation, rider conflict or ridden pain", detail: "Sharp, repeated tail-lashing during grooming, girthing or riding (when insects aren't present) is a core Ridden Horse Pain Ethogram marker of saddle fit, bit or musculoskeletal discomfort." },
    de: { name: "Heftiges Schweifschlagen (ohne Insekten)", meaning: "Unmut, Konflikt oder Schmerz beim Reiten", detail: "Wiederholtes, peitschendes Schweifschlagen beim Satteln oder Reiten ohne Fliegen gilt im Ridden Horse Pain Ethogram (Dyson) als zentrales Zeichen für Sattel-, Gebiss- oder Bewegungsschmerz." } },
  { id: "squeal-strike", part: "Voice", partDe: "Lautäußerung", mood: "warning",
    en: { name: "High-pitched squeal + front-leg strike", meaning: "Defensive personal-space threat", detail: "Common when unfamiliar horses meet nose-to-nose—a sharp squeal can be followed instantaneously by a lightning-fast front-hoof strike. Never allow strange horses to greet nose-to-nose in hand." },
    de: { name: "Schrilles Quietschen + Ausschlagen vorn", meaning: "Abwehr bei Unterschreitung der Individualdistanz", detail: "Typisch beim Nase-an-Nase-Kontakt fremder Pferde – auf ein scharfes Quietschen folgt blitzschnell ein Schlag mit dem Vorderhuf. Fremde Pferde an der Hand niemals direkt zusammenlassen." } },
  { id: "hind-turn", part: "Posture", partDe: "Haltung", mood: "warning",
    en: { name: "Swinging hindquarters toward you + pinned ears", meaning: "Imminent kick threat — step clear immediately", detail: "Turning the rump toward a person or another horse with flattened ears and tense croup muscles is an unmistakable warning before a double-barrel kick. Move safely to the shoulder line." },
    de: { name: "Zudrehen der Hinterhand + angelegte Ohren", meaning: "Akute Trittgefahr – sofort Abstand gewinnen", detail: "Dreht ein Pferd mit flach angelegten Ohren und angespannter Kruppe die Hinterhand zu, droht unmittelbar ein Ausschlagen. Ruhig und zügig seitlich aus dem Gefahrenbereich weichen." } },
];

// Horse Grimace Scale (Dalla Costa et al., 2014, PLoS ONE) — 6 validated Facial Action Units
const HGS_UNITS = [
  {
    id: "ears",
    en: { name: "1. Stiffly backwards ears", s0: "Ears relaxed or forward/swivelling freely", s1: "Ears slightly held back or stiffened", s2: "Ears pulled stiffly backwards with widened gap between tips" },
    de: { name: "1. Steif nach hinten gelegte Ohren", s0: "Ohren entspannt, beweglich oder nach vorn", s1: "Ohren leicht nach hinten gedreht / angespannt", s2: "Ohren steif nach hinten gezogen, vergrößerter Abstand" },
  },
  {
    id: "orbital",
    en: { name: "2. Orbital tightening", s0: "Eye open, soft and bright", s1: "Eyelids partially narrowed or squinting", s2: "Eyelids tightly squeezed shut or clearly compressed" },
    de: { name: "2. Zusammenkneifen der Augenlider", s0: "Auge offen, weich und klar", s1: "Augenlider leicht verengt / zusammengekniffen", s2: "Auge deutlich zusammengepresst oder fast geschlossen" },
  },
  {
    id: "eye-tension",
    en: { name: "3. Tension above the eye area", s0: "Smooth, rounded contour over upper eyelid", s1: "Mild angular crease appearing above eye", s2: "Sharp triangular 'worry peak' exposing underlying bone ridge" },
    de: { name: "3. Spannung über dem Auge", s0: "Glatte, weiche Kontur über dem Oberlid", s1: "Leichte eckige Falte über dem Auge sichtbar", s2: "Deutlich spitze ‚Sorgenfalte‘, knöcherner Augenbogen tritt hervor" },
  },
  {
    id: "chewing",
    en: { name: "4. Prominent strained chewing muscles", s0: "Relaxed cheek (masseter) contour", s1: "Moderate firmness along the cheek muscle", s2: "Clearly bulging, sharply defined tense masseter muscle" },
    de: { name: "4. Angespannte Kaumuskulatur", s0: "Entspannte, weiche Ganaschen- und Wangenlinie", s1: "Mäßige Anspannung der Wangenmuskulatur", s2: "Stark hervortretender, hart angespannter Kaumuskel" },
  },
  {
    id: "mouth",
    en: { name: "5. Mouth strained & pronounced chin", s0: "Soft, relaxed lips and smooth chin", s1: "Upper lip slightly drawn back; subtle chin firmness", s2: "Lips pressed tight/drawn back with hard, pointed prominent chin" },
    de: { name: "5. Angespanntes Maul & spitzes Kinn", s0: "Weiche, lockere Lippen und glattes Kinn", s1: "Lippen leicht angespannt, Kinn etwas betont", s2: "Fest zusammengepresstes Maul mit hartem, spitzem Kinn" },
  },
  {
    id: "nostrils",
    en: { name: "6. Strained nostrils & flattened profile", s0: "Soft comma-shaped nostrils", s1: "Slight nostril widening/tension at rest", s2: "Nostrils noticeably flared/squared with tense flattened muzzle" },
    de: { name: "6. Angespannte Nüstern & abgeflachtes Profil", s0: "Weiche, entspannte Nüstern", s1: "Nüstern in Ruhe leicht geweitet / kantig", s2: "Deutlich gespannte, eckig geweitete Nüstern und straffes Maul" },
  },
];

// Interactive Safety & Behaviour Quiz (6 practical barn scenarios)
const BEHAVIOUR_QUIZ = [
  {
    qEn: "A horse in the paddock stands quietly with one hind hoof resting on its toe, soft half-closed eyes, and ears drooping loosely to the sides. What is it doing?",
    qDe: "Ein Pferd auf der Koppel stellt ein Hinterbein locker auf die Zehe, hat weiche halbgeschlossene Augen und seitlich gekippte Ohren. Was tut es?",
    optsEn: ["Preparing to kick", "Dozing / resting comfortably", "Showing colic pain"],
    optsDe: ["Es droht auszuschlagen", "Es döst und ruht entspannt (Schildern)", "Es hat akute Kolikschmerzen"],
    ans: 1,
    expEn: "Resting a hind hoof with soft outward-drooping ears is normal standing rest using the hind-leg stay apparatus.",
    expDe: "Das sogenannte Schildern mit weich abfallenden Ohren ist ganz normales, entspanntes Ruhen im Stehen.",
  },
  {
    qEn: "You offer a horse a peppermint; it raises its head high and curls its upper lip straight back exposing its upper teeth. What does this mean?",
    qDe: "Nach einem ungewohnten Geruch hebt das Pferd den Kopf und rollt die Oberlippe weit nach oben. Was bedeutet das?",
    optsEn: ["It is smiling happily", "It is about to bite you", "Flehmen response — analysing an interesting scent"],
    optsDe: ["Es lacht dich an", "Es will gleich zubeißen", "Flehmen – intensive Geruchsanalyse"],
    ans: 2,
    expEn: "The Flehmen response directs scent molecules to the vomeronasal organ; it is neither aggression nor smiling.",
    expDe: "Beim Flehmen leitet das Pferd Duftstoffe ins Jacobsonsche Organ – völlig normal und weder Lachen noch Drohung.",
  },
  {
    qEn: "When you tighten the girth before riding, a horse flattens its ears tightly against its neck, wrinkles its muzzle and snaps toward your arm. What is the safest first thought?",
    qDe: "Beim Nachgurten legt ein Pferd die Ohren flach ins Genick, rümpft die Oberlippe und schnappt Richtung Arm. Woran sollte man zuerst denken?",
    optsEn: ["Check for saddle/girth fit pain or gastric ulcers ('girthiness')", "Ignore it—all horses just dislike work", "Tighten the girth faster to show dominance"],
    optsDe: ["Sattel-/Gurtpassform, Rückenschmerz oder Magengeschwüre prüfen", "Ignorieren – Pferde sind einfach faul", "Schneller und fester gurten, um Dominanz zu zeigen"],
    ans: 0,
    expEn: "Pinned ears and biting during girthing ('girthiness') are strongly linked to pinching tack, back soreness or equine gastric ulcer syndrome (EGUS).",
    expDe: "Sattelzwang mit angelegten Ohren und Schnappen ist ein klassischer Hinweis auf unpassende Ausrüstung, Rückenschmerz oder Magengeschwüre.",
  },
  {
    qEn: "In Sue Dyson's peer-reviewed Ridden Horse Pain Ethogram (24 behaviours), what score threshold strongly indicates musculoskeletal pain rather than 'misbehaviour'?",
    qDe: "Ab welchem Schwellenwert im Ridden Horse Pain Ethogram (Dyson, 24 Verhaltensweisen) gilt ein körperlicher Schmerz beim Reiten als sehr wahrscheinlich?",
    optsEn: ["At least 2 of 24 behaviours", "8 or more of 24 behaviours", "Only when the horse refuses to walk"],
    optsDe: ["Schon ab 2 von 24 Zeichen", "Ab 8 oder mehr von 24 Verhaltenszeichen", "Erst wenn das Pferd gar nicht mehr läuft"],
    ans: 1,
    expEn: "Dyson et al. (2018) validated that displaying ≥ 8 of the 24 ethogram behaviours (such as intense tail swishing, ears back ≥5s, mouth opening, head tossing) strongly signals underlying musculoskeletal pain.",
    expDe: "Dyson et al. (2018) belegten: Zeigt ein gerittenes Pferd 8 oder mehr der 24 Zeichen (u. a. Schweifschlagen, angelegte Ohren, aufsperrendes Maul), liegt sehr wahrscheinlich ein Schmerz vor.",
  },
  {
    qEn: "Under saddle in a calm indoor arena with no flies, a horse keeps one ear angled gently back toward the rider and the other forward. What does this usually indicate?",
    qDe: "In der ruhigen Reithalle richtet ein Pferd ein Ohr sanft zum Reiter und das andere nach vorn. Was signalisiert das?",
    optsEn: ["Attentive listening to the rider", "Severe anger", "Imminent bolting"],
    optsDe: ["Aufmerksames Zuhören beim Reiter", "Starke Wut", "Unmittelbares Durchgehen"],
    ans: 0,
    expEn: "Soft, mobile ears flicking independently show relaxed focus on both the rider's aids and the path ahead.",
    expDe: "Ein lockeres, unabhängiges Ohrenspiel zeigt entspannte Konzentration auf den Reiter und den Weg nach vorn.",
  },
  {
    qEn: "After inspecting a scary plastic tarp in the arena, a horse lowers its head, exhales softly and begins licking and chewing. What just happened?",
    qDe: "Nachdem ein Pferd eine raschelnde Plane erkundet hat, senkt es den Kopf, schnaubt ruhig ab und beginnt zu lecken und zu kauen. Was passiert gerade?",
    optsEn: ["It is hungry for hay", "Its nervous system is releasing tension and relaxing", "It is getting ready to rear"],
    optsDe: ["Es hat akuten Hunger", "Das Nervensystem baut Anspannung ab und entspannt sich", "Es bereitet sich aufs Steigen vor"],
    ans: 1,
    expEn: "Lowering the head and licking/chewing after mild arousal reflect parasympathetic activation as tension subsides.",
    expDe: "Kopfsenken, ruhiges Abschnauben und Abkauen zeigen das Umschalten des Nervensystems zurück in Entspannung.",
  },
];

const BEHAVIOUR_SOURCES = [
  { labelEn: "Dalla Costa, E. et al. (2014) — Development of the Horse Grimace Scale (HGS), PLoS ONE 9(3):e92281", labelDe: "Dalla Costa, E. et al. (2014) — Horse Grimace Scale (HGS) zur Schmerzerkennung, PLoS ONE 9(3):e92281", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0092281" },
  { labelEn: "Dyson, S. et al. (2018) — Ridden Horse Pain Ethogram (24 Behaviours), Journal of Veterinary Behavior 23:47–57", labelDe: "Dyson, S. et al. (2018) — Ridden Horse Pain Ethogram (24 Schmerzzeichen), Journal of Veterinary Behavior 23:47–57", url: "https://doi.org/10.1016/j.jveb.2017.10.008" },
  { labelEn: "Wathan, J. et al. (2015) — EquiFACS: The Equine Facial Action Coding System, PLoS ONE 10(8):e0131738", labelDe: "Wathan, J. et al. (2015) — EquiFACS: Mimik-Kodierungssystem des Pferdes, PLoS ONE 10(8):e0131738", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0131738" },
  { labelEn: "International Society for Equitation Science (ISES) — Evidence-Based Horse Behaviour & Training Principles", labelDe: "International Society for Equitation Science (ISES) — Wissenschaftliche Prinzipien der Pferdeausbildung", url: "https://www.equitationscience.com/" },
];

module.exports = { MOOD_ZONES, EAR_SIGNALS, BODY_SIGNALS, HGS_UNITS, BEHAVIOUR_QUIZ, BEHAVIOUR_SOURCES };
