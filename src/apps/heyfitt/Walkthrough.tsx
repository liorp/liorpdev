import { useState } from "react";
import { cn } from "@/lib/utils";
import { PhoneFrame, Section } from "../shared";
import { app, theme } from "./theme";

// Three steps from the store listing and PRODUCT.md: plan, log, review.
const screens = [
	{
		title: "Choose a plan",
		body: "Pick a training goal and a food preference to get workout and meal ideas.",
		shot: app.screenshots[1],
	},
	{
		title: "Log a meal",
		body: "Search by name, brand or barcode. Enter the weight in grams to calculate calories and protein.",
		shot: app.screenshots[2],
	},
	{
		title: "Review your day",
		body: "Look back at meals and workouts in your journal, or export your entries as a CSV.",
		shot: app.screenshots[3],
	},
];

/** How it works: three real screens, one at a time. */
export function Walkthrough() {
	const [index, select] = useState(0);

	return (
		<Section
			theme={theme}
			className="hf-walk bg-app-surface py-12 md:py-20"
			innerClassName="grid items-center gap-8 md:grid-cols-2"
		>
			<div>
				<h2 className="mb-6 text-app-title font-bold tracking-tight">
					Inside HeyFitt
				</h2>
				{screens.map(({ title, body }, i) => (
					<button
						key={title}
						type="button"
						onClick={() => select(i)}
						aria-pressed={index === i}
						className="group flex w-full gap-4 border-t border-app-line py-5 text-left"
					>
						<span className="pt-1 font-app-mono">0{i + 1}</span>
						<span className="flex-1">
							<strong className="text-xl md:text-2xl">{title}</strong>
							{index === i && (
								<span className="mt-2 block max-w-sm text-app-muted">
									{body}
								</span>
							)}
						</span>
						<span aria-hidden="true" className="text-2xl">
							{index === i ? "↘" : "→"}
						</span>
					</button>
				))}
			</div>
			{/* All three phones share one grid cell, so every screenshot is loaded before it is picked.
			    The picked one fades in; the others wait just off to the side they come from, in step order. */}
			<div className="mx-auto grid w-[min(62vw,15rem)] md:order-first">
				{screens.map(({ title, shot }, i) => (
					<div
						key={title}
						aria-hidden={i !== index}
						inert={i !== index}
						className={cn(
							"[grid-area:1/1] motion-safe:transition-[opacity,translate,scale] motion-safe:duration-300 motion-safe:ease-out",
							i === index
								? "opacity-100"
								: cn(
										"scale-[.97] opacity-0",
										i < index ? "-translate-x-6" : "translate-x-6",
									),
						)}
					>
						<PhoneFrame
							theme={theme}
							shot={shot}
							alt={`${title} in HeyFitt`}
							className="shadow-xl"
						/>
					</div>
				))}
			</div>
		</Section>
	);
}
