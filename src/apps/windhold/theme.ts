import { apps, designFonts, type Theme } from "../shared";

export const app = apps.windhold;

const fonts = designFonts(app);

/** Field paper from the map screen. Night uses the store-art pine. */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#f4efe6",
		surface: "#fffaf3",
		text: "#1c2418",
		muted: "#3f4a40",
		line: "#ddd4c6",
		accent: "#0a6152",
		onAccent: "#ffffff",
	},
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0c2e2a",
			surface: "#183c36",
			text: "#ffffff",
			muted: "#c9d6d0",
			line: "#2d524a",
			accent: "#69d9b3",
			onAccent: "#04241c",
		},
	},
	fonts,
	radius: "0.9rem",
	buttonRadius: "999px",
};
