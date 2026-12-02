import type { CharacterName } from "@/components/forest/characterArt";
import type { PublicCharacterName } from "@/components/forest/publicArt";

/**
 * The character catalog (spec 009 US-1, draft): every character the owner
 * asked for as the public around the field, in the owner's order, so each can
 * be approved. `existing` characters are already on the page (spec 001 US-4);
 * `new` ones are drawn in `publicArt.ts`.
 */
export type CatalogEntry =
  | { name: string; source: "existing"; key: CharacterName }
  | { name: string; source: "new"; key: PublicCharacterName };

const existing = (name: string, key: CharacterName): CatalogEntry => ({ name, source: "existing", key });
const drawn = (name: string, key: PublicCharacterName): CatalogEntry => ({ name, source: "new", key });

export const characterCatalog: CatalogEntry[] = [
  drawn("Iguana", "iguana"),
  existing("Owl", "owl"),
  drawn("Grasshopper", "grasshopper"),
  drawn("Puma", "puma"),
  drawn("Deer", "deer"),
  drawn("Sparrowhawk", "sparrowhawk"),
  drawn("Wild boar", "wild-boar"),
  drawn("Capybara", "capybara"),
  drawn("Koala", "koala"),
  drawn("Jaguar", "jaguar"),
  drawn("Raccoon", "raccoon"),
  drawn("Moose", "moose"),
  drawn("Emu", "emu"),
  drawn("Armadillo", "armadillo"),
  drawn("Meerkat", "meerkat"),
  existing("Bird", "bird"),
  existing("Bee", "bee"),
  drawn("Worm", "worm"),
  existing("Flower (daisy)", "daisy"),
  existing("Flower (tulip)", "tulip"),
  existing("Mushroom", "mushroom"),
  drawn("Monkey", "monkey"),
  drawn("Toucan", "toucan"),
  existing("Snail", "snail"),
  existing("Frog", "frog"),
  existing("Acorn", "acorn"),
  drawn("Lion", "lion"),
  existing("Tree", "face-tree"),
  drawn("Cat", "cat"),
  drawn("Fox", "fox"),
  drawn("Otter", "otter"),
  drawn("Dog", "dog"),
  drawn("Eagle", "eagle"),
  drawn("Squirrel", "squirrel"),
  drawn("Red squirrel", "red-squirrel"),
  drawn("Beetle", "beetle"),
  existing("Ladybug", "ladybug"),
  drawn("Seagull", "seagull"),
  drawn("Snake", "snake"),
  drawn("Bear", "bear"),
  drawn("Tiger", "tiger"),
  drawn("Scarlet macaw", "scarlet-macaw"),
  drawn("Blue-and-gold macaw", "blue-macaw"),
  drawn("Fireflies", "fireflies"),
  drawn("Praying mantis", "praying-mantis"),
  drawn("Wolf", "wolf"),
  drawn("Lynx", "lynx"),
];
