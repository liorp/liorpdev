import { apps, pairings, type Theme } from "../shared";

export const app = apps.deepwave;

/** The app's own night palette (DESIGN.md in the app repo): deep blue for deep sleep, amber for a tag. */
export const colors = {
	deep: "#7F9BFF",
	tag: "#F2A65A",
	night: "#1B2550",
};

export const theme: Theme = {
	scheme: "dark",
	palette: {
		bg: "#0B1018",
		surface: "#151C27",
		text: "#F2F5F9",
		muted: "#9AA6B8",
		line: "#2A3446",
		accent: colors.deep,
		onAccent: "#0B1018",
	},
	fonts: {
		display: pairings.newsreaderFigtree.display,
		body: pairings.newsreaderFigtree.body,
	},
	radius: "1rem",
};
