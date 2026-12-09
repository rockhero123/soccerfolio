"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { features } from "@/content/features";
import PixelArt from "../pixel/PixelArt";
import ContactGame from "../contact-game/ContactGame";
import { createAudio } from "../contact-game/whistle";
import Fireworks from "./Fireworks";
import ResultShout from "./ResultShout";
import { BALL, BALL_SHADOW, GOAL, GOAL_FRAME, GOAL_NET, SIGNPOST, SIGNPOST_ART } from "./penaltyArt";

/** After the game closes: the page brings the ball into view, then it is kicked. */
export const AIM_MS = 700;
/** How long the ball flies to the goal (or past it). */
export const SHOT_MS = 650;
/** After the shot, the scene resets: the ball is back on the penalty spot. */
export const RESET_MS = 5000;
/** How long the game's Winner / machine-wins sign stays (owner decision). */
export const END_SIGN_MS = 1000;
/** The fireworks fade out this long before the reset. */
const FADE_MS = 700;

type State = "ready" | "playing" | "aim" | "shot";
type Result = "goal" | "miss";

/**
 * Where the penalty spot is, from the bottom of the contact zone, in art
 * pixels: the bottom penalty area's goal line sits on the boundary line
 * (`--field-inset`, 5) and its spot is 26 below it, 2 × 2 (centre +1).
 */
const SPOT = 5 + 26 + 1;

/** The ball's flight (art pixels, right and down): into the net, or wide of the post. */
const FLIGHT: Record<Result, string> = {
  goal: "translate-x-[calc(5*var(--px))] translate-y-[calc(25*var(--px))]",
  miss: "translate-x-[calc(31*var(--px))] translate-y-[calc(24*var(--px))]",
};

/** The goal drawing, its goal-line row on the field's goal line (6 art pixels up). */
const goalPlace = { bottom: `calc(${6 - (GOAL.h - 1 - GOAL.line)} * var(--px))` };

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The penalty kick (spec 900 US-4): a ball bouncing on the bottom penalty
 * spot of the field, next to a wooden signpost, "Take the penalty kick".
 * Clicking it opens a one-goal air-soccer match in the page, above the ball,
 * which waits. When the match ends the game closes and the ball is kicked:
 * into the net if the visitor won (with fireworks behind the field), wide of
 * the post if the machine did. Five seconds later the ball is back on the spot.
 *
 * Rendered inside the contact zone's content; the ball and sign are placed
 * from the bottom of that zone, over the penalty area markings.
 */
export default function PenaltyKick() {
  const [state, setState] = useState<State>("ready");
  const [result, setResult] = useState<Result>("goal");
  /** The ball has reached the goal (or gone past it). */
  const [landed, setLanded] = useState(false);
  const [fading, setFading] = useState(false);
  const [audio, setAudio] = useState<AudioContext | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The game has closed: bring the ball into view, then kick it.
  useEffect(() => {
    if (state !== "aim") return;
    const reduce = reduceMotion();
    buttonRef.current?.scrollIntoView?.({ block: "center", behavior: reduce ? "auto" : "smooth" });
    const timer = setTimeout(() => setState("shot"), reduce ? 0 : AIM_MS);
    return () => clearTimeout(timer);
  }, [state]);

  // The shot: the ball lands, the celebration (if any) plays, then the reset.
  useEffect(() => {
    if (state !== "shot") return;
    const timers = [
      setTimeout(() => setLanded(true), reduceMotion() ? 0 : SHOT_MS),
      setTimeout(() => setFading(true), RESET_MS - FADE_MS),
      setTimeout(() => {
        setState("ready");
        setLanded(false);
        setFading(false);
      }, RESET_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [state]);

  const finish = (outcome: Result) => {
    setResult(outcome);
    setState("aim");
  };

  const close = () => {
    setState("ready");
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const flying = state === "shot";

  return (
    <div data-penalty-kick={state} data-result={state === "shot" ? result : undefined} className="contents">
      {state === "playing" && (
        <div id="penalty-game" className="pb-[calc(8*var(--px))]">
          <ContactGame
            audio={audio}
            goalsToWin={1}
            title="Penalty game: score the next goal to win the penalty kick"
            winMessage="Now watch your penalty kick!"
            endSignMs={END_SIGN_MS}
            onWin={() => finish("goal")}
            onLose={() => finish("miss")}
            onClose={close}
          />
        </div>
      )}

      {/* The goal's frame stands on the goal line (y 6 from the bottom of the
          zone), behind the ball. */}
      <PixelArt
        art={GOAL_FRAME}
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={goalPlace}
        data={{ "data-penalty-goal": "frame" }}
      />

      {/* The penalty spot, positioned from the bottom of the contact zone. */}
      <div
        data-penalty-spot=""
        className="absolute left-1/2 size-0"
        style={{ bottom: `calc(${SPOT} * var(--px))` }}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-controls="penalty-game"
          aria-expanded={state === "playing"}
          disabled={state !== "ready"}
          onClick={() => {
            // The game is switched off (owner decision): nothing happens.
            if (!features.penaltyGame) return;
            track("penalty_click");
            setAudio(audio ?? createAudio());
            setState("playing");
          }}
          className="group absolute bottom-[calc(-5.5*var(--px))] left-[calc(-4.5*var(--px))] flex cursor-pointer items-end gap-[calc(3*var(--px))] md:gap-[calc(5*var(--px))] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-red-600 disabled:cursor-default"
        >
          {/* The ball, bouncing on its spot while it waits to be clicked. */}
          <span className="relative block">
            <PixelArt
              art={BALL_SHADOW}
              className={`absolute -bottom-[calc(1*var(--px))] left-0 transition-opacity ${flying ? "opacity-0" : ""}`}
            />
            <span
              data-penalty-ball=""
              className={`relative block ${
                flying
                  ? `${FLIGHT[result]} transition-[translate] duration-[650ms] ease-in motion-reduce:transition-none`
                  : ""
              } ${state === "ready" ? "motion-safe:animate-ball-bounce" : ""}`}
            >
              <PixelArt art={BALL} className="relative" />
            </span>
          </span>

          {/* The wooden signpost, with the invitation burned into its board. */}
          <span
            data-penalty-sign=""
            className={`relative mb-[calc(-1*var(--px))] block transition-[translate,filter] duration-100 group-hover:-translate-y-[var(--px)] group-hover:brightness-110 group-disabled:translate-y-0 group-disabled:brightness-100 motion-reduce:transition-none ${
              state === "ready" ? "" : "opacity-90"
            }`}
          >
            <PixelArt art={SIGNPOST_ART} />
            <span
              className="absolute inset-x-[calc(3*var(--px))] top-[calc(4*var(--px))] grid place-items-center text-center font-heading text-[calc(5.5*var(--px))] leading-[0.85] tracking-wide text-ink uppercase [text-shadow:0_calc(var(--px)*0.5)_0_var(--color-wood-200)]"
              style={{ height: `calc(${SIGNPOST.boardH - 8} * var(--px))` }}
            >
              <span>
                Take the{" "}
                <br />
                penalty kick
              </span>
            </span>
          </span>
        </button>
      </div>

      {/* The netting, in front of the ball: a scored ball sits behind it. */}
      <PixelArt
        art={GOAL_NET}
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={goalPlace}
        data={{ "data-penalty-goal": "net" }}
      />

      {flying && landed && result === "goal" && !reduceMotion() && <Fireworks fading={fading} />}
      {flying && landed && <ResultShout result={result} fading={fading} />}
    </div>
  );
}
