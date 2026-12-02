import PixelArt from "../pixel/PixelArt";
import { MISS_X } from "./penaltyArt";

/**
 * The big arcade shout after the penalty kick (spec 900 US-4): "Goooal!" in
 * gold when the visitor scores, "Missed" in red with a pixel X when the
 * machine wins. Pixel lettering (the site's pixel font) with a hard two-tone
 * fill, a one-pixel ink outline and a stepped 3D extrusion, popping in with
 * pixel-stepped motion. Fixed over the page, never blocks clicks.
 */
export default function ResultShout({ result, fading }: { result: "goal" | "miss"; fading: boolean }) {
  const goal = result === "goal";
  // Hard-stop gradient: a light top half and a darker bottom half, like arcade titles.
  const fill = goal
    ? "bg-[linear-gradient(to_bottom,var(--color-gold-400)_0_50%,var(--color-gold-600)_50%_100%)]"
    : "bg-[linear-gradient(to_bottom,var(--color-red-400)_0_50%,var(--color-red-600)_50%_100%)]";
  const extrude = goal ? "var(--color-red-700)" : "var(--color-stone-800)";
  const word = goal ? "Goooal!" : "Missed";
  const shadow = [
    // Ink outline, one art pixel all round.
    "calc(var(--px)*-1) 0 0 var(--color-ink)",
    "var(--px) 0 0 var(--color-ink)",
    "0 calc(var(--px)*-1) 0 var(--color-ink)",
    "0 var(--px) 0 var(--color-ink)",
    "calc(var(--px)*-1) calc(var(--px)*-1) 0 var(--color-ink)",
    "var(--px) calc(var(--px)*-1) 0 var(--color-ink)",
    "calc(var(--px)*-1) var(--px) 0 var(--color-ink)",
    // Stepped extrusion down and to the right, then its outline.
    `calc(var(--px)*2) calc(var(--px)*2) 0 ${extrude}`,
    `calc(var(--px)*3) calc(var(--px)*3) 0 ${extrude}`,
    `calc(var(--px)*4) calc(var(--px)*4) 0 ${extrude}`,
    "calc(var(--px)*5) calc(var(--px)*5) 0 var(--color-ink)",
  ].join(",");
  return (
    <div
      role="status"
      data-result-shout={result}
      className={`pointer-events-none fixed inset-x-0 top-[28%] z-[45] flex justify-center transition-opacity duration-700 ${fading ? "opacity-0" : ""}`}
    >
      <div className="flex items-center gap-[calc(3*var(--px))] motion-safe:animate-arcade-pop">
        {!goal && <PixelArt art={MISS_X} data={{ "data-miss-x": "" }} />}
        <p className="relative font-heading text-[clamp(4.5rem,17vw,11rem)] leading-none tracking-wider uppercase">
          {/* Back layer: the ink outline and the stepped extrusion. */}
          <span aria-hidden="true" className="text-ink" style={{ textShadow: shadow }}>
            {word}
          </span>
          {/* Front layer: the two-tone fill, exactly over the back one. */}
          <span className={`absolute inset-0 bg-clip-text text-transparent ${fill}`}>{word}</span>
        </p>
      </div>
    </div>
  );
}
