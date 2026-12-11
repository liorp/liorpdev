import { apps, darkTheme, pairings } from "../shared";

export const app = apps.evade;

// The page's look lives here: palette, fonts, radii. Start from darkTheme or lightTheme, or
// write the whole Theme by hand. Any pairing used here must be imported in main.tsx.
export const theme = darkTheme(app.accent, {
	fonts: pairings.unboundedOnest,
	radius: "1.25rem",
});
