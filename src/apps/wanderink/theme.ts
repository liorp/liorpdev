import { apps, type Theme } from "../shared";

export const app = apps.wanderink;

/** Cream laid paper and navy pen, cobalt ink for visited. Night is the ink bottle. */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#f4ede0",
		surface: "#fbf6ec",
		text: "#16233b",
		muted: "#45526a",
		line: "#dccfb8",
		accent: "#2457b5",
		onAccent: "#ffffff",
	},
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0f1a2c",
			surface: "#17253b",
			text: "#f4ede0",
			muted: "#c3cad6",
			line: "#2b3b55",
			accent: "#8fb2f2",
			onAccent: "#0b1730",
		},
	},
	// Gloock (OFL) for display: a high-contrast ink serif. Hanken Grotesk (OFL) for text.
	fonts: {
		display: '"Gloock", ui-serif, Georgia, serif',
		body: '"Hanken Grotesk Variable", system-ui, -apple-system, sans-serif',
	},
	radius: "0.6rem",
	buttonRadius: "999px",
};

/** The hero keeps the paper palette in dark mode: the map art is a sheet in daylight. */
export const paper: Theme = { ...theme, dark: undefined };
