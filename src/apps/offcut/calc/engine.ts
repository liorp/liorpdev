// Port of Offcut's App/Domain/CalculatorEngine.swift. A chain calculator: operations apply left
// to right as they are entered, like a handheld.
import {
	appendToken,
	backspace,
	type Entry,
	type EntryToken,
	type EntryUnit,
	emptyEntry,
	entryIsEmpty,
	entryMeasure,
	entryText,
} from "./entry";
import { type DisplayPrefs, format } from "./format";
import { apply, type Measure, type Operation } from "./measure";

export type Key =
	| { k: "digit"; d: number }
	| { k: "dot" }
	| { k: "den"; d: number }
	| { k: "unit"; u: EntryUnit }
	| { k: "op"; op: Operation }
	| { k: "equals" }
	| { k: "clear" }
	| { k: "backspace" }
	| { k: "negate" };

export type Step = { op: Operation | null; value: Measure };

/** One finished calculation on the tape. */
export type TapeLine = { steps: Step[]; result: Measure };

export type Engine = {
	readonly entry: Entry;
	readonly accumulator: Measure | null;
	readonly pending: Operation | null;
	readonly steps: readonly Step[];
	readonly error: string | null;
	/** True right after "=": the readout shows the result, and typing a digit starts fresh. */
	readonly justEvaluated: boolean;
};

export const newEngine: Engine = {
	entry: emptyEntry,
	accumulator: null,
	pending: null,
	steps: [],
	error: null,
	justEvaluated: false,
};

export type Pressed = {
	engine: Engine;
	/** The tape line, when "=" completed a calculation. */
	line: TapeLine | null;
	/** False when the key was rejected. The app answers a rejected key with a warning haptic. */
	accepted: boolean;
};

const errorText = (e: unknown) =>
	e instanceof Error && e.message ? e.message : "Check the entry.";

const fail = (engine: Engine, e: unknown): Engine => ({
	...engine,
	error: errorText(e),
	entry: emptyEntry,
});

function startTyping(engine: Engine): Engine {
	let e = engine;
	if (e.justEvaluated && entryIsEmpty(e.entry))
		e = { ...e, accumulator: null, steps: [], justEvaluated: false };
	if (e.entry.recalled) e = { ...e, entry: emptyEntry };
	return e;
}

function type(engine: Engine, token: EntryToken): Pressed {
	const entry = appendToken(engine.entry, token);
	return entry
		? { engine: { ...engine, entry }, line: null, accepted: true }
		: { engine, line: null, accepted: false };
}

function applyOperator(engine: Engine, op: Operation): Engine {
	if (entryIsEmpty(engine.entry)) {
		const acc = engine.accumulator;
		if (!acc) return engine;
		return engine.justEvaluated
			? {
					...engine,
					steps: [{ op: null, value: acc }],
					justEvaluated: false,
					pending: op,
				}
			: { ...engine, pending: op };
	}
	try {
		const v = entryMeasure(engine.entry);
		const chained = engine.accumulator && engine.pending;
		return {
			...engine,
			accumulator: chained
				? apply(engine.pending as Operation, engine.accumulator as Measure, v)
				: v,
			steps: chained
				? [...engine.steps, { op: engine.pending, value: v }]
				: [{ op: null, value: v }],
			pending: op,
			justEvaluated: false,
			entry: emptyEntry,
		};
	} catch (e) {
		return fail(engine, e);
	}
}

function evaluate(engine: Engine): Pressed {
	// "=" with nothing typed just drops a dangling operator.
	if (entryIsEmpty(engine.entry))
		return { engine: { ...engine, pending: null }, line: null, accepted: true };
	try {
		const v = entryMeasure(engine.entry);
		let result = v;
		// A single value: "=" shows it in the readout units (a conversion).
		let steps: Step[] = [{ op: null, value: v }];
		if (engine.accumulator && engine.pending && !engine.justEvaluated) {
			result = apply(engine.pending, engine.accumulator, v);
			steps = [...engine.steps, { op: engine.pending, value: v }];
		}
		return {
			engine: {
				entry: emptyEntry,
				accumulator: result,
				pending: null,
				steps: [],
				error: null,
				justEvaluated: true,
			},
			line: { steps, result },
			accepted: true,
		};
	} catch (e) {
		return { engine: fail(engine, e), line: null, accepted: true };
	}
}

export function press(start: Engine, key: Key): Pressed {
	let engine = start;
	const done = (next: Engine): Pressed => ({
		engine: next,
		line: null,
		accepted: true,
	});
	if (engine.error !== null) {
		engine = { ...engine, error: null };
		if (key.k === "clear") return done({ ...engine, entry: emptyEntry });
	}
	switch (key.k) {
		case "digit":
			return type(startTyping(engine), { t: "digit", d: key.d });
		case "dot":
			return type(startTyping(engine), { t: "dot" });
		case "den":
			return type(engine, { t: "den", d: key.d });
		case "unit":
			if (entryIsEmpty(engine.entry) && engine.justEvaluated)
				return { engine, line: null, accepted: false };
			return type(engine, { t: "unit", u: key.u });
		case "negate": {
			let e = engine;
			if (entryIsEmpty(e.entry) && e.accumulator && e.justEvaluated)
				e = {
					...e,
					entry: { ...emptyEntry, recalled: e.accumulator },
					accumulator: null,
					steps: [],
					justEvaluated: false,
				};
			if (entryIsEmpty(e.entry))
				return { engine: e, line: null, accepted: false };
			return done({
				...e,
				entry: { ...e.entry, negative: !e.entry.negative },
			});
		}
		case "backspace":
			return done({ ...engine, entry: backspace(engine.entry) });
		case "clear":
			return done(
				entryIsEmpty(engine.entry)
					? {
							...engine,
							accumulator: null,
							pending: null,
							steps: [],
							justEvaluated: false,
						}
					: { ...engine, entry: emptyEntry },
			);
		case "op":
			return done(applyOperator(engine, key.op));
		case "equals":
			return evaluate(engine);
	}
}

/** Puts a value from the tape into the entry, ready to use as the next operand. */
export function recall(engine: Engine, m: Measure): Engine {
	const base = engine.justEvaluated
		? { ...engine, accumulator: null, steps: [], justEvaluated: false }
		: engine;
	return { ...base, error: null, entry: { ...emptyEntry, recalled: m } };
}

/** The value the readout shows when nothing is being typed. */
export function shownValue(engine: Engine): Measure | null {
	if (!entryIsEmpty(engine.entry)) {
		try {
			return entryMeasure(engine.entry);
		} catch {
			return null;
		}
	}
	return engine.accumulator;
}

/** The clear key reads "AC" when it would clear everything. */
export const clearsAll = (engine: Engine) =>
	entryIsEmpty(engine.entry) && engine.error === null;

const stepsText = (steps: readonly Step[], prefs: DisplayPrefs) =>
	steps.map((step) => {
		const v = format(step.value, prefs);
		return step.op ? `${step.op} ${v}` : v;
	});

/** The small line above the readout, for example `5′ 3 7/16″ +`. */
export function expressionText(engine: Engine, prefs: DisplayPrefs): string {
	const parts = stepsText(engine.steps, prefs);
	if (engine.pending) parts.push(engine.pending);
	return parts.join(" ");
}

/** The big readout: what is being typed, or else the running value. */
export function readout(engine: Engine, prefs: DisplayPrefs): string {
	if (engine.entry.recalled) {
		let m = engine.entry.recalled;
		try {
			m = entryMeasure(engine.entry);
		} catch {
			// keep the recalled value
		}
		return format(m, prefs);
	}
	if (!entryIsEmpty(engine.entry)) return entryText(engine.entry);
	if (engine.accumulator) return format(engine.accumulator, prefs);
	return "0";
}

/** A tape line as text, for example `5′ 3 7/16″ + 2′ 10 5/8″ = 8′ 2 1/16″`. */
export function lineText(line: TapeLine, prefs: DisplayPrefs): string {
	const r = format(line.result, prefs);
	return line.steps.length > 1
		? `${stepsText(line.steps, prefs).join(" ")} = ${r}`
		: r;
}
