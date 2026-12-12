import {
	type KeyboardEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	type Engine,
	type Key,
	newEngine,
	press,
	recall,
	type TapeLine,
} from "./calc/engine";
import { appendToken } from "./calc/entry";
import { type DisplayPrefs, defaultPrefs } from "./calc/format";
import type { Measure } from "./calc/measure";

export type Line = { id: number; line: TapeLine };

/** A stable name for each key, shared by the keypad, the keyboard and the example. */
export function keyId(key: Key): string {
	switch (key.k) {
		case "digit":
			return `d${key.d}`;
		case "den":
			return `/${key.d}`;
		case "unit":
			return key.u;
		case "op":
			return key.op;
		default:
			return key.k;
	}
}

const digit = (d: number): Key => ({ k: "digit", d });

/** The store listing's example: 5 ft 3 7/16 in + 2 ft 10 5/8 in. The answer is 8′ 2 1/16″. */
const example: Key[] = [
	digit(5),
	{ k: "unit", u: "feet" },
	digit(3),
	{ k: "unit", u: "inches" },
	digit(7),
	{ k: "den", d: 16 },
	{ k: "op", op: "+" },
	digit(2),
	{ k: "unit", u: "feet" },
	digit(1),
	digit(0),
	{ k: "unit", u: "inches" },
	digit(5),
	{ k: "den", d: 8 },
	{ k: "equals" },
];

const keyboard: Record<string, Key> = {
	".": { k: "dot" },
	",": { k: "dot" },
	"+": { k: "op", op: "+" },
	"-": { k: "op", op: "−" },
	"*": { k: "op", op: "×" },
	x: { k: "op", op: "×" },
	"×": { k: "op", op: "×" },
	"÷": { k: "op", op: "÷" },
	":": { k: "op", op: "÷" },
	"=": { k: "equals" },
	enter: { k: "equals" },
	backspace: { k: "backspace" },
	escape: { k: "clear" },
	delete: { k: "clear" },
	f: { k: "unit", u: "feet" },
	"'": { k: "unit", u: "feet" },
	i: { k: "unit", u: "inches" },
	'"': { k: "unit", u: "inches" },
	c: { k: "unit", u: "cm" },
	n: { k: "negate" },
};

const stillMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The calculator's state: the engine ported from the app, the tape of finished lines, display
 * preferences, the scripted example and keyboard input.
 */
export function useCalculator(autoPlay = true) {
	const [engine, setEngine] = useState<Engine>(newEngine);
	const [lines, setLines] = useState<Line[]>([]);
	const [prefs, setPrefs] = useState<DisplayPrefs>(defaultPrefs);
	/** The key drawn as pressed (by the example or the keyboard). */
	const [active, setActive] = useState<string | null>(null);
	/** Counts rejected keys, so the readout can shake once for each. */
	const [rejects, setRejects] = useState(0);
	/** Digits typed after "/" on a keyboard, until they name a denominator. null when no "/" is open. */
	const [slash, setSlashState] = useState<string | null>(null);

	const engineRef = useRef(engine);
	const slashRef = useRef<string | null>(null);
	const lineId = useRef(0);
	const timers = useRef<{ demo?: number; flash?: number }>({});
	const touched = useRef(false);

	const setSlash = useCallback((value: string | null) => {
		slashRef.current = value;
		setSlashState(value);
	}, []);

	const put = useCallback((next: Engine) => {
		engineRef.current = next;
		setEngine(next);
	}, []);

	const commit = useCallback(
		(key: Key) => {
			const result = press(engineRef.current, key);
			put(result.engine);
			const { line } = result;
			if (line) {
				lineId.current += 1;
				const id = lineId.current;
				setLines((prev) => [...prev, { id, line }].slice(-8));
			}
			if (!result.accepted) setRejects((n) => n + 1);
		},
		[put],
	);

	const flash = useCallback((id: string) => {
		window.clearTimeout(timers.current.flash);
		setActive(id);
		timers.current.flash = window.setTimeout(() => setActive(null), 220);
	}, []);

	const stopExample = useCallback(() => {
		window.clearTimeout(timers.current.demo);
		timers.current.demo = undefined;
	}, []);

	/** Types the example on the real engine, one key at a time. */
	const playExample = useCallback(() => {
		stopExample();
		setSlash(null);
		put(newEngine);
		if (stillMotion()) {
			for (const key of example) commit(key);
			return;
		}
		const step = (index: number) => {
			const key = example[index];
			commit(key);
			flash(keyId(key));
			const next = example[index + 1];
			if (!next) return;
			// An unhurried pace. The longer rests let the tape settle on each length.
			const pause = key.k === "op" ? 800 : next.k === "equals" ? 1300 : 360;
			timers.current.demo = window.setTimeout(() => step(index + 1), pause);
		};
		timers.current.demo = window.setTimeout(() => step(0), 500);
	}, [commit, flash, put, setSlash, stopExample]);

	// Play the example once when the page opens, unless the visitor got there first.
	useEffect(() => {
		const all = timers.current;
		const start = window.setTimeout(() => {
			if (autoPlay && !touched.current) playExample();
		}, 900);
		return () => {
			window.clearTimeout(start);
			window.clearTimeout(all.demo);
			window.clearTimeout(all.flash);
		};
	}, [autoPlay, playExample]);

	const take = useCallback(() => {
		touched.current = true;
		stopExample();
	}, [stopExample]);

	/** The "/" typed on a keyboard was a divide after all. */
	const slashToDivide = useCallback(() => {
		const typed = slashRef.current;
		if (typed === null) return;
		setSlash(null);
		commit({ k: "op", op: "÷" });
		for (const ch of typed) commit(digit(Number(ch)));
	}, [commit, setSlash]);

	/** A key on the on-screen keypad. */
	const pressKey = useCallback(
		(key: Key) => {
			take();
			slashToDivide();
			commit(key);
		},
		[commit, slashToDivide, take],
	);

	/** A key on a hardware keyboard. Returns true when the calculator used it. */
	const typeKey = useCallback(
		(raw: string): boolean => {
			const name = raw.toLowerCase();
			const fire = (key: Key) => {
				commit(key);
				flash(keyId(key));
				return true;
			};
			take();

			// After "/", digits name a denominator: 2, 4, 8, 16, 32 or 64. Anything else makes it a divide.
			if (slashRef.current !== null) {
				if (name === "backspace") {
					setSlash(slashRef.current === "" ? null : "");
					return true;
				}
				if (/^\d$/.test(name)) {
					const typed = slashRef.current + name;
					if (["2", "4", "8", "16", "32", "64"].includes(typed)) {
						setSlash(null);
						return fire({ k: "den", d: Number(typed) });
					}
					if (["1", "3", "6"].includes(typed)) {
						setSlash(typed);
						return true;
					}
				}
				slashToDivide();
			}

			if (/^\d$/.test(name)) return fire(digit(Number(name)));
			if (name === "/") {
				const takesFraction =
					appendToken(engineRef.current.entry, { t: "den", d: 2 }) !== null;
				if (!takesFraction) return fire({ k: "op", op: "÷" });
				setSlash("");
				return true;
			}
			if (name === "m") {
				// m, then m again for mm.
				const last = engineRef.current.entry.tokens.at(-1);
				if (last?.t === "unit" && last.u === "cm") return true;
				const again = last?.t === "unit" && last.u === "m";
				return fire({ k: "unit", u: again ? "mm" : "m" });
			}
			const key = keyboard[name];
			return key ? fire(key) : false;
		},
		[commit, flash, setSlash, slashToDivide, take],
	);

	/** Tap a tape line to put its result back into the calculator. */
	const recallValue = useCallback(
		(value: Measure) => {
			take();
			setSlash(null);
			put(recall(engineRef.current, value));
		},
		[put, setSlash, take],
	);

	const replay = useCallback(() => {
		touched.current = true;
		playExample();
	}, [playExample]);

	const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		const target = event.target as HTMLElement;
		if (!target.closest("[data-calc-zone]")) return;
		const pressesButton = event.key === "Enter" || event.key === " ";
		// A focused tape line or conversion chip keeps Enter and Space for itself.
		if (pressesButton && target.closest("button:not([data-key])")) return;
		if (event.key === " ") return;
		if (typeKey(event.key)) event.preventDefault();
	};

	return {
		onKeyDown,
		engine,
		lines,
		prefs,
		setPrefs,
		active,
		rejects,
		slash,
		pressKey,
		typeKey,
		recallValue,
		replay,
	};
}

export type Calculator = ReturnType<typeof useCalculator>;
