import { useState } from "react";

const entries = [
	{ name: "Brisk walk", minutes: 20, calories: 0, protein: 0 },
	{ name: "Banana oats", minutes: 0, calories: 350, protein: 12 },
	{ name: "Easy ride", minutes: 25, calories: 0, protein: 0 },
	{ name: "Walk intervals", minutes: 15, calories: 0, protein: 0 },
];

/** Signature interaction: tap journal entries and watch daily totals update. */
export function DayLog() {
	const [logged, setLogged] = useState([true, true, false, false]);
	const totals = entries
		.filter((_, i) => logged[i])
		.reduce(
			(sum, item) => ({
				minutes: sum.minutes + item.minutes,
				calories: sum.calories + item.calories,
				protein: sum.protein + item.protein,
			}),
			{ minutes: 0, calories: 0, protein: 0 },
		);

	return (
		<section id="demo" className="hf-day">
			<div className="mx-auto grid max-w-app items-center gap-8 px-app-gutter py-12 md:grid-cols-2 md:gap-16 md:py-20">
				<div>
					<h2 className="text-app-title font-bold tracking-tight">
						Try a sample day
					</h2>
					<p className="mt-3 text-[#c3d9c9]">
						Tap an entry to see your totals change.
					</p>
					<output
						className="mt-7 grid grid-cols-3 tabular-nums"
						aria-live="polite"
					>
						{[
							[totals.minutes, "Minutes"],
							[totals.calories, "Calories"],
							[totals.protein, "Protein (g)"],
						].map(([value, label]) => (
							<span key={label} className="flex flex-col gap-1">
								<strong className="hf-day-figure">{value}</strong>
								{label}
							</span>
						))}
					</output>
				</div>
				<fieldset>
					<legend className="sr-only">Sample journal entries</legend>
					{entries.map(({ name, minutes, calories, protein }, i) => (
						<label
							key={name}
							className="flex cursor-pointer items-center gap-3 border-b border-white/25 py-4 text-sm sm:text-base"
						>
							<input
								type="checkbox"
								className="size-6 shrink-0"
								checked={logged[i]}
								onChange={() =>
									setLogged(logged.map((v, j) => (i === j ? !v : v)))
								}
							/>
							{name}
							<span className="ml-auto text-right tabular-nums">
								{minutes ? `${minutes} min` : `${calories} kcal · ${protein} g`}
							</span>
						</label>
					))}
				</fieldset>
			</div>
		</section>
	);
}
