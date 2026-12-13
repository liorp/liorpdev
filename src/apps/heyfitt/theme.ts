import { apps, designFonts, lightTheme, type Theme } from "../shared";

export const app = apps.heyfitt;

/** Cream paper and pine green from the app icon and DESIGN.md. Mint lifts in dark mode. */
export const theme: Theme = lightTheme(app.accent, {
	fonts: designFonts(app),
	palette: {
		bg: "#fbfaf3",
		surface: "#edf0d9",
		text: "#003f30",
		muted: "#49645b",
		line: "#bccfc1",
		accent: app.accent,
		onAccent: "#fff",
	},
	// Night: the forest green of the sample-day band, cream type, the accent lifted to mint.
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0a1814",
			surface: "#11241d",
			text: "#f3f1e4",
			muted: "#a9c3b6",
			line: "#284239",
			accent: "#4fd1a8",
			onAccent: "#04241b",
		},
	},
});
