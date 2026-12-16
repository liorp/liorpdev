import { COUNTRY_TOTAL } from "./countries";

export type Mark = "visited" | "lived" | "want";

const order: Mark[] = ["visited", "lived", "want"];

/** Clear, then visited, lived, want, then clear. Same cycle as wanderink_core. */
export function nextMark(current: Mark | undefined): Mark | undefined {
	if (!current) return "visited";
	const i = order.indexOf(current);
	return i === order.length - 1 ? undefined : order[i + 1];
}

/** Visited and lived count. Want does not. Percent uses the 242-country total. */
export function worldStats(marks: Record<string, Mark | undefined>): {
	countries: number;
	percentLabel: string;
} {
	const countries = Object.values(marks).filter(
		(mark) => mark === "visited" || mark === "lived",
	).length;
	const pct = (100 * countries) / COUNTRY_TOTAL;
	const percentLabel =
		countries === 0 ? "0" : pct < 10 ? pct.toFixed(1) : String(Math.round(pct));
	return { countries, percentLabel };
}
