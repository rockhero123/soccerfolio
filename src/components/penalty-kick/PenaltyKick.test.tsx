import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PenaltyKick, { AIM_MS, RESET_MS, SHOT_MS } from "./PenaltyKick";
import { SIGNPOST_ART } from "./penaltyArt";

// The real game runs a canvas loop; here a stand-in lets the test pick the winner.
vi.mock("../contact-game/ContactGame", () => ({
  default: (props: { goalsToWin: number; endSignMs: number; onWin: () => void; onLose: () => void; onClose: () => void }) => (
    <div data-contact-game="" data-goals={props.goalsToWin} data-end-sign={props.endSignMs}>
      <button onClick={props.onWin}>win</button>
      <button onClick={props.onLose}>lose</button>
      <button onClick={props.onClose}>close</button>
    </div>
  ),
}));
vi.mock("../contact-game/whistle", () => ({ createAudio: () => null }));
const features = vi.hoisted(() => ({ theater: false, penaltyGame: true }));
vi.mock("@/content/features", () => ({ features }));

const kick = () => screen.getByRole("button", { name: /take the penalty kick/i });
const root = () => document.querySelector("[data-penalty-kick]")!;

beforeEach(() => {
  features.penaltyGame = true;
  vi.useFakeTimers();
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("PenaltyKick (spec 900 US-4)", () => {
  it("shows a bouncing ball on the penalty spot, next to the 'Take the penalty kick' signpost", () => {
    render(<PenaltyKick />);
    expect(kick()).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector("[data-penalty-ball]")).toHaveClass("motion-safe:animate-ball-bounce");
    expect(document.querySelector("[data-penalty-sign]")).toHaveTextContent(/take the\s*penalty kick/i);
    expect(SIGNPOST_ART.paths.every((p) => /^[a-z]+-\d+$/.test(p.token))).toBe(true);
  });

  it("opens a one-goal game in the page; the ball waits", () => {
    render(<PenaltyKick />);
    fireEvent.click(kick());
    expect(document.querySelector("[data-contact-game]")).toHaveAttribute("data-goals", "1");
    // The Winner / machine-wins sign shows for 1 second only.
    expect(document.querySelector("[data-contact-game]")).toHaveAttribute("data-end-sign", "1000");
    expect(kick()).toBeDisabled();
    expect(document.querySelector("[data-penalty-ball]")).not.toHaveClass("motion-safe:animate-ball-bounce");
  });

  it("on a win, closes the game, scores the ball with fireworks, and resets after 5 s", () => {
    render(<PenaltyKick />);
    fireEvent.click(kick());
    fireEvent.click(screen.getByText("win"));
    expect(document.querySelector("[data-contact-game]")).toBeNull();
    act(() => vi.advanceTimersByTime(AIM_MS));
    expect(root()).toHaveAttribute("data-result", "goal");
    act(() => vi.advanceTimersByTime(SHOT_MS));
    expect(document.querySelector("[data-fireworks]")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Goooal!");
    act(() => vi.advanceTimersByTime(RESET_MS - SHOT_MS));
    expect(root()).toHaveAttribute("data-penalty-kick", "ready");
    expect(document.querySelector("[data-fireworks]")).toBeNull();
  });

  it("on a loss, the ball misses the goal, with no fireworks, then resets", () => {
    render(<PenaltyKick />);
    fireEvent.click(kick());
    fireEvent.click(screen.getByText("lose"));
    act(() => vi.advanceTimersByTime(AIM_MS));
    act(() => vi.advanceTimersByTime(SHOT_MS));
    expect(root()).toHaveAttribute("data-result", "miss");
    expect(document.querySelector("[data-fireworks]")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Missed");
    expect(document.querySelector("[data-miss-x]")).not.toBeNull();
    act(() => vi.advanceTimersByTime(RESET_MS));
    expect(root()).toHaveAttribute("data-penalty-kick", "ready");
  });

  it("closing the game puts the ball back, ready", () => {
    render(<PenaltyKick />);
    fireEvent.click(kick());
    fireEvent.click(screen.getByText("close"));
    expect(root()).toHaveAttribute("data-penalty-kick", "ready");
    expect(kick()).not.toBeDisabled();
  });

  it("with the game switched off, the ball still bounces but clicking does nothing", () => {
    features.penaltyGame = false;
    render(<PenaltyKick />);
    fireEvent.click(kick());
    expect(document.querySelector("[data-contact-game]")).toBeNull();
    expect(root()).toHaveAttribute("data-penalty-kick", "ready");
    expect(kick()).not.toBeDisabled();
    expect(document.querySelector("[data-penalty-ball]")).toHaveClass("motion-safe:animate-ball-bounce");
  });
});
