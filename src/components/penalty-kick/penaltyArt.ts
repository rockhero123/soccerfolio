import { PixelCanvas, rng, sprite } from "../pixel/canvas";
import { BALL_ART } from "../contact-game/gameArt";

/**
 * Art for the penalty kick (spec 900 US-4), hand-coded pixel art in token
 * colours like the rest of the page.
 */

/** The ball on the penalty spot (9 × 9), the same ball as the game's. */
export const BALL = sprite(BALL_ART);

/** Its shadow on the grass (9 × 2). */
export const BALL_SHADOW = sprite(
  new PixelCanvas(9, 2).rect(2, 0, 5, 1, "grass-900").rect(1, 1, 7, 1, "grass-900"),
);

/** Size of the signpost and where its board sits (art pixels). */
export const SIGNPOST = { w: 44, h: 33, boardH: 20 } as const;

/** A small red-capped mushroom with white dots (5 × 5), its foot at (x, y). */
function mushroom(c: PixelCanvas, x: number, y: number, big: boolean) {
  const w = big ? 7 : 5;
  const left = x - Math.floor(w / 2);
  // Cap: a dark outline, red dome and white dots.
  c.rect(left + 1, y - 5, w - 2, 1, "red-800")
    .rect(left, y - 4, w, 2, "red-500")
    .rect(left, y - 3, w, 1, "red-700")
    .set(left, y - 4, "red-800")
    .set(left + w - 1, y - 4, "red-800")
    .set(left + 1, y - 4, "paper-100")
    .set(left + w - 2, y - 4, "paper-100");
  if (big) c.set(left + 3, y - 5, "paper-100");
  // Stem.
  c.rect(x - 1, y - 2, 2, 2, "paper-300").set(x, y - 2, "paper-100");
}

/**
 * The wooden signpost after the owner's reference: a board of uneven
 * horizontal planks with two nails (top and bottom, in the middle), on a
 * post, with grass and red mushrooms at its foot. The words are real text
 * drawn on the board.
 */
export const SIGNPOST_ART = (() => {
  const { w, h, boardH } = SIGNPOST;
  const c = new PixelCanvas(w, h);
  const r = rng(7);
  const cx = w / 2;

  // The post: lit on the left, shaded on the right.
  const postX = cx - 3;
  c.rect(postX - 1, boardH - 1, 8, h - boardH - 1, "wood-900")
    .rect(postX, boardH - 1, 6, h - boardH - 1, "wood-400")
    .rect(postX, boardH - 1, 1, h - boardH - 1, "wood-200")
    .rect(postX + 4, boardH - 1, 2, h - boardH - 1, "wood-600");
  // Its top sticks out above the board, split at the end.
  c.rect(postX - 1, 0, 8, 2, "wood-900").rect(postX, 0, 6, 2, "wood-400").set(postX + 2, 0, "wood-900");

  // The board: five planks, four art pixels tall, each end a little uneven.
  const planks = 5;
  const plankH = 4;
  const top = 1;
  for (let i = 0; i < planks; i++) {
    const y = top + i * plankH;
    const l = 1 + Math.floor(r() * 2);
    const rr = w - 2 - Math.floor(r() * 2);
    c.rect(l - 1, y, rr - l + 3, plankH, "wood-900");
    c.rect(l, y, rr - l + 1, plankH - 1, "wood-300");
    // Light top edge, grain streaks.
    c.rect(l, y, rr - l + 1, 1, "wood-200");
    for (let k = 0; k < 3; k++) {
      const gx = l + 2 + Math.floor(r() * (rr - l - 8));
      c.rect(gx, y + 2, 3 + Math.floor(r() * 5), 1, "wood-400");
    }
    // A seam shadow under each plank.
    c.rect(l, y + plankH - 1, rr - l + 1, 1, "wood-600");
  }

  // Nails: top and bottom, in the middle.
  const nail = (y: number) =>
    c.rect(cx - 1, y, 2, 2, "stone-500").set(cx - 1, y, "stone-200").set(cx, y + 1, "wood-900");
  nail(top + 1);
  nail(top + planks * plankH - 3);

  // Grass at the foot of the post, with three mushrooms.
  const ground = h - 1;
  const blade = (x: number, height: number, lean: number, token: string) => {
    for (let i = 0; i < height; i++) c.set(x + Math.round((lean * i) / height), ground - i, token);
  };
  const greens = ["grass-300", "grass-400", "grass-500", "leaf-400"];
  for (let x = cx - 13; x <= cx + 13; x++) {
    const near = 1 - Math.abs(x - cx) / 14;
    if (r() < 0.25 + near * 0.6)
      blade(x, 2 + Math.floor(r() * (2 + near * 6)), Math.round((x - cx) / 6), greens[Math.floor(r() * greens.length)]);
  }
  c.rect(cx - 12, ground, 24, 1, "grass-700");
  mushroom(c, cx - 8, ground, true);
  mushroom(c, cx - 4, ground, false);
  mushroom(c, cx + 9, ground, false);
  return sprite(c);
})();

/**
 * The bottom goal, bigger and in perspective (owner decision): seen from
 * behind and above, its posts and crossbar stand up from the goal line and
 * its net slopes back towards the viewer, the side nets widening as they come
 * closer. Drawn in two layers so the ball can fly into it: the frame (behind
 * the ball) and the netting (in front of it).
 */
export const GOAL = {
  w: 58,
  h: 23,
  /** The row of the goal line in the drawing. */
  line: 12,
  /** Half the width between the posts, in art pixels. */
  half: 18,
} as const;

/** 3D (across, height, depth behind the line) → art pixel, with a light perspective. */
function project(x: number, z: number, d: number): [number, number] {
  // Closer to the viewer (deeper behind the line) is bigger and lower.
  const scale = 1 + 0.045 * d;
  return [GOAL.w / 2 + x * scale, GOAL.line - z * 0.85 * scale + d * 0.95];
}

/** The goal's shape: crossbar height, the back of the net, its top. */
const HEIGHT = 12;
const DEPTH = 9;
const BACK_TOP = 7;

/** Plots a 3D segment as pixels. */
function segment(
  c: PixelCanvas,
  a: [number, number, number],
  b: [number, number, number],
  token: string,
  width = 1,
) {
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = project(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    );
    for (let k = 0; k < width; k++) c.set(Math.floor(x) + k, Math.floor(y), token);
  }
}

/** The frame: a shaded patch of grass inside the goal, the posts and the crossbar. */
export const GOAL_FRAME = (() => {
  const { w, h, half } = GOAL;
  const c = new PixelCanvas(w, h);
  // The ground inside the goal, in the net's shade.
  for (let d = 0; d <= DEPTH; d += 0.25) segment(c, [-half, 0, d], [half, 0, d], "grass-900");
  // Posts: chalk white, shaded on the right; the crossbar on top.
  for (const side of [-1, 1]) {
    const x = side * half;
    segment(c, [x - 0.5, 0, 0], [x - 0.5, HEIGHT, 0], "paper-100");
    segment(c, [x + 0.5, 0, 0], [x + 0.5, HEIGHT, 0], "stone-300");
    // A dark outline on the outer side, so the white posts read on the grass.
    segment(c, [x + side * 1.5, 0, 0], [x + side * 1.5, HEIGHT + 1, 0], "ink");
  }
  segment(c, [-half - 1, HEIGHT + 1.1, 0], [half + 1.5, HEIGHT + 1.1, 0], "ink");
  segment(c, [-half - 0.5, HEIGHT, 0], [half + 0.5, HEIGHT, 0], "paper-100");
  segment(c, [-half - 0.5, HEIGHT - 1, 0], [half + 0.5, HEIGHT - 1, 0], "stone-300");
  return sprite(c);
})();

/** The netting: roof, side and back nets as a light pixel mesh, with the back bars. */
export const GOAL_NET = (() => {
  const { w, h, half } = GOAL;
  const c = new PixelCanvas(w, h);
  const mesh = "stone-200";
  const back = "stone-300";
  // Roof: from the crossbar back to the top of the back net.
  for (let x = -half; x <= half; x += 3)
    segment(c, [x, HEIGHT, 0], [x, BACK_TOP, DEPTH], mesh);
  for (let t = 0; t <= 1; t += 0.34)
    segment(c, [-half, HEIGHT + (BACK_TOP - HEIGHT) * t, DEPTH * t], [half, HEIGHT + (BACK_TOP - HEIGHT) * t, DEPTH * t], mesh);
  // Back net, the closest to the viewer.
  for (let x = -half; x <= half; x += 3) segment(c, [x, 0, DEPTH], [x, BACK_TOP, DEPTH], back);
  for (let z = 0; z <= BACK_TOP; z += 2.4) segment(c, [-half, z, DEPTH], [half, z, DEPTH], back);
  // Side nets, between each post and the back.
  for (const side of [-1, 1]) {
    const x = side * half;
    for (let d = 0; d <= DEPTH; d += 3)
      segment(c, [x, 0, d], [x, HEIGHT + ((BACK_TOP - HEIGHT) * d) / DEPTH, d], mesh);
    for (let z = 0; z <= BACK_TOP; z += 3) segment(c, [x, z, 0], [x, z, DEPTH], mesh);
    // The back support bars.
    segment(c, [x, 0, DEPTH], [x, BACK_TOP, DEPTH], "paper-300");
    segment(c, [x, HEIGHT, 0], [x, BACK_TOP, DEPTH], "paper-300");
  }
  segment(c, [-half, BACK_TOP, DEPTH], [half, BACK_TOP, DEPTH], "paper-300");
  segment(c, [-half, 0, DEPTH], [half, 0, DEPTH], "stone-500");
  return sprite(c);
})();

/** The pixel X beside "Missed" (22 × 22): thick red bars with an ink outline and a 3D drop. */
export const MISS_X = (() => {
  const n = 18;
  const c = new PixelCanvas(n + 5, n + 5);
  const bar = (dx: number, dy: number, token: string, grow: number) => {
    for (let i = 0; i < n; i++)
      for (let k = -2 - grow; k <= 2 + grow; k++) {
        c.set(i + k + dx + 3, i + dy + 1, token);
        c.set(n - 1 - i + k + dx + 3, i + dy + 1, token);
      }
  };
  bar(3, 3, "ink", 1); // the drop's outline
  bar(2, 2, "stone-800", 0); // the drop
  bar(0, 0, "ink", 1); // the outline
  bar(0, 0, "red-600", 0);
  // A light top edge on each bar.
  for (let i = 0; i < n; i++) {
    c.set(i + 1, i + 1, "red-400");
    c.set(n - 1 - i + 1, i + 1, "red-400");
  }
  return sprite(c);
})();
