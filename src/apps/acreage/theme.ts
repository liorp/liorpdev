import { apps, type Theme } from "../shared";
import { ground as land } from "./land";

export const app = apps.acreage;

/**
 * The page reads as a strip of farmland seen from above, so each section takes the colour of
 * a field in the hero drawing: corn, wheat stubble, worked soil, limestone gravel.
 * Besley is a Clarendon, the face of land-office notices and park signs. Public Sans sets the
 * body. Both are self-hosted (Besley from ./fonts, Public Sans from @fontsource-variable).
 */
const fonts = {
	display: '"Besley Variable", "Besley Fallback", ui-serif, Georgia, serif',
	body: '"Public Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
};

const shape = { radius: "0.875rem", buttonRadius: "0.625rem" };

export const tape = land.tape;
const ink = "#1c0e02";
const straw = "#f5ecd2";

/** Standing corn. The hero, the top bar and the features. */
export const corn: Theme = {
	scheme: "dark",
	palette: {
		bg: land.corn,
		surface: "#24523a",
		text: straw,
		muted: "#c5d2b5",
		line: "#37684d",
		accent: tape,
		onAccent: ink,
	},
	fonts,
	...shape,
};

/** Wheat stubble. How it works. */
export const wheat: Theme = {
	scheme: "light",
	palette: {
		bg: land.wheat,
		surface: "#e7c573",
		text: "#1e1a0c",
		muted: "#453a17",
		line: "#b98f34",
		accent: land.corn,
		onAccent: straw,
	},
	/** Stubble at dusk: the same gold, burnt down to its shadow. */
	dark: {
		scheme: "dark",
		palette: {
			bg: "#30250e",
			surface: "#3b2e13",
			text: straw,
			muted: "#dccb9e",
			line: "#5e4a20",
			accent: tape,
			onAccent: ink,
		},
	},
	fonts,
	...shape,
};

/** Worked ground. Price. */
export const soil: Theme = {
	scheme: "dark",
	palette: {
		bg: "#3a2a1f",
		surface: "#463327",
		text: straw,
		muted: "#d6c8b0",
		line: "#5c4533",
		accent: tape,
		onAccent: ink,
	},
	fonts,
	...shape,
};

/** Limestone gravel. Support, where there is the most to read. */
export const gravel: Theme = {
	scheme: "light",
	palette: {
		bg: "#e8e3d2",
		surface: "#dcd6c3",
		text: "#1a2019",
		muted: "#434b3e",
		line: "#c6bfa8",
		accent: land.corn,
		onAccent: straw,
	},
	/** Wet gravel at night: grey-green stone, the straw type of the dark bands. */
	dark: {
		scheme: "dark",
		palette: {
			bg: "#1c1e19",
			surface: "#262922",
			text: "#ece5cf",
			muted: "#b9bba8",
			line: "#3a3d33",
			accent: tape,
			onAccent: ink,
		},
	},
	fonts,
	...shape,
};

/** The dark field green of the app's export panel. Footer. */
export const dusk: Theme = {
	scheme: "dark",
	palette: {
		bg: "#12201a",
		surface: "#1a2c23",
		text: "#ece5cf",
		muted: "#adbaa6",
		line: "#27392f",
		accent: tape,
		onAccent: ink,
	},
	fonts,
	...shape,
};
