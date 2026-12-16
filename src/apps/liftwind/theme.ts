import { apps, designFonts, type Theme } from "../shared";

export const app = apps.liftwind;

const fonts = designFonts(app);

/** Cream paper from the app screens. Night uses the store-art navy. */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#f6f1e7",
		surface: "#fffaf3",
		text: "#14242c",
		muted: "#3e5560",
		line: "#ddd4c6",
		accent: "#006160",
		onAccent: "#ffffff",
	},
	dark: {
		scheme: "dark",
		palette: {
			bg: "#08243b",
			surface: "#12354b",
			text: "#ffffff",
			muted: "#c5c8d0",
			line: "#2c4d63",
			accent: "#3dccc0",
			onAccent: "#04221f",
		},
	},
	fonts,
	radius: "0.9rem",
	buttonRadius: "999px",
};
