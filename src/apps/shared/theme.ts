import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { AppData } from "../data.gen";
import { systemFonts } from "./fonts";

/**
 * What makes one app page look different from the next. Every shared component takes a theme
 * and scopes it to its own root, so a single section can use a variant (say, an inverted band).
 */
export type Theme = {
	/** "dark" turns on Magic UI's dark: styles and dark form controls inside the component. */
	scheme: "light" | "dark";
	palette: {
		/** Page background. */
		bg: string;
		/** Cards, the top bar, quiet fills. */
		surface: string;
		/** Body text. Keep 4.5:1 or better against bg and surface. */
		text: string;
		/** Secondary text. Keep 4.5:1 or better against bg and surface. */
		muted: string;
		/** Hairlines and borders. */
		line: string;
		/** Brand colour. Used as a fill behind onAccent, never as body text. */
		accent: string;
		/** Text on the accent fill. */
		onAccent: string;
	};
	/** CSS font-family values. Pick a pairing from fonts.ts or use system stacks. */
	fonts: { display: string; body: string; mono?: string };
	/** Base corner radius for cards and frames. Default 1rem. */
	radius?: string;
	/** Button corner radius. Default 999px (pill). */
	buttonRadius?: string;
	/**
	 * The look in dark mode (explicit data-theme="dark", or no choice and the system is dark).
	 * Palette keys left out keep their light value. A theme without it looks the same in both modes.
	 */
	dark?: { scheme?: "light" | "dark"; palette: Partial<Theme["palette"]> };
};

const paletteVars = {
	bg: "--app-bg",
	surface: "--app-surface",
	text: "--app-text",
	muted: "--app-muted",
	line: "--app-line",
	accent: "--app-accent",
	onAccent: "--app-on-accent",
} as const;

/** The palette in force for one mode: the light palette, or the dark one over it. */
export function paletteFor(
	theme: Theme,
	mode: "light" | "dark",
): Theme["palette"] {
	return mode === "dark" && theme.dark
		? { ...theme.palette, ...theme.dark.palette }
		: theme.palette;
}

/** Black or white, whichever reads better on the given #rrggbb colour. */
export function readableOn(hex: string): string {
	const n = Number.parseInt(hex.replace("#", ""), 16);
	const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => {
		const s = c / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#0a0a0b" : "#ffffff";
}

/** A plain dark theme around an accent colour. A starting point for a page's own theme. */
export function darkTheme(
	accent: string,
	overrides: Partial<Theme> = {},
): Theme {
	return {
		scheme: "dark",
		palette: {
			bg: "#0b0b0d",
			surface: "#17171b",
			text: "#f2f0ea",
			muted: "#a8a59c",
			line: "#2c2c33",
			accent,
			onAccent: readableOn(accent),
		},
		fonts: { display: systemFonts.sans, body: systemFonts.sans },
		...overrides,
	};
}

/** A plain light theme around an accent colour. A starting point for a page's own theme. */
export function lightTheme(
	accent: string,
	overrides: Partial<Theme> = {},
): Theme {
	return {
		scheme: "light",
		palette: {
			bg: "#fbfaf7",
			surface: "#f0eee8",
			text: "#17171a",
			muted: "#5c5a55",
			line: "#d9d6cd",
			accent,
			onAccent: readableOn(accent),
		},
		fonts: { display: systemFonts.sans, body: systemFonts.sans },
		...overrides,
	};
}

/**
 * The theme as CSS custom properties. app.css turns them into Tailwind utilities.
 * A theme with a dark variant sets both palettes (--app-bg-light, --app-bg-dark ...) and the
 * class app-auto, and app.css picks one via the app-dark variant (choice or system).
 */
export function themeVars(theme: Theme): CSSProperties {
	const { fonts: f } = theme;
	const vars: Record<string, string> = {
		"--app-font-display": f.display,
		"--app-font-body": f.body,
		"--app-font-mono": f.mono ?? systemFonts.mono,
		"--app-radius": theme.radius ?? "1rem",
		"--app-radius-button": theme.buttonRadius ?? "999px",
	};
	const light = paletteFor(theme, "light");
	if (!theme.dark) {
		for (const [key, name] of Object.entries(paletteVars))
			vars[name] = light[key as keyof typeof paletteVars];
		return { ...vars, colorScheme: theme.scheme } as CSSProperties;
	}
	const dark = paletteFor(theme, "dark");
	for (const [key, name] of Object.entries(paletteVars)) {
		vars[`${name}-light`] = light[key as keyof typeof paletteVars];
		vars[`${name}-dark`] = dark[key as keyof typeof paletteVars];
	}
	vars["--app-scheme-light"] = theme.scheme;
	vars["--app-scheme-dark"] = theme.dark.scheme ?? theme.scheme;
	return vars as CSSProperties;
}

/** The classes a theme puts on its root: app-auto for a dark variant, and Magic UI's dark switch. */
export function themeClass(theme: Theme): string {
	const darkScheme = theme.dark?.scheme ?? theme.scheme;
	return cn(
		theme.dark && "app-auto",
		theme.scheme === "dark" && "dark",
		theme.scheme === "light" && darkScheme === "dark" && "dark-auto",
	);
}

/** className and style for the root element of anything themed. */
export function themed(theme: Theme, className?: string) {
	return {
		className: cn(themeClass(theme), className),
		style: themeVars(theme),
	};
}

/**
 * The page's faces from the app's design tokens (design.json in the app repo), the same faces its store screenshots
 * and the app itself use. Shared logic, per-app values: a page never names its own faces.
 */
export function designFonts(app: AppData, mono?: string): Theme["fonts"] {
	if (!app.design)
		throw new Error(
			`${app.slug}: no design tokens in data.gen.ts; run site_build.py`,
		);
	return {
		display: app.design.display.css,
		body: app.design.text.css,
		...(mono ? { mono } : {}),
	};
}
