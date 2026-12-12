import { apps, type Theme } from "../shared";

export const app = apps.taleme;

/*
 * The app's own colours (~/Web/apps/taleme/DESIGN.md, "Redacted dossier"): paper, ink and one
 * vermilion. The generated accent (pink) is not used: TaleMe's brand colour is vermilion.
 * The page is built from three bands in those colours, so there are three themes.
 */
export const ink = "#16130f";
export const paper = "#fbfaf6";
export const vermilion = "#ff4a1c";

// Fraunces 900 is the face of the app's wordmark, headings and story text. It is self-hosted
// from ./fonts (see taleme.css). Figtree stands in for the app's Nunito on controls and body.
const fonts = {
	display: '"Fraunces", Georgia, "Times New Roman", serif',
	body: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
};
const shape = { radius: "14px", buttonRadius: "14px" };

/** The hero and the top bar: the app's hand-off screen. Ink on vermilion is 5.5:1. */
export const vermilionTheme: Theme = {
	scheme: "light",
	palette: {
		bg: vermilion,
		surface: "#fffefa",
		text: ink,
		muted: "#2b1208",
		line: ink,
		accent: ink,
		onAccent: paper,
	},
	fonts,
	...shape,
};

/** The ink band in dark mode: the palette of inkTheme below. */
const inkPalette = {
	bg: ink,
	surface: "#26221b",
	text: paper,
	muted: "#c5bfb1",
	line: "#453f35",
	accent: vermilion,
	onAccent: ink,
};

/**
 * The page shell and the top bar. Vermilion like the hero in light mode. In dark mode the bar
 * turns to ink, so the bright band is the hero alone and does not follow the reader down.
 */
export const barTheme: Theme = {
	...vermilionTheme,
	dark: { scheme: "dark", palette: inkPalette },
};

/**
 * Reading sections: features, price, support. In dark mode they are the dossier's carbon
 * copy: paper-white type and rules on warm carbon black, with the same vermilion.
 */
export const paperTheme: Theme = {
	scheme: "light",
	palette: {
		bg: paper,
		surface: "#f2efe6",
		text: ink,
		muted: "#4a453d",
		line: "#cdc8bb",
		accent: vermilion,
		onAccent: ink,
	},
	dark: {
		scheme: "dark",
		palette: {
			bg: "#211d18",
			surface: "#2b2620",
			text: paper,
			muted: "#c9c2b3",
			line: "#4d463b",
		},
	},
	fonts,
	...shape,
};

/** Support sits one step deeper so it reads as its own sheet. */
export const tableTheme: Theme = {
	...paperTheme,
	palette: { ...paperTheme.palette, bg: "#f2efe6", surface: "#fbfaf6" },
	dark: {
		scheme: "dark",
		palette: { ...paperTheme.dark?.palette, bg: "#1a1713", surface: "#211d18" },
	},
};

/** How it works and the footer. */
export const inkTheme: Theme = {
	scheme: "dark",
	palette: inkPalette,
	fonts,
	...shape,
};
