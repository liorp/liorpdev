import { useId, useState } from "react";
import { flyCount, GUST_MAX, GUST_MIN, judge, sampleHours } from "./rules";

const tone = {
	Fly: "lw-fly",
	Caution: "lw-caution",
	"No fly": "lw-nofly",
} as const;

/** Drag the gust limit. The six sample hours use liftwind_core's pass and fail rules. */
export function GustHours() {
	const [gust, setGust] = useState(15);
	const inputId = useId();
	const passed = flyCount(gust);

	return (
		<div className="lw-gust">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<label
					htmlFor={inputId}
					className="font-app-display text-app-heading font-bold"
				>
					Gust limit {gust} mph
				</label>
				<p className="text-app-body text-app-muted">
					{passed} of 6 hours are Fly
				</p>
			</div>
			<input
				id={inputId}
				className="mt-4 h-11 w-full accent-[var(--app-accent)]"
				type="range"
				min={GUST_MIN}
				max={GUST_MAX}
				step={1}
				value={gust}
				onChange={(event) => setGust(Number(event.target.value))}
			/>
			<p className="mt-2 text-app-small text-app-muted">
				Other limits stay on the sub-250 g preset: wind 10 mph, wind higher up
				12 mph, rain 20%, temperature 32°F, Kp 4, daylight only.
			</p>
			<ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
				{sampleHours.map((hour) => {
					const result = judge(hour, gust);
					return (
						<li
							key={hour.label}
							className={`rounded-app border border-app-line bg-app-surface px-3 py-3 ${tone[result.verdict]}`}
						>
							<p className="text-app-small text-app-muted">{hour.label}</p>
							<p className="mt-1 font-app-display text-app-heading font-bold">
								{result.verdict}
							</p>
							<p className="mt-1 text-app-small text-app-muted">
								Gusts {hour.gust} mph
							</p>
							<p className="mt-1 text-app-small">{result.reason}</p>
						</li>
					);
				})}
			</ol>
		</div>
	);
}
