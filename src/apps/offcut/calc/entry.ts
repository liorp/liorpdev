// Port of Offcut's App/Domain/Entry.swift (the keypad path): what the user is typing.
import {
	adding,
	inches,
	type LengthUnit,
	length,
	type Measure,
	negated,
	number,
} from "./measure";
import { CalcError, Rational, rat } from "./rational";

export type EntryUnit = "feet" | "inches" | "mm" | "cm" | "m";

const lengthUnit: Record<EntryUnit, LengthUnit> = {
	feet: "foot",
	inches: "inch",
	mm: "millimeter",
	cm: "centimeter",
	m: "meter",
};
const symbol: Record<EntryUnit, string> = {
	feet: "′",
	inches: "″",
	mm: " mm",
	cm: " cm",
	m: " m",
};
const isMetric = (u: EntryUnit) => u === "mm" || u === "cm" || u === "m";

export type EntryToken =
	| { t: "digit"; d: number }
	| { t: "dot" }
	| { t: "den"; d: number }
	| { t: "unit"; u: EntryUnit };

/** One number with an optional fraction denominator and optional unit mark: `7/16″`, `5′`, `2.5 m`, `12`. */
type Group = {
	number: string;
	denominator: number | null;
	unit: EntryUnit | null;
};

const emptyGroup = (): Group => ({ number: "", denominator: null, unit: null });
const groupIsEmpty = (g: Group) =>
	g.number === "" && g.denominator === null && g.unit === null;

function groupValue(g: Group): Rational {
	const n = Rational.decimal(g.number);
	if (!n) throw new CalcError("invalidEntry");
	return g.denominator === null ? n : n.divided(rat(g.denominator));
}

function groupsFrom(tokens: readonly EntryToken[]): Group[] {
	const groups: Group[] = [];
	let current = emptyGroup();
	for (const token of tokens) {
		switch (token.t) {
			case "digit":
				current.number += String(token.d);
				break;
			case "dot":
				current.number += ".";
				break;
			case "den":
				current.denominator = token.d;
				break;
			case "unit":
				current.unit = token.u;
				groups.push(current);
				current = emptyGroup();
				break;
		}
	}
	if (!groupIsEmpty(current)) groups.push(current);
	return groups;
}

/**
 * The rules a handheld construction calculator uses: feet come first, a bare number after feet
 * or inches counts as inches, metric is not mixed with imperial, and a lone bare number is a
 * plain number.
 */
function measureFrom(allGroups: Group[]): Measure {
	const groups = allGroups.filter((g) => !groupIsEmpty(g));
	if (groups.length === 0 || groups.length > 4)
		throw new CalcError("invalidEntry");

	const marked = groups.flatMap((g) => (g.unit ? [g.unit] : []));
	const metric = marked.some(isMetric);
	const imperial = marked.some((u) => !isMetric(u));
	if (metric && imperial) throw new CalcError("invalidEntry");

	if (marked.length === 0) {
		if (groups.length > 2) throw new CalcError("invalidEntry");
		if (
			groups.length === 2 &&
			(groups[0].denominator !== null || groups[1].denominator === null)
		)
			throw new CalcError("invalidEntry");
		let total = Rational.zero;
		for (const g of groups) total = total.adding(groupValue(g));
		return number(total);
	}

	let total = inches(Rational.zero);
	let sawFeet = false;
	let sawInches = false;
	let sawMetric = false;
	groups.forEach((g, index) => {
		const v = groupValue(g);
		if (g.unit === "feet") {
			if (index !== 0 || sawFeet) throw new CalcError("invalidEntry");
			sawFeet = true;
			total = adding(total, length(v, "foot"));
		} else if (g.unit === "inches") {
			sawInches = true;
			total = adding(total, length(v, "inch"));
		} else if (g.unit) {
			sawMetric = true;
			total = adding(total, length(v, lengthUnit[g.unit]));
		} else {
			// A bare number: inches after feet or inches, or the whole part before a marked fraction.
			if (sawMetric) throw new CalcError("invalidEntry");
			const next = groups[index + 1];
			if (sawFeet || sawInches) {
				total = adding(total, length(v, "inch"));
			} else if (
				next?.unit &&
				next.denominator !== null &&
				g.denominator === null
			) {
				total = adding(total, length(v, lengthUnit[next.unit]));
			} else {
				throw new CalcError("invalidEntry");
			}
		}
	});
	return total;
}

export type Entry = {
	readonly tokens: readonly EntryToken[];
	readonly negative: boolean;
	/** A value pulled back from the tape. Typing replaces it. */
	readonly recalled: Measure | null;
};

export const emptyEntry: Entry = {
	tokens: [],
	negative: false,
	recalled: null,
};

export const entryIsEmpty = (e: Entry) =>
	e.tokens.length === 0 && e.recalled === null;

export function entryMeasure(e: Entry): Measure {
	if (e.recalled) return e.negative ? negated(e.recalled) : e.recalled;
	const m = measureFrom(groupsFrom(e.tokens));
	return e.negative ? negated(m) : m;
}

/** Appends a key if the result is still a valid entry or the start of one. Returns null when rejected. */
export function appendToken(entry: Entry, token: EntryToken): Entry | null {
	let e = entry;
	if (e.recalled) {
		if (token.t === "unit") return null;
		e = { ...e, recalled: null, negative: false };
	}
	const candidate = [...e.tokens];
	const last = groupsFrom(e.tokens).at(-1);
	const open = last && last.unit === null ? last : null;

	switch (token.t) {
		case "digit":
			if (open) {
				if (open.denominator !== null) return null;
				if (open.number.replace(".", "").length >= 9) return null;
			}
			candidate.push(token);
			break;
		case "dot":
			if (open) {
				if (open.number.includes(".") || open.denominator !== null) return null;
				if (open.number === "") candidate.push({ t: "digit", d: 0 });
			} else {
				candidate.push({ t: "digit", d: 0 });
			}
			candidate.push(token);
			break;
		case "den":
			if (!open || open.number === "" || open.number.includes(".")) return null;
			if (open.denominator !== null) candidate.pop(); // swap /8 for /16
			candidate.push(token);
			break;
		case "unit":
			if (!open) {
				// Fix a wrong unit: replace the last mark.
				if (candidate.at(-1)?.t !== "unit") return null;
				candidate.pop();
			}
			candidate.push(token);
			break;
	}
	try {
		measureFrom(groupsFrom(candidate));
	} catch {
		return null;
	}
	return { ...e, tokens: candidate };
}

export function backspace(e: Entry): Entry {
	if (e.recalled) return emptyEntry;
	if (e.tokens.length === 0) return emptyEntry;
	const tokens = e.tokens.slice(0, -1);
	return tokens.length === 0 ? emptyEntry : { ...e, tokens };
}

/** Exactly what was typed, for example `5′ 3″ 7/16`. */
export function entryText(e: Entry): string {
	let out = e.negative ? "−" : "";
	const spaced = () => /[′″m]$/.test(out);
	for (const token of e.tokens) {
		switch (token.t) {
			case "digit":
				if (spaced()) out += " ";
				out += String(token.d);
				break;
			case "dot":
				if (spaced()) out += " ";
				out += ".";
				break;
			case "den":
				out += `/${token.d}`;
				break;
			case "unit":
				out += symbol[token.u];
				break;
		}
	}
	return out;
}
