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
    "Software Engineer building intuitive, user-centered interfaces across logistics, entertainment, and tourism—leveraging AI-powered workflows to ship high-impact products.",
  portrait: {
    label:
      "Pixel-art portrait of Ricardo Martinez as a speedy soccer player in a yellow Colombia shirt, with a roguish grin",
  },
} as const;
