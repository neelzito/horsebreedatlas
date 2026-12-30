/*
 * Interactive Tack, Saddle & Bridle Visual Guide + Quiz data (EN + DE)
 * for /tack/ & /de/ausruestung/.
 * Standard equestrian terminology (BHS, USPC Pony Club, FEI, German FN Reitabzeichen).
 */

const TACK_SETS = [
  {
    id: "english",
    en: { name: "English Saddle", short: "English Saddle (12 parts)" },
    de: { name: "Englischer Sattel", short: "Englischer Sattel (12 Teile)" },
    points: [
      { id: "pommel", n: 1, x: 256, y: 120,
        en: { name: "Pommel", role: "Raised front arch of the saddle that sits cleanly above the horse's withers.", note: "Proper saddle fit leaves roughly 2–3 fingers of vertical clearance between pommel and withers with a rider mounted so the spine is never pinched." },
        de: { name: "Vorderzwiesel (Sattelkopf)", role: "Erhöhter vorderer Bogen des Sattels über dem Widerrist.", note: "Bei gutem Sitz bleiben mit Reiter mindestens 2–3 Finger Luft zwischen Vorderzwiesel und Widerrist, damit die Dornfortsätze frei bleiben." } },
      { id: "seat", n: 2, x: 356, y: 162,
        en: { name: "Seat", role: "Padded central dip where the rider sits—deeper in dressage saddles, flatter in jumping saddles.", note: "Measured diagonally from the nail near the pommel to the centre of the cantle (typically 16.5–18 inches for adult riders)." },
        de: { name: "Sitzfläche", role: "Gepolsterter Mittelteil für den Reiter – beim Dressursattel tiefer, beim Springsattel flacher geschnitten.", note: "Die Sitzgröße wird meist in Zoll angegeben (typisch 16,5–18 Zoll für Erwachsene)." } },
      { id: "cantle", n: 3, x: 468, y: 108,
        en: { name: "Cantle", role: "Upward-curved rear rim of the saddle that frames and supports the back of the seat.", note: "Never sits past the horse's last rib (18th thoracic vertebra) so the sensitive lumbar loin carries zero saddle pressure." },
        de: { name: "Hinterzwiesel (After)", role: "Nach oben gezogener hinterer Abschluss des Sattels.", note: "Ein passender Sattel endet vor der letzten Rippe (18. Brustwirbel), damit die empfindliche Nierenpartie frei bleibt." } },
      { id: "skirt", n: 4, x: 280, y: 170,
        en: { name: "Skirt (Jockey)", role: "Small leather flap directly beneath the pommel covering the metal stirrup bar.", note: "Prevents the stirrup leather buckle and metal bar from rubbing the rider's inner thigh." },
        de: { name: "Kleine Satteltasche", role: "Kleine Lederklappe direkt unter dem Vorderzwiesel über der Sturzfeder.", note: "Verhindert, dass Schnalle und Metallhaken am Oberschenkel des Reiters scheuern." } },
      { id: "flap", n: 5, x: 322, y: 274,
        en: { name: "Saddle flap", role: "Large outer leather panel separating the rider's leg from the girth buckles.", note: "Cut straight down on dressage saddles for a long leg, and angled forward on jumping saddles for shorter stirrups." },
        de: { name: "Sattelblatt", role: "Großes äußeres Lederblatt zwischen Reiterbein und Gurtstrupfen.", note: "Beim Dressursattel gerade nach unten geschnitten, beim Springsattel weiter nach vorn ausgestellt." } },
      { id: "knee-roll", n: 6, x: 242, y: 244,
        en: { name: "Knee roll", role: "Contoured padded bolster at the front edge of the flap that supports the rider's thigh and knee.", note: "Helps stabilise the leg during jumps or sitting trot without clamping the knee." },
        de: { name: "Pausche (Kniepausche)", role: "Gepolsterte Stütze an der Vorderkante des Sattelblatts für Oberschenkel und Knie.", note: "Gibt dem Reiterbein ruhigen Halt beim Springen und Aussitzen, ohne das Knie einzuklemmen." } },
      { id: "panel", n: 7, x: 432, y: 196,
        en: { name: "Panel", role: "Pair of wool-flocked or foam cushions running under the saddle tree along each side of the spine.", note: "Distributes rider weight smoothly over the horse's long back muscles—requires periodic refitting as a horse's topline changes." },
        de: { name: "Sattelkissen", role: "Zwei gepolsterte Kissen (meist Wollfüllung) links und rechts der Wirbelsäule unter dem Sattelbaum.", note: "Verteilt das Reitergewicht gleichmäßig auf die Rückenmuskulatur und sollte regelmäßig vom Sattler geprüft werden." } },
      { id: "gullet", n: 8, x: 214, y: 148,
        en: { name: "Gullet (Channel)", role: "Open tunnel running lengthwise between the two panels so the horse's spine and ligaments never bear weight.", note: "A healthy gullet channel is wide enough (usually 3–4 fingers) to keep clear of the spinous processes even on tight turns." },
        de: { name: "Wirbelkanal (Kammer)", role: "Offener Tunnel längs zwischen den beiden Sattelkissen über der Wirbelsäule.", note: "Muss durchgehend breit genug sein (meist 3–4 Finger), damit Dornfortsätze und Rückenband völlig druckfrei bleiben." } },
      { id: "stirrup-bar", n: 9, x: 288, y: 196,
        en: { name: "Stirrup bar", role: "Forged steel hook recessed under the skirt that attaches the stirrup leather to the saddle tree.", note: "Designed with an open rear end so the leather slides off safely if a rider falls and a foot catches in the iron." },
        de: { name: "Sturzfeder", role: "Geschmiedeter Stahlhaken unter der kleinen Satteltasche zur Befestigung der Steigbügelriemen.", note: "Nach hinten offen konstruiert, damit der Riemen bei einem Sturz sicher abgleiten kann." } },
      { id: "stirrup-leather", n: 10, x: 318, y: 344,
        en: { name: "Stirrup leather", role: "Adjustable leather strap suspending the stirrup iron from the stirrup bar.", note: "Swap left and right leathers regularly so they stretch evenly from mounting on the left side." },
        de: { name: "Steigbügelriemen", role: "Verstellbarer Lederriemen, der den Steigbügel mit der Sturzfeder verbindet.", note: "Regelmäßig links und rechts tauschen, damit sich beide Riemen durch das Aufsteigen gleichmäßig dehnen." } },
      { id: "stirrup-iron", n: 11, x: 318, y: 416,
        en: { name: "Stirrup iron", role: "Metal frame supporting the ball of the rider's boot with a gripped rubber tread.", note: "Fit roughly 1–1.5 cm (½ inch) clearance on each side of the widest part of the boot so the foot cannot jam." },
        de: { name: "Steigbügel", role: "Metallbügel mit griffiger Einlage für den Fußballen des Reiters.", note: "Zwischen Stiefelrand und Bügel sollte beidseitig etwa 1–1,5 cm Platz bleiben, damit der Fuß niemals steckenbleibt." } },
      { id: "girth", n: 12, x: 374, y: 348,
        en: { name: "Girth & billets", role: "Strap buckled to the hidden billet straps under the flap, securing the saddle around the horse's heart girth.", note: "Sits roughly a hand's width behind the horse's elbow to prevent pinching or girth galls." },
        de: { name: "Sattelgurt & Gurtstrupfen", role: "Gurt, der an den Strupfen unter dem Sattelblatt verschnallt wird und den Sattel in der Gurtlage hält.", note: "Liegt rund eine Handbreit hinter dem Ellbogen, um Scheuerstellen und Druck zu vermeiden." } },
    ],
  },
  {
    id: "western",
    en: { name: "Western Saddle", short: "Western Saddle (10 parts)" },
    de: { name: "Westernsattel", short: "Westernsattel (10 Teile)" },
    points: [
      { id: "horn", n: 1, x: 242, y: 74,
        en: { name: "Horn", role: "Sturdy leather-wrapped post anchored to the saddle tree for dallying a lariat rope during cattle work.", note: "Taller and thinner on roping saddles, lower on cutting and barrel-racing saddles." },
        de: { name: "Sattelhorn", role: "Stabil verankertes Horn am Vorderzwiesel zum Umwickeln (Dallying) des Lassos bei der Rinderarbeit.", note: "Bei Roping-Sätteln besonders kräftig, bei Cutting- oder Freizeit-Sätteln oft schlanker." } },
      { id: "swell", n: 2, x: 258, y: 128,
        en: { name: "Swell (Fork)", role: "Arched front base supporting the horn and bridging over the horse's withers.", note: "Wider 'A-fork' or 'slick fork' swells vary by ranch discipline and rider preference." },
        de: { name: "Fork (Swell / Vorderzwiesel)", role: "Gewölbter Vorderbau unter dem Horn, der den Widerrist überspannt.", note: "Bestimmt gemeinsam mit der Kammerweite (Bars) die Passform an der Pferdeschulter." } },
      { id: "w-seat", n: 3, x: 356, y: 162,
        en: { name: "Seat", role: "Broad, supportive seat engineered for long hours in the saddle across ranch and trail work.", note: "Western saddle seats run roughly 2 inches smaller in number than English sizes (a 15\" Western seat ≈ 17\" English)." },
        de: { name: "Sitzfläche", role: "Breiter, komfortabler Sitz für lange Ritte auf Ranch und Trail.", note: "Western-Sitzgrößen fallen etwa 2 Zoll kleiner aus als englische Maße (15″ Western ≈ 17″ Englisch)." } },
      { id: "w-cantle", n: 4, x: 468, y: 112,
        en: { name: "Cantle", role: "High curved back rim keeping the rider secure during sudden stops, spins and steep climbs.", note: "Low sloping cantles are favoured in roping; higher, steeper cantles in trail and barrel saddles." },
        de: { name: "Cantle (Hinterzwiesel)", role: "Hochgezogene hintere Lehne für sicheren Halt bei Sliding Stops, Spins und im Gelände.", note: "Flacher bei Roping-Sätteln, höher und steiler bei Trail- und Barrel-Sätteln." } },
      { id: "w-skirt", n: 5, x: 452, y: 214,
        en: { name: "Skirt", role: "Large fleece-lined leather base spreading weight over a wide footprint along the horse's back.", note: "Rounded skirts suit short-backed horses (such as Arabians or compact Quarter Horses)." },
        de: { name: "Skirt", role: "Großes, unten mit Lammfell oder Filz gepolstertes Lederteil zur breiten Gewichtsverteilung.", note: "Abgerundete ‚Round Skirts‘ eignen sich besonders für Pferde mit kurzem Rücken." } },
      { id: "fender", n: 6, x: 332, y: 282,
        en: { name: "Fender", role: "Wide leather leg shield attached to the stirrup leather that protects the rider's calf from sweat and pinching.", note: "Hung directly from the tree bars and shaped so the stirrups turn smoothly toward the rider's boot." },
        de: { name: "Fender", role: "Breites Lederblatt am Steigbügelriemen, das die Reiterwade vor Pferdeschweiß und Druck schützt.", note: "Wird für entspannte Fußhaltung leicht nach innen ausgedreht (‚vorgeformt‘)." } },
      { id: "w-stirrup", n: 7, x: 332, y: 404,
        en: { name: "Stirrup", role: "Deep wooden, rawhide or aluminium stirrup with a wide tread for all-day foot support.", note: "Wider treads reduce ankle fatigue over long ranch or trail rides." },
        de: { name: "Steigbügel", role: "Tiefer Holz-, Rohhaut- oder Alubügel mit breiter Trittfläche für ermüdungsfreies Reiten.", note: "Breite Trittflächen entlasten Fußgewölbe und Sprunggelenk auf langen Ritten." } },
      { id: "cinch", n: 8, x: 264, y: 312,
        en: { name: "Front cinch & latigo", role: "Primary mohair, neoprene or fleece girth fastened via a long leather latigo strap through the rigging D-ring.", note: "Tightened gradually in stages before mounting so the horse remains relaxed." },
        de: { name: "Bauchgurt (Front Cinch) & Latigo", role: "Hauptgurt (oft aus Mohair-Schnüren), der über den langen Latigo-Lederriemen am Rigging befestigt wird.", note: "Wird schrittweise vor dem Aufsteigen nachgegurtet." } },
      { id: "back-cinch", n: 9, x: 422, y: 306,
        en: { name: "Back cinch (Flank cinch)", role: "Secondary rear strap connected to the front cinch that keeps the back of the saddle from tipping up during roping.", note: "Always fitted snug enough that a hoof cannot catch in it, yet never tight against the sensitive flank." },
        de: { name: "Hintergurt (Back / Flank Cinch)", role: "Zweiter Gurt, der beim Roping ein Abheben des hinteren Sattels verhindert.", note: "Liegt anliegend, aber niemals einschnürend – stets über einen Verbindungsriemen mit dem Vordergurt gesichert." } },
      { id: "concho", n: 10, x: 426, y: 180,
        en: { name: "Concho & saddle strings", role: "Decorative metal rosettes anchoring leather tie strings used to carry rain slickers, ropes or trail gear.", note: "Traditional working feature of ranch saddles that doubles as decorative silverwork in show saddles." },
        de: { name: "Concho & Sattelstrings", role: "Zier-Rosetten mit Lederbändern zum Festbinden von Regenmantel, Lasso oder Packtaschen.", note: "Ursprünglich rein praktisch für Cowboys, bei Showsätteln oft kunstvoll versilbert." } },
    ],
  },
  {
    id: "bridle",
    en: { name: "Snaffle Bridle", short: "Snaffle Bridle (9 parts)" },
    de: { name: "Englische Trense", short: "Englische Trense (9 Teile)" },
    points: [
      { id: "crownpiece", n: 1, x: 356, y: 78,
        en: { name: "Crownpiece (Headpiece)", role: "Main top strap resting directly behind the horse's ears across the poll, supporting the entire bridle.", note: "Modern ergonomic crownpieces are softly padded and cut back around the base of the ears to reduce poll pressure." },
        de: { name: "Genickstück", role: "Hauptriemen direkt hinter den Ohren über dem Genick, der die gesamte Trense trägt.", note: "Moderne anatomische Genickstücke sind weich gepolstert und bieten viel Ohrenfreiheit." } },
      { id: "browband", n: 2, x: 304, y: 122,
        en: { name: "Browband", role: "Strap running across the forehead below the ears to keep the crownpiece from sliding back down the neck.", note: "Should allow at least two fingers of space—too tight a browband pulls the crownpiece painfully against the back of the ears." },
        de: { name: "Stirnriemen", role: "Riemen über der Stirn unterhalb der Ohren, damit das Genickstück nicht nach hinten rutscht.", note: "Muss locker sitzen (ca. 2 Finger Platz), sonst zieht er das Genickstück schmerzhaft an die Ohren." } },
      { id: "throatlatch", n: 3, x: 404, y: 182,
        en: { name: "Throatlatch", role: "Narrow strap buckling underneath the jaw to stop the bridle from slipping forward over the ears.", note: "Standard fit leaves four upright fingers (a fist's width) of clearance so flexion at the poll never compresses the windpipe." },
        de: { name: "Kehlriemen", role: "Schmaler Riemen unter der Kehle gegen das Abstreifen der Trense über die Ohren.", note: "Standard-Passform: mindestens eine Handbreit (vier Finger) Luft, damit die Atmung beim Beizäumen frei bleibt." } },
      { id: "cheekpiece", n: 4, x: 314, y: 214,
        en: { name: "Cheekpiece", role: "Vertical side straps connecting the crownpiece down to the bit rings, controlling bit height in the mouth.", note: "Adjusted evenly on both sides so the bit rests comfortably against the corners of the mouth (roughly 1–2 gentle lip wrinkles)." },
        de: { name: "Backenstück", role: "Seitliche Riemen vom Genickstück zu den Gebissringen zur exakten Höheneinstellung des Gebisses.", note: "Beidseitig symmetrisch verschnallt, sodass das Gebiss ruhig am Maulwinkel anliegt." } },
      { id: "cavesson", n: 5, x: 244, y: 266,
        en: { name: "Cavesson (Noseband)", role: "Strap encircling the nasal bridge below the projecting cheekbones to encourage a quiet, closed jaw.", note: "Welfare guidelines (FEI / BHS / FN) require fitting at least two upright fingers cleanly between the nasal bone and the noseband." },
        de: { name: "Nasenriemen (Englisches Reithalfter)", role: "Riemen rund um den Nasenrücken etwa zwei Finger breit unterhalb des Jochbeins.", note: "Nach FN- und FEI-Richtlinien müssen stets zwei Finger aufrecht zwischen Nasenrücken und Riemen passen." } },
      { id: "flash", n: 6, x: 196, y: 318,
        en: { name: "Flash strap (optional)", role: "Optional narrow strap looping from the front of the cavesson under the chin groove in front of the bit.", note: "Many riders omit the flash entirely when the horse accepts the bit calmly; never overtighten." },
        de: { name: "Sperrriemen (optional)", role: "Optionaler schmaler Riemen vom Nasenriemen vor dem Gebiss durch die Kinnkettengrube.", note: "Bei ruhiger Maultätigkeit oft ganz weglassbar – darf niemals fest zugeschnürt werden." } },
      { id: "bit", n: 7, x: 244, y: 350,
        en: { name: "Snaffle bit (Mouthpiece)", role: "Jointed or curved bar resting on the toothless interdental space ('bars') and tongue to communicate rein aids.", note: "Works with direct 1:1 rein pressure without leverage; single-jointed, double-jointed (lozenge) and Mullen-mouth designs suit different mouths." },
        de: { name: "Trensengebiss (Mundstück)", role: "Einfach oder doppelt gebrochenes Mundstück auf der zahnlosen Lade und Zunge zur feinen Hilfengebung.", note: "Wirkt direkt ohne Hebelwirkung; doppelt gebrochene Gebisse mit Mittelstück liegen oft besonders ruhig." } },
      { id: "bit-ring", n: 8, x: 274, y: 344,
        en: { name: "Bit ring", role: "Side ring attaching both cheekpieces and reins (loose-ring, eggbutt, D-ring or full-cheek).", note: "Eggbutt and D-rings prevent lip pinching and provide gentle lateral guidance for young horses." },
        de: { name: "Gebissring", role: "Seitlicher Ring für Backenstück und Zügel (Wassertrense, Olivenkopf, D-Ring oder Schenkeltrense).", note: "Olivenkopf- und D-Ringe vermeiden Einklemmen der Maulwinkel und geben seitliche Anlehnung." } },
      { id: "reins", n: 9, x: 432, y: 374,
        en: { name: "Reins", role: "Leather, rubber-grip or laced straps linking the rider's hands softly to the bit rings.", note: "Part of a gentle, elastic connection alongside the rider's seat and leg aids—never used for balance." },
        de: { name: "Zügel", role: "Leder-, Gurt- oder Gummizügel als feine Verbindung zwischen Reiterhand und Gebiss.", note: "Dienen niemals zum Festhalten, sondern ergänzen Sitz- und Schenkelhilfen." } },
    ],
  },
];

const BIT_TYPES = [
  {
    en: { name: "Snaffle (Direct pressure)", mech: "No leverage (1:1 rein force)", text: "The foundational bit across dressage, jumping, eventing and young-horse training. Acts directly on the lips, tongue and bars; includes loose-ring, eggbutt, D-ring and full-cheek styles." },
    de: { name: "Wassertrense / Trense (Direkte Wirkung)", mech: "Keine Hebelwirkung (1:1)", text: "Das Standardgebiss für Ausbildung, Dressur, Springen und Freizeit. Wirkt direkt auf Zunge, Laden und Maulwinkel – u. a. als Wassertrense, Olivenkopf-, D-Ring- oder Schenkeltrense." },
  },
  {
    en: { name: "Curb / Double Bridle (Weymouth)", mech: "Leverage via shanks + curb chain", text: "Uses shanks and a curb chain under the chin groove to multiply rein pressure on the poll, chin and bars. Used in upper-level dressage (paired with a bridoon snaffle) and finished Western horses." },
    de: { name: "Kandare (Hebelwirkung)", mech: "Hebel über Anzüge + Kinnkette", text: "Verstärkt die Zügelhilfe über seitliche Anzüge und Kinnkette auf Genick, Kinn und Laden. Nur für erfahrene Reiter und weit ausgebildete Pferde (z. B. S-Dressur mit Unterlegtrense oder Western)." },
  },
  {
    en: { name: "Pelham & Kimberwick", mech: "Combined snaffle + mild curb", text: "Single mouthpiece fitted with curb chain and either two rein rings (Pelham) or slotted D-rings (Kimberwick), allowing a rider to blend direct snaffle cues with gentle leverage." },
    de: { name: "Pelham & Springkandare", mech: "Kombination aus Trense & leichtem Hebel", text: "Einzelnes Mundstück mit Kinnkette und zwei Zügelringen (Pelham), sodass direkte Trensenwirkung und dosierte Hebelwirkung kombiniert werden können." },
  },
  {
    en: { name: "Bitless Bridles & Hackamores", mech: "Zero mouthpiece — nose, poll & chin pressure", text: "Sidepulls, cross-under bitless bridles, bosals and mechanical hackamores communicate via the nasal bridge, cheeks and chin groove instead of the mouth. Note that long-shanked mechanical hackamores still apply strong leverage." },
    de: { name: "Gebisslose Zäumungen & Hackamore", mech: "Ohne Gebiss – Druck auf Nase, Genick & Kinn", text: "Sidepull, Glücksrad, Bosal oder mechanisches Hackamore wirken über Nasenrücken und Kinn statt im Maul. Auch gebisslos gilt: lange Anzüge erzeugen erhebliche Hebelkraft." },
  },
];

const TACK_SOURCES = [
  { labelEn: "British Horse Society (BHS) — Saddle Fitting & Bridle Fit Welfare Guidance", labelDe: "British Horse Society (BHS) — Leitfaden zu Sattel- und Trensenpassform", url: "https://www.bhs.org.uk/" },
  { labelEn: "FEI Tack, Equipment & Dress Regulations (Noseband 2-finger welfare standard)", labelDe: "FEI-Ausrüstungsreglement (Tierschutz-Standard für Nasenriemen & Gebisse)", url: "https://inside.fei.org/" },
  { labelEn: "Deutsche Reiterliche Vereinigung (FN) — Richtlinien für Reiten und Fahren & Reitabzeichen", labelDe: "Deutsche Reiterliche Vereinigung (FN) — Richtlinien für Reiten und Fahren & Reitabzeichen", url: "https://www.pferd-aktuell.de/" },
  { labelEn: "United States Pony Clubs (USPC) — Tack & Horsemanship Standards", labelDe: "United States Pony Clubs (USPC) — Ausbildungsstandards für Ausrüstung & Pferdekunde", url: "https://www.ponyclub.org/" },
];

function renderTackSvg(setId, lang = "en") {
  const set = TACK_SETS.find((s) => s.id === setId);
  const de = lang === "de";
  const color = setId === "english" ? "#a7421d" : setId === "western" ? "#8c5222" : "#2f6db5";

  let art = "";
  if (setId === "english") {
    art = `
      <!-- English Saddle clean anatomical side-view illustration -->
      <!-- Panel under-cushion -->
      <path d="M210,162 Q235,146 270,152 Q360,174 468,148 Q484,158 476,184 Q438,214 388,216 L228,198 Q204,186 210,162 Z" fill="#593520" stroke="#311d11" stroke-width="2.5"/>
      <!-- Gullet indicator arc at front -->
      <path d="M210,152 Q226,138 242,150" fill="none" stroke="#ffcf77" stroke-width="3.5" stroke-dasharray="4 3"/>
      <!-- Girth & billets peeking underneath -->
      <path d="M352,290 L358,368 Q376,386 394,368 L398,282 Z" fill="#3a2519" stroke="#1f140e" stroke-width="2"/>
      <rect x="358" y="340" width="34" height="14" rx="4" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
      <!-- Main Saddle Flap -->
      <path d="M242,172 Q212,216 218,274 Q226,334 294,334 Q366,334 398,282 Q418,242 406,188 Z" fill="#8b4d2a" stroke="#3b2010" stroke-width="2.8"/>
      <!-- Knee roll bolster -->
      <path d="M246,188 Q218,232 232,286 Q246,296 262,276 Q258,232 268,196 Z" fill="#6f3b1e" stroke="#3b2010" stroke-width="2"/>
      <!-- Seat, Pommel & Cantle -->
      <path d="M222,156 Q248,112 276,126 Q326,168 386,164 Q444,158 474,108 Q490,118 482,148 Q456,192 382,198 Q298,200 222,156 Z" fill="#7c4121" stroke="#3b2010" stroke-width="2.8"/>
      <!-- Skirt (Jockey) covering stirrup bar -->
      <path d="M262,154 Q298,154 316,178 Q296,204 256,196 Q250,174 262,154 Z" fill="#9c5a34" stroke="#3b2010" stroke-width="2.2"/>
      <!-- Stirrup Bar hint -->
      <rect x="280" y="190" width="22" height="8" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <!-- Stirrup Leather -->
      <path d="M312,198 L312,396 L325,396 L325,198 Z" fill="#5e321a" stroke="#2d170b" stroke-width="2"/>
      <!-- Stirrup Iron -->
      <path d="M318,392 C294,396 286,426 292,440 L344,440 C350,426 342,396 318,392 Z" fill="none" stroke="#64748b" stroke-width="6.5" stroke-linejoin="round"/>
      <rect x="291" y="434" width="54" height="8" rx="3" fill="#1e293b"/>
    `;
  } else if (setId === "western") {
    art = `
      <!-- Western Saddle clean side-view illustration -->
      <!-- Large fleece-lined Skirt -->
      <path d="M206,172 Q220,148 276,158 L484,158 Q506,172 496,216 Q478,256 418,258 L226,252 Q196,232 206,172 Z" fill="#7c4724" stroke="#3b2010" stroke-width="2.8"/>
      <path d="M214,244 L474,248 Q462,262 418,264 L228,258 Z" fill="#efe6d5" stroke="#a6947c" stroke-width="1.5"/>
      <!-- Front Cinch & Latigo -->
      <path d="M250,248 L252,354 Q266,368 280,354 L282,248 Z" fill="#d9ccb8" stroke="#6b5c49" stroke-width="2"/>
      <circle cx="266" cy="252" r="10" fill="none" stroke="#94a3b8" stroke-width="3.5"/>
      <!-- Back Cinch -->
      <path d="M408,254 L410,336 Q422,346 434,336 L436,254 Z" fill="#5e3419" stroke="#2f180a" stroke-width="2"/>
      <line x1="280" y1="322" x2="409" y2="318" stroke="#472713" stroke-width="3"/>
      <!-- Seat, Swell/Fork, Cantle -->
      <path d="M226,154 Q252,114 282,126 Q328,172 392,166 Q448,158 474,108 Q494,122 484,162 Q454,198 386,200 L236,188 Z" fill="#9c5b2e" stroke="#3b2010" stroke-width="2.8"/>
      <!-- Horn -->
      <path d="M244,124 L240,86 Q226,80 228,68 Q246,58 262,68 Q266,80 252,86 L258,124 Z" fill="#6f3b1e" stroke="#3b2010" stroke-width="2.5"/>
      <!-- Concho & Saddle Strings -->
      <circle cx="426" cy="180" r="11" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
      <path d="M424,191 L416,232 M428,191 L436,234" stroke="#472713" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Wide Fender -->
      <path d="M312,196 L354,196 L362,320 Q362,356 332,358 Q300,356 302,320 Z" fill="#8b4d26" stroke="#3b2010" stroke-width="2.6"/>
      <!-- Deep Western Stirrup -->
      <path d="M332,356 C300,362 292,402 302,424 L362,424 C372,402 364,362 332,356 Z" fill="none" stroke="#6f3b1e" stroke-width="9" stroke-linejoin="round"/>
      <rect x="300" y="416" width="64" height="10" rx="3" fill="#3b2010"/>
    `;
  } else {
    art = `
      <!-- English Snaffle Bridle over clean horse head silhouette -->
      <!-- Subtle Horse Head Profile Silhouette (facing left) -->
      <path d="M480,380 Q445,270 436,162 Q430,96 402,52 L392,16 L366,62 Q346,66 328,88 L226,238 Q196,282 182,318 Q170,350 186,374 Q208,396 244,386 Q266,378 278,360 L328,312 Q368,288 398,242 L416,380 Z" fill="#e6dccb" stroke="#b9aa92" stroke-width="2.5"/>
      <!-- Subtle eye & nostril -->
      <circle cx="294" cy="176" r="6" fill="#5c4d3e"/>
      <ellipse cx="204" cy="336" rx="8" ry="5" transform="rotate(-25 204 336)" fill="#8c7a66"/>
      <!-- Crownpiece over poll -->
      <path d="M332,84 Q362,64 388,88 L402,118" fill="none" stroke="#3b2010" stroke-width="11" stroke-linecap="round"/>
      <!-- Browband across forehead -->
      <path d="M286,136 Q326,112 374,98" fill="none" stroke="#6f3b1e" stroke-width="9" stroke-linecap="round"/>
      <!-- Throatlatch under jaw -->
      <path d="M386,96 Q418,162 396,226 Q388,246 368,256" fill="none" stroke="#3b2010" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Cheekpiece down to bit -->
      <path d="M342,92 L274,334" fill="none" stroke="#4f2a15" stroke-width="8" stroke-linecap="round"/>
      <!-- Cavesson (Noseband) around nasal bridge -->
      <path d="M222,248 L296,294" fill="none" stroke="#3b2010" stroke-width="11" stroke-linecap="round"/>
      <!-- Flash Strap in front of bit -->
      <path d="M228,266 L192,334 L224,364" fill="none" stroke="#5e321a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Snaffle Bit Mouthpiece (hint inside mouth) + Bit Ring -->
      <path d="M226,356 L268,344" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
      <circle cx="274" cy="344" r="18" fill="none" stroke="#475569" stroke-width="5.5"/>
      <!-- Reins trailing back -->
      <path d="M286,352 Q368,382 512,374" fill="none" stroke="#3b2010" stroke-width="8" stroke-linecap="round"/>
    `;
  }

  const pins = set.points.map((p) => {
    const label = de ? p.de.name : p.en.name;
    return `<g class="anat-pin" data-tack-pin="${p.id}" tabindex="0" role="button" aria-label="${p.n}. ${label}">
      <circle class="pin-halo" cx="${p.x}" cy="${p.y}" r="18" fill="${color}" opacity="0"/>
      <circle class="pin-dot" cx="${p.x}" cy="${p.y}" r="13.5" fill="${color}" stroke="#ffffff" stroke-width="2.4"/>
      <text class="pin-num" x="${p.x}" y="${p.y + 4.5}" text-anchor="middle" fill="#ffffff" font-size="12.5" font-weight="700">${p.n}</text>
    </g>`;
  }).join("");

  return `<svg class="anat-svg" viewBox="0 0 680 465" role="img" aria-label="${de ? set.de.name : set.en.name}">
    ${art}
    ${pins}
  </svg>`;
}

module.exports = { TACK_SETS, BIT_TYPES, TACK_SOURCES, renderTackSvg };
