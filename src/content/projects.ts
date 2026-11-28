/**
 * Selected projects (spec 006), from Ricardo's previous portfolio
 * (ricardomartinez10.github.io), texts cleaned up, with details from his CV. Images live in
 * `public/images/projects/` (copied from `design/`).
 */
export type ProjectCategory =
  "Web" | "Mobile app" | "Interactive installation" | "Java game";

/** Width and height are the file's real size, so `next/image` keeps its proportions. */
export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  title: string;
  /** 1–2 sentences, shown on the card. */
  summary: string;
  /** Full text, shown in the modal. */
  description: string;
  category: ProjectCategory;
  /** e.g. "July 2018"; omitted when there is none, and the modal hides it. */
  date?: string;
  client: string;
  tech: string[];
  /** Card preview. */
  image: ProjectImage;
  /** Modal images; when empty the preview is shown. */
  portraits: ProjectImage[];
  liveUrl?: string;
  repoUrl?: string;
  /** Shown on the site when true; inactive projects stay in the data but are hidden. */
  active: boolean;
};

/** Real pixel sizes of the image files in public/images/projects. */
const SIZES: Record<string, [number, number]> = {
  "7gems_profile.jpg": [1200, 900],
  "7gems5.jpeg": [2000, 956],
  "7gems4.jpeg": [2000, 1000],
  "apuestalo-profile.webp": [1200, 900],
  "move_one_profile.jpg": [1200, 900],
  "apuestalo1.webp": [1347, 595],
  "apuestalo2.png": [1347, 637],
  "p10.png": [288, 216],
  "p10_portrait.png": [791, 455],
  "p3.png": [288, 216],
  "p3_portrait.jpg": [792, 2564],
  "p1.png": [288, 216],
  "p12.png": [288, 216],
  "p12_portrait.png": [700, 382],
  "p2.png": [288, 216],
  "p2_portrait.png": [792, 2010],
  "p9.png": [288, 215],
  "p4.png": [288, 216],
  "p7.png": [288, 215],
  "p7_portrait2.png": [1200, 600],
  "p7_portrait3.png": [1200, 601],
  "p7_portrait4.png": [1200, 594],
};

const img = (file: string, alt: string): ProjectImage => {
  const [width, height] = SIZES[file];
  // Prefixed with the GitHub Pages sub-path; empty everywhere else.
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return { src: `${base}/images/projects/${file}`, alt, width, height };
};

/**
 * Every project, in display order. Only the `active` ones are shown (owner
 * decision); the inactive ones are kept for later.
 */
export const projectCatalog: Project[] = [
  {
    slug: "7gems",
    title: "7Gems",
    summary:
      "Feature development and maintenance for an AI-powered real estate analytics platform.",
    description:
      "Developed core data and analytics features for an AI-powered PropTech platform, empowering users to evaluate properties through automated comparable sales (comps), investment calculations, computer-vision photo analysis, location intelligence, and municipal zoning breakdowns.",
    category: "Web",
    // Owner decision: no date for this project.
    client: "7Gems",
    tech: ["Claude Code", "Next.js", "React"],
    image: img(
      "7gems_profile.jpg",
      "7Gems logo: a grid of blue and red squares beside the 7Gems name on a dark background",
    ),
    portraits: [
      img("7gems5.jpeg", "7Gems property view: an AI chat, a map of Miami listings, and the comparable sales summary for a lot"),
      img("7gems4.jpeg", "7Gems property view: the zoning and code analysis tab for a Miami lot, next to the listings map"),
    ],
    active: true,
  },
  {
    slug: "apuestalo",
    title: "Apuestalo",
    summary:
      "Engineered and maintained core features for a high-traffic online sports betting platform spanning 20+ sports disciplines.",
    description:
      "Designed and built responsive, user-centered interfaces for a multi-sport betting platform covering 20+ disciplines (including soccer, basketball, and tennis) simplifying complex live-betting workflows and supporting continuous platform stability.",
    category: "Web",
    // From the CV: sports-betting front-ends in AngularJS at Star Gold, Feb–May 2019.
    date: "February 2019",
    client: "Star Gold",
    tech: ["JavaScript", "Angular", "HTML", "CSS"],
    image: img(
      "apuestalo-profile.webp",
      "Apuestalo logo, white and orange on a dark background",
    ),
    portraits: [
      img("apuestalo1.webp", "Apuestalo home page: sports list, featured World Cup matches and the bet slip"),
      img("apuestalo2.png", "Apuestalo tennis odds for Wimbledon matches, with the bet slip"),
    ],
    active: true,
  },
  {
    slug: "lime-delivery",
    title: "Lime Delivery",
    summary:
      "A mobile app for a virtual liquor store in Cali, for both customers and stores.",
    description:
      "Development of a virtual liquor store app for the city of Cali, with experiences for both customers placing orders and stores managing them. Programmed the Android app in Java and designed the RESTful APIs with Node.js and Firebase, working with the designers and the business promoter.",
    category: "Mobile app",
    date: "June 2017",
    client: "Lime Delivery",
    tech: ["Android (Java)", "Node.js", "Firebase", "Retrofit 2", "RxJava"],
    image: img("p3.png", "Lime Delivery app preview"),
    portraits: [img("p3_portrait.jpg", "Lime Delivery app screens")],
    active: true,
  },
  {
    slug: "borondo",
    title: "Borondo",
    summary:
      "A culture app for Cali that gathers the city's cultural activities in one place.",
    description:
      "Design and development of a culture mobile app for the city of Cali, Colombia, that gathers the city's cultural activities in one place.",
    category: "Mobile app",
    date: "January 2016",
    client: "Icesi University",
    tech: ["Android (Java)", "Firebase"],
    image: img("p2.png", "Borondo culture app preview"),
    portraits: [img("p2_portrait.png", "Borondo app screens")],
    active: true,
  },
  {
    slug: "ingaser",
    title: "Ingaser",
    summary: "A landing page for an architecture firm.",
    description:
      "Development of a landing page for Ingaser, an architecture firm, presenting its services and projects.",
    category: "Web",
    date: "March 2018",
    client: "Paxzu Colombia",
    tech: ["HTML", "CSS", "Bootstrap"],
    image: img("p12.png", "Ingaser landing page preview"),
    portraits: [img("p12_portrait.png", "Ingaser architecture landing page")],
    liveUrl: "http://ingaser.com.co/",
    active: true,
  },
  {
    slug: "move-on",
    title: "Move On",
    summary:
      "An interactive rehab system for knee-injury recovery with game-based routines.",
    description:
      "Ricardo's graduation project, “Intervention in Physical Rehabilitation Experience for Knee Sports Injuries”. Move On is a portable, interactive rehab system for knee-injury recovery that complements the rehabilitation center so patients can keep recovering at home. It offers dynamic, game-based routines and interactive environments for every recovery phase, detailed guidance on each exercise and immediate feedback on its correct execution, helping patients get excellent results and stick to their treatment.",
    category: "Interactive installation",
    date: "April 2017",
    client: "Icesi University",
    tech: ["Java", "Processing", "Arduino", "Firebase"],
    image: img(
      "move_one_profile.jpg",
      "Move On logo: the words Move On and Interactive Rehabilitation in white on pink",
    ),
    portraits: [],
    active: true,
  },
  {
    slug: "jogo",
    title: "Jogo",
    summary:
      "An interactive website with the locations and details of the synthetic soccer fields in Cali.",
    description:
      "Jogo is an interactive website that gathers the location and information of every synthetic soccer field in the city of Cali, so players can find a place to play.",
    category: "Web",
    date: "July 2018",
    client: "Heavy Frames",
    tech: ["React", "CSS", "HTML"],
    image: img("p10.png", "Jogo website preview with a map of soccer fields"),
    portraits: [
      img("p10_portrait.png", "Jogo website showing soccer fields in Cali"),
    ],
    liveUrl: "https://ricardomartinez10.github.io/jogo/",
    active: false,
  },
  {
    slug: "sensturo",
    title: "Sensturo",
    summary:
      "An interactive installation that lets visitors perceive a possible future through their senses.",
    description:
      "Sensturo, “the future through the senses”, is an interactive work that creates an immersive space where visitors explore, alone or together, a possible perception of the future. Through body movement, one or more people live experiences made of sounds, lights and textures that place them in a future space.",
    category: "Interactive installation",
    date: "August 2016",
    client: "La Tertulia Museum",
    tech: ["Arduino"],
    image: img("p1.png", "Sensturo interactive installation preview"),
    portraits: [],
    active: false,
  },
  {
    slug: "hockey-town",
    title: "Hockey Town",
    summary:
      "A four-player air hockey game controlled from the players' phones or the keyboard.",
    description:
      "An air hockey table game with a four-player multiplayer mode: each player controls the game from their own phone or the laptop keyboard. Built for a networks class, with the Processing library for the user interface.",
    category: "Java game",
    date: "October 2016",
    client: "Icesi University",
    tech: ["Java", "Processing"],
    image: img("p4.png", "Hockey Town air hockey game preview"),
    portraits: [],
    active: false,
  },
  {
    slug: "wild-friends",
    title: "Wild Friends",
    summary:
      "A game built on trust between players, for a human–computer interaction class.",
    description:
      "A game based on the trust between its players, built as one of the projects of the human–computer interaction class.",
    category: "Java game",
    date: "September 2015",
    client: "Icesi University",
    tech: ["Java", "Processing"],
    image: img("p7.png", "Wild Friends game preview"),
    portraits: [
      img("p7_portrait2.png", "Wild Friends gameplay"),
      img("p7_portrait3.png", "Wild Friends game screen"),
      img("p7_portrait4.png", "Wild Friends players"),
    ],
    active: false,
  },
];

/** The projects shown on the site, in order. */
export const projects: Project[] = projectCatalog.filter((p) => p.active);
