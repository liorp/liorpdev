import { useEffect, useState } from "react";
import { defaults } from "./example";
import { formatMoney, parseAmount, toCents } from "./money";
import init from "./shift.wasm?init";

const core = init().catch(() => null);
const labels = [
	["hours", "Hours"],
	["wage", "Hourly wage ($)"],
	["cash", "Cash tips ($)"],
	["card", "Card tips ($)"],
	["tipOut", "Tip-out ($)"],
] as const;

export default function ToolControls() {
	const [fields, setFields] = useState(defaults);
	const [wasm, setWasm] = useState<WebAssembly.Instance | null>();
	useEffect(() => {
		void core.then(setWasm);
	}, []);
	// Cashout stores hours in hundredths and money in cents.
	const values = labels.map(([field]) => {
		const value = parseAmount(fields[field]);
		if (!value) return null;
		const amount = toCents(value);
		return amount < 0n || (field === "hours" && amount > 2400n) ? null : amount;
	});
	const valid = !values.includes(null);
	const [hours, wage, cash, card, tipOut] = values.map((v) => v ?? 0n);
	const api = wasm?.exports as
		| {
				total: (...args: bigint[]) => bigint;
				per_hour: (total: bigint, hours: bigint) => bigint;
		  }
		| undefined;
	const earned =
		valid && api ? api.total(hours, wage, cash, card, tipOut) : null;
	const rate =
		earned !== null && hours && api ? api.per_hour(earned, hours) : null;
	return (
		<div className="tl-page grid rounded-app border-2 border-[var(--tl-ink)] sm:grid-cols-2">
			<fieldset className="min-w-0 divide-y divide-app-line px-4 sm:px-6">
				<legend className="sr-only">Shift earnings</legend>
				{labels.map(([key, label], i) => (
					<label
						key={key}
						className="grid grid-cols-[1fr_45%] items-center gap-2 py-3 font-medium"
					>
						{label}
						<input
							className="tl-blank"
							inputMode="decimal"
							name={key}
							value={fields[key]}
							maxLength={10}
							onFocus={(event) => event.currentTarget.select()}
							onChange={(event) =>
								setFields({ ...fields, [key]: event.target.value })
							}
							aria-invalid={values[i] === null}
						/>
					</label>
				))}
			</fieldset>
			<div className="min-w-0 bg-app-surface p-5 sm:p-7">
				<output className="block min-h-48 tabular-nums [overflow-wrap:anywhere]">
					{wasm === undefined ? (
						"Loading calculator…"
					) : !wasm ? (
						"Could not load the calculator. Reload this page."
					) : earned === null ? (
						"Enter amounts of zero or above. Hours must be between 0 and 24."
					) : (
						<>
							<span className="font-semibold">Hourly earnings</span>
							<strong className="tl-figure mt-1 mb-5 block text-app-title text-[var(--tl-ink)]">
								{rate === null ? "Enter hours" : formatMoney(rate)}
							</strong>
							<span className="flex justify-between gap-2 border-t border-app-line py-2">
								Tips kept <span>{formatMoney(cash + card - tipOut)}</span>
							</span>
							<span className="flex justify-between gap-2 border-t-4 border-double border-[var(--tl-ink)] py-2 font-semibold">
								Shift total <span>{formatMoney(earned)}</span>
							</span>
						</>
					)}
				</output>
				<button
					type="button"
					className="mt-3 min-h-11 text-app-small font-medium underline underline-offset-4"
					onClick={() =>
						setFields({ hours: "", wage: "", cash: "", card: "", tipOut: "" })
					}
				>
					Clear all fields
				</button>
			</div>
		</div>
	);
}
