import { flyCount, judge, sampleHours } from "./rules";

const at15 = sampleHours.map((hour) => judge(hour, 15).verdict);
if (at15.join(",") !== "Fly,Caution,No fly,Fly,Fly,No fly") {
	throw new Error(`gust 15: ${at15.join(",")}`);
}
if (judge(sampleHours[1], 14).verdict !== "No fly") {
	throw new Error("2 PM gust 14.6 must fail a limit of 14");
}
if (judge(sampleHours[2], 25).verdict !== "Caution") {
	throw new Error("3 PM wind 9.2 stays within 10% of the 10 mph limit");
}
if (flyCount(15) !== 3) throw new Error("expected 3 Fly hours at gust 15");
console.log("liftwind rules ok");
