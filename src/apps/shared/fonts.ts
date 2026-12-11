/**
 * Fonts for the app pages. No Google Fonts request is needed: system stacks cost nothing, and the
 * pairings below are self-hosted variable fonts already installed from @fontsource-variable/*
 * (font-display: swap, bundled by Vite, only the ones a page imports are shipped).
 *
 * To use a pairing, import its packages in your page's main.tsx and put it in your theme:
 *
 *   import "@fontsource-variable/unbounded";
 *   import "@fontsource-variable/onest";
 *   const theme = darkTheme(app.accent, { fonts: pairings.unboundedOnest });
 *
 * Pick the pairing that fits the app's character. Mixing a display face from one pairing with a
 * body face from another is fine. Avoid Inter, Roboto, Geist, Space Grotesk, Fraunces and the
 * Instrument faces: the Impeccable detector flags them as overused.
 */

const sansFallback = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const serifFallback = 'ui-serif, "New York", Georgia, "Times New Roman", serif';

/** Zero-download stacks. */
export const systemFonts = {
	sans: sansFallback,
	rounded: `ui-rounded, "SF Pro Rounded", ${sansFallback}`,
	serif: serifFallback,
	mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};

export type FontPairing = {
	display: string;
	body: string;
	mono?: string;
	/** Packages to import in main.tsx. All are already in package.json. */
	packages: string[];
	/** What it suits. */
	character: string;
};

export const pairings = {
	bricolageHanken: {
		display: `"Bricolage Grotesque Variable", ${sansFallback}`,
		body: `"Hanken Grotesk Variable", ${sansFallback}`,
		packages: [
			"@fontsource-variable/bricolage-grotesque",
			"@fontsource-variable/hanken-grotesk",
		],
		character: "Warm, slightly quirky grotesque. Friendly consumer apps.",
	},
	unboundedOnest: {
		display: `"Unbounded Variable", ${sansFallback}`,
		body: `"Onest Variable", ${sansFallback}`,
		packages: ["@fontsource-variable/unbounded", "@fontsource-variable/onest"],
		character: "Wide and loud display. Games and arcade energy.",
	},
	bigShouldersPublic: {
		display: `"Big Shoulders Display Variable", "Arial Narrow", ${sansFallback}`,
		body: `"Public Sans Variable", ${sansFallback}`,
		packages: [
			"@fontsource-variable/big-shoulders-display",
			"@fontsource-variable/public-sans",
		],
		character:
			"Condensed industrial caps with a plain workhorse. Trades and job sites.",
	},
	newsreaderFigtree: {
		display: `"Newsreader Variable", ${serifFallback}`,
		body: `"Figtree Variable", ${sansFallback}`,
		packages: [
			"@fontsource-variable/newsreader",
			"@fontsource-variable/figtree",
		],
		character: "Editorial serif with a clean sans. Writing, stories, speech.",
	},
	archivo: {
		display: `"Archivo Variable", ${sansFallback}`,
		body: `"Archivo Variable", ${sansFallback}`,
		packages: ["@fontsource-variable/archivo"],
		character:
			"One sturdy family with weight and width axes. Signage, maps, data.",
	},
	schibstedMartian: {
		display: `"Schibsted Grotesk Variable", ${sansFallback}`,
		body: `"Schibsted Grotesk Variable", ${sansFallback}`,
		mono: `"Martian Mono Variable", ui-monospace, Menlo, monospace`,
		packages: [
			"@fontsource-variable/schibsted-grotesk",
			"@fontsource-variable/martian-mono",
		],
		character:
			"Crisp news grotesque with a wide mono for numbers. Money, logs, readouts.",
	},
	fredokaFigtree: {
		display: `"Fredoka Variable", ${systemFonts.rounded}`,
		body: `"Figtree Variable", ${sansFallback}`,
		packages: ["@fontsource-variable/fredoka", "@fontsource-variable/figtree"],
		character: "Soft rounded display. Party games and playful copy.",
	},
} satisfies Record<string, FontPairing>;
