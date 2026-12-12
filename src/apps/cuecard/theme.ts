import { apps, type Theme } from "../shared";

export const app = apps.cuecard;

/** Colours from the app itself (PrompterUIView.ink, UIColor.tally) plus a studio paper grey. */
export const ink = "#f5f0e6";
export const tallyRed = "#ff4f45";

const fonts = {
	display: '"Radio Canada Big", "Helvetica Neue", Arial, sans-serif',
	body: '"Radio Canada", "Helvetica Neue", Arial, sans-serif',
	// Small labels use the text face. The page has no code or data that asks for a mono.
	mono: '"Radio Canada", "Helvetica Neue", Arial, sans-serif',
};

const shape = { radius: "0.5rem", buttonRadius: "999px" };

/** The prompter glass: black, warm white type, tally red. Hero, features, price, footer. */
export const glass: Theme = {
	scheme: "dark",
	palette: {
		bg: "#000000",
		surface: "#161615",
		text: ink,
		muted: "#aaa59b",
		line: "#2e2d2a",
		accent: tallyRed,
		onAccent: "#0a0a0b",
	},
	fonts,
	...shape,
};

/** A full field of tally red with black type. How it works. */
export const tally: Theme = {
	scheme: "light",
	palette: {
		bg: tallyRed,
		surface: "#f0372d",
		text: "#0a0a0b",
		muted: "#3a0d0a",
		line: "#b8352e",
		accent: "#0a0a0b",
		onAccent: ink,
	},
	/** The studio with the lights down: the tally lamp glows through a dark red field. */
	dark: {
		scheme: "dark",
		palette: {
			bg: "#2b0b08",
			surface: "#3a120e",
			text: ink,
			muted: "#e6b9b2",
			line: "#5e221c",
			accent: tallyRed,
			onAccent: "#0a0a0b",
		},
	},
	fonts,
	...shape,
};

/** Grey seamless paper, the backdrop of a small studio. Support, where the long text is. */
export const paper: Theme = {
	scheme: "light",
	palette: {
		bg: "#d3d5d6",
		surface: "#c4c7c9",
		text: "#0b0b0c",
		muted: "#3c3f42",
		line: "#a9adb0",
		accent: "#c72921",
		onAccent: "#ffffff",
	},
	/** The same seamless paper with the key light off: charcoal, warm white type. */
	dark: {
		scheme: "dark",
		palette: {
			bg: "#1b1c1d",
			surface: "#25272a",
			text: "#eceae6",
			muted: "#a9adb0",
			line: "#36393c",
			accent: tallyRed,
			onAccent: "#0a0a0b",
		},
	},
	fonts,
	...shape,
};
