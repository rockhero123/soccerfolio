"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/** Screen pixels per firework pixel: chunky, like the rest of the page. */
const PX = 4;
/** Spark colours (design tokens). */
const COLORS = ["red-400", "gold-400", "water-300", "paper-100", "pink-300", "violet-400", "grass-300"];

type Rocket = { x: number; y: number; vy: number; burstY: number; color: string; trail: string };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

/**
 * Celebration fireworks (spec 900 US-4): rockets rise from the bottom of the
 * screen and burst into pixel sparks, in a night sky that falls over the
 * forest, behind the soccer field (like a stadium after a goal). Fixed to
 * the viewport, decorative, never blocks clicks; not shown with reduced
 * motion. Rendered into <body> so it sits between the forest and the field.
 */
export default function Fireworks({ fading = false }: { fading?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!canvas || !ctx) return;
    const style = getComputedStyle(document.documentElement);
    const color = (token: string) => style.getPropertyValue(`--color-${token}`).trim() || "#fff";
    const palette = COLORS.map(color);

    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / PX);
      canvas.height = Math.ceil(window.innerHeight / PX);
    };
    resize();
    window.addEventListener("resize", resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

    const launch = () => {
      const w = canvas.width;
      const h = canvas.height;
      // Mostly over the forest on both sides, where the sky shows.
      const side = Math.random();
      const x = side < 0.4 ? Math.random() * w * 0.22 : side < 0.8 ? w - Math.random() * w * 0.22 : Math.random() * w;
      const c = pick(palette);
      rockets.push({ x, y: h, vy: -(h * 0.9 + Math.random() * h * 0.3), burstY: h * (0.1 + Math.random() * 0.65), color: c, trail: c });
    };

    const burst = (r: Rocket) => {
      const n = 40 + Math.floor(Math.random() * 24);
      const speed = 45 + Math.random() * 35;
      const second = Math.random() < 0.5 ? pick(palette) : r.color;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const s = speed * (0.6 + Math.random() * 0.4);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.1 + Math.random() * 0.6, color: i % 3 ? r.color : second });
      }
    };

    let raf = 0;
    let last = performance.now();
    let nextLaunch = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      nextLaunch -= dt;
      if (nextLaunch <= 0) {
        launch();
        launch();
        if (Math.random() < 0.5) launch();
        nextLaunch = 0.18 + Math.random() * 0.25;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        ctx.fillStyle = r.trail;
        ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 3);
        if (r.y <= r.burstY) {
          burst(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= 1 - 1.6 * dt;
        s.vy = s.vy * (1 - 1.6 * dt) + 14 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // Sparks twinkle as they die.
        if (s.life < 0.4 && Math.random() < 0.5) continue;
        ctx.fillStyle = s.color;
        // Big sparks while fresh, single pixels as they fade.
        const size = s.life > 0.6 ? 2 : 1;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), size, size);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return createPortal(
    <div
      aria-hidden="true"
      data-fireworks=""
      className={`pointer-events-none fixed inset-0 z-[-5] bg-[color-mix(in_oklab,var(--color-water-900)_55%,transparent)] transition-opacity duration-700 starting:opacity-0 ${fading ? "opacity-0" : ""}`}
    >
      <canvas ref={canvasRef} className="block size-full [image-rendering:pixelated]" />
    </div>,
    document.body,
  );
}
