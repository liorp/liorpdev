// Port of Offcut's App/Domain/Measure.swift. A value with a dimension. Lengths are stored exactly
// in inches, areas in square inches, volumes in cubic inches. 1 in = 127/5 mm, so metric is exact.
import init, { calculate, type InitInput } from "../wasm/offcut_calc.js";
import { CalcError, type Rational, rat } from "./rational";

/** 0 plain number, 1 length, 2 area, 3 volume. Multiplying adds kinds, dividing subtracts them. */
export type Kind = 0 | 1 | 2 | 3;
export const NUMBER: Kind = 0;
export const LENGTH: Kind = 1;
export const AREA: Kind = 2;
export const VOLUME: Kind = 3;

const nouns = ["a plain number", "a length", "an area", "a volume"] as const;

export type Measure = { readonly value: Rational; readonly kind: Kind };

export const measure = (value: Rational, kind: Kind): Measure => ({
	value,
	kind,
});
export const number = (value: Rational) => measure(value, NUMBER);
export const inches = (value: Rational) => measure(value, LENGTH);

export type LengthUnit =
	| "inch"
	| "foot"
	| "yard"
	| "millimeter"
	| "centimeter"
	| "meter";

/** Exact size of each unit in inches. */
export const unitInches: Record<LengthUnit, Rational> = {
	inch: rat(1),
	foot: rat(12),
	yard: rat(36),
	millimeter: rat(5, 127),
	centimeter: rat(50, 127),
	meter: rat(5000, 127),
};

export const length = (value: Rational, unit: LengthUnit): Measure =>
	inches(value.multiplied(unitInches[unit]));

export const negated = (m: Measure): Measure =>
	measure(m.value.negated(), m.kind);

function checkSameKind(
	a: Measure,
	b: Measure,
	verb: string,
	preposition: string,
) {
	if (a.kind === b.kind) return;
	if (a.kind === NUMBER || b.kind === NUMBER) {
		const other = a.kind === NUMBER ? nouns[b.kind] : nouns[a.kind];
		throw new CalcError(
			"mismatch",
			`Can’t ${verb} a plain number ${preposition} ${other}. Mark it ft, in or mm.`,
		);
	}
	throw new CalcError(
		"mismatch",
		`Can’t ${verb} ${nouns[b.kind]} ${preposition} ${nouns[a.kind]}.`,
	);
}

export function adding(a: Measure, b: Measure): Measure {
	checkSameKind(a, b, "add", "to");
	return measure(a.value.adding(b.value), a.kind);
}

export function subtracting(a: Measure, b: Measure): Measure {
	checkSameKind(a, b, "subtract", "from");
	return measure(a.value.subtracting(b.value), a.kind);
}

export function multiplied(a: Measure, b: Measure): Measure {
	const dims = a.kind + b.kind;
	if (dims > VOLUME)
		throw new CalcError(
			"mismatch",
			`Can’t go past volume: ${nouns[a.kind]} × ${nouns[b.kind]}.`,
		);
	return measure(a.value.multiplied(b.value), dims as Kind);
}

export function divided(a: Measure, b: Measure): Measure {
	const dims = a.kind - b.kind;
	if (dims < NUMBER)
		throw new CalcError(
			"mismatch",
			`Can’t divide ${nouns[a.kind]} by ${nouns[b.kind]}.`,
		);
	return measure(a.value.divided(b.value), dims as Kind);
}

export type Operation = "+" | "−" | "×" | "÷";

let ready = false;
export async function loadCore(input?: InitInput) {
	await init({ module_or_path: input });
	ready = true;
}

export function apply(op: Operation, a: Measure, b: Measure): Measure {
	if (ready) {
		const [kind, num, den] = calculate(
			op,
			a.kind,
			a.value.num,
			a.value.den,
			b.kind,
			b.value.num,
			b.value.den,
		);
		return measure(rat(num, den), Number(kind) as Kind);
	}
	// Use the existing TypeScript port while WASM loads or if the download fails.
	switch (op) {
		case "+":
			return adding(a, b);
		case "−":
			return subtracting(a, b);
		case "×":
			return multiplied(a, b);
		case "÷":
			return divided(a, b);
	}
}

export const sameMeasure = (a: Measure, b: Measure) =>
	a.kind === b.kind && a.value.equals(b.value);
