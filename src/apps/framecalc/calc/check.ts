// Checks this port against the values in Offcut's own unit tests
// (~/Web/apps/framecalc/Tests: RationalTests, MeasureTests, EntryEngineTests).
// Run: bun src/apps/framecalc/calc/check.ts
import {
	type Engine,
	expressionText,
	type Key,
	lineText,
	newEngine,
	press,
	readout,
	recall,
	type TapeLine,
} from "./engine";
import type { EntryUnit } from "./entry";
import {
	conversions,
	type DisplayPrefs,
	defaultPrefs,
	feetInches,
	format,
	formatArea,
	formatVolume,
} from "./format";
import {
	AREA,
	adding,
	divided,
	inches,
	LENGTH,
	length,
	type Measure,
	measure,
	multiplied,
	NUMBER,
	number,
	type Operation,
	subtracting,
	VOLUME,
} from "./measure";
import { Rational, rat } from "./rational";

let passed = 0;
const failures: string[] = [];

function eq(name: string, actual: unknown, expected: unknown) {
	const a = String(actual);
	const e = String(expected);
	if (a === e) passed += 1;
	else failures.push(`${name}: got ${a}, expected ${e}`);
}

function throws(name: string, run: () => unknown, message?: string) {
	try {
		run();
		failures.push(`${name}: did not throw`);
	} catch (error) {
		const text = error instanceof Error ? error.message : String(error);
		if (message && !text.includes(message))
			failures.push(`${name}: threw "${text}", expected "${message}"`);
		else passed += 1;
	}
}

const prefs = defaultPrefs;
const ft = (feet: number, inch: Rational = Rational.zero): Measure =>
	inches(rat(feet * 12).adding(inch));
const fi = (r: Rational, p = 16n) => feetInches(r, p).text;

// --- RationalTests ---
eq("reduce 6/-8", rat(6, -8), "-3/4");
eq("0/5 is zero", rat(0, 5), "0");
let sum = Rational.zero;
for (let i = 0; i < 16; i++) sum = sum.adding(rat(1, 16));
eq("sixteen sixteenths", sum, "1");
let tenths = Rational.zero;
for (let i = 0; i < 10; i++) tenths = tenths.adding(rat(1, 10));
eq("ten tenths", tenths, "1");
eq("7/16 + 5/8", rat(7, 16).adding(rat(5, 8)), "17/16");
eq("3/4 − 7/8", rat(3, 4).subtracting(rat(7, 8)), "-1/8");
eq("2/3 × 9/4", rat(2, 3).multiplied(rat(9, 4)), "3/2");
eq("1/2 ÷ 1/16", rat(1, 2).divided(rat(1, 16)), "8");
throws(
	"divide by zero",
	() => rat(1).divided(Rational.zero),
	"Can’t divide by zero.",
);
throws("overflow", () => rat(9223372036854775807n / 2n).multiplied(rat(4)));
eq("108/14 to sixteenths", rat(108, 14).rounded(16n), "123/16");
eq("1/32 rounds away from zero", rat(1, 32).rounded(16n), "1/16");
eq("−1/32 rounds away from zero", rat(-1, 32).rounded(16n), "-1/16");
eq("3/64 at 1/64", rat(3, 64).rounded(64n), "3/64");
eq("floor 7/2", rat(7, 2).floor, 3);
eq("floor −7/2", rat(-7, 2).floor, -4);
eq("ceiling 7/2", rat(7, 2).ceiling, 4);
eq("ceiling −7/2", rat(-7, 2).ceiling, -3);
eq("decimal 12.375", Rational.decimal("12.375"), "99/8");
eq("decimal .5", Rational.decimal(".5"), "1/2");
eq("decimal 7.", Rational.decimal("7."), "7");
eq("decimal .", Rational.decimal("."), null);
eq("decimal 1.2.3", Rational.decimal("1.2.3"), null);
eq("decimal abc", Rational.decimal("abc"), null);

// --- MeasureTests ---
const a = ft(5, rat(55, 16)); // 5′ 3 7/16″
const b = ft(2, rat(85, 8)); // 2′ 10 5/8″
eq(
	"5′ 3 7/16″ + 2′ 10 5/8″ value",
	adding(a, b).value,
	ft(8, rat(33, 16)).value,
);
eq("5′ 3 7/16″ + 2′ 10 5/8″", format(adding(a, b), prefs), "8′ 2 1/16″");
eq(
	"12′ − 3′ 4 3/8″",
	format(subtracting(ft(12), ft(3, rat(35, 8))), prefs),
	"8′ 7 5/8″",
);
const area = multiplied(ft(3), ft(4));
eq("3′ × 4′ kind", area.kind, AREA);
eq("3′ × 4′ sq in", area.value, "1728");
eq("3′ × 4′", format(area, prefs), "12 sq ft");
const slab = multiplied(multiplied(ft(10), ft(12)), inches(rat(4)));
eq("10′ × 12′ × 4″ kind", slab.kind, VOLUME);
eq("10′ × 12′ × 4″ cu ft", formatVolume(slab.value, "cubicFeet"), "40 cu ft");
eq("10′ × 12′ × 4″", format(slab, prefs), "1.481 cu yd");
throws("volume × length", () =>
	multiplied(measure(rat(1), VOLUME), inches(rat(1))),
);
const bays = divided(ft(12), inches(rat(16)));
eq("12′ ÷ 16″ kind", bays.kind, NUMBER);
eq("12′ ÷ 16″", bays.value, "9");
eq("12 sq ft ÷ 4′", divided(area, ft(4)).value, ft(3).value);
eq(
	"3 7/16″ × 4",
	multiplied(inches(rat(55, 16)), number(rat(4))).value,
	"55/4",
);
eq("8′ ÷ 3", divided(ft(8), number(rat(3))).value, "32");
throws(
	"length + number",
	() => adding(inches(rat(3)), number(rat(2))),
	"plain number",
);
throws("area + length", () => adding(measure(rat(1), AREA), inches(rat(1))));
throws("number ÷ length", () => divided(number(rat(1)), inches(rat(1))));
eq("25.4 mm is 1 in", length(rat(254, 10), "millimeter").value, "1");
eq("1 m", format(length(rat(1), "meter"), prefs), "3′ 3 3/8″");
const strip = Object.fromEntries(
	conversions(a, prefs).map((c) => [c.id, c.text]),
);
eq("strip inches", strip.inches, "63 7/16″");
eq("strip feet", strip.feet, "5.2865 ft");
eq("strip millimeters", strip.millimeters, "1,611.3 mm");
eq("strip meters", strip.meters, "1.6113 m");
eq("strip has no feet-inch item", strip.feetInches, undefined);
eq("1 sq yd", formatArea(rat(144 * 9), "squareYards"), "1 sq yd");
eq("1 sq yd in m²", formatArea(rat(144 * 9), "squareMeters"), "0.836 m²");
eq("1 cu yd in cu ft", formatVolume(rat(46656), "cubicFeet"), "27 cu ft");
eq("1 cu yd in m³", formatVolume(rat(46656), "cubicMeters"), "0.765 m³");

// --- FormatterTests ---
eq("fi 0", fi(rat(0)), "0″");
eq("fi 7/16", fi(rat(7, 16)), "7/16″");
eq("fi 55/16", fi(rat(55, 16)), "3 7/16″");
eq("fi 60", fi(rat(60)), "5′ 0″");
eq("fi 967/16", fi(rat(967, 16)), "5′ 0 7/16″");
eq("fi −55/16", fi(rat(-55, 16)), "−3 7/16″");
eq("fi 1234 ft", fi(rat(12 * 1234)), "1,234′ 0″");
eq("1/3 at 1/16", fi(rat(1, 3), 16n), "5/16″");
eq("1/3 at 1/64", fi(rat(1, 3), 64n), "21/64″");
eq("1/3 at 1/2", fi(rat(1, 3), 2n), "1/2″");
eq("1/3 is approximate", feetInches(rat(1, 3), 16n).approximate, true);
eq("5/16 is exact", feetInches(rat(5, 16), 16n).approximate, false);
eq("11 63/64″ carries into feet", fi(rat(767, 64)), "1′ 0″");
const m = inches(rat(55, 16));
eq("as inches", format(m, { ...prefs, length: "inches" }), "3 7/16″");
eq("as mm", format(m, { ...prefs, length: "millimeters" }), "87.3 mm");
eq(
	"18″ as feet",
	format(inches(rat(18)), { ...prefs, length: "feet" }),
	"1.5 ft",
);
eq("1/3 as a number", format(number(rat(1, 3)), prefs), "0.333333");

// --- EngineTests: the same key presses the app's tests make ---
const d = (n: number): Key => ({ k: "digit", d: n });
const u = (unit: EntryUnit): Key => ({ k: "unit", u: unit });
const den = (n: number): Key => ({ k: "den", d: n });
const op = (o: Operation): Key => ({ k: "op", op: o });
const equals: Key = { k: "equals" };

function run(
	start: Engine,
	...keys: Key[]
): { engine: Engine; line: TapeLine | null } {
	let engine = start;
	let line: TapeLine | null = null;
	for (const key of keys) {
		const result = press(engine, key);
		engine = result.engine;
		if (result.line) line = result.line;
	}
	return { engine, line };
}

let r = run(
	newEngine,
	d(5),
	u("feet"),
	d(3),
	u("inches"),
	d(7),
	den(16),
	op("+"),
);
eq("expression after +", expressionText(r.engine, prefs), "5′ 3 7/16″ +");
r = run(
	r.engine,
	d(2),
	u("feet"),
	d(1),
	d(0),
	u("inches"),
	d(5),
	den(8),
	equals,
);
eq("readout after =", readout(r.engine, prefs), "8′ 2 1/16″");
eq(
	"tape line",
	r.line && lineText(r.line, prefs),
	"5′ 3 7/16″ + 2′ 10 5/8″ = 8′ 2 1/16″",
);

r = run(newEngine, d(2), op("+"), d(3), op("×"), d(4), equals);
eq("2 + 3 × 4 chains left to right", readout(r.engine, prefs), "20");

r = run(
	newEngine,
	d(1),
	d(2),
	u("feet"),
	op("×"),
	d(1),
	d(0),
	u("feet"),
	equals,
);
eq("12′ × 10′", readout(r.engine, prefs), "120 sq ft");

r = run(newEngine, d(1), u("m"), equals);
eq("1 m =", readout(r.engine, prefs), "3′ 3 3/8″");
eq("1 m = is one step", r.line?.steps.length, 1);

r = run(newEngine, d(9), op("+"), op("−"), d(4), equals);
eq("operator replacement", readout(r.engine, prefs), "5");

r = run(newEngine, d(6), u("inches"), op("+"), d(6), u("inches"), equals);
r = run(r.engine, op("×"), d(3), equals);
eq("continue from result", readout(r.engine, prefs), "3′ 0″");

r = run(newEngine, d(6), op("+"), d(6), equals, d(4));
eq("typing after = starts fresh", readout(r.engine, prefs), "4");
eq("typing after = clears the expression", expressionText(r.engine, prefs), "");

r = run(newEngine, d(5), u("feet"), op("+"), d(2), equals);
eq(
	"mismatch message",
	r.engine.error,
	"Can’t add a plain number to a length. Mark it ft, in or mm.",
);
r = run(r.engine, d(2), u("feet"), equals);
eq("recovers from mismatch", r.engine.error, null);
eq("5′ + 2′", readout(r.engine, prefs), "7′ 0″");

r = run(newEngine, d(5), op("÷"), d(0), equals);
eq("divide by zero message", r.engine.error, "Can’t divide by zero.");

r = run(newEngine, d(2), u("feet"), op("−"), d(3), u("feet"), equals);
eq("2′ − 3′", readout(r.engine, prefs), "−1′ 0″");
r = run(r.engine, { k: "negate" });
eq("negate", readout(r.engine, prefs), "1′ 0″");

r = run(newEngine, d(1), d(6), u("inches"), equals);
const sixteen = r.line?.result as Measure;
r = run(newEngine, d(1), d(2), u("feet"), op("÷"));
r = run(recall(r.engine, sixteen), equals);
eq("recall from tape", readout(r.engine, prefs), "9");

r = run(newEngine, d(5), op("+"), d(3), { k: "clear" });
eq("clear keeps the left side", readout(r.engine, prefs), "5");
eq("clear keeps the operator", expressionText(r.engine, prefs), "5 +");
r = run(r.engine, { k: "clear" });
eq("all clear", readout(r.engine, prefs), "0");

const fine: DisplayPrefs = { ...prefs, precision: 64n };
r = run(newEngine, d(1), d(0), u("feet"), op("÷"), d(3), equals);
eq("10′ ÷ 3", readout(r.engine, prefs), "3′ 4″");
r = run(r.engine, op("÷"), d(7), equals);
eq("40/7″ at 1/16", readout(r.engine, prefs), "5 11/16″");
eq("40/7″ at 1/64", readout(r.engine, fine), "5 23/32″");

// --- EntryTests ---
r = run(newEngine, d(5), u("feet"), d(3), u("inches"), d(7), den(16));
eq("entry text", readout(r.engine, prefs), "5′ 3″ 7/16");
eq("fraction needs a numerator", press(newEngine, den(16)).accepted, false);
eq("unit needs a number", press(newEngine, u("feet")).accepted, false);
r = run(newEngine, d(7), den(16));
eq("no digits after the denominator", press(r.engine, d(1)).accepted, false);
r = run(newEngine, d(2), u("m"));
eq("no bare number after metric", press(r.engine, d(3)).accepted, false);
r = run(newEngine, d(3), u("inches"), d(2));
eq("no mixing metric and imperial", press(r.engine, u("mm")).accepted, false);
eq("feet must come first", press(r.engine, u("feet")).accepted, false);
r = run(newEngine, d(7), den(8), den(16));
eq("swap the denominator", readout(r.engine, prefs), "7/16");
r = run(newEngine, { k: "dot" }, d(5));
eq("dot starts with zero", readout(r.engine, prefs), "0.5");
r = run(newEngine, d(5), u("feet"), d(3), { k: "backspace" });
eq("backspace", readout(r.engine, prefs), "5′");
eq("length kind constant", LENGTH, 1);

if (failures.length > 0) {
	throw new Error(
		`${failures.length} failed, ${passed} passed\n${failures.join("\n")}`,
	);
}
console.log(`calc check: ${passed} passed, 0 failed`);
