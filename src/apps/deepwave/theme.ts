import { apps, pairings, type Theme } from "../shared";

export const app = apps.deepwave;

/** The app's own night palette (DESIGN.md in the app repo): deep blue for deep sleep, amber for a tag. */
export const colors = {
	deep: "#7F9BFF",
	tag: "#F2A65A",
	night: "#1B2550",
};

const fonts = {
	display: pairings.newsreaderFigtree.display,
	body: pairings.newsreaderFigtree.body,
};

/**
 * Landing page supports light and dark. The hypnogram bands stay night-dark.
 * Light uses a cool slate morning, not a cream paper default.
 */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#E8EDF6",
		surface: "#DDE4F0",
		text: "#0B1018",
		muted: "#3F4B61",
		line: "#B8C2D6",
		accent: "#3B5BB5",
		onAccent: "#F2F5F9",
	},
	dark: {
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
	},
	fonts,
	radius: "1rem",
};
