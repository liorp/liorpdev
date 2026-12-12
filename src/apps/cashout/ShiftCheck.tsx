import { QuestionMarkCircledIcon } from "@radix-ui/react-icons";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { defaults, tonight, weekSoFar, weekTitle } from "./example";
import {
	cmpDec,
	type Dec,
	exactCents,
	formatHours,
	formatMoney,
	formatMoneyShort,
	formatWage,
	hourlyRate,
	netTips,
	parseAmount,
	type Shift,
	summarize,
	total,
	wagePay,
} from "./money";
import { RollingFigure } from "./RollingFigure";

type FieldId = keyof typeof defaults;
type Fields = Record<FieldId, string>;

const order: FieldId[] = ["hours", "wage", "cash", "card", "tipOut"];
const maxHours: Dec = { c: 24n, s: 0 };

/** The app's rule for a field: a number, zero or more. Null marks the field as not valid. */
function amount(text: string): Dec | null {
	const value = parseAmount(text);
	return value && value.c >= 0n ? value : null;
}

/** Tips are kept in whole cents here, so a field with a fraction of a cent is not valid. */
function cents(text: string): bigint | null {
	const value = amount(text);
	return value && exactCents(value);
}

/** The shift the fields describe, and the fields that do not hold a valid number. */
function read(fields: Fields): { shift: Shift | null; bad: Set<FieldId> } {
	const hours = amount(fields.hours);
	const wage = amount(fields.wage);
	const cash = cents(fields.cash);
	const card = cents(fields.card);
	const tipOut = cents(fields.tipOut);
	const bad = new Set<FieldId>();
	// The app takes up to 24 hours in one shift.
	if (!hours || cmpDec(hours, maxHours) > 0) bad.add("hours");
	if (!wage) bad.add("wage");
	if (cash === null) bad.add("cash");
	if (card === null) bad.add("card");
	if (tipOut === null) bad.add("tipOut");
	if (
		bad.size > 0 ||
		!hours ||
		!wage ||
		cash === null ||
		card === null ||
		tipOut === null
	)
		return { shift: null, bad };
	return {
		shift: {
			hours,
			hourlyWage: wage,
			cashTips: cash,
			cardTips: card,
			tipOut,
		},
		bad,
	};
}

const firstShift = read(defaults).shift as Shift;

const week = [
	{ name: "Sun", date: 6, row: weekSoFar[0] },
	{ name: "Mon", date: 7 },
	{ name: "Tue", date: 8, row: weekSoFar[1] },
	{ name: "Wed", date: 9, row: weekSoFar[2] },
	{ name: "Thu", date: 10, row: weekSoFar[3] },
	{ name: "Fri", date: 11, live: true },
	{ name: "Sat", date: 12 },
];

const label = "text-app-label font-semibold text-[var(--tl-ink)]";
const typed = "font-app-mono tabular-nums";

/**
 * The page's signature interaction: a guest check for one shift. Type hours, wage, cash tips,
 * card tips and tip-out, and the check totals itself with the app's own rules (money.ts). The
 * week row under it is the calendar from the app, with this shift on Friday.
 */
export function ShiftCheck({ className }: { className?: string }) {
	const id = useId();
	const [fields, setFields] = useState<Fields>(defaults);
	// The last shift that was valid. It stays on the check, dimmed, while a field is being fixed.
	const [shift, setShift] = useState<Shift>(firstShift);
	const inputs = useRef<Partial<Record<FieldId, HTMLInputElement | null>>>({});
	// As in the app, the tip-out explanation waits behind a help button.
	const [tipOutHelp, setTipOutHelp] = useState(false);

	const { bad } = read(fields);
	const valid = bad.size === 0;

	function change(field: FieldId, text: string) {
		const next = { ...fields, [field]: text };
		setFields(next);
		const reading = read(next);
		if (reading.shift) setShift(reading.shift);
	}

	const changed = order.some((field) => fields[field] !== defaults[field]);
	function reset(fromKeyboard: boolean) {
		setFields(defaults);
		setShift(firstShift);
		// The button goes away, so a keyboard user lands on the first blank.
		if (fromKeyboard) inputs.current.hours?.focus();
	}

	// Return moves to the next blank, as the Next key does in the app.
	function onKeyDown(field: FieldId, event: KeyboardEvent<HTMLInputElement>) {
		if (event.key !== "Enter") return;
		event.preventDefault();
		const next = order[order.indexOf(field) + 1];
		if (next) inputs.current[next]?.focus();
		else event.currentTarget.blur();
	}

	const blank = (field: FieldId, money: boolean, describedBy?: string) => (
		<span className="relative block">
			{money && (
				<span
					aria-hidden="true"
					className={cn(
						typed,
						"pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-app-muted",
					)}
				>
					$
				</span>
			)}
			<input
				ref={(el) => {
					inputs.current[field] = el;
				}}
				id={`${id}-${field}`}
				name={field}
				type="text"
				inputMode="decimal"
				enterKeyHint={field === "tipOut" ? "done" : "next"}
				autoComplete="off"
				autoCorrect="off"
				spellCheck={false}
				maxLength={10}
				value={fields[field]}
				aria-invalid={bad.has(field)}
				aria-describedby={bad.has(field) ? `${id}-${field}-error` : describedBy}
				onChange={(event) => change(field, event.target.value)}
				onFocus={(event) => event.currentTarget.select()}
				onKeyDown={(event) => onKeyDown(field, event)}
				className={cn("tl-blank", money && "pl-7")}
			/>
		</span>
	);

	const error = (field: FieldId, className?: string) =>
		bad.has(field) && (
			<p
				id={`${id}-${field}-error`}
				className={cn("text-app-small text-[var(--tl-red)]", className)}
			>
				{field === "hours"
					? "Enter hours from 0 to 24, such as 5.5."
					: "Enter an amount in dollars and cents, such as 187.40."}
			</p>
		);

	const rate = hourlyRate(shift);
	const earned = total(shift);
	const rateText = rate === null ? "No hours" : formatMoney(rate);
	const all = summarize([...weekSoFar.map((row) => row.shift), shift]);

	const tips: { field: FieldId; name: string; dot: string }[] = [
		{ field: "cash", name: "Cash tips", dot: "bg-[var(--tl-cash)]" },
		{ field: "card", name: "Card tips", dot: "bg-[var(--tl-card)]" },
		{ field: "tipOut", name: "Tip-out", dot: "bg-[var(--tl-out)]" },
	];

	const cell = "border-app-line px-4 py-3 lg:px-5 lg:py-3.5";

	return (
		<fieldset
			className={cn(
				"min-w-0 overflow-hidden rounded-app-sm border-[1.5px] border-[var(--tl-ink)] text-app-text",
				className,
			)}
		>
			<legend className="sr-only">Example shift</legend>

			{/* The strip a guest check is numbered on. */}
			<div className="flex items-baseline justify-between gap-4 border-b-[1.5px] border-[var(--tl-ink)] px-4 py-2.5 lg:px-5">
				{/* Once a number changes, the hint gives its place to the way back. Same height, so nothing moves. */}
				{changed ? (
					<button
						type="button"
						onClick={(event) => reset(event.detail === 0)}
						className="-my-3 inline-flex min-h-11 items-center text-app-small font-medium text-[var(--tl-ink)] underline underline-offset-[0.2em]"
					>
						Reset example
					</button>
				) : (
					<p className="text-app-small text-app-muted">
						Type your own numbers.
					</p>
				)}
				<p
					aria-hidden="true"
					className={cn(typed, "shrink-0 text-app-small text-[var(--tl-red)]")}
				>
					No. 0005
				</p>
			</div>

			{/* The boxes across the top of the check: date, job, hours, wage. */}
			<div className="grid grid-cols-2 lg:grid-cols-4">
				<div className={cn(cell, "border-r border-b")}>
					<p className={label}>Date</p>
					<p className="mt-1.5 text-app-body font-medium lg:mt-3">
						{tonight.day}
					</p>
				</div>
				<div className={cn(cell, "border-b lg:border-r")}>
					<p className={label}>Job</p>
					<p className="mt-1.5 text-app-body font-medium lg:mt-3">
						{tonight.job}
					</p>
				</div>
				<div className={cn(cell, "border-r border-b")}>
					<label htmlFor={`${id}-hours`} className={cn(label, "block")}>
						Hours
					</label>
					<div className="mt-1.5">{blank("hours", false)}</div>
					{error("hours", "mt-2")}
				</div>
				<div className={cn(cell, "border-b")}>
					<label htmlFor={`${id}-wage`} className={cn(label, "block")}>
						Hourly wage
					</label>
					<div className="mt-1.5">{blank("wage", true)}</div>
					{error("wage", "mt-2")}
				</div>
			</div>

			<div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
				{/* The lines you write on. */}
				<div className="border-app-line lg:border-r">
					{tips.map(({ field, name, dot }) => (
						<div key={field} className="border-b border-app-line">
							<div className="grid grid-cols-[1fr_8.75rem] items-center gap-3 px-4 py-2 lg:px-5 lg:py-3">
								<div className="flex items-center gap-1">
									<label
										htmlFor={`${id}-${field}`}
										className="flex min-h-11 items-center gap-2.5 text-app-body font-medium"
									>
										<span
											aria-hidden="true"
											className={cn("size-2 shrink-0 rounded-full", dot)}
										/>
										{name}
									</label>
									{field === "tipOut" && (
										<button
											type="button"
											className="tl-help"
											aria-label="About tip-out"
											aria-expanded={tipOutHelp}
											aria-controls={`${id}-tipout-help`}
											onClick={() => setTipOutHelp((open) => !open)}
										>
											<QuestionMarkCircledIcon aria-hidden="true" />
										</button>
									)}
								</div>
								{blank(
									field,
									true,
									field === "tipOut" ? `${id}-tipout-help` : undefined,
								)}
							</div>
							{error(field, "px-4 pb-3 lg:px-5")}
						</div>
					))}
					<p
						id={`${id}-tipout-help`}
						hidden={!tipOutHelp}
						className="px-4 py-3 text-app-small text-app-muted lg:px-5 lg:py-4"
					>
						Tip-out is what you paid to bussers, bar or hosts. It is subtracted
						from your tips.
					</p>
				</div>

				{/* The total. First on a phone, so it stays in view above the keyboard. */}
				<div
					className={cn(
						"@container order-first flex flex-col gap-4 border-b border-app-line px-4 py-4 transition-opacity duration-300 lg:order-none lg:gap-5 lg:border-b-0 lg:px-8 lg:py-6",
						!valid && "opacity-40",
					)}
				>
					<p
						className={cn(
							"tl-figure flex flex-wrap items-baseline gap-x-3 font-bold text-[var(--tl-ink)]",
							// Sized from the width of its box, so the figure and "an hour" share one line.
							rateText.length > 7
								? "text-[clamp(2.25rem,13cqw,4.5rem)]"
								: rateText.length === 7
									? "text-[clamp(2.75rem,16cqw,5.25rem)]"
									: "text-[clamp(3.25rem,19cqw,6rem)]",
						)}
					>
						<RollingFigure value={rateText} />
						{rate !== null && (
							<span className="text-[0.3em] font-semibold tracking-normal text-app-text">
								an hour
							</span>
						)}
					</p>
					<dl className="grid grid-cols-3 gap-x-3 lg:mt-auto lg:grid-cols-1">
						{[
							{
								name: "Wages",
								detail: `${formatHours(shift.hours)} h at ${formatWage(shift.hourlyWage)}`,
								value: formatMoney(wagePay(shift)),
							},
							{ name: "Tips kept", value: formatMoney(netTips(shift)) },
							{ name: "Earned", value: formatMoney(earned), sum: true },
						].map((line) => (
							<div
								key={line.name}
								className={cn(
									"flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4 lg:py-2",
									line.sum
										? "lg:border-t lg:border-b-4 lg:border-double lg:border-[var(--tl-ink)] lg:font-semibold"
										: "lg:border-t lg:border-app-line",
								)}
							>
								<dt className="text-app-label text-app-muted lg:text-app-body lg:text-app-text">
									{line.name}
									{line.detail && (
										<span className="hidden text-app-small text-app-muted lg:inline">
											{" "}
											{line.detail}
										</span>
									)}
								</dt>
								<dd
									className={cn(
										typed,
										"text-[0.9375rem] lg:text-[1.0625rem]",
										line.sum && "font-semibold",
									)}
								>
									{line.value}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</div>

			{/* The week: the calendar row from the app, with this shift on Friday. */}
			<div className="grid gap-x-10 gap-y-4 border-t-[1.5px] border-[var(--tl-ink)] bg-app-surface px-4 py-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-x-0 lg:px-0 lg:py-0">
				<div className="lg:border-r lg:border-app-line lg:px-5 lg:py-5">
					<p className={label}>Week of {weekTitle}</p>
					<ol className="mt-2.5 grid grid-cols-7 gap-1">
						{week.map((day) => {
							const worked = day.row
								? total(day.row.shift)
								: day.live
									? earned
									: null;
							const short = worked === null ? "" : formatMoneyShort(worked);
							return (
								<li
									key={day.date}
									className={cn(
										"flex min-w-0 flex-col items-center rounded-app-sm py-1.5 text-center",
										day.live
											? "bg-app-accent text-app-on-accent"
											: worked !== null && "bg-[var(--tl-worked)]",
									)}
								>
									<span
										className={cn(
											"text-[0.6875rem] leading-tight",
											!day.live && "text-app-muted",
										)}
									>
										{day.name}
									</span>
									<span className="text-app-small font-semibold">
										{day.date}
									</span>
									<span
										key={short}
										className={cn(
											typed,
											"min-h-[1.1em] text-[0.6875rem] leading-tight font-medium",
											day.live && "tl-settle",
										)}
									>
										{short}
									</span>
								</li>
							);
						})}
					</ol>
				</div>
				<dl
					className={cn(
						"grid grid-cols-3 gap-x-3 transition-opacity duration-300 lg:px-8 lg:py-5",
						!valid && "opacity-40",
					)}
				>
					{[
						{ name: "Earned", value: formatMoney(all.total) },
						{
							name: "Per hour",
							value:
								all.hourlyRate === null
									? "No hours"
									: `${formatMoney(all.hourlyRate)}/h`,
						},
						{ name: "Hours", value: formatHours(all.hours) },
					].map((stat) => (
						<div key={stat.name} className="flex flex-col gap-0.5">
							<dt className="text-app-label text-app-muted">{stat.name}</dt>
							<dd
								className={cn(
									typed,
									"text-[0.9375rem] font-semibold lg:text-[1.25rem]",
								)}
							>
								{stat.value}
							</dd>
						</div>
					))}
				</dl>
			</div>

			{/* What a screen reader hears when the numbers change. */}
			<p role="status" className="sr-only">
				{valid
					? `${rate === null ? "No hours" : `${formatMoney(rate)} an hour`}. Earned ${formatMoney(earned)}. Week earned ${formatMoney(all.total)}.`
					: "A field needs a valid number."}
			</p>
		</fieldset>
	);
}
