/**
 * The example on the check is the week in the app's own screenshots (public/cashout/s1.jpg to
 * s3.jpg): Dec 6 to Dec 12, 2026, two jobs. Friday is the shift the visitor edits. The four
 * earlier shifts are fixed and add up to the totals card in s1.jpg ($487.58, 26.5 h, $18.40/h).
 */
import { dec, type Shift } from "./money";

const n = (text: string) => dec(text) ?? { c: 0n, s: 0 };

/** What the fields hold before the visitor types. The Friday shift at Juniper Bar in s2.jpg and s3.jpg. */
export const defaults = {
	hours: "5.5",
	wage: "5.50",
	cash: "64",
	card: "187.40",
	tipOut: "25",
};

export const tonight = { day: "Fri, Dec 11", job: "Juniper Bar" };
export const weekTitle = "Dec 6 to Dec 12, 2026";

export type WeekRow = { day: string; job: string; shift: Shift };

/** The screenshots show each shift's total, not its cash and card split, so tips kept are entered as one amount. */
const row = (
	day: string,
	job: string,
	hours: string,
	wage: string,
	tipsKeptCents: bigint,
): WeekRow => ({
	day,
	job,
	shift: {
		hours: n(hours),
		hourlyWage: n(wage),
		cashTips: tipsKeptCents,
		cardTips: 0n,
		tipOut: 0n,
	},
});

export const weekSoFar: WeekRow[] = [
	row("Sun, Dec 6", "Juniper Bar", "7", "5.50", 8100n),
	row("Tue, Dec 8", "Harbor Grill", "7.5", "2.13", 10400n),
	row("Wed, Dec 9", "Harbor Grill", "6.5", "2.13", 9100n),
	row("Thu, Dec 10", "Juniper Bar", "5.5", "5.50", 11300n),
];
