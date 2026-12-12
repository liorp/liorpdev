import { type ReactNode, type Ref, useRef } from "react";
import { cn } from "@/lib/utils";
import {
	clearsAll,
	expressionText,
	type Key,
	lineText,
	readout,
	shownValue,
} from "./calc/engine";
import { entryIsEmpty } from "./calc/entry";
import {
	type AreaFormat,
	conversions,
	isApproximate,
	type LengthFormat,
	spoken,
	type VolumeFormat,
} from "./calc/format";
import { AREA, LENGTH } from "./calc/measure";
import { type Calculator, keyId } from "./useCalculator";

/* ---------- Readout: the tape of finished lines, the expression, the value, its conversions ---------- */

export function Readout({
	hint = "oc-keyboard",
	calc,
	ref,
	className,
}: {
	calc: Calculator;
	hint?: string;
	ref?: Ref<HTMLDivElement>;
	className?: string;
}) {
	const { engine, prefs, lines, slash } = calc;
	const value = shownValue(engine);
	const text = readout(engine, prefs) + (slash === null ? "" : `/${slash}`);
	const settled = entryIsEmpty(engine.entry) || engine.entry.recalled !== null;
	const approximate = settled && value !== null && isApproximate(value, prefs);
	const chips = value ? conversions(value, prefs) : [];
	// With no value to convert, the last chips stay in place and fade out.
	const lastChips = useRef(chips);
	if (chips.length > 0) lastChips.current = chips;
	const noChips = chips.length === 0;
	const recent = lines.slice(-2);

	const adopt = (id: string) => {
		if (!value) return;
		if (value.kind === LENGTH)
			calc.setPrefs({ ...prefs, length: id as LengthFormat });
		else if (value.kind === AREA)
			calc.setPrefs({ ...prefs, area: id as AreaFormat });
		else calc.setPrefs({ ...prefs, volume: id as VolumeFormat });
	};

	return (
		<div
			ref={ref}
			data-calc-zone
			// biome-ignore lint/a11y/noNoninteractiveTabindex: the readout takes keyboard input for the calculator
			tabIndex={0}
			role="group"
			aria-label="Calculator"
			aria-describedby={hint}
			className={cn("flex flex-col items-stretch", className)}
		>
			<div className="flex h-12 flex-col justify-end overflow-hidden md:h-[4.875rem]">
				<ol aria-label="Tape">
					{recent.map(({ id, line }, i) => (
						<li
							key={id}
							className={cn(
								"flex justify-end",
								i < recent.length - 1 && "max-md:hidden",
							)}
						>
							<button
								type="button"
								onClick={() => calc.recallValue(line.result)}
								title="Use this result"
								className="max-w-full truncate py-0.5 text-right text-app-small text-app-muted tabular-nums underline decoration-transparent underline-offset-4 hover:text-app-text hover:decoration-current"
							>
								{lineText(line, prefs)}
							</button>
						</li>
					))}
				</ol>
				{engine.error ? (
					<p
						role="alert"
						className="text-right text-app-small font-medium text-app-text"
					>
						{engine.error}
					</p>
				) : (
					<p className="h-6 truncate text-right text-app-small text-app-muted tabular-nums">
						{expressionText(engine, prefs)}
					</p>
				)}
			</div>

			<div className="@container mt-1">
				<output
					key={calc.rejects}
					className={cn(
						"flex h-[3.75rem] items-end justify-end gap-[0.18em] pb-1.5 whitespace-nowrap font-app-display font-bold leading-[0.9] tabular-nums [--oc-max:3.75rem] md:h-[5.25rem] md:[--oc-max:5.25rem]",
						calc.rejects > 0 && "oc-reject",
					)}
					style={{
						fontSize: `min(var(--oc-max), calc(100cqi / ${text.length + (approximate ? 1.5 : 0)} / 0.47))`,
					}}
				>
					<span className="sr-only">
						{spoken((approximate ? "≈" : "") + text)}
					</span>
					{approximate && (
						<span aria-hidden="true" className="text-[0.6em] text-app-muted">
							≈
						</span>
					)}
					<span
						aria-hidden="true"
						data-readout
						className={cn(engine.justEvaluated && settled && "oc-result")}
					>
						{text}
					</span>
				</output>
			</div>

			<div
				className={cn(
					"oc-chips mt-2 flex h-9 gap-2 overflow-x-auto",
					noChips && "is-empty",
				)}
				inert={noChips}
			>
				{lastChips.current.map((chip, i) => (
					<button
						key={chip.id}
						type="button"
						onClick={() => adopt(chip.id)}
						title="Show results this way"
						className={cn(
							"h-9 shrink-0 rounded-full border border-app-line px-3 text-app-small whitespace-nowrap text-app-text tabular-nums hover:bg-white/15",
							i === 0 && "ml-auto",
						)}
					>
						{chip.text}
					</button>
				))}
			</div>
		</div>
	);
}

/* ---------- Keypad: the app's layout. Fraction row, unit row, then the number pad ---------- */

type Style = "digit" | "op" | "unit" | "fraction" | "equals";

type Spec = {
	key: Key;
	label: ReactNode;
	spoken: string;
	style: Style;
	wide?: boolean;
};

/** Accessible name must include the visible label text (WCAG 2.5.3). */
function keyName(spec: Spec): string {
	if (typeof spec.label !== "string") return spec.spoken;
	const visible = spec.label.trim();
	if (!visible) return spec.spoken;
	if (visible.toLowerCase() === spec.spoken.toLowerCase()) return spec.spoken;
	// Always lead with the glyph so short labels like "in" are not swallowed by "inches".
	return `${visible}, ${spec.spoken}`;
}

const styles: Record<Style, string> = {
	// Key colours are custom properties in offcut.css, so they follow dark mode like the app.
	digit: "bg-(--oc-digit) text-(--oc-digit-text) text-[1.375rem]",
	op: "bg-(--oc-op) text-white text-[1.5rem]",
	unit: "bg-(--oc-unit) text-(--oc-unit-text) text-[1.0625rem]",
	fraction: "bg-(--oc-fraction) text-(--oc-fraction-text) text-[1.0625rem]",
	equals: "bg-[#F4C04E] text-[#1E2126] text-[1.625rem]",
};

const fractionRow: Spec[] = [2, 4, 8, 16, 32, 64].map((d) => ({
	key: { k: "den", d },
	label: `/${d}`,
	spoken: `over ${d}`,
	style: "fraction",
}));

const unitRow: Spec[] = (
	[
		["feet", "ft", "feet"],
		["inches", "in", "inches"],
		["mm", "mm", "millimeters"],
		["cm", "cm", "centimeters"],
		["m", "m", "meters"],
	] as const
).map(([u, label, name]) => ({
	key: { k: "unit", u },
	label,
	spoken: name,
	style: "unit",
}));

const digit = (d: number): Spec => ({
	key: { k: "digit", d },
	label: String(d),
	spoken: String(d),
	style: "digit",
});

const icon = (path: ReactNode) => (
	<svg
		width="26"
		height="26"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.9"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		{path}
	</svg>
);

const backspaceIcon = icon(
	<>
		<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7 6-7Z" />
		<path d="m12 9.5 5 5m0-5-5 5" />
	</>,
);

const signIcon = icon(<path d="M4 8h6M7 5v6M14 17h6M16.5 5l-9 14" />);

function padRows(allClear: boolean): Spec[][] {
	return [
		[
			{
				key: { k: "clear" },
				label: allClear ? "AC" : "C",
				spoken: allClear ? "all clear" : "clear",
				style: "op",
			},
			{
				key: { k: "backspace" },
				label: backspaceIcon,
				spoken: "delete",
				style: "op",
			},
			{
				key: { k: "negate" },
				label: signIcon,
				spoken: "change sign",
				style: "op",
			},
			{
				key: { k: "op", op: "÷" },
				label: "÷",
				spoken: "divided by",
				style: "op",
			},
		],
		[
			digit(7),
			digit(8),
			digit(9),
			{ key: { k: "op", op: "×" }, label: "×", spoken: "times", style: "op" },
		],
		[
			digit(4),
			digit(5),
			digit(6),
			{ key: { k: "op", op: "−" }, label: "−", spoken: "minus", style: "op" },
		],
		[
			digit(1),
			digit(2),
			digit(3),
			{ key: { k: "op", op: "+" }, label: "+", spoken: "plus", style: "op" },
		],
		[
			digit(0),
			{ key: { k: "dot" }, label: ".", spoken: "point", style: "digit" },
			{
				key: { k: "equals" },
				label: "=",
				spoken: "equals",
				style: "equals",
				wide: true,
			},
		],
	];
}

export function Keypad({
	calc,
	className,
}: {
	calc: Calculator;
	className?: string;
}) {
	const row = (specs: Spec[], columns: string, height: string) => (
		<div className={cn("grid gap-1.5 sm:gap-2", columns)}>
			{specs.map((spec) => {
				const id = keyId(spec.key);
				return (
					<button
						key={id}
						type="button"
						// The whole keypad is one tab stop short: every key has a keyboard equivalent on the readout.
						tabIndex={-1}
						data-key={id}
						data-active={calc.active === id}
						aria-label={keyName(spec)}
						onClick={() => calc.pressKey(spec.key)}
						className={cn(
							"oc-key flex items-center justify-center rounded-[0.875rem] font-app-body font-semibold leading-none",
							height,
							styles[spec.style],
							spec.style === "op" && spec.label === "AC" && "text-[1.125rem]",
							spec.style === "op" && spec.label === "C" && "text-[1.125rem]",
							spec.wide && "col-span-2",
						)}
					>
						{spec.label}
					</button>
				);
			})}
		</div>
	);
	return (
		<div
			data-calc-zone
			role="group"
			aria-label="Keypad"
			className={cn("flex flex-col gap-1.5 sm:gap-2", className)}
		>
			{row(fractionRow, "grid-cols-6", "h-11")}
			{row(unitRow, "grid-cols-5", "h-11 md:h-12")}
			{padRows(clearsAll(calc.engine)).map((specs, i) => (
				<div key={i}>{row(specs, "grid-cols-4", "h-12 md:h-[3.125rem]")}</div>
			))}
		</div>
	);
}
