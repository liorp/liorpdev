import { useState } from "react";
import { EaseText } from "../shared";

// Rows from ~/Web/apps/heyfitt/core/data/opennutrition.tsv: kcal and protein per 100 g, in 1/10000 units.
const foods = [
	{ name: "3 large eggs", grams: 150, kcal: 1430000, protein: 126000 },
	{ name: "Greek yogurt", grams: 200, kcal: 610000, protein: 103000 },
	{ name: "Chicken breast", grams: 150, kcal: 1510000, protein: 305400 },
	{ name: "Canned tuna", grams: 120, kcal: 1290600, protein: 261000 },
	{ name: "Baked salmon", grams: 150, kcal: 1740000, protein: 248000 },
	{ name: "Cottage cheese", grams: 200, kcal: 1000000, protein: 113000 },
	{ name: "Whey protein", grams: 30, kcal: 3520000, protein: 781000 },
	{ name: "Lentils", grams: 200, kcal: 1160000, protein: 90200 },
	{ name: "Tofu", grams: 150, kcal: 780000, protein: 90400 },
	{ name: "Rolled oats", grams: 80, kcal: 3710000, protein: 132000 },
];

/** core/src/nutrition.rs food_portion: scale the whole portion, then round once. */
export const portion = (per100: number, grams: number) =>
	Math.floor((per100 * grams + 500_000) / 1_000_000);

const SCALE = 160; // grams of protein across the full bar

/** Hero demo: tap foods, watch the day's protein add up with the app's portion maths. */
export function ProteinDay() {
	const [eaten, setEaten] = useState<number[]>([0, 1]);
	const items = eaten.map((i) => ({
		i,
		name: foods[i].name,
		protein: portion(foods[i].protein, foods[i].grams),
		kcal: portion(foods[i].kcal, foods[i].grams),
	}));
	const protein = items.reduce((s, f) => s + f.protein, 0);
	const kcal = items.reduce((s, f) => s + f.kcal, 0);
	const toggle = (i: number) =>
		setEaten((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]));

	return (
		<div className="hf-protein">
			<div className="flex items-end justify-between gap-4">
				<output aria-live="polite" className="block">
					<span className="hf-protein-figure">
						<EaseText value={String(protein)} />
						<small> g</small>
					</span>
					<span className="mt-1 block text-sm text-[#c3d9c9]">
						protein today · {kcal} kcal
					</span>
				</output>
				<button
					type="button"
					className="pb-1 text-sm text-[#c3d9c9] underline underline-offset-4 hover:text-[#e1fb94]"
					onClick={() => setEaten([])}
				>
					Clear
				</button>
			</div>

			<div className="hf-protein-bar" aria-hidden="true">
				{items.map((f) => (
					<span
						key={f.i}
						style={{ width: `${Math.min(100, (f.protein / SCALE) * 100)}%` }}
					/>
				))}
			</div>

			<fieldset className="mt-5">
				<legend className="mb-3 text-sm text-[#c3d9c9]">
					Tap what you ate
				</legend>
				<div className="grid grid-cols-2 gap-2">
					{foods.map((f, i) => (
						<button
							key={f.name}
							type="button"
							aria-pressed={eaten.includes(i)}
							className="hf-food"
							onClick={() => toggle(i)}
						>
							<span className="min-w-0">{f.name}</span>
							<span className="tabular-nums">
								{portion(f.protein, f.grams)} g
							</span>
							<span className="col-span-2 text-xs opacity-65">
								{f.grams} g portion
							</span>
						</button>
					))}
				</div>
			</fieldset>
			<p className="mt-4 text-xs text-[#9fbcac]">
				Values from the app's food table, rounded the way the app rounds a
				portion.
			</p>
		</div>
	);
}
