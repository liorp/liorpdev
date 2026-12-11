import { apps, systemFonts, type Theme } from "../shared";

export const app = apps.evade;

// The app's own look ("Hazard field", in its DESIGN.md and src/const/colors.ts): a black field,
// bone type, signal yellow for the primary action, one condensed bold face, square corners.
const fonts = {
	// Barlow Condensed Bold is the face the app ships. It is self-hosted from ./fonts (evade.css).
	display: `"Barlow Condensed", "Arial Narrow", ${systemFonts.sans}`,
	body: `"Archivo Variable", ${systemFonts.sans}`,
};
const square = { radius: "0px", buttonRadius: "0px" };

/** The field: the hero, how it works, features, the top bar and the footer. */
export const theme: Theme = {
	scheme: "dark",
	palette: {
		bg: "#0A0A0B",
		surface: "#151516",
		text: "#EDEDE6",
		muted: "#A8A8A1",
		line: "#343431",
		accent: "#FFD400",
		onAccent: "#0A0A0B",
	},
	fonts,
	...square,
};

/** Signal yellow as a whole band, for the price. */
export const signal: Theme = {
	scheme: "light",
	palette: {
		bg: "#FFD400",
		surface: "#F2C900",
		text: "#0A0A0B",
		muted: "#3D3300",
		line: "#0A0A0B",
		accent: "#0A0A0B",
		onAccent: "#FFD400",
	},
	fonts,
	...square,
};

/** Bone as a whole band, for support. */
export const bone: Theme = {
	scheme: "light",
	palette: {
		bg: "#EDEDE6",
		surface: "#E0E0D7",
		text: "#0A0A0B",
		muted: "#494943",
		line: "#C4C4BA",
		accent: "#0A0A0B",
		onAccent: "#EDEDE6",
	},
	fonts,
	...square,
};
