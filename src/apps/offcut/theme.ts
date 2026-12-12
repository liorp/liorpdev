import { apps, type Theme } from "../shared";

export const app = apps.offcut;

// The app's own colors (App/UI/Theme.swift and the icon): chalk-line blue, tape-measure amber,
// graphite keys, birch paper.
export const colors = {
	chalk: "#2160E0",
	amber: "#F4C04E",
	graphite: "#1E2126",
	birch: "#F3EEE4",
	paper: "#FFFDF8",
	crayon: "#B3261E",
};

const fonts = {
	display:
		'"Big Shoulders Display Variable", "Offcut Display Fallback", "Arial Narrow", system-ui, sans-serif',
	body: '"Archivo Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
};

const shape = { radius: "0.875rem", buttonRadius: "0.75rem" };

/** The hero and the top bar: the page drenched in chalk-line blue, like the icon. */
export const chalk: Theme = {
	scheme: "dark",
	palette: {
		bg: colors.chalk,
		surface: "#1B52C4",
		text: "#FFFFFF",
		muted: "#E3EBFF",
		line: "#7FA2F0",
		accent: colors.amber,
		onAccent: colors.graphite,
	},
	fonts,
	...shape,
};

/** Everything below the hero: the app's birch paper, so its screenshots sit flush on the page. */
export const birch: Theme = {
	scheme: "light",
	palette: {
		bg: colors.birch,
		surface: colors.paper,
		text: colors.graphite,
		muted: "#5A5E66",
		line: "#D9D0BE",
		accent: colors.chalk,
		onAccent: "#FFFFFF",
	},
	fonts,
	...shape,
};

/** The trade tool screenshots and footer: the graphite of the operator keys. */
export const graphite: Theme = {
	scheme: "dark",
	palette: {
		bg: colors.graphite,
		surface: "#2B3038",
		text: "#F1EEE8",
		muted: "#B9BDC4",
		line: "#3F4650",
		accent: colors.amber,
		onAccent: colors.graphite,
	},
	fonts,
	...shape,
};
