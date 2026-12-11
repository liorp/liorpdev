// The comparison rules of the app, ported from ~/Web/apps/deepwave/core/src (baseline.rs, compare.rs, copy.rs).
// check-rules.mjs runs the core's own test values against this file.

export type Verdict = "notEnough" | "more" | "less" | "noClearDifference";

export type Comparison = {
	withCount: number;
	withoutCount: number;
	withMedian: number | null;
	withoutMedian: number | null;
	difference: number | null;
	z: number | null;
	verdict: Verdict;
};

/** Each group needs this many nights before the app gives a verdict. */
export const MIN_NIGHTS = 5;
/** |z| at or above this is "More" or "Less". */
export const Z_LIMIT = 1.96;

export function median(values: number[]): number | null {
	const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
	if (sorted.length === 0) return null;
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 === 0
		? (sorted[mid - 1] + sorted[mid]) / 2
		: sorted[mid];
}

/** Mann-Whitney U as a z value, with tie correction and continuity correction. */
export function mannWhitneyZ(a: number[], b: number[]): number {
	const n = a.length;
	const m = b.length;
	let u = 0;
	for (const x of a) for (const y of b) u += x > y ? 1 : x === y ? 0.5 : 0;
	const pooled = [...a, ...b].sort((x, y) => x - y);
	let ties = 0;
	for (let i = 0; i < pooled.length; ) {
		let j = i;
		while (j < pooled.length && pooled[j] === pooled[i]) j++;
		const t = j - i;
		ties += t ** 3 - t;
		i = j;
	}
	const total = n + m;
	const variance = ((n * m) / 12) * (total + 1 - ties / (total * (total - 1)));
	const delta = u - (n * m) / 2;
	if (variance <= 0) return 0;
	return (
		(Math.sign(delta) * Math.max(Math.abs(delta) - 0.5, 0)) /
		Math.sqrt(variance)
	);
}

export function compareValues(a: number[], b: number[]): Comparison {
	const withMedian = median(a);
	const withoutMedian = median(b);
	const difference =
		withMedian != null && withoutMedian != null
			? withMedian - withoutMedian
			: null;
	const enough = a.length >= MIN_NIGHTS && b.length >= MIN_NIGHTS;
	const z = enough ? mannWhitneyZ(a, b) : null;
	const verdict: Verdict =
		z == null
			? "notEnough"
			: z >= Z_LIMIT
				? "more"
				: z <= -Z_LIMIT
					? "less"
					: "noClearDifference";
	return {
		withCount: a.length,
		withoutCount: b.length,
		withMedian,
		withoutMedian,
		difference,
		z,
		verdict,
	};
}

/** Rust prints a half as the even neighbour ("{:.0}"), so the page does too. */
export function roundHalfEven(value: number): number {
	const floor = Math.floor(value);
	const rest = value - floor;
	if (rest !== 0.5) return Math.round(value);
	return floor % 2 === 0 ? floor : floor + 1;
}

/** "58 min", "1 h 02 min": the app's duration format. */
export function duration(minutes: number): string {
	const m = roundHalfEven(minutes);
	return m < 60
		? `${m} min`
		: `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
}

export const verdictLabel: Record<Verdict, string> = {
	notEnough: "Not enough nights yet",
	more: "More",
	less: "Less",
	noClearDifference: "No clear difference",
};

/** The app's sentence for a deep sleep comparison (copy.rs, comparison_sentence). */
export function comparisonSentence(tag: string, c: Comparison): string {
	if (c.verdict === "notEnough" || c.difference == null)
		return verdictLabel.notEnough;
	if (c.verdict === "noClearDifference")
		return `No clear difference between ${c.withCount} nights with ${tag} and ${c.withoutCount} nights without.`;
	const direction = c.difference > 0 ? "more" : "less";
	return `On ${c.withCount} nights with ${tag} you got ${roundHalfEven(Math.abs(c.difference))} min ${direction} deep sleep than on ${c.withoutCount} nights without.`;
}

// Sleep age, ported from core/src/sleep_age.rs.

export type SleepNight = { asleep: number; awake: number; appleWatch: boolean };
export type SleepAge =
	| { ready: false; needs: number }
	| { ready: true; label: string; range: string | null; awakePercent: number };

/** Awake share of the night in percent. Apple Watch nights get 10 awake minutes added first. */
export function awakeShare(n: SleepNight): number {
	const awake = n.awake + (n.appleWatch ? 10 : 0);
	return (100 * awake) / Math.max(n.asleep + awake, 1);
}

export const ageFromShare = (percent: number) =>
	Math.round(25 + (percent - 6) / 0.21);

/** Linear interpolation between the two nearest ranks, as the core does it. */
export function percentile(values: number[], num: number, den: number): number {
	const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
	const position = Math.max(sorted.length - 1, 0) * Math.min(num, den);
	const index = Math.floor(position / den);
	const low = sorted[index] ?? 0;
	const high = sorted[index + 1] ?? low;
	return low + ((high - low) * (position % den)) / den;
}

const clampAge = (age: number) => Math.min(80, Math.max(20, age));

export function ageLabel(age: number): string {
	return age < 20 ? "20 or younger" : age > 80 ? "80 or older" : String(age);
}

/** Needs 14 nights. Uses the last 30. */
export function sleepAge(nights: SleepNight[]): SleepAge {
	const recent = nights.slice(-30);
	if (recent.length < 14) return { ready: false, needs: 14 - recent.length };
	const shares = recent.map(awakeShare);
	const awakePercent = percentile(shares, 1, 2);
	const low = clampAge(ageFromShare(percentile(shares, 1, 4)));
	const high = clampAge(ageFromShare(percentile(shares, 3, 4)));
	return {
		ready: true,
		label: ageLabel(ageFromShare(awakePercent)),
		range: low === high ? null : `${low} to ${high}`,
		awakePercent,
	};
}
