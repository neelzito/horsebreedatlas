/*
 * Horse face and leg markings data + clean scientific vector SVG diagrams (EN + DE).
 * Standard equestrian identification terminology used by Pony Club, BHS, FEI, USEF and FN (Reitabzeichen).
 */

const FACE_MARKINGS = [
  {
    id: "star",
    en: { name: "Star", short: "White patch on the forehead between or just above the eyes.", detail: "A star sits strictly on the forehead and does not extend down the nasal bone. Shapes vary from a tiny speck (faint star) to a diamond, crescent or heart." },
    de: { name: "Stern", short: "Weißer Fleck auf der Stirn zwischen oder knapp über den Augen.", detail: "Ein Stern liegt ausschließlich auf der Stirn und reicht nicht auf den Nasenrücken hinab. Je nach Größe unterscheidet man Flocke, kleiner Stern, Stern und großer Stern." },
    svg: `<path d="M50 38 L55 46 L50 53 L45 46 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "snip",
    en: { name: "Snip", short: "Isolated white or pink marking on the muzzle between or near the nostrils.", detail: "A snip sits exclusively at the lower end of the nose between the nostrils, completely separate from any forehead marking. Under the white hair the skin is usually pink ('flesh mark')." },
    de: { name: "Schnippe", short: "Isoliertes weißes oder rosa Abzeichen zwischen oder neben den Nüstern.", detail: "Die Schnippe sitzt allein am unteren Ende des Nasenrückens zwischen den Nüstern, ohne Verbindung zur Stirn. Die Haut darunter ist meist unpigmentiert (rosa)." },
    svg: `<ellipse cx="50" cy="108" rx="6.5" ry="7.5" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "stripe",
    en: { name: "Stripe (Strip / Race)", short: "Narrow vertical white band running down the centre of the nasal bone.", detail: "A stripe is distinctly narrower than the flat bridge of the nose and starts below eye level without widening into a forehead star." },
    de: { name: "Strich (schmale Blesse)", short: "Schmaler weißer Streifen mittig entlang des Nasenrückens.", detail: "Ein Strich (oder eine schmale Blesse) verläuft dünn über den Nasenrücken, deutlich schmaler als die Nasenbeinbreite, und erreicht oft nicht ganz die Nüstern." },
    svg: `<path d="M48.5 55 Q50 53 51.5 55 L52 103 Q50 106 48 103 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "star-stripe-snip",
    en: { name: "Star, stripe & snip", short: "Connected or separated combination running from forehead to muzzle.", detail: "Many horses carry two or three markings together—recorded as 'star and connected stripe' or 'star, interrupted stripe and snip' on equine passports." },
    de: { name: "Stern mit Strich & Schnippe", short: "Kombination aus Stirn-, Nasenrücken- und Nüsternabzeichen.", detail: "Im Equidenpass werden kombinierte Abzeichen genau festgehalten – etwa als ‚Keilstern mit durchlaufendem Strich in die Schnippe‘ oder ‚unterbrochene Blesse‘." },
    svg: `<path d="M50 36 L57 46 L52 53 L51.8 82 L48.2 82 L48 53 L43 46 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/><ellipse cx="50" cy="107" rx="5.5" ry="6.5" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "blaze",
    en: { name: "Blaze", short: "Broad white band running from the forehead all the way down to the muzzle.", detail: "A blaze is noticeably wider than a stripe—covering most of the flat front of the nasal bone—while stopping cleanly inside the width of the eyes." },
    de: { name: "Blesse", short: "Breiter weißer Streifen von der Stirn durchgehend bis zu den Nüstern.", detail: "Eine Blesse ist deutlich breiter als ein Strich und deckt den Nasenrücken großflächig ab, reicht aber seitlich nicht über die Augen hinaus." },
    svg: `<path d="M43 36 Q50 32 57 36 L58 64 L57 109 Q50 115 43 109 L42 64 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "bald-face",
    en: { name: "Bald face (White face)", short: "Very wide white marking extending out to or past the eyes and nostrils.", detail: "Also called a 'bonnet' or 'apron face', a bald face stretches across the cheeks past at least one eye and often includes one or both nostrils. Horses with bald faces frequently have blue ('wall') eyes." },
    de: { name: "Laterne", short: "Sehr breite weiße Gesichtszeichnung, die über mindestens ein Auge hinausreicht.", detail: "Eine Laterne bedeckt Stirn, Nasenrücken, Nüstern und meist mindestens eine Augenpartie. Pferde mit Laterne haben häufig blaue Augen (Glasauge / Birkauge)." },
    svg: `<path d="M35 34 Q50 28 65 34 L71 54 L65 113 Q50 122 35 113 L29 54 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
  {
    id: "lip-mark",
    en: { name: "White lip / chin (Milk muzzle)", short: "White hair and pink skin on the upper or lower lip and chin.", detail: "Recorded separately from a snip when the white sits on the lip margin itself ('white lower lip' or 'flesh mark on upper lip')." },
    de: { name: "Milchmaul / Unterlippenfleck", short: "Weißes Haar mit rosa Haut direkt an Ober- oder Unterlippe.", detail: "Erstreckt sich das Weiß um beide Lippen, spricht man vom Milchmaul (Krötenmaul bei pigmentierten Flecken); ein kleiner Fleck unten heißt weißer Unterlippenfleck." },
    svg: `<path d="M41 116 Q50 112 59 116 Q58 124 50 125 Q42 124 41 116 Z" fill="#faf8f4" stroke="#b9b0a3" stroke-width="0.9"/>`,
  },
];

const LEG_MARKINGS = [
  {
    id: "coronet",
    en: { name: "Coronet", short: "Narrow white band immediately above the hoof around the coronary band.", detail: "The smallest official leg marking—just a thin ring (roughly 1–3 cm) hugging the hairline right above the hoof wall." },
    de: { name: "Weiße Krone", short: "Schmaler weißer Rand unmittelbar oberhalb des Hufsaums.", detail: "Das kleinste klassische Beinabzeichen: ein feiner weißer Streifen rund um den Kronrand direkt über dem Huf." },
    yTop: 158,
  },
  {
    id: "half-pastern",
    en: { name: "Half pastern (Heel)", short: "White covering the lower half of the pastern or the heel bulbs.", detail: "Rises slightly above the coronet, covering the lower half of the pastern joint but stopping well short of the fetlock." },
    de: { name: "Weißer Ballen / halbe Fessel", short: "Weiß bis etwa zur Hälfte der Fessel oder über die Ballen.", detail: "Reicht über den Kronrand hinaus bis zur Mitte der Fessel, lässt den oberen Fesselbereich und den Fesselkopf aber dunkel." },
    yTop: 148,
  },
  {
    id: "pastern",
    en: { name: "Pastern", short: "White covering the entire pastern while stopping cleanly below the fetlock.", detail: "Extends from the hoof up to the base of the fetlock joint without wrapping over the joint itself." },
    de: { name: "Weiße Fessel", short: "Weiß über die gesamte Fessel bis knapp unter den Fesselkopf.", detail: "Das weiße Haar umfasst den kompletten Fesselbereich und endet sauber unterhalb des Fesselkopfes." },
    yTop: 136,
  },
  {
    id: "fetlock",
    en: { name: "Fetlock (Ankle)", short: "White extending up to and covering the fetlock joint.", detail: "Covers the coronet, pastern and the round fetlock joint, stopping just above the joint at the bottom of the cannon bone." },
    de: { name: "Weißer Fesselkopf (Krone bis Fesselkopf)", short: "Weiß bis einschließlich des gesamten Fesselkopfes.", detail: "Umschließt Hufkrone, Fessel und den kompletten Fesselkopf, endet aber unmittelbar am Ansatz des Röhrbeins." },
    yTop: 120,
  },
  {
    id: "sock",
    en: { name: "Sock (Half cannon)", short: "White rising partway up the cannon bone, roughly halfway to the knee or hock.", detail: "One of the most common markings—clearly taller than a fetlock marking, covering the lower half of the cannon bone." },
    de: { name: "Halbweißer Fuß (Socke)", short: "Weiß bis etwa zur Mitte des Röhrbeins.", detail: "Deutlich höher als der Fesselkopf: Das Weiß zieht sich bis ungefähr auf halbe Höhe des Röhrbeins, bleibt aber klar unterhalb von Karpalgelenk oder Sprunggelenk." },
    yTop: 94,
  },
  {
    id: "half-stocking",
    en: { name: "Three-quarter sock (Boot)", short: "White covering most of the cannon bone, stopping just below the knee or hock.", detail: "Extends nearly to the base of the knee (front leg) or hock (hind leg) without crossing onto the joint." },
    de: { name: "Weißer Fuß (dreiviertelweiß)", short: "Weiß über fast das gesamte Röhrbein bis knapp unter das Gelenk.", detail: "Reicht bis kurz unter das Vorderfußwurzel- oder Sprunggelenk, lässt das Gelenk selbst aber frei." },
    yTop: 68,
  },
  {
    id: "stocking",
    en: { name: "Stocking", short: "Tall white marking reaching up to or above the knee (front) or hock (hind).", detail: "The tallest standard leg marking—often seen on Clydesdales, Shires and Tobiano pintos. Dark specks along the coronet inside a white marking are called 'ermine spots'." },
    de: { name: "Hochweißer Fuß (Stiefel)", short: "Hohes weißes Abzeichen bis auf oder über das Knie bzw. Sprunggelenk.", detail: "Das höchste Beinabzeichen, typisch etwa bei Clydesdales oder Schecken. Kleine dunkle Punkte am Kronrand im Weißen heißen ‚Kronenflecken‘ (Hermelin)." },
    yTop: 38,
  },
];

function faceSvg(m) {
  return `<svg class="mark-svg" viewBox="0 0 100 136" role="img" aria-label="${m.en.name}">
    <!-- Ears -->
    <path d="M29 30 L21 7 Q28 8 36 22 Z" fill="#6b341c" stroke="#2c1910" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M71 30 L79 7 Q72 8 64 22 Z" fill="#6b341c" stroke="#2c1910" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M27 25 L24 13 Q29 14 33 22 Z" fill="#472112"/>
    <path d="M73 25 L76 13 Q71 14 67 22 Z" fill="#472112"/>
    <!-- Head outline -->
    <path d="M31 28 Q50 20 69 28 L76 48 Q77 56 71 65 L65 103 Q64 118 57 124 Q50 128 43 124 Q36 118 35 103 L29 65 Q23 56 24 48 Z" fill="#8b4726" stroke="#2c1910" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Subtle facial shading -->
    <path d="M38 56 L41 96 M62 56 L59 96" stroke="#6d351b" stroke-width="1.1" opacity="0.55" fill="none"/>
    <!-- White marking layer -->
    ${m.svg}
    <!-- Forelock -->
    <path d="M40 24 Q49 34 55 24 Q51 37 46 35 Q43 32 40 24 Z" fill="#1e1916"/>
    <!-- Eyes -->
    <ellipse cx="32.5" cy="51" rx="3.4" ry="4.6" fill="#1b1613" stroke="#2c1910" stroke-width="0.9"/>
    <circle cx="33.4" cy="49.7" r="1" fill="#ffffff" opacity="0.85"/>
    <ellipse cx="67.5" cy="51" rx="3.4" ry="4.6" fill="#1b1613" stroke="#2c1910" stroke-width="0.9"/>
    <circle cx="66.6" cy="49.7" r="1" fill="#ffffff" opacity="0.85"/>
    <!-- Nostrils & mouth -->
    <path d="M38 103 Q41 108 39 113" stroke="#2c1910" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M62 103 Q59 108 61 113" stroke="#2c1910" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M43 120 Q50 123 57 120" stroke="#2c1910" stroke-width="1.1" stroke-linecap="round" fill="none"/>
  </svg>`;
}

function legSvg(m, lang = "en") {
  const de = lang === "de";
  const clipId = `leg-clip-${m.id}-${lang}`;
  return `<svg class="mark-svg mark-leg-svg" viewBox="0 0 130 192" role="img" aria-label="${m[lang].name}">
    <defs>
      <clipPath id="${clipId}">
        <path d="M40 8 L64 8 L62 42 Q64 49 60 56 L58 118 Q62 125 60 132 L51 153 L50 164 L32 164 L35 150 L43 132 Q39 124 44 116 L43 56 Q39 49 41 42 Z"/>
      </clipPath>
    </defs>
    <!-- Bay upper leg + black lower point -->
    <g clip-path="url(#${clipId})">
      <rect x="20" y="0" width="70" height="58" fill="#8b4726"/>
      <rect x="20" y="55" width="70" height="115" fill="#231e1b"/>
      <!-- White leg marking from hoof up to yTop -->
      <rect x="20" y="${m.yTop}" width="70" height="${170 - m.yTop}" fill="#faf8f4"/>
      <path d="M25 ${m.yTop} Q45 ${m.yTop - 3} 65 ${m.yTop + 2}" stroke="#c9c1b4" stroke-width="1.1" fill="none"/>
    </g>
    <!-- Crisp leg outline -->
    <path d="M40 8 L64 8 L62 42 Q64 49 60 56 L58 118 Q62 125 60 132 L51 153 L50 164 L32 164 L35 150 L43 132 Q39 124 44 116 L43 56 Q39 49 41 42 Z" fill="none" stroke="#2c1910" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Hoof (pale horn under white coronet) -->
    <path d="M31 164 L51 164 L54 180 Q41 183 27 180 Z" fill="#d9cbb7" stroke="#2c1910" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- Anatomical landmark ticks -->
    <g class="mark-ticks" font-size="8.2" fill="currentColor">
      <line x1="65" y1="48" x2="73" y2="48" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
      <text x="76" y="51">${de ? "Knie" : "Knee"}</text>
      <line x1="63" y1="125" x2="73" y2="125" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
      <text x="76" y="128">${de ? "Fesselkopf" : "Fetlock"}</text>
      <line x1="56" y1="146" x2="73" y2="146" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
      <text x="76" y="149">${de ? "Fessel" : "Pastern"}</text>
      <line x1="54" y1="163" x2="73" y2="163" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
      <text x="76" y="166">${de ? "Krone" : "Coronet"}</text>
    </g>
  </svg>`;
}

module.exports = { FACE_MARKINGS, LEG_MARKINGS, faceSvg, legSvg };
