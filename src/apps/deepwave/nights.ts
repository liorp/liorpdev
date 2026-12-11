import type { SleepNight } from "./rules";

// 28 sample nights, four weeks from Monday. Deep sleep minutes per night.
const deep = [
	62, 44, 66, 58, 41, 47, 70, 59, 68, 44, 64, 39, 52, 61, 71, 46, 63, 57, 65,
	45, 69, 60, 72, 48, 67, 42, 50, 63,
];

export type SampleNight = SleepNight & { deep: number };

export const nights: SampleNight[] = deep.map((minutes, i) => ({
	deep: minutes,
	asleep: 410 + ((i * 37) % 50),
	awake: 26 + ((i * 13) % 18),
	appleWatch: true,
}));

export const weekdays = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
];

/** The app's preset tag names, each with the nights tagged when the page opens. */
export const tags = [
	{
		id: "caffeine",
		name: "Late caffeine",
		preset: [1, 4, 9, 11, 15, 19, 23, 25],
	},
	{ id: "alcohol", name: "Alcohol", preset: [5, 12, 19, 26] },
	{
		id: "exercise",
		name: "Exercise",
		preset: [2, 6, 8, 10, 14, 18, 20, 22, 24],
	},
] as const;

export type TagId = (typeof tags)[number]["id"];
