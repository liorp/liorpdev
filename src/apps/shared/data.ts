import { type AppData, apps, type Inline, type Slug } from "../data.gen";

export * from "../data.gen";

/** 2.99 -> "$2.99" */
export const usd = (n: number) => `$${n.toFixed(2)}`;

/** Rich text runs as one plain string. */
export const plain = (runs: Inline[]) => runs.map((r) => r.text).join("");

/** True when the app sells Pro subscriptions, false when it only sells Remove Ads. */
export const hasPro = (app: AppData) =>
	app.prices.yearly != null || app.prices.monthly != null;

/** The other apps, for the footer. */
export const otherApps = (slug: Slug): AppData[] =>
	Object.values(apps).filter((a) => a.slug !== slug);

export type PriceRow = {
	id: "free" | "removeAds" | "monthly" | "yearly";
	label: string;
	price: string;
	note: string;
	/** The option to feature. Pro Yearly. */
	hero: boolean;
};

/** The app's price list as rows, cheapest commitment first. Wording follows COPY.md. */
export function priceRows(app: AppData): PriceRow[] {
	const p = app.prices;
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
			note: p.yearlyTrialDays
				? `${p.yearlyTrialDays}-day free trial for new subscribers.`
				: "Renews each year until you cancel.",
			hero: true,
		});
	return rows;
}
