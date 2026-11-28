import { site } from "./site";

/**
 * Hero content (spec 002).
 */
export const hero = {
  name: site.name,
  nickname: "Richi",
  role: site.role,
  // Final copy from the owner (first person).
  intro:
    "Software engineer with experience in creating intuitive, user-centered interfaces across sectors such as logistics, entertainment, and tourism. At a prominent software development consultancy, I have worked on projects for clients including Disney, delivering creative solutions that balance aesthetics with usability.",
  portrait: {
    label:
      "Pixel-art portrait of Ricardo Martinez as a speedy soccer player in a yellow Colombia shirt, with a roguish grin",
  },
} as const;
