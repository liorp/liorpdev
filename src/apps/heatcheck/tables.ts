/**
 * The heat tables, ported line for line from the app:
 * ~/Web/apps/heatcheck/App/Sources/Domain/GuidelineTable.swift (bands, guidance, sources),
 * App/Sources/UI/Theme.swift (colours) and App/Sources/Domain/Models.swift (Format.temp).
 *
 * This is safety information. Do not edit a number, a name or a sentence here by hand:
 * change the app first, then copy. check-thresholds.mjs replays the app's unit tests against
 * this file and against the rendered page.
 *
 * No imports and no TypeScript-only syntax, so Node can load this file directly for the check.
 */

/** Severity drives colour only. The category name and guidance always come from the table. */
export type Severity =
	| "normal"
	| "low"
	| "caution"
	| "elevated"
	| "high"
	| "veryHigh"
	| "extreme";

export type GuidelineBand = {
	/** Inclusive lower bound in °F after rounding the reading to 0.1 °F. null = no lower bound. */
	minF: number | null;
	/** The range exactly as printed in the source, for example "82.3 to 87.0". */
	printedRange: string;
	name: string;
	severity: Severity;
	guidance: string;
};

export type GuidelineSource = {
	title: string;
	publisher: string;
	url: string;
	/** How the printed table was turned into lower bounds. */
	boundaryNote: string;
};

export type GuidelineTableID =
	| "ksiCategory1"
	| "ksiCategory2"
	| "ksiCategory3"
	| "acsmFit"
	| "acsmHighRisk";

export type GuidelineTable = {
	id: GuidelineTableID;
	shortName: string;
	title: string;
	summary: string;
	source: GuidelineSource;
	/** Ordered from coolest to hottest. */
	bands: GuidelineBand[];
};

/** Theme.swift, Severity.fill. The hex values are the ones in the app's DESIGN.md. */
export const severityFill: Record<Severity, string> = {
	normal: "#3DB366",
	low: "#EDE88C",
	caution: "#FAD133",
	elevated: "#F79433",
	high: "#DB2E29",
	veryHigh: "#851217",
	extreme: "#121214",
};

/** Theme.swift, Severity.ink: near-black on the four lighter fills, white on the three darker. */
export const severityInk: Record<Severity, string> = {
	normal: "#141417",
	low: "#141417",
	caution: "#141417",
	elevated: "#141417",
	high: "#FFFFFF",
	veryHigh: "#FFFFFF",
	extreme: "#FFFFFF",
};

/** Readings are rounded to one decimal (the precision the tables are printed in) before comparing. */
export function rounded(f: number): number {
	return Math.round(f * 10) / 10;
}

/** The index of the band a reading falls in. Same loop as GuidelineTable.classify. */
export function classifyIndex(
	table: GuidelineTable,
	fahrenheit: number,
): number {
	const r = rounded(fahrenheit);
	let index = 0;
	table.bands.forEach((band, i) => {
		if (band.minF !== null && r >= band.minF - 0.0001) index = i;
	});
	return index;
}

export function classify(
	table: GuidelineTable,
	fahrenheit: number,
): GuidelineBand {
	return table.bands[classifyIndex(table, fahrenheit)];
}

/** Format.number: whole readings print without a decimal, others with one. */
export function formatNumber(f: number): string {
	const r = rounded(f);
	return r === Math.round(r) ? r.toFixed(0) : r.toFixed(1);
}

/** Format.temp */
export function formatTemp(f: number): string {
	return `${formatNumber(f)}°F`;
}

// Korey Stringer Institute regional table

const ksiSource: GuidelineSource = {
	title:
		"Wet Bulb Globe Temperature Monitoring: WBGT categories (Cat 1, Cat 2, Cat 3)",
	publisher:
		"Korey Stringer Institute, University of Connecticut. Regions from Grundstein et al., Applied Geography 56 (2015) 55-60.",
	url: "https://koreystringer.institute.uconn.edu/prevention/wet-bulb-globe-temperature-monitoring/",
	boundaryNote:
		"The printed ranges leave 0.1 °F gaps (for example Cat 1 green is “< 76.1” and yellow starts at 76.2). HeatCheck puts a reading that falls in a gap into the more restrictive category.",
};

const ksiGuidance = [
	"Normal activities. Provide at least three separate rest breaks each hour with a minimum duration of 3 min each during the workout.",
	"Use discretion for intense or prolonged exercise. Provide at least three separate rest breaks each hour with a minimum duration of 4 min each.",
	"Maximum practice time is 2 h. For football: players are restricted to helmet, shoulder pads, and shorts during practice. If the WBGT rises to this level during practice, players may continue to work out wearing football pants without changing to shorts. For all sports: provide at least four separate rest breaks each hour with a minimum duration of 4 min each.",
	"Maximum practice time is 1 h. For football: no protective equipment may be worn during practice, and there may be no conditioning activities. For all sports: there must be 20 min of rest breaks distributed throughout the hour of practice.",
	"No outdoor workouts. Delay practice until a cooler WBGT is reached.",
];

/** Printed values from the KSI table, in °F: green "< a", yellow, orange, red, black "≥ e". */
const ksiPrinted = [
	["< 76.1", "76.2 to 81.1", "81.2 to 84.1", "84.2 to 86.0", "≥ 86.1"],
	["< 79.7", "79.8 to 84.6", "84.7 to 87.6", "87.7 to 89.6", "≥ 89.7"],
	["< 82.2", "82.3 to 87.0", "87.1 to 90.0", "90.1 to 92.0", "≥ 92.1"],
];

/** Inclusive lower bounds. The gap value ("< a" excluded, yellow printed from a + 0.1) goes up. */
const ksiMins = [
	[76.1, 81.2, 84.2, 86.1],
	[79.7, 84.7, 87.7, 89.7],
	[82.2, 87.1, 90.1, 92.1],
];

const ksiIds: GuidelineTableID[] = [
	"ksiCategory1",
	"ksiCategory2",
	"ksiCategory3",
];

const ksiWhere = [
	"Coolest region: much of the northern US and higher elevations.",
	"Middle region: a band across the central US and parts of the West and Northeast.",
	"Hottest region: the South, Southeast and desert Southwest.",
];

function ksi(category: 1 | 2 | 3): GuidelineTable {
	const p = ksiPrinted[category - 1];
	const m = ksiMins[category - 1];
	return {
		id: ksiIds[category - 1],
		shortName: `KSI Cat ${category}`,
		title: `KSI regional table, Category ${category}`,
		summary: `${ksiWhere[category - 1]} Your organisation's policy decides which category applies to you.`,
		source: ksiSource,
		bands: [
			{
				minF: null,
				printedRange: p[0],
				name: "Green",
				severity: "normal",
				guidance: ksiGuidance[0],
			},
			{
				minF: m[0],
				printedRange: p[1],
				name: "Yellow",
				severity: "caution",
				guidance: ksiGuidance[1],
			},
			{
				minF: m[1],
				printedRange: p[2],
				name: "Orange",
				severity: "elevated",
				guidance: ksiGuidance[2],
			},
			{
				minF: m[2],
				printedRange: p[3],
				name: "Red",
				severity: "high",
				guidance: ksiGuidance[3],
			},
			{
				minF: m[3],
				printedRange: p[4],
				name: "Black",
				severity: "extreme",
				guidance: ksiGuidance[4],
			},
		],
	};
}

// ACSM 2007 position stand, Table 2 (training and noncontinuous activity)

const acsmSource: GuidelineSource = {
	title:
		"Exertional Heat Illness during Training and Competition. Position stand, Table 2 (training and noncontinuous activity columns).",
	publisher:
		"American College of Sports Medicine. Armstrong LE et al., Medicine & Science in Sports & Exercise 39(3):556-572, 2007.",
	url: "https://pubmed.ncbi.nlm.nih.gov/17473783/",
	boundaryNote:
		"The printed ranges step in 0.1 °F with no gaps. Footnote f of the table says local climate and acclimatization may allow activity above these levels only after consulting sports medicine staff.",
};

/** min, printed, name, severity, fit guidance, high-risk guidance */
const acsmRows: [number | null, string, string, Severity, string, string][] = [
	[
		null,
		"≤ 50.0",
		"Up to 50 °F",
		"normal",
		"Normal activity.",
		"Normal activity.",
	],
	[
		50.1,
		"50.1 to 65.0",
		"50.1 to 65.0 °F",
		"normal",
		"Normal activity.",
		"Normal activity.",
	],
	[
		65.1,
		"65.1 to 72.0",
		"65.1 to 72.0 °F",
		"low",
		"Normal activity.",
		"Increase the rest:work ratio. Monitor fluid intake.",
	],
	[
		72.1,
		"72.1 to 78.0",
		"72.1 to 78.0 °F",
		"caution",
		"Normal activity. Monitor fluid intake.",
		"Increase the rest:work ratio and decrease total duration of activity.",
	],
	[
		78.1,
		"78.1 to 82.0",
		"78.1 to 82.0 °F",
		"elevated",
		"Normal activity. Monitor fluid intake.",
		"Increase the rest:work ratio; decrease intensity and total duration of activity.",
	],
	[
		82.1,
		"82.1 to 86.0",
		"82.1 to 86.0 °F",
		"high",
		"Plan intense or prolonged exercise with discretion; watch at-risk individuals carefully.",
		"Increase the rest:work ratio to 1:1, decrease intensity and total duration of activity. Limit intense exercise. Watch at-risk individuals carefully.",
	],
	[
		86.1,
		"86.1 to 90.0",
		"86.1 to 90.0 °F",
		"veryHigh",
		"Limit intense exercise and total daily exposure to heat and humidity; watch for early signs and symptoms.",
		"Cancel or stop practice and competition.",
	],
	[
		90.1,
		"≥ 90.1",
		"90.1 °F and up",
		"extreme",
		"Cancel exercise. Uncompensable heat stress exists for all athletes.",
		"Cancel exercise.",
	],
];

function acsm(highRisk: boolean): GuidelineTable {
	return {
		id: highRisk ? "acsmHighRisk" : "acsmFit",
		shortName: highRisk ? "ACSM high-risk" : "ACSM fit",
		title: highRisk
			? "ACSM national table: non-acclimatized, unfit or high-risk"
			: "ACSM national table: acclimatized, fit, low-risk",
		summary: highRisk
			? "One table for the whole country. Uses the column for unacclimatized, unfit or high-risk athletes."
			: "One table for the whole country, from the column for athletes acclimatized to training in the heat for at least 3 weeks.",
		source: acsmSource,
		bands: acsmRows.map((row) => ({
			minF: row[0],
			printedRange: row[1],
			name: row[2],
			severity: row[3],
			guidance: highRisk ? row[5] : row[4],
		})),
	};
}

export const tables: GuidelineTable[] = [
	ksi(1),
	ksi(2),
	ksi(3),
	acsm(false),
	acsm(true),
];

export function tableById(id: GuidelineTableID): GuidelineTable {
	const table = tables.find((t) => t.id === id);
	if (!table) throw new Error(`No table ${id}`);
	return table;
}

/** The scale the page's slider covers, in °F. The tables themselves have no upper or lower end. */
export const scaleMin = 70;
export const scaleMax = 95;

/** Where a band starts and ends on the scale, as fractions from 0 to 1. null when it is off the scale. */
export function bandSpan(
	table: GuidelineTable,
	index: number,
): { from: number; to: number } | null {
	const start = table.bands[index].minF ?? Number.NEGATIVE_INFINITY;
	const end = table.bands[index + 1]?.minF ?? Number.POSITIVE_INFINITY;
	const lo = Math.max(start, scaleMin);
	const hi = Math.min(end, scaleMax);
	if (hi <= lo) return null;
	const span = scaleMax - scaleMin;
	return { from: (lo - scaleMin) / span, to: (hi - scaleMin) / span };
}
