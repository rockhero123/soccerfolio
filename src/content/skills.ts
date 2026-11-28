/**
 * The skills team (spec 004): eleven players in a 1-4-3-3 formation.
 * Order inside each line = left to right on the board.
 */
export type SkillLine = "goalkeeper" | "defenders" | "midfielders" | "forwards";

export type SkillLogo =
  | "langgraph"
  | "opencode"
  | "hermes"
  | "typescript"
  | "angular"
  | "react"
  | "nodejs"
  | "mongodb"
  | "firebase"
  | "aws"
  | "html";

export type Skill = {
  /** Shown on the jersey. */
  name: string;
  /** Key of the inline SVG logo. */
  logo: SkillLogo;
  line: SkillLine;
};

export const skills: Skill[] = [
  { name: "LangGraph", logo: "langgraph", line: "forwards" },
  { name: "OpenCode", logo: "opencode", line: "forwards" },
  { name: "Hermes", logo: "hermes", line: "forwards" },
  { name: "TypeScript", logo: "typescript", line: "midfielders" },
  { name: "Angular", logo: "angular", line: "midfielders" },
  { name: "React", logo: "react", line: "midfielders" },
  { name: "Node.js", logo: "nodejs", line: "defenders" },
  { name: "MongoDB", logo: "mongodb", line: "defenders" },
  { name: "Firebase", logo: "firebase", line: "defenders" },
  { name: "AWS", logo: "aws", line: "defenders" },
  { name: "HTML", logo: "html", line: "goalkeeper" },
];
