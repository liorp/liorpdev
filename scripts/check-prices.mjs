import assert from "node:assert/strict";
import { apps, priceRows } from "../src/apps/shared/data.ts";

for (const [app, product, regular, discounted, percent] of [
	[apps.cashout, "yearly", "$9.99 a year", "$6.99 a year", 30],
	[apps.heyfitt, "yearly", "$9.99 a year", "$6.99 a year", 30],
	[apps.evade, "removeAds", "$2.99", "$1.99", 33],
]) {
	for (const [date, active] of [
		["2027-01-30T12:00", true],
		["2027-01-31T23:59:59", true],
		["2027-02-01T00:00", false],
	]) {
		const rows = priceRows(app, new Date(date));
		assert.equal(
			rows.find((row) => row.id === product)?.price,
			active ? discounted : regular,
		);
		assert.deepEqual(
			rows.filter((row) => row.sale).map((row) => row.sale),
			active
				? [
						{
							regular: regular.split(" ")[0],
							label: "Winter sale",
							until: "until January 31",
							percent,
						},
					]
				: [],
		);
	}
}
console.log("18 price assertions passed across 9 local date cases.");
