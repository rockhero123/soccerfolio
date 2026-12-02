import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@/components/forest/characterArt";
import { PUBLIC_CHARACTERS } from "@/components/forest/publicArt";
import { characterCatalog } from "./characterCatalog";

describe("character catalog (spec 009 US-1)", () => {
  it("resolves every entry to a sprite drawn in design tokens only", () => {
    for (const entry of characterCatalog) {
      const art = entry.source === "existing" ? CHARACTERS[entry.key] : PUBLIC_CHARACTERS[entry.key];
      expect(art, entry.name).toBeDefined();
      expect(art.paths.length).toBeGreaterThan(0);
      for (const p of art.paths) expect(p.token).toMatch(/^(ink|[a-z]+-\d+)$/);
    }
  });

  it("lists every new character exactly once", () => {
    const fresh = characterCatalog.filter((e) => e.source === "new").map((e) => e.key);
    expect(new Set(fresh).size).toBe(fresh.length);
    expect([...fresh].sort()).toEqual(Object.keys(PUBLIC_CHARACTERS).sort());
  });
});
