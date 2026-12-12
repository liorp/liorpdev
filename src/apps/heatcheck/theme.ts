import { apps, type Theme } from "../shared";
import { type Severity, severityFill, severityInk } from "./tables";

export const app = apps.heatcheck;

/** One family, three widths: expanded for the reading and headings, normal for text, narrow for labels. */
const archivo =
	'"Archivo Variable", system-ui, -apple-system, "Segoe UI", sans-serif';
const fonts = { display: archivo, body: archivo, mono: archivo };

const ink = "#141417";

/**
 * Field-paint white and ink. On this page colour always means a heat category, so nothing
 * outside the demo is tinted: the accent is the ink itself.
 */
export const theme: Theme = {
	scheme: "light",
	palette: {
		bg: "#f7f8f5",
		surface: "#eceee8",
		text: ink,
		muted: "#494d47",
		line: "#c9cdc4",
		accent: ink,
		onAccent: "#ffffff",
	},
	// Night: the field under lights. Dark turf, field-paint white for type and the accent, so
	// colour still means only a heat category.
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0f1311",
			surface: "#191f1b",
			text: "#eef0ea",
			muted: "#a9b1a7",
			line: "#343c36",
			accent: "#eef0ea",
			onAccent: ink,
		},
	},
	fonts,
	radius: "0.75rem",
	buttonRadius: "0.5rem",
};

/**
 * The hero and the top bar take the colour of the category the visitor has dialled in.
 * Fill and ink are the app's own (Theme.swift). There is no lighter "muted" here: on a
 * coloured ground secondary text keeps the full ink so it stays above 4.5:1.
 */
export function categoryTheme(severity: Severity): Theme {
	const fill = severityFill[severity];
	const text = severityInk[severity];
	return {
		scheme: text === "#FFFFFF" ? "dark" : "light",
		palette: {
			bg: fill,
			surface: fill,
			text,
			muted: text,
			line: `color-mix(in srgb, ${text} 45%, ${fill})`,
			accent: text,
			onAccent: fill,
		},
		fonts,
		radius: "0.75rem",
		buttonRadius: "0.5rem",
	};
}
