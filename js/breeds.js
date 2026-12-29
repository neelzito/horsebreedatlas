/*
 * Horse breed data. Every figure has a source in `sources` (checked 2026-12-29).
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
  ];
  const hands = (cm) => { const i = Math.round(cm / 2.54); return `${Math.floor(i / 4)}.${i % 4}`; };
  const fmt = {
    height: (b) => `${b.height[0]}–${b.height[1]} cm (${hands(b.height[0])}–${hands(b.height[1])} hands)`,
    weight: (b) => b.weight ? `${b.weight[0]}–${b.weight[1]} kg` : "no sourced figure yet",
    hands,
  };
  root.HORSES = { BREEDS, fmt };
  if (typeof module !== "undefined") module.exports = root.HORSES;
})(typeof window !== "undefined" ? window : globalThis);
