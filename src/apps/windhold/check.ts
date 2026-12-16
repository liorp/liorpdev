import { coneWidth, covers, scentLine } from "./rules";

// windhold_core::sector_edge_wrap_light_and_gusts, from = 180, speed 10, gust 10.
if (!covers(180, 10, 10, 329)) throw new Error("329 should be inside");
if (covers(180, 10, 10, 328)) throw new Error("328 should be outside");
if (covers(180, 10, 10, 45)) throw new Error("45 should be outside at 10 mph");
if (!covers(180, 2, 2, 45)) throw new Error("light wind should cover 45");
if (!covers(180, 10, 20, 45)) throw new Error("gust 20 should cover 45");
// North wind blows scent south, and does not cover a deer side to the north.
if (covers(0, 10, 10, 0))
	throw new Error("north wind should miss a north deer side");
if (!covers(0, 10, 10, 180)) throw new Error("north wind should cover south");
if (scentLine(0) !== "Wind from the north blows scent south.") {
	throw new Error(scentLine(0));
}
if (Math.abs(coneWidth(10, 10) - 16) > 0.001) {
	throw new Error(`width ${coneWidth(10, 10)}`);
}
console.log("windhold rules ok");
