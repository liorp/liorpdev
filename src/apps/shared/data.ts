import {
	type AppData,
	apps,
	type Inline,
	type Prices,
	type Sale,
	type Slug,
} from "../data.gen";

export * from "../data.gen";

/** 2.99 -> "$2.99" */
export const usd = (n: number) => `$${n.toFixed(2)}`;

/** Rich text runs as one plain string. */
export const plain = (runs: Inline[]) => runs.map((r) => r.text).join("");

/** True when the app sells Pro subscriptions, false when it only sells Remove Ads. */
export const hasPro = (app: AppData) =>
	app.pricePhases.some((p) => p.yearly != null || p.monthly != null) ||
	app.prices.yearly != null ||
	app.prices.monthly != null;

/** The other apps, for the footer. */
export const otherApps = (slug: Slug): AppData[] =>
	Object.values(apps).filter((a) => a.slug !== slug);

/** Visitor-local calendar day as YYYY-MM-DD. */
export function localDateString(now: Date): string {
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, "0");
	const d = String(now.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/** Calendar day in a fixed UTC offset (hours), for timezone boundary tests. */
export function dateStringInOffset(now: Date, offsetHours: number): string {
	const shifted = new Date(now.getTime() + offsetHours * 3600_000);
	const y = shifted.getUTCFullYear();
	const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
	const d = String(shifted.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/** Phase in effect on a local calendar day. */
export function pricesOn(app: AppData, today: string): Prices {
	let current: Prices = {};
	for (const phase of app.pricePhases) {
		if (phase.starts && phase.starts > today) break;
		const { starts: _starts, ...rest } = phase;
		current = rest;
	}
	return current;
}

/** Sale when today is on or between starts and ends (inclusive). */
export function activeSale(app: AppData, today: string): Sale | null {
	const sale = app.sale;
	if (!sale) return null;
	if (today < sale.starts || today > sale.ends) return null;
	return sale;
}

/** Upcoming sale not yet started (for a quiet notice only). */
export function upcomingSale(app: AppData, today: string): Sale | null {
	const sale = app.sale;
	if (!sale || today >= sale.starts) return null;
	return sale;
}

export type PriceRow = {
	id: "free" | "removeAds" | "monthly" | "yearly";
	label: string;
	price: string;
	sale?: {
		regular: string;
		label: string;
		until: string;
		percent: number;
		kind?: "intro_offer_first_year";
	};
	note: string;
	/** The option to feature. Pro Yearly. */
	hero: boolean;
};

function formatUntil(ends: string): string {
	const lastDay = new Date(`${ends}T00:00:00`);
	return (
		"until " +
		lastDay.toLocaleDateString("en-US", {
			month: "long",
			day: "numeric",
		})
	);
}

/** The app's price list as rows for a visitor-local calendar day. */
export function priceRowsForDate(app: AppData, today: string): PriceRow[] {
	const p = pricesOn(app, today);
	const sale = activeSale(app, today);
	const onYearlyIntro =
		sale?.product === "yearly" && sale.kind === "intro_offer_first_year";
	const trialDays = onYearlyIntro ? undefined : p.yearlyTrialDays;

	const rows: PriceRow[] = [
		{
			id: "free",
			label: "Free",
			price: "$0",
			note: "Free to download. Shows ads.",
			hero: false,
		},
	];
	if (p.removeAds != null)
		rows.push({
			id: "removeAds",
			label: "Remove Ads",
			price: usd(p.removeAds),
			note: "Paid once. Turns ads off.",
			hero: false,
		});
	if (p.monthly != null)
		rows.push({
			id: "monthly",
			label: "Pro Monthly",
			price: `${usd(p.monthly)} a month`,
			note: "Renews each month until you cancel.",
			hero: false,
		});
	if (p.yearly != null)
		rows.push({
			id: "yearly",
			label: "Pro Yearly",
			price: `${usd(p.yearly)} a year`,
			note: trialDays
				? `${trialDays}-day free trial for new subscribers.`
				: "Renews each year until you cancel.",
			hero: true,
		});

	if (sale) {
		const row = rows.find((r) => r.id === sale.product);
		if (row) {
			const until = formatUntil(sale.ends);
			if (sale.kind === "intro_offer_first_year" && row.id === "yearly") {
				row.price = `${usd(sale.price)} for the first year, then ${usd(sale.regular)} a year`;
				row.note = `First year sale ${until}. Then ${usd(sale.regular)} a year. No free trial during the sale.`;
				row.sale = {
					regular: usd(sale.regular),
					label: sale.label,
					percent: sale.percent,
					until,
					kind: sale.kind,
				};
			} else {
				row.price = usd(sale.price) + (row.id === "yearly" ? " a year" : "");
				row.sale = {
					regular: usd(sale.regular),
					label: sale.label,
					percent: sale.percent,
					until,
				};
			}
		}
	}
	return rows;
}

/** The app's price list as rows, cheapest commitment first. Wording follows COPY.md. */
export function priceRows(app: AppData, now = new Date()): PriceRow[] {
	return priceRowsForDate(app, localDateString(now));
}
