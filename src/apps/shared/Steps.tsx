import { cn } from "@/lib/utils";
import type { Screenshot } from "./data";
import { reveal } from "./motion";
import { PhoneFrame } from "./PhoneFrame";
import { type Theme, themed } from "./theme";

export type Step = {
	title: string;
	body: string;
	/** The real screenshot this step is about. */
	shot?: Screenshot;
};

type Props = { steps: Step[]; theme: Theme; className?: string };

/** "How it works": three steps, each tied to a real screenshot. Put it inside a <Section>. */
export function Steps({ steps, theme, className }: Props) {
	return (
		<ol
			{...themed(
				theme,
				cn("grid gap-app-stack text-app-text md:grid-cols-3", className),
			)}
		>
			{steps.map((step, i) => (
				<li ref={reveal} key={step.title} className="flex flex-col gap-5">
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
				</li>
			))}
		</ol>
	);
}
