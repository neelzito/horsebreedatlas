/*
 * Equine Genetic Health & DNA Panels Reference (EN + DE)
 * for /genetics-health/ & /de/erbkrankheiten/.
 * Sourced from UC Davis Veterinary Genetics Laboratory (VGL) and peer-reviewed equine genetics studies.
 * Educational reference only — never veterinary advice.
 */

const PANEL_GROUPS = [
  { id: "stock",    color: "#a7421d", en: "Stock Horse 6-Panel",   de: "Western- / Stock-Horse 6-Panel" },
  { id: "warmblood",color: "#2f6db5", en: "Warmblood & Arabian",   de: "Warmblut & Araber" },
  { id: "friesian", color: "#475569", en: "Friesian Panel",        de: "Friesen-Panel" },
  { id: "coat",     color: "#7b4fb5", en: "Coat-Linked Conditions",de: "Fellfarben-gekoppelte Gene" },
];

const GENETIC_CONDITIONS = [
  // Stock Horse 6-Panel
  {
    id: "hypp", group: "stock", code: "HYPP", gene: "SCN4A",
    modeEn: "Autosomal dominant", modeDe: "Autosomal dominant",
    breeds: ["quarter-horse", "american-paint", "appaloosa"],
    en: {
      name: "Hyperkalemic Periodic Paralysis (HYPP)",
      summary: "Sodium-channel muscle disorder traced to the stallion Impressive; causes unpredictable muscle tremors, weakness or collapse triggered by potassium shifts.",
      breeding: "Because it is dominant, a single copy (N/H) can show clinical signs. Registries restrict breeding of homozygous (H/H) horses; testing lets breeders select N/N stock.",
    },
    de: {
      name: "Hyperkaliämische Periodische Paralyse (HYPP)",
      summary: "Natriumkanal-Störung der Muskulatur (zurückgehend auf den Hengst Impressive); löst Muskelzittern, Schwächeanfälle oder Kollaps bei Kaliumanstieg aus.",
      breeding: "Da HYPP dominant vererbt wird, können bereits einfach betroffene Tiere (N/H) Symptome zeigen. Verbände schränken die Zucht mit H/H-Tieren stark ein.",
    },
  },
  {
    id: "pssm1", group: "stock", code: "PSSM1", gene: "GYS1",
    modeEn: "Autosomal dominant", modeDe: "Autosomal dominant",
    breeds: ["quarter-horse", "american-paint", "appaloosa", "belgian-draught", "percheron", "haflinger", "noriker"],
    en: {
      name: "Polysaccharide Storage Myopathy Type 1 (PSSM1)",
      summary: "Abnormal glycogen accumulation in skeletal muscle causing stiffness, sweating and tying-up (exertional rhabdomyolysis). Common in Quarter Horses and several heavy draught breeds.",
      breeding: "Dominant inheritance: one copy (N/PSSM1) confers risk, though careful low-starch diet and daily exercise often manage mild cases under veterinary guidance.",
    },
    de: {
      name: "Polysaccharid-Speicher-Myopathie Typ 1 (PSSM1)",
      summary: "Übermäßige Glykogen-Einlagerung in der Muskulatur mit Steifheit und Kreuzverschlag. Verbreitet bei Quarter Horses sowie schweren Kaltblütern und Haflingern.",
      breeding: "Dominanter Erbgang: Schon eine Kopie (N/PSSM1) erhöht das Risiko; stärkearme Fütterung und tägliche Bewegung helfen nach tierärztlicher Anleitung oft bei der Haltung.",
    },
  },
  {
    id: "gbed", group: "stock", code: "GBED", gene: "GBE1",
    modeEn: "Autosomal recessive (fatal)", modeDe: "Autosomal rezessiv (tödlich)",
    breeds: ["quarter-horse", "american-paint", "appaloosa"],
    en: {
      name: "Glycogen Branching Enzyme Deficiency (GBED)",
      summary: "Fatal inability to store usable glycogen in heart, brain and skeletal muscle, resulting in late-term abortion, stillbirth or early foal death.",
      breeding: "Carriers (N/GBED) are completely healthy themselves. Never cross two carriers (25% fatal GBED/GBED risk); breeding a carrier to an N/N partner prevents affected foals.",
    },
    de: {
      name: "Glykogen-Branching-Enzym-Mangel (GBED)",
      summary: "Tödliche Störung der Zuckerspeicherung in Herz, Gehirn und Muskulatur – führt zu Spätaborten, Totgeburten oder Tod junger Fohlen.",
      breeding: "Träger (N/GBED) sind selbst völlig gesund. Zwei Träger dürfen niemals verpaart werden (25 % tödliches Risiko); Verpaarung mit N/N verhindert erkrankte Fohlen vollständig.",
    },
  },
  {
    id: "herda", group: "stock", code: "HERDA", gene: "PPIB",
    modeEn: "Autosomal recessive", modeDe: "Autosomal rezessiv",
    breeds: ["quarter-horse", "american-paint", "appaloosa"],
    en: {
      name: "Hereditary Equine Regional Dermal Asthenia (HERDA)",
      summary: "Collagen defect causing hyper-elastic, fragile skin along the back that tears and scars severely—often discovered only when a young horse is first saddled.",
      breeding: "Carriers (N/HRD) have normal skin. Avoid carrier × carrier matings (25% affected HRD/HRD).",
    },
    de: {
      name: "Hereditäre Equine Regionale Dermale Asthenie (HERDA)",
      summary: "Kollagendefekt mit extrem dehnbarer, reißender Rückenhaut und schweren Narben – oft erst beim ersten Satteln junger Pferde erkennbar.",
      breeding: "Träger (N/HRD) sind klinisch gesund. Keine Verpaarung zweier Träger (25 % Risiko für betroffene Fohlen).",
    },
  },
  {
    id: "mh", group: "stock", code: "MH", gene: "RYR1",
    modeEn: "Autosomal dominant", modeDe: "Autosomal dominant",
    breeds: ["quarter-horse", "american-paint", "appaloosa"],
    en: {
      name: "Malignant Hyperthermia (MH)",
      summary: "Pharmacogenetic disorder triggering life-threatening high fever, muscle rigidity and metabolic crisis under certain halogenated anaesthetics or severe stress.",
      breeding: "Dominant: even one copy (N/MH) warrants alerting equine veterinarians before any surgery or anaesthesia, especially when combined with PSSM1.",
    },
    de: {
      name: "Maligne Hyperthermie (MH)",
      summary: "Lebensbedrohliche Überhitzungs- und Stoffwechselkrise, ausgelöst durch bestimmte Narkosegase (Halothan) oder extremen Stress.",
      breeding: "Dominant: Schon bei einer Kopie (N/MH) muss der Tierarzt vor jeder Narkose informiert werden – besonders kritisch in Kombination mit PSSM1.",
    },
  },
  {
    id: "myhm", group: "stock", code: "MYHM", gene: "MYH1",
    modeEn: "Incomplete dominant", modeDe: "Unvollständig dominant",
    breeds: ["quarter-horse", "american-paint", "appaloosa"],
    en: {
      name: "Myosin-Heavy Chain Myopathy (MYHM / IMM)",
      summary: "Added to the AQHA/UC Davis 6-panel: causes rapid autoimmune muscle wasting along the topline (IMM) or severe non-exertional muscle breakdown following infection or vaccination.",
      breeding: "Both N/My and My/My horses carry elevated susceptibility (homozygotes more severely); DNA testing guides both breeding and veterinary management.",
    },
    de: {
      name: "Myosin-Heavy-Chain-Myopathie (MYHM / IMM)",
      summary: "Sechster Baustein des modernen 6-Panel-Tests: führt zu raschem Muskelschwund an Rücken und Kruppe (IMM) oder Muskelschäden nach Infekten.",
      breeding: "Sowohl N/My als auch My/My erhöhen die Anfälligkeit (homozygot deutlich stärker); der Gentest hilft bei Zuchtplanung und Management.",
    },
  },

  // Warmblood & Arabian
  {
    id: "wffs", group: "warmblood", code: "WFFS", gene: "PLOD1",
    modeEn: "Autosomal recessive (fatal)", modeDe: "Autosomal rezessiv (tödlich)",
    breeds: ["hanoverian", "dutch-warmblood", "holsteiner", "oldenburg", "westphalian", "swedish-warmblood", "danish-warmblood", "thoroughbred"],
    en: {
      name: "Warmblood Fragile Foal Syndrome (WFFS)",
      summary: "Severe collagen synthesis defect causing extremely thin, tearing skin, hyper-extended joints and fluid-filled lesions in newborn foals, which do not survive.",
      breeding: "Widespread silent carrier frequency (~5–11% across European warmblood studbooks). Carriers (N/WFFS) are completely normal—DNA testing eliminates affected foals simply by mating carriers only to N/N partners.",
    },
    de: {
      name: "Warmblood Fragile Foal Syndrome (WFFS)",
      summary: "Schwerer Bindegewebs- und Kollagendefekt mit extrem dünner, einreißender Haut und überdehnten Gelenken bei neugeborenen, nicht lebensfähigen Fohlen.",
      breeding: "Träger (N/WFFS) sind kerngesund (ca. 5–11 % in europäischen Warmblutpopulationen). Verpaarung von Trägern ausschließlich mit N/N-Partnern verhindert WFFS-Fohlen zu 100 %.",
    },
  },
  {
    id: "ca", group: "warmblood", code: "CA", gene: "TOE1 / MUTYH",
    modeEn: "Autosomal recessive", modeDe: "Autosomal rezessiv",
    breeds: ["arabian", "shagya-arabian", "anglo-arabian"],
    en: {
      name: "Cerebellar Abiotrophy (CA)",
      summary: "Neurological degeneration of Purkinje neurons in the cerebellum of Arabian foals, causing head tremors, exaggerated high-stepping gait and loss of balance starting weeks to months after birth.",
      breeding: "Recessive: carriers (N/CA) show zero symptoms and can safely be bred to N/N mates.",
    },
    de: {
      name: "Zerebelläre Abiotrophie (CA)",
      summary: "Neurologischer Verlust von Kleinhirn-Neuronen bei Araberfohlen, der nach wenigen Wochen bis Monaten zu Kopftremor, übertriebenem Gang und Gleichgewichtsverlust führt.",
      breeding: "Rezessiver Erbgang: Träger (N/CA) sind vollkommen symptomfrei und dürfen gefahrlos mit N/N-Partnern verpaart werden.",
    },
  },
  {
    id: "scid", group: "warmblood", code: "SCID", gene: "PRKDC",
    modeEn: "Autosomal recessive (fatal)", modeDe: "Autosomal rezessiv (tödlich)",
    breeds: ["arabian", "anglo-arabian"],
    en: {
      name: "Severe Combined Immunodeficiency (SCID)",
      summary: "Fatal inability of Arabian foals to produce functional B and T lymphocytes, leaving them defenceless against routine infections once maternal colostrum antibodies fade.",
      breeding: "Simple DNA test allows breeders to eliminate affected foals completely by avoiding carrier × carrier crosses.",
    },
    de: {
      name: "Schwere Kombinierte Immundefizienz (SCID)",
      summary: "Tödlicher Immundefekt bei Araberfohlen ohne funktionsfähige B- und T-Lymphozyten – nach Abbau der Biestmilch-Antikörper schutzlos gegen Infektionen.",
      breeding: "Ein einfacher Gentest schließt betroffene Fohlen durch Vermeidung von Träger × Träger-Verpaarungen vollständig aus.",
    },
  },

  // Friesian Panel
  {
    id: "friesian-panel", group: "friesian", code: "Dwarfism / Hydrocephalus", gene: "B4GALT7 & B3GALNT2",
    modeEn: "Autosomal recessive", modeDe: "Autosomal rezessiv",
    breeds: ["friesian"],
    en: {
      name: "Friesian Dwarfism & Hydrocephalus",
      summary: "Two distinct recessive mutations tracked rigorously by the KFPS Friesian studbook: disproportionate dwarfism (B4GALT7) and fetal fluid accumulation in the brain (hydrocephalus, B3GALNT2).",
      breeding: "KFPS mandates DNA screening of approved breeding stallions and advises testing mares so two carriers of the same mutation are never mated.",
    },
    de: {
      name: "Friesen-Zwergwuchs & Hydrocephalus",
      summary: "Zwei eigenständige rezessive Mutationen im KFPS-Stutbuch: unproportionierter Zwergwuchs (B4GALT7) sowie fetaler Wasserkopf (Hydrocephalus, B3GALNT2).",
      breeding: "Das KFPS testet Deckhengste verpflichtend und empfiehlt Stutentests, damit niemals zwei Träger derselben Mutation verpaart werden.",
    },
  },

  // Coat-Linked Conditions (cross-linked to /colours/calculator/)
  {
    id: "olws", group: "coat", code: "LWO / OLWS", gene: "EDNRB",
    modeEn: "Coat-linked recessive lethal", modeDe: "Fellfarben-gekoppelt rezessiv (tödlich)",
    breeds: ["american-paint", "quarter-horse", "american-miniature", "thoroughbred"],
    en: {
      name: "Overo Lethal White Syndrome (OLWS / Frame Overo)",
      summary: "One copy (N/O) produces the striking Frame Overo white pattern (and can hide invisibly on solid horses); two copies (O/O) cause an all-white foal with an undeveloped enteric nervous system that dies shortly after birth.",
      breeding: "Never breed two Frame Overo carriers together. Test all solid-coloured Paint/Quarter Horse breeding stock too—try our Foal Coat Colour Calculator to see the 25% O/O alert.",
    },
    de: {
      name: "Overo Lethal White Syndrom (OLWS / Frame Overo)",
      summary: "Eine Kopie (N/O) erzeugt die Frame-Overo-Scheckung (kann auch verdeckt bei einfarbigen Pferden vorkommen); zwei Kopien (O/O) führen zu rein weißen, nicht lebensfähigen Fohlen ohne Darmnerven.",
      breeding: "Niemals zwei Frame-Träger verpaaren! Auch scheinbar einfarbige Paint/Quarter-Zuchtpferde testen – im Fohlenfarben-Rechner wird das 25-%-Risiko direkt angezeigt.",
    },
  },
  {
    id: "mcoa-csnb", group: "coat", code: "MCOA & CSNB", gene: "PMEL17 (Silver) & TRPM1 (LP)",
    modeEn: "Coat-linked eye traits", modeDe: "Fellfarben-gekoppelte Augengene",
    breeds: ["rocky-mountain-horse", "icelandic", "black-forest-horse", "appaloosa", "knabstrupper"],
    en: {
      name: "Silver-Linked MCOA & Leopard-Linked Night Blindness (CSNB)",
      summary: "Two coat-colour alleles affect eye development: homozygous Silver (Z/Z on PMEL17) causes Multiple Congenital Ocular Anomalies (MCOA), while homozygous Leopard Complex (LP/LP on TRPM1) causes Congenital Stationary Night Blindness (CSNB).",
      breeding: "Avoid Silver × Silver and LP × LP matings when wishing to prevent homozygous ocular traits. Both are flagged automatically in our Foal Coat Colour Calculator.",
    },
    de: {
      name: "Silver-MCOA & Leopard-Nachtblindheit (CSNB)",
      summary: "Zwei Farballele beeinflussen die Augenentwicklung: reinerbiges Silver (Z/Z, PMEL17) verursacht Augenfehlbildungen (MCOA), reinerbiges Leopard Complex (LP/LP, TRPM1) angeborene Nachtblindheit (CSNB).",
      breeding: "Verpaarungen von Silver × Silver und LP × LP bewusst prüfen – beide Risiken werden automatisch in unserem Fohlenfarben-Rechner hervorgehoben.",
    },
  },
];

const GENETICS_HEALTH_SOURCES = [
  { labelEn: "UC Davis Veterinary Genetics Laboratory (VGL) — Horse Health & Disease Tests", labelDe: "UC Davis Veterinary Genetics Laboratory (VGL) — Gentests für Pferdekrankheiten", url: "https://vgl.ucdavis.edu/tests?field_species_target_id=266" },
  { labelEn: "AQHA — 6-Panel Genetic Health Testing Requirements", labelDe: "AQHA — Richtlinien zum 6-Panel-Gentest bei Quarter Horses", url: "https://www.aqha.com/" },
  { labelEn: "KFPS — Friesian Genetic Research (Dwarfism & Hydrocephalus)", labelDe: "KFPS — Genetik- und Zuchtprogramm für Friesen (Zwergwuchs & Hydrocephalus)", url: "https://kfps.nl/en/" },
  { labelEn: "Andersson, L. S. et al. (2013) — Equine Multiple Congenital Ocular Anomalies maps to PMEL17 (Silver), PLoS ONE", labelDe: "Andersson, L. S. et al. (2013) — MCOA beim Silver-Gen (PMEL17), PLoS ONE", url: "https://doi.org/10.1371/journal.pone.0075639" },
  { labelEn: "Bellone, R. R. et al. (2013) — Retroviral insertion in TRPM1 is associated with Leopard Complex & CSNB, PLoS ONE", labelDe: "Bellone, R. R. et al. (2013) — Leopard Complex (TRPM1) und Nachtblindheit (CSNB), PLoS ONE", url: "https://doi.org/10.1371/journal.pone.0078280" },
];

module.exports = { PANEL_GROUPS, GENETIC_CONDITIONS, GENETICS_HEALTH_SOURCES };
