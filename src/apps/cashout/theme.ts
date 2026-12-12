import { apps, pairings, type Theme } from "../shared";

export const app = apps.cashout;

/**
 * The page is a guest check on a green counter, the same picture as the app icon: cream paper,
 * ledger-green ink, a gold coin. Two themes share one set of fonts.
 *
 * Besley is a Clarendon, the face of printed checks and ledgers. It is not one of the shared
 * pairings, so its file is self-hosted in ./fonts and declared in cashout.css.
 */
const fonts = {
	display: '"Besley Variable", ui-serif, Georgia, "Times New Roman", serif',
	body: pairings.archivo.body,
	mono: pairings.schibstedMartian.mono,
};

/** The check: cream paper, green ink. */
export const paper: Theme = {
	scheme: "light",
	palette: {
		bg: "#f3eddb",
		surface: "#e8e1ca",
		text: "#14261c",
		muted: "#47584c",
		line: "#b3c7ad",
		accent: "#17784a",
		onAccent: "#ffffff",
	},
	// Night: the check turns to a dark green carbon with cream ink. Same green, lifted to read on it.
	dark: {
		scheme: "dark",
		palette: {
			bg: "#16291f",
			surface: "#1d3328",
			text: "#f1ead6",
			muted: "#b2c6b4",
			line: "#3a5747",
			accent: "#45b07c",
			onAccent: "#04170e",
		},
	},
	fonts,
	radius: "0.375rem",
	buttonRadius: "0.375rem",
};

/** The counter the check lies on. */
export const felt: Theme = {
	scheme: "dark",
	palette: {
		bg: "#0e3a29",
		surface: "#134632",
		text: "#f3eddb",
		muted: "#a6d6b8",
		line: "#2c5e48",
		accent: "#f2b53a",
		onAccent: "#1d1503",
	},
	// Night: the counter deepens so the dark check still lifts off it.
	dark: {
		palette: {
			bg: "#051a11",
			surface: "#0a2619",
			line: "#1f4434",
		},
	},
	fonts,
	radius: "0.375rem",
	buttonRadius: "0.375rem",
};
