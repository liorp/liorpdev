import { useToolCore } from "../shared/useToolCore";
import { Keypad, Readout } from "./Calculator";
import { loadCore } from "./calc/measure";
import { useCalculator } from "./useCalculator";

export default function ToolControls() {
	useToolCore(loadCore);
	const calc = useCalculator(false);
	return (
		<div
			className="oc-page mx-auto grid max-w-[30rem] items-center gap-4 md:max-w-none md:grid-cols-2 md:gap-10"
			onKeyDown={calc.onKeyDown}
		>
			<div className="min-w-0">
				<Readout hint="oc-tool-keyboard" calc={calc} />
				<p
					id="oc-tool-keyboard"
					className="mt-6 text-app-small text-app-muted max-md:sr-only"
				>
					Click the display to type. Use f for feet, i for inches and / for a
					fraction.
				</p>
			</div>
			<Keypad calc={calc} />
			<label className="flex items-center justify-end gap-3 text-app-small md:col-span-2">
				Round inches to
				<select
					className="min-h-11 rounded-app-sm border border-app-line bg-app-surface px-3"
					value={String(calc.prefs.precision)}
					onChange={(event) =>
						calc.setPrefs({
							...calc.prefs,
							precision: BigInt(event.target.value),
						})
					}
				>
					{[2, 4, 8, 16, 32, 64].map((d) => (
						<option key={d} value={d}>
							1/{d} in
						</option>
					))}
				</select>
			</label>
		</div>
	);
}
