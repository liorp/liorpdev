import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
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
};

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

/** The theme as CSS custom properties. app.css turns them into Tailwind utilities. */
export function themeVars(theme: Theme): CSSProperties {
	const { palette: p, fonts: f } = theme;
	return {
		"--app-bg": p.bg,
		"--app-surface": p.surface,
		"--app-text": p.text,
		"--app-muted": p.muted,
		"--app-line": p.line,
		"--app-accent": p.accent,
		"--app-on-accent": p.onAccent,
		"--app-font-display": f.display,
		"--app-font-body": f.body,
		"--app-font-mono": f.mono ?? systemFonts.mono,
		"--app-radius": theme.radius ?? "1rem",
		"--app-radius-button": theme.buttonRadius ?? "999px",
		colorScheme: theme.scheme,
	} as CSSProperties;
}

/** className and style for the root element of anything themed. */
export function themed(theme: Theme, className?: string) {
	return {
		className: cn(theme.scheme === "dark" && "dark", className),
		style: themeVars(theme),
	};
}
