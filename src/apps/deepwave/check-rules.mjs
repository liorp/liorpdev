// Runs the DeepWave core's own test values (core/tests/statistics.rs) against the page's port.
// bun src/apps/deepwave/check-rules.mjs
import assert from "node:assert/strict";
import { compareValues, duration, median } from "./rules.ts";

const near = (a, b, e = 1e-8) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const fill = (v, n) => Array(n).fill(v);

const separated = compareValues([6, 7, 8, 9, 10], [1, 2, 3, 4, 5]);
assert.equal(separated.verdict, "more");
near(separated.z, 2.506718245);
near(compareValues(fill(2, 5), fill(1, 5)).z, 2.88, 1e-9);
assert.equal(
	compareValues(fill(1, 5), fill(1, 5)).verdict,
	"noClearDifference",
);
assert.equal(compareValues(fill(1, 4), fill(2, 8)).verdict, "notEnough");
assert.equal(compareValues([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]).verdict, "less");
near(compareValues([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]).z, -2.506718245);
assert.equal(median([...Array(30).keys()].map((i) => i + 1)), 15.5);
assert.equal(median([1, 2, 3, 4, 5, 6, 7]), 4);
assert.equal(median([]), null);
assert.equal(duration(58), "58 min");
assert.equal(duration(62), "1 h 02 min");

// Sleep age: values from core/tests/models.rs and briefs (6.0% is 25, 15.24% is 69, the limits, the Apple Watch +10).
import {
	ageFromShare,
	ageLabel,
	awakeShare,
	comparisonSentence,
	percentile,
	sleepAge,
} from "./rules.ts";

assert.equal(ageFromShare(6.0), 25);
assert.equal(ageFromShare(15.24), 69);
assert.equal(ageLabel(ageFromShare(2)), "20 or younger");
assert.equal(ageLabel(ageFromShare(25)), "80 or older");
near(
	awakeShare({ asleep: 450, awake: 20, appleWatch: false }),
	4.2553191489,
	1e-9,
);
near(awakeShare({ asleep: 450, awake: 20, appleWatch: true }), 6.25, 1e-9);
assert.equal(percentile([1, 2, 3, 4, 5], 1, 2), 3);
assert.equal(percentile([1, 2, 3, 4], 1, 4), 1.75);
assert.deepEqual(
	sleepAge(Array(13).fill({ asleep: 450, awake: 20, appleWatch: true })),
	{ ready: false, needs: 1 },
);
const steady = sleepAge(
	Array(14).fill({ asleep: 450, awake: 20, appleWatch: true }),
);
assert.equal(steady.label, "26");
assert.equal(steady.range, null);
// The core's own sentence (core/tests/copy_and_privacy.rs).
assert.equal(
	comparisonSentence("Late caffeine", {
		withCount: 9,
		withoutCount: 21,
		withMedian: 46,
		withoutMedian: 60,
		difference: -14,
		z: -3,
		verdict: "less",
	}),
	"On 9 nights with Late caffeine you got 14 min less deep sleep than on 21 nights without.",
);

import { roundHalfEven } from "./rules.ts";

assert.equal(roundHalfEven(19.5), 20);
assert.equal(roundHalfEven(20.5), 20);
assert.equal(roundHalfEven(20.4), 20);
assert.equal(duration(43.5), "44 min");
console.log("rules: 27 checks passed");

// The hero is one complete, contiguous illustrative night with a repeated 14-night history.
const { night, totalMinutes, stageMinutes, stageAt, clock, score, age } =
	await import("./nightData.ts");
assert.equal(night[0].start, 0);
night.forEach((s, i) => {
	assert.ok(s.end > s.start);
	if (i) assert.equal(s.start, night[i - 1].end);
});
assert.equal(totalMinutes, 450);
assert.equal(stageMinutes("Deep"), 82);
assert.equal(stageMinutes("Deep", 70), 25);
assert.equal(stageMinutes("Deep", 0), 0);
assert.equal(stageAt(95), "Core");
assert.equal(clock(0), "23:00");
assert.equal(clock(450), "06:30");
assert.equal(score, 100);
assert.equal(stageMinutes("Awake"), 24);
assert.ok(stageMinutes("Deep") >= 80 && stageMinutes("Deep") <= 100);
assert.equal(age.label, "32");
near(age.awakePercent, (34 / 460) * 100);
console.log("hero: contiguous night, stage totals, score and age passed");
