import { apps, designFonts, type Theme } from "../shared";

export const app = apps.wanderink;

const fonts = designFonts(app);

/** Paper and navy from the map screen. Night uses the store-art teal. */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#f3eee4",
		surface: "#fffaf2",
		text: "#142033",
		muted: "#3d4d63",
		line: "#ddd3c4",
		accent: "#0c4f4c",
		onAccent: "#ffffff",
	},
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0a2b38",
			surface: "#123c48",
			text: "#ffffff",
			muted: "#c5d5d8",
			line: "#24525c",
			accent: "#62dfbe",
			onAccent: "#04241f",
		},
	},
	fonts,
	radius: "0.9rem",
	buttonRadius: "999px",
};
