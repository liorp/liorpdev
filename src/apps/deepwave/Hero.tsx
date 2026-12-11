import { useState } from "react";
import { cn } from "@/lib/utils";
import { themed } from "../shared";
import { nights, type TagId, tags, weekdays } from "./nights";
import {
	compareValues,
	comparisonSentence,
	duration,
	roundHalfEven,
	verdictLabel,
} from "./rules";
import { theme } from "./theme";

const presets = () =>
	Object.fromEntries(
		tags.map((t) => [t.id, new Set<number>(t.preset)]),
	) as Record<TagId, Set<number>>;

// The tallest bar is the night with the most deep sleep.
const most = Math.max(...nights.map((n) => n.deep));
function Stat({
	label,
	minutes,
	count,
}: {
	label: string;
	minutes: number | null;
	count: number;
}) {
	return (
		<div>
			<dt className="text-app-small text-app-muted">{label}</dt>
			<dd className="mt-1 font-app-display text-[1.75rem] leading-none font-semibold tabular-nums">
				{minutes == null ? "No nights" : duration(minutes)}
			</dd>
			<dd className="mt-1 text-app-small text-app-muted">
				{count} {count === 1 ? "night" : "nights"}
			</dd>
		</div>
	);
}

/** Interactive comparison using the app’s rules. */
export function Hero() {
	const [tagId, setTagId] = useState<TagId>("caffeine");
	const [tagged, setTagged] = useState(presets);
	const tag = tags.find((t) => t.id === tagId) ?? tags[0];
	const on = tagged[tagId];
	const result = compareValues(
		nights.filter((_, i) => on.has(i)).map((n) => n.deep),
		nights.filter((_, i) => !on.has(i)).map((n) => n.deep),
	);

	const toggle = (i: number) =>
		setTagged((all) => {
			const next = new Set(all[tagId]);
			if (!next.delete(i)) next.add(i);
			return { ...all, [tagId]: next };
		});

	return (
		<section {...themed(theme, "dw-hero text-app-text")}>
			<div className="mx-auto max-w-app px-app-gutter py-12">
				<div className="rounded-app-lg border border-app-line bg-app-surface p-4 sm:p-6">
					<h2 className="font-app-display text-app-heading font-semibold">
						Tag a night
					</h2>
					<p className="mt-1 text-app-small text-app-muted">Tap to compare.</p>

					<fieldset className="mt-5">
						<legend className="sr-only">Tag</legend>
						<div className="flex flex-wrap gap-2">
							{tags.map((t) => (
								<label
									key={t.id}
									className={cn(
										"cursor-pointer rounded-app-button border px-3 py-2.5 text-app-small sm:px-4 font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-app-text",
										t.id === tagId
											? "border-transparent bg-[#F2A65A] text-[#0B1018]"
											: "border-app-line text-app-text hover:border-[#4C5F8A]",
									)}
								>
									<input
										type="radio"
										name="dw-tag"
										className="sr-only"
										checked={t.id === tagId}
										onChange={() => setTagId(t.id)}
									/>
									{t.name}
								</label>
							))}
						</div>
					</fieldset>

					<div aria-hidden="true" className="sr-only">
						{weekdays.map((day) => (
							<span key={day}>{day.slice(0, 1)}</span>
						))}
					</div>
					<div className="dw-grid mt-1.5">
						{nights.map((night, i) => (
							<button
								key={i}
								type="button"
								className="dw-night"
								aria-pressed={on.has(i)}
								aria-label={`Week ${Math.floor(i / 7) + 1}, ${weekdays[i % 7]}: ${night.deep} minutes deep. ${tag.name}`}
								onClick={() => toggle(i)}
							>
								<span className="dw-minutes" aria-hidden="true">
									{night.deep}
								</span>
								<span
									className="dw-bar"
									style={{
										height: `${Math.round((night.deep / most) * 72)}%`,
										animationDelay: `${i * 18}ms`,
									}}
								/>
							</button>
						))}
					</div>

					<dl className="mt-6 grid grid-cols-2 gap-4">
						<Stat
							label={`With ${tag.name}`}
							minutes={result.withMedian}
							count={result.withCount}
						/>
						<Stat
							label="Without"
							minutes={result.withoutMedian}
							count={result.withoutCount}
						/>
					</dl>
					<p
						aria-live="polite"
						className="mt-4 min-h-[3.25rem] text-pretty text-app-body font-semibold"
					>
						{result.difference == null || result.verdict === "notEnough"
							? comparisonSentence(tag.name, result)
							: result.verdict === "noClearDifference"
								? verdictLabel.noClearDifference
								: `${roundHalfEven(Math.abs(result.difference))} min ${result.difference > 0 ? "more" : "less"} deep sleep.`}
					</p>

					<div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-app-line pt-4">
						<button
							type="button"
							className="rounded-app-sm py-2 text-app-small font-semibold text-app-text underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
							onClick={() => setTagged(presets)}
						>
							Reset
						</button>
					</div>
				</div>
			</div>
		</section>
	);
}
