import type { Metadata } from "next";
import PixelArt from "@/components/pixel/PixelArt";
import PenaltyArea from "@/components/soccer-field/PenaltyArea";
import { BALL } from "@/components/penalty-kick/penaltyArt";
import { GOAL_VARIANTS, type GoalArt } from "@/components/penalty-kick/goalVariants";

export const metadata: Metadata = {
  title: "Goal variations",
  // A review page for the owner, not part of the portfolio.
  robots: { index: false, follow: false },
};

/** The field's goal line is 6 art pixels above the bottom of the contact zone. */
const LINE = 6;

/** One goal in the bottom penalty area, as on the page: a ball on the spot and one in the net. */
function Scene({ goal }: { goal: GoalArt }) {
  const place = { bottom: `calc(${LINE - (goal.h - 1 - goal.line)} * var(--px))` };
  return (
    <div className="relative h-[calc(84*var(--px))] w-full overflow-hidden bg-leaf-700">
      {/* The contact zone ends 12 art pixels above the bottom; the goal hangs below it, as on the page. */}
      <div className="absolute inset-x-0 top-0 bottom-[calc(12*var(--px))] bg-pitch-dark">
      {/* The boundary line and the penalty area, like the field's. */}
      <div className="absolute inset-x-[calc(5*var(--px))] bottom-[calc(5*var(--px))] h-[calc(2*var(--px))] bg-paper-100" />
      <PenaltyArea end="bottom" className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "calc(-1 * var(--px))" }} />
      <PixelArt art={goal.frame} className="absolute left-1/2 -translate-x-1/2" style={place} />
      {/* A scored ball, between the frame and the net. */}
      <PixelArt art={BALL} className="absolute left-[calc(50%+1*var(--px))]" style={{ bottom: `calc(${LINE - 7} * var(--px))` }} />
      <PixelArt art={goal.net} className="absolute left-1/2 -translate-x-1/2" style={place} />
      {/* The ball waiting on the penalty spot. */}
      <PixelArt art={BALL} className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "calc(27.5 * var(--px))" }} />
      </div>
    </div>
  );
}

/** The penalty kick's goal (spec 900 US-4), in variations for the owner to choose. */
export default function GoalVariations() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-32 pb-12">
      <h1 className="mx-auto mb-8 w-fit pixel-frame-wood px-8 py-3 font-heading text-5xl tracking-wide text-ink uppercase">
        Goal variations
      </h1>
      <ol className="grid gap-6 md:grid-cols-2">
        {GOAL_VARIANTS.map((goal) => (
          <li key={goal.key} data-goal-variant={goal.key} className="flex flex-col gap-3 pixel-frame-paper p-4 [--px:4px]">
            <Scene goal={goal} />
            <p className="font-heading text-2xl leading-none tracking-wide text-ink uppercase">{goal.label}</p>
            <p className="font-body text-base text-ink">{goal.note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
