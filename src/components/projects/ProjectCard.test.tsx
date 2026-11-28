import { cleanup, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { projectCatalog, projects, type Project } from "@/content/projects";
import ProjectCard from "./ProjectCard";
import ProjectGrid from "./ProjectGrid";

afterEach(cleanup);

/** A shown project with a live link. */
const ingaser = projects.find((p) => p.slug === "ingaser")!;

const ORDER = [
  "7Gems",
  "Apuestalo",
  "Lime Delivery",
  "Borondo",
  "Ingaser",
  "Move On",
];

const base: Project = {
  ...ingaser,
  slug: "fixture",
  title: "Fixture",
  liveUrl: undefined,
  repoUrl: undefined,
};

describe("ProjectGrid — AC1: a card per project, in order", () => {
  it("renders every project from projects.ts, in the spec order", () => {
    render(<ProjectGrid />);
    const titles = screen
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual(ORDER);
    expect(projects.map((p) => p.title)).toEqual(ORDER);
  });

  it("keeps inactive projects in the catalog but does not show them", () => {
    const hidden = projectCatalog.filter((p) => !p.active).map((p) => p.title);
    expect(hidden).toEqual(["Jogo", "Sensturo", "Hockey Town", "Wild Friends"]);
    expect(projects.every((p) => p.active)).toBe(true);
    render(<ProjectGrid />);
    for (const title of hidden) {
      expect(screen.queryByRole("heading", { name: title })).toBeNull();
    }
  });

  it("uses the design thumbnails from public/images/projects", () => {
    const files = projects.map((p) => p.image.src.split("/").pop());
    expect(files).toEqual([
      "7gems_profile.jpg",
      "apuestalo-profile.webp",
      "p3.png",
      "p2.png",
      "p12.png",
      "move_one_profile.jpg",
    ]);
    projects.forEach((p) =>
      expect(p.image.src).toMatch(/^\/images\/projects\//),
    );
  });
});

describe("ProjectCard — AC2: image, title, summary, tech and existing links", () => {
  it("shows a lazy preview image with alt text, the title, summary and tech tags", () => {
    const { container } = render(<ProjectCard project={ingaser} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("alt", ingaser.image.alt);
    expect(img).toHaveAttribute("loading", "lazy");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Ingaser");
    expect(container).toHaveTextContent(ingaser.summary);
    const tags = within(
      screen.getByRole("list", { name: "Tech stack" }),
    ).getAllByRole("listitem");
    expect(tags.map((t) => t.textContent)).toEqual(ingaser.tech);
  });

  it("keeps every summary to 1–2 sentences", () => {
    projects.forEach((p) => {
      const sentences = p.summary.split(/(?<=[.!?])\s+/).filter(Boolean);
      expect(sentences.length, p.title).toBeLessThanOrEqual(2);
    });
  });

  it("links to the live site and repository when they exist, in a new tab", () => {
    render(
      <ProjectCard
        project={{
          ...base,
          liveUrl: "https://live.example",
          repoUrl: "https://repo.example",
        }}
      />,
    );
    const live = screen.getByRole("link", { name: /Live site/ });
    const code = screen.getByRole("link", { name: /Code/ });
    expect(live).toHaveAttribute("href", "https://live.example");
    expect(code).toHaveAttribute("href", "https://repo.example");
    for (const a of [live, code]) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("renders no empty links when the URLs are missing", () => {
    render(<ProjectCard project={base} />);
    expect(screen.queryByRole("link", { name: /Live site|Code/ })).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});

describe("ProjectCard — AC3: pixel card with grass", () => {
  it("is a paper menu box with a wooden pixel frame, ink text and pixel grass at the bottom", () => {
    const { container } = render(<ProjectCard project={ingaser} />);
    const card = container.querySelector("[data-project]")!;
    expect(card).toHaveClass("pixel-frame-paper", "text-ink");
    expect(card.className).not.toMatch(/rounded/);
    const grass = card.querySelector("[data-grass-strip]")!;
    expect(grass).toHaveAttribute("aria-hidden", "true");
    expect(grass).toHaveClass("absolute", "-bottom-[calc(2*var(--px))]");
  });

  it("shows tags as pixel chips and links as pixel buttons", () => {
    const { container } = render(<ProjectCard project={ingaser} />);
    container
      .querySelectorAll('[aria-label="Tech stack"] li')
      .forEach((tag) => expect(tag).toHaveClass("bg-paper-300"));
    expect(screen.getByRole("link", { name: /Live site/ })).toHaveClass(
      "pixel-button",
      "bg-gold-500",
      "text-ink",
    );
  });

  it("uses tokens only", () => {
    const html = renderToStaticMarkup(<ProjectGrid />);
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![-\w])/);
  });
});

describe("ProjectCard — AC4: the whole card opens the detail view", () => {
  it("has one focusable open link to #project-<slug>, stretched over the card", () => {
    render(<ProjectCard project={ingaser} />);
    const open = screen.getByRole("link", { name: "Ingaser — view details" });
    expect(open).toHaveAttribute("href", "#project-ingaser");
    expect(open.className).toContain("after:absolute");
    expect(open.className).toContain("after:inset-0");
  });

  it("does not nest interactive elements, and raises the live/repo links above the open link", () => {
    const { container } = render(<ProjectCard project={ingaser} />);
    container
      .querySelectorAll("a")
      .forEach((a) => expect(a.querySelector("a, button")).toBeNull());
    expect(screen.getByRole("link", { name: /Live site/ })).toHaveClass(
      "relative",
      "z-10",
    );
  });

  it("gives every project a unique slug", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((s) => expect(s).toMatch(/^[a-z0-9-]+$/));
  });
});

describe("ProjectGrid — AC5: responsive columns", () => {
  it("is 1 column on phones, 2 from 768px and 3 from 1280px", () => {
    const { container } = render(<ProjectGrid />);
    expect(container.querySelector("[data-project-grid]")).toHaveClass(
      "grid-cols-1",
      "md:grid-cols-2",
      "xl:grid-cols-3",
    );
  });
});
