---
id: "009"
title: "The public"
status: draft
jira_epic: ""
depends_on: ["001"]
---

# 009 — The public

## Summary
The forest animals around the soccer field are the match's public. Today there are only a few; this spec grows them into a crowd. First, a catalog of every proposed character so the owner can approve each one; then the approved characters take their places around the field.

## Goals
- Make the field feel like a match with a crowd watching.
- Keep every character in the site's pixel-art style, with the same "enchanted" faces as the existing ones (spec 001 US-4).

## Non-goals
- Animating the crowd (cheering, waving) — a later story if wanted.
- Real or branded mascots: every character is original artwork.

## User stories

### US-1: Character catalog
**As the** owner, **I want** to see every proposed character in one place, **so that** I can approve or change each one before it goes on the page.

**Acceptance criteria**
- [ ] AC1 — A review page at `/characters` (not linked from the portfolio, `noindex`) shows every character in the owner's list, numbered, each drawn large on a parchment card with its name and whether it is **existing** (already on the page) or **new**.
- [ ] AC2 — New characters are original pixel art in `src/components/forest/publicArt.ts`, built like `characterArt.ts`: shaded token-colour shapes lit from the top left, a dark-wood outline, and an exaggerated face from `face.ts` (big pie-cut eyes, brows, grins, blushing cheeks).
- [ ] AC3 — The list (owner, in order): iguana, owl, grasshopper, puma, deer, sparrowhawk, wild boar, capybara, koala, jaguar, raccoon, moose, emu, armadillo, meerkat, bird, bee, worm, flower, mushroom, monkey, toucan, snail, frog, acorn, lion, tree, cat, fox, otter, dog, eagle, squirrel, red squirrel, beetle, ladybug, seagull, snake, bear, tiger, macaws, fireflies, praying mantis, wolf, lynx. Owl, bird, bee, flower (daisy and tulip), mushroom, snail, frog, acorn, tree and ladybug already exist; "macaws" is shown as a scarlet and a blue-and-gold macaw.
- [ ] AC4 — The owner marks each character approved or asks for changes; approvals are recorded in the open questions below.

**Jira:** —

### US-2: The crowd around the field
To be written once the catalog is approved: where the approved characters stand (forest bands and side panels), how many show on mobile, and how they stay clear of the field and header.

## Content / data model
```ts
// src/content/characterCatalog.ts
type CatalogEntry =
  | { name: string; source: "existing"; key: CharacterName }      // characterArt.ts
  | { name: string; source: "new"; key: PublicCharacterName };    // publicArt.ts
export const characterCatalog: CatalogEntry[];
```

## Design notes
- Reference: the existing forest characters (`ForestCharacters.tsx`, `characterArt.ts`).
- Mammals share a sitting, front-facing template (ears, tail, markings vary); birds share a perched template; insects, reptiles and others are drawn individually.

## Testing notes
- Vitest: every catalog entry resolves to a sprite; sprites use design tokens only.
- Playwright (US-2): the crowd never overlaps the field or the header at 375, 768 and 1280px.

## Open questions
- [ ] Which characters are approved, and what to change in the others (owner).
- [ ] How many characters the crowd should show at each screen width (US-2).
