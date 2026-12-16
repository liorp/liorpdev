import { COUNTRY_TOTAL } from "./countries";
import { nextMark, worldStats } from "./rules";

if (COUNTRY_TOTAL !== 242)
	throw new Error(`expected 242, got ${COUNTRY_TOTAL}`);
if (nextMark(undefined) !== "visited") throw new Error("first tap");
if (nextMark("visited") !== "lived") throw new Error("second tap");
if (nextMark("lived") !== "want") throw new Error("third tap");
if (nextMark("want") !== undefined) throw new Error("fourth tap clears");
const marks: Record<string, "visited" | "lived" | "want" | undefined> = {};
for (let i = 0; i < 37; i++) marks[`c${i}`] = "visited";
marks.extra = "want";
marks.home = "lived";
const stats = worldStats(marks);
if (stats.countries !== 38) throw new Error(`count ${stats.countries}`);
if (stats.percentLabel !== "16") {
	throw new Error(
		`37 visited + 1 lived should round to 16%, got ${stats.percentLabel}`,
	);
}
const one = worldStats({ a: "visited" });
if (one.percentLabel !== "0.4") throw new Error(one.percentLabel);
console.log("wanderink rules ok");
