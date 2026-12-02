import { PixelCanvas, sprite, type Token } from "../pixel/canvas";
import { cheeks, eye, eyes, grin, smile } from "./face";

/**
 * The public around the soccer field (spec 009, draft): new forest characters
 * in the same style as the first sixteen (`characterArt.ts`): shaded shapes
 * lit from the top left, a dark-wood outline, then an exaggerated "enchanted"
 * face — big pie-cut eyes, brows, grins and blushing cheeks.
 */

type Ramp = readonly Token[];
const WOOD: Ramp = ["wood-800", "wood-700", "wood-600", "wood-500", "wood-400"];
const DARK_WOOD: Ramp = ["wood-900", "wood-800", "wood-700", "wood-600"];
const LIGHT_WOOD: Ramp = ["wood-600", "wood-500", "wood-400", "wood-300", "wood-200"];
const SKIN: Ramp = ["skin-800", "skin-700", "skin-600", "skin-500", "skin-400"];
const GOLD: Ramp = ["gold-800", "gold-700", "gold-600", "gold-500", "gold-400"];
const ORANGE: Ramp = ["red-800", "red-700", "red-600", "red-500", "red-400"];
const FOX: Ramp = ["skin-800", "red-700", "red-500", "red-400"];
const TIGER: Ramp = ["red-800", "red-700", "red-500", "gold-600", "gold-500"];
const PAPER: Ramp = ["paper-500", "paper-400", "paper-300", "paper-200", "paper-100"];
const STONE: Ramp = ["stone-800", "stone-700", "stone-600", "stone-500", "stone-400"];
const LIGHT_STONE: Ramp = ["stone-600", "stone-500", "stone-400", "stone-300", "stone-200"];
const DARK: Ramp = ["ink", "stone-900", "stone-800", "stone-700"];
const GREEN: Ramp = ["leaf-700", "leaf-600", "leaf-500", "leaf-400", "leaf-300", "leaf-200"];
const GRASS: Ramp = ["grass-800", "grass-700", "grass-600", "grass-500", "grass-400", "grass-300"];
const BLUE: Ramp = ["water-800", "water-700", "water-600", "water-500", "water-400"];
const PINK: Ramp = ["pink-700", "pink-500", "pink-300"];
const VIOLET: Ramp = ["violet-800", "violet-600", "violet-400"];
const WING: Ramp = ["water-400", "water-300", "water-200", "paper-100"];

const OUTLINE: Token = "wood-900";

/** Builds a character: `body` paints the shapes, then the outline, then `face`. */
function character(
  width: number,
  height: number,
  body: (c: PixelCanvas) => void,
  face: (c: PixelCanvas) => void,
) {
  const c = new PixelCanvas(width, height);
  body(c);
  c.outline(OUTLINE);
  face(c);
  return sprite(c);
}

/* ------------------------------------------------------------------ */
/* Mammals: one sitting, front-facing template with many variations.   */
/* ------------------------------------------------------------------ */

type Ears = "pointy" | "round" | "tufted" | "big-round" | "small" | "long" | "none";
type Tail = "bushy" | "long" | "ringed" | "short" | "curly" | "tuft" | "none";

type MammalOptions = {
  body: Ramp;
  /** Belly and muzzle. */
  light?: Ramp;
  ears?: Ears;
  /** Inner-ear colour. */
  inner?: Token;
  tail?: Tail;
  tailRamp?: Ramp;
  /** Extra rows above the head (for antlers, tall ears). */
  top?: number;
  /** Extra columns on each side (wide antlers, manes). */
  side?: number;
  /** Painted first, behind the head and body (manes, antlers, wings). */
  behind?: (c: PixelCanvas, o: Origin) => void;
  /** Painted on the body before the outline (stripes, spots, masks). */
  markings?: (c: PixelCanvas, o: Origin) => void;
  brow?: "angry" | "worried" | "none";
  look?: -1 | 0 | 1;
  mouth?: "grin" | "smile" | "fangs" | "tusks" | "buck";
  blush?: boolean;
  nose?: Token;
  /** Painted after the face (whiskers, glints). */
  after?: (c: PixelCanvas, o: Origin) => void;
};

/** The template's origin: where its 28 × 30 box starts on the canvas. */
type Origin = { x: number; y: number };

function mammal(o: MammalOptions) {
  const top = o.top ?? 0;
  const side = o.side ?? 0;
  const W = 28 + side * 2;
  const H = 30 + top;
  const at: Origin = { x: side, y: top };
  const X = (x: number) => x + at.x;
  const Y = (y: number) => y + at.y;
  const light = o.light ?? PAPER;
  const tailRamp = o.tailRamp ?? o.body;
  return character(
    W,
    H,
    (c) => {
      o.behind?.(c, at);
      // Tail, curling up on the right.
      switch (o.tail ?? "short") {
        case "bushy":
          c.ball(X(24), Y(18), 4, 7, tailRamp).ball(X(23), Y(11), 3.5, 3.5, tailRamp);
          break;
        case "long":
          c.stroke(X(20), Y(27), X(25), Y(22), 0.8, tailRamp[1]).stroke(X(25), Y(22), X(26), Y(14), 0.8, tailRamp[1]);
          break;
        case "ringed":
          for (let i = 0; i < 6; i++) c.disc(X(21 + i * 0.9), Y(26 - i * 2.2), 1.8, i % 2 ? "ink" : tailRamp[3]);
          break;
        case "curly":
          c.stroke(X(21), Y(25), X(24), Y(24), 0.7, tailRamp[2]).stroke(X(24), Y(24), X(24), Y(21), 0.7, tailRamp[2]).stroke(X(24), Y(21), X(22), Y(21), 0.7, tailRamp[2]);
          break;
        case "tuft":
          c.stroke(X(20), Y(27), X(25), Y(20), 0.7, tailRamp[1]);
          c.ball(X(25), Y(18), 1.8, 2.2, DARK_WOOD);
          break;
        case "none":
          break;
        default:
          c.ball(X(22), Y(26), 2.2, 1.8, tailRamp);
      }
      // Body and belly, feet.
      c.ball(X(14), Y(22), 8, 7, o.body);
      c.ball(X(14), Y(23), 4.5, 5, light);
      c.ball(X(9), Y(28), 2.5, 1.5, o.body).ball(X(19), Y(28), 2.5, 1.5, o.body);
      // Ears, behind the head.
      const inner = o.inner ?? "pink-300";
      switch (o.ears ?? "pointy") {
        case "pointy":
          c.stamp(["k....", "kk...", "kik..", "kiik.", "kkkkk"], { k: o.body[2], i: inner }, X(5), Y(1));
          c.stamp(["....k", "...kk", "..kik", ".kiik", "kkkkk"], { k: o.body[1], i: inner }, X(18), Y(1));
          break;
        case "tufted":
          c.stamp(["k.....", "k.....", "kk....", "kik...", "kiik..", "kkkkk."], { k: o.body[2], i: inner }, X(5), Y(-1));
          c.stamp([".....k", ".....k", "....kk", "...kik", "..kiik", ".kkkkk"], { k: o.body[1], i: inner }, X(17), Y(-1));
          c.set(X(5), Y(-2), "ink").set(X(22), Y(-2), "ink");
          break;
        case "round":
          c.ball(X(6), Y(4), 3, 3, o.body).ball(X(22), Y(4), 3, 3, o.body);
          c.disc(X(6), Y(4), 1.3, inner).disc(X(22), Y(4), 1.3, inner);
          break;
        case "big-round":
          c.ball(X(4), Y(6), 5, 5, o.body).ball(X(24), Y(6), 5, 5, o.body);
          c.ball(X(4), Y(6), 3, 3, light).ball(X(24), Y(6), 3, 3, light);
          break;
        case "small":
          c.ball(X(7), Y(4), 2, 2, o.body).ball(X(21), Y(4), 2, 2, o.body);
          break;
        case "long":
          c.ball(X(4), Y(7), 4.5, 2, o.body).ball(X(24), Y(7), 4.5, 2, o.body);
          c.rect(X(1), Y(7), 5, 1, inner).rect(X(23), Y(7), 5, 1, inner);
          break;
        default:
      }
      // Head and muzzle.
      c.ball(X(14), Y(11), 8, 7, o.body);
      c.ball(X(14), Y(15), 4.5, 2.8, light);
      o.markings?.(c, at);
    },
    (c) => {
      eyes(c, X(8), Y(7), 4, { w: 4, h: 4, brow: o.brow ?? "none", look: o.look ?? 0 });
      c.rect(X(13), Y(13), 2, 1, o.nose ?? "ink");
      switch (o.mouth ?? "smile") {
        case "grin":
          grin(c, X(10), Y(14), 8);
          break;
        case "fangs":
          c.rect(X(11), Y(15), 6, 1, "ink").set(X(11), Y(16), "paper-100").set(X(16), Y(16), "paper-100");
          break;
        case "tusks":
          grin(c, X(10), Y(14), 8);
          c.set(X(9), Y(13), "paper-100").set(X(9), Y(12), "paper-100").set(X(18), Y(13), "paper-100").set(X(18), Y(12), "paper-100");
          break;
        case "buck":
          c.rect(X(12), Y(15), 4, 1, "ink").rect(X(13), Y(16), 2, 2, "paper-100");
          break;
        default:
          smile(c, X(12), Y(15), 4);
      }
      if (o.blush ?? true) cheeks(c, X(7), X(19), Y(13));
      o.after?.(c, at);
    },
  );
}

/** Whiskers on both sides of the muzzle. */
const whiskers = (c: PixelCanvas, o: Origin) => {
  c.line(o.x + 4, o.y + 13, o.x + 8, o.y + 14, "stone-300").line(o.x + 4, o.y + 16, o.x + 8, o.y + 15, "stone-300");
  c.line(o.x + 20, o.y + 14, o.x + 24, o.y + 13, "stone-300").line(o.x + 20, o.y + 15, o.x + 24, o.y + 16, "stone-300");
};

/** Stripes across head and body. */
const stripes = (token: Token) => (c: PixelCanvas, o: Origin) => {
  for (const [x, y] of [[8, 5], [19, 5], [14, 4], [6, 20], [21, 20], [7, 24], [20, 24], [10, 17], [18, 17]])
    c.tint(o.x + x, o.y + y, token).tint(o.x + x + 1, o.y + y + 1, token).tint(o.x + x, o.y + y + 1, token);
};

/** Rosettes or spots over the coat. */
const spots = (token: Token, ring?: Token) => (c: PixelCanvas, o: Origin) => {
  for (const [x, y] of [[7, 6], [20, 6], [14, 5], [7, 19], [20, 19], [10, 26], [18, 26], [5, 23], [23, 23]]) {
    c.tint(o.x + x, o.y + y, token).tint(o.x + x + 1, o.y + y, token);
    if (ring) c.tint(o.x + x, o.y + y + 1, ring).tint(o.x + x + 1, o.y + y + 1, ring);
  }
};

/** A puma: tawny, calm and confident, with a soft smile. */
const puma = mammal({ body: SKIN, light: PAPER, ears: "round", inner: "skin-700", tail: "long", look: 1, after: whiskers });

/** A jaguar: golden with dark rosettes and a fierce grin. */
const jaguar = mammal({
  body: GOLD,
  light: PAPER,
  ears: "round",
  inner: "gold-800",
  tail: "long",
  brow: "angry",
  mouth: "fangs",
  markings: spots("wood-800", "gold-700"),
  after: whiskers,
});

/** A lion: a big, shaggy mane and a proud grin. */
const lion = mammal({
  body: GOLD,
  light: PAPER,
  ears: "round",
  inner: "gold-800",
  tail: "tuft",
  side: 3,
  top: 2,
  brow: "angry",
  mouth: "grin",
  behind: (c, o) => {
    const mane = ["wood-800", "wood-700", "wood-600", "skin-600", "skin-500"];
    c.ball(o.x + 14, o.y + 11, 13, 12, mane);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      c.ball(o.x + 14 + Math.cos(a) * 12, o.y + 11 + Math.sin(a) * 11, 2.2, 2.2, mane);
    }
  },
});

/** A tiger: orange with ink stripes and an angry, toothy grin. */
const tiger = mammal({
  body: TIGER,
  light: PAPER,
  ears: "round",
  inner: "paper-200",
  tail: "ringed",
  tailRamp: TIGER,
  brow: "angry",
  mouth: "grin",
  markings: stripes("ink"),
  after: whiskers,
});

/** A cat: grey tabby, curious, looking sideways. */
const cat = mammal({ body: LIGHT_STONE, light: PAPER, ears: "pointy", tail: "long", look: -1, markings: stripes("stone-600"), after: whiskers });

/** A fox: russet with a white muzzle and a fluffy white-tipped tail. */
const fox = mammal({
  body: FOX,
  light: PAPER,
  ears: "pointy",
  inner: "paper-300",
  tail: "bushy",
  look: 1,
  mouth: "grin",
  after: (c, o) => {
    c.rect(o.x + 23, o.y + 9, 3, 2, "paper-100");
  },
});

/** A dog: a happy pup with floppy ears and its tongue out. */
const dog = mammal({
  body: LIGHT_WOOD,
  light: PAPER,
  ears: "long",
  inner: "wood-600",
  tail: "curly",
  after: (c, o) => {
    c.rect(o.x + 13, o.y + 16, 2, 2, "red-500");
  },
});

/** A wolf: grey, howling-proud, with a sly grin. */
const wolf = mammal({ body: STONE, light: LIGHT_STONE, ears: "pointy", inner: "stone-800", tail: "bushy", brow: "angry", mouth: "fangs" });

/** A lynx: tufted ears, spotted coat and a short tail. */
const lynx = mammal({
  body: SKIN,
  light: PAPER,
  ears: "tufted",
  inner: "paper-300",
  tail: "short",
  top: 3,
  brow: "worried",
  markings: spots("skin-700"),
  after: whiskers,
});

/** A bear: big, brown and grinning, with round ears. */
const bear = mammal({ body: WOOD, light: LIGHT_WOOD, ears: "round", inner: "wood-400", tail: "none", mouth: "grin" });

/** A koala: fluffy grey ears and a big dark nose. */
const koala = mammal({
  body: LIGHT_STONE,
  light: PAPER,
  ears: "big-round",
  tail: "none",
  look: 0,
  after: (c, o) => {
    c.rect(o.x + 12, o.y + 11, 4, 3, "ink").set(o.x + 13, o.y + 11, "stone-600");
  },
});

/** A raccoon: a bandit mask, a ringed tail and a mischievous grin. */
const raccoon = mammal({
  body: LIGHT_STONE,
  light: PAPER,
  ears: "pointy",
  inner: "stone-800",
  tail: "ringed",
  tailRamp: LIGHT_STONE,
  mouth: "grin",
  markings: (c, o) => {
    c.rect(o.x + 6, o.y + 7, 16, 5, "stone-800");
    c.rect(o.x + 13, o.y + 4, 2, 3, "stone-700");
  },
});

/** A squirrel: a big curled tail and buck teeth. */
const squirrel = mammal({ body: WOOD, light: PAPER, ears: "tufted", inner: "wood-500", tail: "bushy", top: 3, mouth: "buck", look: 1 });

/** A red squirrel: fiery red with tufted ears and buck teeth. */
const redSquirrel = mammal({ body: ORANGE, light: PAPER, ears: "tufted", inner: "red-400", tail: "bushy", top: 3, mouth: "buck", look: -1 });

/** A capybara: square, sleepy and very relaxed. */
const capybara = mammal({
  body: SKIN,
  light: SKIN,
  ears: "small",
  tail: "none",
  brow: "worried",
  mouth: "smile",
  markings: (c, o) => {
    // A blunt, square snout.
    c.rect(o.x + 8, o.y + 12, 12, 6, "skin-600").rect(o.x + 8, o.y + 12, 12, 1, "skin-500");
  },
  after: (c, o) => {
    // Half-closed, sleepy lids.
    c.rect(o.x + 8, o.y + 7, 4, 2, "skin-600").rect(o.x + 16, o.y + 7, 4, 2, "skin-600");
  },
});

/** A monkey: a cheeky grin, a heart-shaped face and a curly tail. */
const monkey = mammal({
  body: DARK_WOOD,
  light: SKIN,
  ears: "big-round",
  tail: "curly",
  tailRamp: DARK_WOOD,
  mouth: "grin",
  markings: (c, o) => {
    // A pale, heart-shaped face.
    const face = ["skin-500", "skin-400", "paper-300", "paper-200"];
    c.ball(o.x + 10.5, o.y + 9.5, 4, 4, face).ball(o.x + 17.5, o.y + 9.5, 4, 4, face);
    c.ball(o.x + 14, o.y + 14, 6, 3.5, face);
  },
});

/** An otter: sleek brown with a pale face and whiskers. */
const otter = mammal({ body: DARK_WOOD, light: LIGHT_WOOD, ears: "small", tail: "long", tailRamp: DARK_WOOD, look: 1, after: whiskers });

/** A meerkat: on lookout, with dark eye patches. */
const meerkat = mammal({
  body: SKIN,
  light: PAPER,
  ears: "small",
  tail: "long",
  brow: "worried",
  look: -1,
  markings: (c, o) => {
    c.rect(o.x + 7, o.y + 7, 6, 5, "skin-800").rect(o.x + 15, o.y + 7, 6, 5, "skin-800");
  },
});

/** A wild boar: dark bristly hair, a big snout and tusks. */
const boar = mammal({
  body: DARK_WOOD,
  light: WOOD,
  ears: "pointy",
  inner: "wood-600",
  tail: "curly",
  brow: "angry",
  mouth: "tusks",
  markings: (c, o) => {
    for (let x = 9; x < 20; x += 2) c.set(o.x + x, o.y + 3, "wood-900").set(o.x + x + 1, o.y + 2, "wood-900");
    c.ball(o.x + 14, o.y + 13, 3.5, 2.5, ["pink-700", "pink-500", "pink-300"]);
  },
  nose: "pink-700",
});

/** Antlers: a few tines branching up and out. */
function antlers(c: PixelCanvas, cx: number, base: number, spread: number, token: Token) {
  for (const s of [-1, 1]) {
    c.stroke(cx + s * 4, base, cx + s * (4 + spread), base - 7, 0.6, token);
    c.stroke(cx + s * (2 + spread / 2), base - 3, cx + s * (1 + spread / 2), base - 8, 0.5, token);
    c.stroke(cx + s * (4 + spread * 0.75), base - 5, cx + s * (6 + spread), base - 9, 0.5, token);
  }
}

/** A deer: a fawn with white spots and small antlers. */
const deer = mammal({
  body: SKIN,
  light: PAPER,
  ears: "long",
  inner: "paper-300",
  tail: "short",
  top: 8,
  look: 1,
  behind: (c, o) => antlers(c, o.x + 14, o.y + 4, 5, "wood-400"),
  markings: spots("paper-200"),
});

/** A moose: huge palm-shaped antlers and a droopy nose. */
const moose = mammal({
  body: DARK_WOOD,
  light: WOOD,
  ears: "long",
  inner: "wood-600",
  tail: "none",
  top: 9,
  side: 6,
  brow: "worried",
  mouth: "grin",
  behind: (c, o) => {
    for (const s of [-1, 1]) {
      const cx = o.x + 14 + s * 12;
      c.ball(cx, o.y - 3, 6, 4, LIGHT_WOOD);
      for (let i = 0; i < 4; i++) c.set(cx + s * (i * 2 - 3), o.y - 8, "wood-300");
      c.stroke(o.x + 14 + s * 4, o.y + 4, cx - s * 2, o.y - 1, 0.7, "wood-400");
    }
  },
  markings: (c, o) => {
    c.ball(o.x + 14, o.y + 15, 5.5, 3.5, WOOD);
  },
});

/* ------------------------------------------------------------------ */
/* Birds: a perched, front-facing template.                            */
/* ------------------------------------------------------------------ */

type BirdOptions = {
  body: Ramp;
  belly: Ramp;
  wing?: Ramp;
  beak: "hook" | "short" | "long" | "toucan" | "flat";
  beakColor?: Token;
  crest?: Token;
  brow?: "angry" | "worried" | "none";
  look?: -1 | 0 | 1;
  extra?: (c: PixelCanvas) => void;
  blush?: boolean;
  tail?: Ramp;
};

function perched(o: BirdOptions) {
  return character(
    28,
    30,
    (c) => {
      if (o.tail) c.stamp(["tttt", ".ttt", "..tt"], { t: o.tail[1] }, 12, 26);
      if (o.crest) c.stamp(["..c.c", ".ccc.", "ccc.."], { c: o.crest }, 11, 0);
      c.ball(14, 18, 9, 9, o.body);
      c.ball(14, 20, 5.5, 6.5, o.belly);
      const wing = o.wing ?? o.body;
      c.ball(5, 18, 3, 6.5, wing).ball(23, 18, 3, 6.5, wing);
      c.ball(14, 9, 7.5, 6.5, o.body);
      c.rect(10, 27, 1, 3, "gold-700").rect(17, 27, 1, 3, "gold-700");
      c.rect(9, 29, 3, 1, "gold-700").rect(16, 29, 3, 1, "gold-700");
      o.extra?.(c);
    },
    (c) => {
      eyes(c, 8, 6, 4, { w: 4, h: 4, brow: o.brow ?? "none", look: o.look ?? 0 });
      const b = o.beakColor ?? "gold-600";
      switch (o.beak) {
        case "hook":
          c.stamp(["bbb", "bbb", ".bb", "..b"], { b }, 13, 11);
          c.set(13, 11, "gold-700");
          break;
        case "long":
          c.stamp(["bbbb", ".bbb", "..bb", "...b"], { b }, 12, 11);
          break;
        case "toucan":
          c.stamp(["bbbbbbbb", "obbbbbbbb", "ooobbbbbb", ".oooooo"], { b, o: "red-600" }, 12, 10);
          c.set(20, 13, "ink");
          break;
        case "flat":
          c.rect(11, 12, 6, 2, b).rect(12, 14, 4, 1, b);
          break;
        default:
          c.stamp(["bb", "bb", ".b"], { b }, 13, 11);
      }
      if (o.blush ?? true) cheeks(c, 7, 19, 11);
    },
  );
}

/** A sparrowhawk: barred chest, hooked beak and a fierce stare. */
const sparrowhawk = perched({
  body: STONE,
  belly: PAPER,
  beak: "hook",
  beakColor: "stone-900",
  brow: "angry",
  blush: false,
  tail: STONE,
  extra: (c) => {
    for (let y = 16; y < 26; y += 2) for (let x = 10; x < 19; x += 3) c.tint(x, y, "skin-600").tint(x + 1, y, "skin-600");
  },
});

/** A bald eagle: white head, brown body, a yellow hooked beak. */
const eagle = perched({
  body: DARK_WOOD,
  belly: WOOD,
  beak: "hook",
  beakColor: "gold-600",
  brow: "angry",
  blush: false,
  tail: PAPER,
  extra: (c) => c.ball(14, 9, 7.5, 6.5, PAPER),
});

/** A seagull: white and grey, with a red-spotted yellow beak. */
const seagull = perched({
  body: PAPER,
  belly: PAPER,
  wing: LIGHT_STONE,
  beak: "long",
  beakColor: "gold-600",
  look: -1,
  tail: DARK,
  extra: (c) => c.set(15, 14, "red-600"),
});

/** A toucan: black, white throat, a huge orange beak. */
const toucan = perched({
  body: DARK,
  belly: PAPER,
  beak: "toucan",
  beakColor: "gold-500",
  look: 1,
  tail: DARK,
});

/** A scarlet macaw: red with blue and yellow wings. */
const macaw = perched({
  body: ORANGE,
  belly: ORANGE,
  wing: BLUE,
  beak: "hook",
  beakColor: "paper-200",
  crest: "red-500",
  tail: BLUE,
  extra: (c) => {
    c.ball(5, 15, 2.5, 2.5, GOLD).ball(23, 15, 2.5, 2.5, GOLD);
    c.rect(8, 6, 4, 6, "paper-100").rect(16, 6, 4, 6, "paper-100");
  },
});

/** A blue macaw: blue and gold. */
const blueMacaw = perched({
  body: BLUE,
  belly: GOLD,
  wing: BLUE,
  beak: "hook",
  beakColor: "ink",
  crest: "water-500",
  look: -1,
  tail: BLUE,
});

/** An emu: a tall, shaggy bird with a long neck and a startled face. */
const emu = character(
  26,
  38,
  (c) => {
    c.rect(9, 30, 2, 8, "stone-600").rect(16, 30, 2, 8, "stone-600");
    c.ball(14, 25, 10, 7, DARK_WOOD);
    for (let y = 19; y < 32; y++) for (let x = 4; x < 25; x++) if ((x * 3 + y) % 5 === 0) c.tint(x, y, "wood-600");
    c.stroke(13, 20, 13, 10, 2.2, "stone-500");
    c.ball(13, 7, 6, 5.5, LIGHT_STONE);
    c.stamp(["k.k.k", ".kkk."], { k: "wood-800" }, 11, 0);
  },
  (c) => {
    eyes(c, 7, 4, 3, { w: 4, h: 4, brow: "worried" });
    c.rect(11, 10, 5, 2, "stone-800").rect(12, 12, 3, 1, "stone-800");
  },
);

/* ------------------------------------------------------------------ */
/* Reptiles, armoured and creepy-crawly characters.                     */
/* ------------------------------------------------------------------ */

/** A green iguana with a spiky crest and a sly grin. */
const iguana = character(
  36,
  20,
  (c) => {
    c.stroke(26, 15, 35, 9, 1, "leaf-600");
    c.ball(19, 13, 10, 5, GREEN);
    c.ball(7, 9, 6.5, 5, GREEN);
    for (let x = 5; x < 28; x += 2) c.set(x, 3 + Math.abs(x - 12) * 0.25, "leaf-700").set(x, 4 + Math.abs(x - 12) * 0.25, "leaf-600");
    c.ball(8, 14, 2.5, 2.5, ["gold-700", "gold-600", "gold-500"]);
    c.rect(12, 17, 2, 3, "leaf-600").rect(24, 17, 2, 3, "leaf-600");
    for (let x = 14; x < 27; x += 3) c.tint(x, 11, "leaf-700").tint(x + 1, 13, "leaf-300");
  },
  (c) => {
    eye(c, 6, 6, { w: 4, h: 4, look: -1, brow: "angry", side: "right" });
    grin(c, 1, 11, 7);
  },
);

/** A shy armadillo rolled half into its banded shell. */
const armadillo = character(
  30,
  20,
  (c) => {
    c.ball(17, 11, 11, 8, LIGHT_STONE);
    for (let x = 9; x < 28; x += 3) for (let y = 2; y < 19; y++) c.tint(x, y, "stone-600");
    c.ball(6, 13, 5, 4.5, ["skin-700", "skin-600", "skin-500", "skin-400"]);
    c.stamp(["k.", "kk"], { k: "skin-600" }, 4, 7);
    c.stamp([".k", "kk"], { k: "skin-600" }, 8, 7);
    c.rect(10, 19, 2, 1, "skin-700").rect(22, 19, 2, 1, "skin-700");
  },
  (c) => {
    eyes(c, 2, 10, 1, { w: 3, h: 3, brow: "worried" });
    smile(c, 3, 15, 4);
    cheeks(c, 1, 9, 14);
  },
);

/** A grasshopper: long legs, long antennae, a toothy grin. */
const grasshopper = character(
  32,
  22,
  (c) => {
    c.stroke(20, 12, 28, 4, 1.1, "leaf-600").stroke(28, 4, 31, 20, 0.7, "leaf-700");
    c.ball(18, 14, 11, 4, GREEN);
    c.ball(7, 11, 5.5, 5.5, GREEN);
    c.line(5, 6, 1, 0, "leaf-700").line(9, 6, 12, 0, "leaf-700");
    c.line(14, 17, 12, 21, "leaf-700").line(20, 17, 21, 21, "leaf-700");
    for (let x = 14; x < 28; x += 3) c.tint(x, 15, "leaf-700");
  },
  (c) => {
    eyes(c, 2, 8, 1, { w: 4, h: 4, look: -1 });
    grin(c, 3, 14, 7);
  },
);

/** A shiny beetle with a big horn and a stern brow. */
const beetle = character(
  26,
  22,
  (c) => {
    c.stroke(13, 6, 13, 0, 1, "violet-800").stroke(13, 0, 16, 1, 0.6, "violet-800");
    c.ball(13, 14, 10, 7.5, VIOLET);
    c.ball(13, 7, 7, 4, ["stone-900", "violet-800", "violet-600"]);
    for (let y = 9; y < 22; y++) c.tint(13, y, "violet-800");
    c.ball(9, 12, 1.5, 2.5, ["violet-400", "pink-300"]);
    for (const [x, y] of [[2, 12], [24, 12], [2, 18], [24, 18]]) c.rect(x, y, 2, 1, "ink");
  },
  (c) => {
    eye(c, 7, 4, { w: 4, h: 4, brow: "angry", side: "left" });
    eye(c, 15, 4, { w: 4, h: 4, brow: "angry", side: "right" });
  },
);

/** A praying mantis: folded arms, a triangle head and a zen look. */
const mantis = character(
  24,
  34,
  (c) => {
    c.stroke(12, 14, 12, 32, 2, "leaf-500");
    c.ball(12, 25, 4.5, 8, GREEN);
    c.stroke(10, 15, 6, 20, 0.8, "leaf-600").stroke(6, 20, 9, 12, 0.8, "leaf-600");
    c.stroke(14, 15, 18, 20, 0.8, "leaf-600").stroke(18, 20, 15, 12, 0.8, "leaf-600");
    c.stamp(["kkkkkkkkkkkk", "kkkkkkkkkkkk", ".kkkkkkkkkk.", "..kkkkkkkk..", "...kkkkkk...", "....kkkk....", ".....kk....."], { k: "leaf-400" }, 6, 4);
    c.line(8, 4, 4, 0, "leaf-700").line(15, 4, 19, 0, "leaf-700");
  },
  (c) => {
    eye(c, 5, 4, { w: 4, h: 4, look: -1 });
    eye(c, 15, 4, { w: 4, h: 4, look: 1 });
    c.rect(11, 9, 2, 1, "ink");
  },
);

/** Three fireflies with glowing tails. */
const fireflies = character(
  30,
  26,
  (c) => {
    for (const [x, y] of [[6, 7], [21, 5], [14, 19]]) {
      c.disc(x - 2, y + 4, 4, "gold-400");
      c.ball(x - 2, y + 4, 2.2, 2, ["gold-600", "gold-500", "gold-400"]);
      c.ball(x + 1, y + 1, 3.2, 3, DARK);
      c.ball(x + 1, y - 2, 2, 1.5, WING);
    }
  },
  (c) => {
    for (const [x, y] of [[6, 7], [21, 5], [14, 19]]) {
      eye(c, x, y, { w: 2, h: 2 });
      eye(c, x + 3, y, { w: 2, h: 2 });
    }
  },
);

/** A wiggly earthworm with a cheery smile. */
const worm = character(
  30,
  14,
  (c) => {
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 2.6;
      const y = 8 + Math.sin(i * 0.9) * 2.5;
      c.ball(x, y, 3, 3, PINK);
    }
    c.ball(26, 6, 4, 4.5, PINK);
    for (let i = 1; i < 8; i += 2) c.tint(4 + i * 2.6, 8 + Math.sin(i * 0.9) * 2.5, "pink-700");
  },
  (c) => {
    eyes(c, 23, 2, 1, { w: 2, h: 3, look: 1 });
    smile(c, 24, 7, 4);
  },
);

/** A coiled snake with a forked tongue and a sneaky look. */
const snake = character(
  30,
  22,
  (c) => {
    c.ball(15, 17, 13, 4, GRASS);
    c.ball(13, 13, 9, 3, GRASS);
    for (let x = 4; x < 28; x += 4) c.tint(x, 16, "gold-500").tint(x + 1, 16, "gold-500");
    c.stroke(21, 12, 22, 6, 2, "grass-500");
    c.ball(22, 5, 5, 4, GRASS);
  },
  (c) => {
    eyes(c, 18, 2, 1, { w: 3, h: 3, look: 1, brow: "angry" });
    c.rect(22, 9, 1, 2, "red-500").set(21, 11, "red-500").set(23, 11, "red-500");
  },
);

export const PUBLIC_CHARACTERS = {
  iguana,
  grasshopper,
  puma,
  deer,
  sparrowhawk,
  "wild-boar": boar,
  capybara,
  koala,
  jaguar,
  raccoon,
  moose,
  emu,
  armadillo,
  meerkat,
  worm,
  monkey,
  toucan,
  lion,
  cat,
  fox,
  otter,
  dog,
  eagle,
  squirrel,
  "red-squirrel": redSquirrel,
  beetle,
  seagull,
  snake,
  bear,
  tiger,
  "scarlet-macaw": macaw,
  "blue-macaw": blueMacaw,
  fireflies,
  "praying-mantis": mantis,
  wolf,
  lynx,
} as const;

export type PublicCharacterName = keyof typeof PUBLIC_CHARACTERS;
