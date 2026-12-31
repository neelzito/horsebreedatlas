/*
 * Equine Vital Signs, Henneke Body Condition Score (1-9) & Daily Forage Reference
 * for /vitals/ & /de/gesundheit-werte/.
 *
 * Primary references:
 * - AAEP (American Association of Equine Practitioners) — Normal Adult Horse Vital Signs
 * - Henneke, D. R. et al. (1983) — Relationship between condition score, physical measurements
 *   and body fat percentage in mares, Equine Veterinary Journal 15(4):371-372
 *   (DOI: 10.1111/j.2042-3306.1983.tb01826.x)
 * - National Research Council (NRC, 2007) — Nutrient Requirements of Horses, 6th Revised Ed.
 */

const VITAL_SIGNS = [
  {
    id: "temp",
    valueEn: "37.2–38.3 °C (99.0–101.0 °F)",
    valueDe: "37,2–38,3 °C (Fohlen bis 38,9 °C)",
    alertEn: "≥ 38.6 °C (101.5 °F) warrants calling a vet",
    alertDe: "Ab 38,6 °C (Fieber) Tierarzt verständigen",
    en: { name: "Rectal temperature", how: "Measured with a lubricated digital equine thermometer clipped to the tail. Adult horses run slightly cooler in the morning and warmer after exercise or in hot weather." },
    de: { name: "Körpertemperatur (rektal)", how: "Gemessen mit einem digitalen Veterinärthermometer (mit Schnur/Clip am Schweif gesichert). Morgens oft leicht niedriger, nach Bewegung oder Hitze leicht höher." },
  },
  {
    id: "pulse",
    valueEn: "28–44 beats / min (rest)",
    valueDe: "28–44 Schläge / Min. (Ruhe)",
    alertEn: "Sustained > 60 bpm at rest is a red flag (pain, colic, fever)",
    alertDe: "Dauerhaft > 60/Min. in Ruhe ist ein Warnsignal (Schmerz, Kolik)",
    en: { name: "Resting heart rate (Pulse)", how: "Felt with two fingers along the facial artery beneath the inner jawbone (mandible) or heard with a stethoscope behind the left elbow. Fit endurance horses can sit near 28–32 bpm." },
    de: { name: "Ruhepuls (Herzfrequenz)", how: "Fühlbar mit zwei Fingern an der Gesichtsarterie innen am Unterkiefer oder mit Stethoskop hinter dem linken Ellbogen. Trainierte Distanzpferde liegen oft bei 28–32/Min." },
  },
  {
    id: "resp",
    valueEn: "8–16 breaths / min (rest)",
    valueDe: "8–16 Atemzüge / Min. (Ruhe)",
    alertEn: "Flared nostrils, heaving flanks or > 24/min at rest",
    alertDe: "Geblähte Nüstern, starkes Flankenatmen oder > 24/Min. in Ruhe",
    en: { name: "Respiratory rate", how: "Watch the rise and fall of the flank or ribcage from a relaxed distance for 30 seconds and multiply by two. Resting respiratory rate should never exceed heart rate." },
    de: { name: "Atemfrequenz (Ruhe)", how: "Heben und Senken der Flanke 30 Sekunden lang ruhig beobachten und verdoppeln. In Ruhe darf die Atemfrequenz niemals höher sein als der Puls." },
  },
  {
    id: "crt",
    valueEn: "1–2 seconds · Moist pink gums",
    valueDe: "1–2 Sekunden · Feucht-rosa Schleimhäute",
    alertEn: "> 3 seconds, pale, brick-red, yellow or bluish gums",
    alertDe: "> 3 Sekunden oder blasse, ziegelrote, gelbe oder bläuliche Schleimhaut",
    en: { name: "Capillary refill time & gums", how: "Lift the upper lip, check gum colour and moisture, then press a thumb gently on the gum above an incisor for 2 seconds and count how fast the pale spot turns pink again." },
    de: { name: "Kapilläre Rückfüllzeit (KFZ) & Schleimhäute", how: "Oberlippe anheben, Farbe/Feuchtigkeit prüfen, Daumen kurz aufs Zahnfleisch drücken und zählen, wie schnell der helle Fleck wieder rosa wird." },
  },
  {
    id: "gut",
    valueEn: "Regular gurgling in all 4 quadrants",
    valueDe: "Regelmäßige Darmgeräusche in allen 4 Quadranten",
    alertEn: "Total silence or metallic 'pinging' + pawing / rolling",
    alertDe: "Völlige Stille oder metallisches Gluckern + Scharren / Wälzen",
    en: { name: "Gut sounds (Borborygmi)", how: "Listen on both upper and lower flanks (4 quadrants) for 30–60 seconds. Quiet, rolling digestive gurgles every 10–20 seconds are normal; silence is a classic colic warning." },
    de: { name: "Darmgeräusche (Peristaltik)", how: "Beidseitig oben und unten an der Flanke 30–60 Sekunden abhören. Regelmäßiges Gluckern alle 10–20 Sekunden ist normal; Stille ist ein klassisches Kolik-Warnzeichen." },
  },
  {
    id: "digital",
    valueEn: "Faint or barely palpable",
    valueDe: "Kaum oder schwach fühlbar",
    alertEn: "Strong 'bounding' pulse + warm hooves (laminitis / abscess alert)",
    alertDe: "Stark pochender Puls + warme Hufe (Hufrehe-/Abszess-Warnzeichen)",
    en: { name: "Digital pulse (Fetlock)", how: "Rest fingertips gently on the back-side groove of the fetlock joint on all four legs. A noticeably throbbing, bounding pulse signals inflammation inside the hoof." },
    de: { name: "Mittelfußarterien-Puls (Fesselkopf)", how: "Fingerspitzen sanft seitlich hinten am Fesselkopf auflegen. Ein deutlich pochender Puls warnt vor Entzündungen im Huf (z. B. Hufrehe oder Hufgeschwür)." },
  },
];

const HENNEKE_SCORES = [
  { n: 1, band: "low",   color: "#b91c1c", en: { short: "Poor",        label: "Poor (Emaciated)", desc: "Spinous processes, ribs, tailhead, hip and pin bones project prominently; zero palpable fat tissue anywhere along neck, withers or behind shoulder." }, de: { short: "Abgemagert", label: "Extrem abgemagert", desc: "Wirbelsäule, Rippen, Schweifansatz und Beckenknochen treten extrem hervor; keinerlei tastbares Fettgewebe an Hals, Widerrist oder Schulter." } },
  { n: 2, band: "low",   color: "#dc2626", en: { short: "Very thin",   label: "Very Thin", desc: "Slight fat covering over the base of spinous processes; ribs, tailhead and hip joints remain prominent; faint neck and shoulder structure." }, de: { short: "Sehr dünn", label: "Sehr dünn", desc: "Minimaler Fettansatz an der Wirbelsäulenbasis; Rippen, Schweifansatz und Hüfthöcker deutlich sichtbar." } },
  { n: 3, band: "low",   color: "#ab5e05", en: { short: "Thin",        label: "Thin", desc: "Slight fat cover over ribs, though individual ribs remain easily discernible; withers, shoulders and neck are accentuated." }, de: { short: "Dünn", label: "Dünn", desc: "Dünne Fettschicht über den Rippen, einzelne Rippen aber gut erkennbar; Widerrist, Schulter und Hals wirken kantig." } },
  { n: 4, band: "ideal", color: "#2f6db5", en: { short: "Mod. thin",   label: "Moderately Thin", desc: "Faint outline of ribs discernible; slight ridge along the back; fat around tailhead is felt rather than prominent. Common in peak-fit endurance or Thoroughbred racehorses." }, de: { short: "Mäßig dünn", label: "Mäßig dünn", desc: "Rippenkontur schwach erkennbar; leichter Grat entlang der Rückenlinie. Häufig bei hochtrainierten Renn- oder Distanzpferden." } },
  { n: 5, band: "ideal", color: "#15803d", en: { short: "Moderate",    label: "Moderate (Ideal target)", desc: "Back is level; ribs cannot be visually distinguished but are easily felt with flat hand pressure; fat around tailhead begins to feel spongy; withers rounded smoothly into shoulder and neck." }, de: { short: "Ideal", label: "Normal / Idealzustand", desc: "Gerader Rücken; Rippen sind nicht sichtbar, aber mit flacher Hand problemlos fühlbar; harmonischer Übergang an Hals, Widerrist und Schulter." } },
  { n: 6, band: "ideal", color: "#15803d", en: { short: "Mod. fleshy", label: "Moderately Fleshy", desc: "May show a slight crease down the back; fat over ribs feels spongy; soft fat deposits beginning along sides of withers, behind shoulders and along the neck." }, de: { short: "Mäßig fett", label: "Mäßig fleischig (noch normal)", desc: "Eventuell leichte Rinne über der Wirbelsäule; weicheres Gewebe über den Rippen und leichter Ansatz hinter der Schulter." } },
  { n: 7, band: "high",  color: "#ab5e05", en: { short: "Fleshy",      label: "Fleshy", desc: "May have a crease down the back; individual ribs can still be felt with firm pressure, but noticeable fat fills between them; fat deposits clearly behind shoulder and along neck crest." }, de: { short: "Fleischig", label: "Fleischig (Übergewicht)", desc: "Rinne entlang des Rückens; Rippen nur noch mit festem Druck tastbar; deutliche Fettpolster am Mähnenkamm und hinter der Schulter." } },
  { n: 8, band: "high",  color: "#dc2626", en: { short: "Fat",         label: "Fat", desc: "Pronounced crease down the back; ribs difficult to feel; very soft fat around tailhead; area behind shoulder filled flush; noticeable thickening of neck crest (elevated laminitis / EMS risk)." }, de: { short: "Fett", label: "Fett (Adipositas)", desc: "Ausgeprägte Rückenrinne; Rippen kaum noch tastbar; deutlicher Speckkamm am Hals und Polster an der Kruppe (erhöhtes Hufrehe- und EMS-Risiko)." } },
  { n: 9, band: "high",  color: "#b91c1c", en: { short: "Ext. fat",    label: "Extremely Fat (Obese)", desc: "Obvious deep crease down back; patchy fat appearing over ribs; bulging fat around tailhead, along withers, behind shoulders and along inner thighs; high metabolic and laminitis risk." }, de: { short: "Extrem fett", label: "Extrem fett (schwere Adipositas)", desc: "Tiefe Rückenrinne, wellige Fettpolster über Rippen, Kruppe, Schultern und Innenschenkeln; stark erhöhtes Stoffwechsel- und Hufreherisiko." } },
];

const VITAL_SOURCES = [
  { labelEn: "AAEP (American Association of Equine Practitioners) — Normal Equine Vital Signs", labelDe: "AAEP — Normwerte der Vitalparameter beim ausgewachsenen Pferd", url: "https://aaep.org/" },
  { labelEn: "Henneke, D. R. et al. (1983) — Body Condition Scoring System (1–9), Equine Veterinary Journal 15(4):371–372", labelDe: "Henneke, D. R. et al. (1983) — Body-Condition-Score-System (1–9), Equine Veterinary Journal 15(4):371–372", url: "https://doi.org/10.1111/j.2042-3306.1983.tb01826.x" },
  { labelEn: "National Research Council (NRC, 2007) — Nutrient Requirements of Horses, 6th Revised Edition (Forage & Water)", labelDe: "National Research Council (NRC, 2007) — Nährstoffbedarf des Pferdes (Raufutter- & Wasserbedarf)", url: "https://nap.nationalacademies.org/catalog/11653/nutrient-requirements-of-horses-sixth-revised-edition" },
];

module.exports = { VITAL_SIGNS, HENNEKE_SCORES, VITAL_SOURCES };
