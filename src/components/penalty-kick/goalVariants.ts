import { PixelCanvas, sprite, type Sprite } from "../pixel/canvas";
import { GOAL, GOAL_FRAME, GOAL_NET } from "./penaltyArt";

/**
 * Variations of the penalty kick's goal (spec 900 US-4 AC1b), for the owner
 * to choose from. Each is drawn in two layers, like the current one: the
 * frame (behind the ball) and the netting (in front of it), with `line` the
 * row that sits on the field's goal line.
 */
export type GoalArt = {
  key: string;
  label: string;
  note: string;
  w: number;
  h: number;
  line: number;
  frame: Sprite;
  net: Sprite;
};

/** A white bar with an ink outline on the outside and a grey shade below. */
function bar(c: PixelCanvas, x: number, y: number, w: number, h: number) {
  c.rect(x - 1, y - 1, w + 2, h + 2, "ink");
  c.rect(x, y, w, h, "paper-100");
  if (h > 1) c.rect(x, y + h - 1, w, 1, "stone-300");
  if (w > 1 && h > 2) c.rect(x + w - 1, y, 1, h, "stone-300");
}

/**
 * A: classic top-down, like retro soccer games. The goal lies flat behind
 * the line: chunky posts, a grass shadow inside, a neat square net and a
 * back bar. No perspective.
 */
function classic(): GoalArt {
  const w = 48;
  const h = 13;
  const line = 2;
  const half = 18;
  const depth = 9;
  const cx = w / 2;
  const frame = new PixelCanvas(w, h);
  // The shade of the net on the grass.
  frame.rect(cx - half, line + 1, half * 2, depth, "grass-900");
  frame.rect(cx - half + 1, line + depth + 1, half * 2, 1, "grass-800");
  // Posts on the goal line, the crossbar between them.
  bar(frame, cx - half - 2, line - 1, 3, 3);
  bar(frame, cx + half - 1, line - 1, 3, 3);
  frame.rect(cx - half + 1, line, half * 2 - 2, 1, "paper-100");
  const net = new PixelCanvas(w, h);
  for (let y = line + 2; y <= line + depth; y++)
    for (let x = cx - half + 1; x < cx + half; x++)
      if ((x - cx) % 3 === 0 || (y - line) % 3 === 0) net.set(x, y, "stone-200");
  // Side and back bars of the net frame.
  net.rect(cx - half, line + 1, 1, depth, "paper-300").rect(cx + half - 1, line + 1, 1, depth, "paper-300");
  net.rect(cx - half, line + depth, half * 2, 1, "paper-300");
  return { key: "classic", label: "A · Classic top-down", note: "Flat, like retro soccer games: chunky posts, square net, no perspective.", w, h, line, frame: sprite(frame), net: sprite(net) };
}

/**
 * B: low three-quarter view. The posts and crossbar stand up a little (four
 * art pixels) with their shadow on the grass; the net box lies behind,
 * straight-sided, with a soft diamond mesh.
 */
function lowThreeQuarter(): GoalArt {
  const w = 48;
  const h = 18;
  const line = 6;
  const half = 18;
  const rise = 4;
  const depth = 9;
  const cx = w / 2;
  const frame = new PixelCanvas(w, h);
  // Inside the goal: shaded grass, and the crossbar's shadow on the line.
  frame.rect(cx - half, line + 1, half * 2, depth, "grass-900");
  frame.rect(cx - half + 2, line + 1, half * 2 - 2, 1, "grass-800");
  // Posts rising from the line, the crossbar on top.
  bar(frame, cx - half - 1, line - rise, 2, rise + 1);
  bar(frame, cx + half - 1, line - rise, 2, rise + 1);
  bar(frame, cx - half - 1, line - rise - 1, half * 2 + 2, 2);
  const net = new PixelCanvas(w, h);
  // Roof net from the crossbar down to the back bar, a diamond mesh.
  for (let y = line - rise + 1; y <= line + depth; y++)
    for (let x = cx - half + 1; x < cx + half - 1; x++)
      if ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) net.set(x, y, y < line ? "paper-300" : "stone-300");
  // Side nets: straight lines down from each post to the back.
  net.rect(cx - half, line - rise + 1, 1, rise + depth, "paper-200").rect(cx + half - 1, line - rise + 1, 1, rise + depth, "paper-200");
  net.rect(cx - half, line + depth, half * 2, 1, "paper-200");
  return { key: "low-3-4", label: "B · Low three-quarter", note: "Posts and crossbar stand up slightly; a straight net box with a diamond mesh behind.", w, h, line, frame: sprite(frame), net: sprite(net) };
}

/**
 * C: a big, bold goal. Thick posts and crossbar like a game sprite, a deep
 * net box shaded darker towards the back, with a wide square mesh.
 */
function bold(): GoalArt {
  const w = 52;
  const h = 20;
  const line = 6;
  const half = 20;
  const rise = 5;
  const depth = 11;
  const cx = w / 2;
  const frame = new PixelCanvas(w, h);
  for (let y = line + 1; y <= line + depth; y++)
    frame.rect(cx - half + 1, y, half * 2 - 2, 1, y < line + 4 ? "grass-800" : "grass-900");
  bar(frame, cx - half - 2, line - rise, 3, rise + 2);
  bar(frame, cx + half - 1, line - rise, 3, rise + 2);
  bar(frame, cx - half - 2, line - rise - 2, half * 2 + 4, 3);
  // A stripe of shadow under the crossbar.
  frame.rect(cx - half + 1, line - rise + 1, half * 2 - 2, 1, "stone-500");
  const net = new PixelCanvas(w, h);
  for (let y = line - rise + 2; y <= line + depth; y++)
    for (let x = cx - half + 1; x < cx + half - 1; x++)
      if ((x - cx) % 4 === 0 || (y - line) % 3 === 0) net.set(x, y, y < line + 5 ? "stone-200" : "stone-300");
  net.rect(cx - half + 1, line + depth, half * 2 - 2, 1, "paper-300");
  net.rect(cx - half + 1, line - rise + 2, 1, rise + depth - 1, "paper-300").rect(cx + half - 2, line - rise + 2, 1, rise + depth - 1, "paper-300");
  return { key: "bold", label: "C · Big and bold", note: "Thick posts and crossbar like a game sprite; a deep net box, darker at the back.", w, h, line, frame: sprite(frame), net: sprite(net) };
}

/** The goal on the page now, for comparison. */
const current: GoalArt = {
  key: "current",
  label: "Current",
  note: "Seen from behind, the net flaring towards the viewer.",
  ...GOAL,
  frame: GOAL_FRAME,
  net: GOAL_NET,
};

export const GOAL_VARIANTS: GoalArt[] = [current, classic(), lowThreeQuarter(), bold()];
