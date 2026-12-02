/**
 * Feature toggles. Each is off unless its environment variable is "true" at
 * build time (set it in `.env.local`, or as a repository variable for the
 * GitHub Pages build).
 */
export const features = {
  /** The theater with its curtain closed before the page (spec 900 US-2 AC6). */
  theater: process.env.NEXT_PUBLIC_FEATURE_THEATER === "true",
} as const;
