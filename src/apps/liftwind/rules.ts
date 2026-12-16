/** Sample afternoon for one spot. Limits match the sub-250 g preset in liftwind_core, except gust, which the visitor sets. */

export type Verdict = "Fly" | "Caution" | "No fly";

export type SampleHour = {
	label: string;
	wind: number;
	gust: number;
	higher: number;
	rain: number;
	temp: number;
	kp: number;
	daylight: boolean;
};

export const GUST_MIN = 8;
export const GUST_MAX = 25;

/** sub-250 g preset from preset(0), gust excluded. */
export const preset = {
	wind: 10,
	higher: 12,
	rain: 20,
	temp: 32,
	kp: 4,
	daylight: true,
};

// The 1 PM row matches the Now screenshot. Later hours are a sample, not a live forecast.
export const sampleHours: SampleHour[] = [
	{
		label: "1 PM",
		wind: 6.8,
		gust: 11.2,
		higher: 9.3,
		rain: 5,
		temp: 73.4,
		kp: 2.3,
		daylight: true,
	},
	{
		label: "2 PM",
		wind: 8.4,
		gust: 14.6,
		higher: 10.1,
		rain: 8,
		temp: 75,
		kp: 2.3,
		daylight: true,
	},
	{
		label: "3 PM",
		wind: 9.2,
		gust: 18.4,
		higher: 11.4,
		rain: 12,
		temp: 76,
		kp: 3,
		daylight: true,
	},
	{
		label: "4 PM",
		wind: 7.1,
		gust: 12,
		higher: 9,
		rain: 6,
		temp: 74,
		kp: 2.3,
		daylight: true,
	},
	{
		label: "5 PM",
		wind: 6.4,
		gust: 10.5,
		higher: 8.2,
		rain: 4,
		temp: 68,
		kp: 2,
		daylight: true,
	},
	{
		label: "6 PM",
		wind: 5.5,
		gust: 9,
		higher: 7.4,
		rain: 2,
		temp: 60,
		kp: 2,
		daylight: false,
	},
];

type Check = {
	name: string;
	value: number;
	limit: number;
	unit: " mph" | "%" | "°F" | "";
	minimum: boolean;
};

/**
 * Same pass/fail as liftwind_core::evaluate: over a max limit fails, under a minimum fails,
 * and a wind value within 10% of its limit is Caution.
 */
export function judge(
	hour: SampleHour,
	gustLimit: number,
): { verdict: Verdict; reason: string } {
	const checks: Check[] = [
		{
			name: "Wind",
			value: hour.wind,
			limit: preset.wind,
			unit: " mph",
			minimum: false,
		},
		{
			name: "Gusts",
			value: hour.gust,
			limit: gustLimit,
			unit: " mph",
			minimum: false,
		},
		{
			name: "Wind higher up",
			value: hour.higher,
			limit: preset.higher,
			unit: " mph",
			minimum: false,
		},
		{
			name: "Rain",
			value: hour.rain,
			limit: preset.rain,
			unit: "%",
			minimum: false,
		},
		{
			name: "Temperature",
			value: hour.temp,
			limit: preset.temp,
			unit: "°F",
			minimum: true,
		},
		{ name: "Kp", value: hour.kp, limit: preset.kp, unit: "", minimum: false },
	];
	const failed: string[] = [];
	const warnings: string[] = [];
	for (const check of checks) {
		const outside = check.minimum
			? check.value < check.limit
			: check.value > check.limit;
		if (outside) failed.push(check.name);
		else if (
			check.unit === " mph" &&
			check.value > 0 &&
			check.value >= check.limit * 0.9
		)
			warnings.push(`${check.name} near limit`);
	}
	if (preset.daylight && !hour.daylight) failed.push("Outside daylight");
	const verdict: Verdict = failed.length
		? "No fly"
		: warnings.length
			? "Caution"
			: "Fly";
	const reason = failed[0] ?? warnings[0] ?? "Within your limits";
	return { verdict, reason };
}

export function flyCount(gustLimit: number): number {
	return sampleHours.filter((hour) => judge(hour, gustLimit).verdict === "Fly")
		.length;
}
