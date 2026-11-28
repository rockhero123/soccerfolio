---
id: "006"
title: "Projects"
status: approved
jira_epic: "SOC-17"
depends_on: ["001"]
---

# 006 — Projects

## Summary
A grid of selected projects on the field: each card shows a preview image, title, short description, tech stack and links, and opens a detail modal with the full story and portrait images. Category filters narrow the grid.

## Goals
- Prove ability with real work (manifest G2).

## Non-goals
- Individual project detail pages (possible v2).
- A CMS or remote data: projects live in `src/content/projects.ts`.

## User stories

### US-1: Project cards grid
**As a** technical lead, **I want** to browse Ricardo's selected projects as a grid of cards, **so that** I can quickly see what he has built.

**Context**
Ten projects: 7Gems (owner's copy; card image `design/7gems_profile.jpg`, modal screenshots `7gems5.jpeg` and `7gems4.jpeg`), Apuestalo (owner's copy; card image `design/apuestalo-profile.webp`, modal screenshots `apuestalo1.webp` and `apuestalo2.png`), then the eight from Ricardo's previous portfolio (ricardomartinez10.github.io), with their texts cleaned up. Preview images are the thumbnails in `design/`:

| Preview | Project | Category | Shown |
|---|---|---|---|
| `7gems_profile.jpg` (the logo, padded to 4:3) | 7Gems | Web | yes |
| `apuestalo-profile.webp` (the logo, padded to 4:3) | Apuestalo | Web | yes |
| `p3.png` | Lime Delivery | Mobile app | yes |
| `p2.png` | Borondo | Mobile app | yes |
| `p12.png` | Ingaser | Web | yes |
| `move_one_profile.jpg` (the logo, padded to 4:3) | Move On | Interactive installation | yes |
| `p10.png` | Jogo | Web | no |
| `p1.png` | Sensturo | Interactive installation | no |
| `p4.png` | Hockey Town | Java game | no |
| `p7.png` | Wild Friends | Java game | no |

Logo previews (padded to 4:3) are centered on their own background color with wide margins, so the logo stays clear of the card's wooden frame; the padding is in the image file, not the card. Only the six shown projects appear on the site, in the order above (owner decision). The others stay in `src/content/projects.ts` with `active: false`, hidden but not deleted; filters only offer the categories of shown projects.

**Acceptance criteria**
- [ ] AC1 — Section `#projects` renders a card for each shown (`active`) project in `src/content/projects.ts`, in the order above, below its "Projects" title banner.
- [ ] AC2 — Each card shows the preview image (`next/image`, lazy-loaded, descriptive alt text), the title, a 1–2 sentence description, the tech stack as tags, and links to the live site and the repository when those URLs exist (no empty links).
- [ ] AC3 — Cards are drawn in the site's pixel style (a Stardew-style paper menu box, `pixel-frame-paper`: wooden pixel frame, notched corners, `ink` on `parchment`) and each has pixel grass (`GrassStrip`) along its bottom edge, like the section title banners. Tags are pixel chips; links are pixel buttons.
- [ ] AC4 — The whole card opens the project's detail modal (US-2) by mouse, touch and keyboard (Enter/Space on a focusable "view details" control) without nesting interactive elements; the live/repo links still work on their own.
- [ ] AC5 — The grid is responsive: 1 column at 375px, 2 at 768px, 3 from 1280px, with no horizontal scroll.

**Jira:** [SOC-18](https://soccerfolio.atlassian.net/browse/SOC-18)

### US-2: Project detail modal
**As a** recruiter, **I want** a detail view for each project, **so that** I can read the full story and see more images without leaving the page.

**Context**
Portrait images live in `design/`: `p10_portrait.png` (Jogo), `p3_portrait.jpg` (Lime Delivery), `p12_portrait.png` (Ingaser), `p2_portrait.png` (Borondo) and `p7_portrait2.png`, `p7_portrait3.png`, `p7_portrait4.png` (Wild Friends). Sensturo, Move On and Hockey Town have no portraits and show their preview image instead.

**Acceptance criteria**
- [ ] AC1 — The modal shows the project's title, full description, date (when it has one), client, category, tech stack, live URL and repository URL (each link only when it exists) and its portrait images (`next/image`, descriptive alt text); projects without portraits show their preview image.
- [ ] AC2 — The modal content scrolls inside the modal when it is taller than the screen; the page behind does not scroll while it is open.
- [ ] AC3 — An "X" button in the corner (accessible name "Close") closes it, and so does the Escape key; clicking the backdrop closes it too.
- [ ] AC4 — It is an accessible dialog: `role="dialog"`, `aria-modal="true"`, labelled by the project title; focus moves into it on open, stays inside while open, and returns to the card that opened it on close.
- [ ] AC5 — The modal matches the site's pixel style (a paper menu box with a wooden pixel frame, a pixel "X" button, allowed text/surface pairs from manifest §6) and works at 375px, 768px and 1280px.

**Jira:** [SOC-19](https://soccerfolio.atlassian.net/browse/SOC-19)

### US-3: Project category filters
**As a** visitor, **I want** to filter the projects by category, **so that** I only see the kind of work I care about.

**Acceptance criteria**
- [ ] AC1 — Filter buttons above the grid: "All", then each category used by the shown projects (now Web, Mobile app, Interactive installation), taken from `src/content/projects.ts`.
- [ ] AC2 — Choosing a filter shows only that category's cards; "All" (the default) shows every project.
- [ ] AC3 — The active filter is indicated visually and with `aria-pressed="true"`; the others have `aria-pressed="false"`.
- [ ] AC4 — The number of visible projects is announced to screen readers when the filter changes (a polite live region, e.g. "3 projects").
- [ ] AC5 — The filters are keyboard accessible, wrap on small screens with no horizontal scroll, and meet WCAG AA contrast in both states.

**Jira:** [SOC-20](https://soccerfolio.atlassian.net/browse/SOC-20)

## Content / data model
```ts
// src/content/projects.ts
export type ProjectCategory =
  | "Web"
  | "Mobile app"
  | "Interactive installation"
  | "Java game";

export type ProjectImage = { src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** 1–2 sentences, shown on the card. */
  summary: string;
  /** Full text, shown in the modal. */
  description: string;
  category: ProjectCategory;
  date?: string; // e.g. "July 2018"; omitted → the modal hides it
  client: string;
  tech: string[];
  image: ProjectImage; // card preview
  portraits: ProjectImage[]; // modal images; empty → the preview is shown
  liveUrl?: string;
  repoUrl?: string;
  active: boolean; // false → kept in the data but not shown
};

export const projectCatalog: Project[] = [/* the ten projects above */];
export const projects = projectCatalog.filter((p) => p.active); // what the site shows
```
Images are copied from `design/` to `public/images/projects/` and served with `next/image`.

## Design notes
- Matches the design guidelines in `manifest.md` §6 (pixel style, token ramps, text on surfaces).
- Cards and modal reuse existing pieces where they fit: `GrassStrip`, the pixel frames and pixel buttons. Filter buttons are pixel buttons; the pressed one is `pitch-dark` with `chalk` text and sits one pixel lower.
- Source content: the project modals of ricardomartinez10.github.io (titles, descriptions, dates, clients, tech, live links for Jogo and Ingaser), typos fixed.
- Updated from the owner's CV (`cv_source_data/`): Lime Delivery starts in June 2017 and adds the Node.js/Firebase REST APIs; Move On is named as the graduation project.

## Testing notes
- Vitest: cards render from `projects.ts`; links are hidden when their URLs are missing; the modal shows every field and falls back to the preview image; Escape and the X close it; filter logic returns the right projects and sets `aria-pressed`.
- Playwright: clicking a card opens its modal and focus returns on close; Escape closes it; the modal scrolls; clicking a filter changes the visible cards and announces the count; the grid has 1/2/3 columns at 375/768/1280px; an axe check (modal open and closed) finds no serious issues.

## Open questions
- [x] Which projects to include: the eight above, from the previous portfolio (owner), plus Apuestalo, first (owner: a sports betting platform, Web; JavaScript, Angular, HTML, CSS). Date and client inferred from the CV (Star Gold, February 2019) — confirm.
- [x] Filters: yes, by category (owner decision).
- [x] Projects without portraits show their preview image (owner decision).
- [x] Texts: reuse the old site's content, cleaned up (owner decision).
- [x] 7Gems, first (owner: AI-powered real estate analytics platform, Web; Claude Code, Next.js, React). No date (owner decision); client "7Gems" assumed — confirm.
- [ ] Repository URLs: none known yet; repo links stay hidden until the owner adds them.
