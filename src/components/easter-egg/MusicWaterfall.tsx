"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { easterEgg } from "@/content/easterEgg";
import { theaterSkipped } from "./theaterSkip";
import TheaterCurtain from "./TheaterCurtain";
import { SCENE_H } from "./waterfallSize";
import {
  loadYouTube,
  YOUTUBE_HOST,
  type YTNamespace,
  type YTPlayer,
} from "./youtube";

/**
 * How long the theater's "Start" waits for the player. Starting the music
 * inside the click is what browsers allow, so "Start" waits for the player to
 * be ready; if YouTube is blocked or slow, it lets the visitor in silently.
 */
export const LOAD_WAIT_MS = 8000;

type Status = "loading" | "ready" | "unavailable";

/** The choice only changes through this component, so there is nothing to subscribe to. */
const subscribeNever = () => () => {};

const button =
  "pointer-events-auto pixel-button px-3 py-0.5 font-heading text-xl leading-tight uppercase tracking-wide text-ink hover:bg-gold-500 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-red-600";

/**
 * The easter egg (spec 900 US-2): the waterfall with a music video hidden
 * behind it (only the music is heard), from YouTube's privacy-enhanced embed.
 *
 * - With the theater (passed in when its feature toggle is on, AC6): the
 *   curtain covers the page while the video loads, without playing. "Start"
 *   is a real click, so the music starts with sound right away as the curtain
 *   rises; Escape enters silently.
 * - Without it (AC2, the default): the page shows at once and the music
 *   starts with sound at the visitor's first click, tap or key press.
 * - With prefers-reduced-motion it never starts by itself (AC4).
 * Play/pause and mute controls are always available; if YouTube cannot load,
 * the waterfall simply shows on its own.
 *
 * `scene` (the waterfall) and `theater` (the curtain, stage and seats) are
 * artwork rendered on the server, so their pixel art is never bundled for the
 * browser.
 */
export default function MusicWaterfall({
  scene,
  theater,
}: {
  scene: ReactNode;
  theater?: { drapes: ReactNode; stalls: ReactNode };
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const ytRef = useRef<YTNamespace | null>(null);
  /** "Start" was pressed before the player was ready: play with sound when it is. */
  const pendingKickRef = useRef(false);
  const [status, setStatus] = useState<Status>("loading");
  /** YouTube took too long: let the visitor in without music. */
  const [gaveUp, setGaveUp] = useState(false);
  // Skipped by tests (see theaterSkip.ts); never on the server or during hydration.
  const skipped = useSyncExternalStore(
    subscribeNever,
    theaterSkipped,
    () => false,
  );
  // closed → rising (the visitor chose) → up (removed).
  const [curtain, setCurtain] = useState<"closed" | "rising" | "up">("closed");
  const showTheater = theater && curtain !== "up" && !skipped;
  const theaterOn = Boolean(theater);
  const curtainUp = useCallback(() => setCurtain("up"), []);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    // With the theater on, the video loads but waits for "Start" (or, when the
    // theater is skipped, stays silent). With it off, the first click, tap or
    // key press anywhere starts it (AC2), unless motion is reduced (AC4).
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const startOnFirstInput = !theaterOn && !reduceMotion;
    let cancelled = false;
    const once = { capture: true } as const;

    const firstInput = (event: Event) => {
      // The music controls handle their own clicks.
      if ((event.target as Element | null)?.closest?.("[data-music-controls]")) return;
      document.removeEventListener("pointerdown", firstInput, once);
      document.removeEventListener("keydown", firstInput, once);
      const player = playerRef.current;
      if (player && ytRef.current) {
        player.unMute();
        player.playVideo();
        setMuted(false);
      } else {
        // Not loaded yet: play as soon as it is.
        pendingKickRef.current = true;
      }
    };
    if (startOnFirstInput) {
      document.addEventListener("pointerdown", firstInput, once);
      document.addEventListener("keydown", firstInput, once);
    }

    loadYouTube()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        ytRef.current = YT;
        playerRef.current = new YT.Player(hostRef.current, {
          host: YOUTUBE_HOST,
          videoId: easterEgg.video.playlist[0],
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 0,
            loop: 1,
            // Plays the three videos in order, then repeats the list.
            playlist: easterEgg.video.playlist.join(","),
            controls: 0,
            disablekb: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: ({ target }) => {
              setStatus("ready");
              if (pendingKickRef.current) {
                pendingKickRef.current = false;
                target.unMute();
                target.playVideo();
                return;
              }
            },
            onStateChange: ({ data }) =>
              setPlaying(data === YT.PlayerState.PLAYING),
            onError: () => setStatus("unavailable"),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus("unavailable");
      });

    return () => {
      cancelled = true;
      document.removeEventListener("pointerdown", firstInput, once);
      document.removeEventListener("keydown", firstInput, once);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
    // The theater prop never changes after the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wait at most LOAD_WAIT_MS for the player before letting "Start" through.
  useEffect(() => {
    if (status !== "loading") return;
    const timer = setTimeout(() => setGaveUp(true), LOAD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const begin = () => {
    setCurtain("rising");
    const player = playerRef.current;
    if (player && status === "ready") {
      player.unMute();
      player.playVideo();
      setMuted(false);
    } else {
      pendingKickRef.current = true;
    }
  };

  const skip = () => setCurtain("rising");

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    if (muted) player.unMute();
    else player.mute();
    setMuted(!muted);
  };

  return (
    <>
      {scene}
      {/* The music video (US-2), hidden behind the cascade: only its music is
          heard. Kept in the page (not display:none) so the browser keeps playing it. */}
      <div
        aria-hidden="true"
        data-waterfall="video"
        className="pointer-events-none absolute top-0 left-1/2 z-[2] aspect-video -translate-x-1/2 overflow-hidden opacity-0"
        style={{ height: `calc(${SCENE_H} * var(--px))` }}
      >
        {/* Oversized and centred, so YouTube's own title and control overlays fall outside the frame. */}
        <div className="-mt-[22%] -ml-[25%] h-[170%] w-[150%]">
          <div
            ref={hostRef}
            data-music-video=""
            title={easterEgg.video.title}
          />
        </div>
      </div>
      {showTheater && (
        <TheaterCurtain
          drapes={theater.drapes}
          stalls={theater.stalls}
          onBegin={begin}
          onSkip={skip}
          onDone={curtainUp}
          loading={status === "loading" && !gaveUp}
        />
      )}
      {status === "ready" && (
        <div
          role="group"
          aria-label="Music video"
          data-music-controls=""
          className="pointer-events-none absolute top-[calc(var(--field-inset)+0.75rem)] right-[calc(var(--field-inset)+0.75rem)] z-20 flex flex-wrap justify-end gap-2"
        >
          <button type="button" onClick={togglePlay} className={`${button} bg-paper-200`}>
            {playing ? "Pause" : "Play"}
            <span className="sr-only"> music video</span>
          </button>
          <button type="button" onClick={toggleMute} className={`${button} bg-paper-200`}>
            {muted ? "Unmute" : "Mute"}
            <span className="sr-only"> music video</span>
          </button>
        </div>
      )}
    </>
  );
}
