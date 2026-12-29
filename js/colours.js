/*
 * Coat colours. `match` finds the colour in a breed's `colours` list in breeds.js.
 * Sources checked 2026-12-29. Pictures: tools/gen_colours.py (one horse, recoloured).
 */
const COLOURS = [
  { id: "bay", name: "Bay", match: /\bbay\b/i, wiki: "Bay_(horse)",
    text: "A reddish-brown or brown body with black points: the mane, tail, ear edges and lower legs.",
    tell: "No black points, no bay. White markings can cover part of the black without changing the colour. It is one of the most common colours." },
  { id: "chestnut", name: "Chestnut", match: /chestnut|sorrel/i, wiki: "Chestnut_(horse_color)",
    text: "A reddish to brown coat, with a mane and tail of the same colour or lighter.",
    tell: "A chestnut has no truly black hair. That is the difference from a bay. Shades run from very light to nearly black." },
  { id: "black", name: "Black", match: /\bblack\b(?!.*mane)/i, wiki: "Black_horse",
    text: "The whole coat is black, with dark eyes and black skin.",
    tell: "Dark bays and chestnuts are often mistaken for black; the hair around the eyes and muzzle shows the difference. Sun and sweat can fade a black coat." },
  { id: "grey", name: "Grey", match: /gr[ae]y/i, wiki: "Gray_horse",
    text: "White hairs gradually replace the coloured ones as the horse ages, usually over dark skin.",
    tell: "A grey is born another colour and lightens over the years, often through a dappled stage. Most end up nearly white." },
  { id: "palomino", name: "Palomino", match: /palomino/i, wiki: "Palomino",
    text: "A gold coat with a white mane and tail.",
    tell: "Genetically, a palomino is a chestnut with one copy of the cream gene. Two palominos do not always have a palomino foal." },
  { id: "buckskin", name: "Buckskin", match: /buckskin/i, wiki: "Cream_gene",
    text: "A tan or golden body with a black mane, tail and lower legs.",
    tell: "A buckskin is a bay with one copy of the cream gene. Unlike a dun, it does not need a dark stripe down the back." },
  { id: "dun", name: "Dun", match: /\bdun\b/i, wiki: "Dun_gene",
    text: "A lightened body colour with darker points and a dark stripe down the middle of the back.",
    tell: "Look for the back stripe, and often faint stripes on the legs or across the shoulders. These are the markings of wild horses." },
  { id: "roan", name: "Roan", match: /\broan\b/i, wiki: "Roan_(horse)",
    text: "An even mixture of coloured and white hairs on the body, while head and legs usually stay darker.",
    tell: "Unlike a grey, a roan does not get steadily lighter with age. The coat can look bluish or pinkish." },
  { id: "cremello", name: "Cremello", match: /cremello|\bcream\b/i, wiki: "Cream_gene",
    text: "A very pale cream coat with pink skin and blue eyes.",
    tell: "A cremello is a chestnut with two copies of the cream gene. It is not a white horse." },
  { id: "pinto", name: "Pinto", match: /pinto|piebald|skewbald|patches/i, wiki: "Pinto_horse",
    text: "Large patches of white combined with any other colour.",
    tell: "In British English, black and white is called piebald and other colour with white is skewbald. There are several patterns, such as tobiano." },
  { id: "leopard-spotted", name: "Leopard spotted", match: /spotted/i, wiki: "Leopard_complex",
    text: "Dark spots on a white coat, one of a family of patterns that also includes scattered white hairs.",
    tell: "Spotted horses often have mottled skin, striped hooves and a visible white around the eye. The Appaloosa is the best-known example." },
];
// Breeds whose list is "any colour" or names exceptions aren't matched by word.
const anyColour = (b) => /^(any|nearly all)/i.test(b.colours[0]);
const breedsIn = (c, breeds) => breeds.filter((b) => !anyColour(b) && b.colours.some((x) => c.match.test(x)));
const NO_PATTERNS = ["welsh-pony-b", "welsh-cob", "new-forest-pony", "bavarian-warmblood", "swedish-warmblood", "danish-warmblood", "irish-sport-horse", "wielkopolski", "lusitano", "rocky-mountain-horse", "azteca"];
const NO_SPOTS = ["american-shetland", "chincoteague-pony", "american-saddlebred", "tennessee-walking-horse", "missouri-fox-trotter", "paso-fino", "mangalarga-marchador", "marwari", "australian-stock-horse", "mongolian"];
// Breeds that accept most colours, leaving out the ones they don't come in.
const mayAlso = (c, breeds) => breeds.filter((b) => anyColour(b) && !(
  (c.id === "pinto" && ["welsh-pony", "quarter-horse", "trakehner", ...NO_PATTERNS].includes(b.id)) ||
  (c.id === "cremello" && b.id === "new-forest-pony") ||
  (c.id === "leopard-spotted" && ["shetland-pony", "quarter-horse", "trakehner", ...NO_PATTERNS, ...NO_SPOTS].includes(b.id))));
if (typeof module !== "undefined") module.exports = { COLOURS, breedsIn, mayAlso };
