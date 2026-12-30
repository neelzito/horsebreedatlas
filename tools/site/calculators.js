/*
 * Practical Rider Calculators Suite metadata & reference tables (EN + DE)
 * for /calculators/ & /de/rechner/.
 * Formulas cite primary equine science references:
 * - Carroll & Huntington (1988), Equine Veterinary Journal 20(1):41-45 (weight estimation)
 * - Powell et al. (2008), J. Equine Vet. Sci. 28(1):28-33 & Dyson et al. (2020) (rider weight ratio)
 * - FEI Veterinary Regulations (148 cm / 14.2 hh unshod pony cutoff)
 * - Muylle et al. (1996) / AAEP (dental aging milestones)
 */

const RUG_SIZES = [
  { eu: 85,  us: 51, uk: "4'3\"",  chestCm: 130, exampleEn: "Falabella / Miniature", exampleDe: "Falabella / Miniaturpferd" },
  { eu: 95,  us: 54, uk: "4'6\"",  chestCm: 137, exampleEn: "Shetland Pony", exampleDe: "Shetlandpony" },
  { eu: 105, us: 57, uk: "4'9\"",  chestCm: 145, exampleEn: "Large Shetland / Welsh Sec A", exampleDe: "Großes Shetland / Welsh A" },
  { eu: 115, us: 63, uk: "5'3\"",  chestCm: 160, exampleEn: "Dartmoor / Exmoor / Welsh B", exampleDe: "Dartmoor / Exmoor / Welsh B" },
  { eu: 125, us: 69, uk: "5'9\"",  chestCm: 175, exampleEn: "Icelandic / Connemara / Haflinger", exampleDe: "Islandpferd / Connemara / Haflinger" },
  { eu: 135, us: 72, uk: "6'0\"",  chestCm: 183, exampleEn: "Arabian / Fjord / Small Quarter Horse", exampleDe: "Araber / Fjordpferd / kleines Quarter Horse" },
  { eu: 145, us: 78, uk: "6'6\"",  chestCm: 198, exampleEn: "Quarter Horse / Thoroughbred / Andalusian", exampleDe: "Quarter Horse / Vollblut / Andalusier" },
  { eu: 155, us: 81, uk: "6'9\"",  chestCm: 206, exampleEn: "Hanoverian / KWPN / Friesian", exampleDe: "Hannoveraner / KWPN / Friese" },
  { eu: 165, us: 84, uk: "7'0\"",  chestCm: 213, exampleEn: "Tall Warmblood / Percheron", exampleDe: "Großes Warmblut / Percheron" },
  { eu: 175, us: 87, uk: "7'3\"",  chestCm: 221, exampleEn: "Shire / Clydesdale / Belgian Draught", exampleDe: "Shire / Clydesdale / Belgisches Kaltblut" },
];

const CALC_SOURCES = [
  {
    labelEn: "Carroll, C. L. & Huntington, P. J. (1988) — Body condition scoring and weight estimation of horses, Equine Veterinary Journal 20(1):41–45",
    labelDe: "Carroll, C. L. & Huntington, P. J. (1988) — Gewichtsschätzung bei Pferden, Equine Veterinary Journal 20(1):41–45",
    url: "https://doi.org/10.1111/j.2042-3306.1988.tb01451.x",
  },
  {
    labelEn: "Powell, D. M. et al. (2008) — Evaluation of indicators of weight-carrying ability of light riding horses, Journal of Equine Veterinary Science 28(1):28–33",
    labelDe: "Powell, D. M. et al. (2008) — Tragfähigkeit leichter Reitpferde (15–20-%-Richtwert), Journal of Equine Veterinary Science 28(1):28–33",
    url: "https://doi.org/10.1016/j.jevs.2007.11.008",
  },
  {
    labelEn: "Dyson, S. et al. (2020) — The influence of rider:horse bodyweight ratio on equine gait and behaviour, Equine Veterinary Education 32(S10):52–60",
    labelDe: "Dyson, S. et al. (2020) — Einfluss des Reiter-Pferd-Gewichtsverhältnisses auf Gang & Verhalten, Equine Veterinary Education 32(S10):52–60",
    url: "https://doi.org/10.1111/eve.13085",
  },
  {
    labelEn: "FEI Pony Measuring Regulations (148 cm / 14.2 hh unshod cutoff)",
    labelDe: "FEI-Messreglement für Ponys (Grenze 148 cm ohne Eisen)",
    url: "https://inside.fei.org/fei/your-role/veterinarians/welfare/pony-measuring",
  },
  {
    labelEn: "Muylle, S., Simoens, P. & Lauwers, H. (1996) — Ageing horses by an examination of their incisor teeth: an (im)possible task?, Veterinary Record 138(13):295–301",
    labelDe: "Muylle, S., Simoens, P. & Lauwers, H. (1996) — Altersbestimmung anhand der Schneidezähne, Veterinary Record 138(13):295–301",
    url: "https://doi.org/10.1136/vr.138.13.295",
  },
];

module.exports = { RUG_SIZES, CALC_SOURCES };
