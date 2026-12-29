/*
 * Horse breed data. Every figure has a source in `sources` (checked 2026-12-29).
 * height [n, n] is an average; [null, n] is a limit with no stated minimum.
 * height: [min, max] cm at the withers. draw: the height the picture is scaled to.
 * weight: [min, max] kg, or null where no source was found.
 * country: for the later map explorer.
 */
(function (root) {
  const BREEDS = [
    {
      id: "shetland-pony", name: "Shetland pony", origin: "Shetland Islands, Scotland", country: "GB",
      height: [86, 107], draw: 97, weight: null,
      heightNote: "Range for a Standard Shetland. The society's limit is 107 cm (42 in); ponies of 86 cm (34 in) and under are Miniatures.",
      colours: ["Any horse colour except spotted"],
      about: "A small, deep-bodied pony with a thick mane and tail and a dense double coat in winter.",
      sources: [
        ["Shetland Pony Stud-Book Society: breed standard (height limit, colours)", "https://www.shetlandponystudbooksociety.co.uk/?p=238"],
        ["Shetland Pony Stud-Book Society: the pony today (Standard and Miniature)", "https://www.shetlandponystudbooksociety.co.uk/?p=232"],
        ["Wikipedia: Shetland pony (origin)", "https://en.wikipedia.org/wiki/Shetland_pony"],
      ],
    },
    {
      id: "arabian", name: "Arabian", origin: "Middle East, including the Arabian Peninsula", country: null,
      height: [145, 155], draw: 150, weight: [360, 450],
      heightNote: "Individual horses can be over or under this range.",
      colours: ["Bay", "Grey", "Chestnut", "Black", "Roan"],
      about: "A light riding horse, known for its dished face, arched neck and high tail carriage.",
      sources: [["Wikipedia: Arabian horse", "https://en.wikipedia.org/wiki/Arabian_horse"]],
    },
    {
      id: "friesian", name: "Friesian", origin: "Friesland, Netherlands", country: "NL",
      height: [152, 163], draw: 160, weight: [567, 658],
      heightNote: "The Dutch studbook (KFPS) aims for about 165 cm, above this typical range.",
      colours: ["Black"],
      about: "A black horse with a long, wavy mane and tail and feathering on the lower legs.",
      sources: [
        ["Wikipedia: Friesian horse (height, weight)", "https://en.wikipedia.org/wiki/Friesian_horse"],
        ["KFPS Royal Friesian: breeding goal (height target, colour)", "https://kfps.nl/fokdoel/"],
      ],
    },
    {
      id: "shire", name: "Shire", origin: "England", country: "GB",
      height: [163, 178], draw: 173, weight: [850, 1100],
      heightNote: "The society sets minimums only: 163 cm for mares, 173 cm for stallions. Grown stallions average about 178 cm. Weight is for stallions and geldings.",
      colours: ["Black", "Brown", "Bay", "Grey", "Roan (mares and geldings only)"],
      about: "A very large draught horse from England with long feathering on its legs.",
      sources: [
        ["Shire Horse Society: standard of points (height, colours)", "https://www.shire-horse.org.uk/breeding-shire-horses"],
        ["Wikipedia: Shire horse (weight, average height, origin)", "https://en.wikipedia.org/wiki/Shire_horse"],
      ],
    },
    {"id": "quarter-horse", "name": "Quarter Horse", "origin": "United States", "country": "US", "height": [142, 163], "draw": 152, "weight": null, "heightNote": "Some halter and hunter types grow to about 173 cm.", "colours": ["Nearly all colours; sorrel is the most common"], "about": "A compact, muscular American horse with powerful hindquarters.", "sources": [["Wikipedia: American Quarter Horse", "https://en.wikipedia.org/wiki/American_Quarter_Horse"]]},
    {"id": "thoroughbred", "name": "Thoroughbred", "origin": "England", "country": "GB", "height": [157, 173], "draw": 163, "weight": null, "heightNote": "They average about 163 cm (16 hands).", "colours": ["Bay", "Dark bay or brown", "Chestnut", "Black", "Grey", "rarely roan, palomino or white"], "about": "A lean, long-legged horse bred for racing.", "sources": [["Wikipedia: Thoroughbred", "https://en.wikipedia.org/wiki/Thoroughbred"]]},
    {"id": "andalusian", "name": "Andalusian", "origin": "Spain", "country": "ES", "height": [155, 155], "draw": 155, "weight": [412, 512], "heightNote": "This is an average, not a range. Weights are averages for mares and stallions.", "colours": ["Mostly grey or bay", "also black, dun, palomino or chestnut"], "about": "A compact Spanish horse with an arched neck and a long, thick mane.", "sources": [["Wikipedia: Andalusian horse", "https://en.wikipedia.org/wiki/Andalusian_horse"]]},
    {"id": "hanoverian", "name": "Hanoverian", "origin": "Germany", "country": "DE", "height": [160, 175], "draw": 168, "weight": null, "heightNote": "The studbook has no height requirement.", "colours": ["Chestnut", "Bay", "Black", "Grey"], "about": "A large German warmblood bred as a sport horse.", "sources": [["Wikipedia: Hanoverian horse", "https://en.wikipedia.org/wiki/Hanoverian_horse"]]},
    {"id": "holsteiner", "name": "Holsteiner", "origin": "Schleswig-Holstein, Germany", "country": "DE", "height": [163, 173], "draw": 168, "weight": null, "heightNote": "Approved stallions are at least 163 cm, mares at least 157 cm.", "colours": ["Mostly black, dark bay or brown", "Chestnut and grey are permitted"], "about": "A German warmblood known especially for show jumping.", "sources": [["Wikipedia: Holsteiner", "https://en.wikipedia.org/wiki/Holsteiner"]]},
    {"id": "trakehner", "name": "Trakehner", "origin": "East Prussia", "country": null, "height": [157, 173], "draw": 165, "weight": null, "heightNote": "", "colours": ["Any colour; bay, grey, chestnut and black are the most common"], "about": "A light, refined warmblood that began in East Prussia, now divided between Russia, Poland and Lithuania.", "sources": [["Wikipedia: Trakehner", "https://en.wikipedia.org/wiki/Trakehner"]]},
    {"id": "morgan", "name": "Morgan", "origin": "United States", "country": "US", "height": [145, 157], "draw": 152, "weight": null, "heightNote": "Some individuals are over or under this range.", "colours": ["Mostly bay, black or chestnut", "also grey, roan, dun and cream colours"], "about": "A compact, strong American horse with an upright neck.", "sources": [["Wikipedia: Morgan horse", "https://en.wikipedia.org/wiki/Morgan_horse"]]},
    {"id": "appaloosa", "name": "Appaloosa", "origin": "United States", "country": "US", "height": [142, 163], "draw": 152, "weight": [431, 567], "heightNote": "", "colours": ["Spotted patterns over one of several base colours"], "about": "An American horse known for its spotted coat.", "sources": [["Wikipedia: Appaloosa", "https://en.wikipedia.org/wiki/Appaloosa"]]},
    {"id": "american-paint", "name": "American Paint Horse", "origin": "United States", "country": "US", "height": [147, 157], "draw": 152, "weight": null, "heightNote": "", "colours": ["Patches of white with another colour", "Solid-coloured horses are registered separately"], "about": "A stock horse with a build close to the Quarter Horse and a patched coat.", "sources": [["Extension Horses: American Paint Horse (height)", "https://horses.extension.org/light-horse-breed-american-paint-horse/"], ["Wikipedia: American Paint Horse", "https://en.wikipedia.org/wiki/American_Paint_Horse"]]},
    {"id": "haflinger", "name": "Haflinger", "origin": "Austria and northern Italy", "country": "AT", "height": [137, 152], "draw": 145, "weight": null, "heightNote": "This is the height range breeders aim for today.", "colours": ["Chestnut, from light gold to liver, with a white or flaxen mane and tail"], "about": "A sturdy mountain horse with a golden coat and pale mane.", "sources": [["Wikipedia: Haflinger", "https://en.wikipedia.org/wiki/Haflinger"]]},
    {"id": "icelandic", "name": "Icelandic horse", "origin": "Iceland", "country": "IS", "height": [132, 142], "draw": 137, "weight": [330, 380], "heightNote": "An average range; individuals from 113 to 157 cm have been measured.", "colours": ["Many colours, including chestnut, dun, bay, black, grey, palomino, pinto and roan"], "about": "A small, stocky horse with a thick mane and tail.", "sources": [["Wikipedia: Icelandic horse", "https://en.wikipedia.org/wiki/Icelandic_horse"]]},
    {"id": "fjord", "name": "Fjord horse", "origin": "Norway", "country": "NO", "height": [135, 150], "draw": 142, "weight": [400, 500], "heightNote": "A recommended range; there is no upper or lower limit.", "colours": ["Dun, in several shades"], "about": "A small, strong Norwegian horse with a two-tone mane, often trimmed to stand upright.", "sources": [["Wikipedia: Fjord horse", "https://en.wikipedia.org/wiki/Fjord_horse"]]},
    {"id": "welsh-pony", "name": "Welsh Mountain Pony", "origin": "Wales", "country": "GB", "height": [null, 122], "draw": 117, "weight": null, "heightNote": "Section A of the Welsh studbook: not over 121.9 cm (12 hands). The society states no minimum.", "colours": ["Any colour except piebald and skewbald"], "about": "The smallest of the four Welsh pony and cob sections, with a small head and high-set tail.", "sources": [["Welsh Pony and Cob Society: Welsh Mountain Pony (height, colours)", "https://www.wpcs.uk.com/welsh-mountain-pony"], ["Wikipedia: Welsh Pony and Cob", "https://en.wikipedia.org/wiki/Welsh_Pony_and_Cob"]]},
    {"id": "connemara", "name": "Connemara pony", "origin": "Ireland", "country": "IE", "height": [128, 148], "draw": 138, "weight": null, "heightNote": "", "colours": ["Grey", "Black", "Brown", "Bay", "Dun", "Roan", "Chestnut", "Palomino", "Cream"], "about": "A sturdy, athletic pony from the west of Ireland.", "sources": [["Wikipedia: Connemara pony", "https://en.wikipedia.org/wiki/Connemara_pony"]]},
    {"id": "falabella", "name": "Falabella", "origin": "Argentina", "country": "AR", "height": [63, 86], "draw": 76, "weight": [70, 80], "heightNote": "", "colours": ["Mostly bay, brown or black", "less often pinto, palomino or spotted"], "about": "A very small horse from Argentina with the proportions of a larger one.", "sources": [["Wikipedia: Falabella", "https://en.wikipedia.org/wiki/Falabella"]]},
    {"id": "clydesdale", "name": "Clydesdale", "origin": "Scotland", "country": "GB", "height": [167, 183], "draw": 175, "weight": [700, 1000], "heightNote": "Some mature males are taller.", "colours": ["Usually bay, brown or roan, with white blaze and legs"], "about": "A tall Scottish draught horse with feathered legs.", "sources": [["Wikipedia: Clydesdale horse", "https://en.wikipedia.org/wiki/Clydesdale_horse"]]},
    {"id": "percheron", "name": "Percheron", "origin": "France", "country": "FR", "height": [155, 185], "draw": 170, "weight": [500, 1200], "heightNote": "The range in France. Height and weight differ widely between countries.", "colours": ["Grey", "Black"], "about": "A large French draught horse with clean legs.", "sources": [["Wikipedia: Percheron", "https://en.wikipedia.org/wiki/Percheron"]]},
    {"id": "belgian-draught", "name": "Belgian Draught", "origin": "Belgium", "country": "BE", "height": [163, 173], "draw": 168, "weight": [700, 900], "heightNote": "Weights are averages for mares and stallions.", "colours": ["Mostly roan", "also bay, chestnut, black or grey"], "about": "A very broad, heavy Belgian draught horse.", "sources": [["Wikipedia: Belgian Draught", "https://en.wikipedia.org/wiki/Belgian_Draught"]]},
    {"id": "akhal-teke", "name": "Akhal-Teke", "origin": "Turkmenistan", "country": "TM", "height": [144, 160], "draw": 155, "weight": [430, 500], "heightNote": "", "colours": ["Bay", "Dun", "Black", "Chestnut", "Grey", "Cream"], "about": "A slender horse from Turkmenistan, often with a metallic sheen to its coat.", "sources": [["Wikipedia: Akhal-Teke", "https://en.wikipedia.org/wiki/Akhal-Teke"]]},
    {"id": "gypsy-vanner", "name": "Gypsy Vanner", "origin": "Great Britain and Ireland", "country": "GB", "height": [132, 163], "draw": 142, "weight": null, "heightNote": "The range usually desired in the US and Australasia. Also called the Gypsy Horse or Gypsy Cob.", "colours": ["Usually piebald", "also skewbald or any solid colour"], "about": "A feathered cob with a very long mane, developed by Traveller and Romani breeders.", "sources": [["Wikipedia: Gypsy horse", "https://en.wikipedia.org/wiki/Gypsy_horse"]]},
  ];
  const hands = (cm) => { const i = Math.round(cm / 2.54); return `${Math.floor(i / 4)}.${i % 4}`; };
  const fmt = {
    height: (b) => {
      const [lo, hi] = b.height;
      if (lo === null) return `up to ${hi} cm (${hands(hi)} hands)`;
      if (lo === hi) return `about ${hi} cm (${hands(hi)} hands)`;
      return `${lo}–${hi} cm (${hands(lo)}–${hands(hi)} hands)`;
    },
    weight: (b) => b.weight ? `${b.weight[0]}–${b.weight[1]} kg` : "no sourced figure yet",
    hands,
  };
  root.HORSES = { BREEDS, fmt };
  if (typeof module !== "undefined") module.exports = root.HORSES;
})(typeof window !== "undefined" ? window : globalThis);
