import type { Metadata } from "next";
import PixelArt from "@/components/pixel/PixelArt";
import { CHARACTERS } from "@/components/forest/characterArt";
import { PUBLIC_CHARACTERS } from "@/components/forest/publicArt";
import { characterCatalog } from "@/content/characterCatalog";

export const metadata: Metadata = {
  title: "Character catalog — the public",
  // A review page for the owner, not part of the portfolio.
  robots: { index: false, follow: false },
};

/**
 * The character catalog (spec 009 US-1, draft): every character proposed as
 * the public around the field, numbered, drawn large on a parchment card, so
 * the owner can approve each one.
 */
export default function CharacterCatalog() {
  return (
    <div className="mx-auto w-full max-w-6xl bg-pitch-dark/60 px-4 pt-32 pb-12">
      <div className="mb-10 flex flex-col items-center gap-3 text-center">
        <h1 className="pixel-frame-wood px-8 py-3 font-heading text-5xl tracking-wide text-ink uppercase">
          The public
        </h1>
        <p className="max-w-2xl pixel-frame-paper px-5 py-3 font-body text-lg text-ink">
          {characterCatalog.length} characters for the crowd around the field. Tell me the numbers you
          approve, and what to change in the others. “Existing” ones are already on the page.
        </p>
      </div>
      <ol className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {characterCatalog.map((entry, i) => {
          const art = entry.source === "existing" ? CHARACTERS[entry.key] : PUBLIC_CHARACTERS[entry.key];
          return (
            <li
              key={`${entry.source}-${entry.key}`}
              data-catalog-character={entry.key}
              className="flex flex-col items-center gap-3 pixel-frame-paper p-4"
            >
              {/* As large as fits: 5 px per art pixel, smaller for the tallest. */}
              <div
                className="grid h-52 w-full place-items-center bg-pitch-dark"
                style={{ "--px": `${Math.min(5, Math.floor(190 / art.canvas.height))}px` } as React.CSSProperties}
              >
                <PixelArt art={art} />
              </div>
              <div className="flex w-full items-baseline justify-between gap-2">
                <p className="font-heading text-2xl leading-none tracking-wide text-ink uppercase">
                  {i + 1}. {entry.name}
                </p>
                <span
                  className={`pixel-button px-2 font-heading text-sm uppercase text-ink ${
                    entry.source === "new" ? "bg-gold-500" : "bg-paper-300"
                  }`}
                >
                  {entry.source}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
