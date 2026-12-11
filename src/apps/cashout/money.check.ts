/**
 * Checks money.ts against the expected values in the app's own unit tests
 * (~/Web/apps/cashout/Tests/MoneyTests.swift and AggregationTests.swift) and against the
 * figures in the app's screenshots. Run it with: bun src/apps/cashout/money.check.ts
 */
import { defaults, weekSoFar } from "./example";
import {
	addDec,
	cmpDec,
	dec,
	formatHours,
	formatMoney,
	grossTips,
	hourlyRate,
	netTips,
	parseAmount,
	type Shift,
	summarize,
	toCents,
	total,
	wagePay,
} from "./money";

const d = (text: string) => {
	const value = dec(text);
	if (!value) throw new Error(`bad number in the check itself: ${text}`);
	return value;
};
const cents = (text: string) => toCents(d(text));
const shift = (
	hours: string,
	wage: string,
	cash = "0",
	card = "0",
	tipOut = "0",
): Shift => ({
	hours: d(hours),
	hourlyWage: d(wage),
	cashTips: cents(cash),
	cardTips: cents(card),
	tipOut: cents(tipOut),
});

let passed = 0;
const failures: string[] = [];
function check(name: string, got: unknown, want: unknown) {
	const show = (v: unknown) => (typeof v === "bigint" ? `${v}c` : String(v));
	if (got === want) passed += 1;
	else failures.push(`${name}: got ${show(got)}, want ${show(want)}`);
}

// MoneyTests.testShiftTotalsWithTipOut
const a = shift("6.5", "2.13", "84.00", "162.37", "24.60");
check(
	"wagePay 6.5 x 2.13 = 13.845 rounds to 13.85",
	wagePay(a),
	cents("13.85"),
);
check("grossTips", grossTips(a), cents("246.37"));
check("netTips subtracts tip-out", netTips(a), cents("221.77"));
check("total", total(a), cents("235.62"));
check("hourlyRate 235.62 / 6.5 rounds to 36.25", hourlyRate(a), cents("36.25"));

// MoneyTests.testTipOutLargerThanTipsGivesNegativeTipsButWagesStillCount
const b = shift("4", "10", "5", "0", "15");
check("tip-out larger than tips: netTips", netTips(b), cents("-10"));
check("tip-out larger than tips: total", total(b), cents("30"));

// MoneyTests.testZeroHoursHasNoHourlyRate
const c = shift("0", "15", "40");
check("zero hours: no hourly rate", hourlyRate(c), null);
check("zero hours: total", total(c), cents("40"));
check("zero hours: summary has no rate", summarize([c]).hourlyRate, null);

// MoneyTests.testRoundingIsHalfUpToTheCent
check("1.005 rounds to 1.01", toCents(d("1.005")), 101n);
check("1.004 rounds to 1.00", toCents(d("1.004")), 100n);
check("-1.005 rounds to -1.01", toCents(d("-1.005")), -101n);

// MoneyTests.testWagePayIsRoundedPerShiftSoSummaryMatchesRows
const three = [0, 1, 2].map(() => shift("1", "2.135"));
check(
	"wages rounded per shift: 3 x 2.14",
	summarize(three).wagePay,
	cents("6.42"),
);
check(
	"summary total equals the sum of the rows",
	summarize(three).total,
	three.reduce((sum, s) => sum + total(s), 0n),
);

// MoneyTests.testDecimalHasNoFloatingPointDrift
check("0.1 + 0.2 = 0.3", cmpDec(addDec(d("0.1"), d("0.2")), d("0.3")), 0);
const dimes = Array.from({ length: 100 }, () => shift("1", "0", "0.1"));
check("100 shifts of $0.10 add to $10", summarize(dimes).total, cents("10"));

// AggregationTests.testSummaryWithTipOutAndWages
const s = summarize([
	shift("6", "2.13", "50", "150", "20"),
	shift("4", "15", "30", "0", "0"),
]);
check("summary hours", formatHours(s.hours), "10");
check("summary wagePay 12.78 + 60", s.wagePay, cents("72.78"));
check("summary cashTips", s.cashTips, cents("80"));
check("summary cardTips", s.cardTips, cents("150"));
check("summary tipOut", s.tipOut, cents("20"));
check("summary netTips", s.netTips, cents("210"));
check("summary total", s.total, cents("282.78"));
check(
	"summary hourlyRate 28.278 rounds to 28.28",
	s.hourlyRate,
	cents("28.28"),
);
check("summary tipsPerHour", s.tipsPerHour, cents("21"));
check("summary averagePerShift", s.averagePerShift, cents("141.39"));

// AggregationTests.testEmptySummary
check("empty summary total", summarize([]).total, 0n);
check("empty summary has no rate", summarize([]).hourlyRate, null);
check("empty summary has no average", summarize([]).averagePerShift, null);

// AggregationTests.testBestWeekdayUsesHourlyRate: two Fridays, 300 over 10 h and 200 over 5 h
const fridays = summarize([shift("10", "0", "300"), shift("5", "0", "200")]);
check(
	"two Fridays: 500 / 15 rounds to 33.33",
	fridays.hourlyRate,
	cents("33.33"),
);

// MoneyTests.testParsesUSInput and testRejectsGarbage
const parsed = (text: string) => {
	const value = parseAmount(text);
	return value && `${value.c}e-${value.s}`;
};
check('parse "12"', parsed("12"), "12e-0");
check('parse "12.5"', parsed("12.5"), "125e-1");
check('parse "$1,234.56"', parsed("$1,234.56"), "123456e-2");
check('parse " 40 "', parsed(" 40 "), "40e-0");
check('parse "1,234" as grouped', parsed("1,234"), "1234e-0");
check('parse "12,50" as a decimal comma', parsed("12,50"), "1250e-2");
check('parse ".75"', parsed(".75"), "75e-2");
check('parse "" as zero', parsed(""), "0e-0");
check('reject "abc"', parsed("abc"), null);
check('reject "12.3.4"', parsed("12.3.4"), null);
check('reject "1-2"', parsed("1-2"), null);
check('reject "1,23,4"', parsed("1,23,4"), null);

// The app's screenshots (public/cashout/s1.jpg to s3.jpg): the week of Dec 6 to Dec 12, 2026.
const fields = (v: typeof defaults): Shift =>
	shift(v.hours, v.wage, v.cash, v.card, v.tipOut);
const tonight = fields(defaults);
check("screenshot: Fri Dec 11 earned", formatMoney(total(tonight)), "$256.65");
check("screenshot: Fri Dec 11 per hour", hourlyRate(tonight), cents("46.66"));
const earlier = summarize(weekSoFar.map((row) => row.shift));
check("screenshot: week earned", formatMoney(earlier.total), "$487.58");
check("screenshot: week per hour", earlier.hourlyRate, cents("18.40"));
check("screenshot: week hours", formatHours(earlier.hours), "26.5");
check("screenshot: week tips kept", formatMoney(earlier.netTips), "$389.00");
check("screenshot: week wages", formatMoney(earlier.wagePay), "$98.58");
check(
	"screenshot: rows",
	weekSoFar.map((row) => formatMoney(total(row.shift))).join(" "),
	"$119.50 $119.98 $104.85 $143.25",
);
const week = summarize([...weekSoFar.map((row) => row.shift), tonight]);
check("screenshot: week with Friday", formatMoney(week.total), "$744.23");
check("format negative money", formatMoney(-1900n), "-$19.00");
check("format thousands", formatMoney(150336n), "$1,503.36");

for (const failure of failures) console.error(`FAIL ${failure}`);
console.log(`${passed} passed, ${failures.length} failed`);
if (failures.length > 0) throw new Error("money.check.ts failed");
