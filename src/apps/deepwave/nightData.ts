import { sleepAge } from "./rules";

export type Stage = "Awake" | "REM" | "Core" | "Deep";
export type Segment = { stage: Stage; start: number; end: number };
// Authored illustrative night, 23:00–06:30. No recorded user data.
export const night: Segment[] = [
	{ stage: "Awake", start: 0, end: 20 },
	{ stage: "Core", start: 20, end: 45 },
	{ stage: "Deep", start: 45, end: 95 },
	{ stage: "Core", start: 95, end: 120 },
	{ stage: "REM", start: 120, end: 145 },
	{ stage: "Awake", start: 145, end: 160 },
	{ stage: "Core", start: 160, end: 185 },
	{ stage: "Deep", start: 185, end: 217 },
	{ stage: "Core", start: 217, end: 250 },
	{ stage: "REM", start: 250, end: 280 },
	{ stage: "Core", start: 280, end: 325 },
	{ stage: "Awake", start: 325, end: 340 },
	{ stage: "Core", start: 340, end: 382 },
	{ stage: "REM", start: 382, end: 427 },
	{ stage: "Core", start: 427, end: 440 },
	{ stage: "Awake", start: 440, end: 450 },
];
export const totalMinutes = night.at(-1)?.end ?? 0;
export const stageMinutes = (stage: Stage, until = totalMinutes) =>
	night.reduce(
		(sum, s) =>
			sum +
			(s.stage === stage ? Math.max(0, Math.min(until, s.end) - s.start) : 0),
		0,
	);
export const stageAt = (minute: number) =>
	night.find((s) => minute < s.end)?.stage ?? "Awake";
export const clock = (minute: number) => {
	const time = (23 * 60 + Math.round(minute)) % 1440;
	return `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}`;
};
const awake = stageMinutes("Awake");
const asleep = totalMinutes - awake;
// core/src/score.rs: 14 identical consecutive nights have 100 regularity.
// Duration: 30 * (1 - distance from 420..540 / 120). Continuity: 30 * clamp((% - 65) / 20).
// Score and age depict that repeated history, not a one-night score or age.
export const score = Math.round(
	40 +
		30 * Math.max(0, 1 - Math.max(420 - asleep, asleep - 540, 0) / 120) +
		30 * Math.min(1, Math.max(0, ((100 * asleep) / totalMinutes - 65) / 20)),
);
export const age = sleepAge(
	Array.from({ length: 14 }, () => ({ asleep, awake, appleWatch: true })),
);
