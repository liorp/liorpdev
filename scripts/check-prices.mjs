import assert from "node:assert/strict";
import {
	apps,
	dateStringInOffset,
	localDateString,
	priceRows,
	priceRowsForDate,
} from "../src/apps/shared/data.ts";

const PRO = [
	"offcut",
	"heatcheck",
	"cashout",
	"acreage",
	"cuecard",
	"deepwave",
];

/** Live App Store prices through 2026-12-13 (US). */
const BEFORE = {
	offcut: {
		monthly: "$2.99 a month",
		yearly: "$9.99 a year",
		removeAds: "$2.99",
	},
	heatcheck: {
		monthly: "$2.99 a month",
		yearly: "$9.99 a year",
		removeAds: "$2.99",
	},
	cashout: {
		monthly: "$1.99 a month",
		yearly: "$6.99 a year",
		removeAds: "$2.99",
	},
	acreage: {
		monthly: "$4.99 a month",
		yearly: "$9.99 a year",
		removeAds: "$2.99",
	},
	cuecard: {
		monthly: "$3.99 a month",
		yearly: "$14.99 a year",
		removeAds: "$2.99",
	},
	deepwave: {
		monthly: "$3.99 a month",
		yearly: "$9.99 a year",
		removeAds: "$2.99",
	},
};

const SALE_YEARLY = "$13.49 for the first year, then $19.99 a year";
const AFTER = {
	monthly: "$2.99 a month",
	yearly: "$19.99 a year",
	removeAds: "$2.99",
};

function rowPrice(rows, id) {
	return rows.find((r) => r.id === id)?.price;
}

function assertProBefore(slug, today) {
	const rows = priceRowsForDate(apps[slug], today);
	const expect = BEFORE[slug];
	assert.equal(
		rowPrice(rows, "monthly"),
		expect.monthly,
		`${slug} ${today} monthly`,
	);
	assert.equal(
		rowPrice(rows, "yearly"),
		expect.yearly,
		`${slug} ${today} yearly`,
	);
	assert.equal(
		rowPrice(rows, "removeAds"),
		expect.removeAds,
		`${slug} ${today} removeAds`,
	);
	assert.equal(
		rows.filter((r) => r.sale).length,
		0,
		`${slug} ${today} no sale`,
	);
	assert.match(
		rows.find((r) => r.id === "yearly").note,
		/7-day free trial/,
		`${slug} ${today} trial`,
	);
}

function assertProSale(slug, today) {
	const rows = priceRowsForDate(apps[slug], today);
	assert.equal(
		rowPrice(rows, "monthly"),
		AFTER.monthly,
		`${slug} ${today} monthly`,
	);
	assert.equal(
		rowPrice(rows, "yearly"),
		SALE_YEARLY,
		`${slug} ${today} yearly`,
	);
	assert.equal(
		rowPrice(rows, "removeAds"),
		AFTER.removeAds,
		`${slug} ${today} removeAds`,
	);
	const sale = rows.find((r) => r.id === "yearly")?.sale;
	assert.deepEqual(
		sale,
		{
			regular: "$19.99",
			label: "Winter sale",
			until: "until January 31",
			percent: 33,
			kind: "intro_offer_first_year",
		},
		`${slug} ${today} sale meta`,
	);
	assert.match(
		rows.find((r) => r.id === "yearly").note,
		/No free trial during the sale/,
		`${slug} ${today} no trial`,
	);
}

function assertProAfter(slug, today) {
	const rows = priceRowsForDate(apps[slug], today);
	assert.equal(
		rowPrice(rows, "monthly"),
		AFTER.monthly,
		`${slug} ${today} monthly`,
	);
	assert.equal(
		rowPrice(rows, "yearly"),
		AFTER.yearly,
		`${slug} ${today} yearly`,
	);
	assert.equal(
		rowPrice(rows, "removeAds"),
		AFTER.removeAds,
		`${slug} ${today} removeAds`,
	);
	assert.equal(
		rows.filter((r) => r.sale).length,
		0,
		`${slug} ${today} no sale`,
	);
	assert.match(
		rows.find((r) => r.id === "yearly").note,
		/7-day free trial/,
		`${slug} ${today} trial`,
	);
}

function assertRemoveAdsSale(slug, today, active) {
	const rows = priceRowsForDate(apps[slug], today);
	assert.equal(
		rowPrice(rows, "removeAds"),
		active ? "$1.99" : "$2.99",
		`${slug} ${today} removeAds`,
	);
	assert.deepEqual(
		rows.filter((r) => r.sale).map((r) => r.sale),
		active
			? [
					{
						regular: "$2.99",
						label: "Winter sale",
						until: "until January 31",
						percent: 33,
					},
				]
			: [],
		`${slug} ${today} sale`,
	);
}

let n = 0;

// Local calendar days (runner-local Date construction not required).
for (const day of ["2026-12-12", "2026-12-13"]) {
	for (const slug of PRO) {
		assertProBefore(slug, day);
		n += 1;
	}
	assertRemoveAdsSale("evade", day, true);
	assertRemoveAdsSale("taleme", day, true);
	n += 2;
}

for (const day of ["2026-12-14", "2027-01-31"]) {
	for (const slug of PRO) {
		assertProSale(slug, day);
		n += 1;
	}
	assertRemoveAdsSale("evade", day, true);
	assertRemoveAdsSale("taleme", day, true);
	n += 2;
}

for (const slug of PRO) {
	assertProAfter(slug, "2027-02-01");
	n += 1;
}
assertRemoveAdsSale("evade", "2027-02-01", false);
assertRemoveAdsSale("taleme", "2027-02-01", false);
n += 2;

// HeyFitt: no paid prices.
{
	const rows = priceRowsForDate(apps.heyfitt, "2026-12-20");
	assert.equal(rows.length, 1);
	assert.equal(rows[0].id, "free");
	n += 1;
}

// Timezone boundaries: same UTC instant, local dates in UTC-10 and UTC+14.
const cases = [
	["2026-12-12T12:00:00Z", { "-10": "2026-12-12", "+14": "2026-12-13" }],
	["2026-12-13T23:59:00-10:00", { "-10": "2026-12-13", "+14": "2026-12-14" }],
	["2026-12-14T00:01:00-10:00", { "-10": "2026-12-14", "+14": "2026-12-15" }],
	["2026-12-14T00:01:00+14:00", { "-10": "2026-12-13", "+14": "2026-12-14" }],
	["2027-01-31T12:00:00Z", { "-10": "2027-01-31", "+14": "2027-02-01" }],
	["2027-02-01T00:01:00-10:00", { "-10": "2027-02-01", "+14": "2027-02-02" }],
	["2027-02-01T00:01:00+14:00", { "-10": "2027-01-31", "+14": "2027-02-01" }],
];

for (const [iso, expect] of cases) {
	const instant = new Date(iso);
	assert.equal(
		dateStringInOffset(instant, -10),
		expect["-10"],
		`${iso} UTC-10`,
	);
	assert.equal(dateStringInOffset(instant, 14), expect["+14"], `${iso} UTC+14`);
	n += 2;
	for (const [_label, offset] of [
		["-10", -10],
		["+14", 14],
	]) {
		const today = dateStringInOffset(instant, offset);
		for (const slug of PRO) {
			if (today <= "2026-12-13") assertProBefore(slug, today);
			else if (today <= "2027-01-31") assertProSale(slug, today);
			else assertProAfter(slug, today);
			n += 1;
		}
		assertRemoveAdsSale(
			"evade",
			today,
			today >= "2026-12-12" && today <= "2027-01-31",
		);
		n += 1;
	}
}

// priceRows(now) uses the runner's local calendar day.
{
	const now = new Date(2026, 11, 20, 15, 0, 0);
	assert.equal(localDateString(now), "2026-12-20");
	assert.equal(rowPrice(priceRows(apps.offcut, now), "yearly"), SALE_YEARLY);
	n += 2;
}

console.log(
	`${n} price assertions passed across local dates and UTC-10 / UTC+14 boundaries.`,
);
