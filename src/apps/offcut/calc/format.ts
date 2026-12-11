// Port of Offcut's App/Domain/MeasureFormatter.swift: how a measure is written.
// The app formats decimals from a Double. Here they are rounded on the exact fraction, half away
// from zero, so no float is involved.
import { AREA, LENGTH, type Measure, NUMBER, unitInches } from "./measure";
import { type Rational, rat } from "./rational";

export type LengthFormat =
	| "feetInches"
	| "inches"
	| "feet"
	| "yards"
	| "millimeters"
	| "centimeters"
	| "meters";
export type AreaFormat =
	| "squareFeet"
	| "squareInches"
	| "squareYards"
	| "squareMeters";
export type VolumeFormat =
	| "cubicFeet"
	| "cubicYards"
	| "cubicInches"
	| "cubicMeters"
	| "liters";

export const lengthFormats: LengthFormat[] = [
	"feetInches",
	"inches",
	"feet",
	"yards",
	"millimeters",
	"centimeters",
	"meters",
];
export const areaFormats: AreaFormat[] = [
	"squareFeet",
	"squareInches",
	"squareYards",
	"squareMeters",
];
export const volumeFormats: VolumeFormat[] = [
	"cubicFeet",
	"cubicYards",
	"cubicInches",
	"cubicMeters",
	"liters",
];

const areaUnits: Record<AreaFormat, { size: Rational; suffix: string }> = {
	squareFeet: { size: rat(144), suffix: "sq ft" },
	squareInches: { size: rat(1), suffix: "sq in" },
	squareYards: { size: rat(1296), suffix: "sq yd" },
	squareMeters: { size: rat(25_000_000, 16129), suffix: "m²" },
};

const volumeUnits: Record<VolumeFormat, { size: Rational; suffix: string }> = {
	cubicFeet: { size: rat(1728), suffix: "cu ft" },
	cubicYards: { size: rat(46656), suffix: "cu yd" },
	cubicInches: { size: rat(1), suffix: "cu in" },
	cubicMeters: { size: rat(125_000_000_000, 2_048_383), suffix: "m³" },
	liters: { size: rat(125_000_000, 2_048_383), suffix: "L" },
};

/** Display preferences. The app's defaults: fractions round to 1/16 of an inch. */
export type DisplayPrefs = {
	precision: bigint;
	length: LengthFormat;
	area: AreaFormat;
	volume: VolumeFormat;
};

export const defaultPrefs: DisplayPrefs = {
	precision: 16n,
	length: "feetInches",
	area: "squareFeet",
	volume: "cubicYards",
};

const group = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** The magnitude with up to `places` decimals, trailing zeros trimmed, grouped thousands. */
export function decimal(value: Rational, places: number): string {
	const scale = 10n ** BigInt(places);
	const mag = value.magnitude;
	const scaledNum = mag.num * scale;
	const q = scaledNum / mag.den;
	const units = (scaledNum % mag.den) * 2n >= mag.den ? q + 1n : q;
	const whole = units / scale;
	const frac = (units % scale)
		.toString()
		.padStart(places, "0")
		.replace(/0+$/, "");
	return group(whole.toString()) + (frac ? `.${frac}` : "");
}

function signed(value: Rational, places: number): string {
	const s = decimal(value, places);
	return (value.isNegative && s !== "0" ? "−" : "") + s;
}

function tryRound(value: Rational, precision: bigint): Rational | null {
	try {
		return value.rounded(precision);
	} catch {
		return null;
	}
}

/** `5′ 3 7/16″`, rounded to the nearest 1/precision. `approximate` is true when rounding changed the value. */
export function feetInches(
	value: Rational,
	precision: bigint,
): { text: string; approximate: boolean } {
	const rounded = tryRound(value, precision);
	if (!rounded)
		return {
			text: `${signed(value.divided(unitInches.foot), 2)}′`,
			approximate: true,
		};
	const mag = rounded.magnitude;
	const wholeInches = mag.floor;
	const frac = rat(mag.num - wholeInches * mag.den, mag.den);
	const feet = wholeInches / 12n;
	const inch = wholeInches % 12n;

	const parts: string[] = [];
	if (feet !== 0n) parts.push(`${group(feet.toString())}′`);
	let inchPart = "";
	if (inch !== 0n || frac.isZero || feet !== 0n) inchPart = `${inch}`;
	if (!frac.isZero) inchPart += `${inchPart ? " " : ""}${frac.num}/${frac.den}`;
	parts.push(`${inchPart}″`);
	return {
		text: (rounded.isNegative ? "−" : "") + parts.join(" "),
		approximate: !rounded.equals(value),
	};
}

/** `63 7/16″` */
export function fractionalInches(
	value: Rational,
	precision: bigint,
): { text: string; approximate: boolean } {
	const rounded = tryRound(value, precision);
	if (!rounded) return { text: `${signed(value, 2)}″`, approximate: true };
	const mag = rounded.magnitude;
	const whole = mag.floor;
	const frac = rat(mag.num - whole * mag.den, mag.den);
	let text = "";
	if (whole !== 0n || frac.isZero) text = group(whole.toString());
	if (!frac.isZero) text += `${text ? " " : ""}${frac.num}/${frac.den}`;
	return {
		text: `${rounded.isNegative ? "−" : ""}${text}″`,
		approximate: !rounded.equals(value),
	};
}

export function formatLength(
	value: Rational,
	format: LengthFormat,
	precision: bigint,
): string {
	switch (format) {
		case "feetInches":
			return feetInches(value, precision).text;
		case "inches":
			return fractionalInches(value, precision).text;
		case "feet":
			return `${signed(value.divided(unitInches.foot), 4)} ft`;
		case "yards":
			return `${signed(value.divided(unitInches.yard), 4)} yd`;
		case "millimeters":
			return `${signed(value.divided(unitInches.millimeter), 1)} mm`;
		case "centimeters":
			return `${signed(value.divided(unitInches.centimeter), 2)} cm`;
		case "meters":
			return `${signed(value.divided(unitInches.meter), 4)} m`;
	}
}

export function formatArea(sqIn: Rational, f: AreaFormat): string {
	const unit = areaUnits[f];
	return `${signed(sqIn.divided(unit.size), f === "squareInches" ? 2 : 3)} ${unit.suffix}`;
}

export function formatVolume(cuIn: Rational, f: VolumeFormat): string {
	const unit = volumeUnits[f];
	return `${signed(cuIn.divided(unit.size), f === "cubicInches" ? 1 : 3)} ${unit.suffix}`;
}

export function format(m: Measure, prefs: DisplayPrefs): string {
	switch (m.kind) {
		case NUMBER:
			return signed(m.value, 6);
		case LENGTH:
			return formatLength(m.value, prefs.length, prefs.precision);
		case AREA:
			return formatArea(m.value, prefs.area);
		default:
			return formatVolume(m.value, prefs.volume);
	}
}

/** True when the main readout is rounded. Only fractions round visibly. */
export function isApproximate(m: Measure, prefs: DisplayPrefs): boolean {
	if (m.kind !== LENGTH) return false;
	if (prefs.length === "feetInches")
		return feetInches(m.value, prefs.precision).approximate;
	if (prefs.length === "inches")
		return fractionalInches(m.value, prefs.precision).approximate;
	return false;
}

export type Conversion = { id: string; text: string };

/** The other ways to read the same value, for the conversion strip. */
export function conversions(m: Measure, prefs: DisplayPrefs): Conversion[] {
	switch (m.kind) {
		case NUMBER:
			return [];
		case LENGTH:
			return lengthFormats
				.filter((f) => f !== prefs.length)
				.map((f) => ({
					id: f,
					text: formatLength(m.value, f, prefs.precision),
				}));
		case AREA:
			return areaFormats
				.filter((f) => f !== prefs.area)
				.map((f) => ({ id: f, text: formatArea(m.value, f) }));
		default:
			return volumeFormats
				.filter((f) => f !== prefs.volume)
				.map((f) => ({ id: f, text: formatVolume(m.value, f) }));
	}
}

/** Words for screen readers: `5′ 3 7/16″` becomes "5 feet 3 7 over 16 inches". */
export function spoken(text: string): string {
	let s = text;
	const pairs: [string, string][] = [
		["−", "minus "],
		["′", " feet"],
		["″", " inches"],
		["/", " over "],
		["≈", "about "],
		["sq ft", "square feet"],
		["sq in", "square inches"],
		["sq yd", "square yards"],
		["cu ft", "cubic feet"],
		["cu yd", "cubic yards"],
		["cu in", "cubic inches"],
		["m²", "square meters"],
		["m³", "cubic meters"],
		[" mm", " millimeters"],
		[" cm", " centimeters"],
		[" ft", " feet"],
		[" yd", " yards"],
	];
	for (const [from, to] of pairs) s = s.replaceAll(from, to);
	if (s.endsWith(" m")) s = `${s.slice(0, -2)} meters`;
	return s;
}
