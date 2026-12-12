import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Screenshot } from "./data";
import { Crossfade, Reveal } from "./motion";
import { PhoneFrame } from "./PhoneFrame";
import { type Theme, themed } from "./theme";

export type Step = {
	title: string;
	body: string;
	/** The real screenshot this step is about. */
	shot?: Screenshot;
};

type Props = {
	steps: Step[];
	theme: Theme;
	className?: string;
	/**
	 * `grid` shows every phone (default). `crossfade` keeps one phone and
	 * crossfades the shot when a step is selected.
	 */
	layout?: "grid" | "crossfade";
};

/** "How it works": three steps, each tied to a real screenshot. Put it inside a <Section>. */
export function Steps({ steps, theme, className, layout = "grid" }: Props) {
	if (layout === "crossfade") {
		return <CrossfadeSteps steps={steps} theme={theme} className={className} />;
	}
	return (
		<ol
			{...themed(
				theme,
				cn("grid gap-app-stack text-app-text md:grid-cols-3", className),
			)}
		>
			{steps.map((step, i) => (
				<li key={step.title}>
					<Reveal delay={i * 60} className="flex flex-col gap-5">
						{step.shot && (
							<PhoneFrame
								shot={step.shot}
								alt={`${step.title}, shown in the app`}
								theme={theme}
								className="mx-auto md:mx-0"
							/>
						)}
						<div>
							<p className="font-app-mono text-app-label text-app-muted">
								Step {i + 1}
							</p>
							<h3 className="mt-1 font-app-display text-app-heading font-semibold">
								{step.title}
							</h3>
							<p className="mt-2 max-w-app-text text-app-body text-app-muted">
								{step.body}
							</p>
						</div>
					</Reveal>
				</li>
			))}
		</ol>
	);
}

function CrossfadeSteps({
	steps,
	theme,
	className,
}: {
	steps: Step[];
	theme: Theme;
	className?: string;
}) {
	const withShots = steps.filter((s) => s.shot);
	const [active, setActive] = useState(0);
	const current = withShots[active] ?? withShots[0];

	return (
		<div {...themed(theme, cn("app-steps-crossfade text-app-text", className))}>
			<ol className="grid gap-1">
				{steps.map((step, i) => (
					<li key={step.title}>
						<button
							type="button"
							data-step={i}
							aria-current={i === active ? "step" : undefined}
							className="w-full rounded-app-sm py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
							onClick={() => setActive(i)}
							onMouseEnter={() => {
								if (matchMedia("(hover: hover)").matches) setActive(i);
							}}
							onFocus={() => setActive(i)}
						>
							<p className="font-app-mono text-app-label text-app-muted">
								Step {i + 1}
							</p>
							<h3 className="mt-1 font-app-display text-app-heading font-semibold text-inherit">
								{step.title}
							</h3>
							<p className="mt-2 max-w-app-text text-app-body text-app-muted">
								{step.body}
							</p>
						</button>
					</li>
				))}
			</ol>
			{current?.shot && (
				<Reveal className="mx-auto w-full max-w-[18rem] md:mx-0">
					<Crossfade activeKey={String(active)} className="min-h-[20rem]">
						{withShots.map((step, i) =>
							step.shot ? (
								<div key={step.title} data-pane={String(i)}>
									<PhoneFrame
										shot={step.shot}
										alt={`${step.title}, shown in the app`}
										theme={theme}
										className="mx-auto max-w-none"
									/>
								</div>
							) : null,
						)}
					</Crossfade>
				</Reveal>
			)}
		</div>
	);
}
