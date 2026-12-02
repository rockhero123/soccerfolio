import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { easterEgg } from "@/content/easterEgg";
import { features } from "@/content/features";
import MusicWaterfall from "./MusicWaterfall";
import { LIFT_MS } from "./TheaterCurtain";
import { LOAD_WAIT_MS } from "./MusicWaterfall";
import { SKIP_THEATER_KEY } from "./theaterSkip";

// The YouTube player is never reached in unit tests: the API stays "loading".
vi.mock("./youtube", () => ({
  loadYouTube: () => new Promise(() => {}),
  YOUTUBE_HOST: "https://www.youtube-nocookie.com",
}));

const theater = { drapes: <div data-test-drapes="" />, stalls: <div data-test-stalls="" /> };
const renderPlayer = () => render(<MusicWaterfall scene={<div />} theater={theater} />);
const theaterEl = () => document.querySelector("[data-theater]");

beforeEach(() => {
  sessionStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("MusicWaterfall — the theater (spec 900 US-2 AC6)", () => {
  it("is behind a feature toggle, off by default", () => {
    expect(features.theater).toBe(false);
  });

  it("shows no theater when the page passes none (toggle off)", () => {
    render(<MusicWaterfall scene={<div />} />);
    expect(theaterEl()).toBeNull();
    expect(document.querySelector("[data-music-video]")).not.toBeNull();
  });

  it("opens the theater on every load, while the video loads", () => {
    renderPlayer();
    expect(theaterEl()).not.toBeNull();
    expect(document.querySelector("[data-music-video]")).not.toBeNull();
    cleanup();
    renderPlayer();
    expect(theaterEl()).not.toBeNull();
  });

  it("plays the three-video playlist in order, repeating", () => {
    expect(easterEgg.video.playlist).toEqual(["Yq2HC4_Zxgo", "PcZKAu45HZc", "aHwzzSYhHrs"]);
  });

  it("waits for the player before 'Start' (so the click starts the music), then lets the visitor in", () => {
    renderPlayer();
    const button = screen.getByRole("button", { name: "Loading music…" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(button);
    expect(theaterEl()).not.toHaveAttribute("data-lifting");
    // YouTube never loads here: after LOAD_WAIT_MS the visitor may enter anyway.
    act(() => vi.advanceTimersByTime(LOAD_WAIT_MS));
    expect(screen.getByRole("button", { name: "Start" })).not.toHaveAttribute("aria-disabled");
  });

  it("keeps the theater while the curtain rises, then removes it", () => {
    renderPlayer();
    act(() => vi.advanceTimersByTime(LOAD_WAIT_MS));
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(theaterEl()).not.toBeNull();
    act(() => vi.advanceTimersByTime(LIFT_MS / 2));
    expect(theaterEl()).not.toBeNull();
    act(() => vi.advanceTimersByTime(LIFT_MS / 2));
    expect(theaterEl()).toBeNull();
  });

  it("stores nothing, so the next load shows the theater again", () => {
    renderPlayer();
    act(() => vi.advanceTimersByTime(LOAD_WAIT_MS));
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(sessionStorage.length).toBe(0);
  });

  it("Escape also lifts the curtain", () => {
    renderPlayer();
    fireEvent(theaterEl()!, new Event("cancel", { cancelable: true }));
    expect(theaterEl()).toHaveAttribute("data-lifting");
  });

  it("is skipped when tests set the skip key", () => {
    sessionStorage.setItem(SKIP_THEATER_KEY, "1");
    renderPlayer();
    expect(theaterEl()).toBeNull();
  });
});
